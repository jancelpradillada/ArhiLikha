<?php

namespace App\Notifications;

use App\Models\MeetingBooking;
use Carbon\Carbon;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class MeetingCancelledNotification extends Notification
{
    use Queueable;

    public MeetingBooking $booking;
    public string $reason;
    public string $cancelledByRole; // 'host' or 'visitor'

    public function __construct(MeetingBooking $booking, string $reason = '', string $cancelledByRole = 'host')
    {
        $this->booking = $booking;
        $this->reason = $reason;
        $this->cancelledByRole = $cancelledByRole;
    }

    public function via($notifiable): array
    {
        return ['database', 'mail'];
    }

    public function toMail($notifiable): MailMessage
    {
        $hostName = $this->booking->user?->name ?? 'Host';
        $typeTitle = $this->booking->meetingType?->name ?? 'Meeting';
        $formattedDate = Carbon::parse($this->booking->start_datetime)->format('l, F j, Y \a\t g:i A');

        $mail = (new MailMessage)
            ->subject("Cancelled: {$typeTitle} on {$formattedDate}")
            ->greeting("Hello {$notifiable->name},")
            ->line("The scheduled meeting **{$typeTitle}** scheduled for **{$formattedDate}** has been cancelled.");

        if ($this->reason) {
            $mail->line("**Reason for cancellation:** {$this->reason}");
        }

        return $mail->line('If this was in error, you may visit the host booking page to choose a new time.');
    }

    public function toArray($notifiable): array
    {
        $formattedDate = Carbon::parse($this->booking->start_datetime)->format('M j, Y g:i A');

        return [
            'type'             => 'meeting_cancelled',
            'title'            => 'Meeting Cancelled',
            'message'          => "The meeting on {$formattedDate} with {$this->booking->visitor_name} was cancelled.",
            'updater_name'     => $this->booking->visitor_name,
            'updater_username' => null,
            'updater_avatar'   => null,
            'action_url'       => '/dashboard/meetings',
        ];
    }
}
