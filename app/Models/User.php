<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable;

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'name',
        'username',
        'email',
        'password',
        'system_role',
        'account_type',
        'profile_data',
        'payment_details',
        'nfc_active',
        'is_active',
        'parent_id',
        'google_id',
        'last_seen_at',
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var list<string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * The accessors to append to the model's array form.
     *
     * @var list<string>
     */
    protected $appends = [
        'avatar',
        'is_online',
        'last_seen_human',
        'has_system_access',
    ];

    /**
     * Get system access status accessor.
     */
    public function getHasSystemAccessAttribute(): bool
    {
        return $this->hasSystemAccess();
    }

    /**
     * Get the user's avatar image URL from profile_data.
     */
    public function getAvatarAttribute(): ?string
    {
        return $this->profile_data['avatar'] ?? null;
    }

    public function getIsOnlineAttribute(): bool
    {
        return $this->last_seen_at ? $this->last_seen_at->gt(now()->subMinutes(3)) : false;
    }

    public function getLastSeenHumanAttribute(): string
    {
        if (!$this->last_seen_at) {
            return 'Offline';
        }
        if ($this->is_online) {
            return 'Active now';
        }
        return 'Offline • Last seen ' . $this->last_seen_at->diffForHumans();
    }

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password'          => 'hashed',
            'profile_data'      => 'array',
            'payment_details'   => 'array',
            'nfc_active'        => 'boolean',
            'is_active'         => 'boolean',
            'last_seen_at'      => 'datetime',
        ];
    }

    /**
     * Boot model listeners for event-driven cache invalidation.
     */
    protected static function booted(): void
    {
        static::saved(function (User $user) {
            $user->clearUserCache();
        });

        static::deleted(function (User $user) {
            $user->clearUserCache();
        });
    }

    /**
     * Find a user by ID using database cache.
     */
    public static function findCachedById(int $id): ?self
    {
        return \Illuminate\Support\Facades\Cache::remember("user_id_{$id}", 86400, function () use ($id) {
            return self::find($id);
        });
    }

    /**
     * Find a user by Username using database cache.
     */
    public static function findCachedByUsername(string $username): ?self
    {
        return \Illuminate\Support\Facades\Cache::remember("user_username_{$username}", 86400, function () use ($username) {
            return self::where('username', $username)->first();
        });
    }

    /**
     * Clear all database cache keys associated with this user.
     */
    public function clearUserCache(): void
    {
        \Illuminate\Support\Facades\Cache::forget("user_id_{$this->id}");
        if ($this->username) {
            \Illuminate\Support\Facades\Cache::forget("user_username_{$this->username}");
        }
        $originalUsername = $this->getOriginal('username');
        if ($originalUsername && $originalUsername !== $this->username) {
            \Illuminate\Support\Facades\Cache::forget("user_username_{$originalUsername}");
        }
        if ($this->parent_id) {
            \Illuminate\Support\Facades\Cache::forget("user_sub_accounts_{$this->parent_id}");
        }
        $originalParentId = $this->getOriginal('parent_id');
        if ($originalParentId && $originalParentId !== $this->parent_id) {
            \Illuminate\Support\Facades\Cache::forget("user_sub_accounts_{$originalParentId}");
        }
    }

    /**
     * Check if the user has a specific system role.
     * Accepts a single role string or comma-separated roles.
     *
     * @param  string|array  $roles
     */
    public function hasRole(string|array $roles): bool
    {
        $roles = is_array($roles) ? $roles : explode(',', $roles);
        $roles = array_map('trim', $roles);

        return in_array($this->system_role, $roles);
    }

    /**
     * Check if the user has purchased a card and has access to the system.
     */
    public function hasSystemAccess(): bool
    {
        if (isset($this->is_active) && !$this->is_active) {
            return false;
        }

        if ($this->isStaff()) {
            return true;
        }

        // If this is a sub-account, check the parent's access status
        if ($this->isSubAccount()) {
            $parent = $this->parentAccount()->first();
            return $parent ? $parent->hasSystemAccess() : false;
        }

        // Check if user has an active NFC profile or paired NFC Card
        if ($this->nfc_active || $this->nfcCards()->where('status', 'active')->exists()) {
            return true;
        }

        // Check if user has a paid Card Order (admin approved)
        if (\App\Models\CardOrder::where('user_id', $this->id)->where('payment_status', 'paid')->exists()) {
            return true;
        }

        return false;
    }

    /**
     * Determine if the user is an admin.
     */
    public function isAdmin(): bool
    {
        return $this->system_role === 'admin';
    }

    /**
     * Determine if the user is staff or admin.
     */
    public function isStaff(): bool
    {
        return in_array($this->system_role, ['staff', 'admin']);
    }

    /**
     * Determine if the account is a business account.
     */
    public function isBusiness(): bool
    {
        return $this->account_type === 'business';
    }

    /**
     * Profiles this user has saved to their network.
     */
    public function connections(): HasMany
    {
        return $this->hasMany(Connection::class, 'user_id');
    }

    /**
     * Users who have saved this user's profile.
     */
    public function connectedBy(): HasMany
    {
        return $this->hasMany(Connection::class, 'connected_user_id');
    }

    /**
     * Check if this user has already saved a given profile.
     */
    public function hasConnected(int $targetUserId): bool
    {
        return $this->connections()->where('connected_user_id', $targetUserId)->exists();
    }

    /**
     * The user's portfolio.
     */
    public function portfolio(): HasOne
    {
        return $this->hasOne(Portfolio::class);
    }



    public function profileHits(): HasMany
    {
        return $this->hasMany(ProfileHit::class);
    }

    /**
     * The user's products/services.
     */
    public function products(): HasMany
    {
        return $this->hasMany(Product::class);
    }

    public function orders(): HasMany
    {
        return $this->hasMany(Order::class, 'seller_user_id');
    }

    /**
     * Orders placed by this user as a buyer across stores.
     */
    public function purchases(): HasMany
    {
        return $this->hasMany(Order::class, 'buyer_user_id');
    }

    /**
     * NFC cards linked to this user.
     */
    public function nfcCards(): HasMany
    {
        return $this->hasMany(NfcCard::class);
    }

    /**
     * Parent account (if this is a sub-account).
     */
    public function parentAccount(): \Illuminate\Database\Eloquent\Relations\BelongsTo
    {
        return $this->belongsTo(User::class, 'parent_id');
    }

    /**
     * Sub-accounts managed by this business account.
     */
    public function subAccounts(): HasMany
    {
        return $this->hasMany(User::class, 'parent_id');
    }

    /**
     * Determine if this user is a parent account.
     */
    public function isParent(): bool
    {
        return $this->isBusiness() && is_null($this->parent_id);
    }

    /**
     * Determine if this user is a sub-account.
     */
    public function isSubAccount(): bool
    {
        return !is_null($this->parent_id);
    }

    /**
     * Determine if the account is a personal account.
     */
    public function isPersonal(): bool
    {
        return $this->account_type === 'personal' || empty($this->account_type);
    }

    /**
     * Meeting types defined by this user.
     */
    public function meetingTypes(): HasMany
    {
        return $this->hasMany(MeetingType::class);
    }

    /**
     * Weekly availability rules for meetings.
     */
    public function meetingAvailabilityRules(): HasMany
    {
        return $this->hasMany(MeetingAvailabilityRule::class);
    }

    /**
     * Specific dates or times blocked from meetings.
     */
    public function meetingBlockedTimes(): HasMany
    {
        return $this->hasMany(MeetingBlockedTime::class);
    }

    /**
     * Meeting bookings hosted by this user.
     */
    public function meetingBookings(): HasMany
    {
        return $this->hasMany(MeetingBooking::class);
    }

    /**
     * Support inquiries answered or resolved by this staff user.
     */
    public function resolvedInquiries(): HasMany
    {
        return $this->hasMany(SupportInquiry::class, 'replied_by_id');
    }
}
