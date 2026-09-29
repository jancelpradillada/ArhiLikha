<?php

namespace Tests\Feature;

use App\Models\MeetingAvailabilityRule;
use App\Models\MeetingBlockedTime;
use App\Models\MeetingBooking;
use App\Models\MeetingType;
use App\Models\User;
use App\Notifications\NewMeetingBookedNotification;
use App\Notifications\VisitorMeetingConfirmedNotification;
use Carbon\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Tests\TestCase;

class MeetingBookingTest extends TestCase
{
    use RefreshDatabase;

    public function test_host_can_view_meeting_management_dashboard(): void
    {
        $host = User::factory()->create([
            'username'     => 'janedoe',
            'account_type' => 'personal',
        ]);

        $response = $this->actingAs($host)->get(route('dashboard.meetings.index'));

        $response->assertStatus(200);
        $response->assertInertia(fn ($page) => $page->component('Dashboard/Meetings'));
    }

    public function test_host_can_create_custom_meeting_type(): void
    {
        $host = User::factory()->create(['account_type' => 'personal']);

        $response = $this->actingAs($host)->post(route('dashboard.meetings.types.store'), [
            'name'                  => 'VIP Strategy Call',
            'description'           => '1-on-1 private strategy session',
            'duration_minutes'      => 45,
            'buffer_before_minutes' => 5,
            'buffer_after_minutes'  => 15,
            'location_type'         => 'google_meet',
            'location_details'      => null,
            'color'                 => '#7c3aed',
            'is_active'             => true,
        ]);

        $response->assertRedirect();
        $this->assertDatabaseHas('meeting_types', [
            'user_id'          => $host->id,
            'name'             => 'VIP Strategy Call',
            'duration_minutes' => 45,
            'location_type'    => 'google_meet',
        ]);
    }

    public function test_host_can_save_weekly_availability_rules(): void
    {
        $host = User::factory()->create(['account_type' => 'personal']);

        $rules = [];
        for ($i = 0; $i <= 6; $i++) {
            $rules[] = [
                'day_of_week'  => $i,
                'start_time'   => '10:00',
                'end_time'     => '18:00',
                'is_available' => in_array($i, [1, 2, 3, 4, 5]),
            ];
        }

        $response = $this->actingAs($host)->post(route('dashboard.meetings.availability.update'), [
            'rules' => $rules,
        ]);

        $response->assertRedirect();
        $this->assertDatabaseHas('meeting_availability_rules', [
            'user_id'     => $host->id,
            'day_of_week' => 1,
            'start_time'  => '10:00',
            'end_time'    => '18:00',
        ]);
    }

    public function test_public_booking_page_renders_for_visitor(): void
    {
        $host = User::factory()->create([
            'username'     => 'alexsmith',
            'account_type' => 'personal',
            'name'         => 'Alex Smith',
        ]);

        $response = $this->get("/meet/{$host->username}");

        $response->assertStatus(200);
        $response->assertInertia(fn ($page) => 
            $page->component('Meetings/Book')
                 ->where('host.username', 'alexsmith')
                 ->where('host.name', 'Alex Smith')
        );
    }

