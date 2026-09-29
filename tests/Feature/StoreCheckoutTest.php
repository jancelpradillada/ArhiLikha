<?php

namespace Tests\Feature;

use App\Models\Order;
use App\Models\Product;
use App\Models\ProductVariantCombination;
use App\Models\Promotion;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class StoreCheckoutTest extends TestCase
{
    use RefreshDatabase;

    public function test_can_place_order_and_reduce_stock()
    {
        $seller = User::factory()->create([
            'username'     => 'sellerjohn',
            'nfc_active'   => true,
            'account_type' => 'business',
        ]);

        $product = Product::create([
            'user_id'           => $seller->id,
            'name'              => 'Custom NFC Card',
            'price'             => 500,
            'stock'             => 10,
            'listing_type'      => 'product',
            'is_price_variable' => false,
        ]);

        $response = $this->post(route('public.store.order.place', ['username' => 'sellerjohn']), [
            'customer_name'  => 'Jane Doe',
            'customer_email' => 'jane@example.com',
            'payment_method' => 'online',
            'items'          => [
                [
                    'id'       => $product->id,
                    'quantity' => 2,
                ],
            ],
        ]);

        $response->assertRedirect();
        $this->assertDatabaseHas('orders', [
            'seller_user_id' => $seller->id,
            'customer_name'  => 'Jane Doe',
            'subtotal'       => 1000,
            'total'          => 1000,
        ]);

        $this->assertEquals(8, $product->fresh()->stock);
    }

    public function test_can_place_order_with_variant_and_reduce_variant_stock()
    {
        $seller = User::factory()->create([
            'username'     => 'sellermary',
            'nfc_active'   => true,
            'account_type' => 'business',
        ]);

        $product = Product::create([
            'user_id'           => $seller->id,
            'name'              => 'T-Shirt',
            'price'             => 300,
            'stock'             => null,
            'listing_type'      => 'product',
            'is_price_variable' => false,
        ]);

        $combo = ProductVariantCombination::create([
            'product_id'  => $product->id,
            'combination' => ['Size' => 'L', 'Color' => 'Blue'],
            'price'       => 350,
            'stock'       => 5,
        ]);

        $response = $this->post(route('public.store.order.place', ['username' => 'sellermary']), [
            'customer_name'  => 'Bob Smith',
            'customer_email' => 'bob@example.com',
            'payment_method' => 'online',
            'items'          => [
                [
                    'id'                => $product->id,
                    'quantity'          => 3,
                    'selected_variants' => ['Size' => 'L', 'Color' => 'Blue'],
                ],
            ],
        ]);

        $response->assertRedirect();
        $this->assertEquals(2, $combo->fresh()->stock);
    }

    public function test_cancelling_order_restores_variant_stock()
    {
        $seller = User::factory()->create([
            'username'     => 'sellerbob',
            'nfc_active'   => true,
            'account_type' => 'business',
        ]);

        $product = Product::create([
            'user_id'           => $seller->id,
            'name'              => 'Hoodie',
            'price'             => 800,
            'stock'             => null,
            'listing_type'      => 'product',
            'is_price_variable' => false,
        ]);

        $combo = ProductVariantCombination::create([
            'product_id'  => $product->id,
            'combination' => ['Size' => 'XL'],
            'price'       => 850,
            'stock'       => 4,
        ]);

        $order = Order::create([
            'seller_user_id' => $seller->id,
            'customer_name'  => 'Alice',
            'customer_email' => 'alice@example.com',
            'payment_method' => 'online',
            'payment_status' => 'pending',
            'order_status'   => 'pending',
            'subtotal'       => 850,
            'total'          => 850,
        ]);

        $order->items()->create([
            'product_id'        => $product->id,
            'product_name'      => $product->name,
            'product_price'     => 850,
            'quantity'          => 2,
            'line_total'        => 1700,
            'selected_variants' => ['Size' => 'XL'],
        ]);

        $this->actingAs($seller);
        $response = $this->patch(route('dashboard.orders.update', ['order' => $order->id]), [
            'order_status' => 'cancelled',
        ]);

        $response->assertRedirect();
        $this->assertEquals(6, $combo->fresh()->stock);
    }

    public function test_checkout_fails_with_invalid_promo_code()
    {
        $seller = User::factory()->create([
            'username'     => 'sellerpromo',
            'nfc_active'   => true,
            'account_type' => 'business',
        ]);

        $product = Product::create([
            'user_id'           => $seller->id,
            'name'              => 'Digital Guide',
            'price'             => 200,
            'stock'             => 10,
            'listing_type'      => 'product',
            'is_price_variable' => false,
        ]);

        $response = $this->post(route('public.store.order.place', ['username' => 'sellerpromo']), [
            'customer_name'  => 'Dave',
            'customer_email' => 'dave@example.com',
            'payment_method' => 'online',
            'promo_code'     => 'EXPIRED50',
            'items'          => [
                [
                    'id'       => $product->id,
                    'quantity' => 1,
                ],
            ],
        ]);

        $response->assertSessionHasErrors(['promo_code']);
    }

    public function test_checkout_succeeds_with_valid_promo_code()
    {
        $seller = User::factory()->create([
            'username'     => 'sellerpromosuccess',
            'nfc_active'   => true,
            'account_type' => 'business',
        ]);

        $product = Product::create([
            'user_id'           => $seller->id,
            'name'              => 'E-Book',
            'price'             => 400,
            'stock'             => 10,
            'listing_type'      => 'product',
            'is_price_variable' => false,
        ]);

        Promotion::create([
            'title'          => '50 Off',
            'code'           => 'DISCOUNT50',
            'is_active'      => true,
            'discount_type'  => 'fixed',
            'discount_value' => 50,
        ]);

        $response = $this->post(route('public.store.order.place', ['username' => 'sellerpromosuccess']), [
            'customer_name'  => 'Eve',
            'customer_email' => 'eve@example.com',
            'payment_method' => 'online',
            'promo_code'     => 'DISCOUNT50',
            'items'          => [
                [
                    'id'       => $product->id,
                    'quantity' => 1,
                ],
            ],
        ]);

        $response->assertRedirect();
        $this->assertDatabaseHas('orders', [
            'subtotal'        => 400,
            'discount_amount' => 50,
            'total'           => 350,
        ]);
    }

    public function test_personal_account_cannot_access_seller_store_dashboard()
    {
        $personalUser = User::factory()->create([
            'account_type' => 'personal',
        ]);

        $this->actingAs($personalUser);

        $response = $this->get(route('store.index'));
        $response->assertStatus(403);

        $orderResponse = $this->get(route('dashboard.orders.index'));
        $orderResponse->assertStatus(403);

        $quoteResponse = $this->get(route('dashboard.quotes.index'));
        $quoteResponse->assertStatus(403);
    }

    public function test_personal_account_cannot_have_public_store()
    {
        $personalUser = User::factory()->create([
            'username'     => 'personaluser',
            'account_type' => 'personal',
            'nfc_active'   => true,
        ]);

        $response = $this->get(route('public.store', ['username' => 'personaluser']));
        $response->assertStatus(404);

        $checkoutResponse = $this->get(route('public.store.checkout', ['username' => 'personaluser']));
        $checkoutResponse->assertStatus(404);
    }

    public function test_personal_account_can_purchase_from_business_store_and_view_in_purchases()
    {
        $businessSeller = User::factory()->create([
            'username'     => 'bizstore',
            'account_type' => 'business',
            'nfc_active'   => true,
        ]);

        $product = Product::create([
            'user_id'           => $businessSeller->id,
            'name'              => 'Design Package',
            'price'             => 1500,
            'stock'             => 5,
            'listing_type'      => 'product',
            'is_price_variable' => false,
        ]);

        $personalBuyer = User::factory()->create([
            'name'         => 'Personal Buyer',
            'email'        => 'personalbuyer@example.com',
            'account_type' => 'personal',
        ]);

        $this->actingAs($personalBuyer);

        // Place order as personal buyer
        $response = $this->post(route('public.store.order.place', ['username' => 'bizstore']), [
            'customer_name'  => $personalBuyer->name,
            'customer_email' => $personalBuyer->email,
            'payment_method' => 'online',
            'items'          => [
                [
                    'id'       => $product->id,
                    'quantity' => 1,
                ],
            ],
        ]);

        $response->assertRedirect();
        $this->assertDatabaseHas('orders', [
            'seller_user_id' => $businessSeller->id,
            'buyer_user_id'  => $personalBuyer->id,
            'total'          => 1500,
        ]);

        // Personal buyer can view their purchases
        $purchasesResponse = $this->get(route('purchases.index'));
        $purchasesResponse->assertStatus(200);
    }
}
