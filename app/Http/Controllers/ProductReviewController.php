<?php

namespace App\Http\Controllers;

use App\Models\Product;
use App\Models\ProductReview;
use App\Models\User;
use Illuminate\Http\Request;

class ProductReviewController extends Controller
{
    /**
     * Return paginated reviews for a specific product.
     */
    public function index(string $username, int $productId)
    {
        $user = User::where('username', $username)->firstOrFail();

        // Resolve the actual product owner (sub-accounts share parent's products)
        $owner = $user->isSubAccount() ? ($user->parentAccount ?? $user) : $user;

        $product = $owner->products()->findOrFail($productId);

        $reviews = $product->reviews()
            ->latest()
            ->select(['id', 'reviewer_name', 'rating', 'comment', 'created_at'])
            ->paginate(10);

        return response()->json($reviews);
    }

    /**
     * Store a new guest review.
     */
    public function store(Request $request, string $username, int $productId)
    {
        $user = User::where('username', $username)->firstOrFail();
        $owner = $user->isSubAccount() ? ($user->parentAccount ?? $user) : $user;

        $product = $owner->products()->findOrFail($productId);

        $validated = $request->validate([
            'reviewer_name'  => 'required|string|max:100',
            'reviewer_email' => 'required|email|max:255',
            'rating'         => 'required|integer|min:1|max:5',
            'comment'        => 'nullable|string|max:1000',
        ]);

        $review = $product->reviews()->create($validated);

        return response()->json([
            'message' => 'Review submitted successfully!',
            'review'  => [
                'id'            => $review->id,
                'reviewer_name' => $review->reviewer_name,
                'rating'        => $review->rating,
                'comment'       => $review->comment,
                'created_at'    => $review->created_at,
            ],
        ], 201);
    }
}
