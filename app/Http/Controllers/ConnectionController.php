<?php

namespace App\Http\Controllers;

use App\Models\Connection;
use App\Models\User;
use App\Notifications\NewConnectionNotification;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ConnectionController extends Controller
{
    /**
     * Save a profile to the authenticated user's network.
     * Returns JSON (called via Inertia router or axios).
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'connected_user_id' => ['required', 'integer', 'exists:users,id'],
        ]);

        $userId          = $request->user()->id;
        $connectedUserId = (int) $validated['connected_user_id'];

        // Prevent self-connection
        if ($userId === $connectedUserId) {
            return response()->json([
                'success' => false,
                'message' => 'You cannot save your own profile.',
            ], 422);
        }

        // Use firstOrCreate to be idempotent (safe to call multiple times)
        $connection = Connection::firstOrCreate([
            'user_id'           => $userId,
            'connected_user_id' => $connectedUserId,
        ]);

        // Send in-app notification to the card owner if newly connected
        if ($connection->wasRecentlyCreated) {
            $targetUser = User::find($connectedUserId);
            if ($targetUser) {
                $targetUser->notify(new NewConnectionNotification($request->user()));
            }
        }

        return response()->json([
            'success'         => true,
            'already_existed' => ! $connection->wasRecentlyCreated,
            'message'         => $connection->wasRecentlyCreated
                ? 'Profile saved to your network!'
                : 'Already in your network.',
        ], $connection->wasRecentlyCreated ? 201 : 200);
    }

    /**
     * Remove a saved profile from the authenticated user's network.
     */
    public function destroy(Request $request, int $connectedUserId): JsonResponse
    {
        $deleted = Connection::where('user_id', $request->user()->id)
            ->where('connected_user_id', $connectedUserId)
            ->delete();

        return response()->json([
            'success' => (bool) $deleted,
            'message' => $deleted ? 'Removed from network.' : 'Connection not found.',
        ]);
    }

    /**
     * Display the authenticated user's network (My Network dashboard tab).
     * Provides both Outbound Following and Inbound Followers.
     */
    public function index(Request $request): Response
    {
        $authUser = $request->user();

        // 1. Profiles I have saved (Outbound / Following)
        $followingConns = Connection::with([
            'connectedUser' => function ($q) {
                $q->select('id', 'name', 'username', 'account_type', 'profile_data', 'nfc_active');
            },
        ])
            ->where('user_id', $authUser->id)
            ->latest('created_at')
            ->get();

        $followingUserIds = $followingConns->pluck('connected_user_id')->toArray();

        $following = $followingConns->map(function ($conn) use ($authUser) {
            $u  = $conn->connectedUser;
            if (!$u) return null;
            $pd = $u->profile_data ?? [];

            $isMutual = Connection::where('user_id', $u->id)
                ->where('connected_user_id', $authUser->id)
                ->exists();

            return [
                'id'           => $u->id,
                'name'         => $u->name,
                'username'     => $u->username,
                'account_type' => $u->account_type,
                'tagline'      => $pd['tagline'] ?? null,
                'avatar'       => $pd['avatar'] ?? null,
                'location'     => $pd['location'] ?? null,
                'saved_at'     => $conn->created_at?->diffForHumans(),
                'nfc_active'   => $u->nfc_active,
                'is_mutual'    => $isMutual,
                'direction'    => 'following',
            ];
        })->filter()->values();

        // 2. People who saved my card (Inbound / Followers)
        $followersConns = Connection::with([
            'user' => function ($q) {
                $q->select('id', 'name', 'username', 'account_type', 'profile_data', 'nfc_active');
            },
        ])
            ->where('connected_user_id', $authUser->id)
            ->latest('created_at')
            ->get();

        $followers = $followersConns->map(function ($conn) use ($followingUserIds) {
            $u  = $conn->user;
            if (!$u) return null;
            $pd = $u->profile_data ?? [];

            $isMutual = in_array($u->id, $followingUserIds);

            return [
                'id'           => $u->id,
                'name'         => $u->name,
                'username'     => $u->username,
                'account_type' => $u->account_type,
                'tagline'      => $pd['tagline'] ?? null,
                'avatar'       => $pd['avatar'] ?? null,
                'location'     => $pd['location'] ?? null,
                'saved_at'     => $conn->created_at?->diffForHumans(),
                'nfc_active'   => $u->nfc_active,
                'is_mutual'    => $isMutual,
                'direction'    => 'follower',
            ];
        })->filter()->values();

        $mutualCount = $followers->where('is_mutual', true)->count();

        // Backward compatibility: maintain `connections` as the following list
        return Inertia::render('Dashboard/Network', [
            'connections'      => $following,
            'following'        => $following,
            'followers'        => $followers,
            'total_following'  => $following->count(),
            'total_followers'  => $followers->count(),
            'mutual_count'     => $mutualCount,
        ]);
    }
}
