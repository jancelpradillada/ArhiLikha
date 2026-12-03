<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;

class OnboardingController extends Controller
{
    /**
     * Show the onboarding wizard.
     */
    public function index(Request $request)
    {
        $user = $request->user();

        // If user is activating an NFC card, immediately send them to the card activation portal
        if ($pendingToken = session('pending_activation_code') ?? $request->query('activate')) {
            return redirect()->route('card.activate.show', ['token' => $pendingToken]);
        }

        // If they already have an active card, send directly to card onboarding hub
        if ($user->nfc_active || $user->nfcCards()->where('status', \App\Models\NfcCard::STATUS_ACTIVE)->exists()) {
            return redirect()->route('dashboard.card-setup');
        }

        // If they already completed onboarding, send them to dashboard
        if ($user->profile_data && !empty($user->profile_data['onboarding_done'])) {
            return redirect(route('dashboard'));
        }

        $designs = \App\Models\NfcDesign::where('is_active', true)->get();

        $shippingRates = [
            'metro_manila'            => (float) \App\Models\Setting::get('shipping_fee_metro_manila', 100),
            'provincial'              => (float) \App\Models\Setting::get('shipping_fee_provincial', 180),
            'free_shipping_threshold' => (float) \App\Models\Setting::get('free_shipping_threshold', 2000),
            'currency_symbol'         => \App\Models\Setting::get('currency_symbol', 'PHP'),
        ];

        $raw = \App\Models\Setting::where('key', 'payment_accounts')->value('value');
        $paymentAccounts = $raw ? json_decode($raw, true) : [];

        return Inertia::render('Onboarding/Index', [
            'user' => [
                'name'         => $user->name,
                'email'        => $user->email,
                'username'     => $user->username,
                'account_type' => $user->account_type,
                'profile_data' => $user->profile_data ?? [],
            ],
            'designs'          => $designs,
            'shipping_rates'   => $shippingRates,
            'payment_accounts' => $paymentAccounts,
        ]);
    }

    public function saveAccountType(Request $request)
    {
        $user = $request->user();

        // Enforce boundary: Once onboarding is completed, account_type cannot be arbitrarily modified via onboarding endpoints
        if (!empty($user->profile_data['onboarding_done'])) {
            return redirect(route('dashboard'));
        }

        $validated = $request->validate([
            'account_type' => 'required|in:personal,business',
        ]);

        $user->update([
            'account_type' => $validated['account_type'],
        ]);

        $pd = $user->profile_data ?? [];
        $pd['account_type_chosen'] = true;
        $user->update(['profile_data' => $pd]);

        return back()->with('step', 2);
    }

    public function saveProfile(Request $request)
    {
        $user = $request->user();

        $validated = $request->validate([
            'username' => ['required', 'string', 'max:50', 'alpha_dash', \Illuminate\Validation\Rule::unique('users')->ignore($user->id)],
            'tagline'  => 'nullable|string|max:120',
        ]);

        $user->update(['username' => $validated['username']]);

        $pd = $user->profile_data ?? [];
        if (!empty($validated['tagline'])) {
            $pd['tagline'] = $validated['tagline'];
        }
        $user->update(['profile_data' => $pd]);

        return back()->with('step', 3);
    }

    public function savePlan(Request $request)
    {
        return back()->with('step', 3);
    }

