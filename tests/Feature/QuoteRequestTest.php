<?php

namespace Tests\Feature;

use App\Models\Product;
use App\Models\QuoteRequest;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class QuoteRequestTest extends TestCase
{
    use RefreshDatabase;

    public function test_public_user_can_submit_quote_request()
    {
        $seller = User::factory()->create(['username' => 'quoteseller', 'nfc_active' => true]);

        $product = Product::create([
            'user_id'           => $seller->id,
            'name'              => 'Custom Web Design',
            'price'             => 0,
            'is_price_variable' => true,
            'listing_type'      => 'service',
        ]);

        $response = $this->post(route('public.store.quote.store', ['username' => 'quoteseller', 'productId' => $product->id]), [
            'customer_name'  => 'Client Corp',
            'customer_email' => 'client@corp.com',
            'customer_phone' => '1234567890',
            'requirements'   => 'Need a 5 page custom website',
        ]);

        $response->assertStatus(201);
        $this->assertDatabaseHas('quote_requests', [
            'seller_user_id' => $seller->id,
            'product_id'     => $product->id,
            'customer_name'  => 'Client Corp',
        ]);
    }

    public function test_seller_can_convert_quote_to_order()
    {
        $seller = User::factory()->create(['username' => 'quoteseller2', 'nfc_active' => true]);

        $product = Product::create([
            'user_id'           => $seller->id,
            'name'              => '3D Printing Service',
            'price'             => 0,
            'is_price_variable' => true,
            'listing_type'      => 'service',
        ]);

        $quote = QuoteRequest::create([
            'seller_user_id' => $seller->id,
            'product_id'     => $product->id,
            'customer_name'  => 'Maker',
            'customer_email' => 'maker@example.com',
            'requirements'   => 'Print 10 prototype parts',
            'status'         => 'pending',
        ]);

        $this->actingAs($seller);
        $response = $this->post(route('dashboard.quotes.convert', ['quoteRequest' => $quote->id]), [
            'quoted_price' => 2500,
        ]);

        $response->assertRedirect(route('dashboard.orders.index'));
        $this->assertEquals('closed', $quote->fresh()->status);
        $this->assertDatabaseHas('orders', [
            'seller_user_id' => $seller->id,
            'customer_name'  => 'Maker',
            'total'          => 2500,
        ]);
    }
}
