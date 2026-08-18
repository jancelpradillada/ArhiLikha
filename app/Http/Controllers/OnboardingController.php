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

        // If they already completed onboarding, send them to dashboard
        if ($user->profile_data && !empty($user->profile_data['onboarding_done'])) {
            return redirect(route('dashboard'));
        }

        $designs = \App\Models\NfcDesign::where('is_active', true)->get();

        return Inertia::render('Onboarding/Index', [
            'user' => [
                'name'         => $user->name,
                'email'        => $user->email,
                'username'     => $user->username,
                'account_type' => $user->account_type,
                'profile_data' => $user->profile_data ?? [],
            ],
            'designs' => $designs
        ]);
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

        return back()->with('step', 1);
    }

    public function savePlan(Request $request)
    {
        // We will skip this in the new flow, or just keep it as a pass-through
        return back()->with('step', 2);
    }

    public function saveShipping(Request $request)
    {
        $user = $request->user();

        $validated = $request->validate([
            'nfc_design_id'    => 'required|exists:nfc_designs,id',
            'plan_type'        => 'required|in:personal,business',
            'payment_method'   => 'required|in:gcash,bank_transfer',
            'payment_proof'    => 'required|image|max:5120',
            'shipping_name'    => 'required|string|max:255',
            'contact_number'   => 'required|string|max:30',
            'shipping_address' => 'required|string|max:500',
        ]);

        $design = \App\Models\NfcDesign::findOrFail($validated['nfc_design_id']);
        $path = $request->file('payment_proof')->store('payment_proofs', 'public');

        \App\Models\CardOrder::create([
            'user_id'            => $user->id,
            'nfc_design_id'      => $design->id,
            'shipping_name'      => $validated['shipping_name'],
            'contact_number'     => $validated['contact_number'],
            'shipping_address'   => $validated['shipping_address'],
            'payment_method'     => $validated['payment_method'],
            'payment_status'     => 'pending',
            'payment_proof_path' => '/storage/' . $path,
            'amount'             => $design->price,
            'status'             => 'pending',
        ]);

        $user->update([
            'account_type' => $validated['plan_type'],
        ]);

        $pd = $user->profile_data ?? [];
        $pd['onboarding_done'] = true;
        $user->update(['profile_data' => $pd]);

        return redirect(route('dashboard'))->with('onboarding_complete', true);
    }

    /**
     * Skip onboarding entirely — just marks it done and sends to dashboard.
     */
    public function skip(Request $request)
    {
        $user = $request->user();
        $pd   = $user->profile_data ?? [];
        $pd['onboarding_done'] = true;
        $user->update(['profile_data' => $pd]);

        return redirect(route('dashboard'));
    }
}
