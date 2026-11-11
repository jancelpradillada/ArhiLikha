<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Str;

class SupportInquiry extends Model
{
    use HasFactory;

    protected $fillable = [
        'ticket_number',
        'name',
        'email',
        'phone',
        'topic',
        'message',
        'status',
        'rating',
        'rating_feedback',
        'rated_at',
        'closed_at',
        'closed_by_id',
        'staff_reply',
        'replied_by_id',
        'replied_at',
        'user_id',
        'token',
        'ip_address',
    ];

    protected $casts = [
        'replied_at' => 'datetime',
        'rated_at'   => 'datetime',
        'closed_at'  => 'datetime',
        'rating'     => 'integer',
    ];

    /**
     * Optional link to registered user.
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    /**
     * Staff or Admin user who replied.
     */
    public function repliedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'replied_by_id');
    }

    /**
     * Staff or Admin user who closed the ticket.
     */
    public function closedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'closed_by_id');
    }

    /**
     * Multi-message stream for live chat.
     */
    public function messages(): HasMany
    {
        return $this->hasMany(SupportInquiryMessage::class, 'support_inquiry_id')->oldest();
    }

    /**
     * Generate an alphanumeric ticket reference.
     */
    public static function generateTicketNumber(): string
    {
        do {
            $ticket = 'INQ-' . date('Ymd') . '-' . strtoupper(Str::random(5));
        } while (static::where('ticket_number', $ticket)->exists());

        return $ticket;
    }

    /**
     * Scope open tickets.
     */
    public function scopeOpen($query)
    {
        return $query->whereIn('status', ['pending', 'open', 'in_progress']);
    }
}
