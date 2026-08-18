<?php

namespace App\Http\Controllers;

use App\Models\Message;
use App\Models\User;
use App\Events\MessageSent;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ChatController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();

        // Get network connections (users I've saved)
        $connections = $user->connections()->with('connectedUser')->get()->map(function ($conn) {
            return $conn->connectedUser;
        });

        // Add users who have saved me to my connections
        $followers = \App\Models\Connection::where('connected_user_id', $user->id)->with('user')->get()->map(function ($conn) {
            return $conn->user;
        });

        // Merge and unique
        $allConnections = $connections->concat($followers)->unique('id')->values();

        return Inertia::render('Dashboard/Chat', [
            'connections' => $allConnections,
        ]);
    }

    public function show(Request $request, User $contact)
    {
        $user = $request->user();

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
        }

        return response()->json([
            'messages' => $messages,
            'has_more' => $messages->count() === 30
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'receiver_id' => 'required|exists:users,id',
            'content'     => 'required|string|max:1000',
        ]);

        $message = Message::create([
            'sender_id'   => $request->user()->id,
            'receiver_id' => $validated['receiver_id'],
            'content'     => $validated['content'],
            'is_read'     => false,
        ]);

        $message->load('sender');

        return response()->json([
            'message' => $message
        ]);
    }
}
