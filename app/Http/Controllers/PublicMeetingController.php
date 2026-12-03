<?php

namespace App\Http\Controllers;

use App\Models\MeetingBooking;
use App\Models\MeetingType;
use App\Models\User;
use App\Notifications\MeetingCancelledNotification;
use App\Services\MeetingAvailabilityService;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Inertia\Inertia;
use Inertia\Response as InertiaResponse;

class PublicMeetingController extends Controller
{
    protected MeetingAvailabilityService $availabilityService;

    public function __construct(MeetingAvailabilityService $availabilityService)
    {
        $this->availabilityService = $availabilityService;
    }

    /**
     * Show the public booking page for a host.
     */
    public function show(string $username): InertiaResponse
    {
        $host = User::where('username', $username)->firstOrFail();

        $meetingTypes = $host->meetingTypes()
            ->where('is_active', true)
            ->get();

        if ($meetingTypes->isEmpty()) {
            $meetingTypes = collect([[
                'id'                    => null,
                'name'                  => 'General Meeting',
                'slug'                  => 'general-meeting',
                'description'           => 'Schedule a 30-minute consultation or catch-up with me.',
                'duration_minutes'      => 30,
                'buffer_before_minutes' => 0,
                'buffer_after_minutes'  => 15,
                'location_type'         => 'google_meet',
                'location_details'      => null,
                'color'                 => '#8b5cf6',
                'is_active'             => true,
            ]]);
        }

        $profileData = $host->profile_data ?? [];

        return Inertia::render('Meetings/Book', [
            'host' => [
                'name'              => $host->name,
                'username'          => $host->username,
                'avatar'            => $host->avatar,
                'headline'          => $profileData['headline'] ?? $profileData['bio'] ?? 'Professional on ArhiLikha',
                'bio'               => $profileData['bio'] ?? null,
                'is_online'         => $host->is_online,
                'has_system_access' => $host->hasSystemAccess(),
            ],
            'meetingTypes' => $meetingTypes,
        ]);
    }

    /**
     * Get privacy-safe time slots for a given date and meeting type.
     */
    public function getSlots(string $username, Request $request): JsonResponse
    {
        $request->validate([
            'date'            => 'required|date_format:Y-m-d',
            'meeting_type_id' => 'nullable|integer',
        ]);

        $host = User::where('username', $username)->firstOrFail();

        // Must have active system access / NFC card to accept bookings
        if (!$host->hasSystemAccess()) {
            return response()->json([
                'date'  => $request->input('date'),
                'slots' => [],
            ]);
        }

        $meetingType = null;
        if ($request->filled('meeting_type_id')) {
            $meetingType = $host->meetingTypes()
                ->where('is_active', true)
                ->find($request->input('meeting_type_id'));
        }

        $duration = $meetingType?->duration_minutes ?? 30;
        $bufferBefore = $meetingType?->buffer_before_minutes ?? 0;
        $bufferAfter = $meetingType?->buffer_after_minutes ?? 15;

        $slots = $this->availabilityService->getSlotsForDate(
            $host,
            $request->input('date'),
            $duration,
            $bufferBefore,
            $bufferAfter
        );

        return response()->json([
            'date'  => $request->input('date'),
            'slots' => $slots,
        ]);
    }

