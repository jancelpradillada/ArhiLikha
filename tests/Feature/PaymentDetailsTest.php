<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PaymentDetailsTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutMiddleware(\Illuminate\Foundation\Http\Middleware\ValidateCsrfToken::class);
    }

    public function test_user_can_save_payment_details_with_empty_label(): void
    {
        $user = User::factory()->create([
            'account_type' => 'personal',
        ]);

        $payload = [
            'payment_details' => [
                [
                    'id'             => 'uuid-1',
                    'label'          => '',
                    'bank_name'      => 'GCash',
                    'account_number' => '09650760016',
                    'qr_image_url'   => 'http://localhost:8000/storage/bank_qr/1/uuid-1.png',
                ],
                [
                    'id'             => 'uuid-2',
                    'label'          => '',
                    'bank_name'      => 'Maya',
                    'account_number' => '4456646464',
                    'qr_image_url'   => 'http://localhost:8000/storage/bank_qr/1/uuid-2.png',
                ],
            ],
        ];

        $response = $this->actingAs($user)->patchJson('/profile/payment-details', $payload);

        $response->assertOk();
        $response->assertJson(['success' => true]);

        $fresh = $user->fresh();
        $this->assertCount(2, $fresh->payment_details);
        $this->assertEquals('GCash', $fresh->payment_details[0]['label']);
        $this->assertEquals('GCash', $fresh->payment_details[0]['bank_name']);
        $this->assertEquals('Maya', $fresh->payment_details[1]['label']);
        $this->assertEquals('Maya', $fresh->payment_details[1]['bank_name']);
    }

    public function test_user_can_clear_all_payment_details(): void
    {
        $user = User::factory()->create([
            'account_type' => 'personal',
            'payment_details' => [
                ['id' => 'old-1', 'label' => 'BDO', 'bank_name' => 'BDO', 'account_number' => '123'],
            ],
        ]);

        $response = $this->actingAs($user)->patchJson('/profile/payment-details', [
            'payment_details' => [],
        ]);

        $response->assertOk();
        $this->assertEmpty($user->fresh()->payment_details);
    }
}
