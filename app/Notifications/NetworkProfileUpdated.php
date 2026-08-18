<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class NetworkProfileUpdated extends Notification
{
    use Queueable;

    public $updater;

    /**
     * Create a new notification instance.
     */
    public function __construct($updater)
    {
        $this->updater = $updater;
    }

    /**
     * Get the notification's delivery channels.
     *
     * @return array<int, string>
     */
    public function via(object $notifiable): array
    {
        return ['database'];
    }

    /**
     * Get the array representation of the notification.
     *
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        return [
            'updater_id' => $this->updater->id,
            'updater_name' => $this->updater->name,
            'updater_username' => $this->updater->username,
            'updater_avatar' => $this->updater->profile_data['avatar'] ?? null,
            'message' => "{$this->updater->name} has updated their contact details.",
            'action_url' => "/p/{$this->updater->username}",
        ];
    }
}
