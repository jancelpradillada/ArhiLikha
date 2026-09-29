<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\Setting;
use App\Models\User;
use Illuminate\Auth\Events\Registered;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Illuminate\Validation\Rules;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class RegisteredUserController extends Controller
{
    /**
     * Display the registration view.
     */
    public function create(): Response|RedirectResponse
    {
        if (Setting::get('allow_registration', 'true') === 'false') {
            return redirect()->route('login')->with('info', 'Public registration is currently closed. Please contact an administrator for an invitation.');
        }

        return Inertia::render('Auth/Register');
    }

    /**
     * Handle an incoming registration request.
     *
     * @throws ValidationException
     */
    public function store(Request $request): RedirectResponse
    {
        if (Setting::get('allow_registration', 'true') === 'false') {
            throw ValidationException::withMessages([
                'email' => 'Public registration is currently closed.',
            ]);
        }

        $request->validate([
            'name'     => 'required|string|max:255',
            'email'    => 'required|string|lowercase|email|max:255|unique:' . User::class,
            'password' => ['required', 'confirmed', Rules\Password::defaults()],
        ]);

        // ── Auto-generate a unique URL-safe username from their full name ──
        $baseSlug = Str::slug($request->name) ?: 'user';
        $username = $baseSlug;
        $counter  = 1;

        while (User::where('username', $username)->exists()) {
            $username = $baseSlug . '-' . $counter;
            $counter++;
        }

        $defaultAccountType = Setting::get('default_account_type', 'personal');
        $accountType = in_array($defaultAccountType, ['personal', 'business']) ? $defaultAccountType : 'personal';

        $user = User::create([
            'name'         => $request->name,
            'email'        => $request->email,
            'password'     => Hash::make($request->password),
            'username'     => $username,
            'account_type' => $accountType,
        ]);



        event(new Registered($user));

        Auth::login($user);

        if ($pendingCode = session('pending_activation_code')) {
            return redirect()->route('card.activate.show', ['code' => $pendingCode]);
        }

        // Auto-connect if registering via a card scan connection invite
        $connectId = $request->query('connect') ?? $request->input('connect') ?? session('pending_connection_user_id');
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
            session()->forget('pending_connection_user_id');
        }

        $redirectUrl = $request->query('redirect') ?? $request->input('redirect');
        if ($redirectUrl && str_starts_with($redirectUrl, '/')) {
            return redirect($redirectUrl)->with('success', 'Profile saved to your network!');
        }

        // Send new users to the onboarding wizard instead of the blank dashboard
        return redirect(route('onboarding.index'));
    }
}
