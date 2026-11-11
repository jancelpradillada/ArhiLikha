<?php

namespace Tests\Unit;

use App\Models\MeetingBooking;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class MeetingBookingModelTest extends TestCase
{
    use RefreshDatabase;

    public function test_booking_auto_generates_token_and_google_meet_link()
    {
        $host = User::factory()->create();

        $booking = MeetingBooking::create([
            'user_id'        => $host->id,
            'visitor_name'   => 'Alice Architect',
            'visitor_email'  => 'alice@studio.com',
            'start_datetime' => Carbon::now()->addDay()->setHour(14)->setMinute(0),
            'end_datetime'   => Carbon::now()->addDay()->setHour(15)->setMinute(0),
            'status'         => 'confirmed',
        ]);

        $this->assertNotEmpty($booking->booking_token);
        $this->assertNotEmpty($booking->google_meet_link);
        $this->assertEquals(60, $booking->duration_minutes);
    }

    public function test_google_calendar_url_generation()
    {
        $host = User::factory()->create(['name' => 'Arch. Santos']);

        $start = Carbon::parse('2026-10-15 10:00:00');
        $end   = Carbon::parse('2026-10-15 10:30:00');

        $booking = MeetingBooking::create([
            'user_id'          => $host->id,
            'visitor_name'     => 'Bob Client',
            'visitor_email'    => 'bob@client.com',
            'start_datetime'   => $start,
            'end_datetime'     => $end,
            'status'           => 'confirmed',
            'google_meet_link' => 'https://meet.google.com/abc-defg-hij',
        ]);

        $calendarUrl = $booking->google_calendar_url;
        $this->assertStringContainsString('https://calendar.google.com/calendar/render?action=TEMPLATE', $calendarUrl);
        $this->assertStringContainsString('Arch.+Santos', $calendarUrl);
    }

    public function test_booking_scopes_active_upcoming_and_past()
    {
        $host = User::factory()->create();

        // Upcoming active
        $upcoming = MeetingBooking::create([
            'user_id'        => $host->id,
            'visitor_name'   => 'Future Visitor',
            'visitor_email'  => 'future@test.com',
            'start_datetime' => Carbon::now()->addDays(2),
            'end_datetime'   => Carbon::now()->addDays(2)->addHour(),
            'status'         => 'confirmed',
        ]);

        // Past booking
        $past = MeetingBooking::create([
            'user_id'        => $host->id,
            'visitor_name'   => 'Past Visitor',
            'visitor_email'  => 'past@test.com',
            'start_datetime' => Carbon::now()->subDays(2),
            'end_datetime'   => Carbon::now()->subDays(2)->addHour(),
            'status'         => 'completed',
        ]);

        $this->assertTrue(MeetingBooking::active()->where('id', $upcoming->id)->exists());
        $this->assertFalse(MeetingBooking::active()->where('id', $past->id)->exists());

        $this->assertTrue(MeetingBooking::upcoming()->where('id', $upcoming->id)->exists());
        $this->assertTrue(MeetingBooking::past()->where('id', $past->id)->exists());
    }
}
