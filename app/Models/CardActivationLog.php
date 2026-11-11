<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CardActivationLog extends Model
{
    use HasFactory;

    protected $fillable = [
        'card_id',
        'order_id',
        'user_id',
        'actor_id',
        'event',
        'method',
        'ip_address',
        'user_agent',
        'metadata',
    ];

    protected $casts = [
        'metadata' => 'array',
    ];

    public function card(): BelongsTo
    {
        return $this->belongsTo(NfcCard::class, 'card_id');
    }

    public function order(): BelongsTo
    {
        return $this->belongsTo(CardOrder::class, 'order_id');
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function actor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'actor_id');
    }

    /**
     * Helper to log an event quickly
     */
    public static function record(
        string $event,
        ?int $cardId = null,
        ?int $orderId = null,
        ?int $userId = null,
        ?int $actorId = null,
        ?string $method = null,
        ?string $ip = null,
        ?string $userAgent = null,
        ?array $metadata = null
    ): self {
        return static::create([
            'card_id'    => $cardId,
            'order_id'   => $orderId,
            'user_id'    => $userId,
            'actor_id'   => $actorId ?? auth()->id(),
            'event'      => $event,
            'method'     => $method,
            'ip_address' => $ip ?? request()->ip(),
            'user_agent' => $userAgent ?? request()->userAgent(),
            'metadata'   => $metadata,
        ]);
    }
}

