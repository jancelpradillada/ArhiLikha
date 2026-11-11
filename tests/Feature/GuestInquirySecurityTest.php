<?php

namespace Tests\Feature;

use App\Models\SupportInquiry;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class GuestInquirySecurityTest extends TestCase
{
    use RefreshDatabase;

    public function test_staff_cannot_access_guest_inquiry_view_and_is_redirected_to_support_desk(): void
    {
        $staff = User::factory()->create([
            'system_role' => 'staff',
        ]);

        $inquiry = SupportInquiry::create([
            'ticket_number' => 'INQ-SEC-0001',
            'name'          => 'Guest Customer',
            'email'         => 'guest@example.com',
            'topic'         => 'General Inquiry',
            'message'       => 'Hello from guest',
            'status'        => 'in_progress',
            'token'         => 'secret_token_12345',
        ]);

        $response = $this->actingAs($staff)->get('/inquiry/' . $inquiry->token);

        $response->assertRedirect(route('chat.index', ['support' => 1]));
    }

    public function test_staff_cannot_post_messages_as_guest(): void
    {
        $staff = User::factory()->create([
            'system_role' => 'staff',
        ]);

        $inquiry = SupportInquiry::create([
            'ticket_number' => 'INQ-SEC-0002',
            'name'          => 'Guest Customer',
            'email'         => 'guest@example.com',
            'topic'         => 'General Inquiry',
            'message'       => 'Hello from guest',
            'status'        => 'in_progress',
            'token'         => 'secret_token_67890',
        ]);

        $response = $this->actingAs($staff)->postJson('/api/inquiry/' . $inquiry->token . '/messages', [
            'message' => 'Sneaky message from staff disguised as guest',
        ]);

        $response->assertStatus(403);
        $response->assertJson([
            'success' => false,
        ]);
    }

    public function test_unauthenticated_guest_can_access_view_and_post_messages(): void
    {
        $inquiry = SupportInquiry::create([
            'ticket_number' => 'INQ-SEC-0003',
            'name'          => 'Real Guest',
            'email'         => 'realguest@example.com',
            'topic'         => 'General Inquiry',
            'message'       => 'Help me please',
            'status'        => 'in_progress',
            'token'         => 'secret_token_guest',
        ]);

        $viewResponse = $this->get('/inquiry/' . $inquiry->token);
        $viewResponse->assertOk();

        $postResponse = $this->postJson('/api/inquiry/' . $inquiry->token . '/messages', [
            'message' => 'Real guest message reply',
        ]);
        $postResponse->assertOk();
        $this->assertDatabaseHas('support_inquiry_messages', [
            'support_inquiry_id' => $inquiry->id,
            'sender_type'        => 'guest',
            'message'            => 'Real guest message reply',
        ]);
    }
}
