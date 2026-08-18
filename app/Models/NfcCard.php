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
            // Format: ALK-XXXX-XXXX (e.g., ALK-A3F9-C12B)
            $code = 'ALK-' . strtoupper(substr(md5(uniqid()), 0, 4)) . '-' . strtoupper(substr(md5(uniqid()), 4, 4));
        } while (static::where('activation_code', $code)->exists());

        return $code;
    }
}
