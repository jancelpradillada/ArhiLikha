<?php

namespace App\Services;

use App\Models\MeetingAvailabilityRule;
use App\Models\MeetingBlockedTime;
use App\Models\MeetingBooking;
use App\Models\MeetingType;
use App\Models\User;
use App\Notifications\NewMeetingBookedNotification;
use App\Notifications\VisitorMeetingConfirmedNotification;
use Carbon\Carbon;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;

class MeetingAvailabilityService
{
    /**
     * Get default weekly availability rules (Mon-Fri 9:00 - 17:00, Sat-Sun off)
     *
     * @return array<int, array{day_of_week: int, start_time: string, end_time: string, is_available: bool}>
     */
    public function getDefaultWeeklyRules(): array
    {
        $rules = [];
        for ($day = 0; $day <= 6; $day++) {
            $isWeekday = ($day >= 1 && $day <= 5);
            $rules[] = [
                'day_of_week'  => $day,
                'start_time'   => '09:00',
                'end_time'     => '17:00',
                'is_available' => $isWeekday,
            ];
        }
        return $rules;
    }

    /**
     * Get the resolved weekly rules for a user.
     */
    public function getUserWeeklyRules(User $user): Collection
    {
        $existing = $user->meetingAvailabilityRules()->get()->keyBy('day_of_week');
        $defaults = $this->getDefaultWeeklyRules();

        return collect($defaults)->map(function ($default) use ($existing) {
            $day = $default['day_of_week'];
            if ($existing->has($day)) {
                $record = $existing->get($day);
                return [
                    'id'           => $record->id,
                    'day_of_week'  => $day,
                    'start_time'   => substr($record->start_time, 0, 5),
                    'end_time'     => substr($record->end_time, 0, 5),
                    'is_available' => (bool) $record->is_available,
                ];
            }
            return $default;
        });
    }

