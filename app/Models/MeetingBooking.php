<?php

namespace App\Models;

use Carbon\Carbon;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Str;

class MeetingBooking extends Model
{
    use HasFactory;

    protected $fillable = [
        'booking_token',
        'user_id',
        'meeting_type_id',
        'visitor_name',
        'visitor_email',
        'visitor_phone',
        'visitor_company',
        'purpose',
        'message',
        'start_datetime',
        'end_datetime',
        'status',
        'cancellation_reason',
        'cancelled_by',
        'google_meet_link',
        'location_details',
    ];

    protected $casts = [
        'start_datetime' => 'datetime',
        'end_datetime'   => 'datetime',
    ];

    protected $appends = [
        'google_calendar_url',
        'duration_minutes',
    ];

    protected static function booted(): void
    {
        static::creating(function (MeetingBooking $booking) {
            if (empty($booking->booking_token)) {
                $booking->booking_token = (string) Str::uuid();
            }

            // Auto-generate Google Meet link if empty and appropriate
            if (empty($booking->google_meet_link)) {
                $booking->google_meet_link = static::generateGoogleMeetLink();
            }
        });
    }

    /**
     * Generate standard Google Meet URL: launches official Google Meet room
     */
    public static function generateGoogleMeetLink(): string
    {
        return 'https://meet.google.com/new';
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function meetingType(): BelongsTo
    {
        return $this->belongsTo(MeetingType::class);
    }

    public function scopeActive(Builder $query): Builder
    {
        return $query->whereIn('status', ['confirmed', 'pending']);
    }

    public function scopeUpcoming(Builder $query): Builder
    {
        return $query->where('end_datetime', '>=', now())
            ->whereIn('status', ['confirmed', 'pending'])
            ->orderBy('start_datetime', 'asc');
    }

    public function scopePast(Builder $query): Builder
    {
        return $query->where(function ($q) {
            $q->where('end_datetime', '<', now())
              ->orWhereIn('status', ['cancelled', 'completed']);
        })->orderBy('start_datetime', 'desc');
    }

    public function getDurationMinutesAttribute(): int
    {
        if ($this->start_datetime && $this->end_datetime) {
            return $this->start_datetime->diffInMinutes($this->end_datetime);
        }
        return $this->meetingType?->duration_minutes ?? 30;
    }

    /**
     * Generate 1-click Google Calendar Add URL
     */
    public function getGoogleCalendarUrlAttribute(): string
    {
        if (!$this->start_datetime || !$this->end_datetime) {
            return '';
        }

        $hostName = $this->user?->name ?? 'Host';
        $title = urlencode(($this->meetingType?->name ?? 'Meeting') . ' with ' . $hostName);
        
        $startUtc = Carbon::parse($this->start_datetime)->utc()->format('Ymd\THis\Z');
        $endUtc = Carbon::parse($this->end_datetime)->utc()->format('Ymd\THis\Z');

        $meetLink = $this->google_meet_link ?: ($this->location_details ?: '');
        $description = urlencode(
            "Meeting between {$hostName} and {$this->visitor_name}\n" .
            ($this->purpose ? "Purpose: {$this->purpose}\n" : "") .
            ($meetLink ? "Google Meet / Video Link: {$meetLink}\n" : "") .
            "Manage booking: " . url("/meet/booking/{$this->booking_token}")
        );
        $location = urlencode($meetLink);

        return "https://calendar.google.com/calendar/render?action=TEMPLATE&text={$title}&dates={$startUtc}/{$endUtc}&details={$description}&location={$location}";
    }
}
