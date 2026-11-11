<?php

namespace App\Http\Middleware;

use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that is loaded on the first page visit.
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determine the current asset version.
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $user = $request->user();

        $unreadMessagesCount = 0;
        if ($user) {
            // Cache unread count to avoid a DB hit on every Inertia request
            $unreadMessagesCount = \Illuminate\Support\Facades\Cache::remember(
                "unread_messages_{$user->id}",
                60, // 60-second TTL
                function () use ($user) {
                    if ($user->isStaff()) {
                        $staffIds = \App\Models\User::whereIn('system_role', ['admin', 'staff'])->pluck('id');
                        $customerUnread = \App\Models\Message::whereIn('receiver_id', $staffIds)
                            ->where('is_read', false)
                            ->count();
                        $guestUnread = \App\Models\SupportInquiry::where('status', 'open')->count();
                        return $customerUnread + $guestUnread;
                    }
                    return \App\Models\Message::where('receiver_id', $user->id)
                        ->where('is_read', false)
                        ->count();
                }
            );
        }

        return [
            ...parent::share($request),
            'auth' => [
                'user' => $user,
            ],
            'unread_messages_count' => $unreadMessagesCount,
            'flash' => [
                'success'             => fn () => $request->session()->get('success'),
                'error'               => fn () => $request->session()->get('error'),
                'message'             => fn () => $request->session()->get('message'),
                'status'              => fn () => $request->session()->get('status'),
                'onboarding_complete' => fn () => $request->session()->get('onboarding_complete'),
                'activation_success'  => fn () => $request->session()->get('activation_success'),
            ],
            'platform_settings' => [
                'platform_name'    => fn () => \App\Models\Setting::get('platform_name', 'ArhiLikha'),
                'platform_tagline' => fn () => \App\Models\Setting::get('platform_tagline', 'Smart NFC Digital Identity & Portfolios'),
                'currency_symbol'  => fn () => \App\Models\Setting::get('currency_symbol', '₱'),
                'support_email'    => fn () => \App\Models\Setting::get('support_email', 'support@arhilikhaph.com'),
                'store_enabled'    => fn () => \App\Models\Setting::get('store_enabled', 'true') === 'true',
            ],
        ];
    }
}
