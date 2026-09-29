<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;

class UserController extends Controller
{
    /**
     * Display the admin user management dashboard.
     */
    public function index(Request $request): Response
    {
        $query = User::latest();

        if ($request->filled('search')) {
            $search = '%' . trim($request->input('search')) . '%';
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', $search)
                  ->orWhere('email', 'like', $search)
                  ->orWhere('username', 'like', $search);
            });
        }

        if ($request->filled('account_type') && in_array($request->input('account_type'), ['personal', 'business'])) {
            $query->where('account_type', $request->input('account_type'));
        }

        if ($request->filled('nfc_active')) {
            $nfcVal = $request->input('nfc_active');
            if ($nfcVal === '1' || $nfcVal === 'true') {
                $query->where('nfc_active', true);
            } elseif ($nfcVal === '0' || $nfcVal === 'false') {
                $query->where('nfc_active', false);
            }
        }

        $users = $query->paginate(25)->withQueryString();

        $stats = [
            'total'      => User::count(),
            'business'   => User::where('account_type', 'business')->count(),
            'personal'   => User::where('account_type', 'personal')->count(),
            'nfc_active' => User::where('nfc_active', true)->count(),
            'online'     => User::where('last_seen_at', '>=', now()->subMinutes(3))->count(),
        ];

        return Inertia::render('Admin/Users', [
            'users'   => $users,
            'stats'   => $stats,
            'filters' => $request->only(['search', 'account_type', 'nfc_active']),
        ]);
    }

    /**
     * Update the user's account type.
     */
    public function updateAccountType(Request $request, User $user)
    {
        if ($user->id === $request->user()->id) {
            return redirect()->back()->withErrors(['error' => 'You cannot modify your own admin account type.']);
        }

        $validated = $request->validate([
            'account_type' => 'required|in:personal,business',
        ]);

        $user->account_type = $validated['account_type'];
        $user->save();

        return redirect()->back()->with('message', 'User account type updated successfully.');
    }

    /**
     * Store a newly created user.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'username' => 'required|string|max:255|unique:users,username',
            'email' => 'required|string|email|max:255|unique:users,email',
            'password' => 'required|string|min:8',
            'account_type' => 'required|in:personal,business',
            'nfc_active' => 'boolean',
        ]);

        $user = User::create([
            'name'         => $validated['name'],
            'username'     => $validated['username'],
            'email'        => $validated['email'],
            'password'     => Hash::make($validated['password']),
            'account_type' => $validated['account_type'],
            'nfc_active'   => $validated['nfc_active'] ?? false,
        ]);

        $user->forceFill(['email_verified_at' => now()])->save();

        return redirect()->back()->with('message', 'User created successfully.');
    }

    /**
     * Update the specified user.
     */
    public function update(Request $request, User $user)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'username' => ['required', 'string', 'max:255', Rule::unique('users')->ignore($user->id)],
            'email' => ['required', 'string', 'email', 'max:255', Rule::unique('users')->ignore($user->id)],
            'password' => 'nullable|string|min:8',
            'account_type' => 'required|in:personal,business',
            'nfc_active' => 'boolean',
        ]);

        $user->name = $validated['name'];
        $user->username = $validated['username'];
        $user->email = $validated['email'];
        $user->account_type = $validated['account_type'];
        $user->nfc_active = $validated['nfc_active'] ?? false;

        if (!empty($validated['password'])) {
            $user->password = Hash::make($validated['password']);
        }

        $user->save();

        return redirect()->back()->with('message', 'User updated successfully.');
    }

    /**
     * Remove the specified user from storage.
     */
    public function destroy(Request $request, User $user)
    {
        if ($user->id === $request->user()->id) {
            return redirect()->back()->withErrors(['error' => 'You cannot delete your own admin account.']);
        }

        $user->delete();

        return redirect()->back()->with('message', 'User deleted successfully.');
    }
}
