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

class CardOrderShippingTest extends TestCase
{
    use RefreshDatabase;

    public function test_card_order_page_receives_configured_shipping_rates()
    {
        Setting::set('shipping_fee_metro_manila', '125');
        Setting::set('shipping_fee_provincial', '210');
        Setting::set('free_shipping_threshold', '2500');

        $user = User::factory()->create(['account_type' => 'personal']);

        $response = $this->actingAs($user)->get('/dashboard/card-orders');
        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->component('Dashboard/CardOrder')
            ->has('shipping_rates', fn ($rates) => $rates
                ->where('metro_manila', 125)
                ->where('provincial', 210)
                ->where('free_shipping_threshold', 2500)
                ->etc()
            )
        );
    }

    public function test_ordering_card_inside_metro_manila_calculates_and_stores_metro_manila_shipping_fee()
    {
        Storage::fake('public');
        Setting::set('shipping_fee_metro_manila', '100');
        Setting::set('shipping_fee_provincial', '180');
        Setting::set('free_shipping_threshold', '5000');

        $user = User::factory()->create(['account_type' => 'personal']);
        $design = NfcDesign::create([
            'name' => 'Matte Black Personal',
            'price' => 999.00,
            'is_active' => true,
            'account_type' => 'personal',
            'image_path' => '/sample.jpg',
        ]);

        $receipt = UploadedFile::fake()->image('receipt.jpg');

        $response = $this->actingAs($user)->post('/dashboard/card-orders', [
            'nfc_design_id'    => $design->id,
            'shipping_name'    => 'Juan Dela Cruz',
            'contact_number'   => '09123456789',
            'shipping_address' => 'Makati City, Metro Manila',
            'shipping_region'  => 'metro_manila',
            'payment_method'   => 'GCash',
            'payment_proof'    => $receipt,
        ]);

        $response->assertRedirect(route('dashboard.card-orders'));

        $order = CardOrder::where('user_id', $user->id)->first();
        $this->assertNotNull($order);
        $this->assertEquals('metro_manila', $order->shipping_region);
        $this->assertEquals(100.00, (float)$order->shipping_fee);
        $this->assertEquals(1099.00, (float)$order->amount); // 999 card + 100 shipping
    }

    public function test_ordering_card_outside_metro_manila_calculates_and_stores_provincial_shipping_fee()
    {
        Storage::fake('public');
        Setting::set('shipping_fee_metro_manila', '100');
        Setting::set('shipping_fee_provincial', '180');
        Setting::set('free_shipping_threshold', '5000');

        $user = User::factory()->create(['account_type' => 'personal']);
        $design = NfcDesign::create([
            'name' => 'Matte Black Personal',
            'price' => 999.00,
            'is_active' => true,
            'account_type' => 'personal',
            'image_path' => '/sample.jpg',
        ]);

        $receipt = UploadedFile::fake()->image('receipt.jpg');

        $response = $this->actingAs($user)->post('/dashboard/card-orders', [
            'nfc_design_id'    => $design->id,
            'shipping_name'    => 'Maria Santos',
            'contact_number'   => '09187654321',
            'shipping_address' => 'Cebu City, Cebu',
            'shipping_region'  => 'provincial',
            'payment_method'   => 'GCash',
            'payment_proof'    => $receipt,
        ]);

        $response->assertRedirect(route('dashboard.card-orders'));

        $order = CardOrder::where('user_id', $user->id)->first();
        $this->assertNotNull($order);
        $this->assertEquals('provincial', $order->shipping_region);
        $this->assertEquals(180.00, (float)$order->shipping_fee);
        $this->assertEquals(1179.00, (float)$order->amount); // 999 card + 180 shipping
    }

    public function test_free_shipping_threshold_applies_when_card_exceeds_threshold()
    {
        Storage::fake('public');
        Setting::set('shipping_fee_metro_manila', '100');
        Setting::set('shipping_fee_provincial', '180');
        Setting::set('free_shipping_threshold', '1500');

        $user = User::factory()->create(['account_type' => 'business']);
        $design = NfcDesign::create([
            'name' => 'Gold Executive Business',
            'price' => 1999.00,
            'is_active' => true,
            'account_type' => 'business',
            'image_path' => '/gold.jpg',
        ]);

        $receipt = UploadedFile::fake()->image('receipt.jpg');

        $response = $this->actingAs($user)->post('/dashboard/card-orders', [
            'nfc_design_id'    => $design->id,
            'shipping_name'    => 'CEO Santos',
            'contact_number'   => '09191112222',
            'shipping_address' => 'Davao City, Davao del Sur',
            'shipping_region'  => 'provincial',
            'payment_method'   => 'Bank Transfer',
            'payment_proof'    => $receipt,
        ]);

        $response->assertRedirect(route('dashboard.card-orders'));

        $order = CardOrder::where('user_id', $user->id)->first();
        $this->assertNotNull($order);
        $this->assertEquals('provincial', $order->shipping_region);
        $this->assertEquals(0.00, (float)$order->shipping_fee);
        $this->assertEquals(1999.00, (float)$order->amount); // 1999 card + 0 shipping (free threshold met)
    }

    public function test_ordering_card_with_custom_logo_and_card_name_stores_fields()
    {
        Storage::fake('public');
        Setting::set('shipping_fee_metro_manila', '100');
        Setting::set('shipping_fee_provincial', '180');
        Setting::set('free_shipping_threshold', '5000');

        $user = User::factory()->create(['account_type' => 'personal']);
        $design = NfcDesign::create([
            'name' => 'Minimalist Silver',
            'price' => 1299.00,
            'is_active' => true,
            'account_type' => 'personal',
            'image_path' => '/silver.jpg',
        ]);

        $receipt = UploadedFile::fake()->image('receipt.jpg');
        $logo = UploadedFile::fake()->image('my_company_logo.png');

        $response = $this->actingAs($user)->post('/dashboard/card-orders', [
            'nfc_design_id'    => $design->id,
            'shipping_name'    => 'Juan dela Cruz',
            'contact_number'   => '09123456789',
            'shipping_address' => 'Makati City, Metro Manila',
            'shipping_region'  => 'metro_manila',
            'card_name'        => 'Juan dela Cruz VIP',
            'custom_logo'      => $logo,
            'payment_method'   => 'GCash',
            'payment_proof'    => $receipt,
        ]);

        $response->assertRedirect(route('dashboard.card-orders'));

        $order = CardOrder::where('user_id', $user->id)->first();
        $this->assertNotNull($order);
        $this->assertEquals('Juan dela Cruz VIP', $order->card_name);
        $this->assertNotNull($order->custom_logo_path);
        $this->assertStringContainsString('card_logos', $order->custom_logo_path);
    }

    public function test_ordering_standard_generic_card_has_zero_customization_fee_and_omits_custom_fields()
    {
        Storage::fake('public');
        Setting::set('card_customization_fee', '150');
        Setting::set('shipping_fee_metro_manila', '100');
        Setting::set('free_shipping_threshold', '5000');

        $user = User::factory()->create(['account_type' => 'personal']);
        $design = NfcDesign::create([
            'name' => 'Standard Generic Card',
            'price' => 500.00,
            'is_active' => true,
            'account_type' => 'personal',
            'image_path' => '/generic.jpg',
        ]);

        $receipt = UploadedFile::fake()->image('receipt.jpg');

        $response = $this->actingAs($user)->post('/dashboard/card-orders', [
            'nfc_design_id'    => $design->id,
            'shipping_name'    => 'Juan dela Cruz',
            'contact_number'   => '09123456789',
            'shipping_address' => 'Makati City, Metro Manila',
            'shipping_region'  => 'metro_manila',
            'is_customized'    => false,
            'card_name'        => 'Should Not Be Engraved',
            'payment_method'   => 'GCash',
            'payment_proof'    => $receipt,
        ]);

        $response->assertRedirect(route('dashboard.card-orders'));

        $order = CardOrder::where('user_id', $user->id)->first();
        $this->assertNotNull($order);
        $this->assertFalse($order->is_customized);
        $this->assertEquals(0.00, (float)$order->customization_fee);
        $this->assertNull($order->card_name);
        $this->assertNull($order->custom_logo_path);
        // Total should be 500 (card) + 100 (shipping) = 600
        $this->assertEquals(600.00, (float)$order->amount);
    }

    public function test_ordering_customized_card_adds_admin_configured_customization_fee()
    {
        Storage::fake('public');
        Setting::set('card_customization_fee', '200');
        Setting::set('shipping_fee_metro_manila', '100');
        Setting::set('free_shipping_threshold', '5000');

        $user = User::factory()->create(['account_type' => 'personal']);
        $design = NfcDesign::create([
            'name' => 'Customized Silver Card',
            'price' => 800.00,
            'is_active' => true,
            'account_type' => 'personal',
            'image_path' => '/silver.jpg',
        ]);

        $receipt = UploadedFile::fake()->image('receipt.jpg');

        $response = $this->actingAs($user)->post('/dashboard/card-orders', [
            'nfc_design_id'    => $design->id,
            'shipping_name'    => 'Maria Santos',
            'contact_number'   => '09123456789',
            'shipping_address' => 'Quezon City, Metro Manila',
            'shipping_region'  => 'metro_manila',
            'is_customized'    => true,
            'card_name'        => 'Architect Maria Santos',
            'payment_method'   => 'GCash',
            'payment_proof'    => $receipt,
        ]);

        $response->assertRedirect(route('dashboard.card-orders'));

        $order = CardOrder::where('user_id', $user->id)->first();
        $this->assertNotNull($order);
        $this->assertTrue($order->is_customized);
        $this->assertEquals(200.00, (float)$order->customization_fee);
        $this->assertEquals('Architect Maria Santos', $order->card_name);
        // Total should be 800 (card) + 200 (customization) + 100 (shipping) = 1100
        $this->assertEquals(1100.00, (float)$order->amount);
    }

    public function test_custom_engraved_card_order_persists_company_position_phone_and_email()
    {
        Storage::fake('public');
        Setting::set('card_customization_fee', '150');
        Setting::set('shipping_fee_metro_manila', '100');

        $user = User::factory()->create(['account_type' => 'personal']);
        $design = NfcDesign::create([
            'name' => 'Signature Matte Black',
            'price' => 1000.00,
            'is_active' => true,
            'account_type' => 'personal',
            'image_path' => '/matte_black.jpg',
        ]);

        $receipt = UploadedFile::fake()->image('receipt.jpg');
        $logo = UploadedFile::fake()->image('company_emblem.png');

        $response = $this->actingAs($user)->post('/dashboard/card-orders', [
            'nfc_design_id'       => $design->id,
            'shipping_name'       => 'Juan dela Cruz',
            'contact_number'      => '09123456789',
            'shipping_address'    => 'Taguig City, Metro Manila',
            'shipping_region'     => 'metro_manila',
            'is_customized'       => true,
            'card_name'           => 'Arch. Juan dela Cruz',
            'card_company'        => 'ArhiLikha Studios',
            'card_position'       => 'Managing Principal',
            'card_contact_number' => '+63 917 123 4567',
            'card_email'          => 'juan@arhilikhaph.com',
            'custom_logo'         => $logo,
            'payment_method'      => 'GCash',
            'payment_proof'       => $receipt,
        ]);

        $response->assertRedirect(route('dashboard.card-orders'));

        $order = CardOrder::where('user_id', $user->id)->first();
        $this->assertNotNull($order);
        $this->assertTrue($order->is_customized);
        $this->assertEquals('Arch. Juan dela Cruz', $order->card_name);
        $this->assertEquals('ArhiLikha Studios', $order->card_company);
        $this->assertEquals('Managing Principal', $order->card_position);
        $this->assertEquals('+63 917 123 4567', $order->card_contact_number);
        $this->assertEquals('juan@arhilikhaph.com', $order->card_email);
        $this->assertNotNull($order->custom_logo_path);
        // Total = 1000 (card) + 150 (custom fee) + 100 (shipping) = 1250
        $this->assertEquals(1250.00, (float)$order->amount);
    }

    public function test_admin_can_update_card_customization_fee_in_settings()
    {
        $admin = User::factory()->create([
            'system_role' => 'admin',
        ]);

        $response = $this->actingAs($admin)->patch('/admin/settings', [
            'card_customization_fee'    => '250',
            'shipping_fee_metro_manila' => '120',
            'shipping_fee_provincial'   => '200',
        ]);

        $response->assertSessionHasNoErrors();
        $this->assertEquals('250', Setting::get('card_customization_fee'));
    }
}

