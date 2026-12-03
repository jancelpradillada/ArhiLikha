<?php

namespace App\Http\Controllers;

use App\Models\CardOrder;
use App\Models\Connection;
use App\Models\Lead;
use App\Models\NfcCard;
use App\Models\NfcDesign;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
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

        $subAccounts = $user->subAccounts()
            ->with(['nfcCards'])
            ->latest()
            ->get();

        // Cards owned by this business that are ready to be assigned to staff
        $unassignedCards = NfcCard::where('business_id', $user->id)
            ->where('status', 'unassigned')
            ->get();

        $designs = NfcDesign::where('is_active', true)->get();

        $raw = \App\Models\Setting::where('key', 'payment_accounts')->value('value');
        $paymentAccounts = $raw ? json_decode($raw, true) : [];

        $shippingRates = [
            'metro_manila'            => (float) \App\Models\Setting::get('shipping_fee_metro_manila', 100),
            'provincial'              => (float) \App\Models\Setting::get('shipping_fee_provincial', 180),
            'free_shipping_threshold' => (float) \App\Models\Setting::get('free_shipping_threshold', 2000),
            'currency_symbol'         => \App\Models\Setting::get('currency_symbol', 'PHP'),
        ];

        return Inertia::render('Dashboard/Team', [
            'sub_accounts'     => $subAccounts,
            'designs'          => $designs,
            'unassigned_cards' => $unassignedCards,
            'payment_accounts' => $paymentAccounts,
            'shipping_rates'   => $shippingRates,
        ]);
    }

    /**
     * Create new sub-accounts and process their bulk NFC card order or pool assignment.
     */
    public function store(Request $request): RedirectResponse
    {
        $parentUser = $request->user();

        if (!$parentUser->isBusiness() || $parentUser->isSubAccount()) {
            abort(403, 'Unauthorized.');
        }

        $hasNewCards = collect($request->input('members', []))->contains(function ($m) {
            return ($m['card_source'] ?? 'new') === 'new';
        });

        $rules = [
            'members'                            => 'required|array|min:1',
            'members.*.name'                     => 'required|string|max:255',
            'members.*.email'                    => 'required|string|lowercase|email|max:255|unique:'.User::class.',email',
            'members.*.username'                 => 'required|string|lowercase|max:255|unique:'.User::class.',username',
            'members.*.password'                 => ['required', Rules\Password::defaults()],
            'members.*.job_title'                => 'nullable|string|max:100',
            'members.*.department'               => 'nullable|string|max:100',
            'members.*.phone'                    => 'nullable|string|max:50',
            'members.*.card_source'              => 'nullable|in:new,existing',
            'members.*.existing_nfc_card_id'     => 'nullable|exists:nfc_cards,id',
            'members.*.card_name'                => 'nullable|string|max:255',
            'members.*.nfc_design_id'            => 'nullable|exists:nfc_designs,id',
            'members.*.card_logo'                => 'nullable|file|image|mimes:jpeg,jpg,png,webp|max:5120',
        ];

        if ($hasNewCards) {
            $rules['payment_method']     = 'required|string|max:100';
            $rules['payment_account_id'] = 'nullable|string|max:100';
            $rules['payment_proof']      = 'required|image|max:5120';
            $rules['shipping_name']      = 'required|string|max:255';
            $rules['shipping_address']   = 'required|string';
            $rules['shipping_region']    = 'nullable|string|in:metro_manila,provincial';
            $rules['contact_number']     = 'required|string|max:50';
        }

        $validated = $request->validate($rules);

        $path = null;
        if ($hasNewCards && $request->hasFile('payment_proof')) {
            $path = $request->file('payment_proof')->store('payment_proofs', 'public');
        }

        $accountLabel = $validated['payment_method'] ?? 'gcash';
        if (!empty($validated['payment_account_id'])) {
            $raw      = \App\Models\Setting::where('key', 'payment_accounts')->value('value');
            $accounts = $raw ? json_decode($raw, true) : [];
            $matched  = collect($accounts)->firstWhere('id', $validated['payment_account_id']);
            if ($matched) {
                $accountLabel = $matched['label'] . ' — ' . ($matched['account_number'] ?? '');
            }
        }

        $designIds = array_filter(array_unique(array_column($validated['members'], 'nfc_design_id')));
        $designs = !empty($designIds) ? NfcDesign::whereIn('id', $designIds)->get()->keyBy('id') : collect();

        $metroFee       = (float) \App\Models\Setting::get('shipping_fee_metro_manila', 100);
        $provincialFee  = (float) \App\Models\Setting::get('shipping_fee_provincial', 180);
        $freeThreshold  = (float) \App\Models\Setting::get('free_shipping_threshold', 2000);

        // Auto-detect region from the provided shipping address; enforce provincial if detected or specified
        $detectedRegion = \App\Services\ShippingRegionDetector::detect($validated['shipping_address'] ?? '');
        $region         = ($detectedRegion === 'provincial' || ($validated['shipping_region'] ?? '') === 'provincial')
            ? 'provincial'
            : 'metro_manila';

        $baseShipping   = $region === 'metro_manila' ? $metroFee : $provincialFee;

        // Calculate card subtotal for newly ordered cards
        $newCardsSubtotal = 0;
        foreach ($validated['members'] as $m) {
            if (($m['card_source'] ?? 'new') === 'new') {
                $d = $designs->get($m['nfc_design_id'] ?? null);
                $newCardsSubtotal += (float) ($d?->price ?? 0);
            }
        }

        if ($freeThreshold > 0 && $newCardsSubtotal >= $freeThreshold) {
            $totalShippingFee = 0.0;
        } else {
            $totalShippingFee = $baseShipping;
        }

        DB::transaction(function () use ($request, $validated, $parentUser, $path, $designs, $region, $totalShippingFee, $accountLabel) {
            $isFirstNewCard = true;

            foreach ($validated['members'] as $index => $memberData) {
                $user = User::create([
                    'name'         => $memberData['name'],
                    'email'        => $memberData['email'],
                    'username'     => $memberData['username'],
                    'password'     => Hash::make($memberData['password']),
                    'account_type' => 'business',
                    'parent_id'    => $parentUser->id,
                    'is_active'    => true,
                    'profile_data' => [
                        'job_title'  => $memberData['job_title'] ?? null,
                        'department' => $memberData['department'] ?? null,
                        'phone'      => $memberData['phone'] ?? null,
                    ],
                ]);

                $cardSource = $memberData['card_source'] ?? 'new';

                if ($cardSource === 'existing' && !empty($memberData['existing_nfc_card_id'])) {
                    // Assign available card from company pool
                    $card = NfcCard::where('id', $memberData['existing_nfc_card_id'])
                        ->where('business_id', $parentUser->id)
                        ->where('status', 'unassigned')
                        ->first();

                    if ($card) {
                        $card->update([
                            'user_id'      => $user->id,
                            'status'       => 'active',
                            'card_label'   => $memberData['card_name'] ?? $memberData['name'],
                            'activated_at' => now(),
                        ]);
                        $user->update(['nfc_active' => true]);
                    }
                } else {
                    // Order new physical card
                    $design = $designs->get($memberData['nfc_design_id'] ?? null);
                    $cardPrice = (float)($design?->price ?? 0);

                    // Attach the batch shipping fee to the first card order in the batch so total matches payment proof
                    $cardShippingFee = $isFirstNewCard ? $totalShippingFee : 0.0;
                    $cardTotalAmount = $cardPrice + $cardShippingFee;
                    $isFirstNewCard = false;

                    $orderData = [
                        'user_id'            => $user->id,
                        'nfc_design_id'      => $design?->id,
                        'card_name'          => $memberData['card_name'] ?? $memberData['name'],
                        'shipping_name'      => $validated['shipping_name'] ?? $parentUser->name,
                        'shipping_address'   => $validated['shipping_address'] ?? 'Company Office',
                        'shipping_region'    => $region,
                        'shipping_fee'       => $cardShippingFee,
                        'contact_number'     => $validated['contact_number'] ?? ($parentUser->profile_data['phone'] ?? ''),
                        'payment_method'     => $accountLabel,
                        'payment_status'     => 'pending',
                        'payment_proof_path' => $path ? '/storage/' . $path : null,
                        'amount'             => $cardTotalAmount,
                        'status'             => 'pending',
                    ];

                    // Process custom card photo / logo upload if provided
                    if ($request->hasFile("members.{$index}.card_logo")) {
                        $logoFile = $request->file("members.{$index}.card_logo");
                        $storedLogo = $logoFile->store('card_logos', 'public');
                        $logoUrl = '/storage/' . $storedLogo;

                        if (\Illuminate\Support\Facades\Schema::hasColumn('card_orders', 'custom_logo_path')) {
                            $orderData['custom_logo_path'] = $logoUrl;
                        }
                        $orderData['admin_notes'] = trim(($orderData['admin_notes'] ?? '') . " [Card Logo: {$logoUrl}]");
                    }

                    if (\Illuminate\Support\Facades\Schema::hasColumn('card_orders', 'business_id')) {
                        $orderData['business_id'] = $parentUser->id;
                    }
                    if (\Illuminate\Support\Facades\Schema::hasColumn('card_orders', 'order_type')) {
                        $orderData['order_type'] = 'team';
                    }

                    CardOrder::create($orderData);
                }
            }
        });

        return redirect()->back()->with('success', 'Team members added successfully.');
    }

    /**
     * Update an existing team member's details and profile.
     */
    public function update(Request $request, User $member): RedirectResponse
    {
        $parentUser = $request->user();

        if ($member->parent_id !== $parentUser->id) {
            abort(403, 'Unauthorized.');
        }

        $validated = $request->validate([
            'name'       => 'required|string|max:255',
            'username'   => ['required', 'string', 'lowercase', 'max:255', Rule::unique('users')->ignore($member->id)],
            'email'      => ['required', 'string', 'lowercase', 'email', 'max:255', Rule::unique('users')->ignore($member->id)],
            'job_title'  => 'nullable|string|max:100',
            'department' => 'nullable|string|max:100',
            'phone'      => 'nullable|string|max:50',
            'password'   => ['nullable', Rules\Password::defaults()],
        ]);

        $profileData = $member->profile_data ?? [];
        $profileData['job_title']  = $validated['job_title'] ?? null;
        $profileData['department'] = $validated['department'] ?? null;
        $profileData['phone']      = $validated['phone'] ?? null;

        $updateData = [
            'name'         => $validated['name'],
            'username'     => $validated['username'],
            'email'        => $validated['email'],
            'profile_data' => $profileData,
        ];

        if (!empty($validated['password'])) {
            $updateData['password'] = Hash::make($validated['password']);
        }

        $member->update($updateData);
        $member->clearUserCache();

        return redirect()->back()->with('success', "Team member {$member->name} updated successfully.");
    }

    /**
     * Toggle the active status of a team member (Instant Suspension/Reactivation).
     */
    public function toggleStatus(Request $request, User $member): RedirectResponse
    {
        $parentUser = $request->user();

        if ($member->parent_id !== $parentUser->id) {
            abort(403, 'Unauthorized.');
        }

        $member->is_active = !$member->is_active;
        $member->save();
        $member->clearUserCache();

        $statusLabel = $member->is_active ? 'activated' : 'deactivated';
        return redirect()->back()->with('success', "Team member {$member->name} has been {$statusLabel}.");
    }

    /**
     * Safe 2-option offboarding: Deactivate or Convert to Personal.
     */
    public function offboard(Request $request, User $member): RedirectResponse
    {
        $parentUser = $request->user();

        if ($member->parent_id !== $parentUser->id) {
            abort(403, 'Unauthorized.');
        }

        $validated = $request->validate([
            'action'       => 'required|in:deactivate,convert_to_personal',
            'reclaim_card' => 'boolean',
        ]);

        $action = $validated['action'];
        $reclaimCard = $request->boolean('reclaim_card', true);

        DB::transaction(function () use ($member, $parentUser, $action, $reclaimCard) {
            // Reclaim physical NFC card to company pool if requested
            if ($reclaimCard) {
                NfcCard::where('user_id', $member->id)->update([
                    'user_id'      => null,
                    'status'       => 'unassigned',
                    'business_id'  => $parentUser->id,
                    'activated_at' => null,
                ]);
                $member->nfc_active = false;
            }

            if ($action === 'deactivate') {
                $member->is_active = false;
                $member->save();
            } elseif ($action === 'convert_to_personal') {
                // Safeguard captured leads: transfer to parent business
                Lead::where('business_user_id', $member->id)
                    ->update(['business_user_id' => $parentUser->id]);

                // Cleanse corporate data from profile
                $profileData = $member->profile_data ?? [];
                unset(
                    $profileData['department'],
                    $profileData['business_hours'],
                    $profileData['address'],
                    $profileData['calendly_url']
                );

                $member->update([
                    'parent_id'    => null,
                    'account_type' => 'personal',
                    'is_active'    => true,
                    'profile_data' => $profileData,
                ]);
            }

            $member->clearUserCache();
        });

        $message = $action === 'deactivate'
            ? "Representative {$member->name} has been deactivated. Physical NFC card returned to company inventory."
            : "Account for {$member->name} has been detached and converted to Personal. Company leads and physical card have been preserved.";

        return redirect()->back()->with('success', $message);
    }

    /**
     * Assign an unassigned card from the company pool to a team member.
     */
    public function assignCard(Request $request, User $member): RedirectResponse
    {
        $parentUser = $request->user();

        if ($member->parent_id !== $parentUser->id) {
            abort(403, 'Unauthorized.');
        }

        $validated = $request->validate([
            'nfc_card_id' => 'required|exists:nfc_cards,id',
        ]);

        $card = NfcCard::where('id', $validated['nfc_card_id'])
            ->where('business_id', $parentUser->id)
            ->where('status', 'unassigned')
            ->firstOrFail();

        $card->update([
            'user_id'      => $member->id,
            'status'       => 'active',
            'card_label'   => $member->name . ' Smart Card',
            'activated_at' => now(),
        ]);

        if (class_exists(\App\Models\CardActivationLog::class)) {
            \App\Models\CardActivationLog::record(
                event: 'CARD_ASSIGNED',
                cardId: $card->id,
                userId: $member->id,
                actorId: $parentUser->id,
                method: 'web',
                metadata: [
                    'assigned_to'   => $member->name,
                    'assigned_by'   => $parentUser->name,
                    'card_label'    => $member->name . ' Smart Card',
                ]
            );
        }

        $member->update(['nfc_active' => true]);
        $member->clearUserCache();

        return redirect()->back()->with('success', "Card #{$card->activation_code} assigned to {$member->name} successfully.");
    }

    /**
     * Fallback permanent deletion (with orphaned relation cleanup).
     */
    public function destroy(Request $request, User $member): RedirectResponse
    {
        $parentUser = $request->user();

        if ($member->parent_id !== $parentUser->id) {
            abort(403, 'Unauthorized.');
        }

        // Re-attribute any leads to parent before deletion
        Lead::where('business_user_id', $member->id)
            ->update(['business_user_id' => $parentUser->id]);

        // Disassociate any hardware card orders so cascade does not wipe company purchase history
        CardOrder::where('user_id', $member->id)->update(['user_id' => null]);

        // Remove connections
        Connection::where('user_id', $member->id)
            ->orWhere('connected_user_id', $member->id)
            ->delete();

        // Reclaim physical cards to company inventory
        NfcCard::where('user_id', $member->id)->update([
            'user_id'      => null,
            'status'       => 'unassigned',
            'business_id'  => $parentUser->id,
            'activated_at' => null,
        ]);

        $member->delete();

        return redirect()->back()->with('success', 'Team member permanently deleted. Card preserved in company inventory.');
    }
}
