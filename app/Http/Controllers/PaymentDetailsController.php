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
            'payment_details'                   => ['present', 'array', 'max:10'],
            'payment_details.*.id'              => ['required', 'string', 'max:64'],
            'payment_details.*.label'           => ['nullable', 'string', 'max:100'],
            'payment_details.*.bank_name'       => ['nullable', 'string', 'max:100'],
            'payment_details.*.account_number'  => ['nullable', 'string', 'max:100'],
            'payment_details.*.qr_image_url'    => ['nullable', 'string', 'max:500'],
        ]);

        $details = array_values(array_filter(array_map(function ($item) {
            $bankName = trim($item['bank_name'] ?? '');
            $label = trim($item['label'] ?? '');

            // If entry is completely blank, ignore it
            if (!$bankName && !$label && empty($item['account_number']) && empty($item['qr_image_url'])) {
                return null;
            }

            $item['bank_name'] = $bankName ?: ($label ?: 'Payment Method');
            $item['label'] = $label ?: $item['bank_name'];
            $item['account_number'] = $item['account_number'] ?? null;
            $item['qr_image_url'] = $item['qr_image_url'] ?? null;

            return $item;
        }, $validated['payment_details'])));

        $request->user()->update([
            'payment_details' => $details,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Payment methods saved.',
            'payment_details' => $details,
        ]);
    }
}