    /**
     * Generate privacy-safe slots for a specific date.
     * ZERO private attendee or event metadata is exposed.
     *
     * @return array<int, array{time: string, formatted_time: string, start_datetime: string, end_datetime: string, available: bool}>
     */
    public function getSlotsForDate(
        User $user,
        string $dateString,
        int $durationMinutes = 30,
        int $bufferBefore = 0,
        int $bufferAfter = 15
    ): array {
        $date = Carbon::parse($dateString)->startOfDay();
        $today = Carbon::today();

        // 1. Cannot book dates in the past
        if ($date->lt($today)) {
            return [];
        }

        // 2. Maximum advance booking limit (e.g. 60 days)
        if ($date->gt($today->copy()->addDays(60))) {
            return [];
        }

        // 3. Find rule for this day of week (0 = Sunday ... 6 = Saturday)
        $dayOfWeek = $date->dayOfWeek;
        $rules = $this->getUserWeeklyRules($user)->keyBy('day_of_week');
        $rule = $rules->get($dayOfWeek);

        if (!$rule || !$rule['is_available']) {
            return [];
        }

        // 4. Check all-day blockouts
        $isAllDayBlocked = MeetingBlockedTime::where('user_id', $user->id)
            ->where('is_all_day', true)
            ->whereDate('start_datetime', '<=', $date->toDateString())
            ->whereDate('end_datetime', '>=', $date->toDateString())
            ->exists();

        if ($isAllDayBlocked) {
            return [];
        }

        // 5. Fetch partial blocked times for this date
        $startOfDay = $date->copy()->startOfDay();
        $endOfDay = $date->copy()->endOfDay();

        $blockedTimes = MeetingBlockedTime::where('user_id', $user->id)
            ->where('start_datetime', '<', $endOfDay)
            ->where('end_datetime', '>', $startOfDay)
            ->get();

        // 6. Fetch existing confirmed/pending bookings for this date
        $existingBookings = MeetingBooking::where('user_id', $user->id)
            ->whereIn('status', ['confirmed', 'pending'])
            ->where('start_datetime', '<', $endOfDay)
            ->where('end_datetime', '>', $startOfDay)
            ->get();

        // 7. Generate time slots
        $startTime = Carbon::parse("{$dateString} {$rule['start_time']}");
        $endTime = Carbon::parse("{$dateString} {$rule['end_time']}");

        $slots = [];
        $current = $startTime->copy();
        $minimumNotice = Carbon::now()->addHours(2); // Require 2 hours advance notice

        // Step by duration (or 30 mins if duration >= 30, or duration if smaller)
        $stepMinutes = $durationMinutes >= 30 ? 30 : $durationMinutes;
        if ($stepMinutes <= 0) {
            $stepMinutes = 30;
        }

        while ($current->copy()->addMinutes($durationMinutes)->lte($endTime)) {
            $slotStart = $current->copy();
            $slotEnd = $slotStart->copy()->addMinutes($durationMinutes);

            $effectiveStart = $slotStart->copy()->subMinutes($bufferBefore);
            $effectiveEnd = $slotEnd->copy()->addMinutes($bufferAfter);

            $available = true;

            // Check notice window
            if ($slotStart->lt($minimumNotice)) {
                $available = false;
            }

            // Check blocked times overlap
            if ($available) {
                foreach ($blockedTimes as $blocked) {
                    if ($blocked->start_datetime < $effectiveEnd && $blocked->end_datetime > $effectiveStart) {
                        $available = false;
                        break;
                    }
                }
            }

            // Check existing bookings overlap
            if ($available) {
                foreach ($existingBookings as $booking) {
                    if ($booking->start_datetime < $effectiveEnd && $booking->end_datetime > $effectiveStart) {
                        $available = false;
                        break;
                    }
                }
            }

            // Strictly append privacy-safe slot info
            $slots[] = [
                'time'           => $slotStart->format('H:i'),
                'formatted_time' => $slotStart->format('g:i A'),
                'start_datetime' => $slotStart->toDateTimeString(),
                'end_datetime'   => $slotEnd->toDateTimeString(),
                'available'      => $available,
            ];

            $current->addMinutes($stepMinutes);
        }

        return $slots;
    }

