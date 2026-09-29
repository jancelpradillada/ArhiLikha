<?php

namespace App\Http\Controllers;

use App\Models\Message;
use App\Models\User;
use App\Events\MessageSent;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ChatController extends Controller
{
    private function updatePresenceIfNeeded(User $user)
    {
        if (!$user->last_seen_at || $user->last_seen_at->lt(now()->subMinutes(2))) {
            User::where('id', $user->id)->update(['last_seen_at' => now()]);
        }
    }

    private function fetchEnrichedConnections(User $user)
    {
        $connections = $user->connections()->with('connectedUser')->get()->map(function ($conn) {
            return $conn->connectedUser; // avatar is already provided by the model accessor
        })->filter();

        $followers = \App\Models\Connection::where('connected_user_id', $user->id)->with('user')->get()->map(function ($conn) {
            return $conn->user; // avatar is already provided by the model accessor
        })->filter();

        $mergedUsers = $connections->concat($followers)->unique('id');
        if ($mergedUsers->isEmpty()) {
            return collect();
        }

        $userIDs = $mergedUsers->pluck('id');

        // BATCH QUERY 1: All unread counts grouped by sender in ONE query
        $unreadCounts = Message::where('receiver_id', $user->id)
            ->whereIn('sender_id', $userIDs)
            ->where('is_read', false)
            ->selectRaw('sender_id, COUNT(*) as count')
            ->groupBy('sender_id')
            ->pluck('count', 'sender_id');

        // BATCH QUERY 2: Latest message per contact in ONE query using subselect
        $latestMessages = Message::whereIn('id', function ($query) use ($user, $userIDs) {
            $query->selectRaw('MAX(id)')
                ->from('messages')
                ->where(function ($q) use ($user, $userIDs) {
                    $q->where('sender_id', $user->id)->whereIn('receiver_id', $userIDs);
                })
                ->orWhere(function ($q) use ($user, $userIDs) {
                    $q->whereIn('sender_id', $userIDs)->where('receiver_id', $user->id);
                })
                ->groupByRaw('CASE WHEN sender_id = ? THEN receiver_id ELSE sender_id END', [$user->id]);
        })->get()->keyBy(function ($msg) use ($user) {
            return $msg->sender_id == $user->id ? $msg->receiver_id : $msg->sender_id;
        });

        return $mergedUsers->map(function ($c) use ($unreadCounts, $latestMessages) {
            $latestMsg = $latestMessages->get($c->id);

            $c->unread_count = $unreadCounts->get($c->id, 0);
            $c->latest_message_snippet = $latestMsg ? $latestMsg->content : null;
            $c->latest_message_at = $latestMsg ? $latestMsg->created_at->toIso8601String() : null;

            return $c;
        })->sort(function ($a, $b) {
            if (($a->unread_count > 0) !== ($b->unread_count > 0)) {
                return ($b->unread_count > 0) <=> ($a->unread_count > 0);
            }
            return ($b->latest_message_at ?? '') <=> ($a->latest_message_at ?? '');
        })->values();
    }

    public function index(Request $request)
    {
        $user = $request->user();
        $this->updatePresenceIfNeeded($user);

        return Inertia::render('Dashboard/Chat', [
            'connections' => $this->fetchEnrichedConnections($user),
        ]);
    }

    public function getConnections(Request $request)
    {
        $user = $request->user();
        $this->updatePresenceIfNeeded($user);

        return response()->json([
            'connections' => $this->fetchEnrichedConnections($user)
        ]);
    }

    public function show(Request $request, User $contact)
    {
        $user = $request->user();
        $this->updatePresenceIfNeeded($user);

        $skip = $request->input('skip', 0);

        $messages = Message::where(function ($q) use ($user, $contact) {
            $q->where('sender_id', $user->id)->where('receiver_id', $contact->id);
        })->orWhere(function ($q) use ($user, $contact) {
            $q->where('sender_id', $contact->id)->where('receiver_id', $user->id);
        })->orderBy('created_at', 'desc')->skip($skip)->take(30)->get()->reverse()->values();

        // Mark as read only if it's the first page
        if ($skip == 0) {
            Message::where('sender_id', $contact->id)
                ->where('receiver_id', $user->id)
                ->where('is_read', false)
                ->update(['is_read' => true]);
            // Bust the unread count cache for the current user
            \Illuminate\Support\Facades\Cache::forget("unread_messages_{$user->id}");
        }

        return response()->json([
            'messages' => $messages,
            'has_more' => $messages->count() === 30
        ]);
    }

    public function store(Request $request)
    {
        $user = $request->user();
        $this->updatePresenceIfNeeded($user);

        $validated = $request->validate([
            'receiver_id' => 'required|exists:users,id',
            'content'     => 'required|string|max:1000',
        ]);

        $receiverId = (int) $validated['receiver_id'];
        if ($receiverId === $user->id) {
            return response()->json(['message' => 'You cannot message yourself.'], 422);
        }

        // Check if communication is permitted (mutual connection, team relationship, or staff)
        $canMessage = $user->isStaff()
            || \App\Models\User::where('id', $receiverId)->where('system_role', 'admin')->exists()
            || $user->hasConnected($receiverId)
            || \App\Models\Connection::where('user_id', $receiverId)->where('connected_user_id', $user->id)->exists()
            || ($user->parent_id && $user->parent_id === $receiverId)
            || ($user->id === \App\Models\User::where('id', $receiverId)->value('parent_id'));

        if (!$canMessage) {
            return response()->json(['message' => 'You must be connected to send messages to this user.'], 403);
        }

        $message = Message::create([
            'sender_id'   => $user->id,
            'receiver_id' => $receiverId,
            'content'     => $validated['content'],
            'is_read'     => false,
        ]);

        $message->load('sender');

        // Bust the unread count cache for the recipient so they see the new count quickly
        \Illuminate\Support\Facades\Cache::forget("unread_messages_{$message->receiver_id}");

        try {
            broadcast(new MessageSent($message))->toOthers();
        } catch (\Throwable $e) {
            \Illuminate\Support\Facades\Log::warning('Broadcast failed: ' . $e->getMessage());
        }

        return response()->json([
            'message' => $message
        ]);
    }
}
