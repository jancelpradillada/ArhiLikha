<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Lead extends Model
{
    protected $fillable = [
        'business_user_id',
        'lead_name',
        'lead_email',
        'lead_phone',
        'message',
    ];

    /**
     * The business user who owns this lead.
     */
    public function businessUser(): BelongsTo
    {
        return $this->belongsTo(User::class, 'business_user_id');
    }
}
