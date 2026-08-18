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
        $validated = $request->validate([
            'job_title' => 'nullable|string|max:100',
            'department' => 'nullable|string|max:100',
            'tagline' => 'nullable|string|max:100',
            'bio' => 'nullable|string|max:500',
            'location' => 'nullable|string|max:100',
            'phone' => 'nullable|string|max:30',
            'email' => 'nullable|email|max:255',
            'website' => 'nullable|url|max:255',
            'calendly_url' => 'nullable|url|max:255',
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
            'tagline' => $validated['tagline'] ?? null,
            'bio' => $validated['bio'] ?? null,
            'location' => $validated['location'] ?? null,
            'phone' => $validated['phone'] ?? null,
            'email' => $validated['email'] ?? null,
            'website' => $validated['website'] ?? null,
            'calendly_url' => $validated['calendly_url'] ?? null,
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
