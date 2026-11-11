<?php

namespace Tests;

use Illuminate\Foundation\Testing\TestCase as BaseTestCase;
use RuntimeException;

abstract class TestCase extends BaseTestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        // ── Data Integrity Safety Guard ──────────────────────────────────────────
        // Ensure tests NEVER run against the primary development MySQL database!
        $defaultConn = config('database.default');
        $dbName = config("database.connections.{$defaultConn}.database");

        if ($defaultConn === 'mysql' && strtolower($dbName) === 'arhilikha') {
            throw new RuntimeException(
                "DANGER: Test suite attempted to run against development database [{$dbName}]! " .
                "Tests must only run on an in-memory SQLite sandbox or an isolated test database. " .
                "Run 'php artisan config:clear' to restore testing configuration."
            );
        }

        $this->withoutMiddleware(\Illuminate\Foundation\Http\Middleware\ValidateCsrfToken::class);
    }
}

