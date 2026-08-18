<?php

namespace App\Http\Controllers;

use App\Models\Lead;
use App\Models\Order;
use App\Models\QuoteRequest;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    /**
     * Render the main user dashboard.
     */
    public function index(Request $request)
    {
        /** @var \App\Models\User $user */
        $user = $request->user();

        if ($user->system_role === 'admin') {
            return redirect()->route('admin.dashboard');
        }

        $leadsCount   = 0;
        $networkCount = $user->connections()->count();
        $recentLeads  = [];

        $ordersCount  = 0;
        $recentOrders = [];
        $quotesCount  = 0;
        $recentQuotes = [];

        // Basic Analytics metrics for all users
        $startDate = \Illuminate\Support\Carbon::now()->subDays(29)->startOfDay();
        $hits      = $user->profileHits()->where('created_at', '>=', $startDate)->get();
        $views     = $hits->where('action_type', 'view');
        $downloads = $hits->where('action_type', 'vcard_download');

        $metrics = [
            'total_views'     => $views->count(),
            'total_downloads' => $downloads->count(),
            'conversion_rate' => $views->count() > 0
                ? round(($downloads->count() / $views->count()) * 100, 1)
                : 0,
        ];

        if ($user->isBusiness()) {
            // Resolve seller IDs (parent owns the products/orders)
            $owner   = $user->isSubAccount() ? ($user->parentAccount ?? $user) : $user;
            $userIds = $owner->isParent()
                ? $owner->subAccounts()->pluck('id')->push($owner->id)->toArray()
                : [$owner->id];

            // Leads
            $leadsCount  = Lead::whereIn('business_user_id', $userIds)->count();
            $recentLeads = Lead::whereIn('business_user_id', $userIds)
                ->with('businessUser:id,name')
                ->latest()
                ->take(5)
                ->get();

            // Store Orders
            $ordersCount  = Order::whereIn('seller_user_id', $userIds)->count();
            $recentOrders = Order::whereIn('seller_user_id', $userIds)
                ->latest()
                ->take(5)
                ->get(['id', 'customer_name', 'total', 'payment_status', 'created_at']);

            // Quote Requests
            $quotesCount  = QuoteRequest::whereIn('seller_user_id', $userIds)->count();
            $recentQuotes = QuoteRequest::whereIn('seller_user_id', $userIds)
                ->with('product:id,name')
                ->latest()
                ->take(5)
                ->get(['id', 'product_id', 'customer_name', 'status', 'created_at']);
        }

        $latestOrder = \App\Models\CardOrder::where('user_id', $user->id)->latest()->first();

        return Inertia::render('Dashboard/Index', [
            'stats' => [
                'leads_count'          => $leadsCount,
                'network_count'        => $networkCount,
                'nfc_active'           => $user->nfc_active,
                'has_system_access'    => $user->hasSystemAccess(),
                'account_type'         => $user->account_type,
                'orders_count'         => $ordersCount,
                'quotes_count'         => $quotesCount,
            ],
            'profile_data'      => $user->profile_data ?? [],
            'payment_details'   => $user->payment_details ?? [],
            'latest_order'      => $latestOrder,
            'recent_leads'      => $recentLeads,
            'recent_orders'     => $recentOrders,
            'recent_quotes'     => $recentQuotes,
            'analytics_metrics' => $metrics,
        ]);
    }
}
