<?php

namespace App\Mail;

use App\Models\Order;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class OrderStatusUpdated extends Mailable implements ShouldQueue
{
    use Queueable, SerializesModels;

    public function __construct(
        public Order $order,
        public string $newOrderStatus
    ) {}

    public function envelope(): Envelope
    {
        $statusLabel = ucfirst($this->newOrderStatus);
        return new Envelope(
            subject: "📦 Your Order #{$this->order->id} is now {$statusLabel}",
        );
    }

    public function content(): Content
    {
        return new Content(
            markdown: 'mail.order-status-updated',
            with: [
                'order'          => $this->order,
                'newOrderStatus' => $this->newOrderStatus,
            ],
        );
    }

    public function attachments(): array
    {
        return [];
    }
}
