<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use App\Models\Setting;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\Response;

class CheckMaintenanceMode
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        // Check if maintenance mode is true
        $maintenanceMode = false;
        try {
            if (\Illuminate\Support\Facades\Schema::hasTable('settings')) {
                $maintenanceMode = Setting::get('maintenance_mode') === 'true';
            }
        } catch (\Exception $e) {
            // Ignore during setup/testing
        }

        if ($maintenanceMode) {
            // Allow admins to bypass maintenance mode
            if ($request->user() && $request->user()->system_role === 'admin') {
                return $next($request);
            }

            // Exclude the login/logout routes so admins can log in
            if ($request->is('login') || $request->is('logout') || $request->is('sanctum/csrf-cookie')) {
                return $next($request);
            }

            $message = Setting::get('maintenance_message');

            // Return the inertia maintenance view for everything else
            return Inertia::render('Maintenance', [
                'message' => $message,
            ])->toResponse($request);
        }

        return $next($request);
    }
}
