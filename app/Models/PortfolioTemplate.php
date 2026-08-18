<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class PortfolioTemplate extends Model
{
    protected $fillable = [
        'name',
        'slug',
        'description',
        'preview_image',
        'layout_config',
        'is_published',
    ];

    protected function casts(): array
    {
        return [
            'layout_config' => 'array',
            'is_published'  => 'boolean',
        ];
    }

    /**
     * Scope: only published templates (visible to users).
     */
    public function scopePublished($query)
    {
        return $query->where('is_published', true);
    }

    /**
     * Portfolios using this template.
     */
    public function portfolios(): HasMany
    {
        return $this->hasMany(Portfolio::class, 'template_id');
    }
}
