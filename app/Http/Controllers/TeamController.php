<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules;
use Inertia\Inertia;
use Inertia\Response;

class TeamController extends Controller
{
    /**
     * Display the team management page.
     */
    public function index(Request $request): Response
    {
        $user = $request->user();

        if (!$user->isBusiness()) {
            abort(403, 'Team management is available for Business accounts only.');
        }

        // If the user is a sub-account, they can't manage the team.
        if ($user->isSubAccount()) {
            abort(403, 'Sub-accounts cannot manage the team.');
        }

        $subAccounts = $user->subAccounts()->latest()->get();
        $designs = \App\Models\NfcDesign::where('is_active', true)->get();

        return Inertia::render('Dashboard/Team', [
            'sub_accounts' => $subAccounts,
            'designs'      => $designs,
        ]);
    }

    /**
     * Create new sub-accounts and process their bulk NFC card order.
     */
    public function store(Request $request): RedirectResponse
    {
        $parentUser = $request->user();

        if (!$parentUser->isBusiness() || $parentUser->isSubAccount()) {
            abort(403, 'Unauthorized.');
        }

        $validated = $request->validate([
            'members'                 => 'required|array|min:1',
            'members.*.name'          => 'required|string|max:255',
            'members.*.email'         => 'required|string|lowercase|email|max:255|unique:'.User::class.',email',
            'members.*.username'      => 'required|string|lowercase|max:255|unique:'.User::class.',username',
            'members.*.password'      => ['required', Rules\Password::defaults()],
            'members.*.card_name'     => 'required|string|max:255',
            'members.*.nfc_design_id' => 'required|exists:nfc_designs,id',
            'payment_method'          => 'required|in:gcash,bank_transfer',
            'payment_proof'           => 'required|image|max:5120',
            'shipping_name'           => 'required|string|max:255',
            'shipping_address'        => 'required|string',
            'contact_number'          => 'required|string|max:50',
        ]);

        $path = $request->file('payment_proof')->store('payment_proofs', 'public');

        $designIds = array_unique(array_column($validated['members'], 'nfc_design_id'));
        $designs = \App\Models\NfcDesign::whereIn('id', $designIds)->get()->keyBy('id');

        \Illuminate\Support\Facades\DB::transaction(function () use ($validated, $parentUser, $path, $designs) {
            foreach ($validated['members'] as $memberData) {
                $user = User::create([
                    'name'         => $memberData['name'],
                    'email'        => $memberData['email'],
                    'username'     => $memberData['username'],
                    'password'     => Hash::make($memberData['password']),
                    'account_type' => 'business',
                    'parent_id'    => $parentUser->id,
                ]);

                $design = $designs->get($memberData['nfc_design_id']);

                \App\Models\CardOrder::create([
                    'user_id'            => $user->id,
                    'nfc_design_id'      => $design?->id,
                    'card_name'          => $memberData['card_name'],
                    'shipping_name'      => $validated['shipping_name'],
                    'shipping_address'   => $validated['shipping_address'],
                    'contact_number'     => $validated['contact_number'],
                    'payment_method'     => $validated['payment_method'],
                    'payment_status'     => 'pending',
                    'payment_proof_path' => '/storage/' . $path,
                    'amount'             => $design?->price ?? 0,
                    'status'             => 'pending',
                ]);
            }
        });

        return redirect()->back()->with('success', 'Team members added and NFC cards ordered successfully.');
    }

    /**
     * Remove a sub-account from the team (unlink or delete).
     * For now, we will delete the sub-account.
     */
    public function destroy(Request $request, User $member): RedirectResponse
    {
        $parentUser = $request->user();

        if ($member->parent_id !== $parentUser->id) {
            abort(403, 'Unauthorized.');
        }

        // BUG-10: Clean up related records before hard-deleting to prevent orphaned data
        // Remove the user's connections (saved profiles)
        \App\Models\Connection::where('user_id', $member->id)
            ->orWhere('connected_user_id', $member->id)
            ->delete();

        // Unlink their NFC cards (don't delete — the physical card may be re-assigned later)
        \App\Models\NfcCard::where('user_id', $member->id)
            ->update(['user_id' => null, 'status' => 'unassigned']);

        $member->delete();

        return redirect()->back()->with('success', 'Team member removed successfully.');
    }
}
