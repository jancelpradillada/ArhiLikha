<?php

namespace App\Http\Controllers;

use App\Models\Lead;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class LeadController extends Controller
{
    /**
     * Store a new lead for a business or representative profile.
     */
    public function store(Request $request): JsonResponse
    {
        // Honeypot bot protection check
        if ($request->filled('hp_field')) {
            return response()->json([
                'success' => true,
                'message' => 'Thank you! Your contact request has been received.',
            ], 200);
        }

        $validated = $request->validate([
            'business_user_id' => ['required', 'integer', 'exists:users,id'],
            'lead_name'        => ['required', 'string', 'max:255'],
            'lead_email'       => ['required', 'email', 'max:255'],
            'lead_phone'       => ['nullable', 'string', 'max:50'],
            'message'          => ['nullable', 'string', 'max:1000'],
        ]);

        $targetUser = User::findOrFail($validated['business_user_id']);

        $message = $validated['message'] ?? null;
        if ($targetUser->isSubAccount()) {
            $repNotice = "Received via Team Representative: {$targetUser->name} (@{$targetUser->username})";
            $message = $message ? "{$message}\n\n[{$repNotice}]" : "[{$repNotice}]";
        }

        $lead = Lead::create([
            'business_user_id' => $targetUser->id,
            'lead_name'        => $validated['lead_name'],
            'lead_email'       => $validated['lead_email'],
            'lead_phone'       => $validated['lead_phone'] ?? null,
            'message'          => $message,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Thank you! Your contact request has been received.',
        ], 201);
    }
}
