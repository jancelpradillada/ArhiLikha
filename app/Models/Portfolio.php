<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Portfolio extends Model
{
    protected $fillable = [
        'user_id',
        'template_id',
        'custom_data',
    ];

    protected function casts(): array
    {
        return [
            'custom_data' => 'array',
        ];
    }

    /**
     * The user who owns this portfolio.
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * The layout template applied to this portfolio.
     */
    public function template(): BelongsTo
    {
        return $this->belongsTo(PortfolioTemplate::class, 'template_id');
    }
}
