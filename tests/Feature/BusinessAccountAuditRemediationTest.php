<?php

namespace Tests\Feature;

use App\Models\CardOrder;
use App\Models\NfcCard;
use App\Models\NfcDesign;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class BusinessAccountAuditRemediationTest extends TestCase
{
    use RefreshDatabase;

    public function test_team_member_deletion_does_not_cascade_delete_company_card_orders(): void
    {
        $business = User::factory()->create([
            'account_type' => 'business',
            'system_role'  => 'user',
            'nfc_active'   => true,
        ]);

        $member = User::factory()->create([
            'parent_id'    => $business->id,
            'account_type' => 'business',
            'is_active'    => true,
        ]);

        $design = NfcDesign::create([
            'name'         => 'Business Titanium',
            'account_type' => 'business',
            'price'        => 999.00,
            'image_path'   => 'designs/titanium.png',
            'is_active'    => true,
        ]);

        $cardOrder = CardOrder::create([
            'user_id'          => $member->id,
            'business_id'      => $business->id,
            'nfc_design_id'    => $design->id,
            'shipping_name'    => $member->name,
            'shipping_address' => '123 Business Blvd',
            'contact_number'   => '09123456789',
            'payment_method'   => 'gcash',
            'payment_status'   => 'paid',
            'amount'           => 999.00,
            'status'           => 'completed',
        ]);

        $this->actingAs($business)
            ->delete(route('dashboard.team.destroy', ['member' => $member->id]));

        $this->assertDatabaseMissing('users', ['id' => $member->id]);
        $this->assertDatabaseHas('card_orders', [
            'id'          => $cardOrder->id,
            'user_id'     => null,
            'business_id' => $business->id,
        ]);
    }

    public function test_product_with_existing_orders_cannot_be_deleted(): void
    {
        $business = User::factory()->create([
            'account_type' => 'business',
            'system_role'  => 'user',
            'nfc_active'   => true,
        ]);

        $product = Product::create([
            'user_id'      => $business->id,
            'name'         => 'Luxury Leather Cardholder',
            'price'        => 750.00,
            'listing_type' => 'product',
            'stock'        => 10,
        ]);

        $order = Order::create([
            'seller_user_id' => $business->id,
            'customer_name'  => 'Jane Doe',
            'customer_email' => 'jane@example.com',
            'payment_method' => 'online',
            'payment_status' => 'paid',
            'order_status'   => 'completed',
            'subtotal'       => 750.00,
            'total'          => 750.00,
        ]);

        OrderItem::create([
            'order_id'      => $order->id,
            'product_id'    => $product->id,
            'product_name'  => $product->name,
            'product_price' => $product->price,
            'quantity'      => 1,
            'line_total'    => 750.00,
        ]);

        $response = $this->actingAs($business)
            ->delete(route('store.destroy', ['product' => $product->id]));

        $response->assertSessionHasErrors(['error']);
        $this->assertDatabaseHas('products', ['id' => $product->id]);
        $this->assertDatabaseHas('order_items', [
            'order_id'   => $order->id,
            'product_id' => $product->id,
        ]);
    }

    public function test_sub_account_can_view_parent_store_orders_in_analytics(): void
    {
        $business = User::factory()->create([
            'account_type' => 'business',
            'system_role'  => 'user',
            'nfc_active'   => true,
        ]);

        $subAccount = User::factory()->create([
            'parent_id'    => $business->id,
            'account_type' => 'business',
            'is_active'    => true,
        ]);

        $order = Order::create([
            'seller_user_id' => $business->id,
            'customer_name'  => 'Customer Alpha',
            'customer_email' => 'alpha@example.com',
            'payment_method' => 'online',
            'payment_status' => 'paid',
            'order_status'   => 'completed',
            'subtotal'       => 1500.00,
            'total'          => 1500.00,
            'created_at'     => now(),
        ]);

        $response = $this->actingAs($subAccount)
            ->get(route('dashboard.analytics'));

        $response->assertOk();
        $response->assertInertia(fn ($page) =>
            $page->component('Dashboard/Analytics')
                ->where('metrics.total_orders', 1)
                ->where('metrics.total_revenue', 1500)
        );
    }
}
