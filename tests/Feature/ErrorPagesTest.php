<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ErrorPagesTest extends TestCase
{
    use RefreshDatabase;

    public function test_terminal_or_curl_request_returns_structured_json_for_404(): void
    {
        $response = $this->withHeaders([
            'User-Agent' => 'curl/8.4.0',
            'Accept'     => '*/*',
        ])->get('/non-existent-endpoint-xyz');

        $response->assertStatus(404);
        $response->assertHeader('Content-Type', 'application/json; charset=utf-8');
        $response->assertJson([
            'success' => false,
            'status'  => 404,
            'error'   => 'Not Found',
        ]);
        $response->assertJsonStructure([
            'success',
            'status',
            'error',
            'message',
            'path',
            'timestamp',
        ]);
    }

    public function test_api_route_404_returns_structured_json(): void
    {
        $response = $this->getJson('/api/non-existent-api-path');

        $response->assertStatus(404);
        $response->assertJson([
            'success' => false,
            'status'  => 404,
            'error'   => 'Not Found',
        ]);
    }

    public function test_browser_request_renders_inertia_error_page_for_404(): void
    {
        $response = $this->get('/non-existent-page-url');

        $response->assertStatus(404);
        $this->assertStringContainsString('&quot;component&quot;:&quot;Error&quot;', $response->getContent());
        $this->assertStringContainsString('&quot;status&quot;:404', $response->getContent());
    }

    public function test_unauthorized_user_accessing_admin_renders_403_error(): void
    {
        $user = User::factory()->create([
            'system_role' => 'user',
        ]);

        $response = $this->actingAs($user)->get('/admin/users');

        $response->assertStatus(403);
        $this->assertStringContainsString('&quot;component&quot;:&quot;Error&quot;', $response->getContent());
        $this->assertStringContainsString('&quot;status&quot;:403', $response->getContent());
    }

    public function test_blade_fallback_error_templates_render_successfully(): void
    {
        $view404 = view('errors.404')->render();
        $this->assertStringContainsString('404', $view404);
        $this->assertStringContainsString('Lost in the Digital Vault', $view404);

        $view403 = view('errors.403')->render();
        $this->assertStringContainsString('403', $view403);
        $this->assertStringContainsString('Permission Denied', $view403);

        $view419 = view('errors.419')->render();
        $this->assertStringContainsString('419', $view419);
        $this->assertStringContainsString('Page Security Token Expired', $view419);

        $view429 = view('errors.429')->render();
        $this->assertStringContainsString('429', $view429);
        $this->assertStringContainsString('Request Frequency Throttled', $view429);

        $view500 = view('errors.500')->render();
        $this->assertStringContainsString('500', $view500);
        $this->assertStringContainsString('Unexpected System Interruption', $view500);

        $view503 = view('errors.503')->render();
        $this->assertStringContainsString('503', $view503);
        $this->assertStringContainsString('Platform Maintenance in Progress', $view503);
    }
}
