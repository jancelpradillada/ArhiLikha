<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class CardOrder extends Model
{
    use HasFactory;

    protected $guarded = [];

    protected $casts = [
        'shipped_at'           => 'datetime',
        'delivered_at'         => 'datetime',
        'acknowledged_at'      => 'datetime',
        'amount'               => 'decimal:2',
        'shipping_fee'         => 'decimal:2',
        'actual_shipping_cost' => 'decimal:2',
        'customization_fee'    => 'decimal:2',
        'is_customized'        => 'boolean',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function nfcDesign(): BelongsTo
    {
        return $this->belongsTo(NfcDesign::class);
    }

    public function business(): BelongsTo
    {
        return $this->belongsTo(User::class, 'business_id');
    }

    /**
     * The primary physical NFC card associated with this order.
     */
    public function nfcCard(): HasOne
    {
        return $this->hasOne(NfcCard::class, 'order_id')->latestOfMany();
    }

    /**
     * All NFC cards issued for this order (including replacements).
     */
    public function nfcCards(): HasMany
    {
        return $this->hasMany(NfcCard::class, 'order_id');
    }

    public function activationLogs(): HasMany
    {
        return $this->hasMany(CardActivationLog::class, 'order_id')->latest();
    }
}
