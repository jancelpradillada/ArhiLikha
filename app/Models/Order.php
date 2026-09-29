<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class Order extends Model
{
    use HasFactory;

    protected $fillable = [
        'seller_user_id',
        'buyer_user_id',
        'token',
        'customer_name',
        'customer_email',
        'customer_phone',
        'shipping_address',
        'payment_method',
        'payment_status',
        'payment_reference',
        'payment_proof_path',
        'order_status',
        'subtotal',
        'total',
        'notes',
        'invoice_number',
        'invoice_issued_at',
        'due_date',
        'tax_amount',
        'discount_amount',
    ];

    protected $casts = [
        'invoice_issued_at' => 'datetime',
        'due_date' => 'date',
    ];

    protected static function booted()
    {
        static::creating(function ($order) {
            if (empty($order->token)) {
                $order->token = (string) Str::uuid();
            }
        });
    }

    public function seller()
    {
        return $this->belongsTo(User::class, 'seller_user_id');
    }

    public function buyer()
    {
        return $this->belongsTo(User::class, 'buyer_user_id');
    }

    public function items()
    {
        return $this->hasMany(OrderItem::class);
    }
}
