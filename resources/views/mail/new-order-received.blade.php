<x-mail::message>
# 🛍️ New Order Received!

Hi **{{ $order->seller->name ?? 'there' }}**,

You have received a new order on your ArhiLikha store. Here are the details:

---

**Order ID:** #{{ $order->id }}
**Customer:** {{ $order->customer_name }}
**Email:** {{ $order->customer_email }}
@if($order->customer_phone)
**Phone:** {{ $order->customer_phone }}
@endif

---

## Order Items

@foreach($order->items as $item)
- **{{ $item->product_name }}** × {{ $item->quantity }} — ₱{{ number_format($item->line_total, 2) }}
@endforeach

---

**Subtotal:** ₱{{ number_format($order->subtotal, 2) }}
**Total:** ₱{{ number_format($order->total, 2) }}

**Payment Method:** {{ strtoupper($order->payment_method) }}
**Payment Status:** {{ strtoupper($order->payment_status) }}

@if($order->shipping_address)
**Shipping To:** {{ $order->shipping_address }}
@endif

@if($order->notes)
**Customer Notes:** {{ $order->notes }}
@endif

<x-mail::button :url="url('/dashboard/orders')" color="success">
View Order in Dashboard
</x-mail::button>

Please log in to your dashboard to process this order.

Thanks,<br>
{{ config('app.name') }}
</x-mail::message>
