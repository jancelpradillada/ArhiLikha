<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Auth\Events\Registered;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use Laravel\Socialite\Facades\Socialite;
use Symfony\Component\HttpFoundation\Response;

class GoogleAuthController extends Controller
{
    /**
     * Redirect the user to the Google authentication page.
     */
    public function redirect(Request $request): Response
    {
        // Preserve any incoming query parameters in the session
        if ($request->filled('redirect')) {
            session(['auth_redirect_url' => $request->query('redirect')]);
        }
        if ($request->filled('connect')) {
            session(['pending_connection_user_id' => $request->query('connect')]);
        }
        if ($request->filled('card_code')) {
            session(['pending_activation_code' => $request->query('card_code')]);
        }

        // Gracefully notify if Google credentials are not yet configured in .env
        if (empty(config('services.google.client_id')) || empty(config('services.google.client_secret'))) {
            return redirect()->back(fallback: route('login'))->withErrors([
                'login' => 'Google Sign-In is not configured yet. Please configure GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in your .env.',
            ]);
        }

        return Socialite::driver('google')->redirect();
    }

    /**
     * Handle the Google OAuth callback.
     */
    public function callback(Request $request): RedirectResponse
    {
        if ($request->has('error')) {
            return redirect()->route('login')->withErrors([
                'login' => 'Google authentication was cancelled or encountered an error (' . $request->query('error') . ').',
            ]);
        }

        try {
            $googleUser = Socialite::driver('google')->user();
        } catch (\Throwable $e) {
            Log::error('Google OAuth callback error: ' . $e->getMessage());
            return redirect()->route('login')->withErrors([
                'login' => 'Unable to authenticate with Google. Please try again or log in with your email/password.',
            ]);
        }

        $googleId     = $googleUser->getId();
        $email        = $googleUser->getEmail();
        $googleName   = $googleUser->getName() ?: ($googleUser->getNickname() ?: 'Google User');
        $googleAvatar = $googleUser->getAvatar();

        if (!$email) {
            return redirect()->route('login')->withErrors([
                'login' => 'No email was returned from your Google account. Please ensure your Google account has a verified primary email address.',
            ]);
        }

        // 1. Look up user by google_id
        $user = User::where('google_id', $googleId)->first();
        $isNewUser = false;

        if (!$user) {
            // 2. Look up user by email
            $user = User::where('email', $email)->first();

            if ($user) {
                // Existing user: link google_id and auto-verify email
                $user->google_id = $googleId;
                if (!$user->email_verified_at) {
                    $user->email_verified_at = now();
                }
                $profileData = $user->profile_data ?? [];
                if (empty($profileData['avatar']) && $googleAvatar) {
                    $profileData['avatar'] = $googleAvatar;
                    $user->profile_data = $profileData;
                }
                $user->save();
            } else {
                // 3. Brand new user: create personal account
                $baseSlug = Str::slug($googleName) ?: 'user';
                $username = $baseSlug;
                $counter  = 1;
                while (User::where('username', $username)->exists()) {
                    $username = $baseSlug . '-' . $counter;
                    $counter++;
                }

                $user = User::create([
                    'name'         => $googleName,
                    'username'     => $username,
                    'email'        => $email,
                    'google_id'    => $googleId,
                    'system_role'  => 'user',
                    'account_type' => 'personal',
                    'is_active'    => true,
                    'profile_data' => [
                        'avatar' => $googleAvatar,
                    ],
                ]);

                $user->forceFill(['email_verified_at' => now()])->save();

                event(new Registered($user));
                $isNewUser = true;
            }
        }

        // Safeguard: Check if account is inactive or disabled
        if (isset($user->is_active) && !$user->is_active) {
            return redirect()->route('login')->withErrors([
                'login' => 'Your account is currently inactive. Please contact your business administrator or support.',
            ]);
        }

        // Authenticate the user
        Auth::login($user, remember: true);
        $request->session()->regenerate();

        // 1. Check for pending card activation
        if ($pendingCode = session()->pull('pending_activation_code')) {
            return redirect()->route('card.activate.show', ['code' => $pendingCode]);
        }

        // 2. Check for connection invite
        $connectId = session()->pull('pending_connection_user_id') ?? $request->query('connect');
        if ($connectId) {
            $targetUser = User::find((int) $connectId);
            if ($targetUser && $targetUser->id !== $user->id) {
                $conn = \App\Models\Connection::firstOrCreate([
                    'user_id'           => $user->id,
                    'connected_user_id' => $targetUser->id,
                ]);
                if ($conn->wasRecentlyCreated) {
                    $targetUser->notify(new \App\Notifications\NewConnectionNotification($user));
                }
            }
        }

        // 3. Custom redirect URL
        $redirectUrl = session()->pull('auth_redirect_url') ?? $request->query('redirect');
        if ($redirectUrl && str_starts_with($redirectUrl, '/') && !str_starts_with($redirectUrl, '//')) {
            return redirect($redirectUrl)->with('success', 'Signed in successfully with Google!');
        }

        // 4. If new user, send to onboarding
        if ($isNewUser) {
            return redirect()->route('onboarding.index');
        }

        return redirect()->intended(route('dashboard', absolute: false));
    }
}
