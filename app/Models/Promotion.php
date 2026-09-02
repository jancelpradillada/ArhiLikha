<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Promotion extends Model
{
    protected $fillable = [
        'title',
        'description',
        'image_url',
        'call_to_action_link',
        'is_active',
        'code',
        'discount_type',
        'discount_value',
        'max_uses',
        'used_count',
        'expires_at',
    ];

    protected function casts(): array
    {
        return [
            'is_active' => 'boolean',
            'discount_value' => 'decimal:2',
            'max_uses' => 'integer',
            'used_count' => 'integer',
            'expires_at' => 'datetime',
        ];
    }

    /**
     * Check if the promotion is a valid coupon.
     */
    public function isValidCoupon(): bool
    {
        if (!$this->is_active) return false;
        if (empty($this->code)) return false;
        if ($this->expires_at && $this->expires_at->isPast()) return false;
        if ($this->max_uses && $this->used_count >= $this->max_uses) return false;
        
        return true;
    }

    /**
     * Scope to only active promotions.
     */
    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }
}
