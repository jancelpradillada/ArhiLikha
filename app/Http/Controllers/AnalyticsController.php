<?php

namespace App\Http\Controllers;  

use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

class AnalyticsController extends Controller
{
    /**
     * Display the analytics dashboard.
     */
    public function index(Request $request)
    {
        $user = $request->user();
        // BUG-07: Analytics is shown to all users on their dashboard, so the full
        // analytics page should not be business-only either. Remove the restriction.

        // Date range — default to last 7 days
        $allowedDays = [7, 14, 30, 90];
        $days        = (int) $request->query('days', 7);
        if (!in_array($days, $allowedDays)) {
            $days = 7;
        }

        $startDate = Carbon::now()->subDays($days - 1)->startOfDay();

        $subAccounts  = [];
        $filterUserId = $request->query('user_id');
        $query        = \App\Models\ProfileHit::where('created_at', '>=', $startDate);

        if ($user->isParent()) {
            $subAccounts = $user->subAccounts()->get(['id', 'name', 'username']);
            $userIds     = $subAccounts->pluck('id')->push($user->id)->toArray();

            if ($filterUserId && in_array($filterUserId, $userIds)) {
                $query->where('user_id', $filterUserId);
            } else {
                $query->whereIn('user_id', $userIds);
            }
        } else {
            $query->where('user_id', $user->id);
        }

        $hits      = $query->get();
        $views     = $hits->where('action_type', 'view');
        $downloads = $hits->where('action_type', 'vcard_download');

        // Group views by day
        $dailyViews = $views->groupBy(function ($hit) {
            return $hit->created_at->format('M d');
        })->map->count();

        // Fill every day in the range with 0 where no data exists
        $chartLabels = [];
        $chartData   = [];
        for ($i = $days - 1; $i >= 0; $i--) {
            $date          = Carbon::now()->subDays($i)->format('M d');
            $chartLabels[] = $date;
            $chartData[]   = $dailyViews->get($date, 0);
        }

        $metrics = [
            'total_views'     => $views->count(),
            'total_downloads' => $downloads->count(),
            'conversion_rate' => $views->count() > 0
                ? round(($downloads->count() / $views->count()) * 100, 1)
                : 0,
        ];

        // Top locations
        $locations = $views->whereNotNull('location')
            ->groupBy('location')
            ->map(fn ($hits, $location) => ['name' => $location, 'count' => $hits->count()])
            ->sortByDesc('count')
            ->take(5)
            ->values()
            ->toArray();

        // ── Store & Revenue Analytics (Feature 5) ──────────────────────────
        // Only fetch orders that are not cancelled
        $ordersQuery = \App\Models\Order::where('created_at', '>=', $startDate)
            ->where('order_status', '!=', 'cancelled');
            
        if ($user->isParent()) {
            if ($filterUserId && in_array($filterUserId, $userIds)) {
                $ordersQuery->where('seller_user_id', $filterUserId);
            } else {
                $ordersQuery->whereIn('seller_user_id', $userIds);
            }
        } else {
            $ordersQuery->where('seller_user_id', $user->id);
        }

        $orders = $ordersQuery->get();

        $metrics['total_orders'] = $orders->count();
        $metrics['total_revenue'] = $orders->sum('total');

        // Group revenue by day
        $dailyRevenue = $orders->groupBy(function ($order) {
            return $order->created_at->format('M d');
        })->map->sum('total');

        $revenueChartData = [];
        for ($i = $days - 1; $i >= 0; $i--) {
            $date = Carbon::now()->subDays($i)->format('M d');
            $revenueChartData[] = $dailyRevenue->get($date, 0);
        }

        // Top Products
        $orderIds = $orders->pluck('id');
        $topProducts = \App\Models\OrderItem::whereIn('order_id', $orderIds)
            ->select('product_name', DB::raw('SUM(quantity) as total_sold'), DB::raw('SUM(line_total) as total_revenue'))
            ->groupBy('product_name')
            ->orderByDesc('total_sold')
            ->take(5)
            ->get()
            ->toArray();

        return Inertia::render('Dashboard/Analytics', [
            'chartLabels'       => $chartLabels,
            'chartData'         => $chartData,
            'revenueChartData'  => $revenueChartData,
            'metrics'           => $metrics,
            'topLocations'      => $locations,
            'topProducts'       => $topProducts,
            'sub_accounts'      => $subAccounts,
            'filter_user_id'    => $filterUserId,
            'days'              => $days,
        ]);
    }
}
