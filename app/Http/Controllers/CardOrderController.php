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
        $designs = \App\Models\NfcDesign::where('is_active', true)->get();
        $orders  = \App\Models\CardOrder::with('nfcDesign')
                    ->where('user_id', $request->user()->id)
                    ->latest()
                    ->get();

        // Load admin-configured payment accounts from settings
        $raw             = Setting::where('key', 'payment_accounts')->value('value');
        $paymentAccounts = $raw ? json_decode($raw, true) : [];

        return Inertia::render('Dashboard/CardOrder', [
            'designs'          => $designs,
            'orders'           => $orders,
            'payment_accounts' => $paymentAccounts,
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
            'contact_number'     => 'required|string|max:50',
        ]);

        $design = \App\Models\NfcDesign::findOrFail($validated['nfc_design_id']);
        $path   = $request->file('payment_proof')->store('payment_proofs', 'public');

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

        CardOrder::create([
            'user_id'            => $request->user()->id,
            'nfc_design_id'      => $design->id,
            'shipping_name'      => $validated['shipping_name'],
            'shipping_address'   => $validated['shipping_address'],
            'contact_number'     => $validated['contact_number'],
            'payment_method'     => $accountLabel,
            'payment_status'     => 'pending',
            'payment_proof_path' => '/storage/' . $path,
            'amount'             => $design->price,
            'status'             => 'pending',
        ]);

        return redirect()->route('dashboard.card-orders')->with('message', 'Your NFC card order has been submitted successfully!');
    }
}
