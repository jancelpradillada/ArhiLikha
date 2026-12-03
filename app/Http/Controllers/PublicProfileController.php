<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PublicProfileController extends Controller
{
    /**
     * Display a user's public profile page.
     */
    public function show(string $username): mixed
    {
        $user = User::findCachedByUsername($username);
        if (!$user) {
            abort(404);
        }

        if (isset($user->is_active) && !$user->is_active) {
            if ($user->isSubAccount()) {
                $parent = $user->parentAccount()->first();
                if ($parent) {
                    return redirect()->route('public.profile', ['username' => $parent->username]);
                }
            }
            abort(404, 'This profile is currently inactive.');
        }

        /** @var \App\Models\User|null $authUser */
        $authUser    = auth()->user();
        $isConnected = $authUser ? $authUser->hasConnected($user->id) : false;
        $followsYou  = ($authUser && $authUser->id !== $user->id) ? $user->hasConnected($authUser->id) : false;

        // Log the view if it's not the owner viewing their own profile
        $hitId = null;
        if (!$authUser || $authUser->id !== $user->id) {
            $ip = request()->ip();

            // Check if Cloudflare or reverse proxy provides city/country headers as an initial fallback
            $cfCity = request()->header('CF-IPCity');
            $cfCountry = request()->header('CF-IPCountry');
            $initialLocation = ($cfCity && $cfCountry) ? "{$cfCity}, {$cfCountry}" : ($cfCountry ?: null);

            // Record profile hit immediately
            $hit = $user->profileHits()->create([
                'visitor_ip'  => hash('sha256', $ip),
                'location'    => $initialLocation,
                'action_type' => 'view',
            ]);
            $hitId = $hit->id;
            session(['last_profile_hit_id_' . $user->id => $hit->id]);
        }

        // Load products & team details for the Store / Profile tab
        $teamMembers = [];
        $parentAccount = null;

        if ($user->isSubAccount()) {
            $parent = $user->parentAccount()->with(['products', 'subAccounts'])->first();
            if ($parent && $parent->isBusiness()) {
                $user->setRelation('products', $parent->products);
                $parentHasStore = $parent->products->count() > 0;
                $parentAccount = [
                    'name' => $parent->name,
                    'username' => $parent->username,
                    'avatar' => $parent->profile_data['avatar'] ?? null,
                    'cover_photo' => $parent->profile_data['cover_photo'] ?? null,
                    'has_store' => $parentHasStore,
                ];
            } else {
                $user->setRelation('products', collect([]));
            }
        } elseif ($user->isBusiness()) {
            $user->load('products');
        } else {
            $user->setRelation('products', collect([]));
        }

        if ($user->isParent()) {
            $teamMembers = $user->subAccounts()->where('is_active', true)->get()->map(function ($sub) {
                return [
                    'name' => $sub->name,
                    'username' => $sub->username,
                    'avatar' => $sub->profile_data['avatar'] ?? null,
                ];
            });
        }

        return Inertia::render('Profile/Show', [
            'profile' => [
                'id'              => $user->id,
                'name'            => $user->name,
                'username'        => $user->username,
                'email'           => $user->email,
                'account_type'    => $user->account_type,
                'profile_data'    => $user->profile_data ?? [],
                'payment_details' => $user->payment_details ?? [],
                'has_system_access' => $user->hasSystemAccess(),
                'is_connected'    => $isConnected,
                'follows_you'     => $followsYou,
                'is_mutual'       => $isConnected && $followsYou,
                'followers_count' => $user->connectedBy()->count(),
                'products'        => $user->products,
                'team_members'    => $teamMembers,
                'parent_account'  => $parentAccount,
                'nfc_active'      => $user->nfc_active,
                'can_share_location' => (!$authUser || $authUser->id !== $user->id),
            ],
        ]);
    }

    /**
     * Display a user's public portfolio.
     */
    public function portfolio(string $username): mixed
    {
        $user = User::findCachedByUsername($username);
        if (!$user) {
            abort(404);
        }

        if (isset($user->is_active) && !$user->is_active) {
            if ($user->isSubAccount()) {
                $parent = $user->parentAccount()->first();
                if ($parent) {
                    return redirect()->route('public.portfolio', ['username' => $parent->username]);
                }
            }
            abort(404, 'This portfolio is currently inactive.');
        }

        /** @var \App\Models\User|null $authUser */
        $authUser = auth()->user();

        // Log the portfolio view if it's not the owner viewing their own portfolio
        if (!$authUser || $authUser->id !== $user->id) {
            $ip = request()->ip();
            $user->profileHits()->create([
                'visitor_ip'  => hash('sha256', $ip),
                'location'    => null,
                'action_type' => 'view',
            ]);
        }

        // Portfolio requires an active card or active system access
        if (!$user->nfc_active && !$user->hasSystemAccess()) {
            return Inertia::render('Portfolio/Show', [
                'profile' => [
                    'id'                => $user->id,
                    'name'              => $user->name,
                    'username'          => $user->username,
                    'avatar'            => $user->profile_data['avatar'] ?? null,
                    'tagline'           => $user->profile_data['tagline'] ?? null,
                    'account_type'      => $user->account_type,
                    'has_system_access' => false,
                ],
                'portfolio' => null,
            ]);
        }

        $representative = [
            'id'         => $user->id,
            'name'       => $user->name,
            'username'   => $user->username,
            'avatar'     => $user->profile_data['avatar'] ?? null,
            'job_title'  => $user->profile_data['job_title'] ?? null,
            'department' => $user->profile_data['department'] ?? null,
            'tagline'    => $user->profile_data['tagline'] ?? null,
            'bio'        => $user->profile_data['bio'] ?? null,
            'email'      => !empty($user->profile_data['email']) ? $user->profile_data['email'] : $user->email,
            'phone'      => $user->profile_data['phone'] ?? null,
            'calendly_url' => !empty($user->profile_data['calendly_url'])
                ? $user->profile_data['calendly_url']
                : (!empty($user->profile_data['google_meet_link']) ? url("/meet/{$user->username}") : null),
            'google_meet_link' => $user->profile_data['google_meet_link'] ?? null,
            'socials'      => $user->profile_data['socials'] ?? [],
        ];

        $business       = null;
        $teamMembers    = [];
        $portfolio      = null;
        $parentPortfolio= null;

        if ($user->isSubAccount()) {
            $parent = $user->parentAccount()->first();
            if ($parent) {
                $business = [
                    'id'             => $parent->id,
                    'name'           => $parent->name,
                    'username'       => $parent->username,
                    'avatar'         => $parent->profile_data['avatar'] ?? null,
                    'cover_photo'    => $parent->profile_data['cover_photo'] ?? null,
                    'industry'       => $parent->profile_data['industry'] ?? null,
                    'tagline'        => $parent->profile_data['tagline'] ?? null,
                    'bio'            => $parent->profile_data['bio'] ?? null,
                    'address'        => $parent->profile_data['address'] ?? null,
                    'business_hours' => $parent->profile_data['business_hours'] ?? null,
                    'email'          => $parent->profile_data['email'] ?? $parent->email,
                    'phone'          => $parent->profile_data['phone'] ?? null,
                    'website'        => $parent->profile_data['website'] ?? null,
                    'calendly_url'   => !empty($parent->profile_data['calendly_url'])
                        ? $parent->profile_data['calendly_url']
                        : (!empty($parent->profile_data['google_meet_link']) ? url("/meet/{$parent->username}") : null),
                    'google_meet_link' => $parent->profile_data['google_meet_link'] ?? null,
                ];

                $teamMembers = $parent->subAccounts()->where('id', '!=', $user->id)->where('is_active', true)->get()->map(function ($sub) {
                    return [
                        'id'         => $sub->id,
                        'name'       => $sub->name,
                        'username'   => $sub->username,
                        'job_title'  => $sub->profile_data['job_title'] ?? null,
                        'avatar'     => $sub->profile_data['avatar'] ?? null,
                    ];
                });

                $parentPortfolio = $parent->portfolio()->with('template')->first();
            }
            $portfolio = $user->portfolio()->with('template')->first();
        } elseif ($user->isParent()) {
            $business = [
                'id'             => $user->id,
                'name'           => $user->name,
                'username'       => $user->username,
                'avatar'         => $user->profile_data['avatar'] ?? null,
                'cover_photo'    => $user->profile_data['cover_photo'] ?? null,
                'industry'       => $user->profile_data['industry'] ?? null,
                'tagline'        => $user->profile_data['tagline'] ?? null,
                'bio'            => $user->profile_data['bio'] ?? null,
                'address'        => $user->profile_data['address'] ?? null,
                'business_hours' => $user->profile_data['business_hours'] ?? null,
                'email'          => $user->profile_data['email'] ?? $user->email,
                'phone'          => $user->profile_data['phone'] ?? null,
                'website'        => $user->profile_data['website'] ?? null,
                'calendly_url'   => !empty($user->profile_data['calendly_url'])
                    ? $user->profile_data['calendly_url']
                    : (!empty($user->profile_data['google_meet_link']) ? url("/meet/{$user->username}") : null),
                'google_meet_link' => $user->profile_data['google_meet_link'] ?? null,
            ];

            if (empty($representative['job_title'])) {
                $representative['job_title'] = 'Business Owner / Founder';
            }

            $teamMembers = $user->subAccounts()->where('is_active', true)->get()->map(function ($sub) {
                return [
                    'id'         => $sub->id,
                    'name'       => $sub->name,
                    'username'   => $sub->username,
                    'job_title'  => $sub->profile_data['job_title'] ?? null,
                    'avatar'     => $sub->profile_data['avatar'] ?? null,
                ];
            });

            $portfolio = $user->portfolio()->with('template')->first();
        } else {
            $portfolio = $user->portfolio()->with('template')->first();
        }

        if ($portfolio && !empty($portfolio->custom_data['is_hidden_by_admin']) && (!$authUser || !$authUser->isAdmin())) {
            abort(404, 'This portfolio is currently unavailable.');
        }

        $productsCount = 0;
        if ($user->isSubAccount() && isset($parent) && $parent && $parent->isBusiness()) {
            $productsCount = $parent->products()->count();
        } elseif ($user->isBusiness()) {
            $productsCount = $user->products()->count();
        }

        return Inertia::render('Portfolio/Show', [
            'profile' => [
                'id'                => $user->id,
                'name'              => $user->name,
                'username'          => $user->username,
                'email'             => $user->email,
                'avatar'            => $user->profile_data['avatar'] ?? null,
                'tagline'           => $user->profile_data['tagline'] ?? null,
                'has_system_access' => true,
                'nfc_active'        => $user->nfc_active,
                'has_store'         => $productsCount > 0,
                'products_count'    => $productsCount,
                'is_business'       => $user->isBusiness(),
                'is_main_business'  => $user->isParent(),
                'is_sub_account'    => $user->isSubAccount(),
            ],
            'representative'   => $representative,
            'business'         => $business,
            'team_members'     => $teamMembers,
            'portfolio'        => $portfolio,
            'parent_portfolio' => $parentPortfolio,
        ]);
    }

    /**
     * Record visitor geolocation shared from device GPS or client reverse-geocoding.
     */
    public function recordLocation(Request $request, string $username)
    {
        $user = User::where('username', $username)->firstOrFail();

        $location  = $request->input('location');
        $latitude  = $request->input('latitude');
        $longitude = $request->input('longitude');

        if (!$location && $latitude && $longitude) {
            $location = 'Lat: ' . round((float) $latitude, 2) . ', Lng: ' . round((float) $longitude, 2);
        }

        if (!$location) {
            return response()->json(['success' => false, 'message' => 'No location provided.'], 422);
        }

        $location = mb_substr(trim($location), 0, 100);

        // Find the matching hit for this session
        $hitId = session('last_profile_hit_id_' . $user->id);
        $hit   = $hitId ? $user->profileHits()->find($hitId) : null;

        if (!$hit) {
            $ipHash = hash('sha256', $request->ip());
            $hit    = $user->profileHits()
                ->where('visitor_ip', $ipHash)
                ->where('created_at', '>=', now()->subMinutes(30))
                ->latest()
                ->first();
        }

        if ($hit) {
            $hit->update(['location' => $location]);
        } else {
            $user->profileHits()->create([
                'visitor_ip'  => hash('sha256', $request->ip()),
                'location'    => $location,
                'action_type' => 'view',
            ]);
        }

        return response()->json(['success' => true, 'location' => $location]);
    }
}
