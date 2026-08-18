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

        if ($quoteRequest->seller_user_id !== $owner->id) {
            abort(403);
        }

        $quoteRequest->delete();

        return redirect()->back()->with('success', 'Quote request removed.');
    }
}
