<?php

namespace App\Http\Controllers;

use App\Models\SupportInquiry;
use App\Models\SupportInquiryMessage;
use App\Models\User;
use App\Models\Message;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class SupportInquiryController extends Controller
{
    /**
     * Submit a public inquiry (no account required).
     */
    public function store(Request $request)
    {
        // Anti-spam honeypot
        if ($request->filled('website_hp')) {
            return response()->json([
                'success' => true,
                'message' => 'Thank you for reaching out!',
            ]);
        }

        $validated = $request->validate([
            'name'    => 'required|string|max:120',
            'email'   => 'required|email|max:190',
            'phone'   => 'nullable|string|max:50',
            'topic'   => 'required|string|max:100',
            'message' => 'required|string|max:3000',
        ]);

        $matchingUser = User::where('email', strtolower(trim($validated['email'])))->first();

        $inquiry = SupportInquiry::create([
            'ticket_number' => SupportInquiry::generateTicketNumber(),
            'name'          => trim($validated['name']),
            'email'         => strtolower(trim($validated['email'])),
            'phone'         => !empty($validated['phone']) ? trim($validated['phone']) : null,
            'topic'         => trim($validated['topic']),
            'message'       => trim($validated['message']),
            'status'        => 'pending',
            'user_id'       => $matchingUser?->id,
            'token'         => Str::random(40),
            'ip_address'    => $request->ip(),
        ]);

        // Seed initial message into message stream
        $inquiry->messages()->create([
            'sender_type' => 'guest',
            'message'     => trim($validated['message']),
        ]);

        // Bust unread message caches for all staff/admin
        $staffIds = User::whereIn('system_role', ['admin', 'staff'])->pluck('id');
        foreach ($staffIds as $sId) {
            Cache::forget("unread_messages_{$sId}");
            Cache::forget("guest_inquiries_unread");
        }

        return response()->json([
            'success'       => true,
            'message'       => 'Your inquiry has been submitted! Our support team typically replies within minutes.',
            'ticket_number' => $inquiry->ticket_number,
            'token'         => $inquiry->token,
        ]);
    }

    /**
     * Public page for guest to view inquiry live chat and staff replies.
     */
    public function showGuest(Request $request, string $token): Response|\Illuminate\Http\RedirectResponse
    {
        // Prevent staff/admin from accessing the customer live chat interface
        if ($request->user()?->isStaff()) {
            return redirect()->route('chat.index', ['support' => 1])
                ->with('error', 'Staff members manage inquiries directly through the Support Desk.');
        }

        $inquiry = SupportInquiry::with(['repliedBy:id,name,username', 'closedBy:id,name,username', 'messages.staff:id,name,username'])
            ->where('token', $token)
            ->firstOrFail();

        // Backfill messages if empty
        if ($inquiry->messages->isEmpty() && !empty($inquiry->message)) {
            $inquiry->messages()->create([
                'sender_type' => 'guest',
                'message'     => $inquiry->message,
                'created_at'  => $inquiry->created_at,
            ]);

            if (!empty($inquiry->staff_reply)) {
                $inquiry->messages()->create([
                    'sender_type' => 'staff',
                    'staff_id'    => $inquiry->replied_by_id,
                    'message'     => $inquiry->staff_reply,
                    'created_at'  => $inquiry->replied_at ?? $inquiry->updated_at,
                ]);
            }

            $inquiry->load('messages.staff:id,name,username');
        }

        return Inertia::render('Support/GuestInquiryStatus', [
            'inquiry' => $inquiry,
        ]);
    }

    /**
     * Live Polling endpoint for guest or staff: returns current status, rating, and all messages.
     */
    public function getMessages(string $token)
    {
        $inquiry = SupportInquiry::with(['repliedBy:id,name,username', 'closedBy:id,name,username', 'messages.staff:id,name,username'])
            ->where('token', $token)
            ->firstOrFail();

        // Ensure messages are populated from initial message if not yet present
        if ($inquiry->messages->isEmpty() && !empty($inquiry->message)) {
            $inquiry->messages()->create([
                'sender_type' => 'guest',
                'message'     => $inquiry->message,
                'created_at'  => $inquiry->created_at,
            ]);

            if (!empty($inquiry->staff_reply)) {
                $inquiry->messages()->create([
                    'sender_type' => 'staff',
                    'staff_id'    => $inquiry->replied_by_id,
                    'message'     => $inquiry->staff_reply,
                    'created_at'  => $inquiry->replied_at ?? $inquiry->updated_at,
                ]);
            }

            $inquiry->load('messages.staff:id,name,username');
        }

        return response()->json([
            'success'  => true,
            'status'   => $inquiry->status,
            'rating'   => $inquiry->rating,
            'inquiry'  => $inquiry,
            'messages' => $inquiry->messages,
        ])->header('Cache-Control', 'no-cache, no-store, must-revalidate, private')
          ->header('Pragma', 'no-cache')
          ->header('Expires', '0');
    }

    /**
     * Guest sends a live message in the chat thread.
     */
    public function sendGuestMessage(Request $request, string $token)
    {
        // Prevent staff from posting messages as guest
        if ($request->user()?->isStaff()) {
            return response()->json([
                'success' => false,
                'message' => 'Staff members cannot post messages as a customer. Please use the Support Desk to reply.',
            ], 403);
        }

        $inquiry = SupportInquiry::where('token', $token)->firstOrFail();

        if ($inquiry->status === 'closed') {
            return response()->json([
                'success' => false,
                'message' => 'This inquiry has been closed by support.',
            ], 422);
        }

        $validated = $request->validate([
            'message' => 'required|string|max:3000',
        ]);

        $msg = $inquiry->messages()->create([
            'sender_type' => 'guest',
            'message'     => trim($validated['message']),
        ]);

        if ($inquiry->status === 'resolved') {
            $inquiry->status = 'in_progress';
            $inquiry->save();
        }

        // Bust staff unread cache
        Cache::forget("guest_inquiries_unread");
        $staffIds = User::whereIn('system_role', ['admin', 'staff'])->pluck('id');
        foreach ($staffIds as $sId) {
            Cache::forget("unread_messages_{$sId}");
        }

        return response()->json([
            'success'  => true,
            'message'  => $msg,
            'messages' => $inquiry->messages()->with('staff:id,name,username')->get(),
        ]);
    }

    /**
     * Guest rates the support experience (1 to 5 stars + feedback).
     */
    public function rateInquiry(Request $request, string $token)
    {
        $inquiry = SupportInquiry::where('token', $token)->firstOrFail();

        $validated = $request->validate([
            'rating'          => 'required|integer|min:1|max:5',
            'rating_feedback' => 'nullable|string|max:1000',
        ]);

        $inquiry->rating          = $validated['rating'];
        $inquiry->rating_feedback = !empty($validated['rating_feedback']) ? trim($validated['rating_feedback']) : null;
        $inquiry->rated_at        = now();
        $inquiry->save();

        return response()->json([
            'success' => true,
            'message' => 'Thank you for your rating!',
            'rating'  => $inquiry->rating,
            'inquiry' => $inquiry->fresh()->load(['repliedBy:id,name,username', 'closedBy:id,name,username']),
        ]);
    }

    /**
     * Staff/Admin replies to a guest inquiry (compatible with legacy or single-reply calls).
     */
    public function reply(Request $request, SupportInquiry $inquiry)
    {
        $user = $request->user();
        if (!$user || !$user->isStaff()) {
            abort(403, 'Unauthorized. Staff privileges required.');
        }

        $validated = $request->validate([
            'reply'  => 'required|string|max:3000',
            'status' => 'nullable|in:pending,open,in_progress,resolved,closed',
        ]);

        $inquiry->messages()->create([
            'sender_type' => 'staff',
            'staff_id'    => $user->id,
            'message'     => trim($validated['reply']),
        ]);

        $inquiry->staff_reply   = trim($validated['reply']);
        // If status was explicitly provided and is not 'pending', use it; otherwise transition to 'in_progress'
        $inquiry->status        = (!empty($validated['status']) && $validated['status'] !== 'pending') ? $validated['status'] : 'in_progress';
        $inquiry->replied_by_id = $user->id;
        $inquiry->replied_at    = now();
        if ($inquiry->status === 'closed') {
            $inquiry->closed_at    = now();
            $inquiry->closed_by_id = $user->id;
        }
        $inquiry->save();

        // If this inquiry belongs to a registered customer, also synchronize into messages
        if ($inquiry->user_id) {
            try {
                Message::create([
                    'sender_id'   => $user->id,
                    'receiver_id' => $inquiry->user_id,
                    'content'     => "Re: Ticket {$inquiry->ticket_number} ({$inquiry->topic})\n\n{$validated['reply']}",
                    'is_read'     => false,
                ]);
                Cache::forget("unread_messages_{$inquiry->user_id}");
            } catch (\Throwable $e) {
                Log::warning('Failed syncing guest reply to user messages: ' . $e->getMessage());
            }
        }

        // Bust staff caches
        Cache::forget("guest_inquiries_unread");
        $staffIds = User::whereIn('system_role', ['admin', 'staff'])->pluck('id');
        foreach ($staffIds as $sId) {
            Cache::forget("unread_messages_{$sId}");
        }

        if ($request->wantsJson()) {
            return response()->json([
                'success' => true,
                'message' => "Reply saved and dispatched for ticket {$inquiry->ticket_number}.",
                'inquiry' => $inquiry->fresh()->load(['repliedBy:id,name,username', 'closedBy:id,name,username', 'messages.staff:id,name,username']),
            ]);
        }

        return redirect()->back()->with('message', "Reply saved and dispatched for ticket {$inquiry->ticket_number}.");
    }

    /**
     * Staff closes the inquiry and triggers the rating experience for the guest.
     */
    public function close(Request $request, SupportInquiry $inquiry)
    {
        $user = $request->user();
        if (!$user || !$user->isStaff()) {
            abort(403, 'Unauthorized. Staff privileges required.');
        }

        $inquiry->status       = 'closed';
        $inquiry->closed_at    = now();
        $inquiry->closed_by_id = $user->id;
        if (!$inquiry->replied_by_id) {
            $inquiry->replied_by_id = $user->id;
            $inquiry->replied_at    = now();
        }
        $inquiry->save();

        $inquiry->messages()->create([
            'sender_type' => 'staff',
            'staff_id'    => $user->id,
            'message'     => "This support session has been closed by {$user->name}. Please take a moment to rate our customer support service.",
        ]);

        Cache::forget("guest_inquiries_unread");

        if ($request->wantsJson()) {
            return response()->json([
                'success' => true,
                'message' => "Inquiry {$inquiry->ticket_number} closed.",
                'inquiry' => $inquiry->fresh()->load(['repliedBy:id,name,username', 'closedBy:id,name,username', 'messages.staff:id,name,username']),
            ]);
        }

        return redirect()->back()->with('message', "Inquiry {$inquiry->ticket_number} closed.");
    }

    /**
     * Staff CSAT Ratings & Quality Report (Admin View).
     */
    public function ratingsReport(Request $request): Response
    {
        $user = $request->user();
        if (!$user || !$user->isStaff()) {
            abort(403, 'Unauthorized.');
        }

        $staffMembers = User::whereIn('system_role', ['admin', 'staff'])
            ->withCount([
                'resolvedInquiries as total_handled',
                'resolvedInquiries as total_ratings' => fn($q) => $q->whereNotNull('rating'),
                'resolvedInquiries as five_star'    => fn($q) => $q->where('rating', 5),
                'resolvedInquiries as four_star'    => fn($q) => $q->where('rating', 4),
                'resolvedInquiries as three_star'   => fn($q) => $q->where('rating', 3),
                'resolvedInquiries as two_star'     => fn($q) => $q->where('rating', 2),
                'resolvedInquiries as one_star'     => fn($q) => $q->where('rating', 1),
            ])
            ->withAvg('resolvedInquiries as avg_rating', 'rating')
            ->get()
            ->map(function ($staff) {
                $totalRatings = $staff->total_ratings;
                $positiveRatings = $staff->five_star + $staff->four_star;
                $csatPercent = $totalRatings > 0 ? round(($positiveRatings / $totalRatings) * 100, 1) : 0;

                return [
                    'id'            => $staff->id,
                    'name'          => $staff->name,
                    'username'      => $staff->username,
                    'email'         => $staff->email,
                    'system_role'   => $staff->system_role,
                    'total_handled' => $staff->total_handled,
                    'total_ratings' => $totalRatings,
                    'avg_rating'    => round((float) ($staff->avg_rating ?? 0), 2),
                    'csat_percent'  => $csatPercent,
                    'breakdown'     => [
                        '5' => $staff->five_star,
                        '4' => $staff->four_star,
                        '3' => $staff->three_star,
                        '2' => $staff->two_star,
                        '1' => $staff->one_star,
                    ],
                ];
            });

        $overallTotalRatings = SupportInquiry::whereNotNull('rating')->count();
        $overallAvgRating    = round((float) (SupportInquiry::whereNotNull('rating')->avg('rating') ?? 0), 2);
        $overallPositive     = SupportInquiry::whereIn('rating', [4, 5])->count();
        $overallCsat         = $overallTotalRatings > 0 ? round(($overallPositive / $overallTotalRatings) * 100, 1) : 0;
        $totalClosedTickets  = SupportInquiry::whereIn('status', ['resolved', 'closed'])->count();

        $starFilter = $request->query('star');

        $recentFeedbacks = SupportInquiry::whereNotNull('rating')
            ->with(['repliedBy:id,name,username', 'closedBy:id,name,username'])
            ->when(!empty($starFilter) && $starFilter !== 'all', function ($q) use ($starFilter) {
                $q->where('rating', (int) $starFilter);
            })
            ->latest('rated_at')
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('Admin/SupportRatings', [
            'metrics' => [
                'overall_avg_rating'    => $overallAvgRating,
                'overall_total_ratings' => $overallTotalRatings,
                'overall_csat_percent'  => $overallCsat,
                'total_closed_tickets'  => $totalClosedTickets,
            ],
            'staff_stats'      => $staffMembers,
            'recent_feedbacks' => $recentFeedbacks,
            'active_star'      => $starFilter ?: 'all',
        ]);
    }
}
