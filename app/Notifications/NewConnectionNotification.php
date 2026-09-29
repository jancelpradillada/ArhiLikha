<?php

namespace App\Notifications;

use App\Models\User;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;

class NewConnectionNotification extends Notification
{
    use Queueable;

    public User $follower;

    public function __construct(User $follower)
    {
        $this->follower = $follower;
    }

    public function via($notifiable): array
    {
        return ['database'];
    }

    public function toArray($notifiable): array
    {
        return [
            'type'             => 'new_connection',
            'title'            => 'New Card Connection!',
            'message'          => "{$this->follower->name} saved your digital card to their network.",
            'updater_name'     => $this->follower->name,
            'updater_username' => $this->follower->username,
            'updater_avatar'   => $this->follower->avatar,
            'action_url'       => $this->follower->username ? "/p/{$this->follower->username}" : '/dashboard/network',
        ];
    }
}
