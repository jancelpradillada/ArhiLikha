<?php

namespace Tests\Feature;

use App\Models\CardOrder;
use App\Models\NfcCard;
use App\Models\NfcDesign;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class CourierExpenseAndTrackingTest extends TestCase
{
    use RefreshDatabase;

    protected User $admin;
    protected User $customer;
    protected NfcDesign $design;

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('public');

        $this->admin = User::factory()->create([
            'system_role' => 'admin',
        ]);

        $this->customer = User::factory()->create([
            'system_role' => 'user',
        ]);

        $this->design = NfcDesign::create([
            'name'         => 'Matte Obsidian Luxury',
            'account_type' => 'personal',
            'price'        => 500.00,
            'is_active'    => true,
            'image_path'   => '/images/designs/obsidian.png',
        ]);
    }

    public function test_admin_can_dispatch_order_with_tracking_and_courier_expenses()
    {
        $order = CardOrder::create([
            'user_id'          => $this->customer->id,
            'nfc_design_id'    => $this->design->id,
            'shipping_name'    => 'Juan dela Cruz',
            'contact_number'   => '09171234567',
            'shipping_address' => '123 Ayala Ave, Makati City',
            'shipping_region'  => 'metro_manila',
            'shipping_fee'     => 100.00,
            'amount'           => 600.00,
            'payment_status'   => 'paid',
            'status'           => 'processing',
        ]);

        $receipt = UploadedFile::fake()->image('lbc_receipt.jpg');

        $response = $this->actingAs($this->admin)->post("/admin/card-orders/{$order->id}/ship", [
            'tracking_number'      => 'LBC-18472910-MNL',
            'courier_name'         => 'LBC Express',
            'actual_shipping_cost' => 155.00,
            'courier_receipt_no'   => 'LBC-REC-9941',
            'courier_receipt'      => $receipt,
        ]);

        $response->assertRedirect();

        $order->refresh();
        $this->assertEquals('shipped', $order->status);
        $this->assertEquals('LBC-18472910-MNL', $order->tracking_number);
        $this->assertEquals('LBC Express', $order->courier_name);
        $this->assertEquals(155.00, (float) $order->actual_shipping_cost);
        $this->assertEquals('LBC-REC-9941', $order->courier_receipt_no);
        $this->assertNotNull($order->courier_receipt_path);
        Storage::disk('public')->assertExists($order->courier_receipt_path);
    }

    public function test_admin_can_record_courier_drop_off_expense_anytime()
    {
        $order = CardOrder::create([
            'user_id'          => $this->customer->id,
            'nfc_design_id'    => $this->design->id,
            'shipping_name'    => 'Maria Santos',
            'contact_number'   => '09181234567',
            'shipping_address' => 'Cebu City, Central Visayas',
            'shipping_region'  => 'provincial',
            'shipping_fee'     => 180.00,
            'amount'           => 680.00,
            'payment_status'   => 'paid',
            'status'           => 'processing',
        ]);

        $response = $this->actingAs($this->admin)->post("/admin/card-orders/{$order->id}/courier-expense", [
            'courier_name'         => 'J&T Express',
            'tracking_number'      => 'JT-982741920',
            'actual_shipping_cost' => 165.50,
            'courier_receipt_no'   => 'JT-WAYBILL-55',
        ]);

        $response->assertRedirect();

        $order->refresh();
        $this->assertEquals('shipped', $order->status);
        $this->assertEquals('J&T Express', $order->courier_name);
        $this->assertEquals('JT-982741920', $order->tracking_number);
        $this->assertEquals(165.50, (float) $order->actual_shipping_cost);
        $this->assertEquals('JT-WAYBILL-55', $order->courier_receipt_no);
    }

    public function test_financial_records_includes_courier_kpis_and_records()
    {
        // Order 1: LBC expense
        CardOrder::create([
            'user_id'              => $this->customer->id,
            'nfc_design_id'        => $this->design->id,
            'shipping_name'        => 'Customer One',
            'contact_number'       => '09170000001',
            'shipping_address'     => 'Metro Manila',
            'shipping_fee'         => 100.00,
            'amount'               => 600.00,
            'payment_status'       => 'paid',
            'status'               => 'shipped',
            'courier_name'         => 'LBC Express',
            'tracking_number'      => 'LBC-1111',
            'actual_shipping_cost' => 120.00,
        ]);

        // Order 2: J&T expense
        CardOrder::create([
            'user_id'              => $this->customer->id,
            'nfc_design_id'        => $this->design->id,
            'shipping_name'        => 'Customer Two',
            'contact_number'       => '09170000002',
            'shipping_address'     => 'Davao City',
            'shipping_fee'         => 180.00,
            'amount'               => 680.00,
            'payment_status'       => 'paid',
            'status'               => 'completed',
            'courier_name'         => 'J&T Express',
            'tracking_number'      => 'JT-2222',
            'actual_shipping_cost' => 150.00,
            'acknowledged_at'      => now(),
        ]);

        $response = $this->actingAs($this->admin)->get('/admin/finance?channel=courier');
        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->component('Admin/FinancialAudit')
            ->has('courier_records', 2)
            ->where('kpis.courier_expenses_total', 270)
            ->where('kpis.shipping_revenue_total', 280)
            ->where('kpis.shipping_net_margin', 730)
            ->where('kpis.parcels_dispatched_count', 2)
            ->where('kpis.parcels_acknowledged_count', 1)
        );
    }

    public function test_financial_records_courier_csv_export()
    {
        CardOrder::create([
            'user_id'              => $this->customer->id,
            'nfc_design_id'        => $this->design->id,
            'shipping_name'        => 'Juan dela Cruz',
            'contact_number'       => '09171234567',
            'shipping_address'     => '123 Ayala Ave, Makati',
            'shipping_region'      => 'metro_manila',
            'shipping_fee'         => 100.00,
            'amount'               => 600.00,
            'payment_status'       => 'paid',
            'status'               => 'shipped',
            'courier_name'         => 'LBC Express',
            'tracking_number'      => 'LBC-18472910-MNL',
            'actual_shipping_cost' => 155.00,
            'courier_receipt_no'   => 'LBC-REC-9941',
        ]);

        $response = $this->actingAs($this->admin)->get('/admin/finance/export?report=courier');
        $response->assertOk();
        $this->assertEquals('text/csv; charset=UTF-8', $response->headers->get('content-type'));

        $content = $response->streamedContent();
        $this->assertStringContainsString('Courier Service', $content);
        $this->assertStringContainsString('Actual Courier Cost (PHP)', $content);
        $this->assertStringContainsString('LBC Express', $content);
        $this->assertStringContainsString('LBC-18472910-MNL', $content);
        $this->assertStringContainsString('155.00', $content);
    }

    public function test_customer_can_acknowledge_delivery_of_their_card_order()
    {
        $order = CardOrder::create([
            'user_id'          => $this->customer->id,
            'nfc_design_id'    => $this->design->id,
            'shipping_name'    => 'Juan dela Cruz',
            'contact_number'   => '09171234567',
            'shipping_address' => '123 Ayala Ave, Makati',
            'shipping_fee'     => 100.00,
            'amount'           => 600.00,
            'payment_status'   => 'paid',
            'status'           => 'shipped',
            'courier_name'     => 'LBC Express',
            'tracking_number'  => 'LBC-889900',
        ]);

        $card = NfcCard::create([
            'card_uid' => 'NFC-TEST-123',
            'user_id'  => $this->customer->id,
            'order_id' => $order->id,
            'status'   => NfcCard::STATUS_SHIPPED,
        ]);

        $response = $this->actingAs($this->customer)->post("/dashboard/card-orders/{$order->id}/acknowledge");
        $response->assertRedirect();

        $order->refresh();
        $card->refresh();

        $this->assertEquals('completed', $order->status);
        $this->assertNotNull($order->delivered_at);
        $this->assertNotNull($order->acknowledged_at);
        $this->assertEquals(NfcCard::STATUS_AWAITING_ACTIVATION, $card->status);
    }

    public function test_customer_cannot_acknowledge_another_users_delivery()
    {
        $otherUser = User::factory()->create();

        $order = CardOrder::create([
            'user_id'          => $this->customer->id,
            'nfc_design_id'    => $this->design->id,
            'shipping_name'    => 'Juan dela Cruz',
            'contact_number'   => '09171234567',
            'shipping_address' => '123 Ayala Ave, Makati',
            'status'           => 'shipped',
        ]);

        $response = $this->actingAs($otherUser)->post("/dashboard/card-orders/{$order->id}/acknowledge");
        $response->assertForbidden();
    }
}
