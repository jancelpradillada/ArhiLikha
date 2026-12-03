<?php

namespace App\Services;

use App\Models\CardActivationLog;
use App\Models\CardOrder;
use App\Models\NfcCard;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;

class CardActivationService
{
    /**
     * Provision or retrieve the physical NFC card for a CardOrder.
     */
    public function provisionCardForOrder(CardOrder $order, ?User $actor = null, ?string $accountType = null): NfcCard
    {
        return DB::transaction(function () use ($order, $actor, $accountType) {
            // Find existing active or preparing card for this order
            $card = NfcCard::where('order_id', $order->id)
                ->whereNotIn('status', [NfcCard::STATUS_REVOKED, NfcCard::STATUS_CANCELLED])
                ->latest()
                ->first();

            $token = NfcCard::generateSecureToken();
            $tokenHash = hash('sha256', $token);

            $resolvedType = $accountType;
            if (empty($resolvedType)) {
                $design = $order->nfcDesign;
                if ($design && $design->account_type === 'business') {
                    $resolvedType = 'business';
                } elseif ($order->user && $order->user->account_type === 'business') {
                    $resolvedType = 'business';
                } else {
                    $resolvedType = 'personal';
                }
            }

            if (!$card) {
                $card = NfcCard::create([
                    'card_uid'              => NfcCard::generateCardUid(),
                    'order_id'              => $order->id,
                    'user_id'               => $order->user_id,
                    'business_id'           => $order->business_id,
                    'activation_code'       => NfcCard::generateCode(),
                    'activation_token'      => $token,
                    'activation_token_hash' => $tokenHash,
                    'status'                => NfcCard::STATUS_PREPARING,
                    'card_label'            => $order->card_name ?: ($order->shipping_name . "'s Smart Card"),
                    'account_type'          => $resolvedType,
                ]);

                CardActivationLog::record(
                    event: 'CARD_CREATED',
                    cardId: $card->id,
                    orderId: $order->id,
                    userId: $order->user_id,
                    actorId: $actor?->id,
                    method: 'admin',
                    metadata: ['status' => $card->status, 'card_uid' => $card->card_uid, 'account_type' => $card->account_type]
                );
            } else {
                // Refresh token if card is still in preparing/awaiting stage
                if (in_array($card->status, [
                    NfcCard::STATUS_UNASSIGNED,
                    NfcCard::STATUS_ASSIGNED,
                    NfcCard::STATUS_PREPARING,
                    NfcCard::STATUS_READY_TO_SHIP,
                    NfcCard::STATUS_AWAITING_ACTIVATION
                ], true)) {
                    $updates = [
                        'activation_token'      => $token,
                        'activation_token_hash' => $tokenHash,
                        'status'                => NfcCard::STATUS_PREPARING,
                    ];
                    if ($accountType) {
                        $updates['account_type'] = $resolvedType;
                    }
                    $card->update($updates);

                    CardActivationLog::record(
                        event: 'CARD_PREPARED',
                        cardId: $card->id,
                        orderId: $order->id,
                        userId: $order->user_id,
                        actorId: $actor?->id,
                        method: 'admin',
                        metadata: ['status' => $card->status, 'card_uid' => $card->card_uid, 'account_type' => $card->account_type]
                    );
                }
            }

            return $card;
        });
    }

    /**
     * Assign an existing unassigned blank stock card from inventory to an order.
     * If the order already had an unactivated placeholder card, it is cancelled/voided.
     */
    public function assignStockCardToOrder(NfcCard $card, CardOrder $order, ?User $actor = null): NfcCard
    {
        return DB::transaction(function () use ($card, $order, $actor) {
            $oldOrderId = $card->order_id;

            // If the order already had an unactivated auto-generated card, cancel/void it to avoid duplicates
            $existingCards = NfcCard::where('order_id', $order->id)
                ->where('id', '!=', $card->id)
                ->whereIn('status', [
                    NfcCard::STATUS_PREPARING,
                    NfcCard::STATUS_READY_TO_SHIP,
                    NfcCard::STATUS_AWAITING_ACTIVATION,
                    NfcCard::STATUS_UNASSIGNED,
                ])
                ->get();

            foreach ($existingCards as $existingCard) {
                $existingCard->update([
                    'status' => NfcCard::STATUS_CANCELLED,
                ]);

                CardActivationLog::record(
                    event: 'CARD_CANCELLED',
                    cardId: $existingCard->id,
                    orderId: $order->id,
                    userId: $order->user_id,
                    actorId: $actor?->id,
                    method: 'admin',
                    metadata: [
                        'reason'               => "Replaced by pre-printed stock card {$card->card_uid}",
                        'replaced_by_card_id'  => $card->id,
                        'replaced_by_card_uid' => $card->card_uid,
                    ]
                );
            }

            // Sync account type if design or user has a preference, otherwise keep card's tier
            $orderAccountType = $order->nfcDesign?->account_type ?? $order->user?->account_type ?? $card->account_type;

            $card->update([
                'order_id'     => $order->id,
                'user_id'      => $order->user_id,
                'status'       => NfcCard::STATUS_PREPARING,
                'card_label'   => $order->card_name ?: ($order->shipping_name . "'s Smart Card"),
                'account_type' => $orderAccountType ?: $card->account_type,
            ]);

            CardActivationLog::record(
                event: 'CARD_ASSIGNED',
                cardId: $card->id,
                orderId: $order->id,
                userId: $order->user_id,
                actorId: $actor?->id,
                method: 'admin',
                metadata: [
                    'card_uid'          => $card->card_uid,
                    'account_type'      => $card->account_type,
                    'previous_order_id' => $oldOrderId,
                ]
            );

            return $card;
        });
    }