    public function test_visitor_can_fetch_privacy_safe_slots_with_zero_private_calendar_leakage(): void
    {
        $host = User::factory()->create([
            'username'     => 'sarahconnor',
            'account_type' => 'personal',
            'nfc_active'   => true,
        ]);

        // Explicit weekday rule: Monday 09:00 to 17:00
        MeetingAvailabilityRule::create([
            'user_id'      => $host->id,
            'day_of_week'  => 1,
            'start_time'   => '09:00:00',
            'end_time'     => '17:00:00',
            'is_available' => true,
        ]);

        // Target next Monday far in advance to avoid 2-hour minimum notice
        $nextMonday = Carbon::now()->next(Carbon::MONDAY)->addWeeks(1);
        $dateStr = $nextMonday->toDateString();

        // Create an existing private booking with sensitive details
        MeetingBooking::create([
            'user_id'        => $host->id,
            'visitor_name'   => 'Secret Confidential Client',
            'visitor_email'  => 'classified@secretcorp.com',
            'purpose'        => 'Highly sensitive merger acquisition meeting',
            'start_datetime' => Carbon::parse("{$dateStr} 10:00:00"),
            'end_datetime'   => Carbon::parse("{$dateStr} 10:30:00"),
            'status'         => 'confirmed',
        ]);

        $response = $this->getJson("/api/meet/{$host->username}/slots?date={$dateStr}");

        $response->assertStatus(200);
        $data = $response->json();

        $this->assertArrayHasKey('slots', $data);
        $this->assertNotEmpty($data['slots']);

        // Check each slot: strictly public privacy info only
        foreach ($data['slots'] as $slot) {
            $this->assertArrayHasKey('time', $slot);
            $this->assertArrayHasKey('available', $slot);
            $this->assertArrayNotHasKey('visitor_name', $slot);
            $this->assertArrayNotHasKey('visitor_email', $slot);
            $this->assertArrayNotHasKey('purpose', $slot);
            $this->assertArrayNotHasKey('title', $slot);
        }

        // The 10:00 slot must be unavailable
        $slot1000 = collect($data['slots'])->firstWhere('time', '10:00');
        $this->assertNotNull($slot1000);
        $this->assertFalse($slot1000['available']);

        // And no confidential data is anywhere in the raw response body
        $this->assertStringNotContainsString('Secret Confidential Client', $response->getContent());
        $this->assertStringNotContainsString('classified@secretcorp.com', $response->getContent());
        $this->assertStringNotContainsString('Highly sensitive merger', $response->getContent());
    }

    public function test_booking_automatically_generates_google_meet_link_and_notifies_parties(): void
    {
        Notification::fake();

        $host = User::factory()->create([
            'username'     => 'doctorwho',
            'account_type' => 'personal',
            'email'        => 'tardis@gallifrey.org',
            'nfc_active'   => true,
        ]);

        $nextMonday = Carbon::now()->next(Carbon::MONDAY)->addWeeks(1);
        $startStr = $nextMonday->copy()->setTime(14, 0)->toDateTimeString();

        $response = $this->post("/meet/{$host->username}/book", [
            'start_datetime'  => $startStr,
            'visitor_name'    => 'Rose Tyler',
            'visitor_email'   => 'rose@example.com',
            'purpose'         => 'Time travel consultation',
        ]);

        $response->assertRedirect();
        
        $booking = MeetingBooking::where('user_id', $host->id)->first();
        $this->assertNotNull($booking);
        $this->assertEquals('Rose Tyler', $booking->visitor_name);
        $this->assertEquals('rose@example.com', $booking->visitor_email);
        $this->assertEquals('confirmed', $booking->status);

        // Google Meet link must be auto-generated
        $this->assertNotNull($booking->google_meet_link);
        $this->assertStringStartsWith('https://meet.google.com/', $booking->google_meet_link);

        // Google Calendar URL helper must be populated
        $this->assertNotEmpty($booking->google_calendar_url);
        $this->assertStringContainsString('calendar.google.com', $booking->google_calendar_url);

        // Host notified
        Notification::assertSentTo($host, NewMeetingBookedNotification::class, function ($n) use ($booking) {
            return $n->booking->id === $booking->id;
        });

        // Visitor notified via email
        Notification::assertSentOnDemand(VisitorMeetingConfirmedNotification::class, function ($n, $channels, $notifiable) use ($booking) {
            return $notifiable->routes['mail'] === 'rose@example.com' && $n->booking->id === $booking->id;
        });
    }

    public function test_prevents_double_booking_and_overlapping_slots(): void
    {
        Notification::fake();

        $host = User::factory()->create([
            'username'     => 'professoroak',
            'account_type' => 'personal',
            'nfc_active'   => true,
        ]);

        $nextTuesday = Carbon::now()->next(Carbon::TUESDAY)->addWeeks(1);
        $startStr = $nextTuesday->copy()->setTime(11, 0)->toDateTimeString();

        // 1st booking succeeds
        $this->post("/meet/{$host->username}/book", [
            'start_datetime' => $startStr,
            'visitor_name'   => 'Ash Ketchum',
            'visitor_email'  => 'ash@pallettown.com',
            'purpose'        => 'Pick first Pokemon',
        ])->assertRedirect();

        // 2nd booking for same slot must be rejected
        $secondResponse = $this->from("/meet/{$host->username}")->post("/meet/{$host->username}/book", [
            'start_datetime' => $startStr,
            'visitor_name'   => 'Gary Oak',
            'visitor_email'  => 'gary@pallettown.com',
            'purpose'        => 'Compete with Ash',
        ]);

        $secondResponse->assertRedirect("/meet/{$host->username}");
        $secondResponse->assertSessionHasErrors('start_datetime');

        $this->assertEquals(1, MeetingBooking::where('user_id', $host->id)->count());
    }

