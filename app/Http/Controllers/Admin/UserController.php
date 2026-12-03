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
        $query = User::with([
            'nfcCards:id,user_id,order_id,card_uid,status,account_type',
            'portfolio:id,user_id,custom_data,template_id',
        ])->latest();

        if ($request->filled('search')) {
            $search = '%' . trim($request->input('search')) . '%';
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', $search)
                  ->orWhere('email', 'like', $search)
                  ->orWhere('username', 'like', $search)
                  ->orWhere('profile_data->company', 'like', $search)
                  ->orWhere('profile_data->phone', 'like', $search)
                  ->orWhereHas('nfcCards', function ($cq) use ($search) {
                      $cq->where('card_uid', 'like', $search);
                  });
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

        if ($request->filled('is_active')) {
            $activeVal = $request->input('is_active');
            if ($activeVal === '1' || $activeVal === 'true') {
                $query->where('is_active', true);
            } elseif ($activeVal === '0' || $activeVal === 'false') {
                $query->where('is_active', false);
            }
        }

        if ($request->filled('online') && ($request->input('online') === '1' || $request->input('online') === 'true')) {
            $query->where('last_seen_at', '>=', now()->subMinutes(3));
        }

        if ($request->filled('system_role') && in_array($request->input('system_role'), ['user', 'admin', 'staff'])) {
            $query->where('system_role', $request->input('system_role'));
        }

        $users = $query->paginate(25)->withQueryString();

        $stats = [
            'total'      => User::count(),
            'business'   => User::where('account_type', 'business')->count(),
            'personal'   => User::where('account_type', 'personal')->count(),
            'nfc_active' => User::where('nfc_active', true)->count(),
            'online'     => User::where('last_seen_at', '>=', now()->subMinutes(3))->count(),
            'suspended'  => User::where('is_active', false)->count(),
        ];

        return Inertia::render('Admin/Users', [
            'users'   => $users,
            'stats'   => $stats,
            'filters' => $request->only(['search', 'account_type', 'nfc_active', 'is_active', 'system_role', 'online']),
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
     * Toggle a user's active/suspended status.
     */
    public function toggleStatus(Request $request, User $user)
    {
        if ($user->id === $request->user()->id) {
            return redirect()->back()->withErrors(['error' => 'You cannot suspend your own admin account.']);
        }

        if ($user->isAdmin() && ($user->is_active ?? true)) {
            return redirect()->back()->withErrors(['error' => 'Administrator accounts cannot be suspended directly. Please demote their system role first.']);
        }

        $user->is_active = !($user->is_active ?? true);
        $user->save();

        $statusStr = $user->is_active ? 'reactivated' : 'suspended';
        return redirect()->back()->with('message', "User @{$user->username} has been {$statusStr} successfully.");
    }

    /**
     * Store a newly created user.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name'         => 'required|string|max:255',
            'username'     => 'required|string|max:255|unique:users,username',
            'email'        => 'required|string|email|max:255|unique:users,email',
            'password'     => 'required|string|min:8',
            'account_type' => 'required|in:personal,business',
            'system_role'  => 'nullable|in:user,admin,staff',
            'nfc_active'   => 'boolean',
            'is_active'    => 'boolean',
        ]);

        $user = User::create([
            'name'         => $validated['name'],
            'username'     => $validated['username'],
            'email'        => $validated['email'],
            'password'     => Hash::make($validated['password']),
            'account_type' => $validated['account_type'],
            'system_role'  => $validated['system_role'] ?? 'user',
            'nfc_active'   => $validated['nfc_active'] ?? false,
            'is_active'    => $validated['is_active'] ?? true,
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
            'name'         => 'required|string|max:255',
            'username'     => ['required', 'string', 'max:255', Rule::unique('users')->ignore($user->id)],
            'email'        => ['required', 'string', 'email', 'max:255', Rule::unique('users')->ignore($user->id)],
            'password'     => 'nullable|string|min:8',
            'account_type' => 'required|in:personal,business',
            'system_role'  => 'nullable|in:user,admin,staff',
            'nfc_active'   => 'boolean',
            'is_active'    => 'boolean',
        ]);

        if ($user->id === $request->user()->id) {
            if (isset($validated['is_active']) && !$validated['is_active']) {
                return redirect()->back()->withErrors(['error' => 'You cannot suspend your own admin account.']);
            }
            if (isset($validated['system_role']) && $validated['system_role'] !== 'admin') {
                return redirect()->back()->withErrors(['error' => 'You cannot revoke your own admin privileges.']);
            }
        }

        $user->name         = $validated['name'];
        $user->username     = $validated['username'];
        $user->email        = $validated['email'];
        $user->account_type = $validated['account_type'];
        $user->nfc_active   = $validated['nfc_active'] ?? false;

        if (isset($validated['system_role'])) {
            $user->system_role = $validated['system_role'];
        }

        if (isset($validated['is_active'])) {
            $user->is_active = (bool) $validated['is_active'];
        }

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

        // Prevent deletion if the user has historical transactions to preserve audit trail
        $hasCardOrders = \App\Models\CardOrder::where('user_id', $user->id)->exists();
        $hasStoreOrders = \App\Models\Order::where('buyer_user_id', $user->id)
            ->orWhere('seller_user_id', $user->id)
            ->exists();

        if ($hasCardOrders || $hasStoreOrders) {
            return redirect()->back()->withErrors([
                'error' => "Cannot delete @{$user->username} because they have historical sales/order transactions. Please suspend their account instead to maintain financial audit integrity."
            ]);
        }

        $user->delete();

        return redirect()->back()->with('message', 'User deleted successfully.');
    }
}
