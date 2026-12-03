<?php

namespace Tests\Feature;

use App\Models\CardActivationLog;
use App\Models\CardOrder;
use App\Models\NfcCard;
use App\Models\User;
use App\Services\CardActivationService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CardActivationTest extends TestCase
{
    use RefreshDatabase;

    public function test_1_customer_can_access_activation_page_with_valid_token()
    {
        $user = User::factory()->create();
        $token = NfcCard::generateSecureToken();
        $card = NfcCard::create([
            'card_uid' => NfcCard::generateCardUid(),
            'user_id' => $user->id,
            'activation_token' => $token,
            'activation_token_hash' => hash('sha256', $token),
            'status' => NfcCard::STATUS_AWAITING_ACTIVATION,
            'card_label' => 'ArhiLikha Signature Black',
        ]);

        $response = $this->actingAs($user)->get(route('card.activate.show', ['token' => $token]));

        $response->assertStatus(200);
        $response->assertInertia(
            fn($page) => $page
                ->component('ActivateCard')
                ->where('status', 'ready')
                ->where('token', $token)
                ->where('card_label', 'ArhiLikha Signature Black')
        );
    }

    public function test_2_invalid_token_is_rejected()
    {
        $response = $this->get(route('card.activate.show', ['token' => 'NON-EXISTENT-SECURE-TOKEN']));

        $response->assertStatus(200);
        $response->assertInertia(
            fn($page) => $page
                ->component('ActivateCard')
                ->where('status', 'invalid')
        );
    }

    public function test_3_unauthenticated_customer_shows_sign_in_required()
    {
        $token = NfcCard::generateSecureToken();
        NfcCard::create([
            'card_uid' => NfcCard::generateCardUid(),
            'activation_token' => $token,
            'activation_token_hash' => hash('sha256', $token),
            'status' => NfcCard::STATUS_AWAITING_ACTIVATION,
        ]);

        $response = $this->get(route('card.activate.show', ['token' => $token]));

        $response->assertStatus(200);
        $response->assertInertia(
            fn($page) => $page
                ->component('ActivateCard')
                ->where('status', 'sign_in_required')
        );

        // Attempting to post activation while unauthenticated redirects to login
        $postResponse = $this->post(route('card.activate.confirm', ['token' => $token]));
        $postResponse->assertRedirect(route('login') . '?activate=' . urlencode($token));
        $this->assertEquals($token, session('pending_activation_code'));
    }

    public function test_4_correct_customer_can_activate_card_and_creates_audit_record()
    {
        $user = User::factory()->create(['nfc_active' => false]);
        $token = NfcCard::generateSecureToken();
        $card = NfcCard::create([
            'card_uid' => NfcCard::generateCardUid(),
            'user_id' => $user->id,
            'activation_token' => $token,
            'activation_token_hash' => hash('sha256', $token),
            'status' => NfcCard::STATUS_AWAITING_ACTIVATION,
        ]);

        $response = $this->actingAs($user)->post(route('card.activate.confirm', ['token' => $token]), [
            'method' => 'nfc'
        ]);

        $response->assertRedirect(route('dashboard.card-setup'));

        $freshCard = $card->fresh();
        $this->assertEquals(NfcCard::STATUS_ACTIVE, $freshCard->status);
        $this->assertEquals($user->id, $freshCard->user_id);
        $this->assertEquals($user->id, $freshCard->activated_by);
        $this->assertNotNull($freshCard->activated_at);
        $this->assertEquals('nfc', $freshCard->activation_method);

        // User digital presence is now nfc_active
        $this->assertTrue($user->fresh()->nfc_active);

        // Verify audit log
        $this->assertDatabaseHas('card_activation_logs', [
            'card_id' => $card->id,
            'user_id' => $user->id,
            'event' => 'CARD_ACTIVATED',
            'method' => 'nfc',
        ]);
    }

    public function test_5_incorrect_customer_cannot_activate_card_and_sees_no_private_data()
    {
        $owner = User::factory()->create();
        $stranger = User::factory()->create();

        $token = NfcCard::generateSecureToken();
        $card = NfcCard::create([
            'card_uid' => NfcCard::generateCardUid(),
            'user_id' => $owner->id,
            'activation_token' => $token,
            'activation_token_hash' => hash('sha256', $token),
            'status' => NfcCard::STATUS_AWAITING_ACTIVATION,
        ]);

        // Stranger views page: status is 'wrong_account' and does not leak owner info
        $showResponse = $this->actingAs($stranger)->get(route('card.activate.show', ['token' => $token]));
        $showResponse->assertStatus(200);
        $showResponse->assertInertia(
            fn($page) => $page
                ->component('ActivateCard')
                ->where('status', 'wrong_account')
                ->missing('order_reference')
        );

        // Stranger attempts activation
        $postResponse = $this->actingAs($stranger)->post(route('card.activate.confirm', ['token' => $token]));
        $postResponse->assertSessionHasErrors(['token']);
        $this->assertEquals(NfcCard::STATUS_AWAITING_ACTIVATION, $card->fresh()->status);
        $this->assertEquals($owner->id, $card->fresh()->user_id);
    }

    public function test_6_already_active_card_is_handled_correctly()
    {
        $owner = User::factory()->create(['username' => 'arhiowner', 'nfc_active' => true]);
        $token = NfcCard::generateSecureToken();
        $card = NfcCard::create([
            'card_uid' => NfcCard::generateCardUid(),
            'user_id' => $owner->id,
            'activation_token' => $token,
            'activation_token_hash' => hash('sha256', $token),
            'status' => NfcCard::STATUS_ACTIVE,
            'activated_at' => now()->subDay(),
        ]);

        // Viewing as owner with status flag
        $responseOwner = $this->actingAs($owner)->get(route('card.activate.show', ['token' => $token, 'status' => '1']));
        $responseOwner->assertStatus(200);
        $responseOwner->assertInertia(
            fn($page) => $page
                ->component('ActivateCard')
                ->where('status', 'already_activated')
                ->where('is_owner', true)
        );

        // When scanned by public in the wild, automatically forwards to owner's public profile
        auth()->logout();
        $responseTap = $this->get(route('card.activate.show', ['token' => $token]));
        $responseTap->assertRedirect(route('public.profile', ['username' => 'arhiowner']));

        // When viewed with ?status=1, shows status screen
        $responseStatus = $this->get(route('card.activate.show', ['token' => $token, 'status' => '1']));
        $responseStatus->assertStatus(200);
        $responseStatus->assertInertia(
            fn($page) => $page
                ->component('ActivateCard')
                ->where('status', 'already_activated')
                ->where('is_owner', false)
        );
    }

    public function test_11_user_can_save_onboarding_details_during_card_setup()
    {
        $user = User::factory()->create();

        $response = $this->actingAs($user)->post(route('dashboard.card-setup.save'), [
            'tagline'        => 'Lead Developer',
            'bio'            => 'Passionate about seamless software architecture.',
            'contact_number' => '+63 999 888 7777',
            'website'        => 'https://developer.ph',
        ]);

        $response->assertSessionHas('success');
        $freshUser = $user->fresh();
        $this->assertEquals('Lead Developer', $freshUser->profile_data['tagline']);
        $this->assertEquals('+63 999 888 7777', $freshUser->profile_data['phone']);
    }

    public function test_7_revoked_or_suspended_card_cannot_be_activated()
    {
        $user = User::factory()->create();

        // Revoked card
        $tokenRevoked = NfcCard::generateSecureToken();
        $revokedCard = NfcCard::create([
            'card_uid' => NfcCard::generateCardUid(),
            'user_id' => $user->id,
            'activation_token' => $tokenRevoked,
            'activation_token_hash' => hash('sha256', $tokenRevoked),
            'status' => NfcCard::STATUS_REVOKED,
        ]);

        $respRevoked = $this->actingAs($user)->get(route('card.activate.show', ['token' => $tokenRevoked]));
        $respRevoked->assertStatus(200);
        $respRevoked->assertInertia(
            fn($page) => $page
                ->component('ActivateCard')
                ->where('status', 'revoked')
        );

        // Suspended card
        $tokenSuspended = NfcCard::generateSecureToken();
        $suspendedCard = NfcCard::create([
            'card_uid' => NfcCard::generateCardUid(),
            'user_id' => $user->id,
            'activation_token' => $tokenSuspended,
            'activation_token_hash' => hash('sha256', $tokenSuspended),
            'status' => NfcCard::STATUS_SUSPENDED,
        ]);

        $respSuspended = $this->actingAs($user)->get(route('card.activate.show', ['token' => $tokenSuspended]));
        $respSuspended->assertStatus(200);
        $respSuspended->assertInertia(
            fn($page) => $page
                ->component('ActivateCard')
                ->where('status', 'suspended')
        );
    }

    public function test_8_duplicate_activation_requests_are_idempotent()
    {
        $user = User::factory()->create(['nfc_active' => false]);
        $token = NfcCard::generateSecureToken();
        $card = NfcCard::create([
            'card_uid' => NfcCard::generateCardUid(),
            'user_id' => $user->id,
            'activation_token' => $token,
            'activation_token_hash' => hash('sha256', $token),
            'status' => NfcCard::STATUS_AWAITING_ACTIVATION,
        ]);

        $service = app(CardActivationService::class);

        // First activation call
        $first = $service->activateCard($card, $user, 'nfc');
        $this->assertTrue($first['success']);
        $this->assertEquals('active', $first['status']);

        // Second duplicate activation call (simulating fast double click)
        $second = $service->activateCard($card, $user, 'nfc');
        $this->assertTrue($second['success']);
        $this->assertTrue($second['already_active'] ?? false);

        // Ensure only 1 CARD_ACTIVATED audit log entry exists
        $this->assertEquals(1, CardActivationLog::where('card_id', $card->id)->where('event', 'CARD_ACTIVATED')->count());
    }

    public function test_9_admin_provisioning_workflow_and_cannot_manually_activate_under_normal_flow()
    {
        $admin = User::factory()->create(['system_role' => 'admin']);
        $customer = User::factory()->create();

        $order = CardOrder::create([
            'user_id' => $customer->id,
            'shipping_name' => $customer->name,
            'shipping_address' => 'Makati City, Metro Manila',
            'contact_number' => '09123456789',
            'status' => 'processing',
            'payment_status' => 'paid',
            'amount' => 1499.00,
        ]);

        // Admin provisions card
        $this->actingAs($admin)->post(route('admin.card-orders.provision', ['cardOrder' => $order->id]));

        $this->assertDatabaseHas('nfc_cards', [
            'order_id' => $order->id,
            'status' => NfcCard::STATUS_PREPARING,
        ]);

        $card = NfcCard::where('order_id', $order->id)->first();
        $this->assertNotNull($card->activation_token);

        // Normal admin order update to 'completed' does NOT activate customer card
        $this->actingAs($admin)->patch(route('admin.card-orders.update', ['cardOrder' => $order->id]), [
            'status' => 'completed',
            'payment_status' => 'paid',
        ]);

        // Card must remain awaiting customer activation!
        $this->assertNotEquals(NfcCard::STATUS_ACTIVE, $card->fresh()->status);
        $this->assertFalse($customer->fresh()->nfc_active);

        // Admin Emergency Override with required reason
        $this->actingAs($admin)->post(route('admin.cards.action', ['card' => $card->id]), [
            'action' => 'override_activate',
            'reason' => 'Emergency customer assistance requested via ticket #9871',
        ]);

        $this->assertEquals(NfcCard::STATUS_ACTIVE, $card->fresh()->status);
        $this->assertTrue($customer->fresh()->nfc_active);

        $this->assertDatabaseHas('card_activation_logs', [
            'card_id' => $card->id,
            'actor_id' => $admin->id,
            'event' => 'ADMIN_OVERRIDE',
        ]);
    }

    public function test_10_replacement_card_revokes_old_card_and_requires_new_activation()
    {
        $admin = User::factory()->create(['system_role' => 'admin']);
        $customer = User::factory()->create();

        $oldCard = NfcCard::create([
            'card_uid' => NfcCard::generateCardUid(),
            'user_id' => $customer->id,
            'activation_token' => NfcCard::generateSecureToken(),
            'status' => NfcCard::STATUS_ACTIVE,
            'card_label' => 'VIP Card',
        ]);

        // Admin issues replacement
        $this->actingAs($admin)->post(route('admin.cards.action', ['card' => $oldCard->id]), [
            'action' => 'replace',
            'reason' => 'Customer lost physical wallet',
        ]);

        $this->assertEquals(NfcCard::STATUS_REPLACEMENT, $oldCard->fresh()->status);

        $newCard = NfcCard::where('user_id', $customer->id)
            ->where('id', '!=', $oldCard->id)
            ->first();

        $this->assertNotNull($newCard);
        $this->assertEquals(NfcCard::STATUS_PREPARING, $newCard->status);
        $this->assertNotEquals($oldCard->activation_token, $newCard->activation_token);

        // Customer can now activate the new replacement card
        $this->actingAs($customer)->post(route('card.activate.confirm', ['token' => $newCard->activation_token]));
        $this->assertEquals(NfcCard::STATUS_ACTIVE, $newCard->fresh()->status);
    }

    public function test_12_admin_can_set_card_to_business_or_personal_account_type_before_activation()
    {
        $admin = User::factory()->create(['system_role' => 'admin']);
        $customer = User::factory()->create(['account_type' => 'personal']);

        // Admin provisions a card for customer
        $order = CardOrder::create([
            'user_id' => $customer->id,
            'shipping_name' => 'John Doe',
            'shipping_address' => '123 Market St',
            'contact_number' => '+639123456789',
            'status' => 'processing',
            'payment_status' => 'paid',
            'amount' => 1200,
        ]);

        $this->actingAs($admin)->post(route('admin.card-orders.provision', ['cardOrder' => $order->id]), [
            'account_type' => 'business',
        ]);

        $card = NfcCard::where('order_id', $order->id)->first();
        $this->assertNotNull($card);
        $this->assertEquals('business', $card->account_type);

        // Admin toggles card to personal
        $this->actingAs($admin)->post(route('admin.cards.action', ['card' => $card->id]), [
            'action' => 'set_account_type',
            'account_type' => 'personal',
        ]);
        $this->assertEquals('personal', $card->fresh()->account_type);

        // Admin toggles back to business before handing to customer
        $this->actingAs($admin)->post(route('admin.cards.action', ['card' => $card->id]), [
            'action' => 'set_account_type',
            'account_type' => 'business',
        ]);
        $this->assertEquals('business', $card->fresh()->account_type);
    }

    public function test_13_customer_activating_business_card_becomes_business_account_type()
    {
        $customer = User::factory()->create(['account_type' => 'personal']);

        $token = NfcCard::generateSecureToken();
        $card = NfcCard::create([
            'card_uid' => NfcCard::generateCardUid(),
            'user_id' => $customer->id,
            'activation_token' => $token,
            'activation_token_hash' => hash('sha256', $token),
            'status' => NfcCard::STATUS_AWAITING_ACTIVATION,
            'account_type' => 'business',
        ]);

        // Customer activates the business card
        $response = $this->actingAs($customer)->post(route('card.activate.confirm', ['token' => $token]));
        $response->assertRedirect(route('dashboard.card-setup'));

        $this->assertEquals(NfcCard::STATUS_ACTIVE, $card->fresh()->status);
        $this->assertEquals('business', $customer->fresh()->account_type);
    }

    public function test_14_admin_can_create_manual_order_without_user_account_and_guest_activates_it()
    {
        $admin = User::factory()->create(['system_role' => 'admin']);

        // Admin creates manual order with NO user_id
        $response = $this->actingAs($admin)->post(route('admin.card-orders.store'), [
            'user_id'          => null,
            'account_type'     => 'business',
            'shipping_name'    => 'Walk-in Guest',
            'shipping_address' => 'Counter Pickup',
            'contact_number'   => 'N/A',
            'status'           => 'completed',
            'payment_status'   => 'paid',
            'payment_method'   => 'cash',
            'amount'           => 1200,
        ]);
        $response->assertSessionHasNoErrors();

        $order = CardOrder::latest()->first();
        $this->assertNotNull($order);
        $this->assertNull($order->user_id);

        $card = NfcCard::where('order_id', $order->id)->first();
        $this->assertNotNull($card);
        $this->assertNull($card->user_id);
        $this->assertEquals('business', $card->account_type);
        $this->assertNotEmpty($card->activation_token);

        // Later, customer receives this card and registers a new account
        $newCustomer = User::factory()->create(['account_type' => 'personal']);

        // Customer activates the unassigned card
        $activateResponse = $this->actingAs($newCustomer)->post(route('card.activate.confirm', ['token' => $card->activation_token]));
        $activateResponse->assertRedirect(route('dashboard.card-setup'));

        // Both card and order are now bound to the new customer, and customer is upgraded to business
        $this->assertEquals($newCustomer->id, $card->fresh()->user_id);
        $this->assertEquals($newCustomer->id, $order->fresh()->user_id);
        $this->assertEquals(NfcCard::STATUS_ACTIVE, $card->fresh()->status);
        $this->assertEquals('business', $newCustomer->fresh()->account_type);
    }

    public function test_15_admin_can_generate_blank_stock_cards_and_customer_claims_one()
    {
        $admin = User::factory()->create(['system_role' => 'admin']);

        // Admin generates a batch of 3 blank business cards without any order or recipient details
        $response = $this->actingAs($admin)->post(route('admin.cards.generate_blank'), [
            'quantity'     => 3,
            'account_type' => 'business',
            'label'        => 'Expo Handout',
        ]);
        $response->assertSessionHasNoErrors();

        $cards = NfcCard::whereNull('order_id')->latest()->take(3)->get();
        $this->assertCount(3, $cards);

        foreach ($cards as $card) {
            $this->assertNull($card->user_id);
            $this->assertNull($card->order_id);
            $this->assertEquals('business', $card->account_type);
            $this->assertEquals(NfcCard::STATUS_UNASSIGNED, $card->status);
            $this->assertNotEmpty($card->activation_token);
        }

        // An attendee receives one blank card and activates it
        $attendee = User::factory()->create(['account_type' => 'personal']);
        $targetCard = $cards->first();

        $activateRes = $this->actingAs($attendee)->post(route('card.activate.confirm', ['token' => $targetCard->activation_token]));
        $activateRes->assertRedirect(route('dashboard.card-setup'));

        $this->assertEquals(NfcCard::STATUS_ACTIVE, $targetCard->fresh()->status);
        $this->assertEquals($attendee->id, $targetCard->fresh()->user_id);
        $this->assertEquals('business', $attendee->fresh()->account_type);
    }

    public function test_16_new_user_registering_via_blank_personal_card_bypasses_account_type_selection_and_activates()
    {
        // 1. A blank personal card is created in inventory
        $token = NfcCard::generateSecureToken();
        $card = NfcCard::create([
            'card_uid'              => NfcCard::generateCardUid(),
            'activation_token'      => $token,
            'activation_token_hash' => hash('sha256', $token),
            'status'                => NfcCard::STATUS_UNASSIGNED,
            'account_type'          => 'personal',
            'card_label'            => 'Personal Stock Handout',
        ]);

        // 2. Unregistered guest visits the register page with activate token
        $this->get(route('register', ['activate' => $token]))->assertStatus(200);

        // 3. Guest registers account
        $registerRes = $this->post(route('register', ['activate' => $token]), [
            'name'                  => 'John Handout',
            'email'                 => 'johnhandout@example.com',
            'password'              => 'password123',
            'password_confirmation' => 'password123',
        ]);

        // Must redirect directly to card activation screen, NOT the generic choose account type page
        $registerRes->assertRedirect(route('card.activate.show', ['token' => $token]));

        $newUser = User::where('email', 'johnhandout@example.com')->first();
        $this->assertNotNull($newUser);
        $this->assertEquals('personal', $newUser->account_type);
        $this->assertTrue($newUser->profile_data['account_type_chosen'] ?? false);

        // 4. On the activation screen, customer clicks Activate
        $activateRes = $this->actingAs($newUser)->post(route('card.activate.confirm', ['token' => $token]));
        $activateRes->assertRedirect(route('dashboard.card-setup'));

        $this->assertEquals(NfcCard::STATUS_ACTIVE, $card->fresh()->status);
        $this->assertEquals($newUser->id, $card->fresh()->user_id);

        // 5. If they ever hit /onboarding, it skips the generic account type picker
        $onboardingRes = $this->actingAs($newUser)->get(route('onboarding.index'));
        $onboardingRes->assertRedirect(route('dashboard.card-setup'));
    }

    public function test_17_replacement_card_preserves_card_account_type()
    {
        $admin = User::factory()->create(['system_role' => 'admin']);
        $businessUser = User::factory()->create(['account_type' => 'business']);

        $businessCard = NfcCard::create([
            'card_uid'         => NfcCard::generateCardUid(),
            'user_id'          => $businessUser->id,
            'activation_token' => NfcCard::generateSecureToken(),
            'status'           => NfcCard::STATUS_ACTIVE,
            'card_label'       => 'Executive Gold',
            'account_type'     => 'business',
        ]);

        $this->actingAs($admin)->post(route('admin.cards.action', ['card' => $businessCard->id]), [
            'action' => 'replace',
            'reason' => 'Water damage reported',
        ]);

        $this->assertEquals(NfcCard::STATUS_REPLACEMENT, $businessCard->fresh()->status);

        $replacement = NfcCard::where('user_id', $businessUser->id)
            ->where('id', '!=', $businessCard->id)
            ->first();

        $this->assertNotNull($replacement);
        $this->assertEquals('business', $replacement->account_type);
        $this->assertEquals(NfcCard::STATUS_PREPARING, $replacement->status);
    }

    public function test_18_admin_dropdown_status_updates_sync_card_lifecycle()
    {
        $admin = User::factory()->create(['system_role' => 'admin']);
        $order = CardOrder::create([
            'shipping_name'    => 'Walk-in Guest',
            'shipping_address' => 'Store Pickup',
            'contact_number'   => '+639123456789',
            'status'           => 'pending',
            'payment_status'   => 'pending',
            'amount'           => 500,
        ]);

        // 1. Updating payment to paid auto-provisions card even when user_id is null
        $this->actingAs($admin)->patch(route('admin.card-orders.update', ['cardOrder' => $order->id]), [
            'status'         => 'processing',
            'payment_status' => 'paid',
            'payment_method' => 'cash',
        ]);

        $card = NfcCard::where('order_id', $order->id)->first();
        $this->assertNotNull($card);
        $this->assertEquals(NfcCard::STATUS_PREPARING, $card->status);

        // 2. Admin marks order shipped via dropdown -> card synchronizes to shipped
        $this->actingAs($admin)->patch(route('admin.card-orders.update', ['cardOrder' => $order->id]), [
            'status'         => 'shipped',
            'payment_status' => 'paid',
        ]);

        $this->assertEquals(NfcCard::STATUS_SHIPPED, $card->fresh()->status);
        $this->assertNotNull($card->fresh()->shipped_at);

        // 3. Admin marks order completed via dropdown -> card synchronizes to awaiting activation
        $this->actingAs($admin)->patch(route('admin.card-orders.update', ['cardOrder' => $order->id]), [
            'status'         => 'completed',
            'payment_status' => 'paid',
        ]);

        $this->assertEquals(NfcCard::STATUS_AWAITING_ACTIVATION, $card->fresh()->status);
        $this->assertNotNull($card->fresh()->delivered_at);
    }

    public function test_19_admin_assigns_blank_inventory_card_to_order()
    {
        $admin = User::factory()->create(['system_role' => 'admin']);
        $customer = User::factory()->create();

        // 1. Blank inventory card exists
        $blankCard = NfcCard::create([
            'card_uid'              => NfcCard::generateCardUid(),
            'activation_token'      => NfcCard::generateSecureToken(),
            'activation_token_hash' => hash('sha256', 'token-hash'),
            'status'                => NfcCard::STATUS_UNASSIGNED,
            'account_type'          => 'business',
            'card_label'            => 'Pre-printed Drawer Stock',
        ]);

        // 2. Customer order without a card
        $order = CardOrder::create([
            'user_id'          => $customer->id,
            'shipping_name'    => $customer->name,
            'shipping_address' => 'Customer Office',
            'contact_number'   => '+639123456789',
            'status'           => 'processing',
            'payment_status'   => 'paid',
            'amount'           => 1200,
        ]);

        // 3. Admin assigns the blank card to this order
        $response = $this->actingAs($admin)->post(route('admin.card-orders.assign_card', ['cardOrder' => $order->id]), [
            'card_id' => $blankCard->id,
        ]);

        $response->assertSessionHas('success');

        $assignedCard = $blankCard->fresh();
        $this->assertEquals($order->id, $assignedCard->order_id);
        $this->assertEquals($customer->id, $assignedCard->user_id);
        $this->assertEquals(NfcCard::STATUS_PREPARING, $assignedCard->status);

        // 4. Verify audit trail log created
        $this->assertDatabaseHas('card_activation_logs', [
            'card_id'  => $blankCard->id,
            'order_id' => $order->id,
            'event'    => 'CARD_ASSIGNED',
            'actor_id' => $admin->id,
        ]);
    }

    public function test_20_admin_can_suspend_and_then_unsuspend_card()
    {
        $admin = User::factory()->create(['system_role' => 'admin']);
        $user = User::factory()->create();

        $card = NfcCard::create([
            'card_uid'         => NfcCard::generateCardUid(),
            'user_id'          => $user->id,
            'activation_token' => NfcCard::generateSecureToken(),
            'status'           => NfcCard::STATUS_ACTIVE,
            'activated_at'     => now(),
            'card_label'       => 'Active Customer Card',
        ]);

        // 1. Suspend card
        $this->actingAs($admin)->post(route('admin.cards.action', ['card' => $card->id]), [
            'action' => 'suspend',
            'reason' => 'Suspected unauthorized card use',
        ]);

        $this->assertEquals(NfcCard::STATUS_SUSPENDED, $card->fresh()->status);
        $this->assertDatabaseHas('card_activation_logs', [
            'card_id' => $card->id,
            'event'   => 'CARD_SUSPENDED',
            'actor_id' => $admin->id,
        ]);

        // 2. Unsuspend / Enable card
        $this->actingAs($admin)->post(route('admin.cards.action', ['card' => $card->id]), [
            'action' => 'unsuspend',
            'reason' => 'Customer confirmed identity',
        ]);

        $this->assertEquals(NfcCard::STATUS_ACTIVE, $card->fresh()->status);
        $this->assertDatabaseHas('card_activation_logs', [
            'card_id' => $card->id,
            'event'   => 'CARD_UNSUSPENDED',
            'actor_id' => $admin->id,
        ]);
    }

    public function test_21_admin_creates_manual_order_attaching_from_blank_stock()
    {
        $admin = User::factory()->create(['system_role' => 'admin']);
        $customer = User::factory()->create(['account_type' => 'personal']);

        // 1. Pre-printed blank card in drawer
        $stockCard = NfcCard::create([
            'card_uid'              => NfcCard::generateCardUid(),
            'activation_token'      => NfcCard::generateSecureToken(),
            'activation_token_hash' => hash('sha256', 'hash-123'),
            'status'                => NfcCard::STATUS_UNASSIGNED,
            'account_type'          => 'business',
            'card_label'            => 'VIP Stock Card',
        ]);

        // 2. Admin creates manual order with card_id specified
        $response = $this->actingAs($admin)->post(route('admin.card-orders.store'), [
            'user_id'          => $customer->id,
            'card_id'          => $stockCard->id,
            'account_type'     => 'business',
            'shipping_name'    => 'Walk-in VIP',
            'shipping_address' => 'Store Front Desk',
            'contact_number'   => '+639123456789',
            'status'           => 'completed',
            'payment_status'   => 'paid',
            'payment_method'   => 'cash',
            'amount'           => 1500,
        ]);

        $response->assertSessionHas('success');

        $order = CardOrder::latest()->first();
        $this->assertNotNull($order);
        $this->assertEquals($customer->id, $order->user_id);

        // 3. The blank card is now linked to this order and preparing
        $assignedCard = $stockCard->fresh();
        $this->assertEquals($order->id, $assignedCard->order_id);
        $this->assertEquals($customer->id, $assignedCard->user_id);
        $this->assertEquals(NfcCard::STATUS_PREPARING, $assignedCard->status);

        // 4. Zero duplicate cards created
        $this->assertEquals(1, NfcCard::where('order_id', $order->id)->count());
    }

    public function test_22_admin_attaches_blank_stock_card_to_customer_initiated_order()
    {
        $admin = User::factory()->create(['system_role' => 'admin']);
        $customer = User::factory()->create(['account_type' => 'personal']);

        // 1. Customer initiates an order and system automatically provisions a placeholder card
        $order = CardOrder::create([
            'user_id'          => $customer->id,
            'shipping_name'    => $customer->name,
            'shipping_address' => 'Customer House',
            'contact_number'   => '+639123456789',
            'status'           => 'processing',
            'payment_status'   => 'paid',
            'amount'           => 1200,
        ]);

        $activationService = app(\App\Services\CardActivationService::class);
        $autoCard = $activationService->provisionCardForOrder($order, $admin, 'personal');
        $this->assertEquals($order->id, $autoCard->order_id);
        $this->assertEquals(NfcCard::STATUS_PREPARING, $autoCard->status);

        // 2. Staff has a pre-printed stock card ready in warehouse drawer
        $stockCard = NfcCard::create([
            'card_uid'              => 'ALC-STOCK-001',
            'activation_token'      => NfcCard::generateSecureToken(),
            'activation_token_hash' => hash('sha256', 'token-hash-stock'),
            'status'                => NfcCard::STATUS_UNASSIGNED,
            'account_type'          => 'personal',
            'card_label'            => 'Warehouse Drawer Stock',
        ]);

        // 3. Staff attaches the pre-printed stock card to this customer order
        $response = $this->actingAs($admin)->post(route('admin.card-orders.assign_card', ['cardOrder' => $order->id]), [
            'card_id' => $stockCard->id,
        ]);
        $response->assertSessionHas('success');

        // 4. Stock card is now bound to order and preparing
        $stockCardFresh = $stockCard->fresh();
        $this->assertEquals($order->id, $stockCardFresh->order_id);
        $this->assertEquals($customer->id, $stockCardFresh->user_id);
        $this->assertEquals(NfcCard::STATUS_PREPARING, $stockCardFresh->status);

        // 5. Old placeholder card was safely cancelled with audit trail
        $this->assertEquals(NfcCard::STATUS_CANCELLED, $autoCard->fresh()->status);
        $this->assertDatabaseHas('card_activation_logs', [
            'card_id'  => $autoCard->id,
            'order_id' => $order->id,
            'event'    => 'CARD_CANCELLED',
        ]);

        // 6. Primary card relationship points to the stock card
        $this->assertEquals($stockCard->id, $order->fresh()->nfcCard->id);
    }

    public function test_23_existing_business_account_activating_personal_card_preserves_business_account_type()
    {
        $businessUser = User::factory()->create(['account_type' => 'business']);

        $token = NfcCard::generateSecureToken();
        $card = NfcCard::create([
            'card_uid'              => NfcCard::generateCardUid(),
            'user_id'               => $businessUser->id,
            'activation_token'      => $token,
            'activation_token_hash' => hash('sha256', $token),
            'status'                => NfcCard::STATUS_AWAITING_ACTIVATION,
            'account_type'          => 'personal',
        ]);

        // Business user activates a personal card
        $response = $this->actingAs($businessUser)->post(route('card.activate.confirm', ['token' => $token]));
        $response->assertRedirect(route('dashboard.card-setup'));

        $this->assertEquals(NfcCard::STATUS_ACTIVE, $card->fresh()->status);
        // User must retain their business account type (no silent downgrade)
        $this->assertEquals('business', $businessUser->fresh()->account_type);
    }
}
