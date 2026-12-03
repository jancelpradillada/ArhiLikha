<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\Product;
use App\Models\CardOrder;
use App\Models\PricingPlan;
use App\Models\Portfolio;
use App\Models\ProfileHit;
use App\Models\Lead;
use App\Models\Connection;
use App\Models\StoreReport;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Inertia\Inertia;

class DashboardController extends Controller
{
    public function index()
    {
        $now    = Carbon::now();
        $last30 = Carbon::now()->subDays(30);

        // ── Revenue ────────────────────────────────────────────────────────────
        $cardOrderRevenue    = (float) CardOrder::where('payment_status', 'paid')
            ->sum(\Illuminate\Support\Facades\DB::raw('amount + COALESCE(shipping_fee, 0)'));
        $cardOrderRevenue30d = (float) CardOrder::where('payment_status', 'paid')
            ->where('updated_at', '>=', $last30)
            ->sum(\Illuminate\Support\Facades\DB::raw('amount + COALESCE(shipping_fee, 0)'));

        $storeRevenue        = (float) \App\Models\Order::where('payment_status', 'paid')->sum('total');
        $storeRevenue30d     = (float) \App\Models\Order::where('payment_status', 'paid')
            ->where('updated_at', '>=', $last30)
            ->sum('total');

        $totalRevenue        = $cardOrderRevenue + $storeRevenue;

        // ── User Breakdown ─────────────────────────────────────────────────────
        $totalUsers     = User::where('system_role', 'user')->count();
        $personalUsers  = User::where('account_type', 'personal')->where('system_role', 'user')->count();
        $businessUsers  = User::where('account_type', 'business')->where('system_role', 'user')->count();
        $newUsers30d    = User::where('system_role', 'user')->where('created_at', '>=', $last30)->count();
        $nfcActiveUsers = User::where('nfc_active', true)->count();

        // ── Card Orders ────────────────────────────────────────────────────────
        $ordersTotal      = CardOrder::count();
        $ordersPaid       = CardOrder::where('payment_status', 'paid')->count();
        $ordersPending    = CardOrder::where('status', 'pending')->count();
        $ordersProcessing = CardOrder::where('status', 'processing')->count();
        $ordersShipped    = CardOrder::where('status', 'shipped')->count();
        $ordersCompleted  = CardOrder::where('status', 'completed')->count();
        $newOrders30d     = CardOrder::where('created_at', '>=', $last30)->count();

        // ── Engagement & Reports ─────────────────────────────────────────────
        $profileViews     = ProfileHit::where('action_type', 'view')->count();
        $profileViews30d  = ProfileHit::where('action_type', 'view')->where('created_at', '>=', $last30)->count();
        $vcardDownloads   = ProfileHit::where('action_type', 'vcard_download')->count();
        $leadsTotal       = Lead::count();
        $connectionsTotal = Connection::count();
        $portfoliosCount  = Portfolio::count();
        $isStoreEnabled   = \App\Models\Setting::get('store_enabled', 'true') !== 'false';
        $productsCount    = $isStoreEnabled ? Product::count() : 0;
        $pendingReports   = $isStoreEnabled ? StoreReport::where('status', 'pending')->count() : 0;
        $totalReports     = $isStoreEnabled ? StoreReport::count() : 0;

        // ── Recent Activity ────────────────────────────────────────────────────
        $recentOrders = CardOrder::with('user')
            ->latest()
            ->take(6)
            ->get()
            ->map(fn($o) => [
                'id'             => $o->id,
                'user_name'      => $o->user?->name ?? $o->shipping_name,
                'user_email'     => $o->user?->email ?? '—',
                'account_type'   => $o->user?->account_type ?? 'personal',
                'status'         => $o->status,
                'payment_status' => $o->payment_status,
                'payment_method' => $o->payment_method,
                'amount'         => $o->amount,
                'created_at'     => $o->created_at->diffForHumans(),
            ]);

        $recentUsers = User::where('system_role', 'user')
            ->latest()
            ->take(6)
            ->get()
            ->map(fn($u) => [
                'id'           => $u->id,
                'name'         => $u->name,
                'email'        => $u->email,
                'username'     => $u->username,
                'account_type' => $u->account_type,
                'nfc_active'   => $u->nfc_active,
                'created_at'   => $u->created_at->diffForHumans(),
            ]);

        // ── Commercial & Health Metrics ─────────────────────────────────────
        $totalPaidOrders    = $ordersPaid + (int) \App\Models\Order::where('payment_status', 'paid')->count();
        $aov                = $totalPaidOrders > 0 ? round($totalRevenue / $totalPaidOrders, 2) : 0;
        $nfcPenetrationRate = $totalUsers > 0 ? round(($nfcActiveUsers / $totalUsers) * 100, 1) : 0;
        $conversionRate     = $profileViews > 0 ? round(($vcardDownloads / $profileViews) * 100, 1) : 0;

        return Inertia::render('Admin/Dashboard', [
            'stats' => [
                'total_users'          => $totalUsers,
                'personal_users'       => $personalUsers,
                'business_users'       => $businessUsers,
                'new_users_30d'        => $newUsers30d,
                'nfc_active'           => $nfcActiveUsers,
                'nfc_penetration_rate' => $nfcPenetrationRate,
                'orders_total'         => $ordersTotal,
                'orders_paid'          => $ordersPaid,
                'orders_pending'       => $ordersPending,
                'orders_processing'    => $ordersProcessing,
                'orders_shipped'       => $ordersShipped,
                'orders_completed'     => $ordersCompleted,
                'new_orders_30d'       => $newOrders30d,
                'profile_views'        => $profileViews,
                'profile_views_30d'    => $profileViews30d,
                'vcard_downloads'      => $vcardDownloads,
                'conversion_rate'      => $conversionRate,
                'leads'                => $leadsTotal,
                'connections'          => $connectionsTotal,
                'portfolios'           => $portfoliosCount,
                'products'             => $productsCount,
                'pending_reports'      => $pendingReports,
                'total_reports'        => $totalReports,
                'total_products'       => $productsCount,
            ],
            'financials' => [
                'card_order_revenue'    => $cardOrderRevenue,
                'card_order_revenue_30d'=> $cardOrderRevenue30d,
                'store_revenue'         => $storeRevenue,
                'store_revenue_30d'     => $storeRevenue30d,
                'total_revenue'         => $totalRevenue,
                'aov'                   => $aov,
            ],
            'recent_orders' => $recentOrders,
            'recent_users'  => $recentUsers,
        ]);
    }
}
