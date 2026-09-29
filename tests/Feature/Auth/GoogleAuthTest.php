<?php

namespace Tests\Feature\Auth;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Socialite\Facades\Socialite;
use Laravel\Socialite\Two\GoogleProvider;
use Laravel\Socialite\Two\User as SocialiteUser;
use Mockery;
use Tests\TestCase;

class GoogleAuthTest extends TestCase
{
    use RefreshDatabase;

    protected function tearDown(): void
    {
        Mockery::close();
        parent::tearDown();
    }

    public function test_google_redirect_returns_error_if_unconfigured(): void
    {
        config([
            'services.google.client_id'     => null,
            'services.google.client_secret' => null,
        ]);

        $response = $this->get(route('auth.google.redirect'));

        $response->assertRedirect(route('login'));
        $response->assertSessionHasErrors('login');
    }

    public function test_google_redirect_redirects_to_google_when_configured(): void
    {
        config([
            'services.google.client_id'     => 'test-client-id',
            'services.google.client_secret' => 'test-client-secret',
        ]);

        $response = $this->get(route('auth.google.redirect'));

        $response->assertRedirect();
        $this->assertStringContainsString('accounts.google.com', $response->headers->get('Location'));
    }

    public function test_google_callback_with_error_redirects_to_login(): void
    {
        $response = $this->get(route('auth.google.callback', ['error' => 'access_denied']));

        $response->assertRedirect(route('login'));
        $response->assertSessionHasErrors('login');
        $this->assertGuest();
    }

    public function test_existing_user_with_google_id_logs_in_successfully(): void
    {
        $user = User::factory()->create([
            'google_id' => 'google-user-12345',
            'email'     => 'architect@acme.com',
            'is_active' => true,
        ]);

        $socialiteUser = Mockery::mock(SocialiteUser::class);
        $socialiteUser->shouldReceive('getId')->andReturn('google-user-12345');
        $socialiteUser->shouldReceive('getEmail')->andReturn('architect@acme.com');
        $socialiteUser->shouldReceive('getName')->andReturn('Lead Architect');
        $socialiteUser->shouldReceive('getNickname')->andReturn(null);
        $socialiteUser->shouldReceive('getAvatar')->andReturn('https://lh3.googleusercontent.com/avatar.jpg');

        $provider = Mockery::mock(GoogleProvider::class);
        $provider->shouldReceive('user')->andReturn($socialiteUser);

        Socialite::shouldReceive('driver')->with('google')->andReturn($provider);

        $response = $this->get(route('auth.google.callback'));

        $this->assertAuthenticatedAs($user);
        $response->assertRedirect(route('dashboard', absolute: false));
    }

    public function test_existing_user_without_google_id_links_account_and_logs_in(): void
    {
        $user = User::factory()->create([
            'email'             => 'designer@studio.com',
            'google_id'         => null,
            'email_verified_at' => null,
            'is_active'         => true,
        ]);

        $socialiteUser = Mockery::mock(SocialiteUser::class);
        $socialiteUser->shouldReceive('getId')->andReturn('google-user-99999');
        $socialiteUser->shouldReceive('getEmail')->andReturn('designer@studio.com');
        $socialiteUser->shouldReceive('getName')->andReturn('Studio Designer');
        $socialiteUser->shouldReceive('getNickname')->andReturn(null);
        $socialiteUser->shouldReceive('getAvatar')->andReturn('https://lh3.googleusercontent.com/avatar.jpg');

        $provider = Mockery::mock(GoogleProvider::class);
        $provider->shouldReceive('user')->andReturn($socialiteUser);

        Socialite::shouldReceive('driver')->with('google')->andReturn($provider);

        $response = $this->get(route('auth.google.callback'));

        $this->assertAuthenticatedAs($user);
        $this->assertEquals('google-user-99999', $user->fresh()->google_id);
        $this->assertNotNull($user->fresh()->email_verified_at);
        $response->assertRedirect(route('dashboard', absolute: false));
    }

    public function test_new_user_registers_and_redirects_to_onboarding(): void
    {
        $socialiteUser = Mockery::mock(SocialiteUser::class);
        $socialiteUser->shouldReceive('getId')->andReturn('google-user-new-001');
        $socialiteUser->shouldReceive('getEmail')->andReturn('newuser@brandnew.com');
        $socialiteUser->shouldReceive('getName')->andReturn('Brand New Architect');
        $socialiteUser->shouldReceive('getNickname')->andReturn(null);
        $socialiteUser->shouldReceive('getAvatar')->andReturn('https://lh3.googleusercontent.com/avatar.jpg');

        $provider = Mockery::mock(GoogleProvider::class);
        $provider->shouldReceive('user')->andReturn($socialiteUser);

        Socialite::shouldReceive('driver')->with('google')->andReturn($provider);

        $response = $this->get(route('auth.google.callback'));

        $this->assertAuthenticated();
        $user = User::where('google_id', 'google-user-new-001')->first();
        $this->assertNotNull($user);
        $this->assertEquals('newuser@brandnew.com', $user->email);
        $this->assertEquals('Brand New Architect', $user->name);
        $this->assertEquals('personal', $user->account_type);
        $this->assertNotNull($user->email_verified_at);
        $this->assertNull($user->password);

        $response->assertRedirect(route('onboarding.index', absolute: false));
    }

    public function test_inactive_user_cannot_login_via_google(): void
    {
        $user = User::factory()->create([
            'google_id' => 'google-user-suspended',
            'email'     => 'suspended@studio.com',
            'is_active' => false,
        ]);

        $socialiteUser = Mockery::mock(SocialiteUser::class);
        $socialiteUser->shouldReceive('getId')->andReturn('google-user-suspended');
        $socialiteUser->shouldReceive('getEmail')->andReturn('suspended@studio.com');
        $socialiteUser->shouldReceive('getName')->andReturn('Suspended Member');
        $socialiteUser->shouldReceive('getNickname')->andReturn(null);
        $socialiteUser->shouldReceive('getAvatar')->andReturn(null);

        $provider = Mockery::mock(GoogleProvider::class);
        $provider->shouldReceive('user')->andReturn($socialiteUser);

        Socialite::shouldReceive('driver')->with('google')->andReturn($provider);

        $response = $this->get(route('auth.google.callback'));

        $this->assertGuest();
        $response->assertRedirect(route('login'));
        $response->assertSessionHasErrors('login');
    }
}
