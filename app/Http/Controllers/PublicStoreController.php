<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Models\ProductVariantCombination;
use App\Models\Setting;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class PublicStoreController extends Controller
{
    /**
     * Display the full dedicated store page.
     */
    public function show(string $username)
    {
        $user = User::findCachedByUsername($username);
        if (!$user) {
            abort(404);
        }

        if (!$user->nfc_active || (!$user->isBusiness() && !$user->isSubAccount())) {
            abort(404, 'Store not found or unavailable.');
        }

        $productConstraint = function ($q) {
            $q->where(function ($sq) {
                $sq->whereNull('attributes->is_hidden_by_admin')
                   ->orWhere('attributes->is_hidden_by_admin', false);
            })
            ->withCount('reviews')->withAvg('reviews', 'rating')->with('variantCombinations');
        };

        if ($user->isSubAccount()) {
            $parent = $user->parentAccount()->with(['products' => $productConstraint])->first();
            if ($parent) {
                $user->setRelation('products', $parent->products);
            } else {
                $user->load(['products' => $productConstraint]);
            }
        } else {
            $user->load(['products' => $productConstraint]);
        }

        return Inertia::render('Store/Show', [
            'profile' => [
                'id'             => $user->id,
                'name'           => $user->name,
                'username'       => $user->username,
                'avatar'         => $user->profile_data['avatar'] ?? null,
                'tagline'        => $user->profile_data['tagline'] ?? null,
                'nfc_active'     => $user->nfc_active,
                'is_business'    => $user->isBusiness() || $user->isSubAccount(),
                'products_count' => $user->products->count(),
                'products'       => $user->products,
            ],
        ]);
    }

    /**
     * Display the checkout page. (Cart is stored client-side and passed up on submit).
     */
    public function checkout(string $username)
    {
        $user = User::findCachedByUsername($username);
        if (!$user) {
            abort(404);
        }

        if (!$user->nfc_active || (!$user->isBusiness() && !$user->isSubAccount())) {
            abort(404, 'Checkout not found or unavailable.');
        }

        $paymentDetails = $user->payment_details ?? [];
        if ($user->isSubAccount()) {
            $parent = $user->parentAccount()->first();
            if ($parent && !empty($parent->payment_details)) {
                $paymentDetails = $parent->payment_details;
            }
        }

        $allowCod = Setting::get('allow_cod', 'true') !== 'false';

        return Inertia::render('Store/Checkout', [
            'profile' => [
                'id'              => $user->id,
                'name'            => $user->name,
                'username'        => $user->username,
                'payment_details' => $paymentDetails,
            ],
            'allow_cod' => $allowCod,
        ]);
    }

    /**
     * Handle the order placement.
     */
    public function placeOrder(Request $request, string $username)
    {
        $user = User::findCachedByUsername($username);
        if (!$user) {
            abort(404);
        }

        if (!$user->nfc_active || (!$user->isBusiness() && !$user->isSubAccount())) {
            abort(404, 'Store is currently unavailable.');
        }

        $validated = $request->validate([
            'customer_name'              => 'required|string|max:255',
            'customer_email'             => 'required|email|max:255',
            'customer_phone'             => 'nullable|string|max:20',
            'payment_method'             => 'required|in:online,cod',
            'shipping_address'           => 'nullable|string',
            'payment_reference'          => 'nullable|string|max:255',
            'payment_proof'              => 'nullable|image|max:5120',
            'notes'                      => 'nullable|string',
            'items'                      => 'required|array|min:1',
            'items.*.id'                 => 'required|exists:products,id',
            'items.*.quantity'           => 'required|integer|min:1',
            'items.*.selected_variants'  => 'nullable|array',
            'promo_code'                 => 'nullable|string|max:50',
        ]);

        $allowCod = Setting::get('allow_cod', 'true') !== 'false';
        if ($validated['payment_method'] === 'cod') {
            if (!$allowCod) {
                return back()->withErrors(['payment_method' => 'Cash on Delivery is currently disabled by platform settings.']);
            }
            if (empty($validated['shipping_address'])) {
                return back()->withErrors(['shipping_address' => 'Shipping address is required for Cash on Delivery.']);
            }
        }

        $proofPath = null;
        if ($request->hasFile('payment_proof')) {
            $proofPath = $request->file('payment_proof')->store('payment_proofs', 'public');
        }

        // BUG-02: Eager-load parentAccount BEFORE the transaction to avoid lazy-loading inside a DB lock
        if ($user->isSubAccount()) {
            $user->load('parentAccount');
        }

        $order = DB::transaction(function () use ($validated, $user, $proofPath, $request) {
            $productOwner = $user->isSubAccount() ? ($user->parentAccount ?? $user) : $user;

            $order = Order::create([
                'seller_user_id'     => $productOwner->id,
                'buyer_user_id'      => $request->user()?->id,
                'customer_name'      => $validated['customer_name'],
                'customer_email'     => $validated['customer_email'],
                'customer_phone'     => $validated['customer_phone'] ?? null,
                'shipping_address'   => $validated['shipping_address'] ?? null,
                'payment_method'     => $validated['payment_method'],
                'payment_status'     => 'pending',
                'payment_reference'  => $validated['payment_reference'] ?? null,
                'payment_proof_path' => $proofPath,
                'notes'              => $validated['notes'] ?? null,
            ]);

            $subtotal = 0;

            foreach ($validated['items'] as $itemData) {
                // Fetch fresh product info with lock for security
                $product = $productOwner->products()->lockForUpdate()->findOrFail($itemData['id']);

                $selectedVariants = $itemData['selected_variants'] ?? null;
                $usedPrice = $product->price;

                if ($selectedVariants && is_array($selectedVariants) && count($selectedVariants) > 0) {
                    // Option B: find the specific variant combination and lock it
                    $combo = ProductVariantCombination::where('product_id', $product->id)
                        ->lockForUpdate()
                        ->get()
                        ->first(function ($c) use ($selectedVariants) {
                            return $c->combination == $selectedVariants;
                        });

                    if (!$combo) {
                        throw \Illuminate\Validation\ValidationException::withMessages([
                            'items' => "Selected variant for {$product->name} is no longer available.",
                        ]);
                    }

                    if ($combo->stock !== null && $combo->stock < $itemData['quantity']) {
                        $label = collect($selectedVariants)->map(fn ($v, $k) => "$k: $v")->implode(', ');
                        throw \Illuminate\Validation\ValidationException::withMessages([
                            'items' => "Not enough stock for {$product->name} ({$label}). Only {$combo->stock} left.",
                        ]);
                    }

                    $usedPrice = $combo->price;

                    if ($combo->stock !== null) {
                        $combo->decrement('stock', $itemData['quantity']);
                        $combo->refresh();
                        // Feature 3: Low-stock alert per combination
                        if ($combo->stock <= 5 && $combo->stock >= 0) {
                            $productOwner->notify(new \App\Notifications\LowStockAlert($product, $combo->stock));
                        }
                    }
                } else {
                    // No variants — use product-level stock
                    if ($product->stock !== null && $product->stock < $itemData['quantity']) {
                        throw \Illuminate\Validation\ValidationException::withMessages([
                            'items' => "Not enough stock for {$product->name}. Only {$product->stock} left.",
                        ]);
                    }

                    if ($product->stock !== null) {
                        $product->decrement('stock', $itemData['quantity']);
                        $product->refresh();
                        // Feature 3: Notify seller when stock is low
                        if ($product->stock <= 5 && $product->stock >= 0) {
                            $productOwner->notify(new \App\Notifications\LowStockAlert($product, $product->stock));
                        }
                    }
                }

                $lineTotal = $usedPrice * $itemData['quantity'];
                $subtotal += $lineTotal;

                $order->items()->create([
                    'product_id'        => $product->id,
                    'product_name'      => $product->name,
                    'product_price'     => $usedPrice,
                    'is_price_variable' => $product->is_price_variable,
                    'listing_type'      => $product->listing_type,
                    'quantity'          => $itemData['quantity'],
                    'line_total'        => $lineTotal,
                    'selected_variants' => $selectedVariants,
                ]);
            }

            $discountAmount = 0;
            if (!empty($validated['promo_code'])) {
                $promoCodeStr = strtoupper(trim($validated['promo_code']));
                // Retrieve the promotion with a lock to safely increment used_count
                $promotion = \App\Models\Promotion::where('code', $promoCodeStr)->lockForUpdate()->first();
                if (!$promotion || !$promotion->isValidCoupon()) {
                    throw \Illuminate\Validation\ValidationException::withMessages([
                        'promo_code' => 'The entered promo code is invalid, expired, or limit reached.',
                    ]);
                }

                $discountValue = (float) $promotion->discount_value;
                if ($promotion->discount_type === 'percentage') {
                    $discountAmount = ($subtotal * $discountValue) / 100;
                } else {
                    $discountAmount = $discountValue;
                }
                $discountAmount = min($discountAmount, $subtotal); // Cap at subtotal

                // Increment usage
                $promotion->increment('used_count');
            }

            $order->update([
                'subtotal'        => $subtotal,
                'discount_amount' => $discountAmount,
                'total'           => max(0, $subtotal - $discountAmount), // Assuming no tax/shipping cost yet
            ]);

            return $order;
        });

        // Feature 1: Notify the seller by email when a new order is placed
        $order->load(['seller', 'items']);
        $productOwner = $user->isSubAccount() ? ($user->parentAccount ?? $user) : $user;
        try {
            \Illuminate\Support\Facades\Mail::to($productOwner->email)
                ->queue(new \App\Mail\NewOrderReceived($order));
        } catch (\Throwable $e) {
            \Illuminate\Support\Facades\Log::warning('New order email failed: ' . $e->getMessage());
        }

        // Feature 2: Broadcast real-time push notification to seller's dashboard
        try {
            broadcast(new \App\Events\OrderPlaced($order));
        } catch (\Throwable $e) {
            \Illuminate\Support\Facades\Log::warning('Order broadcast failed: ' . $e->getMessage());
        }

        return redirect()->route('public.store.confirmation', ['username' => $user->username, 'order_token' => $order->token]);
    }

    /**
     * Display order confirmation page.
     */
    public function confirmation(string $username, string $order_token)
    {
        $order = Order::where('token', $order_token)->firstOrFail();

        // Ensure this order belongs to the profile owner (or their parent account)
        $user    = User::where('username', $username)->firstOrFail();
        $ownerId = $user->isSubAccount() ? ($user->parentAccount?->id ?? $user->id) : $user->id;
        if ($order->seller_user_id !== $ownerId) {
            abort(404);
        }

        $order->load('items');

        return Inertia::render('Store/Confirmation', [
            'profile' => [
                'id'       => $user->id,
                'name'     => $user->name,
                'username' => $user->username,
                'email'    => $user->email, // for customer to contact them
            ],
            'order' => $order,
        ]);
    }

    /**
     * Download the invoice PDF.
     */
    public function downloadInvoicePdf(string $username, string $order_token)
    {
        $order = Order::where('token', $order_token)->firstOrFail();

        $user    = User::where('username', $username)->firstOrFail();
        $ownerId = $user->isSubAccount() ? ($user->parentAccount?->id ?? $user->id) : $user->id;
        if ($order->seller_user_id !== $ownerId) {
            abort(404);
        }

        if (!$order->invoice_number) {
            abort(404, 'Invoice not generated yet.');
        }

        $order->load(['seller', 'items']);

        $pdf = \Barryvdh\DomPDF\Facade\Pdf::loadView('pdf.invoice', ['order' => $order]);
        return $pdf->download('Invoice_' . $order->invoice_number . '.pdf');
    }
}
