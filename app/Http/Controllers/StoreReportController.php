<?php

namespace App\Http\Controllers;

use App\Models\Product;
use App\Models\StoreReport;
use App\Models\User;
use App\Notifications\StoreReportSubmitted;
use Illuminate\Http\Request;
use Inertia\Inertia;

class StoreReportController extends Controller
{
    /**
     * Submit a store/product issue report from public storefront.
     */
    public function store(Request $request, string $username)
    {
        $seller = User::where('username', $username)->firstOrFail();

        $validated = $request->validate([
            'product_id'     => 'nullable|exists:products,id',
            'reporter_name'  => 'required|string|max:255',
            'reporter_email' => 'required|email|max:255',
            'reason'         => 'required|string|max:255',
            'details'        => 'required|string|max:2000',
        ]);

        $report = StoreReport::create([
            'seller_user_id' => $seller->id,
            'product_id'     => $validated['product_id'] ?? null,
            'reporter_name'  => $validated['reporter_name'],
            'reporter_email' => $validated['reporter_email'],
            'reason'         => $validated['reason'],
            'details'        => $validated['details'],
            'status'         => 'pending',
        ]);

        // 1. Notify Store Owner (and parent account if sub-account)
        $owner = $seller->isSubAccount() ? ($seller->parentAccount ?? $seller) : $seller;
        $owner->notify(new StoreReportSubmitted($report));

        // 2. Notify Super Admins
        $admins = User::where('system_role', 'admin')->get();
        if ($admins->isNotEmpty()) {
            \Illuminate\Support\Facades\Notification::send($admins, new StoreReportSubmitted($report));
        }

        return back()->with('message', 'Thank you. Your issue report has been submitted to store management and admins.');
    }

    /**
     * List reports for Super Admins.
     */
    public function index(Request $request)
    {
        $query = StoreReport::with(['seller:id,name,username,email,account_type', 'product:id,name,price,image_path']);

        if ($request->filled('status') && $request->status !== 'all') {
            $query->where('status', $request->status);
        }

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('reporter_name', 'like', "%{$search}%")
                  ->orWhere('reporter_email', 'like', "%{$search}%")
                  ->orWhere('reason', 'like', "%{$search}%")
                  ->orWhere('details', 'like', "%{$search}%")
                  ->orWhereHas('seller', function ($sq) use ($search) {
                      $sq->where('name', 'like', "%{$search}%")
                         ->orWhere('username', 'like', "%{$search}%")
                         ->orWhere('email', 'like', "%{$search}%");
                  })
                  ->orWhereHas('product', function ($pq) use ($search) {
                      $pq->where('name', 'like', "%{$search}%");
                  });
            });
        }

        $reports = $query->latest()->paginate(15)->withQueryString();

        $stats = [
            'total'    => StoreReport::count(),
            'pending'  => StoreReport::where('status', 'pending')->count(),
            'reviewed' => StoreReport::where('status', 'reviewed')->count(),
            'resolved' => StoreReport::where('status', 'resolved')->count(),
        ];

        if ($request->wantsJson() && !$request->hasHeader('X-Inertia')) {
            return response()->json([
                'reports' => $reports,
                'stats'   => $stats,
            ]);
        }

        return Inertia::render('Admin/Reports', [
            'reports' => $reports,
            'filters' => $request->only(['search', 'status']),
            'stats'   => $stats,
        ]);
    }

    /**
     * Update report status (store owner or super admin action).
     */
    public function updateStatus(Request $request, StoreReport $report)
    {
        $user = $request->user();
        if (!$user->isAdmin()) {
            $owner = $user->isSubAccount() ? ($user->parentAccount ?? $user) : $user;
            $allowedIds = $owner->isParent() || $user->isSubAccount()
                ? $owner->subAccounts()->pluck('id')->push($owner->id)->toArray()
                : [$user->id];

            if (!in_array($report->seller_user_id, $allowedIds)) {
                abort(403, 'Unauthorized report access.');
            }
        }

        $validated = $request->validate([
            'status' => 'required|in:pending,reviewed,resolved',
        ]);

        $report->update(['status' => $validated['status']]);

        return back()->with('message', 'Report status updated.');
    }

    /**
     * Send a direct reminder and chat message to the store owner regarding a report.
     */
    public function remindSeller(Request $request, StoreReport $report)
    {
        $admin = $request->user();
        if (!$admin->isAdmin()) {
            abort(403, 'Only admins can send reminders for issue reports.');
        }

        $validated = $request->validate([
            'message'   => 'required|string|max:1000',
            'send_chat' => 'nullable|boolean',
        ]);

        $seller = $report->seller;
        if (!$seller) {
            return back()->with('error', 'Store owner not found.');
        }

        $reminderMessage = $validated['message'];

        // 1. Send in-app database notification to store owner (and parent account if sub-account)
        $owner = $seller->isSubAccount() ? ($seller->parentAccount ?? $seller) : $seller;
        $owner->notify(new \App\Notifications\StoreReportReminder($report, $reminderMessage, $admin->name));

        // 2. Create direct internal chat message from Admin to Store Owner
        if (!isset($validated['send_chat']) || $validated['send_chat']) {
            \App\Models\Message::create([
                'sender_id'   => $admin->id,
                'receiver_id' => $owner->id,
                'content'     => "⚠️ [ADMIN REMINDER - Report #{$report->id}]: {$reminderMessage}",
                'is_read'     => false,
            ]);
        }

        // 3. Mark report status as 'reviewed' if currently pending
        if ($report->status === 'pending') {
            $report->update(['status' => 'reviewed']);
        }

        return back()->with('message', "Reminder sent to store owner @{$seller->username} successfully.");
    }
}