    /**
     * Atomically validate slot availability with row locks and create booking.
     * Prevents race-condition double bookings.
     *
     * @throws \DomainException
     */
    public function bookSlot(User $host, array $data, ?MeetingType $type = null): MeetingBooking
    {
        $startDatetime = Carbon::parse($data['start_datetime']);

        // Support custom time bracket if end_datetime is passed
        if (!empty($data['end_datetime'])) {
            $endDatetime = Carbon::parse($data['end_datetime']);
            if ($endDatetime->lte($startDatetime)) {
                throw new \DomainException('End time must be after the start time.');
            }
            $duration = $startDatetime->diffInMinutes($endDatetime);
            if ($duration < 15) {
                throw new \DomainException('Meeting must be at least 15 minutes.');
            }
            if ($duration > 480) {
                throw new \DomainException('Meeting duration exceeds maximum limit of 8 hours.');
            }
        } else {
            $duration = $type ? $type->duration_minutes : 30;
            $endDatetime = $startDatetime->copy()->addMinutes($duration);
        }

        $bufferBefore = $type ? $type->buffer_before_minutes : 0;
        $bufferAfter = $type ? $type->buffer_after_minutes : 15;

        // Require 2 hours minimum notice
        if ($startDatetime->lt(Carbon::now()->addHours(2))) {
            throw new \DomainException('Bookings require at least 2 hours advance notice.');
        }

        // Enforce maximum 60-day advance booking window
        if ($startDatetime->copy()->startOfDay()->gt(Carbon::today()->addDays(60))) {
            throw new \DomainException('Bookings can only be scheduled up to 60 days in advance.');
        }

        // Enforce host's Weekly Availability Rules & operating hours
        $weeklyRules = $this->getUserWeeklyRules($host)->keyBy('day_of_week');
        $dayRule = $weeklyRules->get($startDatetime->dayOfWeek);

        if (!$dayRule || !$dayRule['is_available']) {
            throw new \DomainException('The host is not available for bookings on the selected day.');
        }

        $dateStr = $startDatetime->toDateString();
        $windowStart = Carbon::parse("{$dateStr} {$dayRule['start_time']}");
        $windowEnd = Carbon::parse("{$dateStr} {$dayRule['end_time']}");

        if ($startDatetime->lt($windowStart) || $endDatetime->gt($windowEnd)) {
            throw new \DomainException('The selected time falls outside the host\'s available operating hours.');
        }

        $effectiveStart = $startDatetime->copy()->subMinutes($bufferBefore);
        $effectiveEnd = $endDatetime->copy()->addMinutes($bufferAfter);

        return DB::transaction(function () use ($host, $type, $data, $dateStr, $startDatetime, $endDatetime, $effectiveStart, $effectiveEnd) {
            // Lock and check for existing overlapping bookings
            $hasConflict = MeetingBooking::where('user_id', $host->id)
                ->whereIn('status', ['confirmed', 'pending'])
                ->where('start_datetime', '<', $effectiveEnd)
                ->where('end_datetime', '>', $effectiveStart)
                ->lockForUpdate()
                ->exists();

            if ($hasConflict) {
                throw new \DomainException('This time slot is no longer available. Please select another time.');
            }

            // Check for all-day or partial blocked times
            $isAllDayBlocked = MeetingBlockedTime::where('user_id', $host->id)
                ->where('is_all_day', true)
                ->whereDate('start_datetime', '<=', $dateStr)
                ->whereDate('end_datetime', '>=', $dateStr)
                ->exists();

            $isTimedBlocked = MeetingBlockedTime::where('user_id', $host->id)
                ->where('start_datetime', '<', $effectiveEnd)
                ->where('end_datetime', '>', $effectiveStart)
                ->exists();

            if ($isAllDayBlocked || $isTimedBlocked) {
                throw new \DomainException('This time slot is blocked and unavailable for booking.');
            }

            // Determine Google Meet link
            $googleMeetLink = null;
            $locationType = $type ? $type->location_type : 'google_meet';
            $locationDetails = $type ? $type->location_details : null;

            if ($locationType === 'google_meet') {
                if (!empty($locationDetails) && str_contains($locationDetails, 'meet.google.com')) {
                    $googleMeetLink = $locationDetails;
                } elseif (!empty($host->profile_data['google_meet_link'])) {
                    $googleMeetLink = $host->profile_data['google_meet_link'];
                } else {
                    $googleMeetLink = 'https://meet.google.com/new';
                }
            }

            $booking = MeetingBooking::create([
                'user_id'          => $host->id,
                'meeting_type_id'  => $type?->id,
                'visitor_name'     => trim($data['visitor_name']),
                'visitor_email'    => strtolower(trim($data['visitor_email'])),
                'visitor_phone'    => $data['visitor_phone'] ?? null,
                'visitor_company'  => $data['visitor_company'] ?? null,
                'purpose'          => $data['purpose'] ?? null,
                'message'          => $data['message'] ?? null,
                'start_datetime'   => $startDatetime,
                'end_datetime'     => $endDatetime,
                'status'           => 'confirmed',
                'google_meet_link' => $googleMeetLink,
                'location_details' => $googleMeetLink ?: $locationDetails,
            ]);

            // Notify Host (database in-app + email)
            try {
                $host->notify(new NewMeetingBookedNotification($booking));
            } catch (\Throwable $e) {
                report($e);
            }

            // Notify Visitor (email with Google Meet link & Calendar URLs)
            try {
                Notification::route('mail', $booking->visitor_email)
                    ->notify(new VisitorMeetingConfirmedNotification($booking));
            } catch (\Throwable $e) {
                report($e);
            }

            return $booking;
        });
    }
}
