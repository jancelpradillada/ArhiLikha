<?php

namespace App\Http\Middleware;

use App\Models\Setting;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureStoreIsEnabled
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $storeEnabled = true;

        try {
            if (\Illuminate\Support\Facades\Schema::hasTable('settings')) {
                $settingValue = Setting::get('store_enabled', 'true');
                $storeEnabled = ($settingValue !== 'false' && $settingValue !== false);
            }
        } catch (\Throwable $e) {
            // Fallback gracefully during migrations or setup
            $storeEnabled = true;
        }

        // If store is enabled, allow all requests
        if ($storeEnabled) {
            return $next($request);
        }

        // For AJAX, API, or JSON requests (order placement, promo validation, quotes, reviews, reports)
        if ($request->expectsJson() || $request->is('*/store/order*') || $request->is('*/store/promo/*') || $request->is('*/store/quote/*') || $request->is('*/store/reviews/*') || $request->is('*/store/report*') || $request->is('*/reports/*')) {
            return response()->json([
                'message' => 'The store is currently disabled and launching soon.',
            ], 403);
        }

        // For admin store and issue report routes
        if ($request->is('admin/stores*') || $request->is('admin/reports*')) {
            return redirect()->route('admin.dashboard')->with('error', 'The Store & Marketplace feature is currently disabled and launching soon. You can enable it anytime in System Settings.');
        }

        // For seller / user dashboard store management routes
        if ($request->is('dashboard/store*') || $request->is('dashboard/orders*') || $request->is('dashboard/purchases*') || $request->is('dashboard/quotes*') || $request->is('dashboard/reports*')) {
            return redirect()->route('dashboard')->with('error', 'The store feature is currently disabled and will be launched in an upcoming release.');
        }

        // For public store URLs (/p/{username}/store*), redirect back to the user's main profile
        $username = $request->route('username');
        if ($username) {
            return redirect()->route('public.profile', ['username' => $username])
                ->with('info', 'The creator store is currently unavailable and launching soon.');
        }

        return redirect()->route('home')->with('info', 'The store is currently disabled.');
    }
}
