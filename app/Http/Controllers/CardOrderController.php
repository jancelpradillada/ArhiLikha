<?php

namespace App\Http\Controllers;

use App\Models\CardActivationLog;
use App\Models\CardOrder;
use App\Models\NfcCard;
use App\Models\Setting;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class CardOrderController extends Controller
{
    public function create(Request $request)
    {
        $user = $request->user();
        $accountType = $user->account_type ?? 'personal';

        // Active designs: Personal users can view and purchase both Personal and Business (Upgrade) designs
        $designs = \App\Models\NfcDesign::where('is_active', true)
                    ->when($accountType === 'business', function ($q) {
                        $q->where('account_type', 'business');
                    })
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
            'customization_fee'       => (float) Setting::get('card_customization_fee', 150),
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
            'contact_number'      => 'required|string|max:50',
            'is_customized'       => 'nullable|boolean',
            'card_name'           => 'nullable|string|max:255',
            'card_company'        => 'nullable|string|max:255',
            'card_position'       => 'nullable|string|max:255',
            'card_contact_number' => 'nullable|string|max:50',
            'card_email'          => 'nullable|email|max:255',
            'custom_logo'         => 'nullable|file|image|mimes:jpeg,jpg,png,webp|max:5120',
        ]);

        $design = \App\Models\NfcDesign::findOrFail($validated['nfc_design_id']);
        $user   = $request->user();
        $userAccountType = $user->account_type ?? 'personal';

        // Account type check: Personal accounts can order Personal or Business cards (triggers upgrade upon activation)
        if ($userAccountType === 'business' && $design->account_type === 'personal') {
            return back()->withErrors([
                'nfc_design_id' => 'Business accounts should order Business Edition smart cards.',
            ]);
        }

        $path   = $request->file('payment_proof')->store('payment_proofs', 'public');

        $isCustomized = $request->has('is_customized') 
            ? $request->boolean('is_customized') 
            : ($request->hasFile('custom_logo') || !empty($validated['card_name']) || !empty($validated['card_company']));

        $customLogoPath = null;
        if ($isCustomized && $request->hasFile('custom_logo')) {
            $logoPath = $request->file('custom_logo')->store('card_logos', 'public');
            $customLogoPath = '/storage/' . $logoPath;
        }

        $customizationFee   = $isCustomized ? (float) Setting::get('card_customization_fee', 150) : 0.0;
        $cardName           = $isCustomized ? ($validated['card_name'] ?? null) : null;
        $cardCompany        = $isCustomized ? ($validated['card_company'] ?? null) : null;
        $cardPosition       = $isCustomized ? ($validated['card_position'] ?? null) : null;
        $cardContactNumber  = $isCustomized ? ($validated['card_contact_number'] ?? null) : null;
        $cardEmail          = $isCustomized ? ($validated['card_email'] ?? null) : null;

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

        $totalAmount    = (float)$design->price + $customizationFee + $shippingFee;

        CardOrder::create([
            'user_id'             => $request->user()->id,
            'nfc_design_id'       => $design->id,
            'shipping_name'       => $validated['shipping_name'],
            'shipping_address'    => $validated['shipping_address'],
            'shipping_region'     => $region,
            'shipping_fee'        => $shippingFee,
            'is_customized'       => $isCustomized,
            'customization_fee'   => $customizationFee,
            'contact_number'      => $validated['contact_number'],
            'card_name'           => $cardName,
            'card_company'        => $cardCompany,
            'card_position'       => $cardPosition,
            'card_contact_number' => $cardContactNumber,
            'card_email'          => $cardEmail,
            'custom_logo_path'    => $customLogoPath,
            'payment_method'      => $accountLabel,
            'payment_status'      => 'pending',
            'payment_proof_path'  => '/storage/' . $path,
            'amount'              => $totalAmount,
            'status'              => 'pending',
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
            'shipping_name'       => 'required|string|max:255',
            'contact_number'      => 'required|string|max:50',
            'shipping_address'    => 'required|string',
            'card_name'           => 'nullable|string|max:255',
            'card_company'        => 'nullable|string|max:255',
            'card_position'       => 'nullable|string|max:255',
            'card_contact_number' => 'nullable|string|max:50',
            'card_email'          => 'nullable|email|max:255',
            'payment_proof'       => 'nullable|image|max:5120',
            'custom_logo'         => 'nullable|file|image|mimes:jpeg,jpg,png,webp|max:5120',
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
            $cardPrice = max(0.0, (float)$cardOrder->amount - (float)$cardOrder->shipping_fee - (float)($cardOrder->customization_fee ?? 0));
        }

        if ($freeThreshold > 0 && $cardPrice >= $freeThreshold) {
            $newShippingFee = 0.0;
        }

        $cardOrder->shipping_name    = $validated['shipping_name'];
        $cardOrder->contact_number   = $validated['contact_number'];
        $cardOrder->shipping_address = $validated['shipping_address'];
        $cardOrder->shipping_region  = $detectedRegion;
        $cardOrder->shipping_fee     = $newShippingFee;
        $cardOrder->amount           = $cardPrice + (float)($cardOrder->customization_fee ?? 0) + $newShippingFee;

        if (array_key_exists('card_name', $validated)) {
            $cardOrder->card_name = $validated['card_name'];
        }
        if (array_key_exists('card_company', $validated)) {
            $cardOrder->card_company = $validated['card_company'];
        }
        if (array_key_exists('card_position', $validated)) {
            $cardOrder->card_position = $validated['card_position'];
        }
        if (array_key_exists('card_contact_number', $validated)) {
            $cardOrder->card_contact_number = $validated['card_contact_number'];
        }
        if (array_key_exists('card_email', $validated)) {
            $cardOrder->card_email = $validated['card_email'];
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

    /**
     * End user / customer confirms they have received the physical package from courier.
     */
    public function acknowledgeDelivery(Request $request, CardOrder $cardOrder)
    {
        $user = $request->user();

        // Ensure user is the owner (individual user_id or business_id)
        if ($cardOrder->user_id !== $user->id && $cardOrder->business_id !== $user->id) {
            abort(403, 'Unauthorized to acknowledge this shipment.');
        }

        // Only valid active orders can be acknowledged
        if ($cardOrder->status === 'cancelled') {
            return back()->with('error', 'Cancelled orders cannot be acknowledged.');
        }

        DB::transaction(function () use ($cardOrder, $user) {
            $cardOrder->status          = 'completed';
            $cardOrder->delivered_at    = $cardOrder->delivered_at ?: now();
            $cardOrder->acknowledged_at = now();
            $cardOrder->save();

            // Transition physical card to awaiting activation / delivered if not already active
            $card = $cardOrder->nfcCard;
            if ($card) {
                if ($card->status !== NfcCard::STATUS_ACTIVE) {
                    $card->update([
                        'status'       => NfcCard::STATUS_AWAITING_ACTIVATION,
                        'delivered_at' => now(),
                    ]);
                }

                CardActivationLog::record(
                    event: 'DELIVERY_ACKNOWLEDGED',
                    cardId: $card->id,
                    orderId: $cardOrder->id,
                    userId: $cardOrder->user_id,
                    actorId: $user->id,
                    method: 'web_customer',
                    metadata: [
                        'acknowledged_by' => $user->name,
                        'tracking_number' => $cardOrder->tracking_number,
                        'courier_name'    => $cardOrder->courier_name,
                    ]
                );
            }
        });

        return back()->with('success', 'Delivery confirmed! Your NFC Smart Card is ready for activation.');
    }
}
