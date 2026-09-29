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
     * Create a new Meeting Type.
     */
    public function storeType(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name'                  => 'required|string|max:100',
            'description'           => 'nullable|string|max:500',
            'duration_minutes'      => 'required|integer|min:5|max:480',
            'buffer_before_minutes' => 'nullable|integer|min:0|max:120',
            'buffer_after_minutes'  => 'nullable|integer|min:0|max:120',
            'location_type'         => 'required|in:google_meet,zoom,phone,in_person,custom',
            'location_details'      => 'nullable|string|max:255',
            'color'                 => 'nullable|string|max:20',
            'is_active'             => 'boolean',
        ]);

        $request->user()->meetingTypes()->create($validated);

        return back()->with('success', 'Meeting type created successfully.');
    }

    /**
     * Update an existing Meeting Type.
     */
    public function updateType(Request $request, int $id): RedirectResponse
    {
        $type = $request->user()->meetingTypes()->findOrFail($id);

        $validated = $request->validate([
            'name'                  => 'required|string|max:100',
            'description'           => 'nullable|string|max:500',
            'duration_minutes'      => 'required|integer|min:5|max:480',
            'buffer_before_minutes' => 'nullable|integer|min:0|max:120',
            'buffer_after_minutes'  => 'nullable|integer|min:0|max:120',
            'location_type'         => 'required|in:google_meet,zoom,phone,in_person,custom',
            'location_details'      => 'nullable|string|max:255',
            'color'                 => 'nullable|string|max:20',
            'is_active'             => 'boolean',
        ]);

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
        $validated = $request->validate([
            'rules'                => 'required|array|size:7',
            'rules.*.day_of_week'  => 'required|integer|between:0,6',
            'rules.*.start_time'   => 'required|string',
            'rules.*.end_time'     => 'required|string',
            'rules.*.is_available' => 'required|boolean',
        ]);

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
        $validated = $request->validate([
            'start_datetime' => 'required|date',
            'end_datetime'   => 'required|date|after_or_equal:start_datetime',
            'reason'         => 'nullable|string|max:255',
            'is_all_day'     => 'boolean',
        ]);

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

        $booking->update([
            'status'              => $validated['status'],
            'cancelled_by'        => $validated['status'] === 'cancelled' ? 'host' : $booking->cancelled_by,
            'cancellation_reason' => $validated['reason'] ?? $booking->cancellation_reason,
        ]);

        if ($validated['status'] === 'cancelled') {
            try {
                Notification::route('mail', $booking->visitor_email)
                    ->notify(new MeetingCancelledNotification($booking, $validated['reason'] ?? '', 'host'));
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
        $validated = $request->validate([
            'google_meet_link' => 'nullable|string|max:255',
        ]);

        $user = $request->user();
        $profileData = $user->profile_data ?? [];
        $link = trim($validated['google_meet_link'] ?? '');
        $profileData['google_meet_link'] = !empty($link) ? $link : null;
        $user->profile_data = $profileData;
        $user->save();

        return back()->with('success', 'Personal Google Meet link updated.');
    }
}
