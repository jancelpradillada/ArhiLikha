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

        $leadsCount         = 0;
        $inboundFollowers   = $user->connectedBy()->count();
        $outboundFollowing  = $user->connections()->count();
        $uniqueContactIds   = \App\Models\Connection::where('user_id', $user->id)
            ->pluck('connected_user_id')
            ->concat(\App\Models\Connection::where('connected_user_id', $user->id)->pluck('user_id'))
            ->unique();
        $networkCount       = $uniqueContactIds->count();
        $recentLeads        = [];

        $ordersCount  = 0;
        $recentOrders = [];
        $quotesCount  = 0;
        $recentQuotes = [];

        // Basic Analytics metrics for all users
        $startDate = \Illuminate\Support\Carbon::now()->subDays(29)->startOfDay();
        $hitCounts = $user->profileHits()
            ->where('created_at', '>=', $startDate)
            ->selectRaw('action_type, COUNT(*) as count')
            ->groupBy('action_type')
            ->pluck('count', 'action_type');

        $viewsCount     = (int) $hitCounts->get('view', 0);
        $downloadsCount = (int) $hitCounts->get('vcard_download', 0);

        $metrics = [
            'total_views'     => $viewsCount,
            'total_downloads' => $downloadsCount,
            'conversion_rate' => $viewsCount > 0
                ? round(($downloadsCount / $viewsCount) * 100, 1)
                : 0,
        ];

        // Resolve seller IDs and query store metrics only for business accounts / sub-accounts
        $owner = $user->isSubAccount() ? ($user->parentAccount ?? $user) : $user;
        if ($owner->isBusiness()) {
            $sellerIds = $owner->isParent()
                ? $owner->subAccounts()->pluck('id')->push($owner->id)->toArray()
                : [$owner->id];

            // Store Orders (accessible to business users who receive store purchases)
            $ordersCount  = Order::whereIn('seller_user_id', $sellerIds)->count();
            $recentOrders = Order::whereIn('seller_user_id', $sellerIds)
                ->latest()
                ->take(5)
                ->get(['id', 'customer_name', 'total', 'payment_status', 'created_at']);

            // Quote Requests (accessible to business users who receive service quotes)
            $quotesCount  = QuoteRequest::whereIn('seller_user_id', $sellerIds)->count();
            $recentQuotes = QuoteRequest::whereIn('seller_user_id', $sellerIds)
                ->with('product:id,name')
                ->latest()
                ->take(5)
                ->get(['id', 'product_id', 'customer_name', 'status', 'created_at']);

            // Leads (exclusive to Business accounts)
            $leadsCount  = Lead::whereIn('business_user_id', $sellerIds)->count();
            $recentLeads = Lead::whereIn('business_user_id', $sellerIds)
                ->with('businessUser:id,name')
                ->latest()
                ->take(5)
                ->get();
        }

        // Recent Inbound Connections (people who saved/connected with this user)
        $recentConnections = \App\Models\Connection::where('connected_user_id', $user->id)
            ->with(['user' => function ($q) {
                $q->select('id', 'name', 'username', 'account_type', 'profile_data');
            }])
            ->latest('created_at')
            ->take(5)
            ->get()
            ->map(function ($conn) {
                $u  = $conn->user;
                $pd = $u?->profile_data ?? [];
                return [
                    'id'           => $conn->id,
                    'name'         => $u?->name ?? 'User',
                    'username'     => $u?->username ?? '',
                    'avatar'       => $pd['avatar'] ?? null,
                    'account_type' => $u?->account_type ?? 'personal',
                    'created_at'   => $conn->created_at?->diffForHumans(),
                ];
            });

        // Team management overview (for business parent accounts)
        $teamStats = null;
        if ($user->isBusiness() && $user->isParent()) {
            $teamStats = [
                'total_members'    => $user->subAccounts()->count(),
                'active_members'   => $user->subAccounts()->where('is_active', true)->count(),
                'unassigned_cards' => \App\Models\NfcCard::where('business_id', $user->id)->whereNull('user_id')->count(),
            ];
        }

        $latestOrder = \App\Models\CardOrder::with('nfcCard')->where('user_id', $user->id)->latest()->first();

        return Inertia::render('Dashboard/Index', [
            'stats' => [
                'leads_count'          => $leadsCount,
                'network_count'        => $networkCount,
                'followers_count'      => $inboundFollowers,
                'following_count'      => $outboundFollowing,
                'total_views'          => $metrics['total_views'],
                'total_downloads'      => $metrics['total_downloads'],
                'conversion_rate'      => $metrics['conversion_rate'],
                'nfc_active'           => $user->nfc_active,
                'has_system_access'    => $user->hasSystemAccess(),
                'account_type'         => $user->account_type,
                'orders_count'         => $ordersCount,
                'quotes_count'         => $quotesCount,
            ],
            'profile_data'        => $user->profile_data ?? [],
            'payment_details'     => $user->payment_details ?? [],
            'has_portfolio'       => $user->portfolio()->exists(),
            'public_url'          => url('/p/' . $user->username),
            'latest_order'        => $latestOrder,
            'recent_leads'        => $recentLeads,
            'recent_orders'       => $recentOrders,
            'recent_quotes'       => $recentQuotes,
            'recent_connections'  => $recentConnections,
            'team_stats'          => $teamStats,
            'analytics_metrics'   => $metrics,
        ]);
    }
}
