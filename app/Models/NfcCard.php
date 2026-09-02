<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class NfcCard extends Model
{
    use HasFactory;

    protected $fillable = [
        'activation_code',
        'user_id',
        'status',
        'card_label',
        'activated_at',
    ];

    protected $casts = [
        'activated_at' => 'datetime',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Generate a unique, human-friendly activation code.
     */
    public static function generateCode(): string
    {
        do {
            // BUG-05: Use cryptographically secure random_bytes() instead of predictable md5(uniqid())
            $part1 = strtoupper(bin2hex(random_bytes(2)));
            $part2 = strtoupper(bin2hex(random_bytes(2)));
            $code  = "ALK-{$part1}-{$part2}";
        } while (static::where('activation_code', $code)->exists());

        return $code;
    }
}
