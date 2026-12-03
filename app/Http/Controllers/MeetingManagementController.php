<?php

namespace App\Http\Controllers;

use App\Models\MeetingAvailabilityRule;
use App\Models\MeetingBlockedTime;
use App\Models\MeetingBooking;
use App\Models\MeetingType;
use App\Notifications\MeetingCancelledNotification;
use App\Services\MeetingAvailabilityService;
use Carbon\Carbon;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Validator;
use Inertia\Inertia;
use Inertia\Response as InertiaResponse;

class MeetingManagementController extends Controller
{
    protected MeetingAvailabilityService $availabilityService;

    public function __construct(MeetingAvailabilityService $availabilityService)
    {
        $this->availabilityService = $availabilityService;
    }

    /**
     * Display the host's Meeting Management Dashboard.
     */
    public function index(Request $request): InertiaResponse
    {
        $user = $request->user();

        $upcomingBookings = $user->meetingBookings()
            ->upcoming()
            ->with('meetingType')
            ->get();

        $pastBookings = $user->meetingBookings()
            ->past()
            ->with('meetingType')
            ->limit(50)
            ->get();

        $meetingTypes = $user->meetingTypes()
            ->orderBy('id', 'asc')
            ->get();

        $weeklyRules = $this->availabilityService->getUserWeeklyRules($user);

        $blockedTimes = $user->meetingBlockedTimes()
            ->where('end_datetime', '>=', now()->startOfDay())
            ->orderBy('start_datetime', 'asc')
            ->get();

        $bookingUrl = $user->username ? url("/meet/{$user->username}") : null;
        $googleMeetLink = $user->profile_data['google_meet_link'] ?? '';

        return Inertia::render('Dashboard/Meetings', [
            'upcomingBookings' => $upcomingBookings,
            'pastBookings'     => $pastBookings,
            'meetingTypes'     => $meetingTypes,
            'weeklyRules'      => $weeklyRules,
            'blockedTimes'     => $blockedTimes,
            'bookingUrl'        => $bookingUrl,
            'googleMeetLink'    => $googleMeetLink,
            'has_system_access' => $user->hasSystemAccess(),
        ]);
    }

    /**
     * Validate Meeting Type creation/update payload.
     */
    protected function validateMeetingType(Request $request): array
    {
        $validator = Validator::make($request->all(), [
            'name'                  => 'required|string|max:100',
            'description'           => 'nullable|string|max:500',
            'duration_minutes'      => 'required|integer|min:5|max:480',
            'buffer_before_minutes' => 'nullable|integer|min:0|max:120',
            'buffer_after_minutes'  => 'nullable|integer|min:0|max:120',
            'location_type'         => 'required|in:google_meet,zoom,phone,in_person,custom',
            'location_details'      => 'nullable|string|max:255',
            'color'                 => ['nullable', 'string', 'regex:/^#[0-9A-Fa-f]{6}$/'],
            'is_active'             => 'boolean',
        ], [
            'color.regex' => 'Please select a valid hex color (e.g. #D4AF5A).',
        ]);

        $validator->after(function ($v) use ($request) {
            $name = trim((string) $request->input('name', ''));
            if ($name === '') {
                $v->errors()->add('name', 'Template name is required.');
            }

            $locationType = $request->input('location_type');
            $details = trim((string) $request->input('location_details', ''));

            if ($details !== '') {
                if ($locationType === 'google_meet') {
                    if (!filter_var($details, FILTER_VALIDATE_URL) || !str_starts_with($details, 'https://meet.google.com/')) {
                        $v->errors()->add('location_details', 'Please enter a valid Google Meet link starting with https://meet.google.com/.');
                    }
                } elseif ($locationType === 'zoom') {
                    if (!filter_var($details, FILTER_VALIDATE_URL) || !preg_match('/^https?:\/\//i', $details)) {
                        $v->errors()->add('location_details', 'Please enter a valid Zoom meeting URL (starting with https://).');
                    }
                }
            }
        });

        $validated = $validator->validate();
        $validated['name'] = trim($validated['name']);
        $validated['description'] = isset($validated['description']) ? (trim($validated['description']) ?: null) : null;
        $validated['location_details'] = isset($validated['location_details']) ? (trim($validated['location_details']) ?: null) : null;
        $validated['buffer_before_minutes'] = (int) ($validated['buffer_before_minutes'] ?? 0);
        $validated['buffer_after_minutes'] = (int) ($validated['buffer_after_minutes'] ?? 0);

        return $validated;
    }

