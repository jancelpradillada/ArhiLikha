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

class OnboardingShippingTest extends TestCase
{
    use RefreshDatabase;

    public function test_onboarding_page_supplies_configured_shipping_rates_and_payment_accounts()
    {
        Setting::set('shipping_fee_metro_manila', '120');
        Setting::set('shipping_fee_provincial', '220');
        Setting::set('payment_accounts', [
            [
                'id' => 'acc_1',
                'label' => 'GCash',
                'account_name' => 'ArhiLikha Enterprise',
                'account_number' => '09171234567',
                'qr_image_url' => '/storage/qr/gcash.png',
            ],
        ]);

        $user = User::factory()->create([
            'account_type' => 'business',
        ]);

        $response = $this->actingAs($user)->get('/onboarding');
        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->component('Onboarding/Index')
            ->has('shipping_rates', fn ($rates) => $rates
                ->where('metro_manila', 120)
                ->where('provincial', 220)
                ->etc()
            )
            ->has('payment_accounts', 1)
        );
    }

    public function test_onboarding_saves_shipping_with_auto_detected_metro_manila_address_and_custom_logo()
    {
        Storage::fake('public');

        Setting::set('shipping_fee_metro_manila', '100');
        Setting::set('shipping_fee_provincial', '180');
        Setting::set('free_shipping_threshold', '5000');

        $user = User::factory()->create([
            'account_type' => 'personal',
        ]);

        $design = NfcDesign::create([
            'name' => 'Minimalist Executive Gold',
            'price' => 1299.00,
            'is_active' => true,
            'account_type' => 'business', // user is personal, but can choose business design
            'image_path' => '/designs/gold.png',
        ]);

        $receipt = UploadedFile::fake()->image('receipt.jpg');
        $logo = UploadedFile::fake()->image('custom_logo.png');

        $response = $this->actingAs($user)->post('/onboarding/shipping', [
            'nfc_design_id'      => $design->id,
            'plan_type'          => 'personal',
            'shipping_name'      => 'Maria Santos',
            'contact_number'     => '09187654321',
            'shipping_address'   => 'Unit 1204, Tower B, BGC, Taguig City, Metro Manila',
            'shipping_region'    => 'metro_manila',
            'card_name'          => 'Maria Santos VIP',
            'custom_logo'        => $logo,
            'payment_method'     => 'GCash',
            'payment_account_id' => 'acc_1',
            'payment_proof'      => $receipt,
        ]);

        $response->assertRedirect('/dashboard');

        $order = CardOrder::where('user_id', $user->id)->first();
        $this->assertNotNull($order);
        $this->assertEquals('metro_manila', $order->shipping_region);
        $this->assertEquals(100.00, (float)$order->shipping_fee);
        $this->assertEquals(1399.00, (float)$order->amount); // 1299 + 100
        $this->assertEquals('Maria Santos VIP', $order->card_name);
        $this->assertNotNull($order->custom_logo_path);

        $user->refresh();
        $this->assertTrue(!empty($user->profile_data['onboarding_done']));
    }

    public function test_onboarding_saves_shipping_with_auto_detected_provincial_address()
    {
        Storage::fake('public');

        Setting::set('shipping_fee_metro_manila', '100');
        Setting::set('shipping_fee_provincial', '180');
        Setting::set('free_shipping_threshold', '5000');

        $user = User::factory()->create([
            'account_type' => 'business',
        ]);

        $design = NfcDesign::create([
            'name' => 'Pure Matte Personal',
            'price' => 899.00,
            'is_active' => true,
            'account_type' => 'personal',
            'image_path' => '/designs/matte.png',
        ]);

        $receipt = UploadedFile::fake()->image('receipt.jpg');

        $response = $this->actingAs($user)->post('/onboarding/shipping', [
            'nfc_design_id'      => $design->id,
            'plan_type'          => 'business',
            'shipping_name'      => 'Juan dela Cruz',
            'contact_number'     => '09991234567',
            'shipping_address'   => 'Brgy. San Jose, Cebu City, Cebu Province',
            // User sent empty or omitted shipping_region, detector should recognize Cebu as provincial
            'payment_method'     => 'Bank Transfer',
            'payment_proof'      => $receipt,
        ]);

        $response->assertRedirect('/dashboard');

        $order = CardOrder::where('user_id', $user->id)->first();
        $this->assertNotNull($order);
        $this->assertEquals('provincial', $order->shipping_region);
        $this->assertEquals(180.00, (float)$order->shipping_fee);
        $this->assertEquals(1079.00, (float)$order->amount); // 899 + 180
    }
}
