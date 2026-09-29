<?php

namespace App\Http\Controllers;

use App\Models\Product;
use App\Models\QuoteRequest;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;

class QuoteRequestController extends Controller
{
    /**
     * Store a new quote request from a public store visitor.
     */
    public function store(Request $request, string $username, int $productId)
    {
        $user  = User::where('username', $username)->firstOrFail();
        $owner = $user->isSubAccount() ? ($user->parentAccount ?? $user) : $user;

        $product = $owner->products()->findOrFail($productId);

        $validated = $request->validate([
            'customer_name'      => 'required|string|max:150',
            'customer_email'     => 'required|email|max:255',
            'customer_phone'     => 'nullable|string|max:30',
            'requirements'       => 'required|string|max:2000',
            'quantity_or_budget' => 'nullable|string|max:100',
        ]);

        QuoteRequest::create([
            ...$validated,
            'product_id'     => $product->id,
            'seller_user_id' => $owner->id,
        ]);

        return response()->json(['message' => 'Quote request submitted successfully!'], 201);
    }

    /**
     * Dashboard: list all quote requests for the authenticated seller.
     */
    public function index(Request $request)
    {
        $user = $request->user();
        if ($user->account_type !== 'business' && !$user->isSubAccount()) {
            abort(403, 'Quotes management is available for Business accounts only.');
        }

        $query = QuoteRequest::with('product:id,name,listing_type')
            ->latest();

        if ($user->isSubAccount()) {
            $owner = $user->parentAccount ?? $user;
            $query->where('seller_user_id', $owner->id);
        } elseif ($user->isParent()) {
            $subIds = $user->subAccounts()->pluck('id')->push($user->id)->toArray();
            $query->whereIn('seller_user_id', $subIds);
        } else {
            $query->where('seller_user_id', $user->id);
        }

        $quotes = $query->paginate(20)->withQueryString();

        return Inertia::render('Dashboard/Quotes', [
            'quotes' => $quotes,
        ]);
    }

    /**
     * Update the status of a quote request.
     */
    public function update(Request $request, QuoteRequest $quoteRequest)
    {
        $user = $request->user();

        // Authorization: seller must own this quote
        $owner = $user->isSubAccount() ? ($user->parentAccount ?? $user) : $user;
        if ($quoteRequest->seller_user_id !== $owner->id) {
            $subIds = $owner->subAccounts()->pluck('id')->toArray();
            if (!in_array($quoteRequest->seller_user_id, $subIds)) {
                abort(403);
            }
        }

        $validated = $request->validate([
            'status' => 'required|in:pending,responded,closed',
        ]);

        $quoteRequest->update($validated);

        return redirect()->back()->with('success', 'Quote status updated.');
    }

    /**
     * Delete a quote request.
     */
    public function destroy(Request $request, QuoteRequest $quoteRequest)
    {
        $user  = $request->user();
        $owner = $user->isSubAccount() ? ($user->parentAccount ?? $user) : $user;

        // BUG-11: Also allow parent account owners to delete quotes belonging to sub-accounts
        if ($quoteRequest->seller_user_id !== $owner->id) {
            $subIds = $owner->subAccounts()->pluck('id')->toArray();
            if (!in_array($quoteRequest->seller_user_id, $subIds)) {
                abort(403);
            }
        }

        $quoteRequest->delete();

        return redirect()->back()->with('success', 'Quote request removed.');
    }

    /**
     * Convert a quote request to a real order.
     */
    public function convertToOrder(Request $request, QuoteRequest $quoteRequest)
    {
        $user = $request->user();
        $owner = $user->isSubAccount() ? ($user->parentAccount ?? $user) : $user;

        if ($quoteRequest->seller_user_id !== $owner->id) {
            $subIds = $owner->subAccounts()->pluck('id')->toArray();
            if (!in_array($quoteRequest->seller_user_id, $subIds)) {
                abort(403);
            }
        }

        $validated = $request->validate([
            'quoted_price' => 'required|numeric|min:0',
        ]);

        $product = $quoteRequest->product;

        $order = \App\Models\Order::create([
            'seller_user_id' => $quoteRequest->seller_user_id,
            'customer_name' => $quoteRequest->customer_name,
            'customer_email' => $quoteRequest->customer_email,
            'customer_phone' => $quoteRequest->customer_phone,
            'payment_method' => 'online', // Expected to pay online upon invoice
            'payment_status' => 'pending',
            'order_status' => 'pending',
            'subtotal' => $validated['quoted_price'],
            'total' => $validated['quoted_price'],
            'notes' => 'Converted from Quote Request. ' . $quoteRequest->requirements,
        ]);

        $order->items()->create([
            'product_id' => $product->id,
            'product_name' => $product->name,
            'product_price' => $validated['quoted_price'],
            'quantity' => 1,
            'line_total' => $validated['quoted_price'],
            'is_price_variable' => $product->is_price_variable,
            'listing_type' => $product->listing_type,
        ]);

        $quoteRequest->update(['status' => 'closed']);

        return redirect()->route('dashboard.orders.index')->with('success', "Quote converted to Order #{$order->id} (₱" . number_format($order->total, 2) . ") successfully! You can now review it and issue an invoice.");
    }
}