    /**
     * Create a new Meeting Type.
     */
    public function storeType(Request $request): RedirectResponse
    {
        $validated = $this->validateMeetingType($request);

        $request->user()->meetingTypes()->create($validated);

        return back()->with('success', 'Meeting type created successfully.');
    }

    /**
     * Update an existing Meeting Type.
     */
    public function updateType(Request $request, int $id): RedirectResponse
    {
        $type = $request->user()->meetingTypes()->findOrFail($id);

        $validated = $this->validateMeetingType($request);

        $type->update($validated);

        return back()->with('success', 'Meeting type updated successfully.');
    }

    /**
     * Delete a Meeting Type.
     */
    public function destroyType(Request $request, int $id): RedirectResponse
    {
        $type = $request->user()->meetingTypes()->findOrFail($id);
        $type->delete();

        return back()->with('success', 'Meeting type removed.');
    }

    /**
     * Update weekly availability rules.
     */
    public function updateAvailability(Request $request): RedirectResponse
    {
        $dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

        $validator = Validator::make($request->all(), [
            'rules'                => 'required|array|size:7',
            'rules.*.day_of_week'  => 'required|integer|between:0,6|distinct',
            'rules.*.start_time'   => 'required|date_format:H:i',
            'rules.*.end_time'     => 'required|date_format:H:i',
            'rules.*.is_available' => 'required|boolean',
        ], [
            'rules.size'                   => 'Weekly availability must include all 7 days of the week.',
            'rules.*.day_of_week.distinct' => 'Each day of the week can only appear once.',
            'rules.*.start_time.date_format' => 'Start time must be in valid HH:MM format.',
            'rules.*.end_time.date_format'   => 'End time must be in valid HH:MM format.',
        ]);

        $validator->after(function ($v) use ($request, $dayNames) {
            $rules = $request->input('rules', []);
            if (!is_array($rules)) {
                return;
            }

            foreach ($rules as $idx => $rule) {
                if (!empty($rule['is_available'])) {
                    $start = $rule['start_time'] ?? null;
                    $end = $rule['end_time'] ?? null;
                    if (
                        is_string($start) && is_string($end)
                        && preg_match('/^\d{2}:\d{2}$/', $start)
                        && preg_match('/^\d{2}:\d{2}$/', $end)
                        && $end <= $start
                    ) {
                        $dayLabel = $dayNames[(int) ($rule['day_of_week'] ?? $idx)] ?? 'this day';
                        $v->errors()->add("rules.{$idx}.end_time", "End time must be after start time for {$dayLabel}.");
                    }
                }
            }
        });

        $validated = $validator->validate();
        $user = $request->user();

        foreach ($validated['rules'] as $ruleData) {
            MeetingAvailabilityRule::updateOrCreate(
                [
                    'user_id'     => $user->id,
                    'day_of_week' => $ruleData['day_of_week'],
                ],
                [
                    'start_time'   => $ruleData['start_time'],
                    'end_time'     => $ruleData['end_time'],
                    'is_available' => $ruleData['is_available'],
                ]
            );
        }

        return back()->with('success', 'Weekly availability schedule saved.');
    }

