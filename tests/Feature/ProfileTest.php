<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ProfileTest extends TestCase
{
    use RefreshDatabase;

    public function test_profile_page_is_displayed(): void
    {
        $user = User::factory()->create();

        $response = $this
            ->actingAs($user)
            ->get('/profile');

        $response->assertOk();
    }

    public function test_profile_information_can_be_updated(): void
    {
        $user = User::factory()->create();

        $response = $this
            ->actingAs($user)
            ->patch('/profile', [
                'name' => 'Test User',
                'username' => 'testuser',
                'email' => 'test@example.com',
            ]);

        $response
            ->assertSessionHasNoErrors()
            ->assertRedirect('/profile');

        $user->refresh();

        $this->assertSame('Test User', $user->name);
        $this->assertSame('test@example.com', $user->email);
        $this->assertNull($user->email_verified_at);
    }

    public function test_email_verification_status_is_unchanged_when_the_email_address_is_unchanged(): void
    {
        $user = User::factory()->create();

        $response = $this
            ->actingAs($user)
            ->patch('/profile', [
                'name' => 'Test User',
                'username' => 'testuser',
                'email' => $user->email,
            ]);

        $response
            ->assertSessionHasNoErrors()
            ->assertRedirect('/profile');

        $this->assertNotNull($user->refresh()->email_verified_at);
    }

    public function test_username_cannot_be_changed_once_set(): void
    {
        $user = User::factory()->create(['username' => 'originaluser']);

        $response = $this
            ->actingAs($user)
            ->patch('/profile', [
                'name' => 'Updated Name',
                'username' => 'differentuser',
                'email' => $user->email,
            ]);

        $response->assertSessionHasErrors('username');
        $this->assertSame('originaluser', $user->fresh()->username);
    }

    public function test_user_can_delete_their_account(): void
    {
        $user = User::factory()->create();

        $response = $this
            ->actingAs($user)
            ->delete('/profile', [
                'password' => 'password',
            ]);

        $response
            ->assertSessionHasNoErrors()
            ->assertRedirect('/');

        $this->assertGuest();
        $this->assertNull($user->fresh());
    }

    public function test_correct_password_must_be_provided_to_delete_account(): void
    {
        $user = User::factory()->create();

        $response = $this
            ->actingAs($user)
            ->from('/profile')
            ->delete('/profile', [
                'password' => 'wrong-password',
            ]);

        $response
            ->assertSessionHasErrors('password')
            ->assertRedirect('/profile');

        $this->assertNotNull($user->fresh());
    }

    public function test_updating_privacy_settings_does_not_erase_existing_profile_data(): void
    {
        $user = User::factory()->create([
            'profile_data' => [
                'tagline' => 'Lead Architect',
                'bio' => 'Building scalable infrastructure.',
                'phone' => '+63 912 345 6789',
                'email' => 'contact@architect.com',
                'job_title' => 'Principal Partner',
            ]
        ]);

        $response = $this
            ->actingAs($user)
            ->patch('/profile/data', [
                'privacy' => [
                    'show_phone' => false,
                    'show_email' => false,
                    'allow_vcard_download' => false,
                ]
            ]);

        $response->assertSessionHasNoErrors();
        $user->refresh();

        // Privacy toggles should be saved
        $this->assertFalse($user->profile_data['privacy']['show_phone']);
        $this->assertFalse($user->profile_data['privacy']['show_email']);
        $this->assertFalse($user->profile_data['privacy']['allow_vcard_download']);

        // Crucial: Existing profile details must NOT be erased!
        $this->assertSame('Lead Architect', $user->profile_data['tagline']);
        $this->assertSame('Building scalable infrastructure.', $user->profile_data['bio']);
        $this->assertSame('+63 912 345 6789', $user->profile_data['phone']);
        $this->assertSame('contact@architect.com', $user->profile_data['email']);
        $this->assertSame('Principal Partner', $user->profile_data['job_title']);
    }

    public function test_user_can_export_personal_data_archive(): void
    {
        $user = User::factory()->create([
            'profile_data' => [
                'tagline' => 'Lead Architect',
                'bio' => 'Building scalable infrastructure.',
                'phone' => '+63 912 345 6789',
            ]
        ]);

        $response = $this
            ->actingAs($user)
            ->get('/profile/privacy/export');

        $response->assertOk();
        $response->assertHeader('Content-Type', 'application/json; charset=utf-8');

        $content = $response->getContent();
        $data = json_decode($content, true);

        $this->assertIsArray($data);
        $this->assertSame('Data Privacy Act of 2012 / GDPR Article 20', $data['arhilikhaph_compliance']);
        $this->assertSame($user->id, $data['user']['id']);
        $this->assertSame($user->email, $data['user']['email']);
        $this->assertSame('Lead Architect', $data['user']['profile_data']['tagline']);
        $this->assertStringContainsString('arhilikha-privacy-data-', $response->headers->get('Content-Disposition'));
    }

    public function test_user_can_update_name_from_brand_and_narrative_form(): void
    {
        $user = User::factory()->create([
            'name' => 'Original Studio Name',
            'account_type' => 'business',
        ]);

        $response = $this
            ->actingAs($user)
            ->patch('/profile/data', [
                'name' => 'Studio Likha Architecture & Design',
                'industry' => 'Commercial Architecture',
                'tagline' => 'Bespoke spaces for modern living',
            ]);

        $response->assertSessionHasNoErrors();
        $user->refresh();

        $this->assertSame('Studio Likha Architecture & Design', $user->name);
        $this->assertSame('Commercial Architecture', $user->profile_data['industry']);
        $this->assertSame('Bespoke spaces for modern living', $user->profile_data['tagline']);
    }

    public function test_sub_account_cannot_delete_their_own_account(): void
    {
        $parent = User::factory()->create(['account_type' => 'business']);
        $sub = User::factory()->create([
            'parent_id'    => $parent->id,
            'account_type' => 'business',
        ]);

        $response = $this
            ->actingAs($sub)
            ->from('/profile')
            ->delete('/profile', [
                'password' => 'password',
            ]);

        $response->assertSessionHasErrors('password');
        $this->assertNotNull($sub->fresh());
    }

    public function test_deactivated_user_with_active_session_is_logged_out_by_middleware(): void
    {
        $user = User::factory()->create([
            'is_active' => false,
        ]);

        $response = $this
            ->actingAs($user)
            ->get('/dashboard');

        $response->assertRedirect('/login');
        $response->assertSessionHasErrors('login');
        $this->assertGuest();
    }

    public function test_parent_deletion_deactivates_sub_accounts_and_unassigns_corporate_cards(): void
    {
        $parent = User::factory()->create(['account_type' => 'business']);
        $sub = User::factory()->create([
            'parent_id'    => $parent->id,
            'account_type' => 'business',
            'is_active'    => true,
        ]);

        $card = \App\Models\NfcCard::create([
            'card_uid'        => 'TEST-CORP-CARD-1',
            'activation_code' => 'CORP123',
            'user_id'         => $sub->id,
            'business_id'     => $parent->id,
            'status'          => 'active',
        ]);

        $response = $this
            ->actingAs($parent)
            ->delete('/profile', [
                'password' => 'password',
            ]);

        $response->assertSessionHasNoErrors();
        $response->assertRedirect('/');

        $sub->refresh();
        $card->refresh();

        $this->assertFalse((bool)$sub->is_active);
        $this->assertNull($sub->parent_id);
        $this->assertSame('unassigned', $card->status);
        $this->assertNull($card->user_id);
    }
}
