<?php

namespace Tests\Feature;

use App\Models\LandingFeature;
use App\Models\PricingPlan;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AdminManagementTest extends TestCase
{
    use RefreshDatabase;

    public function test_non_admin_cannot_access_admin_users_dashboard()
    {
        $user = User::factory()->create([
            'system_role'       => 'user',
            'email_verified_at' => now(),
        ]);

        $response = $this->actingAs($user)->get(route('admin.users.index'));

        $response->assertStatus(403);
    }

    public function test_admin_can_view_user_management_list()
    {
        $admin = User::factory()->create([
            'system_role'       => 'admin',
            'email_verified_at' => now(),
        ]);

        User::factory()->count(3)->create(['email_verified_at' => now()]);

        $response = $this->actingAs($admin)->get(route('admin.users.index'));

        $response->assertStatus(200);
        $response->assertInertia(fn ($page) => $page
            ->component('Admin/Users')
            ->has('users.data')
            ->has('stats')
        );
    }

    public function test_admin_can_search_users_by_query_without_error()
    {
        $admin = User::factory()->create([
            'system_role'       => 'admin',
            'email_verified_at' => now(),
        ]);

        $targetUser = User::factory()->create([
            'name'         => 'Jancel U. Pradillada',
            'username'     => 'jancel-u-pradillada',
            'email'        => 'jancel_pradillada@southville.edu.ph',
            'profile_data' => ['phone' => '+639650761012', 'company' => 'ArhiLikha'],
        ]);

        $response = $this->actingAs($admin)->get('/admin/users?search=' . urlencode('jancel-u-pradillada'));

        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->component('Admin/Users')
            ->has('users.data', 1)
            ->where('users.data.0.username', 'jancel-u-pradillada')
        );
    }

    public function test_admin_can_update_user_details_and_nfc_status()
    {
        $admin = User::factory()->create([
            'system_role'       => 'admin',
            'email_verified_at' => now(),
        ]);

        $targetUser = User::factory()->create([
            'name'         => 'Old Name',
            'username'     => 'oldusername',
            'email'        => 'old@example.com',
            'account_type' => 'personal',
            'nfc_active'   => false,
        ]);

        $response = $this->actingAs($admin)->patch(route('admin.users.update', $targetUser), [
            'name'         => 'Updated Name',
            'username'     => 'newusername',
            'email'        => 'new@example.com',
            'account_type' => 'business',
            'nfc_active'   => true,
        ]);

        $response->assertRedirect();
        $response->assertSessionHas('message');

        $this->assertDatabaseHas('users', [
            'id'           => $targetUser->id,
            'name'         => 'Updated Name',
            'username'     => 'newusername',
            'email'        => 'new@example.com',
            'account_type' => 'business',
            'nfc_active'   => true,
        ]);
    }

    public function test_admin_cannot_delete_their_own_account()
    {
        $admin = User::factory()->create([
            'system_role'       => 'admin',
            'email_verified_at' => now(),
        ]);

        $response = $this->actingAs($admin)->delete(route('admin.users.destroy', $admin));

        $response->assertRedirect();
        $response->assertSessionHasErrors(['error']);
        $this->assertDatabaseHas('users', ['id' => $admin->id]);
    }

    public function test_admin_can_manage_landing_features()
    {
        $admin = User::factory()->create([
            'system_role'       => 'admin',
            'email_verified_at' => now(),
        ]);

        $response = $this->actingAs($admin)->post(route('admin.landing.features.store'), [
            'icon'        => '⚡',
            'title'       => 'One-Tap NFC Exchange',
            'tagline'     => 'Instant Digital Business Card',
            'description' => 'Share your architectural signature profile instantly with a tap.',
            'gradient'    => 'from-amber-500 to-amber-700',
            'sort_order'  => 1,
            'is_active'   => true,
        ]);

        $response->assertRedirect();
        $response->assertSessionHasNoErrors();
        $this->assertDatabaseHas('landing_features', [
            'title' => 'One-Tap NFC Exchange',
        ]);

        $feature = LandingFeature::where('title', 'One-Tap NFC Exchange')->first();

        // Admin updates feature
        $updateResponse = $this->actingAs($admin)->patch(route('admin.landing.features.update', $feature), [
            'icon'        => '✨',
            'title'       => 'Seamless NFC Tap',
            'tagline'     => 'Updated Digital Exchange',
            'description' => 'Updated instant contact sharing.',
            'gradient'    => 'from-amber-400 to-amber-600',
            'sort_order'  => 2,
            'is_active'   => true,
        ]);

        $updateResponse->assertRedirect();
        $updateResponse->assertSessionHasNoErrors();
        $this->assertDatabaseHas('landing_features', [
            'id'    => $feature->id,
            'title' => 'Seamless NFC Tap',
        ]);
    }

    public function test_admin_can_manage_pricing_plans()
    {
        $admin = User::factory()->create([
            'system_role'       => 'admin',
            'email_verified_at' => now(),
        ]);

        $response = $this->actingAs($admin)->post(route('admin.landing.pricing.store'), [
            'tier'             => 'Enterprise',
            'price'            => '₱4,999',
            'period'           => '/yr',
            'tagline'          => 'Designed for architectural firms.',
            'gradient'         => 'from-[#D4AF5A] to-[#8C6D23]',
            'border_class'     => 'border-[#D4AF5A]/40',
            'card_features'    => ['Multi-seat management', 'Custom NFC branding', 'Priority support'],
            'compare_features' => [
                ['name' => 'Custom Branding', 'value' => 'Yes'],
                ['name' => 'Team Seats', 'value' => 'Unlimited'],
            ],
            'cta_label'        => 'Subscribe Now',
            'cta_style'        => 'bg-[#D4AF5A] text-black',
            'is_highlighted'   => true,
            'is_active'        => true,
            'sort_order'       => 1,
        ]);

        $response->assertRedirect();
        $response->assertSessionHasNoErrors();
        $this->assertDatabaseHas('pricing_plans', [
            'tier'  => 'Enterprise',
            'price' => '₱4,999',
        ]);
    }

    public function test_admin_can_toggle_user_suspension()
    {
        $admin = User::factory()->create([
            'system_role'       => 'admin',
            'email_verified_at' => now(),
        ]);

        $user = User::factory()->create([
            'system_role'       => 'user',
            'is_active'         => true,
            'email_verified_at' => now(),
        ]);

        // Suspend user
        $response = $this->actingAs($admin)->patch(route('admin.users.toggle_status', $user->id));
        $response->assertRedirect();
        $response->assertSessionHasNoErrors();
        $this->assertFalse($user->fresh()->is_active);

        // Reactivate user
        $reactivateResponse = $this->actingAs($admin)->patch(route('admin.users.toggle_status', $user->id));
        $reactivateResponse->assertRedirect();
        $reactivateResponse->assertSessionHasNoErrors();
        $this->assertTrue($user->fresh()->is_active);
    }

    public function test_admin_cannot_suspend_their_own_account()
    {
        $admin = User::factory()->create([
            'system_role'       => 'admin',
            'is_active'         => true,
            'email_verified_at' => now(),
        ]);

        $response = $this->actingAs($admin)->patch(route('admin.users.toggle_status', $admin->id));
        $response->assertRedirect();
        $response->assertSessionHasErrors('error');
        $this->assertTrue($admin->fresh()->is_active);
    }

    public function test_admin_cannot_suspend_another_active_admin()
    {
        $admin1 = User::factory()->create([
            'system_role'       => 'admin',
            'is_active'         => true,
            'email_verified_at' => now(),
        ]);

        $admin2 = User::factory()->create([
            'system_role'       => 'admin',
            'is_active'         => true,
            'email_verified_at' => now(),
        ]);

        $response = $this->actingAs($admin1)->patch(route('admin.users.toggle_status', $admin2->id));
        $response->assertRedirect();
        $response->assertSessionHasErrors('error');
        $this->assertTrue($admin2->fresh()->is_active);
    }
}