    public function test_visitor_can_cancel_meeting(): void
    {
        $host = User::factory()->create(['username' => 'hostuser']);

        $booking = MeetingBooking::create([
            'user_id'        => $host->id,
            'visitor_name'   => 'Visitor One',
            'visitor_email'  => 'visitor@example.com',
            'start_datetime' => now()->addDays(5),
            'end_datetime'   => now()->addDays(5)->addMinutes(30),
            'status'         => 'confirmed',
        ]);

        $response = $this->post("/meet/booking/{$booking->booking_token}/cancel", [
            'reason' => 'Emergency came up',
        ]);

        $response->assertRedirect();
        $booking->refresh();

        $this->assertEquals('cancelled', $booking->status);
        $this->assertEquals('visitor', $booking->cancelled_by);
        $this->assertEquals('Emergency came up', $booking->cancellation_reason);
    }

    public function test_visitor_can_book_custom_time_bracket(): void
    {
        Notification::fake();

        $host = User::factory()->create([
            'username'     => 'mentorjohn',
            'account_type' => 'personal',
            'nfc_active'   => true,
        ]);

        $nextWed = Carbon::now()->next(Carbon::WEDNESDAY)->addWeeks(1);
        $startStr = $nextWed->copy()->setTime(14, 0)->toDateTimeString();
        $endStr = $nextWed->copy()->setTime(15, 30)->toDateTimeString(); // 1 hr 30 mins bracket

        $response = $this->post("/meet/{$host->username}/book", [
            'start_datetime' => $startStr,
            'end_datetime'   => $endStr,
            'visitor_name'   => 'Alex Wong',
            'visitor_email'  => 'alex@example.com',
            'purpose'        => 'Deep dive architecture review (90 mins)',
        ]);

        $response->assertRedirect();
        $booking = MeetingBooking::where('user_id', $host->id)->first();
        $this->assertNotNull($booking);
        $this->assertEquals($startStr, $booking->start_datetime->toDateTimeString());
        $this->assertEquals($endStr, $booking->end_datetime->toDateTimeString());
        $this->assertEquals(90, $booking->duration_minutes);
    }

    public function test_booking_uses_host_personal_google_meet_link_when_configured(): void
    {
        Notification::fake();

        $host = User::factory()->create([
            'username'     => 'coachsarah',
            'account_type' => 'personal',
            'nfc_active'   => true,
            'profile_data' => [
                'google_meet_link' => 'https://meet.google.com/xyz-abcd-efg',
            ],
        ]);

        $nextThursday = Carbon::now()->next(Carbon::THURSDAY)->addWeeks(1);
        $startStr = $nextThursday->copy()->setTime(10, 0)->toDateTimeString();

        $response = $this->post("/meet/{$host->username}/book", [
            'start_datetime' => $startStr,
            'visitor_name'   => 'Client Bob',
            'visitor_email'  => 'bob@example.com',
            'purpose'        => 'Strategy session',
        ]);

        $response->assertRedirect();
        $booking = MeetingBooking::where('user_id', $host->id)->first();
        $this->assertNotNull($booking);
        $this->assertEquals('https://meet.google.com/xyz-abcd-efg', $booking->google_meet_link);
    }

    public function test_host_can_save_personal_google_meet_link_from_dashboard(): void
    {
        $host = User::factory()->create([
            'account_type' => 'personal',
            'profile_data' => [],
        ]);

        $response = $this->actingAs($host)->post(route('dashboard.meetings.google-meet-link'), [
            'google_meet_link' => 'https://meet.google.com/my-room-link',
        ]);

        $response->assertRedirect();
        $host->refresh();
        $this->assertEquals('https://meet.google.com/my-room-link', $host->profile_data['google_meet_link']);
    }

