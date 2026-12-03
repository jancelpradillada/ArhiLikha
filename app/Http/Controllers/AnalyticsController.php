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

        // Check if store module is globally enabled
        $isStoreEnabled = \App\Models\Setting::get('store_enabled', 'true') === 'true';

        $hasSystemAccess = $user->hasSystemAccess();

        if (!$hasSystemAccess) {
            return Inertia::render('Dashboard/Analytics', [
                'has_system_access' => false,
                'chartLabels'       => [],
                'chartData'         => [],
                'revenueChartData'  => [],
                'metrics'           => [
                    'total_views'          => 0,
                    'total_downloads'      => 0,
                    'total_leads'          => 0,
                    'conversion_rate'      => 0,
                    'lead_conversion_rate' => 0,
                    'total_orders'         => 0,
                    'total_revenue'        => 0,
                ],
                'topLocations'      => [],
                'topProducts'       => [],
                'teamPerformance'   => [],
                'sub_accounts'      => [],
                'filter_user_id'    => null,
                'days'              => 7,
                'start_date'        => Carbon::now()->subDays(6)->format('Y-m-d'),
                'end_date'          => Carbon::now()->format('Y-m-d'),
                'is_custom_range'   => false,
                'is_store_enabled'  => $isStoreEnabled,
            ]);
        }

        // Date range — support custom start_date and end_date or presets (7, 14, 30, 90)
        $startDateParam = $request->query('start_date');
        $endDateParam   = $request->query('end_date');
        $isCustomRange  = false;

        if ($startDateParam && $endDateParam) {
            try {
                $startDate = Carbon::parse($startDateParam)->startOfDay();
                $endDate   = Carbon::parse($endDateParam)->endOfDay();

                if ($startDate->gt($endDate)) {
                    $temp      = $startDate;
                    $startDate = $endDate->copy()->startOfDay();
                    $endDate   = $temp->copy()->endOfDay();
                }

                if ($startDate->diffInDays($endDate) > 365) {
                    $startDate = $endDate->copy()->subDays(365)->startOfDay();
                }

                $days          = $startDate->diffInDays($endDate) + 1;
                $isCustomRange = true;
            } catch (\Exception $e) {
                $startDate = Carbon::now()->subDays(6)->startOfDay();
                $endDate   = Carbon::now()->endOfDay();
                $days      = 7;
            }
        } else {
            $allowedDays = [7, 14, 30, 90];
            $days        = (int) $request->query('days', 7);
            if (!in_array($days, $allowedDays)) {
                $days = 7;
            }
            $startDate = Carbon::now()->subDays($days - 1)->startOfDay();
            $endDate   = Carbon::now()->endOfDay();
        }

        $subAccounts  = [];
        $filterUserId = $request->query('user_id');
        $query        = \App\Models\ProfileHit::whereBetween('created_at', [$startDate, $endDate]);

        $userIds = [$user->id];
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
        $currentDate = $startDate->copy();
        while ($currentDate->lte($endDate)) {
            $dateKey       = $currentDate->format('M d');
            $chartLabels[] = $dateKey;
            $chartData[]   = $dailyViews->get($dateKey, 0);
            $currentDate->addDay();
        }

        // Query Leads captured in this date range
        $leadsQuery = \App\Models\Lead::whereBetween('created_at', [$startDate, $endDate]);
        if ($user->isParent()) {
            if ($filterUserId && in_array($filterUserId, $userIds)) {
                $leadsQuery->where('business_user_id', $filterUserId);
            } else {
                $leadsQuery->whereIn('business_user_id', $userIds);
            }
        } else {
            $leadsQuery->where('business_user_id', $user->id);
        }
        $leadsCount = $leadsQuery->count();

        $metrics = [
            'total_views'          => $views->count(),
            'total_downloads'      => $downloads->count(),
            'total_leads'          => $leadsCount,
            'total_orders'         => null,
            'total_revenue'        => null,
            'conversion_rate'      => $views->count() > 0
                ? round(($downloads->count() / $views->count()) * 100, 1)
                : 0,
            'lead_conversion_rate' => $views->count() > 0
                ? round(($leadsCount / $views->count()) * 100, 1)
                : 0,
        ];

        // Top locations
        $locations = $views->whereNotNull('location')
            ->filter(fn ($h) => trim((string)$h->location) !== '')
            ->groupBy('location')
            ->map(fn ($hList, $loc) => ['name' => $loc, 'count' => $hList->count()])
            ->sortByDesc('count')
            ->take(5)
            ->values()
            ->toArray();

        // Team Member Performance Leaderboard (for Organization/Business accounts)
        $teamPerformance = [];
        if ($user->isParent() && $subAccounts->count() > 0) {
            $allMembers = $subAccounts->concat([
                (object) [
                    'id'       => $user->id,
                    'name'     => $user->name . ' (Admin/Owner)',
                    'username' => $user->username,
                ]
            ]);

            foreach ($allMembers as $mem) {
                $memViews     = $hits->where('user_id', $mem->id)->where('action_type', 'view')->count();
                $memDownloads = $hits->where('user_id', $mem->id)->where('action_type', 'vcard_download')->count();
                $memLeads     = \App\Models\Lead::where('business_user_id', $mem->id)
                    ->whereBetween('created_at', [$startDate, $endDate])
                    ->count();

                $teamPerformance[] = [
                    'id'              => $mem->id,
                    'name'            => $mem->name,
                    'username'        => $mem->username,
                    'views'           => $memViews,
                    'downloads'       => $memDownloads,
                    'leads'           => $memLeads,
                    'conversion_rate' => $memViews > 0 ? round(($memDownloads / $memViews) * 100, 1) : 0,
                ];
            }

            usort($teamPerformance, fn ($a, $b) => $b['views'] <=> $a['views']);
        }

        // ── Store & Revenue Analytics (Feature 5) ──────────────────────────
        $revenueChartData = [];
        $topProducts      = [];

        if ($isStoreEnabled) {
            $ordersQuery = \App\Models\Order::whereBetween('created_at', [$startDate, $endDate])
                ->where('order_status', '!=', 'cancelled');

            if ($user->isParent()) {
                if ($filterUserId && in_array($filterUserId, $userIds)) {
                    $ordersQuery->where('seller_user_id', $filterUserId);
                } else {
                    $ordersQuery->whereIn('seller_user_id', $userIds);
                }
            } elseif ($user->isSubAccount()) {
                $owner = $user->parentAccount ?? $user;
                $parentUserIds = $owner->subAccounts()->pluck('id')->push($owner->id)->toArray();
                $ordersQuery->whereIn('seller_user_id', $parentUserIds);
            } else {
                $ordersQuery->where('seller_user_id', $user->id);
            }

            $orders = $ordersQuery->get();

            $metrics['total_orders']  = $orders->count();
            $metrics['total_revenue'] = $orders->sum('total');

            // Group revenue by day
            $dailyRevenue = $orders->groupBy(function ($order) {
                return $order->created_at->format('M d');
            })->map->sum('total');

            $currentRevDate = $startDate->copy();
            while ($currentRevDate->lte($endDate)) {
                $dateKey            = $currentRevDate->format('M d');
                $revenueChartData[] = $dailyRevenue->get($dateKey, 0);
                $currentRevDate->addDay();
            }

            // Top Products
            $orderIds    = $orders->pluck('id');
            $topProducts = \App\Models\OrderItem::whereIn('order_id', $orderIds)
                ->select('product_name', DB::raw('SUM(quantity) as total_sold'), DB::raw('SUM(line_total) as total_revenue'))
                ->groupBy('product_name')
                ->orderByDesc('total_sold')
                ->take(5)
                ->get()
                ->toArray();
        }

        return Inertia::render('Dashboard/Analytics', [
            'has_system_access' => true,
            'chartLabels'       => $chartLabels,
            'chartData'         => $chartData,
            'revenueChartData'  => $revenueChartData,
            'metrics'           => $metrics,
            'topLocations'      => $locations,
            'topProducts'       => $topProducts,
            'teamPerformance'   => $teamPerformance,
            'sub_accounts'      => $subAccounts,
            'filter_user_id'    => $filterUserId,
            'days'              => $days,
            'start_date'        => $startDate->format('Y-m-d'),
            'end_date'          => $endDate->format('Y-m-d'),
            'is_custom_range'   => $isCustomRange,
            'is_store_enabled'  => $isStoreEnabled,
        ]);
    }
}