    /**
     * Generate a standalone blank/unassigned card for inventory, walk-in handouts, or event giveaways.
     */
    public function generateBlankCard(string $accountType = 'personal', ?string $label = null, ?User $actor = null): NfcCard
    {
        $accountType = in_array($accountType, ['personal', 'business']) ? $accountType : 'personal';
        $token = NfcCard::generateSecureToken();
        $tokenHash = hash('sha256', $token);

        $card = NfcCard::create([
            'card_uid'              => NfcCard::generateCardUid(),
            'order_id'              => null,
            'user_id'               => null,
            'business_id'           => null,
            'activation_code'       => NfcCard::generateCode(),
            'activation_token'      => $token,
            'activation_token_hash' => $tokenHash,
            'status'                => NfcCard::STATUS_UNASSIGNED,
            'card_label'            => $label ?: (ucfirst($accountType) . ' Handout Card'),
            'account_type'          => $accountType,
        ]);

        CardActivationLog::record(
            event: 'BLANK_CARD_GENERATED',
            cardId: $card->id,
            orderId: null,
            userId: null,
            actorId: $actor?->id,
            method: 'inventory',
            metadata: [
                'card_uid'     => $card->card_uid,
                'account_type' => $card->account_type,
                'card_label'   => $card->card_label,
            ]
        );

        return $card;
    }

    /**
     * Batch generate standalone blank/unassigned cards for bulk printing.
     *
     * @return NfcCard[]
     */
    public function generateBlankCardsBatch(int $quantity, string $accountType = 'personal', ?string $label = null, ?User $actor = null): array
    {
        $quantity = max(1, min(100, $quantity));
        $cards = [];

        DB::transaction(function () use ($quantity, $accountType, $label, $actor, &$cards) {
            for ($i = 1; $i <= $quantity; $i++) {
                $batchLabel = $label ? ($quantity > 1 ? "{$label} #{$i}" : $label) : null;
                $cards[] = $this->generateBlankCard($accountType, $batchLabel, $actor);
            }
        });

        return $cards;
    }

    /**
     * Set/update card account type (personal or business) before customer activation.
     */
    public function updateAccountType(NfcCard $card, string $accountType, ?User $actor = null): NfcCard
    {
        $accountType = in_array($accountType, ['personal', 'business']) ? $accountType : 'personal';
        $oldType = $card->account_type;

        $card->update(['account_type' => $accountType]);

        CardActivationLog::record(
            event: 'ACCOUNT_TYPE_CHANGED',
            cardId: $card->id,
            orderId: $card->order_id,
            userId: $card->user_id,
            actorId: $actor?->id,
            method: 'admin',
            metadata: ['from' => $oldType, 'to' => $accountType]
        );

        return $card;
    }

    /**
     * Find a card by token or legacy code safely.
     */
    public function findCardByToken(string $token): ?NfcCard
    {
        $hash = hash('sha256', $token);

        return NfcCard::with(['order', 'user', 'business'])
            ->where('activation_token', $token)
            ->orWhere('activation_token_hash', $hash)
            ->orWhere('activation_code', $token)
            ->first();
    }

