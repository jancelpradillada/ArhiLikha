<?php

namespace Tests\Feature;

use App\Models\CardOrder;
use App\Models\NfcDesign;
use App\Models\Setting;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class CustomerCardOrderEditTest extends TestCase
{
    use RefreshDatabase;

    public function test_customer_can_update_pending_card_order()
    {
        Storage::fake('public');
        Setting::set('shipping_fee_metro_manila', '100');
        Setting::set('shipping_fee_provincial', '180');
        Setting::set('free_shipping_threshold', '5000');

        $user = User::factory()->create([
            'account_type' => 'personal',
            'is_active' => true,
        ]);

        $design = NfcDesign::create([
            'name' => 'Minimalist Black',
            'price' => 799.00,
            'is_active' => true,
            'account_type' => 'personal',
            'image_path' => '/sample-card.jpg',
        ]);

        $order = CardOrder::create([
            'user_id' => $user->id,
            'nfc_design_id' => $design->id,
            'shipping_name' => 'Juan Dela Cruz',
            'contact_number' => '09171112233',
            'shipping_address' => 'Sample Street, Makati, Metro Manila',
            'shipping_region' => 'metro_manila',
            'shipping_fee' => 100.00,
            'amount' => 899.00,
            'payment_method' => 'GCash',
            'payment_status' => 'pending',
            'status' => 'pending',
        ]);

        $response = $this->actingAs($user)
            ->from(route('dashboard.card-orders'))
            ->post("/dashboard/card-orders/{$order->id}/update", [
                'shipping_name' => 'Juan M. Dela Cruz Jr.',
                'contact_number' => '09179998877',
                'shipping_address' => 'Tower 1, BGC, Taguig, Metro Manila',
                'card_name' => 'Juan Dela Cruz (Executive)',
            ]);

        $response->assertRedirect(route('dashboard.card-orders'));
        $response->assertSessionHas('success');

        $order->refresh();
        $this->assertEquals('Juan M. Dela Cruz Jr.', $order->shipping_name);
        $this->assertEquals('09179998877', $order->contact_number);
        $this->assertEquals('Tower 1, BGC, Taguig, Metro Manila', $order->shipping_address);
        $this->assertEquals('Juan Dela Cruz (Executive)', $order->card_name);
        $this->assertEquals('metro_manila', $order->shipping_region);
        $this->assertEquals(100.00, (float) $order->shipping_fee);
    }

    public function test_updating_pending_order_address_to_provincial_auto_recalculates_region_and_fee()
    {
        Storage::fake('public');
        Setting::set('shipping_fee_metro_manila', '100');
        Setting::set('shipping_fee_provincial', '180');
        Setting::set('free_shipping_threshold', '5000');

        $user = User::factory()->create([
            'account_type' => 'personal',
            'is_active' => true,
        ]);

        $design = NfcDesign::create([
            'name' => 'Minimalist Black',
            'price' => 799.00,
            'is_active' => true,
            'account_type' => 'personal',
            'image_path' => '/sample-card.jpg',
        ]);

        $order = CardOrder::create([
            'user_id' => $user->id,
            'nfc_design_id' => $design->id,
            'shipping_name' => 'Juan Dela Cruz',
            'contact_number' => '09171112233',
            'shipping_address' => 'Makati, Metro Manila',
            'shipping_region' => 'metro_manila',
            'shipping_fee' => 100.00,
            'amount' => 899.00,
            'payment_method' => 'GCash',
            'payment_status' => 'pending',
            'status' => 'pending',
        ]);

        // Customer updates address to Cebu City (Provincial)
        $response = $this->actingAs($user)
            ->from(route('dashboard.card-orders'))
            ->post("/dashboard/card-orders/{$order->id}/update", [
                'shipping_name' => 'Juan Dela Cruz',
                'contact_number' => '09171112233',
                'shipping_address' => 'Gorordo Ave, Lahug, Cebu City, Cebu',
            ]);

        $response->assertRedirect(route('dashboard.card-orders'));
        $order->refresh();

        $this->assertEquals('provincial', $order->shipping_region);
        $this->assertEquals(180.00, (float) $order->shipping_fee);
        $this->assertEquals(979.00, (float) $order->amount); // 799 + 180
    }

    public function test_customer_cannot_update_non_pending_card_order()
    {
        $user = User::factory()->create(['account_type' => 'personal']);

        $design = NfcDesign::create([
            'name' => 'Minimalist Black',
            'price' => 799.00,
            'is_active' => true,
            'account_type' => 'personal',
            'image_path' => '/sample.jpg',
        ]);

        $order = CardOrder::create([
            'user_id' => $user->id,
            'nfc_design_id' => $design->id,
            'shipping_name' => 'Juan Dela Cruz',
            'contact_number' => '09171112233',
            'shipping_address' => 'Makati, Metro Manila',
            'shipping_region' => 'metro_manila',
            'shipping_fee' => 100.00,
            'amount' => 899.00,
            'payment_method' => 'GCash',
            'payment_status' => 'paid',
            'status' => 'processing', // Already processing
        ]);

        $response = $this->actingAs($user)
            ->from(route('dashboard.card-orders'))
            ->post("/dashboard/card-orders/{$order->id}/update", [
                'shipping_name' => 'Attempted Hacker Change',
                'contact_number' => '09170000000',
                'shipping_address' => 'New Address',
            ]);

        $response->assertSessionHasErrors('error');
        $order->refresh();
        $this->assertEquals('Juan Dela Cruz', $order->shipping_name);
    }

    public function test_user_cannot_update_another_users_card_order()
    {
        $owner = User::factory()->create();
        $attacker = User::factory()->create();

        $design = NfcDesign::create([
            'name' => 'Minimalist Black',
            'price' => 799.00,
            'is_active' => true,
            'image_path' => '/sample.jpg',
        ]);

        $order = CardOrder::create([
            'user_id' => $owner->id,
            'nfc_design_id' => $design->id,
            'shipping_name' => 'Owner Name',
            'contact_number' => '09171112233',
            'shipping_address' => 'Owner Address',
            'shipping_region' => 'metro_manila',
            'shipping_fee' => 100.00,
            'amount' => 899.00,
            'payment_method' => 'GCash',
            'payment_status' => 'pending',
            'status' => 'pending',
        ]);

        $response = $this->actingAs($attacker)->post("/dashboard/card-orders/{$order->id}/update", [
            'shipping_name' => 'Stolen Order',
            'contact_number' => '09179999999',
            'shipping_address' => 'Attacker Address',
        ]);

        $response->assertForbidden();
    }
}
