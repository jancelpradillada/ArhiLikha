<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class NfcCard extends Model
{
    use HasFactory;

    // Standard Lifecycle States
    public const STATUS_UNASSIGNED             = 'unassigned';
    public const STATUS_ASSIGNED               = 'assigned';
    public const STATUS_PREPARING              = 'preparing';
    public const STATUS_READY_TO_SHIP          = 'ready_to_ship';
    public const STATUS_SHIPPED                = 'shipped';
    public const STATUS_DELIVERED              = 'delivered';
    public const STATUS_AWAITING_ACTIVATION    = 'awaiting_activation';
    public const STATUS_ACTIVATION_IN_PROGRESS = 'activation_in_progress';
    public const STATUS_ACTIVE                 = 'active';
    public const STATUS_SUSPENDED              = 'suspended';
    public const STATUS_LOST                   = 'lost';
    public const STATUS_REPLACEMENT            = 'replacement';
    public const STATUS_REVOKED                = 'revoked';
    public const STATUS_CANCELLED              = 'cancelled';

    protected $fillable = [
        'card_uid',
        'order_id',
        'user_id',
        'business_id',
        'activation_code',
        'activation_token',
        'activation_token_hash',
        'status',
        'card_label',
        'account_type',
        'activation_expires_at',
        'activation_started_at',
        'activated_at',
        'shipped_at',
        'delivered_at',
        'last_used_at',
        'activation_method',
        'activated_by',
        'activation_ip',
        'user_agent',
        'otp_code_hash',
        'otp_expires_at',
        'otp_attempts',
    ];

    protected $casts = [
        'activated_at'          => 'datetime',
        'activation_expires_at' => 'datetime',
        'activation_started_at' => 'datetime',
        'shipped_at'            => 'datetime',
        'delivered_at'          => 'datetime',
        'last_used_at'          => 'datetime',
        'otp_expires_at'        => 'datetime',
        'otp_attempts'          => 'integer',
    ];

    protected static function booted()
    {
        static::creating(function (NfcCard $card) {
            if (empty($card->activation_code)) {
                $card->activation_code = static::generateCode();
            }
            if (empty($card->card_uid)) {
                $card->card_uid = static::generateCardUid();
            }
            if (empty($card->activation_token)) {
                $token = static::generateSecureToken();
                $card->activation_token = $token;
                $card->activation_token_hash = hash('sha256', $token);
            }
        });
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function business(): BelongsTo
    {
        return $this->belongsTo(User::class, 'business_id');
    }

    public function order(): BelongsTo
    {
        return $this->belongsTo(CardOrder::class, 'order_id');
    }

    public function activatedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'activated_by');
    }

    public function logs(): HasMany
    {
        return $this->hasMany(CardActivationLog::class, 'card_id')->latest();
    }

    /**
     * Generate a unique, cryptographically random activation token.
     */
    public static function generateSecureToken(): string
    {
        return bin2hex(random_bytes(32)); // 64 hex characters
    }

    /**
     * Generate internal unique Card UID (e.g. ALC-4821-99B1).
     */
    public static function generateCardUid(): string
    {
        do {
            $part1 = strtoupper(bin2hex(random_bytes(2)));
            $part2 = strtoupper(bin2hex(random_bytes(2)));
            $uid   = "ALC-{$part1}-{$part2}";
        } while (static::where('card_uid', $uid)->exists());

        return $uid;
    }

    /**
     * Generate a unique, human-friendly activation code (legacy fallback).
     */
    public static function generateCode(): string
    {
        do {
            $part1 = strtoupper(bin2hex(random_bytes(2)));
            $part2 = strtoupper(bin2hex(random_bytes(2)));
            $code  = "ALK-{$part1}-{$part2}";
        } while (static::where('activation_code', $code)->exists());

        return $code;
    }

    /**
     * Get the publicly usable activation token or fallback to code.
     */
    public function getEffectiveToken(): string
    {
        return $this->activation_token ?: $this->activation_code;
    }

    /**
     * Get the full activation URL for NFC / QR encoding.
     */
    public function getActivationUrl(): string
    {
        $token = $this->getEffectiveToken();
        return url("/activate-card/{$token}");
    }

    public function isPendingActivation(): bool
    {
        return in_array($this->status, [
            self::STATUS_READY_TO_SHIP,
            self::STATUS_SHIPPED,
            self::STATUS_DELIVERED,
            self::STATUS_AWAITING_ACTIVATION,
            self::STATUS_ACTIVATION_IN_PROGRESS,
            'pending_activation',
            self::STATUS_UNASSIGNED,
            self::STATUS_ASSIGNED,
        ], true);
    }

    public function isActive(): bool
    {
        return $this->status === self::STATUS_ACTIVE;
    }

    public function isRevoked(): bool
    {
        return in_array($this->status, [self::STATUS_REVOKED, self::STATUS_CANCELLED], true);
    }

    public function isSuspended(): bool
    {
        return $this->status === self::STATUS_SUSPENDED;
    }

    public function isReplacedOrLost(): bool
    {
        return in_array($this->status, [self::STATUS_LOST, self::STATUS_REPLACEMENT], true);
    }

    public function isBusiness(): bool
    {
        return $this->account_type === 'business';
    }

    public function isPersonal(): bool
    {
        return empty($this->account_type) || $this->account_type === 'personal';
    }
}