    /**
     * Add a blocked date / time override.
     */
    public function storeBlockedTime(Request $request): RedirectResponse
    {
        $isAllDay = $request->boolean('is_all_day');

        $validator = Validator::make($request->all(), [
            'start_datetime' => 'required|date',
            'end_datetime'   => $isAllDay ? 'required|date|after_or_equal:start_datetime' : 'required|date|after:start_datetime',
            'reason'         => 'nullable|string|max:255',
            'is_all_day'     => 'boolean',
        ], [
            'end_datetime.after'          => 'End date & time must be later than the start date & time.',
            'end_datetime.after_or_equal' => 'End date must be on or after the start date.',
        ]);

        $validator->after(function ($v) use ($request, $isAllDay) {
            if ($v->errors()->isNotEmpty()) {
                return;
            }

            try {
                $end = Carbon::parse($request->input('end_datetime'));
                $comparisonEnd = $isAllDay ? $end->copy()->endOfDay() : $end;
                if ($comparisonEnd->lte(now())) {
                    $v->errors()->add('end_datetime', 'Blocked window cannot be completely in the past.');
                }
            } catch (\Throwable $e) {
                $v->errors()->add('end_datetime', 'Invalid date & time value.');
            }
        });

        $validated = $validator->validate();

        if ($isAllDay) {
            $validated['start_datetime'] = Carbon::parse($validated['start_datetime'])->startOfDay();
            $validated['end_datetime'] = Carbon::parse($validated['end_datetime'])->endOfDay();
        }
        $validated['is_all_day'] = $isAllDay;
        $validated['reason'] = isset($validated['reason']) ? (trim($validated['reason']) ?: null) : null;

        $request->user()->meetingBlockedTimes()->create($validated);

        return back()->with('success', 'Blocked date added.');
    }

    /**
     * Remove a blocked date / time override.
     */
    public function destroyBlockedTime(Request $request, int $id): RedirectResponse
    {
        $blocked = $request->user()->meetingBlockedTimes()->findOrFail($id);
        $blocked->delete();

        return back()->with('success', 'Blocked time removed.');
    }

    /**
     * Update booking status (mark complete or cancel).
     */
    public function updateBookingStatus(Request $request, int $id): RedirectResponse
    {
        $validated = $request->validate([
            'status' => 'required|in:confirmed,completed,cancelled',
            'reason' => 'nullable|string|max:500',
        ]);

        $booking = $request->user()->meetingBookings()->findOrFail($id);

        if ($booking->status === 'cancelled') {
            $message = $validated['status'] === 'cancelled'
                ? 'This meeting is already cancelled.'
                : 'Cancelled meetings cannot be changed to another status.';
            return back()->withErrors(['status' => $message]);
        }

        if ($booking->status === 'completed' && $validated['status'] === 'cancelled') {
            return back()->withErrors(['status' => 'Completed meetings cannot be cancelled.']);
        }

        $reason = isset($validated['reason']) ? trim($validated['reason']) : null;

        $booking->update([
            'status'              => $validated['status'],
            'cancelled_by'        => $validated['status'] === 'cancelled' ? 'host' : $booking->cancelled_by,
            'cancellation_reason' => ($reason !== null && $reason !== '') ? $reason : $booking->cancellation_reason,
        ]);

        if ($validated['status'] === 'cancelled') {
            try {
                Notification::route('mail', $booking->visitor_email)
                    ->notify(new MeetingCancelledNotification($booking, $reason ?? '', 'host'));
            } catch (\Throwable $e) {
                report($e);
            }
        }

        return back()->with('success', "Booking marked as {$validated['status']}.");
    }

    /**
     * Update host's default Google Meet room link.
     */
    public function updateGoogleMeetLink(Request $request): RedirectResponse
    {
        $rawLink = trim((string) $request->input('google_meet_link', ''));
        $request->merge(['google_meet_link' => $rawLink !== '' ? $rawLink : null]);

        $validated = $request->validate([
            'google_meet_link' => ['nullable', 'url', 'max:255', 'starts_with:https://meet.google.com/'],
        ], [
            'google_meet_link.url'         => 'Please enter a valid Google Meet URL.',
            'google_meet_link.starts_with' => 'Google Meet link must start with https://meet.google.com/.',
        ]);

        $user = $request->user();
        $profileData = $user->profile_data ?? [];
        $profileData['google_meet_link'] = $validated['google_meet_link'] ?? null;
        $user->profile_data = $profileData;
        $user->save();

        return back()->with('success', 'Personal Google Meet link updated.');
    }
}