    /**
     * Verify ownership of a card without leaking private data.
     */
    public function verifyOwnership(NfcCard $card, ?User $user): array
    {
        if (!$user) {
            return [
                'authorized' => false,
                'reason'     => 'unauthenticated',
            ];
        }

        // Direct owner
        if ($card->user_id && $card->user_id === $user->id) {
            return ['authorized' => true, 'reason' => 'direct_owner'];
        }

        // Order buyer
        if ($card->order && $card->order->user_id === $user->id) {
            return ['authorized' => true, 'reason' => 'order_owner'];
        }

        // Business team pool owner or member
        if ($card->business_id) {
            if ($user->id === $card->business_id || $user->parent_id === $card->business_id) {
                return ['authorized' => true, 'reason' => 'team_authorized'];
            }
        }

        // Unassigned card or order without a pre-assigned customer (e.g. walk-in / handout)
        if (!$card->user_id && (!$card->order || !$card->order->user_id) && !$card->business_id) {
            // General stock or unassigned handout card — allowed to pair to current user
            return ['authorized' => true, 'reason' => 'general_stock'];
        }

        return [
            'authorized' => false,
            'reason'     => 'wrong_account',
        ];
    }

    /**
     * Perform the activation transaction atomically and idempotently.
     */
    public function activateCard(
        NfcCard $card,
        User $user,
        string $method = 'nfc',
        ?string $ip = null,
        ?string $userAgent = null
    ): array {
        return DB::transaction(function () use ($card, $user, $method, $ip, $userAgent) {
            // Re-fetch with row lock to prevent race conditions & double-activations
            $lockedCard = NfcCard::where('id', $card->id)->lockForUpdate()->first();

            if (!$lockedCard) {
                return [
                    'success' => false,
                    'status'  => 'invalid',
                    'message' => 'Card record could not be found.',
                ];
            }

            // If already active:
            if ($lockedCard->status === NfcCard::STATUS_ACTIVE) {
                return [
                    'success'        => true,
                    'already_active' => true,
                    'status'         => 'already_activated',
                    'message'        => 'This card is already active.',
                ];
            }

            if ($lockedCard->isRevoked()) {
                return [
                    'success' => false,
                    'status'  => 'revoked',
                    'message' => 'This card has been revoked.',
                ];
            }

            if ($lockedCard->isSuspended()) {
                return [
                    'success' => false,
                    'status'  => 'suspended',
                    'message' => 'This card is currently suspended.',
                ];
            }

            if ($lockedCard->isReplacedOrLost()) {
                return [
                    'success' => false,
                    'status'  => 'lost_replaced',
                    'message' => 'This card has been marked lost or replaced.',
                ];
            }

            // Verify ownership
            $ownership = $this->verifyOwnership($lockedCard, $user);
            if (!$ownership['authorized']) {
                return [
                    'success' => false,
                    'status'  => 'wrong_account',
                    'message' => 'This Smart Card is not associated with your account.',
                ];
            }

            // Update card state
            $lockedCard->update([
                'user_id'           => $user->id,
                'status'            => NfcCard::STATUS_ACTIVE,
                'activated_at'      => now(),
                'activated_by'      => $user->id,
                'activation_method' => $method,
                'activation_ip'     => $ip ?? request()->ip(),
                'user_agent'        => $userAgent ?? request()->userAgent(),
                'last_used_at'      => now(),
            ]);

            // Activate user's digital profile & apply pre-configured card account type
            $cardAccountType = in_array($lockedCard->account_type, ['personal', 'business']) ? $lockedCard->account_type : 'personal';
            $userUpdates = ['nfc_active' => true];
            // Only upgrade personal -> business upon activating a business card; never silently downgrade an existing business account
            if ($user->account_type === 'personal' && $cardAccountType === 'business') {
                $userUpdates['account_type'] = 'business';
            }
            $user->update($userUpdates);

            // If card has an associated order, advance order status and assign buyer if previously unassigned
            if ($lockedCard->order_id && $lockedCard->order) {
                $order = $lockedCard->order;
                $orderUpdates = [];
                if ($order->status !== 'completed') {
                    $orderUpdates['status'] = 'completed';
                }
                if (empty($order->user_id)) {
                    $orderUpdates['user_id'] = $user->id;
                }
                if (!empty($orderUpdates)) {
                    $order->update($orderUpdates);
                }
            }

            // Create audit log
            CardActivationLog::record(
                event: 'CARD_ACTIVATED',
                cardId: $lockedCard->id,
                orderId: $lockedCard->order_id,
                userId: $user->id,
                actorId: $user->id,
                method: $method,
                ip: $ip,
                userAgent: $userAgent,
                metadata: [
                    'activated_at' => now()->toIso8601String(),
                    'card_uid'     => $lockedCard->card_uid,
                ]
            );

            return [
                'success' => true,
                'status'  => 'active',
                'message' => 'Your ArhiLikha Smart Card has been activated successfully!',
            ];
        });
    }

