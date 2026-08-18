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
        'parent_id',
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
        ];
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
        if ($this->isStaff()) {
            return true;
        }

        // If this is a sub-account, check the parent's access status
        if ($this->isSubAccount()) {
            $parent = $this->parentAccount()->first();
            return $parent ? $parent->hasSystemAccess() : false;
        }

        // Check if user has an active NFC Card
        if ($this->nfcCards()->where('status', 'active')->exists()) {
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
}
