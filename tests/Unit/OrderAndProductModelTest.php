<?php

namespace Tests\Unit;

use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\ProductVariantCombination;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class OrderAndProductModelTest extends TestCase
{
    use RefreshDatabase;

    public function test_order_automatically_generates_uuid_token_on_creation()
    {
        $seller = User::factory()->create();

        $order = Order::create([
            'seller_user_id' => $seller->id,
            'customer_name'  => 'Test Buyer',
            'customer_email' => 'buyer@test.com',
            'subtotal'       => 1000,
            'total'          => 1000,
            'payment_status' => 'pending',
            'order_status'   => 'pending',
        ]);

        $this->assertNotEmpty($order->token);
        $this->assertMatchesRegularExpression('/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i', $order->token);
    }

    public function test_product_has_variants_attribute()
    {
        $seller = User::factory()->create();

        $product = Product::create([
            'user_id' => $seller->id,
            'name'    => 'Drafting Desk',
            'price'   => 5000,
            'stock'   => 10,
        ]);

        $this->assertFalse($product->has_variants);

        ProductVariantCombination::create([
            'product_id'  => $product->id,
            'combination' => ['Finish' => 'Walnut'],
            'price'       => 5500,
            'stock'       => 5,
        ]);

        $this->assertTrue($product->fresh()->has_variants);
    }

    public function test_product_variant_combination_stock_helpers()
    {
        $seller = User::factory()->create();

        $product = Product::create([
            'user_id' => $seller->id,
            'name'    => 'Architecture Pen Set',
            'price'   => 1200,
        ]);

        $combo = ProductVariantCombination::create([
            'product_id'  => $product->id,
            'combination' => ['Color' => 'Gold', 'Nib' => 'Fine'],
            'price'       => 1400,
            'stock'       => 3,
        ]);

        $this->assertTrue($combo->isInStock(1));
        $this->assertTrue($combo->isInStock(3));
        $this->assertFalse($combo->isInStock(4));

        // Test finding selection
        $found = ProductVariantCombination::findForSelection($product->id, ['Color' => 'Gold', 'Nib' => 'Fine']);
        $this->assertNotNull($found);
        $this->assertEquals($combo->id, $found->id);

        $notFound = ProductVariantCombination::findForSelection($product->id, ['Color' => 'Silver', 'Nib' => 'Bold']);
        $this->assertNull($notFound);
    }
}
