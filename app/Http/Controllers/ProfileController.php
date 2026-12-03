<?php

namespace App\Http\Controllers;

use App\Http\Requests\ProfileUpdateRequest;
use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Redirect;
use Inertia\Inertia;
use Inertia\Response;

class ProfileController extends Controller
{
    /**
     * Display the user's profile form.
     */
    public function edit(Request $request): Response
    {
        return Inertia::render('Profile/Edit', [
            'mustVerifyEmail' => $request->user() instanceof MustVerifyEmail,
            'status' => session('status'),
        ]);
    }

    /**
     * Update the user's profile information.
     */
    public function update(ProfileUpdateRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        // If username was already set, prevent any modification
        if (!empty($request->user()->username)) {
            unset($validated['username']);
        }

        $request->user()->fill($validated);

        if ($request->user()->isDirty('email')) {
            $request->user()->email_verified_at = null;
        }

        $request->user()->save();

        return Redirect::route('profile.edit');
    }

    /**
     * Delete the user's account.
     */
    public function destroy(Request $request): RedirectResponse
    {
        $request->validate([
            'password' => ['required', 'current_password'],
        ]);

        $user = $request->user();

        // Prevent corporate sub-accounts from unilaterally deleting company-managed accounts
        if ($user->isSubAccount()) {
            return back()->withErrors([
                'password' => 'Corporate team accounts cannot be deleted directly. Please contact your organization administrator to offboard your seat.',
            ]);
        }

        // If a parent business account is deleting their profile, safely clean up sub-accounts and unassign corporate cards
        if ($user->isParent()) {
            foreach ($user->subAccounts as $sub) {
                $sub->update([
                    'is_active' => false,
                    'parent_id' => null,
                ]);
            }

            \App\Models\NfcCard::where('business_id', $user->id)->update([
                'user_id'      => null,
                'status'       => 'unassigned',
                'business_id'  => null,
                'activated_at' => null,
            ]);
        }

        // Unlink any personal NFC card so hardware doesn't point to deleted user
        \App\Models\NfcCard::where('user_id', $user->id)->update([
            'user_id'      => null,
            'status'       => 'unassigned',
            'activated_at' => null,
        ]);

        // Disassociate financial orders to preserve audit trail and accounting general ledger
        \App\Models\CardOrder::where('user_id', $user->id)->update(['user_id' => null]);
        \App\Models\Order::where('buyer_user_id', $user->id)->update(['buyer_user_id' => null]);

        Auth::logout();

        $user->delete();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return Redirect::to('/');
    }
}