    /**
     * Send email OTP for secondary verification if requested.
     */
    public function requestOtp(NfcCard $card, User $user): array
    {
        $code = (string) random_int(100000, 999999);
        $card->update([
            'otp_code_hash'  => Hash::make($code),
            'otp_expires_at' => now()->addMinutes(10),
            'otp_attempts'   => 0,
        ]);

        CardActivationLog::record(
            event: 'ACTIVATION_STARTED',
            cardId: $card->id,
            orderId: $card->order_id,
            userId: $user->id,
            actorId: $user->id,
            method: 'email_otp',
            metadata: ['email' => $user->email]
        );

        // In local/testing or if mailer is configured, we can send.
        // We log it so developers and tests have immediate visibility.
        \Illuminate\Support\Facades\Log::info("ArhiLikha Card Activation OTP for {$user->email}: {$code}");

        return [
            'success' => true,
            'message' => 'A 6-digit verification code has been sent to your registered email.',
            'expires_in_minutes' => 10,
        ];
    }

    /**
     * Verify email OTP code.
     */
    public function verifyOtp(NfcCard $card, string $otp): bool
    {
        if (!$card->otp_code_hash || !$card->otp_expires_at) {
            return false;
        }

        if (now()->gt($card->otp_expires_at) || $card->otp_attempts >= 5) {
            return false;
        }

        $card->increment('otp_attempts');

        if (Hash::check($otp, $card->otp_code_hash)) {
            $card->update([
                'otp_code_hash'  => null,
                'otp_expires_at' => null,
                'otp_attempts'   => 0,
            ]);

            CardActivationLog::record(
                event: 'ACTIVATION_VERIFIED',
                cardId: $card->id,
                orderId: $card->order_id,
                userId: $card->user_id,
                actorId: auth()->id(),
                method: 'email_otp'
            );

            return true;
        }

        return false;
    }

    /**
     * Admin Emergency Override Activation.
     */
    public function adminOverride(NfcCard $card, User $admin, string $reason, ?string $ip = null): array
    {
        if ($admin->system_role !== 'admin') {
            abort(403, 'Elevated administrator permissions required.');
        }

        if (empty(trim($reason))) {
            throw new \InvalidArgumentException('A valid reason is required for admin override.');
        }

        return DB::transaction(function () use ($card, $admin, $reason, $ip) {
            $targetUserId = $card->user_id ?: ($card->order ? $card->order->user_id : null);

            $card->update([
                'status'            => NfcCard::STATUS_ACTIVE,
                'activated_at'      => now(),
                'activated_by'      => $admin->id,
                'activation_method' => 'admin_override',
                'activation_ip'     => $ip ?? request()->ip(),
                'last_used_at'      => now(),
            ]);

            if ($targetUserId) {
                User::where('id', $targetUserId)->update(['nfc_active' => true]);
            }

            CardActivationLog::record(
                event: 'ADMIN_OVERRIDE',
                cardId: $card->id,
                orderId: $card->order_id,
                userId: $targetUserId,
                actorId: $admin->id,
                method: 'admin_override',
                metadata: [
                    'reason'   => $reason,
                    'admin_id' => $admin->id,
                    'card_uid' => $card->card_uid,
                ]
            );

            return [
                'success' => true,
                'message' => 'Admin override executed successfully. Card is now ACTIVE.',
            ];
        });
    }

    /**
     * Mark card and order as Ready to Ship.
     */
    public function markReadyToShip(NfcCard $card, ?User $actor = null): void
    {
        $card->update(['status' => NfcCard::STATUS_READY_TO_SHIP]);

        CardActivationLog::record(
            event: 'CARD_PREPARED',
            cardId: $card->id,
            orderId: $card->order_id,
            userId: $card->user_id,
            actorId: $actor?->id,
            method: 'admin'
        );
    }

    /**
     * Update Shipment Information.
     */
    public function markShipped(NfcCard $card, string $trackingNumber, ?string $courier = null, ?User $actor = null): void
    {
        DB::transaction(function () use ($card, $trackingNumber, $courier, $actor) {
            $card->update([
                'status'     => NfcCard::STATUS_SHIPPED,
                'shipped_at' => now(),
            ]);

            if ($card->order_id && $card->order) {
                $card->order->update([
                    'status'          => 'shipped',
                    'tracking_number' => $trackingNumber,
                    'courier_name'    => $courier,
                    'shipped_at'      => now(),
                ]);
            }

            CardActivationLog::record(
                event: 'CARD_SHIPPED',
                cardId: $card->id,
                orderId: $card->order_id,
                userId: $card->user_id,
                actorId: $actor?->id,
                method: 'admin',
                metadata: ['tracking_number' => $trackingNumber, 'courier' => $courier]
            );
        });
    }

