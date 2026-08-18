<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class LandingFeature extends Model
{
    protected $fillable = [
        'icon',
        'title',
        'tagline',
        'description',
        'perks',
        'gradient',
        'glow_color',
        'sort_order',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'perks'     => 'array',
            'is_active' => 'boolean',
        ];
    }

    /** Only active features. */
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
