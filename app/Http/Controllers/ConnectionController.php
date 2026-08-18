<?php

namespace App\Http\Controllers;

use App\Models\Connection;
use App\Models\User;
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

        return response()->json([
            'success'   => true,
            'already_existed' => ! $connection->wasRecentlyCreated,
            'message'   => $connection->wasRecentlyCreated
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
     */
    public function index(Request $request): Response
    {
        $connections = Connection::with([
            'connectedUser' => function ($q) {
                $q->select('id', 'name', 'username', 'account_type', 'profile_data', 'nfc_active');
            },
        ])
            ->where('user_id', $request->user()->id)
            ->latest('created_at')
            ->get()
            ->map(function ($conn) {
                $u  = $conn->connectedUser;
                $pd = $u->profile_data ?? [];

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
                ];
            });

        return Inertia::render('Dashboard/Network', [
            'connections' => $connections,
        ]);
    }
}
