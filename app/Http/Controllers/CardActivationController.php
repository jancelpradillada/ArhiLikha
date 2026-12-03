<?php

namespace App\Http\Controllers;

use App\Models\NfcCard;
use App\Models\CardOrder;
use App\Services\CardActivationService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class CardActivationController extends Controller
{
    public function __construct(
        protected CardActivationService $activationService
    ) {}

    /**
     * Show the activation page for physical NFC tap or QR scan.
     */
    public function show(Request $request, string $token)
    {
        $card = $this->activationService->findCardByToken($token);

        if (!$card) {
            return Inertia::render('ActivateCard', [
                'token'  => $token,
                'status' => 'invalid',
            ]);
        }

        // Case 6: Revoked or Cancelled
        if ($card->isRevoked()) {
            return Inertia::render('ActivateCard', [
                'token'  => $token,
                'status' => 'revoked',
            ]);
        }

        // Suspended
        if ($card->isSuspended()) {
            return Inertia::render('ActivateCard', [
                'token'  => $token,
                'status' => 'suspended',
            ]);
        }

        // Case 7: Lost or Replaced
        if ($card->isReplacedOrLost()) {
            return Inertia::render('ActivateCard', [
                'token'  => $token,
                'status' => 'lost_replaced',
            ]);
        }

        $authUser = $request->user();

        // Case 4: Already activated card — when scanned in the real world, redirect directly to public profile
        if ($card->isActive()) {
            $isOwner = $authUser && ($card->user_id === $authUser->id || ($card->order && $card->order->user_id === $authUser->id));

            // Default behavior for active cards: seamlessly forward to the owner's live public profile
            if (!$request->boolean('status') && $card->user?->username) {
                return redirect()->route('public.profile', ['username' => $card->user->username]);
            }

            return Inertia::render('ActivateCard', [
                'token'        => $token,
                'status'       => 'already_activated',
                'is_owner'     => $isOwner,
                'card_label'   => $card->card_label,
                'username'     => $card->user?->username,
            ]);
        }

        // Case 2: Unauthenticated visitor
        if (!$authUser) {
            return Inertia::render('ActivateCard', [
                'token'        => $token,
                'status'       => 'sign_in_required',
                'is_auth'      => false,
                'card_label'   => $card->card_label,
                'account_type' => $card->account_type ?? 'personal',
            ]);
        }

        // Case 3 & Case 1: Authenticated user ownership check
        $ownership = $this->activationService->verifyOwnership($card, $authUser);

        if (!$ownership['authorized']) {
            // Case 3: Deny activation WITHOUT revealing private customer or order information
            return Inertia::render('ActivateCard', [
                'token'  => $token,
                'status' => 'wrong_account',
            ]);
        }

        // Case 1: Valid unactivated card + verified owner
        $cardUid = $card->card_uid ?: $card->activation_code;
        $maskedUid = $cardUid ? '•••• ' . substr($cardUid, -4) : '•••• 4821';
        $orderRef  = $card->order_id ? '#ARH-' . str_pad((string) $card->order_id, 6, '0', STR_PAD_LEFT) : null;

        return Inertia::render('ActivateCard', [
            'token'           => $token,
            'status'          => 'ready',
            'is_auth'         => true,
            'card_label'      => $card->card_label ?: 'ArhiLikha Smart Card',
            'account_type'    => $card->account_type ?? 'personal',
            'masked_card_uid' => $maskedUid,
            'order_reference' => $orderRef,
            'user_name'       => $authUser->name,
        ]);
    }

    /**
     * Activate the card — atomically connects card to authenticated owner.
     */
    public function activate(Request $request, string $token)
    {
        $card = $this->activationService->findCardByToken($token);

        if (!$card) {
            return redirect()->route('card.activate.show', ['token' => $token])
                ->withErrors(['token' => 'Invalid or expired activation link.']);
        }

        if (!auth()->check()) {
            session(['pending_activation_code' => $token]);
            return redirect(route('login') . '?activate=' . urlencode($token));
        }

        $method = $request->input('method', 'nfc'); // nfc or qr
        $result = $this->activationService->activateCard(
            card: $card,
            user: $request->user(),
            method: $method,
            ip: $request->ip(),
            userAgent: $request->userAgent()
        );

        if (!$result['success']) {
            return redirect()->route('card.activate.show', ['token' => $token])
                ->withErrors(['token' => $result['message']]);
        }

        // Clear any pending activation session
        session()->forget('pending_activation_code');

        // Redirect to guided post-activation onboarding
        return redirect()->route('dashboard.card-setup')->with('activation_success', true);
    }

    /**
     * Request an email OTP for secondary verification.
     */
    public function sendOtp(Request $request, string $token)
    {
        $card = $this->activationService->findCardByToken($token);
        if (!$card || !auth()->check()) {
            return back()->withErrors(['otp' => 'Unauthorized or invalid token.']);
        }

        $res = $this->activationService->requestOtp($card, $request->user());

        return back()->with('otp_sent', $res['message']);
    }

    /**
     * Verify email OTP.
     */
    public function verifyOtp(Request $request, string $token)
    {
        $request->validate(['otp' => 'required|string|size:6']);

        $card = $this->activationService->findCardByToken($token);
        if (!$card) {
            return back()->withErrors(['otp' => 'Invalid card token.']);
        }

        $verified = $this->activationService->verifyOtp($card, $request->input('otp'));
        if (!$verified) {
            return back()->withErrors(['otp' => 'Invalid or expired OTP code.']);
        }

        return back()->with('otp_verified', true);
    }

    /**
     * Post-activation onboarding and profile setup walkthrough.
     */
    public function setup(Request $request)
    {
        $user = $request->user();

        // 1. Look for active card first
        $card = NfcCard::where('user_id', $user->id)
            ->where('status', NfcCard::STATUS_ACTIVE)
            ->latest()
            ->first();

        $order = null;
        if (!$card) {
            $order = CardOrder::with('nfcCard')
                ->where('user_id', $user->id)
                ->latest()
                ->first();

            if ($order && $order->nfcCard) {
                $card = $order->nfcCard;
            } else {
                $card = NfcCard::where('user_id', $user->id)
                    ->whereIn('status', [
                        NfcCard::STATUS_AWAITING_ACTIVATION, 
                        NfcCard::STATUS_DELIVERED, 
                        NfcCard::STATUS_SHIPPED, 
                        NfcCard::STATUS_READY_TO_SHIP, 
                        NfcCard::STATUS_PREPARING
                    ])
                    ->latest()
                    ->first();
            }
        } else {
            $order = $card->order;
        }

        $isDelivered = $order && (
            $order->status === 'delivered' ||
            $order->status === 'completed' ||
            !empty($order->delivered_at) ||
            ($card && in_array($card->status, [NfcCard::STATUS_DELIVERED, NfcCard::STATUS_AWAITING_ACTIVATION]))
        );

        $effectiveToken = $card?->getEffectiveToken();

        return Inertia::render('Dashboard/CardSetup', [
            'user'            => $user,
            'card'            => $card ? [
                'id'              => $card->id,
                'status'          => $card->status,
                'card_label'      => $card->card_label,
                'card_uid'        => $card->card_uid,
                'account_type'    => $card->account_type,
                'activation_code' => $effectiveToken,
                'is_active'       => $card->status === NfcCard::STATUS_ACTIVE,
            ] : null,
            'order'           => $order ? [
                'id'           => $order->id,
                'status'       => $order->status,
                'delivered_at' => $order->delivered_at?->toIso8601String(),
                'card_name'    => $order->card_name,
            ] : null,
            'is_delivered'    => (bool) $isDelivered,
            'public_url'      => url('/p/' . $user->username),
            'activation_code' => $effectiveToken,
        ]);
    }

    /**
     * Save onboarding progress and profile fields directly during post-activation setup.
     */
    public function saveStep(Request $request)
    {
        $user = $request->user();
        $validated = $request->validate([
            'tagline'        => 'nullable|string|max:255',
            'bio'            => 'nullable|string|max:1000',
            'contact_number' => 'nullable|string|max:50',
            'website'        => 'nullable|string|max:255',
        ]);

        $profileData = $user->profile_data ?? [];

        if (array_key_exists('tagline', $validated)) {
            $profileData['tagline'] = $validated['tagline'];
        }
        if (array_key_exists('bio', $validated)) {
            $profileData['bio'] = $validated['bio'];
        }
        if (array_key_exists('contact_number', $validated)) {
            $profileData['phone'] = $validated['contact_number'];
        }
        if (array_key_exists('website', $validated)) {
            $profileData['website'] = $validated['website'];
        }

        $user->profile_data = $profileData;
        $user->save();

        return back()->with('success', 'Onboarding progress saved successfully.');
    }
}
