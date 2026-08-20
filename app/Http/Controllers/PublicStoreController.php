<?php

namespace App\Http\Controllers;

use App\Models\Order;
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

        if (!$user->nfc_active) {
            abort(404, 'Store not found or unavailable.');
        }

        if ($user->isSubAccount()) {
            $parent = $user->parentAccount()->with(['products' => function ($q) {
                $q->withCount('reviews')->withAvg('reviews', 'rating');
            }])->first();
            if ($parent) {
                $user->setRelation('products', $parent->products);
            } else {
                $user->load(['products' => function ($q) {
                    $q->withCount('reviews')->withAvg('reviews', 'rating');
                }]);
            }
        } else {
            $user->load(['products' => function ($q) {
                $q->withCount('reviews')->withAvg('reviews', 'rating');
            }]);
        }

        return Inertia::render('Store/Show', [
            'profile' => [
                'id'       => $user->id,
                'name'     => $user->name,
                'username' => $user->username,
                'avatar'   => $user->profile_data['avatar'] ?? null,
                'tagline'  => $user->profile_data['tagline'] ?? null,
                'products' => $user->products,
            ],
        ]);
    }

    /**
     * Display the checkout page. (Cart is stored client-side and passed up on submit).
     */
    public function checkout(string $username)
    {
        $user = User::where('username', $username)
            ->firstOrFail();

        if (!$user->nfc_active) {
            abort(404, 'Checkout not found or unavailable.');
        }

        $paymentDetails = $user->payment_details ?? [];
        if ($user->isSubAccount()) {
            $parent = $user->parentAccount()->first();
            if ($parent && !empty($parent->payment_details)) {
                $paymentDetails = $parent->payment_details;
            }
        }

        return Inertia::render('Store/Checkout', [
            'profile' => [
                'id'              => $user->id,
                'name'            => $user->name,
                'username'        => $user->username,
                'payment_details' => $paymentDetails,
            ],
        ]);
    }

    /**
     * Handle the order placement.
     */
    public function placeOrder(Request $request, string $username)
    {
        $user = User::where('username', $username)->firstOrFail();

        if (!$user->nfc_active) {
            abort(404, 'Store is currently unavailable.');
        }

        $validated = $request->validate([
            'customer_name'     => 'required|string|max:255',
            'customer_email'    => 'required|email|max:255',
            'customer_phone'    => 'nullable|string|max:20',
            'payment_method'    => 'required|in:online,cod',
            'shipping_address'  => 'nullable|string',
            'payment_reference' => 'nullable|string|max:255',
            'payment_proof'     => 'nullable|image|max:5120', // max 5mb
            'notes'             => 'nullable|string',
            'items'             => 'required|array|min:1',
            'items.*.id'        => 'required|exists:products,id',
            'items.*.quantity'  => 'required|integer|min:1',
        ]);

        if ($validated['payment_method'] === 'cod' && empty($validated['shipping_address'])) {
            return back()->withErrors(['shipping_address' => 'Shipping address is required for Cash on Delivery.']);
        }

        $proofPath = null;
        if ($request->hasFile('payment_proof')) {
            $proofPath = $request->file('payment_proof')->store('payment_proofs', 'public');
        }

        $order = DB::transaction(function () use ($validated, $user, $proofPath) {
            $productOwner = $user->isSubAccount() ? ($user->parentAccount ?? $user) : $user;

            $order = Order::create([
                'seller_user_id'     => $productOwner->id,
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
                // Fetch fresh product info for security
                $product = $productOwner->products()->lockForUpdate()->findOrFail($itemData['id']);

                if ($product->stock !== null && $product->stock < $itemData['quantity']) {
                    throw \Illuminate\Validation\ValidationException::withMessages([
                        'items' => "Not enough stock for {$product->name}. Only {$product->stock} left."
                    ]);
                }
                
                $lineTotal = $product->price * $itemData['quantity'];
                $subtotal += $lineTotal;

                $order->items()->create([
                    'product_id'    => $product->id,
                    'product_name'  => $product->name,
                    'product_price' => $product->price,
                    'is_price_variable' => $product->is_price_variable,
                    'listing_type'  => $product->listing_type,
                    'quantity'      => $itemData['quantity'],
                    'line_total'    => $lineTotal,
                ]);

                if ($product->stock !== null) {
                    $product->decrement('stock', $itemData['quantity']);
                }
            }

            $order->update([
                'subtotal' => $subtotal,
                'total'    => $subtotal, // Assuming no tax/shipping cost yet
            ]);

            return $order;
        });

        // Here we could trigger a Mail notification to the seller:
        // Mail::to($user->email)->send(new NewOrderReceived($order));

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
