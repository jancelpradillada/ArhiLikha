<?php

namespace App\Events;

use App\Models\Order;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcastNow;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class OrderPlaced implements ShouldBroadcastNow
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public $order;
    public int $sellerUserId;

    public function __construct(Order $order)
    {
        $this->sellerUserId = $order->seller_user_id;
        // Pass a lightweight summary for the toast notification
        $this->order = [
            'id'            => $order->id,
            'customer_name' => $order->customer_name,
            'total'         => $order->total,
            'items_count'   => $order->items->count(),
        ];
    }

    /**
     * Broadcast on the seller's private channel.
     */
    public function broadcastOn(): array
    {
        return [
            new PrivateChannel('orders.' . $this->sellerUserId),
        ];
    }

    public function broadcastAs(): string
    {
        return 'order.placed';
    }
}
