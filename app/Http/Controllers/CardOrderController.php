<?php

namespace App\Http\Controllers;

use App\Models\CardOrder;
use App\Models\Setting;
use Illuminate\Http\Request;
use Inertia\Inertia;

class CardOrderController extends Controller
{
    public function create(Request $request)
    {
        $user = $request->user();
        $accountType = $user->account_type ?? 'personal';

        // Segregate designs: show only designs for the user's account type (personal vs business)
        $designs = \App\Models\NfcDesign::where('is_active', true)
                    ->where('account_type', $accountType)
                    ->get();

        $orders  = \App\Models\CardOrder::with(['nfcDesign', 'nfcCard'])
                    ->where(function ($q) use ($user) {
                        $q->where('user_id', $user->id)
                          ->orWhere('business_id', $user->id);
                    })
                    ->latest()
                    ->get();

        // Load admin-configured payment accounts from settings
        $raw             = Setting::where('key', 'payment_accounts')->value('value');
        $paymentAccounts = $raw ? json_decode($raw, true) : [];

        $shippingRates = [
            'metro_manila'            => (float) Setting::get('shipping_fee_metro_manila', 100),
            'provincial'              => (float) Setting::get('shipping_fee_provincial', 180),
            'free_shipping_threshold' => (float) Setting::get('free_shipping_threshold', 2000),
            'currency_symbol'         => Setting::get('currency_symbol', 'PHP'),
        ];

        return Inertia::render('Dashboard/CardOrder', [
            'designs'          => $designs,
            'orders'           => $orders,
            'payment_accounts' => $paymentAccounts,
            'shipping_rates'   => $shippingRates,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'nfc_design_id'      => 'required|exists:nfc_designs,id',
            'payment_method'     => 'required|string|max:100',
            'payment_account_id' => 'nullable|string|max:100',
            'payment_proof'      => 'required|image|max:5120',
            'shipping_name'      => 'required|string|max:255',
            'shipping_address'   => 'required|string',
            'shipping_region'    => 'nullable|string|in:metro_manila,provincial',
            'contact_number'     => 'required|string|max:50',
            'card_name'          => 'nullable|string|max:255',
            'custom_logo'        => 'nullable|image|max:5120',
        ]);

        $design = \App\Models\NfcDesign::findOrFail($validated['nfc_design_id']);
        $user   = $request->user();
        $userAccountType = $user->account_type ?? 'personal';

        // Strict segregation: Verify the card design matches the user's account type
        if ($design->account_type && $design->account_type !== $userAccountType) {
            return back()->withErrors([
                'nfc_design_id' => 'This card design is intended for ' . ucfirst($design->account_type) . ' accounts.',
            ]);
        }

        $path   = $request->file('payment_proof')->store('payment_proofs', 'public');

        $customLogoPath = null;
        if ($request->hasFile('custom_logo')) {
            $logoPath = $request->file('custom_logo')->store('card_logos', 'public');
            $customLogoPath = '/storage/' . $logoPath;
        }

        // Resolve the label for the chosen payment method
        $accountLabel = $validated['payment_method'];
        if (!empty($validated['payment_account_id'])) {
            $raw      = Setting::where('key', 'payment_accounts')->value('value');
            $accounts = $raw ? json_decode($raw, true) : [];
            $matched  = collect($accounts)->firstWhere('id', $validated['payment_account_id']);
            if ($matched) {
                $accountLabel = $matched['label'] . ' — ' . ($matched['account_number'] ?? '');
            }
        }

        $metroFee       = (float) Setting::get('shipping_fee_metro_manila', 100);
        $provincialFee  = (float) Setting::get('shipping_fee_provincial', 180);
        $freeThreshold  = (float) Setting::get('free_shipping_threshold', 2000);

        // Auto-detect region from shipping address; enforce provincial if detected
        $detectedRegion = \App\Services\ShippingRegionDetector::detect($validated['shipping_address']);
        $region         = ($detectedRegion === 'provincial' || ($validated['shipping_region'] ?? '') === 'provincial')
            ? 'provincial'
            : 'metro_manila';

        $shippingFee    = $region === 'metro_manila' ? $metroFee : $provincialFee;
        if ($freeThreshold > 0 && (float)$design->price >= $freeThreshold) {
            $shippingFee = 0.0;
        }

        $totalAmount    = (float)$design->price + $shippingFee;

        CardOrder::create([
            'user_id'            => $request->user()->id,
            'nfc_design_id'      => $design->id,
            'shipping_name'      => $validated['shipping_name'],
            'shipping_address'   => $validated['shipping_address'],
            'shipping_region'    => $region,
            'shipping_fee'       => $shippingFee,
            'contact_number'     => $validated['contact_number'],
            'card_name'          => $validated['card_name'] ?? null,
            'custom_logo_path'   => $customLogoPath,
            'payment_method'     => $accountLabel,
            'payment_status'     => 'pending',
            'payment_proof_path' => '/storage/' . $path,
            'amount'             => $totalAmount,
            'status'             => 'pending',
        ]);

        return redirect()->route('dashboard.card-orders')->with('message', 'Your NFC card order has been submitted successfully!');
    }

