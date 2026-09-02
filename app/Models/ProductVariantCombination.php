<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ProductVariantCombination extends Model
{
    use HasFactory;

    protected $fillable = [
        'product_id',
        'combination',
        'price',
        'stock',
        'sku',
    ];

    protected $casts = [
        'combination' => 'array',
        'price'       => 'decimal:2',
        'stock'       => 'integer',
    ];

    public function product()
    {
        return $this->belongsTo(Product::class);
    }

    /**
     * Find the combination row matching a given selection map.
     * e.g. ["Color" => "Red", "Size" => "M"]
     */
    public static function findForSelection(int $productId, array $selection): ?self
    {
        return static::where('product_id', $productId)
            ->get()
            ->first(function ($combo) use ($selection) {
                $comboArr = is_array($combo->combination)
                    ? $combo->combination
                    : json_decode($combo->combination, true);
                return $comboArr == $selection;
            });
    }

    /**
     * Check if this combination is in stock.
     */
    public function isInStock(int $qty = 1): bool
    {
        return $this->stock === null || $this->stock >= $qty;
    }
}
