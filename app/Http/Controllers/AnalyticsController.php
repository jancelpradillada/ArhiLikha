<?php

namespace App\Http\Controllers;  

use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Carbon;

class AnalyticsController extends Controller
{
    /**
     * Display the analytics dashboard.
     */
    public function index(Request $request)
    {
        $user = $request->user();

        if ($user->account_type !== 'business') {
            abort(403, 'Analytics is available for Business accounts only.');
        }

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

        return Inertia::render('Dashboard/Analytics', [
            'chartLabels'    => $chartLabels,
            'chartData'      => $chartData,
            'metrics'        => $metrics,
            'topLocations'   => $locations,
            'sub_accounts'   => $subAccounts,
            'filter_user_id' => $filterUserId,
            'days'           => $days,
        ]);
    }
}