    public function update(Request $request, CardOrder $cardOrder)
    {
        $user = $request->user();

        // Ensure authorization: User owns order or business owns team order
        if ($cardOrder->user_id !== $user->id && $cardOrder->business_id !== $user->id) {
            abort(403, 'Unauthorized access to this order.');
        }

        // Strictly verify that order status is still pending
        if ($cardOrder->status !== 'pending') {
            return back()->withErrors([
                'error' => 'Only orders with a pending status can be modified.',
            ]);
        }

        $validated = $request->validate([
            'shipping_name'    => 'required|string|max:255',
            'contact_number'   => 'required|string|max:50',
            'shipping_address' => 'required|string',
            'card_name'        => 'nullable|string|max:255',
            'payment_proof'    => 'nullable|image|max:5120',
            'custom_logo'      => 'nullable|image|max:5120',
        ]);

        // Auto-detect region from updated shipping address
        $metroFee      = (float) Setting::get('shipping_fee_metro_manila', 100);
        $provincialFee = (float) Setting::get('shipping_fee_provincial', 180);
        $freeThreshold = (float) Setting::get('free_shipping_threshold', 2000);

        $detectedRegion = \App\Services\ShippingRegionDetector::detect($validated['shipping_address']);
        $newShippingFee = $detectedRegion === 'metro_manila' ? $metroFee : $provincialFee;

        // Check if design qualifies for free shipping
        $cardPrice = 0.0;
        if ($cardOrder->nfcDesign) {
            $cardPrice = (float) $cardOrder->nfcDesign->price;
        } elseif ($cardOrder->amount > 0) {
            $cardPrice = max(0.0, (float)$cardOrder->amount - (float)$cardOrder->shipping_fee);
        }

        if ($freeThreshold > 0 && $cardPrice >= $freeThreshold) {
            $newShippingFee = 0.0;
        }

        $cardOrder->shipping_name    = $validated['shipping_name'];
        $cardOrder->contact_number   = $validated['contact_number'];
        $cardOrder->shipping_address = $validated['shipping_address'];
        $cardOrder->shipping_region  = $detectedRegion;
        $cardOrder->shipping_fee     = $newShippingFee;
        $cardOrder->amount           = $cardPrice + $newShippingFee;

        if (array_key_exists('card_name', $validated)) {
            $cardOrder->card_name = $validated['card_name'];
        }

        // Replace payment proof if a new file was uploaded
        if ($request->hasFile('payment_proof')) {
            $path = $request->file('payment_proof')->store('payment_proofs', 'public');
            $cardOrder->payment_proof_path = '/storage/' . $path;
        }

        // Replace custom logo if a new file was uploaded
        if ($request->hasFile('custom_logo')) {
            $logoPath = $request->file('custom_logo')->store('card_logos', 'public');
            if (\Illuminate\Support\Facades\Schema::hasColumn('card_orders', 'custom_logo_path')) {
                $cardOrder->custom_logo_path = '/storage/' . $logoPath;
            }
            $existingNotes = $cardOrder->admin_notes ? $cardOrder->admin_notes . "\n" : '';
            $cardOrder->admin_notes = $existingNotes . '[Updated Card Logo: /storage/' . $logoPath . ']';
        }

        $cardOrder->save();

        return back()->with('success', 'Order details have been updated successfully.');
    }
}