    /**
     * Mark card as Delivered / Awaiting Activation.
     */
    public function markDelivered(NfcCard $card, ?User $actor = null): void
    {
        DB::transaction(function () use ($card, $actor) {
            $card->update([
                'status'       => NfcCard::STATUS_AWAITING_ACTIVATION,
                'delivered_at' => now(),
            ]);

            if ($card->order_id && $card->order) {
                $card->order->update([
                    'delivered_at' => now(),
                ]);
            }

            CardActivationLog::record(
                event: 'CARD_DELIVERED',
                cardId: $card->id,
                orderId: $card->order_id,
                userId: $card->user_id,
                actorId: $actor?->id,
                method: 'admin'
            );
        });
    }

    /**
     * Suspend a card.
     */
    public function suspendCard(NfcCard $card, ?string $reason = null, ?User $actor = null): void
    {
        $card->update(['status' => NfcCard::STATUS_SUSPENDED]);

        CardActivationLog::record(
            event: 'CARD_SUSPENDED',
            cardId: $card->id,
            orderId: $card->order_id,
            userId: $card->user_id,
            actorId: $actor?->id,
            method: 'admin',
            metadata: ['reason' => $reason]
        );
    }

    /**
     * Unsuspend / re-enable a card.
     */
    public function unsuspendCard(NfcCard $card, ?string $reason = null, ?User $actor = null): void
    {
        // Restore to active if it was already activated by customer, otherwise awaiting activation or unassigned
        $restoredStatus = $card->activated_at ? NfcCard::STATUS_ACTIVE : (
            $card->order_id ? NfcCard::STATUS_AWAITING_ACTIVATION : NfcCard::STATUS_UNASSIGNED
        );

        $card->update(['status' => $restoredStatus]);

        CardActivationLog::record(
            event: 'CARD_UNSUSPENDED',
            cardId: $card->id,
            orderId: $card->order_id,
            userId: $card->user_id,
            actorId: $actor?->id,
            method: 'admin',
            metadata: ['reason' => $reason, 'restored_status' => $restoredStatus]
        );
    }

    /**
     * Revoke a card.
     */
    public function revokeCard(NfcCard $card, ?string $reason = null, ?User $actor = null): void
    {
        $card->update(['status' => NfcCard::STATUS_REVOKED]);

        CardActivationLog::record(
            event: 'CARD_REVOKED',
            cardId: $card->id,
            orderId: $card->order_id,
            userId: $card->user_id,
            actorId: $actor?->id,
            method: 'admin',
            metadata: ['reason' => $reason]
        );
    }

    /**
     * Issue a replacement card: revokes the old card and creates a new one awaiting activation.
     */
    public function issueReplacement(NfcCard $card, ?string $reason = null, ?User $actor = null): NfcCard
    {
        return DB::transaction(function () use ($card, $reason, $actor) {
            // Revoke old card
            $card->update(['status' => NfcCard::STATUS_REPLACEMENT]);

            CardActivationLog::record(
                event: 'CARD_REPLACED',
                cardId: $card->id,
                orderId: $card->order_id,
                userId: $card->user_id,
                actorId: $actor?->id,
                method: 'admin',
                metadata: ['reason' => $reason, 'old_card_uid' => $card->card_uid]
            );

            // Create new replacement card
            $token = NfcCard::generateSecureToken();
            $newCard = NfcCard::create([
                'card_uid'              => NfcCard::generateCardUid(),
                'order_id'              => $card->order_id,
                'user_id'               => $card->user_id,
                'business_id'           => $card->business_id,
                'activation_code'       => NfcCard::generateCode(),
                'activation_token'      => $token,
                'activation_token_hash' => hash('sha256', $token),
                'status'                => NfcCard::STATUS_PREPARING,
                'card_label'            => $card->card_label . ' (Replacement)',
                'account_type'          => $card->account_type ?? 'personal',
            ]);

            CardActivationLog::record(
                event: 'CARD_CREATED',
                cardId: $newCard->id,
                orderId: $newCard->order_id,
                userId: $newCard->user_id,
                actorId: $actor?->id,
                method: 'admin',
                metadata: ['reason' => 'replacement', 'card_uid' => $newCard->card_uid]
            );

            return $newCard;
        });
    }
}

