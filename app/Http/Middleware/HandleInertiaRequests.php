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
            // BUG-08 / Feature 11: Cache unread count to avoid a DB hit on every Inertia request
            $unreadMessagesCount = \Illuminate\Support\Facades\Cache::remember(
                "unread_messages_{$user->id}",
                60, // 60-second TTL
                fn () => \App\Models\Message::where('receiver_id', $user->id)
                    ->where('is_read', false)
                    ->count()
            );
        }

        return [
            ...parent::share($request),
            'auth' => [
                'user' => $user,
            ],
            'unread_messages_count' => $unreadMessagesCount,
        ];
    }
}
