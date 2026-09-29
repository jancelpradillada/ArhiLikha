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

class TeamCardOrderShippingTest extends TestCase
{
    use RefreshDatabase;

    public function test_team_page_receives_configured_shipping_rates_and_payment_accounts()
    {
        Setting::set('shipping_fee_metro_manila', '110');
        Setting::set('shipping_fee_provincial', '195');
        Setting::set('free_shipping_threshold', '2200');
        Setting::set('payment_accounts', [
            [
                'id' => 'acc_gcash_1',
                'label' => 'GCash Business',
                'account_name' => 'ArhiLikha Team',
                'account_number' => '09171112233',
                'qr_image_url' => '/storage/qr/gcash.png',
            ]
        ]);

        $business = User::factory()->create([
            'account_type' => 'business',
            'is_active' => true,
        ]);

        $response = $this->actingAs($business)->get(route('dashboard.team.index'));
        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->component('Dashboard/Team')
            ->has('shipping_rates', fn ($rates) => $rates
                ->where('metro_manila', 110)
                ->where('provincial', 195)
                ->where('free_shipping_threshold', 2200)
                ->etc()
            )
            ->has('payment_accounts', 1)
        );
    }

    public function test_business_can_order_cards_for_team_members_with_provincial_shipping()
    {
        Storage::fake('public');
        Setting::set('shipping_fee_metro_manila', '100');
        Setting::set('shipping_fee_provincial', '180');
        Setting::set('free_shipping_threshold', '5000');

        $business = User::factory()->create([
            'account_type' => 'business',
            'name' => 'Acme Corporation',
            'is_active' => true,
        ]);

        $design = NfcDesign::create([
            'name' => 'Business Slate',
            'price' => 899.00,
            'is_active' => true,
            'account_type' => 'business',
            'image_path' => '/sample-design.jpg',
        ]);

        $receipt = UploadedFile::fake()->image('receipt.jpg');

        $response = $this->actingAs($business)
            ->from(route('dashboard.team.index'))
            ->post('/dashboard/team', [
            'members' => [
                [
                    'name' => 'Alice Engineer',
                    'username' => 'alice_eng',
                    'email' => 'alice@acme.com',
                    'password' => 'secret12345',
                    'card_source' => 'new',
                    'card_name' => 'Alice Engineer',
                    'nfc_design_id' => $design->id,
                ],
                [
                    'name' => 'Bob Designer',
                    'username' => 'bob_des',
                    'email' => 'bob@acme.com',
                    'password' => 'secret12345',
                    'card_source' => 'new',
                    'card_name' => 'Bob Designer',
                    'nfc_design_id' => $design->id,
                ],
            ],
            'shipping_name' => 'Acme Receiving Dept',
            'contact_number' => '09170001111',
            'shipping_address' => 'Poblacion, Cebu City, Cebu',
            'shipping_region' => 'provincial',
            'payment_method' => 'GCash',
            'payment_proof' => $receipt,
        ]);

        $response->assertRedirect(route('dashboard.team.index'));

        $orders = CardOrder::where('contact_number', '09170001111')->get();
        $this->assertCount(2, $orders);

        // Batch shipping fee is attached to the first card order in the batch
        $firstOrder = $orders->first();
        $this->assertEquals('provincial', $firstOrder->shipping_region);
        $this->assertEquals(180.00, (float)$firstOrder->shipping_fee);
        $this->assertEquals(1079.00, (float)$firstOrder->amount); // 899 + 180 shipping

        // Both team member users were created and have parent_id pointing to business
        $alice = User::where('email', 'alice@acme.com')->first();
        $this->assertNotNull($alice);
        $this->assertEquals($business->id, $alice->parent_id);
    }

    public function test_team_card_order_qualifies_for_free_shipping_when_threshold_is_met()
    {
        Storage::fake('public');
        Setting::set('shipping_fee_metro_manila', '100');
        Setting::set('shipping_fee_provincial', '180');
        Setting::set('free_shipping_threshold', '1500'); // Subtotal 899 * 2 = 1798 >= 1500

        $business = User::factory()->create([
            'account_type' => 'business',
            'is_active' => true,
        ]);

        $design = NfcDesign::create([
            'name' => 'Business Slate',
            'price' => 899.00,
            'is_active' => true,
            'account_type' => 'business',
            'image_path' => '/sample-design.jpg',
        ]);

        $receipt = UploadedFile::fake()->image('receipt.jpg');

        $response = $this->actingAs($business)
            ->from(route('dashboard.team.index'))
            ->post('/dashboard/team', [
            'members' => [
                [
                    'name' => 'Member One',
                    'username' => 'member_one',
                    'email' => 'm1@example.com',
                    'password' => 'secret12345',
                    'card_source' => 'new',
                    'card_name' => 'Member One',
                    'nfc_design_id' => $design->id,
                ],
                [
                    'name' => 'Member Two',
                    'username' => 'member_two',
                    'email' => 'm2@example.com',
                    'password' => 'secret12345',
                    'card_source' => 'new',
                    'card_name' => 'Member Two',
                    'nfc_design_id' => $design->id,
                ],
            ],
            'shipping_name' => 'Office HQ',
            'contact_number' => '09170002222',
            'shipping_address' => 'Makati, Metro Manila',
            'shipping_region' => 'metro_manila',
            'payment_method' => 'GCash',
            'payment_proof' => $receipt,
        ]);

        $response->assertRedirect(route('dashboard.team.index'));

        $orders = CardOrder::where('contact_number', '09170002222')->get();
        $this->assertCount(2, $orders);

        $firstOrder = $orders->first();
        $this->assertEquals(0.00, (float)$firstOrder->shipping_fee);
        $this->assertEquals(899.00, (float)$firstOrder->amount); // 0 shipping
    }

    public function test_admin_can_view_card_orders_with_parent_account_loaded()
    {
        $admin = User::factory()->create([
            'system_role' => 'admin',
        ]);

        $business = User::factory()->create([
            'name' => 'Alpha Studio Inc',
            'account_type' => 'business',
        ]);

        $subAccount = User::factory()->create([
            'parent_id' => $business->id,
            'account_type' => 'business',
            'name' => 'Clara Associate',
        ]);

        $order = CardOrder::create([
            'user_id' => $subAccount->id,
            'shipping_name' => 'Clara Associate',
            'shipping_address' => 'Alpha Studio HQ, QC',
            'shipping_region' => 'metro_manila',
            'shipping_fee' => 100.00,
            'contact_number' => '09175556666',
            'payment_method' => 'GCash',
            'amount' => 999.00,
            'status' => 'pending',
            'payment_status' => 'paid',
        ]);

        $response = $this->actingAs($admin)->get(route('admin.card-orders.index'));
        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->component('Admin/CardOrders')
            ->has('orders.data', 1, fn ($orderData) => $orderData
                ->where('id', $order->id)
                ->where('user.parent_account.name', 'Alpha Studio Inc')
                ->etc()
            )
        );
    }

    public function test_backend_auto_detects_provincial_region_from_address_even_if_client_sends_metro_manila()
    {
        Storage::fake('public');
        Setting::set('shipping_fee_metro_manila', '100');
        Setting::set('shipping_fee_provincial', '180');
        Setting::set('free_shipping_threshold', '5000');

        $business = User::factory()->create([
            'account_type' => 'business',
            'is_active' => true,
        ]);

        $design = NfcDesign::create([
            'name' => 'Corporate White',
            'price' => 500.00,
            'is_active' => true,
            'account_type' => 'business',
            'image_path' => '/sample.jpg',
        ]);

        $receipt = UploadedFile::fake()->image('receipt.jpg');

        $response = $this->actingAs($business)
            ->from(route('dashboard.team.index'))
            ->post('/dashboard/team', [
            'members' => [
                [
                    'name' => 'Cavite Tech',
                    'username' => 'cavite_tech',
                    'email' => 'tech@cavite.com',
                    'password' => 'secret12345',
                    'card_source' => 'new',
                    'card_name' => 'Cavite Tech',
                    'nfc_design_id' => $design->id,
                ],
            ],
            'shipping_name' => 'Cavite Branch',
            'contact_number' => '09179998888',
            'shipping_address' => 'Aguinaldo Highway, Dasmarinas City, Cavite',
            'shipping_region' => 'metro_manila', // Even if submitted as metro_manila, backend auto-detects Cavite as provincial
            'payment_method' => 'GCash',
            'payment_proof' => $receipt,
        ]);

        $response->assertRedirect(route('dashboard.team.index'));

        $order = CardOrder::where('contact_number', '09179998888')->first();
        $this->assertNotNull($order);
        $this->assertEquals('provincial', $order->shipping_region);
        $this->assertEquals(180.00, (float)$order->shipping_fee);
    }

    public function test_team_order_supports_custom_card_logo_upload()
    {
        Storage::fake('public');
        Setting::set('shipping_fee_metro_manila', '100');
        Setting::set('shipping_fee_provincial', '180');
        Setting::set('free_shipping_threshold', '5000');

        $business = User::factory()->create([
            'account_type' => 'business',
            'is_active' => true,
        ]);

        $design = NfcDesign::create([
            'name' => 'Corporate White',
            'price' => 500.00,
            'is_active' => true,
            'account_type' => 'business',
            'image_path' => '/sample.jpg',
        ]);

        $receipt = UploadedFile::fake()->image('receipt.jpg');
        $logo = UploadedFile::fake()->image('company_logo.png', 200, 200);

        $response = $this->actingAs($business)
            ->from(route('dashboard.team.index'))
            ->post('/dashboard/team', [
            'members' => [
                [
                    'name' => 'Brand Ambassador',
                    'username' => 'ambassador_1',
                    'email' => 'ambassador@brand.com',
                    'password' => 'secret12345',
                    'card_source' => 'new',
                    'card_name' => 'Brand Ambassador',
                    'nfc_design_id' => $design->id,
                    'card_logo' => $logo,
                ],
            ],
            'shipping_name' => 'Brand HQ',
            'contact_number' => '09173334444',
            'shipping_address' => 'BGC, Taguig, Metro Manila',
            'shipping_region' => 'metro_manila',
            'payment_method' => 'GCash',
            'payment_proof' => $receipt,
        ]);

        $response->assertRedirect(route('dashboard.team.index'));

        $order = CardOrder::where('contact_number', '09173334444')->first();
        $this->assertNotNull($order);
        $this->assertEquals('metro_manila', $order->shipping_region);
        $this->assertStringContainsString('Card Logo', $order->admin_notes);
    }
}
