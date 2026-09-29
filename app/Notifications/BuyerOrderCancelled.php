<?php

namespace App\Notifications;

use App\Models\Order;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class BuyerOrderCancelled extends Notification implements ShouldQueue
{
    use Queueable;

    public function __construct(public Order $order) {}

    public function via(object $notifiable): array
    {
        return ['database', 'mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject("❌ Order #{$this->order->id} was cancelled by the buyer")
            ->greeting("Hi {$notifiable->name}!")
            ->line("Buyer **{$this->order->customer_name}** has cancelled Order #{$this->order->id}.")
            ->line("Order items have been automatically returned to your product stock.")
            ->action('View Orders in Dashboard', url('/dashboard/orders'))
            ->line('No further action is required from you for this order.');
    }

    public function toArray(object $notifiable): array
    {
        return [
            'type'          => 'order_cancelled',
            'order_id'      => $this->order->id,
            'customer_name' => $this->order->customer_name,
            'message'       => "Buyer {$this->order->customer_name} cancelled Order #{$this->order->id}. Stock has been restored.",
        ];
    }
}
