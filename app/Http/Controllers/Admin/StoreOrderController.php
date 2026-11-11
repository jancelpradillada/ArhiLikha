<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use Illuminate\Http\Request;
use Inertia\Inertia;

class StoreOrderController extends Controller
{
    /**
     * Display a paginated listing of marketplace store orders across all creators.
     */
    public function index(Request $request)
    {
        $query = Order::with([
            'seller:id,name,username,email',
            'buyer:id,name,username,email',
            'items.product:id,name,image_path,listing_type',
        ])->latest();

        if ($search = $request->input('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('invoice_number', 'like', "%{$search}%")
                  ->orWhere('customer_name', 'like', "%{$search}%")
                  ->orWhere('customer_email', 'like', "%{$search}%")
                  ->orWhere('customer_phone', 'like', "%{$search}%")
                  ->orWhere('payment_reference', 'like', "%{$search}%")
                  ->orWhereHas('seller', function ($sq) use ($search) {
                      $sq->where('name', 'like', "%{$search}%")
                         ->orWhere('username', 'like', "%{$search}%")
                         ->orWhere('email', 'like', "%{$search}%");
                  });
            });
        }

        if ($status = $request->input('order_status')) {
            if ($status !== 'all') {
                $query->where('order_status', $status);
            }
        }

        if ($paymentStatus = $request->input('payment_status')) {
            if ($paymentStatus !== 'all') {
                $query->where('payment_status', $paymentStatus);
            }
        }

        $stats = [
            'total_orders'     => Order::count(),
            'pending_orders'   => Order::where('order_status', 'pending')->count(),
            'completed_orders' => Order::where('order_status', 'completed')->count(),
            'gross_volume'     => (float) Order::where('payment_status', 'paid')->sum('total'),
        ];

        $orders = $query->paginate(15)->withQueryString();

        return Inertia::render('Admin/StoreOrders', [
            'orders'  => $orders,
            'stats'   => $stats,
            'filters' => [
                'search'         => $request->input('search', ''),
                'order_status'   => $request->input('order_status', 'all'),
                'payment_status' => $request->input('payment_status', 'all'),
            ],
        ]);
    }

    /**
     * Update the status or administrative notes on a marketplace order.
     */
    public function updateStatus(Request $request, Order $order)
    {
        $validated = $request->validate([
            'order_status'   => 'nullable|string|in:pending,processing,completed,cancelled',
            'payment_status' => 'nullable|string|in:pending,paid,failed,refunded',
            'notes'          => 'nullable|string|max:1000',
        ]);

        $order->update(array_filter($validated, fn($val) => !is_null($val)));

        return redirect()->back()->with('success', "Order #{$order->invoice_number} updated successfully.");
    }
}
