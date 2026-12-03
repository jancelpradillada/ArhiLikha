<?php

namespace Tests\Feature;

use App\Models\CardOrder;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AdminFinancialAuditTest extends TestCase
{
    use RefreshDatabase;

    protected User $admin;
    protected User $customer;

    protected function setUp(): void
    {
        parent::setUp();

        $this->admin = User::factory()->create([
            'system_role'  => 'admin',
            'account_type' => 'personal',
        ]);

        $this->customer = User::factory()->create([
            'system_role'  => 'customer',
            'account_type' => 'personal',
        ]);
    }

    public function test_non_admin_cannot_access_financial_audit(): void
    {
        $response = $this->actingAs($this->customer)->get(route('admin.finance.index'));
        $response->assertStatus(403);
    }

    public function test_admin_can_view_financial_audit_dashboard_with_kpis(): void
    {
        // 1. Paid Card Order
        CardOrder::create([
            'user_id'          => $this->customer->id,
            'shipping_name'    => 'Juan Dela Cruz',
            'shipping_address' => 'Makati City',
            'contact_number'   => '09171234567',
            'amount'           => 1499.00,
            'shipping_fee'     => 150.00,
            'payment_method'   => 'GCash',
            'payment_status'   => 'paid',
            'status'           => 'processing',
        ]);

        // 2. Pending Card Order
        CardOrder::create([
            'user_id'          => $this->customer->id,
            'shipping_name'    => 'Maria Santos',
            'shipping_address' => 'Quezon City',
            'contact_number'   => '09181234567',
            'amount'           => 999.00,
            'shipping_fee'     => 100.00,
            'payment_method'   => 'Maya',
            'payment_status'   => 'pending',
            'status'           => 'pending',
        ]);

        $response = $this->actingAs($this->admin)->get(route('admin.finance.index'));

        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->component('Admin/FinancialAudit')
            ->has('kpis')
            ->where('kpis.realized_revenue', 1649) // 1499 + 150
            ->where('kpis.pending_receivables', 1099) // 999 + 100
            ->has('transactions.data', 2)
        );
    }

    public function test_admin_can_filter_by_sales_channel(): void
    {
        // Create a Card Order
        CardOrder::create([
            'user_id'          => $this->customer->id,
            'shipping_name'    => 'Hardware Buyer',
            'shipping_address' => 'Taguig',
            'contact_number'   => '09171111111',
            'amount'           => 1200.00,
            'payment_status'   => 'paid',
            'status'           => 'shipped',
        ]);

        // Create a Store Order
        $seller = User::factory()->create(['account_type' => 'business']);
        $product = Product::create([
            'user_id'           => $seller->id,
            'name'              => 'Digital Product Sample',
            'price'             => 500,
            'stock'             => 10,
            'listing_type'      => 'product',
            'is_price_variable' => false,
        ]);
        $order = Order::create([
            'seller_user_id'  => $seller->id,
            'buyer_user_id'   => $this->customer->id,
            'customer_name'   => 'Store Buyer',
            'customer_email'  => 'storebuyer@example.com',
            'total'           => 500.00,
            'payment_status'  => 'paid',
            'payment_method'  => 'GCash',
            'order_status'    => 'completed',
        ]);
        OrderItem::create([
            'order_id'       => $order->id,
            'product_id'     => $product->id,
            'product_name'   => $product->name,
            'product_price'  => 500,
            'quantity'       => 1,
            'line_total'     => 500,
        ]);

        // Filter for hardware only
        $responseHardware = $this->actingAs($this->admin)->get(route('admin.finance.index', ['channel' => 'hardware']));
        $responseHardware->assertOk();
        $responseHardware->assertInertia(fn ($page) => $page
            ->has('transactions.data', 1)
            ->where('transactions.data.0.type', 'hardware')
        );

        // Filter for store only
        $responseStore = $this->actingAs($this->admin)->get(route('admin.finance.index', ['channel' => 'store']));
        $responseStore->assertOk();
        $responseStore->assertInertia(fn ($page) => $page
            ->has('transactions.data', 1)
            ->where('transactions.data.0.type', 'store')
        );
    }

    public function test_admin_can_audit_and_reconcile_transaction_payment(): void
    {
        $cardOrder = CardOrder::create([
            'user_id'          => $this->customer->id,
            'shipping_name'    => 'Pending Customer',
            'shipping_address' => 'Pasig City',
            'contact_number'   => '09172223333',
            'amount'           => 999.00,
            'payment_status'   => 'pending',
            'status'           => 'pending',
        ]);

        $this->assertFalse($this->customer->has_system_access);

        $response = $this->actingAs($this->admin)->patch(route('admin.finance.audit', [
            'type' => 'hardware',
            'id'   => $cardOrder->id,
        ]), [
            'payment_status'    => 'paid',
            'payment_reference' => 'GCASH-10029381',
            'admin_notes'       => 'Verified against GCash merchant portal on Nov 24',
        ]);

        $response->assertSessionHas('success');

        $cardOrder->refresh();
        $this->assertEquals('paid', $cardOrder->payment_status);
        $this->assertEquals('GCASH-10029381', $cardOrder->payment_reference);
        $this->assertEquals('Verified against GCash merchant portal on Nov 24', $cardOrder->admin_notes);

        // Customer system access activated upon paid card order
        $this->customer->refresh();
        $this->assertTrue($this->customer->has_system_access);
    }

    public function test_admin_can_audit_card_order_as_refunded(): void
    {
        $cardOrder = CardOrder::create([
            'user_id'          => $this->customer->id,
            'shipping_name'    => 'Refund Customer',
            'shipping_address' => 'Quezon City',
            'contact_number'   => '09173334444',
            'amount'           => 1299.00,
            'payment_status'   => 'paid',
            'status'           => 'processing',
        ]);

        $response = $this->actingAs($this->admin)->patch(route('admin.finance.audit', [
            'type' => 'hardware',
            'id'   => $cardOrder->id,
        ]), [
            'payment_status'    => 'refunded',
            'payment_reference' => 'REFUND-998877',
            'admin_notes'       => 'Customer requested cancellation and refund via GCash',
        ]);

        $response->assertSessionHas('success');

        $cardOrder->refresh();
        $this->assertEquals('refunded', $cardOrder->payment_status);
        $this->assertEquals('REFUND-998877', $cardOrder->payment_reference);
        $this->assertEquals('Customer requested cancellation and refund via GCash', $cardOrder->admin_notes);
    }

    public function test_admin_can_export_financial_audit_csv(): void
    {
        CardOrder::create([
            'user_id'          => $this->customer->id,
            'shipping_name'    => 'Export Test User',
            'shipping_address' => 'Cebu City',
            'contact_number'   => '09179998888',
            'amount'           => 1999.00,
            'shipping_fee'     => 200.00,
            'payment_method'   => 'Bank Transfer',
            'payment_status'   => 'paid',
            'payment_reference'=> 'BPI-TRX-887711',
            'status'           => 'processing',
        ]);

        $response = $this->actingAs($this->admin)->get(route('admin.finance.export'));

        $response->assertOk();
        $this->assertTrue(str_contains($response->headers->get('content-type'), 'text/csv'));
        $this->assertTrue(str_contains($response->headers->get('content-disposition'), 'arhilikha-sales-audit-'));

        $content = $response->streamedContent();
        $this->assertStringContainsString('Reference Code', $content);
        $this->assertStringContainsString('Export Test User', $content);
        $this->assertStringContainsString('BPI-TRX-887711', $content);
        $this->assertStringContainsString('2199.00', $content);
    }

    public function test_payment_proof_url_is_normalized_without_duplicate_storage_prefix(): void
    {
        // 1. Order stored with leading '/storage/' prefix
        CardOrder::create([
            'user_id'            => $this->customer->id,
            'shipping_name'      => 'Proof Test One',
            'shipping_address'   => 'Davao City',
            'contact_number'     => '09171112222',
            'amount'             => 1499.00,
            'shipping_fee'       => 0,
            'payment_method'     => 'GCash',
            'payment_status'     => 'paid',
            'payment_reference'  => 'GCASH-12345',
            'payment_proof_path' => '/storage/payment_proofs/sample_one.jpg',
            'status'             => 'processing',
        ]);

        // 2. Order stored with relative 'payment_proofs/' path
        CardOrder::create([
            'user_id'            => $this->customer->id,
            'shipping_name'      => 'Proof Test Two',
            'shipping_address'   => 'Iloilo City',
            'contact_number'     => '09172223333',
            'amount'             => 1499.00,
            'shipping_fee'       => 0,
            'payment_method'     => 'Maya',
            'payment_status'     => 'paid',
            'payment_reference'  => 'MAYA-67890',
            'payment_proof_path' => 'payment_proofs/sample_two.jpg',
            'status'             => 'processing',
        ]);

        $response = $this->actingAs($this->admin)->get(route('admin.finance.index'));
        $response->assertOk();

        $transactions = collect($response->viewData('page')['props']['transactions']['data']);
        $txOne = $transactions->firstWhere('customer_name', 'Proof Test One');
        $txTwo = $transactions->firstWhere('customer_name', 'Proof Test Two');

        $this->assertNotNull($txOne);
        $this->assertNotNull($txTwo);

        $this->assertStringNotContainsString('/storage//storage/', $txOne['payment_proof_url']);
        $this->assertStringNotContainsString('/storage/storage/', $txOne['payment_proof_url']);
        $this->assertStringEndsWith('/storage/payment_proofs/sample_one.jpg', $txOne['payment_proof_url']);

        $this->assertStringNotContainsString('/storage//storage/', $txTwo['payment_proof_url']);
        $this->assertStringEndsWith('/storage/payment_proofs/sample_two.jpg', $txTwo['payment_proof_url']);
    }
}
