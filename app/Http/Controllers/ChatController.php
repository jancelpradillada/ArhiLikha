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

    private function getSupportUser(): ?User
    {
        return User::where('system_role', 'admin')->orderBy('id')->first()
            ?? User::where('system_role', 'staff')->orderBy('id')->first();
    }

    private function fetchEnrichedConnections(User $user)
    {
        $staffIds = User::whereIn('system_role', ['admin', 'staff'])->pluck('id');
        $isUserStaff = $user->isStaff();

        // ── 1. STAFF / ADMIN MODE: Customer Support Desk ──────────────────────────
        if ($isUserStaff) {
            // Find all customers who have sent or received support messages
            $customerIdsFromMessages = Message::where(function ($q) use ($staffIds) {
                $q->whereIn('receiver_id', $staffIds)->whereNotIn('sender_id', $staffIds);
            })->orWhere(function ($q) use ($staffIds) {
                $q->whereIn('sender_id', $staffIds)->whereNotIn('receiver_id', $staffIds);
            })->selectRaw('CASE WHEN sender_id in (' . ($staffIds->isNotEmpty() ? $staffIds->implode(',') : '0') . ') THEN receiver_id ELSE sender_id END as customer_id')
              ->distinct()
              ->pluck('customer_id');

            // Also include connected users
            $connections = $user->connections()->with('connectedUser')->get()->map(function ($conn) {
                return $conn->connectedUser;
            })->filter();
            $followers = \App\Models\Connection::where('connected_user_id', $user->id)->with('user')->get()->map(function ($conn) {
                return $conn->user;
            })->filter();

            $connectedIds = $connections->concat($followers)->pluck('id');
            $allCustomerIds = $customerIdsFromMessages->concat($connectedIds)->unique()->filter(function ($id) use ($user) {
                return (int) $id !== (int) $user->id;
            });

            // If empty, preload recent non-staff customers so staff have customers in their directory
            if ($allCustomerIds->isEmpty()) {
                $allCustomerIds = User::whereNotIn('system_role', ['admin', 'staff'])
                    ->latest()
                    ->take(20)
                    ->pluck('id');
            }

            if ($allCustomerIds->isEmpty()) {
                return collect();
            }

            $customers = User::whereIn('id', $allCustomerIds)
                ->select(['id', 'name', 'username', 'email', 'account_type', 'system_role', 'nfc_active', 'last_seen_at', 'created_at', 'profile_data'])
                ->get();

            // Unread counts: messages sent by this customer to ANY staff
            $unreadCounts = Message::whereIn('sender_id', $allCustomerIds)
                ->whereIn('receiver_id', $staffIds)
                ->where('is_read', false)
                ->selectRaw('sender_id, COUNT(*) as count')
                ->groupBy('sender_id')
                ->pluck('count', 'sender_id');

            // Latest message per customer across any staff
            $latestMessages = Message::whereIn('id', function ($query) use ($staffIds, $allCustomerIds) {
                $query->selectRaw('MAX(id)')
                    ->from('messages')
                    ->where(function ($q) use ($staffIds, $allCustomerIds) {
                        $q->whereIn('sender_id', $staffIds)->whereIn('receiver_id', $allCustomerIds);
                    })
                    ->orWhere(function ($q) use ($staffIds, $allCustomerIds) {
                        $q->whereIn('sender_id', $allCustomerIds)->whereIn('receiver_id', $staffIds);
                    })
                    ->groupByRaw('CASE WHEN sender_id in (' . ($staffIds->isNotEmpty() ? $staffIds->implode(',') : '0') . ') THEN receiver_id ELSE sender_id END');
            })->get()->keyBy(function ($msg) use ($staffIds) {
                return in_array($msg->sender_id, $staffIds->toArray()) ? $msg->receiver_id : $msg->sender_id;
            });

            return $customers->map(function ($c) use ($unreadCounts, $latestMessages) {
                $latestMsg = $latestMessages->get($c->id);

                $c->unread_count = $unreadCounts->get($c->id, 0);
                $c->latest_message_snippet = $latestMsg ? $latestMsg->content : null;
                $c->latest_message_at = $latestMsg ? $latestMsg->created_at->toIso8601String() : null;
                $c->is_customer_inquiry = true;

                return $c;
            })->sort(function ($a, $b) {
                if (($a->unread_count > 0) !== ($b->unread_count > 0)) {
                    return ($b->unread_count > 0) <=> ($a->unread_count > 0);
                }
                return ($b->latest_message_at ?? '') <=> ($a->latest_message_at ?? '');
            })->values();
        }

        // ── 2. CUSTOMER MODE: Peer Connections + Pinned Support Desk ──────────────
        $connections = $user->connections()->with('connectedUser')->get()->map(function ($conn) {
            return $conn->connectedUser;
        })->filter();

        $followers = \App\Models\Connection::where('connected_user_id', $user->id)->with('user')->get()->map(function ($conn) {
            return $conn->user;
        })->filter();

        $mergedUsers = $connections->concat($followers)->unique('id');
        $userIDs = $mergedUsers->pluck('id');

        $unreadCounts = collect();
        $latestMessages = collect();

        if ($userIDs->isNotEmpty()) {
            $unreadCounts = Message::where('receiver_id', $user->id)
                ->whereIn('sender_id', $userIDs)
                ->where('is_read', false)
                ->selectRaw('sender_id, COUNT(*) as count')
                ->groupBy('sender_id')
                ->pluck('count', 'sender_id');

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
        }

        $formatted = $mergedUsers->map(function ($c) use ($unreadCounts, $latestMessages) {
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

        // Prepend Official Customer Support contact for customers
        $supportUser = $this->getSupportUser();
        if ($supportUser && (int) $supportUser->id !== (int) $user->id) {
            $unreadSupportCount = Message::where('receiver_id', $user->id)
                ->whereIn('sender_id', $staffIds)
                ->where('is_read', false)
                ->count();

            $latestSupportMsg = Message::where(function ($q) use ($user, $staffIds) {
                $q->where('sender_id', $user->id)->whereIn('receiver_id', $staffIds);
            })->orWhere(function ($q) use ($user, $staffIds) {
                $q->whereIn('sender_id', $staffIds)->where('receiver_id', $user->id);
            })->latest('id')->first();

            $hasActiveStaff = User::whereIn('system_role', ['admin', 'staff'])
                ->where('last_seen_at', '>=', now()->subMinutes(10))
                ->exists();

            $supportContact = (object) [
                'id'                     => $supportUser->id,
                'name'                   => 'ArhiLikha Customer Support',
                'username'               => 'support',
                'is_support'             => true,
                'avatar'                 => null,
                'unread_count'           => $unreadSupportCount,
                'latest_message_snippet' => $latestSupportMsg ? $latestSupportMsg->content : 'How can we help you today?',
                'latest_message_at'      => $latestSupportMsg ? $latestSupportMsg->created_at->toIso8601String() : now()->toIso8601String(),
                'is_online'              => $hasActiveStaff,
                'last_seen_human'        => $hasActiveStaff ? 'Online • Fast response' : 'Typically replies within minutes',
            ];

            $formatted = collect([$supportContact])->concat($formatted->filter(fn ($c) => (int) $c->id !== (int) $supportUser->id))->values();
        }

        return $formatted;
    }

    public function index(Request $request)
    {
        $user = $request->user();
        $this->updatePresenceIfNeeded($user);

        return Inertia::render('Dashboard/Chat', [
            'connections'     => $this->fetchEnrichedConnections($user),
            'is_staff'        => $user->isStaff(),
            'support_user_id' => $this->getSupportUser()?->id,
            'guest_inquiries' => $user->isStaff()
                ? \App\Models\SupportInquiry::with(['repliedBy:id,name,username', 'closedBy:id,name,username', 'messages.staff:id,name,username'])->orderByDesc('updated_at')->take(50)->get()
                : [],
        ]);
    }

    public function getConnections(Request $request)
    {
        $user = $request->user();
        $this->updatePresenceIfNeeded($user);

        return response()->json([
            'connections'     => $this->fetchEnrichedConnections($user),
            'is_staff'        => $user->isStaff(),
            'support_user_id' => $this->getSupportUser()?->id,
            'guest_inquiries' => $user->isStaff()
                ? \App\Models\SupportInquiry::with(['repliedBy:id,name,username', 'closedBy:id,name,username', 'messages.staff:id,name,username'])->orderByDesc('updated_at')->take(50)->get()
                : [],
        ])->header('Cache-Control', 'no-cache, no-store, must-revalidate, private')
          ->header('Pragma', 'no-cache')
          ->header('Expires', '0');
    }

    public function show(Request $request, User $contact)
    {
        $user = $request->user();
        $this->updatePresenceIfNeeded($user);

        $skip = $request->input('skip', 0);
        $staffIds = User::whereIn('system_role', ['admin', 'staff'])->pluck('id');
        $isContactStaff = $contact->isStaff();
        $isUserStaff = $user->isStaff();

        // ── Case A: Staff viewing a customer, or customer viewing Support ─────────
        if (($isUserStaff && !$isContactStaff) || (!$isUserStaff && $isContactStaff)) {
            $customer = $isUserStaff ? $contact : $user;

            // If customer has no messages with support yet and the customer is opening support,
            // seed a welcome message from Support so the customer sees an initial message.
            if (!$isUserStaff && $isContactStaff && $skip == 0) {
                $hasMessages = Message::where(function ($q) use ($customer, $staffIds) {
                    $q->where('sender_id', $customer->id)->whereIn('receiver_id', $staffIds);
                })->orWhere(function ($q) use ($customer, $staffIds) {
                    $q->whereIn('sender_id', $staffIds)->where('receiver_id', $customer->id);
                })->exists();

                if (!$hasMessages) {
                    Message::create([
                        'sender_id'   => $contact->id,
                        'receiver_id' => $customer->id,
                        'content'     => "Hello {$customer->name}! 👋 Welcome to ArhiLikha Concierge Support.\n\nHow can we help you today with your digital portfolio, hardware NFC cards, orders, or account? Reply below and our support team will assist you.",
                        'is_read'     => true,
                    ]);
                }
            }

            $messages = Message::with('sender:id,name,username,system_role')
                ->where(function ($q) use ($customer, $staffIds) {
                    $q->where('sender_id', $customer->id)->whereIn('receiver_id', $staffIds);
                })->orWhere(function ($q) use ($customer, $staffIds) {
                    $q->whereIn('sender_id', $staffIds)->where('receiver_id', $customer->id);
                })->orderBy('created_at', 'desc')->skip($skip)->take(30)->get()->reverse()->values();

            if ($skip == 0) {
                if ($isUserStaff) {
                    // Staff viewed: mark all messages from this customer to ANY staff as read
                    Message::where('sender_id', $customer->id)
                        ->whereIn('receiver_id', $staffIds)
                        ->where('is_read', false)
                        ->update(['is_read' => true]);
                } else {
                    // Customer viewed: mark all messages from staff to this customer as read
                    Message::whereIn('sender_id', $staffIds)
                        ->where('receiver_id', $customer->id)
                        ->where('is_read', false)
                        ->update(['is_read' => true]);
                }
                \Illuminate\Support\Facades\Cache::forget("unread_messages_{$user->id}");
            }

            return response()->json([
                'messages' => $messages,
                'has_more' => $messages->count() === 30,
            ])->header('Cache-Control', 'no-cache, no-store, must-revalidate, private')
              ->header('Pragma', 'no-cache')
              ->header('Expires', '0');
        }

        // ── Case B: Standard peer-to-peer connection conversation ──────────────────
        $messages = Message::with('sender:id,name,username,system_role')->where(function ($q) use ($user, $contact) {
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
        ])->header('Cache-Control', 'no-cache, no-store, must-revalidate, private')
          ->header('Pragma', 'no-cache')
          ->header('Expires', '0');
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

        // Check if communication is permitted (mutual connection, team relationship, or customer support)
        $isReceiverStaff = \App\Models\User::where('id', $receiverId)->whereIn('system_role', ['admin', 'staff'])->exists();
        $canMessage = $user->isStaff()
            || $isReceiverStaff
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
        if ($isReceiverStaff) {
            $staffIds = User::whereIn('system_role', ['admin', 'staff'])->pluck('id');
            foreach ($staffIds as $sId) {
                \Illuminate\Support\Facades\Cache::forget("unread_messages_{$sId}");
            }
        }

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
