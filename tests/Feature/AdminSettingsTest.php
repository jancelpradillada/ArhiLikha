<?php

namespace Tests\Feature;

use App\Models\Setting;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AdminSettingsTest extends TestCase
{
    use RefreshDatabase;

    public function test_guest_and_regular_user_cannot_access_admin_settings()
    {
        $response = $this->get('/admin/settings');
        $response->assertRedirect('/login');

        $user = User::factory()->create([
            'system_role' => 'user',
        ]);

        $response = $this->actingAs($user)->get('/admin/settings');
        $response->assertForbidden();
    }

    public function test_admin_can_view_settings_page()
    {
        $admin = User::factory()->create([
            'system_role' => 'admin',
        ]);

        $response = $this->actingAs($admin)->get('/admin/settings');
        $response->assertOk();
        $response->assertInertia(fn ($page) => $page->component('Admin/Settings'));
    }

    public function test_admin_can_update_platform_settings()
    {
        $admin = User::factory()->create([
            'system_role' => 'admin',
        ]);

        $response = $this->actingAs($admin)->patch('/admin/settings', [
            'platform_name' => 'ArhiLikha Enterprise',
            'support_email' => 'contact@arhilikhaph.com',
            'shipping_fee_metro_manila' => 120,
            'max_products_personal' => 15,
            'allow_registration' => true,
            'maintenance_mode' => false,
        ]);

        $response->assertRedirect();
        $response->assertSessionHas('success');

        $this->assertEquals('ArhiLikha Enterprise', Setting::get('platform_name'));
        $this->assertEquals('contact@arhilikhaph.com', Setting::get('support_email'));
        $this->assertEquals('120', Setting::get('shipping_fee_metro_manila'));
        $this->assertEquals('15', Setting::get('max_products_personal'));
        $this->assertEquals('true', Setting::get('allow_registration'));
    }

    public function test_maintenance_mode_blocks_normal_users_but_allows_admin()
    {
        Setting::set('maintenance_mode', 'true');
        Setting::set('maintenance_message', 'Custom maintenance active');

        $user = User::factory()->create(['system_role' => 'user']);
        $admin = User::factory()->create(['system_role' => 'admin']);

        // Regular user receives the Maintenance Inertia component
        $response = $this->actingAs($user)->get('/dashboard');
        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->component('Maintenance')
            ->where('message', 'Custom maintenance active')
        );

        // Admin can still access the admin dashboard during maintenance
        $response = $this->actingAs($admin)->get('/admin/dashboard');
        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->component('Admin/Dashboard')
        );
    }

    public function test_admin_can_toggle_store_enabled_setting()
    {
        $admin = User::factory()->create(['system_role' => 'admin']);

        // Disable store
        $response = $this->actingAs($admin)->patch('/admin/settings', [
            'store_enabled' => false,
        ]);
        $response->assertRedirect();
        $this->assertEquals('false', Setting::get('store_enabled'));

        // Enable store
        $response = $this->actingAs($admin)->patch('/admin/settings', [
            'store_enabled' => true,
        ]);
        $response->assertRedirect();
        $this->assertEquals('true', Setting::get('store_enabled'));
    }

    public function test_store_routes_blocked_for_normal_users_when_disabled()
    {
        Setting::set('store_enabled', 'false');

        $seller = User::factory()->create([
            'username' => 'testseller',
            'nfc_active' => true,
            'system_role' => 'user',
        ]);
        $user = User::factory()->create(['system_role' => 'user']);

        // Regular user accessing dashboard store is redirected to /dashboard
        $response = $this->actingAs($user)->get('/dashboard/store');
        $response->assertRedirect('/dashboard');
        $response->assertSessionHas('error');

        // Public visitor accessing /p/{username}/store is redirected to profile
        $response = $this->get('/p/testseller/store');
        $response->assertRedirect('/p/testseller');
        $response->assertSessionHas('info');

        // JSON/API request to store order endpoint receives 403 Forbidden
        $response = $this->postJson('/p/testseller/store/order', []);
        $response->assertForbidden();
    }

    public function test_store_routes_redirect_when_store_is_disabled_even_for_admin()
    {
        Setting::set('store_enabled', 'false');

        $admin = User::factory()->create([
            'system_role' => 'admin',
            'nfc_active' => true,
        ]);

        $response = $this->actingAs($admin)->get('/dashboard/store');
        $response->assertRedirect(route('dashboard'));
        $response->assertSessionHas('error');

        $adminStoreResponse = $this->actingAs($admin)->get('/admin/stores');
        $adminStoreResponse->assertRedirect(route('admin.dashboard'));
        $adminStoreResponse->assertSessionHas('error');
    }
}

