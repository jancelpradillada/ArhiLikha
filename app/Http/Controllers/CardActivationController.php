<?php

namespace App\Http\Controllers;

use App\Models\NfcCard;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class CardActivationController extends Controller
{
    /**
     * Show the activation page (public, works before login too).
     */
    public function show(string $code)
    {
        $card = NfcCard::where('activation_code', $code)->first();

        if (!$card) {
            return Inertia::render('ActivateCard', [
                'code'   => $code,
                'status' => 'invalid',
            ]);
        }

        if ($card->status === 'active' && $card->user_id) {
            return Inertia::render('ActivateCard', [
                'code'   => $code,
                'status' => 'already_activated',
            ]);
        }

        return Inertia::render('ActivateCard', [
            'code'        => $code,
            'status'      => 'ready',
            'card_label'  => $card->card_label,
            'is_auth'     => auth()->check(),
        ]);
    }

    /**
     * Activate the card — pair it to the currently logged-in user.
     */
    public function activate(Request $request, string $code)
    {
        if (!auth()->check()) {
            // Store the code in session and redirect to login
            session(['pending_activation_code' => $code]);
            return redirect(route('login') . '?activate=' . $code);
        }

        return DB::transaction(function () use ($request, $code) {
            $card = NfcCard::where('activation_code', $code)->lockForUpdate()->first();

            if (!$card) {
                return back()->withErrors(['code' => 'Invalid activation code.']);
            }

            if ($card->status === 'active') {
                return back()->withErrors(['code' => 'This card has already been activated.']);
            }

            $user = $request->user();

            // If the card is assigned to a specific business pool, only members or the owner can activate it
            if ($card->business_id && $user->id !== $card->business_id && $user->parent_id !== $card->business_id) {
                return back()->withErrors([
                    'code' => 'This card belongs to an organization inventory. Please log in with your assigned team account to activate.',
                ]);
            }

            $card->update([
                'user_id'      => $user->id,
                'status'       => 'active',
                'activated_at' => now(),
            ]);

            // Activate the user's NFC profile
            $user->update(['nfc_active' => true]);

            // Clear any pending activation session
            session()->forget('pending_activation_code');

            return redirect(route('dashboard'))->with('activation_success', true);
        });
    }
}
