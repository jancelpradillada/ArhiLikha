<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PricingPlan extends Model
{
    protected $fillable = [
        'tier',
        'price',
        'period',
        'tagline',
        'gradient',
        'border_class',
        'badge',
        'card_features',
        'compare_features',
        'cta_label',
        'cta_style',
        'is_highlighted',
        'is_active',
        'sort_order',
    ];

    protected function casts(): array
    {
        return [
            'card_features'    => 'array',
            'compare_features' => 'array',
            'is_highlighted'   => 'boolean',
            'is_active'        => 'boolean',
        ];
    }

    /** Only active plans. */
    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }

    /** Order by sort_order ascending. */
    public function scopeOrdered($query)
    {
        return $query->orderBy('sort_order');
    }
}
