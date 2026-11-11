<?php

namespace Tests\Feature;

use App\Models\Connection;
use App\Models\Message;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ChatTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_can_view_chat_dashboard()
    {
        $user = User::factory()->create([
            'email_verified_at' => now(),
            'nfc_active' => true,
        ]);

        $response = $this->actingAs($user)->get(route('chat.index'));

        $response->assertStatus(200);
        $response->assertInertia(fn ($page) => $page->component('Dashboard/Chat'));
    }

    public function test_user_cannot_message_themselves()
    {
        $user = User::factory()->create([
            'email_verified_at' => now(),
            'nfc_active' => true,
        ]);

        $response = $this->actingAs($user)->postJson(route('chat.store'), [
            'receiver_id' => $user->id,
            'content'     => 'Talking to myself',
        ]);

        $response->assertStatus(422);
        $response->assertJson(['message' => 'You cannot message yourself.']);
    }

    public function test_user_cannot_message_unconnected_user()
    {
        $userA = User::factory()->create(['email_verified_at' => now(), 'nfc_active' => true]);
        $userB = User::factory()->create(['email_verified_at' => now(), 'nfc_active' => true]);

        $response = $this->actingAs($userA)->postJson(route('chat.store'), [
            'receiver_id' => $userB->id,
            'content'     => 'Hello stranger',
        ]);

        $response->assertStatus(403);
        $response->assertJson(['message' => 'You must be connected to send messages to this user.']);
    }

    public function test_connected_users_can_send_and_receive_messages()
    {
        $userA = User::factory()->create(['email_verified_at' => now(), 'nfc_active' => true]);
        $userB = User::factory()->create(['email_verified_at' => now(), 'nfc_active' => true]);

        // Establish connection from A to B
        Connection::create([
            'user_id'           => $userA->id,
            'connected_user_id' => $userB->id,
        ]);

        $response = $this->actingAs($userA)->postJson(route('chat.store'), [
            'receiver_id' => $userB->id,
            'content'     => 'Hey, nice meeting you at the expo!',
        ]);

        $response->assertStatus(200);
        $this->assertDatabaseHas('messages', [
            'sender_id'   => $userA->id,
            'receiver_id' => $userB->id,
            'content'     => 'Hey, nice meeting you at the expo!',
            'is_read'     => false,
        ]);
    }

    public function test_sub_account_and_parent_can_message_without_prior_connection()
    {
        $parent = User::factory()->create([
            'account_type'      => 'business',
            'email_verified_at' => now(),
            'nfc_active'        => true,
        ]);

        $subAccount = User::factory()->create([
            'parent_id'         => $parent->id,
            'email_verified_at' => now(),
            'nfc_active'        => true,
        ]);

        // Sub-account messages parent
        $response1 = $this->actingAs($subAccount)->postJson(route('chat.store'), [
            'receiver_id' => $parent->id,
            'content'     => 'Updated the floor plans for project Alpha.',
        ]);

        $response1->assertStatus(200);

        // Parent messages sub-account
        $response2 = $this->actingAs($parent)->postJson(route('chat.store'), [
            'receiver_id' => $subAccount->id,
            'content'     => 'Great work! Proceed with client presentation.',
        ]);

        $response2->assertStatus(200);
    }

    public function test_fetching_messages_marks_unread_messages_as_read()
    {
        $userA = User::factory()->create(['email_verified_at' => now(), 'nfc_active' => true]);
        $userB = User::factory()->create(['email_verified_at' => now(), 'nfc_active' => true]);

        Connection::create([
            'user_id'           => $userA->id,
            'connected_user_id' => $userB->id,
        ]);

        $message = Message::create([
            'sender_id'   => $userB->id,
            'receiver_id' => $userA->id,
            'content'     => 'Unread message from contact',
            'is_read'     => false,
        ]);

        // User A opens conversation with User B
        $response = $this->actingAs($userA)->getJson(route('chat.show', ['contact' => $userB->id]));

        $response->assertStatus(200);
        $response->assertJsonStructure(['messages', 'has_more']);

        $this->assertDatabaseHas('messages', [
            'id'      => $message->id,
            'is_read' => true,
        ]);
    }

    public function test_admin_can_message_users()
    {
        $admin = User::factory()->create([
            'system_role'       => 'admin',
            'email_verified_at' => now(),
        ]);
        $user = User::factory()->create(['email_verified_at' => now()]);

        $response = $this->actingAs($admin)->postJson(route('chat.store'), [
            'receiver_id' => $user->id,
            'content'     => 'Official system notification from ArhiLikha Support.',
        ]);

        $response->assertStatus(200);
    }

    public function test_customer_can_message_staff_for_customer_support_without_prior_connection()
    {
        $staff = User::factory()->create([
            'system_role'       => 'staff',
            'email_verified_at' => now(),
        ]);
        $customer = User::factory()->create(['email_verified_at' => now()]);

        // Customer messages staff directly for support
        $response = $this->actingAs($customer)->postJson(route('chat.store'), [
            'receiver_id' => $staff->id,
            'content'     => 'Hello Support, I need assistance activating my card.',
        ]);

        $response->assertStatus(200);
        $this->assertDatabaseHas('messages', [
            'sender_id'   => $customer->id,
            'receiver_id' => $staff->id,
            'content'     => 'Hello Support, I need assistance activating my card.',
        ]);
    }

    public function test_staff_user_can_view_and_answer_customer_support_inquiry()
    {
        $staff = User::factory()->create([
            'system_role'       => 'staff',
            'email_verified_at' => now(),
        ]);
        $customer = User::factory()->create(['email_verified_at' => now()]);

        // Customer created an inquiry message
        Message::create([
            'sender_id'   => $customer->id,
            'receiver_id' => $staff->id,
            'content'     => 'Can you help update my business portfolio?',
            'is_read'     => false,
        ]);

        // Staff views customer inquiry
        $showResponse = $this->actingAs($staff)->getJson(route('chat.show', ['contact' => $customer->id]));
        $showResponse->assertStatus(200);
        $showResponse->assertJsonFragment(['content' => 'Can you help update my business portfolio?']);

        // Staff replies to customer
        $replyResponse = $this->actingAs($staff)->postJson(route('chat.store'), [
            'receiver_id' => $customer->id,
            'content'     => 'Hi there! We would be glad to help you update your portfolio.',
        ]);

        $replyResponse->assertStatus(200);
        $this->assertDatabaseHas('messages', [
            'sender_id'   => $staff->id,
            'receiver_id' => $customer->id,
            'content'     => 'Hi there! We would be glad to help you update your portfolio.',
        ]);
    }

    public function test_customer_connections_include_pinned_support_contact()
    {
        $admin = User::factory()->create([
            'system_role'       => 'admin',
            'email_verified_at' => now(),
        ]);
        $customer = User::factory()->create(['email_verified_at' => now()]);

        $response = $this->actingAs($customer)->getJson(route('chat.connections'));
        $response->assertStatus(200);

        $connections = $response->json('connections');
        $this->assertNotEmpty($connections);
        $this->assertTrue($connections[0]['is_support']);
        $this->assertEquals('ArhiLikha Customer Support', $connections[0]['name']);
    }

    public function test_guest_can_submit_public_support_inquiry_without_account()
    {
        $payload = [
            'name'    => 'Juan Guest',
            'email'   => 'guest@example.com',
            'phone'   => '+63 917 123 4567',
            'topic'   => 'Hardware NFC Cards',
            'message' => 'I would like to know if you ship custom matte black cards to Cebu.',
        ];

        $response = $this->postJson(route('support.inquiry.store'), $payload);

        $response->assertStatus(200);
        $response->assertJson([
            'success' => true,
        ]);
        $response->assertJsonStructure(['ticket_number', 'token']);

        $this->assertDatabaseHas('support_inquiries', [
            'name'    => 'Juan Guest',
            'email'   => 'guest@example.com',
            'topic'   => 'Hardware NFC Cards',
            'status'  => 'pending',
        ]);
    }

    public function test_guest_can_view_inquiry_status_via_token()
    {
        $inquiry = \App\Models\SupportInquiry::create([
            'ticket_number' => \App\Models\SupportInquiry::generateTicketNumber(),
            'name'          => 'Maria Visitor',
            'email'         => 'maria@example.com',
            'topic'         => 'General Question',
            'message'       => 'What is the turnaround time for corporate bulk cards?',
            'status'        => 'open',
            'token'         => \Illuminate\Support\Str::random(40),
        ]);

        $response = $this->get(route('support.inquiry.guest', ['token' => $inquiry->token]));

        $response->assertStatus(200);
        $response->assertInertia(fn ($page) => $page
            ->component('Support/GuestInquiryStatus')
            ->has('inquiry')
            ->where('inquiry.ticket_number', $inquiry->ticket_number)
        );
    }

    public function test_staff_can_reply_to_guest_inquiry()
    {
        $staff = User::factory()->create([
            'system_role'       => 'staff',
            'email_verified_at' => now(),
        ]);

        $inquiry = \App\Models\SupportInquiry::create([
            'ticket_number' => \App\Models\SupportInquiry::generateTicketNumber(),
            'name'          => 'Carlos Guest',
            'email'         => 'carlos@example.com',
            'topic'         => 'Order & Delivery',
            'message'       => 'When will my NFC card ship?',
            'status'        => 'open',
            'token'         => \Illuminate\Support\Str::random(40),
        ]);

        $response = $this->actingAs($staff)->postJson(route('admin.support-inquiries.reply', ['inquiry' => $inquiry->id]), [
            'reply'  => 'Hi Carlos! Your order has been produced and will ship tomorrow via DHL Express.',
            'status' => 'resolved',
        ]);

        $response->assertStatus(200);
        $response->assertJson(['success' => true]);

        $this->assertDatabaseHas('support_inquiries', [
            'id'             => $inquiry->id,
            'status'         => 'resolved',
            'replied_by_id'  => $staff->id,
            'staff_reply'    => 'Hi Carlos! Your order has been produced and will ship tomorrow via DHL Express.',
        ]);
    }

    public function test_non_staff_cannot_reply_to_guest_inquiry()
    {
        $customer = User::factory()->create(['email_verified_at' => now()]);
        $inquiry = \App\Models\SupportInquiry::create([
            'ticket_number' => \App\Models\SupportInquiry::generateTicketNumber(),
            'name'          => 'Carlos Guest',
            'email'         => 'carlos@example.com',
            'topic'         => 'Order & Delivery',
            'message'       => 'When will my NFC card ship?',
            'status'        => 'open',
            'token'         => \Illuminate\Support\Str::random(40),
        ]);

        $response = $this->actingAs($customer)->postJson(route('admin.support-inquiries.reply', ['inquiry' => $inquiry->id]), [
            'reply'  => 'Attempting to reply as customer',
            'status' => 'resolved',
        ]);

        $response->assertStatus(403);
    }

    public function test_guest_can_send_live_chat_message_and_poll_messages()
    {
        $inquiry = \App\Models\SupportInquiry::create([
            'ticket_number' => \App\Models\SupportInquiry::generateTicketNumber(),
            'name'          => 'Live Guest',
            'email'         => 'live@example.com',
            'topic'         => 'General',
            'message'       => 'Initial message',
            'status'        => 'open',
            'token'         => \Illuminate\Support\Str::random(40),
        ]);

        // Guest sends follow up
        $postRes = $this->postJson(route('support.inquiry.send_message', ['token' => $inquiry->token]), [
            'message' => 'This is a live follow-up from the guest.',
        ]);

        $postRes->assertStatus(200);
        $postRes->assertJson(['success' => true]);

        // Guest polls messages
        $getRes = $this->getJson(route('support.inquiry.messages', ['token' => $inquiry->token]));
        $getRes->assertStatus(200);
        $getRes->assertJsonStructure([
            'success',
            'status',
            'messages',
        ]);
        $this->assertCount(1, $getRes->json('messages'));
    }

    public function test_staff_can_close_inquiry_and_guest_can_rate_experience()
    {
        $staff = User::factory()->create([
            'system_role'       => 'staff',
            'email_verified_at' => now(),
        ]);

        $inquiry = \App\Models\SupportInquiry::create([
            'ticket_number' => \App\Models\SupportInquiry::generateTicketNumber(),
            'name'          => 'Rating Guest',
            'email'         => 'rate@example.com',
            'topic'         => 'Billing',
            'message'       => 'Need receipt',
            'status'        => 'open',
            'token'         => \Illuminate\Support\Str::random(40),
        ]);

        // Staff closes the inquiry
        $closeRes = $this->actingAs($staff)->postJson(route('admin.support-inquiries.close', ['inquiry' => $inquiry->id]));
        $closeRes->assertStatus(200);
        $closeRes->assertJson(['success' => true]);

        $this->assertDatabaseHas('support_inquiries', [
            'id'            => $inquiry->id,
            'status'        => 'closed',
            'closed_by_id'  => $staff->id,
        ]);

        // Guest submits 5-star rating with feedback
        $rateRes = $this->postJson(route('support.inquiry.rate', ['token' => $inquiry->token]), [
            'rating'          => 5,
            'rating_feedback' => 'Incredible support specialist! Handled my request in 2 minutes.',
        ]);

        $rateRes->assertStatus(200);
        $rateRes->assertJson(['success' => true, 'rating' => 5]);

        $this->assertDatabaseHas('support_inquiries', [
            'id'              => $inquiry->id,
            'rating'          => 5,
            'rating_feedback' => 'Incredible support specialist! Handled my request in 2 minutes.',
        ]);
    }

    public function test_staff_ratings_report_is_accessible_to_staff()
    {
        $staff = User::factory()->create([
            'system_role'       => 'admin',
            'email_verified_at' => now(),
        ]);

        $res = $this->actingAs($staff)->get(route('admin.support.ratings'));
        $res->assertStatus(200);
        $res->assertInertia(fn ($page) => $page
            ->component('Admin/SupportRatings')
            ->has('metrics')
            ->has('staff_stats')
            ->has('recent_feedbacks')
        );
    }
}
