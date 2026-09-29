<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Cache;

class Setting extends Model
{
    protected $fillable = ['key', 'value'];

    /**
     * Invalidate caches whenever a setting is created, updated, or removed.
     */
    protected static function booted(): void
    {
        static::saved(function (Setting $setting) {
            Cache::forget("setting_{$setting->key}");
            Cache::forget('settings_all');
        });

        static::deleted(function (Setting $setting) {
            Cache::forget("setting_{$setting->key}");
            Cache::forget('settings_all');
        });
    }

    /**
     * Get a setting value by key with 24-hour caching.
     */
    public static function get(string $key, $default = null)
    {
        return Cache::remember("setting_{$key}", 86400, function () use ($key, $default) {
            $setting = static::where('key', $key)->first();
            return $setting ? $setting->value : $default;
        });
    }

    /**
     * Update or create a setting and clear relevant caches.
     */
    public static function set(string $key, $value): self
    {
        $setting = static::updateOrCreate(
            ['key' => $key],
            ['value' => is_array($value) ? json_encode($value) : (string) $value]
        );

        Cache::forget("setting_{$key}");
        Cache::forget('settings_all');

        return $setting;
    }

    /**
     * Get all settings as a key-value associative array with caching.
     */
    public static function getAll(): array
    {
        return Cache::remember('settings_all', 86400, function () {
            return static::all()->pluck('value', 'key')->toArray();
        });
    }
}
