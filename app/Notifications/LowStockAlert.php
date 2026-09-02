<?php

namespace App\Notifications;

use App\Models\Product;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class LowStockAlert extends Notification implements ShouldQueue
{
    use Queueable;

    public function __construct(public Product $product, public int $remainingStock) {}

    /**
     * Deliver via database (in-app bell) and mail.
     */
    public function via(object $notifiable): array
    {
        return ['database', 'mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject("⚠️ Low Stock Alert: {$this->product->name}")
            ->greeting("Hi {$notifiable->name}!")
            ->line("Your product **{$this->product->name}** is running low on stock.")
            ->line("Remaining stock: **{$this->remainingStock} units**")
            ->action('Manage Products', url('/dashboard/store'))
            ->line('Consider restocking soon to avoid missing orders.');
    }

    public function toArray(object $notifiable): array
    {
        return [
            'type'              => 'low_stock',
            'product_id'        => $this->product->id,
            'product_name'      => $this->product->name,
            'remaining_stock'   => $this->remainingStock,
            'message'           => "Low stock alert: {$this->product->name} has only {$this->remainingStock} units left.",
        ];
    }
}
