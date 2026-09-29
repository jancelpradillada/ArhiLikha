<?php

namespace App\Notifications;

use App\Models\MeetingBooking;
use Carbon\Carbon;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class NewMeetingBookedNotification extends Notification
{
    use Queueable;

    public MeetingBooking $booking;

    public function __construct(MeetingBooking $booking)
    {
        $this->booking = $booking;
    }

    public function via($notifiable): array
    {
        return ['database', 'mail'];
    }

    public function toMail($notifiable): MailMessage
    {
        $typeTitle = $this->booking->meetingType?->name ?? 'Meeting';
        $formattedDate = Carbon::parse($this->booking->start_datetime)->format('l, F j, Y \a\t g:i A');
        $dashboardUrl = url('/dashboard/meetings');

        $mail = (new MailMessage)
            ->subject("New Meeting Booked: {$typeTitle} with {$this->booking->visitor_name}")
            ->greeting("Hello {$notifiable->name},")
            ->line("You have a new scheduled meeting from your ArhiLikha booking profile.")
            ->line("**Meeting Type:** {$typeTitle}")
            ->line("**Date & Time:** {$formattedDate}")
            ->line("**Visitor:** {$this->booking->visitor_name} ({$this->booking->visitor_email})");

        if ($this->booking->purpose) {
            $mail->line("**Purpose / Notes:** {$this->booking->purpose}");
        }

        if ($this->booking->google_meet_link) {
            $mail->line("**Google Meet Link:** [{$this->booking->google_meet_link}]({$this->booking->google_meet_link})");
        }

        return $mail
            ->action('View in Meetings Dashboard', $dashboardUrl)
            ->line('Thank you for using ArhiLikha!');
    }

    public function toArray($notifiable): array
    {
        $typeTitle = $this->booking->meetingType?->name ?? 'Meeting';
        $formattedDate = Carbon::parse($this->booking->start_datetime)->format('M j, Y g:i A');

        return [
            'type'             => 'new_meeting_booking',
            'title'            => 'New Meeting Scheduled!',
            'message'          => "{$this->booking->visitor_name} booked {$typeTitle} for {$formattedDate}.",
            'updater_name'     => $this->booking->visitor_name,
            'updater_username' => null,
            'updater_avatar'   => null,
            'action_url'       => '/dashboard/meetings',
        ];
    }
}