    public function saveShipping(Request $request)
    {
        $user = $request->user();

        if (!empty($user->profile_data['onboarding_done'])) {
            return redirect(route('dashboard'));
        }

        $validated = $request->validate([
            'nfc_design_id'      => 'required|exists:nfc_designs,id',
            'plan_type'          => 'required|in:personal,business',
            'payment_method'     => 'required|string|max:100',
            'payment_account_id' => 'nullable|string|max:100',
            'payment_proof'      => 'required|image|max:5120',
            'shipping_name'      => 'required|string|max:255',
            'contact_number'     => 'required|string|max:30',
            'shipping_address'   => 'required|string|max:500',
            'shipping_region'    => 'nullable|in:metro_manila,provincial',
            'card_name'          => 'nullable|string|max:255',
            'custom_logo'        => 'nullable|file|image|mimes:jpeg,jpg,png,webp|max:5120',
        ]);

        $design = \App\Models\NfcDesign::findOrFail($validated['nfc_design_id']);

        $path = $request->file('payment_proof')->store('payment_proofs', 'public');

        $accountLabel = $validated['payment_method'];
        if (!empty($validated['payment_account_id'])) {
            $raw = \App\Models\Setting::where('key', 'payment_accounts')->value('value');
            $accounts = $raw ? json_decode($raw, true) : [];
            $matched = collect($accounts)->firstWhere('id', $validated['payment_account_id']);
            if ($matched) {
                $accountLabel = $matched['label'] . ' — ' . ($matched['account_number'] ?? '');
            }
        }

        $metroFee       = (float) \App\Models\Setting::get('shipping_fee_metro_manila', 100);
        $provincialFee  = (float) \App\Models\Setting::get('shipping_fee_provincial', 180);
        $freeThreshold  = (float) \App\Models\Setting::get('free_shipping_threshold', 2000);

        // Auto-detect region from shipping address
        $detectedRegion = \App\Services\ShippingRegionDetector::detect($validated['shipping_address']);
        $region         = ($detectedRegion === 'provincial' || ($validated['shipping_region'] ?? '') === 'provincial')
            ? 'provincial'
            : 'metro_manila';

        $shippingFee    = $region === 'metro_manila' ? $metroFee : $provincialFee;
        if ($freeThreshold > 0 && (float)$design->price >= $freeThreshold) {
            $shippingFee = 0.0;
        }
        $totalAmount    = (float)$design->price + $shippingFee;

        $logoPath = null;
        if ($request->hasFile('custom_logo')) {
            $logoPath = $request->file('custom_logo')->store('card_logos', 'public');
        }

        $orderData = [
            'user_id'            => $user->id,
            'nfc_design_id'      => $design->id,
            'card_name'          => $validated['card_name'] ?? null,
            'shipping_name'      => $validated['shipping_name'],
            'contact_number'     => $validated['contact_number'],
            'shipping_address'   => $validated['shipping_address'],
            'shipping_region'    => $region,
            'shipping_fee'       => $shippingFee,
            'payment_method'     => $accountLabel,
            'payment_status'     => 'pending',
            'payment_proof_path' => '/storage/' . $path,
            'amount'             => $totalAmount,
            'status'             => 'pending',
        ];

        if ($logoPath && \Illuminate\Support\Facades\Schema::hasColumn('card_orders', 'custom_logo_path')) {
            $orderData['custom_logo_path'] = '/storage/' . $logoPath;
            $orderData['admin_notes'] = '[Card Logo: /storage/' . $logoPath . ']';
        }

        \App\Models\CardOrder::create($orderData);

        $user->update([
            'account_type' => $validated['plan_type'],
        ]);

        $pd = $user->profile_data ?? [];
        $pd['onboarding_done'] = true;
        $pd['account_type_chosen'] = true;
        $user->update(['profile_data' => $pd]);

        return redirect(route('dashboard'))->with('onboarding_complete', true);
    }

    /**
     * Skip onboarding entirely — marks it done and sends to dashboard, requiring an account_type selection.
     */
    public function skip(Request $request)
    {
        $user = $request->user();

        if (!empty($user->profile_data['onboarding_done'])) {
            return redirect(route('dashboard'));
        }

        // Enforce account type selection before onboarding can be skipped
        if (empty($user->profile_data['account_type_chosen']) && !$request->filled('account_type')) {
            return redirect(route('onboarding.index'))->withErrors(['account_type' => 'Please select an account type first.']);
        }

        if ($request->filled('account_type') && in_array($request->account_type, ['personal', 'business'])) {
            $user->account_type = $request->account_type;
        }

        $pd = $user->profile_data ?? [];
        $pd['onboarding_done'] = true;
        $pd['account_type_chosen'] = true;
        $user->update(['profile_data' => $pd]);

        return redirect(route('dashboard'));
    }
}
