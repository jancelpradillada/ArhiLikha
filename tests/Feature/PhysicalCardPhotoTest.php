<?php

namespace Tests\Feature;

use App\Models\CardOrder;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class PhysicalCardPhotoTest extends TestCase
{
    use RefreshDatabase;

    public function test_non_admin_cannot_upload_or_delete_physical_card_photo()
    {
        $user = User::factory()->create(['system_role' => 'user']);
        $cardOrder = CardOrder::create([
            'user_id' => $user->id,
            'status' => 'completed',
            'payment_status' => 'paid',
            'shipping_name' => 'John Doe',
            'shipping_address' => 'Sample St, Manila',
            'contact_number' => '09123456789',
        ]);

        Storage::fake('public');
        $file = UploadedFile::fake()->image('card.jpg');

        $response = $this->actingAs($user)->post("/admin/card-orders/{$cardOrder->id}/photo", [
            'photo' => $file,
        ]);
        $response->assertForbidden();

        $response = $this->actingAs($user)->delete("/admin/card-orders/{$cardOrder->id}/photo");
        $response->assertForbidden();
    }

    public function test_admin_can_upload_physical_card_photo_and_sync_with_user_profile()
    {
        Storage::fake('public');

        $admin = User::factory()->create(['system_role' => 'admin']);
        $cardholder = User::factory()->create([
            'system_role' => 'user',
            'profile_data' => ['tagline' => 'Designer'],
        ]);

        $cardOrder = CardOrder::create([
            'user_id' => $cardholder->id,
            'status' => 'completed',
            'payment_status' => 'paid',
            'shipping_name' => 'Jane Cardholder',
            'shipping_address' => '123 Tech Lane, Makati',
            'contact_number' => '09123456789',
        ]);

        $file = UploadedFile::fake()->image('physical_card.png', 800, 500);

        $response = $this->actingAs($admin)->post("/admin/card-orders/{$cardOrder->id}/photo", [
            'card_photo' => $file,
        ]);

        $response->assertRedirect();
        $response->assertSessionHas('success');

        $cardOrder->refresh();
        $cardholder->refresh();

        $this->assertNotNull($cardOrder->physical_card_photo_path);
        Storage::disk('public')->assertExists($cardOrder->physical_card_photo_path);

        $this->assertEquals('/storage/' . $cardOrder->physical_card_photo_path, $cardholder->profile_data['physical_card_photo']);
        $this->assertEquals('Designer', $cardholder->profile_data['tagline']);

        // Check that Dashboard overview receives the photo
        $dashResponse = $this->actingAs($cardholder)->get('/dashboard');
        $dashResponse->assertOk();
        $dashResponse->assertInertia(fn ($page) => 
            $page->component('Dashboard/Index')
                ->has('latest_order')
                ->where('latest_order.physical_card_photo_path', $cardOrder->physical_card_photo_path)
                ->where('profile_data.physical_card_photo', '/storage/' . $cardOrder->physical_card_photo_path)
        );
    }

    public function test_admin_can_delete_physical_card_photo()
    {
        Storage::fake('public');

        $admin = User::factory()->create(['system_role' => 'admin']);
        $cardholder = User::factory()->create([
            'system_role' => 'user',
            'profile_data' => ['physical_card_photo' => 'physical_cards/existing.jpg'],
        ]);

        Storage::disk('public')->put('physical_cards/existing.jpg', 'fake-image-content');

        $cardOrder = CardOrder::create([
            'user_id' => $cardholder->id,
            'status' => 'completed',
            'payment_status' => 'paid',
            'physical_card_photo_path' => 'physical_cards/existing.jpg',
            'shipping_name' => 'Jane Cardholder',
            'shipping_address' => '123 Tech Lane, Makati',
            'contact_number' => '09123456789',
        ]);

        $response = $this->actingAs($admin)->delete("/admin/card-orders/{$cardOrder->id}/photo");

        $response->assertRedirect();
        $response->assertSessionHas('success');

        $cardOrder->refresh();
        $cardholder->refresh();

        $this->assertNull($cardOrder->physical_card_photo_path);
        $this->assertNull($cardholder->profile_data['physical_card_photo'] ?? null);
        Storage::disk('public')->assertMissing('physical_cards/existing.jpg');
    }
}
