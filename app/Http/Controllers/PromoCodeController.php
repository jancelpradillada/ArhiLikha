<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Promotion;
use Illuminate\Support\Facades\Log;

class PromoCodeController extends Controller
{
    /**
     * Validate a promo code provided by a user during checkout.
     */
    public function validateCode(Request $request)
    {
        $request->validate([
            'code' => 'required|string|max:50',
            'cart_total' => 'required|numeric|min:0'
        ]);

        $code = strtoupper(trim($request->code));
        
        $promotion = Promotion::where('code', $code)->first();

        if (!$promotion) {
            return response()->json(['message' => 'Invalid promo code.'], 400);
        }

        if (!$promotion->isValidCoupon()) {
            return response()->json(['message' => 'Promo code is expired or invalid.'], 400);
        }

        $cartTotal = (float) $request->cart_total;
        $discountValue = (float) $promotion->discount_value;
        $calculatedDiscount = 0;

        if ($promotion->discount_type === 'percentage') {
            $calculatedDiscount = ($cartTotal * $discountValue) / 100;
        } else {
            $calculatedDiscount = $discountValue;
        }

        // Cap discount at cart total
        $calculatedDiscount = min($calculatedDiscount, $cartTotal);

        return response()->json([
            'valid' => true,
            'message' => 'Promo code applied successfully!',
            'promotion' => [
                'code' => $promotion->code,
                'discount_type' => $promotion->discount_type,
                'discount_value' => $promotion->discount_value,
                'calculated_discount' => round($calculatedDiscount, 2),
            ]
        ]);
    }
}
