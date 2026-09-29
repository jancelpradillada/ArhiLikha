<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Models\Order;

class DashboardOrderController extends Controller
{
    public function index(Request $request)
    {
        $user  = $request->user();
        if ($user->account_type !== 'business' && !$user->isSubAccount()) {
            abort(403, 'Seller orders management is available for Business accounts only.');
        }

        $query = Order::query();

        if ($user->isParent()) {
            $userIds = $user->subAccounts()->pluck('id')->push($user->id)->toArray();
            $query->whereIn('seller_user_id', $userIds);
        } elseif ($user->isSubAccount()) {
            // Sub-accounts share their parent's store; orders belong to the parent's seller ID
            $owner   = $user->parentAccount ?? $user;
            $userIds = $owner->subAccounts()->pluck('id')->push($owner->id)->toArray();
            $query->whereIn('seller_user_id', $userIds);
        } else {
            $query->where('seller_user_id', $user->id);
        }

        $orders = $query->with(['items', 'seller:id,name,username'])->latest()->get();

        return Inertia::render('Dashboard/Orders', [
            'orders' => $orders,
        ]);
    }

    public function update(Request $request, Order $order)
    {
        $user = $request->user();
        $canUpdate = false;
        
        if ($order->seller_user_id === $user->id) {
            $canUpdate = true;
        } elseif ($user->isParent()) {
            $subAccountIds = $user->subAccounts()->pluck('id')->toArray();
            if (in_array($order->seller_user_id, $subAccountIds)) {
                $canUpdate = true;
            }
        } elseif ($user->isSubAccount()) {
            $owner = $user->parentAccount ?? $user;
            if ($order->seller_user_id === $owner->id) {
                $canUpdate = true;
            }
        }

        if (!$canUpdate) {
            abort(403);
        }

        $validated = $request->validate([
            'payment_status' => 'sometimes|required|in:pending,paid,refunded,cancelled',
            'order_status'   => 'sometimes|required|in:pending,confirmed,processing,shipped,completed,cancelled',
        ]);

        \Illuminate\Support\Facades\DB::transaction(function () use ($order, $validated) {
            $lockedOrder = Order::where('id', $order->id)->lockForUpdate()->first();
            if (!$lockedOrder) return;

            $previousStatus = $lockedOrder->order_status;

            if (isset($validated['order_status']) && $previousStatus === 'cancelled' && $validated['order_status'] !== 'cancelled') {
                throw \Illuminate\Validation\ValidationException::withMessages([
                    'order_status' => 'A cancelled order cannot be reactivated because stock was already restored to inventory.',
                ]);
            }

            $lockedOrder->update($validated);

            // If order was newly cancelled, return item stock to product/variant inventory
            if (isset($validated['order_status']) && $validated['order_status'] === 'cancelled' && $previousStatus !== 'cancelled') {
                $lockedOrder->load('items.product');
                foreach ($lockedOrder->items as $item) {
                    $selectedVariants = $item->selected_variants;
                    if ($selectedVariants && is_array($selectedVariants) && count($selectedVariants) > 0 && $item->product) {
                        $combo = \App\Models\ProductVariantCombination::where('product_id', $item->product_id)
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
            }
        });

        // Feature 6: Notify the customer by email when order status changes
        if (isset($validated['order_status'])) {
            $freshOrder = Order::with(['seller', 'items'])->find($order->id);
            if ($freshOrder && $freshOrder->customer_email) {
                try {
                    \Illuminate\Support\Facades\Mail::to($freshOrder->customer_email)
                        ->queue(new \App\Mail\OrderStatusUpdated($freshOrder, $validated['order_status']));
                } catch (\Throwable $e) {
                    \Illuminate\Support\Facades\Log::warning('Order status email failed: ' . $e->getMessage());
                }
            }
        }

        // Auto-issue & email PDF invoice when payment status is approved as paid
        if (isset($validated['payment_status']) && $validated['payment_status'] === 'paid') {
            $freshOrder = Order::with(['seller', 'items'])->find($order->id);
            if ($freshOrder && $freshOrder->customer_email) {
                try {
                    if (!$freshOrder->invoice_number) {
                        $freshOrder->invoice_number = 'INV-' . date('Ymd') . '-' . str_pad($freshOrder->id, 5, '0', STR_PAD_LEFT);
                        $freshOrder->invoice_issued_at = now();
                        $freshOrder->save();
                    }
                    $pdf = \Barryvdh\DomPDF\Facade\Pdf::loadView('pdf.invoice', ['order' => $freshOrder]);
                    \Illuminate\Support\Facades\Mail::to($freshOrder->customer_email)
                        ->send(new \App\Mail\InvoiceIssued($freshOrder, $pdf->output()));
                } catch (\Throwable $e) {
                    \Illuminate\Support\Facades\Log::warning('Auto invoice email on payment failed: ' . $e->getMessage());
                }
            }
        }

        return back()->with('message', 'Order updated successfully.');
    }

    public function updateItems(Request $request, Order $order)
    {
        $user = $request->user();
        $canUpdate = false;
        
        if ($order->seller_user_id === $user->id) {
            $canUpdate = true;
        } elseif ($user->isParent()) {
            $subAccountIds = $user->subAccounts()->pluck('id')->toArray();
            if (in_array($order->seller_user_id, $subAccountIds)) {
                $canUpdate = true;
            }
        } elseif ($user->isSubAccount()) {
            $owner = $user->parentAccount ?? $user;
            if ($order->seller_user_id === $owner->id) {
                $canUpdate = true;
            }
        }

        if (!$canUpdate) {
            abort(403);
        }

        $validated = $request->validate([
            'items' => 'required|array',
            'items.*.id' => 'required|exists:order_items,id,order_id,' . $order->id,
            'items.*.product_price' => 'required|numeric|min:0',
            'items.*.quantity' => 'required|integer|min:1',
            'tax_amount' => 'nullable|numeric|min:0',
            'discount_amount' => 'nullable|numeric|min:0',
        ]);

        \Illuminate\Support\Facades\DB::transaction(function () use ($order, $validated) {
            $lockedOrder = Order::where('id', $order->id)->lockForUpdate()->first();
            if (!$lockedOrder) return;

            $subtotal = 0;
            foreach ($validated['items'] as $itemData) {
                $item = $lockedOrder->items()->where('id', $itemData['id'])->first();
                if ($item) {
                    $item->product_price = $itemData['product_price'];
                    $item->quantity = $itemData['quantity'];
                    $item->line_total = $item->product_price * $item->quantity;
                    $item->save();
                    
                    $subtotal += $item->line_total;
                }
            }

            $tax = $validated['tax_amount'] ?? $lockedOrder->tax_amount;
            $discount = $validated['discount_amount'] ?? $lockedOrder->discount_amount;
            $total = max(0, $subtotal + $tax - $discount);

            $lockedOrder->update([
                'subtotal' => $subtotal,
                'tax_amount' => $tax,
                'discount_amount' => $discount,
                'total' => $total,
            ]);
        });

        return back()->with('message', 'Order items and pricing updated successfully.');
    }

    public function issueInvoice(Request $request, Order $order)
    {
        $user = $request->user();
        $canUpdate = false;
        
        if ($order->seller_user_id === $user->id) {
            $canUpdate = true;
        } elseif ($user->isParent()) {
            $subAccountIds = $user->subAccounts()->pluck('id')->toArray();
            if (in_array($order->seller_user_id, $subAccountIds)) {
                $canUpdate = true;
            }
        } elseif ($user->isSubAccount()) {
            // BUG-03: Sub-accounts share their parent's store; allow them to issue invoices
            $owner = $user->parentAccount ?? $user;
            if ($order->seller_user_id === $owner->id) {
                $canUpdate = true;
            }
        }

        if (!$canUpdate) {
            abort(403);
        }

        $request->validate([
            'due_date' => 'nullable|date',
        ]);

        if (!$order->invoice_number) {
            $order->invoice_number = 'INV-' . date('Ymd') . '-' . str_pad($order->id, 5, '0', STR_PAD_LEFT);
            $order->invoice_issued_at = now();
        }

        if ($request->has('due_date')) {
            $order->due_date = $request->due_date;
        }

        $order->save();
        $order->load(['seller', 'items']);

        $pdf = \Barryvdh\DomPDF\Facade\Pdf::loadView('pdf.invoice', ['order' => $order]);
        $pdfContent = $pdf->output();

        \Illuminate\Support\Facades\Mail::to($order->customer_email)->send(new \App\Mail\InvoiceIssued($order, $pdfContent));

        return back()->with('message', 'Invoice generated and emailed to the customer successfully.');
    }
}
