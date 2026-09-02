<x-mail::message>
# 📦 Order Update

Hi **{{ $order->customer_name }}**,

Great news! Your order with **{{ $order->seller->name ?? 'the store' }}** has been updated.

---

**Order ID:** #{{ $order->id }}
**New Status:** {{ ucfirst(str_replace('_', ' ', $newOrderStatus)) }}

@switch($newOrderStatus)
    @case('confirmed')
        ✅ Your order has been confirmed and is being prepared.
        @break
    @case('processing')
        ⚙️ Your order is currently being processed.
        @break
    @case('shipped')
        🚚 Your order is on its way! Please wait for delivery.
        @break
    @case('completed')
        🎉 Your order has been completed. Thank you for your purchase!
        @break
    @case('cancelled')
        ❌ Your order has been cancelled. If you have questions, please contact the store.
        @break
    @default
        Your order status has been updated.
@endswitch

---

## Order Summary

@foreach($order->items as $item)
- **{{ $item->product_name }}** × {{ $item->quantity }}
@endforeach

**Total Paid:** ₱{{ number_format($order->total, 2) }}

---

If you have any questions, please reply to this email or contact the seller directly.

Thanks,<br>
{{ config('app.name') }}
</x-mail::message>
