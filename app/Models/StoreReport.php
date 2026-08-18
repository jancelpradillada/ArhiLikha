<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class StoreReport extends Model
{
    use HasFactory;

    protected $fillable = [
        'seller_user_id',
        'product_id',
        'reporter_name',
        'reporter_email',
        'reason',
        'details',
        'status',
    ];

    public function seller()
    {
        return $this->belongsTo(User::class, 'seller_user_id');
    }

    public function product()
    {
        return $this->belongsTo(Product::class, 'product_id');
    }
}
