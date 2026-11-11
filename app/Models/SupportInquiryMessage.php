<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SupportInquiryMessage extends Model
{
    use HasFactory;

    protected $fillable = [
        'support_inquiry_id',
        'sender_type',
        'staff_id',
        'message',
    ];

    /**
     * Touch parent inquiry timestamp on new messages.
     */
    protected $touches = ['inquiry'];

    public function inquiry(): BelongsTo
    {
        return $this->belongsTo(SupportInquiry::class, 'support_inquiry_id');
    }

    public function staff(): BelongsTo
    {
        return $this->belongsTo(User::class, 'staff_id');
    }
}

