<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Str;

class MeetingType extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'name',
        'slug',
        'description',
        'duration_minutes',
        'buffer_before_minutes',
        'buffer_after_minutes',
        'location_type',
        'location_details',
        'color',
        'is_active',
    ];

    protected $casts = [
        'duration_minutes'      => 'integer',
        'buffer_before_minutes' => 'integer',
        'buffer_after_minutes'  => 'integer',
        'is_active'             => 'boolean',
    ];

    protected static function booted(): void
    {
        static::creating(function (MeetingType $type) {
            if (empty($type->slug)) {
                $baseSlug = Str::slug($type->name ?: 'meeting');
                $slug = $baseSlug;
                $counter = 1;
                while (static::where('user_id', $type->user_id)->where('slug', $slug)->exists()) {
                    $slug = $baseSlug . '-' . (++$counter);
                }
                $type->slug = $slug;
            }
        });
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function bookings(): HasMany
    {
        return $this->hasMany(MeetingBooking::class);
    }
}
