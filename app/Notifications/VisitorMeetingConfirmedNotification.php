<?php

namespace App\Notifications;

use App\Models\MeetingBooking;
use Carbon\Carbon;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class VisitorMeetingConfirmedNotification extends Notification
{
    use Queueable;

    public MeetingBooking $booking;

    public function __construct(MeetingBooking $booking)
    {
        $this->booking = $booking;
    }

    public function via($notifiable): array
    {
        return ['mail'];
    }

    public function toMail($notifiable): MailMessage
    {
        $hostName = $this->booking->user?->name ?? 'Host';
        $typeTitle = $this->booking->meetingType?->name ?? 'Meeting';
        $formattedDate = Carbon::parse($this->booking->start_datetime)->format('l, F j, Y \a\t g:i A');
        $confirmationUrl = url("/meet/booking/{$this->booking->booking_token}");
        $meetLink = $this->booking->google_meet_link ?: $this->booking->location_details;

        $mail = (new MailMessage)
            ->subject("Confirmed: {$typeTitle} with {$hostName}")
            ->greeting("Hello {$this->booking->visitor_name},")
            ->line("Your meeting with **{$hostName}** has been confirmed!")
            ->line("**Meeting Type:** {$typeTitle}")
            ->line("**Date & Time:** {$formattedDate}");

        if ($meetLink) {
            $mail->line("**Video Call (Google Meet):** [{$meetLink}]({$meetLink})");
        }

        if ($this->booking->purpose) {
            $mail->line("**Purpose / Notes:** {$this->booking->purpose}");
        }

        if (!empty($this->booking->google_calendar_url)) {
            $mail->line("[👉 Add to Google Calendar]({$this->booking->google_calendar_url})");
        }

        return $mail
            ->action('View Booking Details & Calendar Links', $confirmationUrl)
            ->line('Need to cancel or reschedule? You can manage your meeting anytime using the button above.')
            ->line('Powered by ArhiLikha');
    }
}
