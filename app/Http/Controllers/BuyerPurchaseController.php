<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Models\ProductVariantCombination;
use App\Models\Setting;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class BuyerPurchaseController extends Controller
{
    /**
     * Display all purchases made by the authenticated user across stores.
     */
    public function index(Request $request)
    {
        $user = $request->user();
        $userEmail = strtolower($user->email);

        // Base query: Match orders where buyer_user_id is the user's ID OR email matches (case-insensitive)
        $baseQuery = Order::query()->where(function ($q) use ($user, $userEmail) {
            $q->where('buyer_user_id', $user->id)
              ->orWhereRaw('LOWER(customer_email) = ?', [$userEmail]);
        });

        // Shopee-style tab counts (evaluated against the user's total purchase list)
        $tabCounts = [
            'all' => (clone $baseQuery)->count(),
            'to_pay' => (clone $baseQuery)
                ->where('payment_status', 'pending')
                ->where('order_status', '!=', 'cancelled')
                ->count(),
            'to_ship' => (clone $baseQuery)
                ->where('payment_status', 'paid')
                ->whereIn('order_status', ['pending', 'confirmed', 'processing'])
                ->count(),
            'to_receive' => (clone $baseQuery)
                ->where('order_status', 'shipped')
                ->count(),
            'completed' => (clone $baseQuery)
                ->where('order_status', 'completed')
                ->count(),
            'cancelled' => (clone $baseQuery)
                ->where(function ($q) {
                    $q->where('order_status', 'cancelled')
                      ->orWhere('payment_status', 'cancelled');
                })
                ->count(),
        ];

        $tab = $request->query('tab', 'all');
        $query = clone $baseQuery;

        switch ($tab) {
            case 'to_pay':
                $query->where('payment_status', 'pending')
                      ->where('order_status', '!=', 'cancelled');
                break;
            case 'to_ship':
                $query->where('payment_status', 'paid')
                      ->whereIn('order_status', ['pending', 'confirmed', 'processing']);
                break;
            case 'to_receive':
                $query->where('order_status', 'shipped');
                break;
            case 'completed':
                $query->where('order_status', 'completed');
                break;
            case 'cancelled':
                $query->where(function ($q) {
                    $q->where('order_status', 'cancelled')
                      ->orWhere('payment_status', 'cancelled');
                });
                break;
            default:
                // 'all' tab shows everything
                break;
        }

        // Search keyword filter
        if ($search = $request->query('search')) {
            $search = trim($search);
            $query->where(function ($q) use ($search) {
                $q->where('id', 'like', "%{$search}%")
                  ->orWhere('invoice_number', 'like', "%{$search}%")
                  ->orWhere('payment_reference', 'like', "%{$search}%")
                  ->orWhereHas('items', function ($iq) use ($search) {
                      $iq->where('product_name', 'like', "%{$search}%");
                  })
                  ->orWhereHas('seller', function ($sq) use ($search) {
                      $sq->where('name', 'like', "%{$search}%")
                         ->orWhere('username', 'like', "%{$search}%");
                  });
            });
        }

        $purchases = $query->with([
            'items.product:id,name,image_path,listing_type,is_price_variable',
            'seller:id,name,username,email,profile_data'
        ])
        ->latest()
        ->paginate(10)
        ->withQueryString();

        return Inertia::render('Dashboard/Purchases', [
            'purchases' => $purchases,
            'activeTab' => $tab,
            'tabCounts' => $tabCounts,
            'filters'   => $request->only(['tab', 'search']),
        ]);
    }

    /**
     * Cancel an order if it is still in pending/confirmed status.
     */
    public function cancel(Request $request, Order $order)
    {
        $user = $request->user();

        // Ensure order belongs to the buyer (case-insensitive email matching)
        $isOwner = ($order->buyer_user_id === $user->id)
            || (strcasecmp((string) $order->customer_email, (string) $user->email) === 0);
        if (!$isOwner) {
            abort(403, 'Unauthorized action.');
        }

        // Check cancellation window from platform settings
        $cancellationHours = (int) Setting::get('order_cancellation_hours', '24');
        if ($cancellationHours > 0 && $order->created_at && $order->created_at->addHours($cancellationHours)->isPast()) {
            return back()->with('error', "Orders cannot be cancelled after {$cancellationHours} hours from placement.");
        }

        if (!in_array($order->order_status, ['pending', 'confirmed'])) {
            return back()->with('error', 'This order cannot be cancelled because it is already being processed or shipped.');
        }

        DB::transaction(function () use ($order) {
            $lockedOrder = Order::where('id', $order->id)->lockForUpdate()->first();
            if (!$lockedOrder || $lockedOrder->order_status === 'cancelled') {
                return;
            }

            $lockedOrder->update([
                'order_status' => 'cancelled',
            ]);

            // Restore stock back to products & variant combinations
            $lockedOrder->load('items.product');
            foreach ($lockedOrder->items as $item) {
                $selectedVariants = $item->selected_variants;
                if ($selectedVariants && is_array($selectedVariants) && count($selectedVariants) > 0 && $item->product) {
                    $combo = ProductVariantCombination::where('product_id', $item->product_id)
                        ->get()
                        ->first(function ($c) use ($selectedVariants) {
                            return $c->combination == $selectedVariants;
                        });
                    if ($combo && $combo->stock !== null) {
                        $combo->increment('stock', $item->quantity);
                    }
                } elseif ($item->product && $item->product->stock !== null) {
                    $item->product->increment('stock', $item->quantity);
                }
            }
        });

        // Notify the seller
        try {
            $seller = $order->seller;
            if ($seller) {
                $seller->notify(new \App\Notifications\BuyerOrderCancelled($order));
            }
        } catch (\Throwable $e) {
            \Illuminate\Support\Facades\Log::warning('Cancel notification failed: ' . $e->getMessage());
        }

        return back()->with('message', 'Your order has been cancelled.');
    }
}
