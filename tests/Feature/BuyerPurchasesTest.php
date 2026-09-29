<?php

namespace Tests\Feature;

use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\ProductVariantCombination;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class BuyerPurchasesTest extends TestCase
{
    use RefreshDatabase;

    public function test_authenticated_buyer_has_orders_linked_to_account()
    {
        $seller = User::factory()->create([
            'username'     => 'techstore',
            'nfc_active'   => true,
            'account_type' => 'business',
        ]);

        $buyer = User::factory()->create([
            'name'  => 'Alice Buyer',
            'email' => 'alice@example.com',
        ]);

        $product = Product::create([
            'user_id'           => $seller->id,
            'name'              => 'Smart NFC Tag',
            'price'             => 250,
            'stock'             => 15,
            'listing_type'      => 'product',
            'is_price_variable' => false,
        ]);

        $response = $this->actingAs($buyer)->post(route('public.store.order.place', ['username' => 'techstore']), [
            'customer_name'    => 'Alice Buyer',
            'customer_email'   => 'alice@example.com',
            'customer_phone'   => '09123456789',
            'shipping_address' => '123 Main St, Manila',
            'payment_method'   => 'cod',
            'items'            => [
                [
                    'id'       => $product->id,
                    'quantity' => 2,
                ],
            ],
        ]);

        $response->assertRedirect();
        $this->assertDatabaseHas('orders', [
            'seller_user_id' => $seller->id,
            'buyer_user_id'  => $buyer->id,
            'customer_email' => 'alice@example.com',
            'total'          => 500,
        ]);
    }

    public function test_buyer_can_view_purchases_on_dashboard()
    {
        $seller = User::factory()->create(['username' => 'craftshop', 'nfc_active' => true]);
        $buyer = User::factory()->create(['email' => 'buyer@test.com']);

        $order = Order::create([
            'seller_user_id' => $seller->id,
            'buyer_user_id'  => $buyer->id,
            'customer_name'  => 'Buyer One',
            'customer_email' => 'buyer@test.com',
            'payment_method' => 'cod',
            'payment_status' => 'pending',
            'order_status'   => 'pending',
            'subtotal'       => 300,
            'total'          => 300,
        ]);

        $response = $this->actingAs($buyer)->get(route('purchases.index'));
        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->component('Dashboard/Purchases')
            ->has('purchases.data', 1)
            ->where('purchases.data.0.id', $order->id)
        );
    }

    public function test_buyer_can_see_past_guest_orders_matching_their_email()
    {
        $seller = User::factory()->create(['username' => 'vintagestore', 'nfc_active' => true]);
        
        // Order placed before buyer registered / logged in (buyer_user_id is null)
        $order = Order::create([
            'seller_user_id' => $seller->id,
            'buyer_user_id'  => null,
            'customer_name'  => 'Guest Alice',
            'customer_email' => 'guestalice@example.com',
            'payment_method' => 'cod',
            'payment_status' => 'pending',
            'order_status'   => 'pending',
            'subtotal'       => 450,
            'total'          => 450,
        ]);

        // User logs in with that email
        $registeredUser = User::factory()->create([
            'email' => 'guestalice@example.com',
        ]);

        $response = $this->actingAs($registeredUser)->get(route('purchases.index'));
        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->component('Dashboard/Purchases')
            ->has('purchases.data', 1)
            ->where('purchases.data.0.id', $order->id)
        );
    }

    public function test_buyer_can_cancel_pending_order_and_stock_is_restored()
    {
        $seller = User::factory()->create(['username' => 'gadgethub', 'nfc_active' => true]);
        $buyer  = User::factory()->create(['email' => 'canceltester@example.com']);

        $product = Product::create([
            'user_id'           => $seller->id,
            'name'              => 'Wireless Charger',
            'price'             => 600,
            'stock'             => 7, // Stock after ordering 3 from initial 10
            'listing_type'      => 'product',
            'is_price_variable' => false,
        ]);

        $order = Order::create([
            'seller_user_id' => $seller->id,
            'buyer_user_id'  => $buyer->id,
            'customer_name'  => 'Cancel Tester',
            'customer_email' => 'canceltester@example.com',
            'payment_method' => 'cod',
            'payment_status' => 'pending',
            'order_status'   => 'pending',
            'subtotal'       => 1800,
            'total'          => 1800,
        ]);

        OrderItem::create([
            'order_id'          => $order->id,
            'product_id'        => $product->id,
            'product_name'      => $product->name,
            'product_price'     => 600,
            'quantity'          => 3,
            'line_total'        => 1800,
            'is_price_variable' => false,
        ]);

        $response = $this->actingAs($buyer)->post(route('purchases.cancel', $order->id));
        $response->assertRedirect();

        $this->assertEquals('cancelled', $order->fresh()->order_status);
        $this->assertEquals(10, $product->fresh()->stock); // Stock restored from 7 to 10
    }

    public function test_buyer_cannot_cancel_shipped_order()
    {
        $seller = User::factory()->create(['username' => 'shippedseller', 'nfc_active' => true]);
        $buyer  = User::factory()->create(['email' => 'shippedbuyer@example.com']);

        $order = Order::create([
            'seller_user_id' => $seller->id,
            'buyer_user_id'  => $buyer->id,
            'customer_name'  => 'Shipped Buyer',
            'customer_email' => 'shippedbuyer@example.com',
            'payment_method' => 'cod',
            'payment_status' => 'paid',
            'order_status'   => 'shipped', // Already shipped
            'subtotal'       => 500,
            'total'          => 500,
        ]);

        $response = $this->actingAs($buyer)->post(route('purchases.cancel', $order->id));
        $response->assertSessionHas('error');
        $this->assertEquals('shipped', $order->fresh()->order_status);
    }

    public function test_buyer_cannot_cancel_another_users_order()
    {
        $seller = User::factory()->create(['username' => 'secureseller', 'nfc_active' => true]);
        $buyer1 = User::factory()->create(['email' => 'user1@example.com']);
        $buyer2 = User::factory()->create(['email' => 'user2@example.com']);

        $order = Order::create([
            'seller_user_id' => $seller->id,
            'buyer_user_id'  => $buyer1->id,
            'customer_name'  => 'User One',
            'customer_email' => 'user1@example.com',
            'payment_method' => 'cod',
            'payment_status' => 'pending',
            'order_status'   => 'pending',
            'subtotal'       => 200,
            'total'          => 200,
        ]);

        // Buyer 2 attempts to cancel Buyer 1's order
        $response = $this->actingAs($buyer2)->post(route('purchases.cancel', $order->id));
        $response->assertForbidden();
        $this->assertEquals('pending', $order->fresh()->order_status);
    }
}
