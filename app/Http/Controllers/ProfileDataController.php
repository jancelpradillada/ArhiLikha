<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Http\RedirectResponse;

class ProfileDataController extends Controller
{
    /**
     * Update the user's public profile data (bio, tagline, socials, etc).
     */
    public function update(Request $request): RedirectResponse
    {
        // Normalize website and calendly URLs to ensure protocol prefix if missing
        if ($request->filled('website')) {
            $website = trim($request->input('website'));
            if (!preg_match('~^(?:f|ht)tps?://~i', $website)) {
                $request->merge(['website' => 'https://' . $website]);
            }
        }
        if ($request->filled('calendly_url')) {
            $calendly = trim($request->input('calendly_url'));
            if (!preg_match('~^(?:f|ht)tps?://~i', $calendly)) {
                $request->merge(['calendly_url' => 'https://' . $calendly]);
            }
        }
        if ($request->filled('google_meet_link')) {
            $meetLink = trim($request->input('google_meet_link'));
            if (!preg_match('~^(?:f|ht)tps?://~i', $meetLink)) {
                $request->merge(['google_meet_link' => 'https://' . $meetLink]);
            }
        }
        if ($request->has('socials') && is_array($request->input('socials'))) {
            $socials = array_map(function ($s) {
                if (is_array($s) && !empty($s['url'])) {
                    $url = trim($s['url']);
                    if (!preg_match('~^(?:f|ht)tps?://~i', $url)) {
                        $s['url'] = 'https://' . $url;
                    }
                }
                return $s;
            }, $request->input('socials'));
            $request->merge(['socials' => $socials]);
        }

        $validated = $request->validate([
            'job_title' => 'nullable|string|max:100',
            'department' => 'nullable|string|max:100',
            'industry' => 'nullable|string|max:100',
            'tagline' => 'nullable|string|max:100',
            'bio' => 'nullable|string|max:500',
            'location' => 'nullable|string|max:100',
            'phone' => 'nullable|string|max:30',
            'email' => 'nullable|email|max:255',
            'website' => 'nullable|url|max:255',
            'calendly_url' => 'nullable|url|max:255',
            'google_meet_link' => 'nullable|url|max:255',
            'business_hours' => 'nullable|string|max:255',
            'address' => 'nullable|string|max:255',
            'socials' => 'nullable|array',
            'socials.*.platform' => 'required|string',
            'socials.*.url' => 'required|url',
        ]);

        $user = $request->user();
        
        // Merge with existing profile data (to preserve avatar, cover_photo, etc.)
        $currentData = $user->profile_data ?? [];
        
        $newData = array_merge($currentData, [
            'job_title' => $validated['job_title'] ?? null,
            'department' => $validated['department'] ?? null,
            'industry' => $validated['industry'] ?? null,
            'tagline' => $validated['tagline'] ?? null,
            'bio' => $validated['bio'] ?? null,
            'location' => $validated['location'] ?? null,
            'phone' => $validated['phone'] ?? null,
            'email' => $validated['email'] ?? null,
            'website' => $validated['website'] ?? null,
            'calendly_url' => $validated['calendly_url'] ?? null,
            'google_meet_link' => $request->has('google_meet_link')
                ? ($validated['google_meet_link'] ?? null)
                : ($currentData['google_meet_link'] ?? null),
            'business_hours' => $validated['business_hours'] ?? null,
            'address' => $validated['address'] ?? null,
            'socials' => $validated['socials'] ?? [],
        ]);

        $user->profile_data = $newData;
        $user->save();

        // Notify connected users
        $connectedUsers = \App\Models\User::whereIn('id', $user->connectedBy()->pluck('user_id'))->get();
        if ($connectedUsers->count() > 0) {
            \Illuminate\Support\Facades\Notification::send($connectedUsers, new \App\Notifications\NetworkProfileUpdated($user));
        }

        return back()->with('status', 'profile-data-updated');
    }
}
