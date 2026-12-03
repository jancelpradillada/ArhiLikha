<?php

namespace Tests\Feature;

use App\Models\Order;
use App\Models\ProfileHit;
use App\Models\Setting;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AnalyticsEnhancementTest extends TestCase
{
    use RefreshDatabase;

    public function test_analytics_dashboard_renders_for_authenticated_user()
    {
        $user = User::factory()->create(['nfc_active' => true]);

        $response = $this->actingAs($user)->get(route('dashboard.analytics'));

        $response->assertStatus(200);
        $response->assertInertia(fn ($page) => $page
            ->component('Dashboard/Analytics')
            ->where('has_system_access', true)
            ->has('chartLabels')
            ->has('chartData')
            ->has('metrics')
            ->where('is_store_enabled', true)
        );
    }

    public function test_analytics_is_locked_for_user_without_system_access()
    {
        $user = User::factory()->create(['nfc_active' => false]);

        $response = $this->actingAs($user)->get(route('dashboard.analytics'));

        $response->assertStatus(200);
        $response->assertInertia(fn ($page) => $page
            ->component('Dashboard/Analytics')
            ->where('has_system_access', false)
            ->where('topLocations', [])
            ->where('metrics.total_views', 0)
        );
    }

    public function test_analytics_respects_store_disabled_setting()
    {
        Setting::set('store_enabled', 'false');

        $user = User::factory()->create(['nfc_active' => true]);

        // Create an order
        Order::create([
            'order_token'     => 'ORD-TEST-1234',
            'seller_user_id'  => $user->id,
            'customer_name'   => 'Jane Doe',
            'customer_email'  => 'jane@example.com',
            'shipping_address'=> 'Metro Manila',
            'payment_method'  => 'online',
            'order_status'    => 'completed',
            'total'           => 1500,
        ]);

        $response = $this->actingAs($user)->get(route('dashboard.analytics'));

        $response->assertStatus(200);
        $response->assertInertia(fn ($page) => $page
            ->component('Dashboard/Analytics')
            ->where('is_store_enabled', false)
            ->where('metrics.total_orders', null)
            ->where('metrics.total_revenue', null)
        );
    }

    public function test_analytics_supports_custom_date_range()
    {
        $user = User::factory()->create(['nfc_active' => true]);

        $startDate = now()->subDays(10)->format('Y-m-d');
        $endDate   = now()->subDays(2)->format('Y-m-d');

        $response = $this->actingAs($user)->get(route('dashboard.analytics', [
            'start_date' => $startDate,
            'end_date'   => $endDate,
        ]));

        $response->assertStatus(200);
        $response->assertInertia(fn ($page) => $page
            ->component('Dashboard/Analytics')
            ->where('is_custom_range', true)
            ->where('start_date', $startDate)
            ->where('end_date', $endDate)
            ->has('chartLabels', 9) // 10 days to 2 days ago inclusive = 9 days
        );
    }

    public function test_visitor_can_share_location_and_updates_profile_hit()
    {
        $cardOwner = User::factory()->create(['username' => 'cardowner', 'nfc_active' => true]);

        // First, visitor visits public profile
        $this->get(route('public.profile', ['username' => 'cardowner']))
            ->assertStatus(200);

        $this->assertDatabaseHas('profile_hits', [
            'user_id'     => $cardOwner->id,
            'action_type' => 'view',
        ]);

        // Visitor shares device location
        $response = $this->postJson(route('public.record-location', ['username' => 'cardowner']), [
            'location'  => 'Makati City, Philippines',
            'latitude'  => 14.5547,
            'longitude' => 121.0244,
        ]);

        $response->assertStatus(200)
            ->assertJson(['success' => true, 'location' => 'Makati City, Philippines']);

        $this->assertDatabaseHas('profile_hits', [
            'user_id'  => $cardOwner->id,
            'location' => 'Makati City, Philippines',
        ]);

        // Check that analytics groups this location
        $analyticsResponse = $this->actingAs($cardOwner)->get(route('dashboard.analytics'));
        $analyticsResponse->assertStatus(200);
        $analyticsResponse->assertInertia(fn ($page) => $page
            ->has('topLocations', 1)
            ->where('topLocations.0.name', 'Makati City, Philippines')
            ->where('topLocations.0.count', 1)
        );
    }
}
