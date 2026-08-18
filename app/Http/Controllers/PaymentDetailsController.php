<?php

namespace App\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PaymentDetailsController extends Controller
{
    /**
     * Update the authenticated user's payment_details JSON column.
     * Expects an array of payment method objects.
     */
    public function update(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'payment_details'                   => ['required', 'array', 'max:10'],
            'payment_details.*.id'              => ['required', 'string', 'max:64'],
            'payment_details.*.label'           => ['required', 'string', 'max:100'],
            'payment_details.*.bank_name'       => ['required', 'string', 'max:100'],
            'payment_details.*.account_number'  => ['nullable', 'string', 'max:100'],
            'payment_details.*.qr_image_url'    => ['nullable', 'string', 'url', 'max:500'],
        ]);

        $request->user()->update([
            'payment_details' => $validated['payment_details'],
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Payment methods saved.',
        ]);
    }
}
