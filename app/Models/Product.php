<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Product extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'name',
        'description',
        'price',
        'stock',
        'is_price_variable',
        'image_path',
        'images',
        'external_payment_link',
        'listing_type',
        'service_delivery',
        'attributes',
    ];

    protected $casts = [
        'is_price_variable' => 'boolean',
        'stock' => 'integer',
        'images' => 'array',
        'attributes' => 'array',
    ];


    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function reviews()
    {
        return $this->hasMany(ProductReview::class);
    }

    public function variantCombinations()
    {
        return $this->hasMany(ProductVariantCombination::class);
    }

    /**
     * True when the product has at least one variant combination defined.
     */
    public function getHasVariantsAttribute(): bool
    {
        return $this->variantCombinations()->exists();
    }
}
