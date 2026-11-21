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
            'name' => 'nullable|string|max:255',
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
            'privacy' => 'nullable|array',
        ]);

        $user = $request->user();
        
        // Merge with existing profile data (to preserve avatar, cover_photo, and unsubmitted fields)
        $currentData = $user->profile_data ?? [];
        $newData = $currentData;

        // List of manageable profile fields - only update if present in request
        $fields = [
            'job_title',
            'department',
            'industry',
            'tagline',
            'bio',
            'location',
            'phone',
            'email',
            'website',
            'calendly_url',
            'business_hours',
            'address',
        ];

        foreach ($fields as $field) {
            if ($request->has($field)) {
                $newData[$field] = $validated[$field] ?? null;
            }
        }

        if ($request->has('google_meet_link')) {
            $newData['google_meet_link'] = $validated['google_meet_link'] ?? null;
        }

        if ($request->has('socials')) {
            $newData['socials'] = $validated['socials'] ?? [];
        }

        if ($request->has('privacy')) {
            $existingPrivacy = $currentData['privacy'] ?? [];
            $newData['privacy'] = array_merge($existingPrivacy, $validated['privacy'] ?? []);
        }

        if ($request->has('name') && filled($request->input('name'))) {
            $user->name = trim((string) $request->input('name'));
        }

        $user->profile_data = $newData;
        $user->save();
        $user->clearUserCache();

        // Notify connected users
        $connectedUsers = \App\Models\User::whereIn('id', $user->connectedBy()->pluck('user_id'))->get();
        if ($connectedUsers->count() > 0) {
            \Illuminate\Support\Facades\Notification::send($connectedUsers, new \App\Notifications\NetworkProfileUpdated($user));
        }

        return back()->with('status', 'profile-data-updated');
    }

    /**
     * Export user personal data archive (DPA 2012 / GDPR Article 20 Right to Data Portability).
     */
    public function exportData(Request $request)
    {
        $user = $request->user();
        $user->load(['portfolio', 'nfcCards']);

        $leads = \App\Models\Lead::where('business_user_id', $user->id)->get();

        $export = [
            'arhilikhaph_compliance' => 'Data Privacy Act of 2012 / GDPR Article 20',
            'exported_at' => now()->toIso8601String(),
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'username' => $user->username,
                'email' => $user->email,
                'account_type' => $user->account_type,
                'system_role' => $user->system_role,
                'created_at' => $user->created_at?->toIso8601String(),
                'profile_data' => $user->profile_data,
                'payment_details' => $user->payment_details,
            ],
            'nfc_cards' => $user->nfcCards?->makeHidden(['activation_token']),
            'portfolio' => $user->portfolio,
            'leads_received' => $leads,
        ];

        $filename = 'arhilikha-privacy-data-' . ($user->username ?: 'user-' . $user->id) . '.json';
        $json = json_encode($export, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);

        return response($json, 200, [
            'Content-Type' => 'application/json; charset=utf-8',
            'Content-Disposition' => 'attachment; filename="' . $filename . '"',
            'Content-Length' => strlen($json),
        ]);
    }
}
