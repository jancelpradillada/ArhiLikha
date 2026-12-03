<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;
use Inertia\Inertia;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        commands: __DIR__.'/../routes/console.php',
        channels: __DIR__.'/../routes/channels.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->web(append: [
            \App\Http\Middleware\HandleInertiaRequests::class,
            \Illuminate\Http\Middleware\AddLinkHeadersForPreloadedAssets::class,
            \App\Http\Middleware\CheckMaintenanceMode::class,
            \App\Http\Middleware\EnsureUserIsActive::class,
        ]);

        $middleware->alias([
            'role' => \App\Http\Middleware\EnsureUserHasRole::class,
            'store.enabled' => \App\Http\Middleware\EnsureStoreIsEnabled::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->respond(function (Response $response, Throwable $e, Request $request) {
            $status = $response->getStatusCode();

            // Terminal / API / JSON request detection (curl, Postman, AJAX, or api/*)
            $isTerminalOrApi = $request->expectsJson() 
                || $request->is('api/*') 
                || str_contains($request->userAgent() ?? '', 'curl')
                || str_contains($request->userAgent() ?? '', 'Postman');

            if ($isTerminalOrApi) {
                $errorName = Response::$statusTexts[$status] ?? 'Unknown Error';
                $message = $e->getMessage() ?: $errorName;

                if ($status === 500 && !config('app.debug')) {
                    $message = 'An unexpected server error occurred. Our team has been notified.';
                }

                $data = [
                    'success'   => false,
                    'status'    => $status,
                    'error'     => $errorName,
                    'message'   => $message,
                    'path'      => $request->fullUrl(),
                    'timestamp' => now()->toIso8601String(),
                ];

                if ($status === 429 && method_exists($e, 'getHeaders')) {
                    $headers = $e->getHeaders();
                    if (!empty($headers['Retry-After'])) {
                        $data['retry_after_seconds'] = (int) $headers['Retry-After'];
                    }
                }

                if ($e instanceof \Illuminate\Validation\ValidationException) {
                    $data['errors'] = $e->errors();
                }

                return response()->json($data, $status, [
                    'Content-Type' => 'application/json; charset=utf-8',
                ]);
            }

            // Web / Inertia rendering for standard HTTP errors
            if (in_array($status, [401, 403, 404, 419, 429, 500, 503])) {
                // In local development, retain standard Ignition error screen for 500s
                if ($status === 500 && config('app.debug')) {
                    return $response;
                }

                // If request came from Inertia client or accepts HTML
                if ($request->header('X-Inertia') || $request->acceptsHtml()) {
                    return Inertia::render('Error', [
                        'status'  => $status,
                        'message' => $e->getMessage() ?: null,
                    ])->toResponse($request)->setStatusCode($status);
                }
            }

            return $response;
        });
    })->create();