    public function test_booking_slots_are_empty_when_host_has_no_nfc_card(): void
    {
        $host = User::factory()->create([
            'username'     => 'unactivatedhost',
            'account_type' => 'personal',
            'nfc_active'   => false,
        ]);

        MeetingAvailabilityRule::create([
            'user_id'      => $host->id,
            'day_of_week'  => 1,
            'start_time'   => '09:00:00',
            'end_time'     => '17:00:00',
            'is_available' => true,
        ]);

        $nextMonday = Carbon::now()->next(Carbon::MONDAY)->addWeeks(1);
        $dateStr = $nextMonday->toDateString();

        $response = $this->getJson("/api/meet/{$host->username}/slots?date={$dateStr}");

        $response->assertStatus(200);
        $this->assertEquals([], $response->json('slots'));
    }

    public function test_booking_submission_is_rejected_when_host_has_no_nfc_card(): void
    {
        $host = User::factory()->create([
            'username'     => 'nonfchost',
            'account_type' => 'personal',
            'nfc_active'   => false,
        ]);

        $nextMonday = Carbon::now()->next(Carbon::MONDAY)->addWeeks(1);
        $startStr = $nextMonday->copy()->setTime(14, 0)->toDateTimeString();

        $response = $this->from("/meet/{$host->username}")->post("/meet/{$host->username}/book", [
            'start_datetime' => $startStr,
            'visitor_name'   => 'Prospective Client',
            'visitor_email'  => 'client@example.com',
            'purpose'        => 'Introductory call',
        ]);

        $response->assertRedirect("/meet/{$host->username}");
        $response->assertSessionHasErrors('start_datetime');
        $this->assertEquals(0, MeetingBooking::where('user_id', $host->id)->count());
    }

    public function test_booking_succeeds_when_host_has_paid_card_order(): void
    {
        Notification::fake();

        $host = User::factory()->create([
            'username'     => 'cardorderhost',
            'account_type' => 'personal',
            'nfc_active'   => false,
        ]);

        // Host has not yet paired their card directly, but purchased and approved a card order
        \App\Models\CardOrder::create([
            'user_id'          => $host->id,
            'shipping_name'    => 'Card Order Host',
            'contact_number'   => '09123456789',
            'shipping_address' => '123 Main St',
            'status'           => 'processing',
            'payment_status'   => 'paid',
            'amount'           => 500,
        ]);

        $this->assertTrue($host->hasSystemAccess());

        $nextMonday = Carbon::now()->next(Carbon::MONDAY)->addWeeks(1);
        $startStr = $nextMonday->copy()->setTime(14, 0)->toDateTimeString();

        $response = $this->post("/meet/{$host->username}/book", [
            'start_datetime' => $startStr,
            'visitor_name'   => 'Valued Client',
            'visitor_email'  => 'valued@example.com',
            'purpose'        => 'Project kickoff',
        ]);

        $response->assertRedirect();
        $this->assertEquals(1, MeetingBooking::where('user_id', $host->id)->count());
    }

    public function test_user_can_save_google_meet_link_via_profile_data_update(): void
    {
        $user = User::factory()->create([
            'account_type' => 'business',
            'profile_data' => [],
        ]);

        $response = $this->actingAs($user)->patch(route('profile.data.update'), [
            'google_meet_link' => 'https://meet.google.com/biz-room-123',
        ]);

        $response->assertRedirect();
        $user->refresh();
        $this->assertEquals('https://meet.google.com/biz-room-123', $user->profile_data['google_meet_link']);
    }

    public function test_public_profile_receives_google_meet_link_for_meeting_button(): void
    {
        $user = User::factory()->create([
            'username'     => 'bizowner',
            'account_type' => 'business',
            'profile_data' => [
                'google_meet_link' => 'https://meet.google.com/biz-room-123',
            ],
        ]);

        $response = $this->get("/p/{$user->username}");

        $response->assertStatus(200);
        $response->assertInertia(fn ($page) => 
            $page->component('Profile/Show')
                 ->where('profile.profile_data.google_meet_link', 'https://meet.google.com/biz-room-123')
                 ->where('profile.account_type', 'business')
        );
    }
}
