<?php

namespace Tests\Feature;

use App\Models\Product;
use App\Models\ProductReview;
use App\Models\StoreReport;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Tests\TestCase;

class ProductReviewAndReportTest extends TestCase
{
    use RefreshDatabase;

    public function test_customer_can_submit_product_review()
    {
        $seller = User::factory()->create([
            'username'   => 'designshop',
            'nfc_active' => true,
        ]);

        $product = Product::create([
            'user_id' => $seller->id,
            'name'    => 'Architectural Model Kit',
            'price'   => 1500,
        ]);

        $response = $this->postJson(route('public.store.reviews.store', [
            'username'  => 'designshop',
            'productId' => $product->id,
        ]), [
            'reviewer_name'  => 'Carlos Reviewer',
            'reviewer_email' => 'carlos@reviewer.com',
            'rating'         => 5,
            'comment'        => 'Exceptional craftsmanship and precision scale.',
        ]);

        $response->assertStatus(201);
        $response->assertJson([
            'message' => 'Review submitted successfully!',
            'review'  => [
                'reviewer_name' => 'Carlos Reviewer',
                'rating'        => 5,
                'comment'       => 'Exceptional craftsmanship and precision scale.',
            ],
        ]);

        $this->assertDatabaseHas('product_reviews', [
            'product_id'     => $product->id,
            'reviewer_name'  => 'Carlos Reviewer',
            'reviewer_email' => 'carlos@reviewer.com',
            'rating'         => 5,
        ]);
    }

    public function test_review_requires_valid_rating_between_1_and_5()
    {
        $seller = User::factory()->create(['username' => 'designshop2', 'nfc_active' => true]);

        $product = Product::create([
            'user_id' => $seller->id,
            'name'    => 'Drafting Ruler',
            'price'   => 250,
        ]);

        // Rating above 5
        $response = $this->postJson(route('public.store.reviews.store', [
            'username'  => 'designshop2',
            'productId' => $product->id,
        ]), [
            'reviewer_name'  => 'Tester',
            'reviewer_email' => 'tester@test.com',
            'rating'         => 6,
        ]);

        $response->assertStatus(422);
        $response->assertJsonValidationErrors(['rating']);
    }

    public function test_reviews_can_be_retrieved_with_pagination()
    {
        $seller = User::factory()->create(['username' => 'designshop3', 'nfc_active' => true]);

        $product = Product::create([
            'user_id' => $seller->id,
            'name'    => 'Laser Cut Plan',
            'price'   => 800,
        ]);

        ProductReview::create([
            'product_id'     => $product->id,
            'reviewer_name'  => 'Buyer 1',
            'reviewer_email' => 'buyer1@test.com',
            'rating'         => 4,
            'comment'        => 'Good quality',
        ]);

        $response = $this->getJson(route('public.store.reviews.index', [
            'username'  => 'designshop3',
            'productId' => $product->id,
        ]));

        $response->assertStatus(200);
        $response->assertJsonStructure([
            'data' => [
                '*' => ['id', 'reviewer_name', 'rating', 'comment', 'created_at']
            ],
        ]);
        $this->assertCount(1, $response->json('data'));
    }

    public function test_visitor_can_submit_store_issue_report()
    {
        Notification::fake();

        $seller = User::factory()->create([
            'username'   => 'reportableseller',
            'nfc_active' => true,
        ]);

        $response = $this->post(route('public.store.report.store', ['username' => 'reportableseller']), [
            'reporter_name'  => 'Concerned Buyer',
            'reporter_email' => 'buyer@concern.com',
            'reason'         => 'Damaged Delivery',
            'details'        => 'Item arrived with cracked casing and missing hardware.',
        ]);

        $response->assertRedirect();
        $response->assertSessionHas('message');

        $this->assertDatabaseHas('store_reports', [
            'seller_user_id' => $seller->id,
            'reporter_name'  => 'Concerned Buyer',
            'reporter_email' => 'buyer@concern.com',
            'reason'         => 'Damaged Delivery',
            'status'         => 'pending',
        ]);
    }

    public function test_store_report_requires_reason_and_details()
    {
        $seller = User::factory()->create(['username' => 'reportableseller2', 'nfc_active' => true]);

        $response = $this->post(route('public.store.report.store', ['username' => 'reportableseller2']), [
            'reporter_name'  => 'Buyer',
            'reporter_email' => 'buyer@test.com',
            // Missing reason and details
        ]);

        $response->assertSessionHasErrors(['reason', 'details']);
    }
}