    /**
     * Atomically book a meeting.
     */
    public function store(string $username, Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'meeting_type_id' => 'nullable|integer',
            'start_datetime'  => 'required|date',
            'end_datetime'    => 'nullable|date|after:start_datetime',
            'visitor_name'    => 'required|string|max:100',
            'visitor_email'   => 'required|email|max:150',
            'visitor_phone'   => 'nullable|string|max:30',
            'visitor_company' => 'nullable|string|max:100',
            'purpose'         => 'required|string|max:500',
            'message'         => 'nullable|string|max:1000',
        ]);

        $host = User::where('username', $username)->firstOrFail();

        // Must have purchased an ArhiLikha NFC card
        if (!$host->hasSystemAccess()) {
            return back()->withErrors([
                'start_datetime' => 'Meeting scheduling is unavailable because this user has not yet activated their ArhiLikha NFC card.',
            ]);
        }

        $meetingType = null;
        if (!empty($validated['meeting_type_id'])) {
            $meetingType = $host->meetingTypes()
                ->where('is_active', true)
                ->find($validated['meeting_type_id']);

            if (!$meetingType) {
                return back()->withErrors([
                    'meeting_type_id' => 'The selected meeting type is unavailable or no longer active.',
                ]);
            }
        }

        try {
            $booking = $this->availabilityService->bookSlot($host, $validated, $meetingType);

            return redirect()->route('public.meet.confirmation', ['token' => $booking->booking_token])
                ->with('success', 'Your meeting has been successfully scheduled!');
        } catch (\DomainException $e) {
            return back()->withErrors(['start_datetime' => $e->getMessage()]);
        }
    }

    /**
     * Display booking confirmation page with Google Meet link and Calendar options.
     */
    public function confirmation(string $token): InertiaResponse
    {
        $booking = MeetingBooking::with(['user', 'meetingType'])
            ->where('booking_token', $token)
            ->firstOrFail();

        $host = $booking->user;
        $profileData = $host->profile_data ?? [];

        return Inertia::render('Meetings/Confirmation', [
            'booking' => [
                'token'               => $booking->booking_token,
                'visitor_name'        => $booking->visitor_name,
                'visitor_email'       => $booking->visitor_email,
                'purpose'             => $booking->purpose,
                'start_datetime'      => $booking->start_datetime->toIso8601String(),
                'end_datetime'        => $booking->end_datetime->toIso8601String(),
                'formatted_date'      => $booking->start_datetime->format('l, F j, Y'),
                'formatted_time'      => $booking->start_datetime->format('g:i A') . ' - ' . $booking->end_datetime->format('g:i A'),
                'duration_minutes'    => $booking->duration_minutes,
                'status'              => $booking->status,
                'google_meet_link'    => $booking->google_meet_link,
                'location_details'    => $booking->location_details,
                'google_calendar_url' => $booking->google_calendar_url,
                'meeting_type'        => $booking->meetingType ? [
                    'name'  => $booking->meetingType->name,
                    'color' => $booking->meetingType->color,
                ] : null,
            ],
            'host' => [
                'name'     => $host->name,
                'username' => $host->username,
                'avatar'   => $host->avatar,
                'headline' => $profileData['headline'] ?? null,
            ],
        ]);
    }

    /**
     * Cancel a booking by visitor.
     */
    public function cancel(string $token, Request $request): RedirectResponse
    {
        $request->validate([
            'reason' => 'nullable|string|max:500',
        ]);

        $booking = MeetingBooking::with('user')->where('booking_token', $token)->firstOrFail();

        if ($booking->status === 'cancelled') {
            return back()->with('info', 'This meeting is already cancelled.');
        }

        if ($booking->status === 'completed') {
            return back()->withErrors(['reason' => 'Completed meetings cannot be cancelled.']);
        }

        $booking->update([
            'status'              => 'cancelled',
            'cancelled_by'        => 'visitor',
            'cancellation_reason' => $request->input('reason') ?: 'Cancelled by visitor',
        ]);

        // Notify host
        try {
            $booking->user->notify(new MeetingCancelledNotification($booking, $request->input('reason') ?: 'Cancelled by visitor', 'visitor'));
        } catch (\Throwable $e) {
            report($e);
        }

        return back()->with('success', 'The meeting has been cancelled.');
    }

    /**
     * Generate standard .ics file download for Apple Calendar, Outlook, etc.
     */
    public function downloadIcal(string $token): Response
    {
        $booking = MeetingBooking::with(['user', 'meetingType'])
            ->where('booking_token', $token)
            ->firstOrFail();

        $hostName = $booking->user?->name ?? 'Host';
        $summary = ($booking->meetingType?->name ?? 'Meeting') . ' with ' . $hostName;
        $dtStart = Carbon::parse($booking->start_datetime)->utc()->format('Ymd\THis\Z');
        $dtEnd = Carbon::parse($booking->end_datetime)->utc()->format('Ymd\THis\Z');
        $now = Carbon::now()->utc()->format('Ymd\THis\Z');
        $location = $booking->google_meet_link ?: $booking->location_details ?: 'Online';
        $description = "Meeting between {$hostName} and {$booking->visitor_name}\\n" .
            ($booking->purpose ? "Purpose: {$booking->purpose}\\n" : "") .
            ($booking->google_meet_link ? "Google Meet: {$booking->google_meet_link}\\n" : "");

        $ics = "BEGIN:VCALENDAR\r\n" .
            "VERSION:2.0\r\n" .
            "PRODID:-//ArhiLikha//Meeting Booking//EN\r\n" .
            "CALSCALE:GREGORIAN\r\n" .
            "METHOD:REQUEST\r\n" .
            "BEGIN:VEVENT\r\n" .
            "UID:{$booking->booking_token}@arhilikhaph.com\r\n" .
            "DTSTAMP:{$now}\r\n" .
            "DTSTART:{$dtStart}\r\n" .
            "DTEND:{$dtEnd}\r\n" .
            "SUMMARY:{$summary}\r\n" .
            "DESCRIPTION:{$description}\r\n" .
            "LOCATION:{$location}\r\n" .
            "STATUS:CONFIRMED\r\n" .
            "END:VEVENT\r\n" .
            "END:VCALENDAR\r\n";

        return response($ics, 200, [
            'Content-Type'        => 'text/calendar; charset=utf-8',
            'Content-Disposition' => 'attachment; filename="meeting-' . $booking->booking_token . '.ics"',
        ]);
    }
}
