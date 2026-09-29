<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\CardOrder;
use Illuminate\Http\Request;
use Inertia\Inertia;

class CardOrderController extends Controller
{
    public function index()
    {
        $orders = CardOrder::with(['user.parentAccount', 'business', 'nfcDesign'])->latest()->paginate(15);
        $users = \App\Models\User::orderBy('name')->get(['id', 'name', 'email', 'system_role']);
        $designs = \App\Models\NfcDesign::orderBy('name')->get(['id', 'name', 'price']);

        return Inertia::render('Admin/CardOrders', [
            'orders' => $orders,
            'users' => $users,
            'designs' => $designs
        ]);
    }

    public function update(Request $request, CardOrder $cardOrder)
    {
        $validated = $request->validate([
            'status' => 'required|in:pending,processing,shipped,completed,cancelled',
            'payment_status' => 'required|in:pending,paid,failed',
        ]);

        \Illuminate\Support\Facades\DB::transaction(function () use ($cardOrder, $validated) {
            $cardOrder->status = $validated['status'];
            $cardOrder->payment_status = $validated['payment_status'];
            $cardOrder->save();

            if ($validated['payment_status'] === 'paid' && $cardOrder->user) {
                $design = $cardOrder->nfcDesign;
                if ($design && $design->account_type) {
                    // If they bought a business card, upgrade them
                    if ($design->account_type === 'business') {
                        $cardOrder->user->account_type = 'business';
                        $cardOrder->user->save();
                    }
                }
            }
        });

        return back()->with('success', 'Order status updated successfully.');
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'user_id' => 'required|exists:users,id',
            'nfc_design_id' => 'nullable|exists:nfc_designs,id',
            'shipping_name' => 'required|string|max:255',
            'shipping_address' => 'required|string',
            'shipping_region' => 'nullable|in:metro_manila,provincial',
            'shipping_fee' => 'nullable|numeric|min:0',
            'contact_number' => 'required|string|max:255',
            'status' => 'required|in:pending,processing,shipped,completed,cancelled',
            'payment_status' => 'required|in:pending,paid,failed',
            'amount' => 'required|numeric|min:0',
            'payment_method' => 'nullable|string|max:255',
        ]);

        $order = CardOrder::create([
            'user_id' => $validated['user_id'],
            'nfc_design_id' => $validated['nfc_design_id'],
            'shipping_name' => $validated['shipping_name'],
            'shipping_address' => $validated['shipping_address'],
            'shipping_region' => $validated['shipping_region'] ?? 'metro_manila',
            'shipping_fee' => $validated['shipping_fee'] ?? 0,
            'contact_number' => $validated['contact_number'],
            'status' => $validated['status'],
            'payment_status' => $validated['payment_status'],
            'amount' => $validated['amount'],
            'payment_method' => $validated['payment_method'] ?? 'manual',
        ]);

        if ($validated['payment_status'] === 'paid') {
            $user = \App\Models\User::find($validated['user_id']);
            $design = \App\Models\NfcDesign::find($validated['nfc_design_id']);
            
            if ($user && $design && $design->account_type === 'business') {
                $user->account_type = 'business';
                $user->save();
            }
        }

        return back()->with('success', 'Manual order created successfully.');
    }

    /**
     * Upload photo of the printed physical card.
     */
    public function uploadPhoto(Request $request, CardOrder $cardOrder)
    {
        $request->validate([
            'card_photo' => 'required|image|mimes:jpeg,png,jpg,webp|max:10240',
        ]);

        if ($cardOrder->physical_card_photo_path) {
            \Illuminate\Support\Facades\Storage::disk('public')->delete($cardOrder->physical_card_photo_path);
        }

        $path = $request->file('card_photo')->store('physical_cards', 'public');
        $cardOrder->physical_card_photo_path = $path;
        $cardOrder->save();

        if ($cardOrder->user) {
            $profileData = $cardOrder->user->profile_data ?? [];
            $profileData['physical_card_photo'] = '/storage/' . $path;
            $cardOrder->user->profile_data = $profileData;
            $cardOrder->user->save();
        }

        return back()->with('success', 'Physical card photo uploaded successfully.');
    }

    /**
     * Delete photo of the printed physical card.
     */
    public function deletePhoto(CardOrder $cardOrder)
    {
        if ($cardOrder->physical_card_photo_path) {
            \Illuminate\Support\Facades\Storage::disk('public')->delete($cardOrder->physical_card_photo_path);
            $cardOrder->physical_card_photo_path = null;
            $cardOrder->save();

            if ($cardOrder->user) {
                $profileData = $cardOrder->user->profile_data ?? [];
                unset($profileData['physical_card_photo']);
                $cardOrder->user->profile_data = $profileData;
                $cardOrder->user->save();
            }
        }

        return back()->with('success', 'Physical card photo removed.');
    }
}
