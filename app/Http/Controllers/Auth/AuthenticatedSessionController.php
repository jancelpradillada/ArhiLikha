<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Inertia\Response;

class AuthenticatedSessionController extends Controller
{
    /**
     * Display the login view.
     */
    public function create(Request $request): Response
    {
        if ($activateToken = $request->query('activate')) {
            session(['pending_activation_code' => $activateToken]);
        }

        return Inertia::render('Auth/Login', [
            'canResetPassword' => Route::has('password.request'),
            'status' => session('status'),
            'activate' => $activateToken,
        ]);
    }

    /**
     * Handle an incoming authentication request.
     */
    public function store(LoginRequest $request): RedirectResponse
    {
        $request->authenticate();

        $request->session()->regenerate();

        $pendingCode = session('pending_activation_code') ?? $request->query('activate') ?? $request->input('activate');
        if ($pendingCode) {
            return redirect()->route('card.activate.show', ['token' => $pendingCode]);
        }

        $user = Auth::user();

        // Auto-connect if logging in via a card scan connection invite
        $connectId = $request->query('connect') ?? $request->input('connect') ?? session('pending_connection_user_id');
        if ($connectId && $user) {
            $targetUser = \App\Models\User::find((int) $connectId);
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

        return redirect()->intended(route('dashboard', absolute: false));
    }

    /**
     * Destroy an authenticated session.
     */
    public function destroy(Request $request): RedirectResponse
    {
        Auth::guard('web')->logout();

        $request->session()->invalidate();

        $request->session()->regenerateToken();

        return redirect('/');
    }
}
