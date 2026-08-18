<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureUserHasRole
{
    /**
     * Handle an incoming request.
     *
     * Accepts one or more roles as comma-separated values via the route middleware alias.
     * Example usage in routes:
     *   Route::middleware('role:admin')
     *   Route::middleware('role:admin,staff')
     *
     * @param  Closure(Request): Response  $next
     * @param  string  ...$roles  One or more allowed roles
     */
    public function handle(Request $request, Closure $next, string ...$roles): Response
    {
        $user = $request->user();

        // Must be authenticated
        if (! $user) {
            return redirect()->route('login');
        }

        // Check if user's role matches any of the allowed roles
        if (! in_array($user->system_role, $roles)) {
            abort(403, 'You do not have permission to access this page.');
        }

        return $next($request);
    }
}
