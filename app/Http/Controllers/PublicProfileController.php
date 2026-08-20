<?php

namespace App\Http\Controllers;

use App\Models\User;
use Inertia\Inertia;
use Inertia\Response;

class PublicProfileController extends Controller
{
    /**
     * Display a user's public profile page.
     */
    public function show(string $username): Response
    {
        $user = User::findCachedByUsername($username);
        if (!$user) {
            abort(404);
        }

        /** @var \App\Models\User|null $authUser */
        $authUser    = auth()->user();
        $isConnected = $authUser ? $authUser->hasConnected($user->id) : false;

        // Log the view if it's not the owner viewing their own profile
        if (!$authUser || $authUser->id !== $user->id) {
            $ip = request()->ip();

            // Record profile hit immediately without blocking geolocation lookup
            $user->profileHits()->create([
                'visitor_ip'  => hash('sha256', $ip),
                'location'    => null,
                'action_type' => 'view',
            ]);
        }

        // Load products & team details for the Store / Profile tab
        $teamMembers = [];
        $parentAccount = null;

        if ($user->isSubAccount()) {
            $parent = $user->parentAccount()->with(['products', 'subAccounts'])->first();
            if ($parent) {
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
                $user->load('products');
            }
        } else {
            $user->load('products');
        }

        if ($user->isParent()) {
            $teamMembers = $user->subAccounts()->get()->map(function ($sub) {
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
                'products'        => $user->products,
                'team_members'    => $teamMembers,
                'parent_account'  => $parentAccount,
                'nfc_active'      => $user->nfc_active,
            ],
        ]);
    }

    /**
     * Display a user's public portfolio.
     */
    public function portfolio(string $username): Response
    {
        $user = User::findCachedByUsername($username);
        if (!$user) {
            abort(404);
        }

        // Check if NFC card is active
        if (!$user->nfc_active) {
            abort(404, 'Portfolio not found or unavailable.');
        }

        // Portfolio requires system access
        if (!$user->hasSystemAccess()) {
            return Inertia::render('Portfolio/Show', [
                'profile' => [
                    'id'            => $user->id,
                    'name'          => $user->name,
                    'username'      => $user->username,
                    'avatar'        => $user->profile_data['avatar'] ?? null,
                    'tagline'       => $user->profile_data['tagline'] ?? null,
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
            'email'      => $user->profile_data['email'] ?? $user->email,
            'phone'      => $user->profile_data['phone'] ?? null,
            'socials'    => $user->profile_data['socials'] ?? [],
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
                    'tagline'        => $parent->profile_data['tagline'] ?? null,
                    'bio'            => $parent->profile_data['bio'] ?? null,
                    'address'        => $parent->profile_data['address'] ?? null,
                    'business_hours' => $parent->profile_data['business_hours'] ?? null,
                    'email'          => $parent->profile_data['email'] ?? $parent->email,
                    'phone'          => $parent->profile_data['phone'] ?? null,
                    'website'        => $parent->profile_data['website'] ?? null,
                    'calendly_url'   => $parent->profile_data['calendly_url'] ?? null,
                ];

                $teamMembers = $parent->subAccounts()->where('id', '!=', $user->id)->get()->map(function ($sub) {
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
                'tagline'        => $user->profile_data['tagline'] ?? null,
                'bio'            => $user->profile_data['bio'] ?? null,
                'address'        => $user->profile_data['address'] ?? null,
                'business_hours' => $user->profile_data['business_hours'] ?? null,
                'email'          => $user->profile_data['email'] ?? $user->email,
                'phone'          => $user->profile_data['phone'] ?? null,
                'website'        => $user->profile_data['website'] ?? null,
                'calendly_url'   => $user->profile_data['calendly_url'] ?? null,
            ];

            if (empty($representative['job_title'])) {
                $representative['job_title'] = 'Business Owner / Founder';
            }

            $teamMembers = $user->subAccounts()->get()->map(function ($sub) {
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

        return Inertia::render('Portfolio/Show', [
            'profile' => [
                'id'            => $user->id,
                'name'          => $user->name,
                'username'      => $user->username,
                'avatar'        => $user->profile_data['avatar'] ?? null,
                'tagline'       => $user->profile_data['tagline'] ?? null,
                'has_system_access' => true,
                'is_business'   => $user->isBusiness(),
                'is_sub_account'=> $user->isSubAccount(),
            ],
            'representative'   => $representative,
            'business'         => $business,
            'team_members'     => $teamMembers,
            'portfolio'        => $portfolio,
            'parent_portfolio' => $parentPortfolio,
        ]);
    }
}
