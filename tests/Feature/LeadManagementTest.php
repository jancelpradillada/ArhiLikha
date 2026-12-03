<?php

namespace Tests\Feature;

use App\Models\Lead;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class LeadManagementTest extends TestCase
{
    use RefreshDatabase;

    public function test_public_visitor_can_submit_lead_to_business()
    {
        $business = User::factory()->create([
            'account_type' => 'business',
            'nfc_active'   => true,
        ]);

        $response = $this->postJson(route('leads.store'), [
            'business_user_id' => $business->id,
            'lead_name'        => 'John Prospective',
            'lead_email'       => 'john@prospective.com',
            'lead_phone'       => '+63 917 123 4567',
            'message'          => 'Inquiring about master planning rates.',
        ]);

        $response->assertStatus(201);
        $response->assertJson([
            'success' => true,
            'message' => 'Thank you! Your contact request has been received.',
        ]);

        $this->assertDatabaseHas('leads', [
            'business_user_id' => $business->id,
            'lead_name'        => 'John Prospective',
            'lead_email'       => 'john@prospective.com',
        ]);
    }

    public function test_honeypot_field_catches_bot_without_creating_lead()
    {
        $business = User::factory()->create([
            'account_type' => 'business',
            'nfc_active'   => true,
        ]);

        $response = $this->postJson(route('leads.store'), [
            'business_user_id' => $business->id,
            'lead_name'        => 'Bot Spammer',
            'lead_email'       => 'spam@bot.net',
            'hp_field'         => 'hidden honeypot value filled by bot',
            'message'          => 'Buy cheap pills!',
        ]);

        // Returns 200 to fool the bot, but does NOT persist to database
        $response->assertStatus(200);
        $this->assertDatabaseMissing('leads', [
            'lead_email' => 'spam@bot.net',
        ]);
    }

    public function test_lead_submitted_to_sub_account_appends_representative_notice()
    {
        $parent = User::factory()->create([
            'account_type' => 'business',
            'nfc_active'   => true,
        ]);

        $subAccount = User::factory()->create([
            'parent_id' => $parent->id,
            'name'      => 'Mark Agent',
            'username'  => 'markagent',
            'nfc_active'=> true,
        ]);

        $response = $this->postJson(route('leads.store'), [
            'business_user_id' => $subAccount->id,
            'lead_name'        => 'Corporate Client',
            'lead_email'       => 'corp@client.com',
            'message'          => 'Need a proposal sent over.',
        ]);

        $response->assertStatus(201);

        $lead = Lead::where('lead_email', 'corp@client.com')->first();
        $this->assertNotNull($lead);
        $this->assertStringContainsString('Received via Team Representative: Mark Agent (@markagent)', $lead->message);
    }

    public function test_business_user_can_view_captured_leads_dashboard()
    {
        $business = User::factory()->create([
            'account_type'      => 'business',
            'email_verified_at' => now(),
            'nfc_active'        => true,
        ]);

        Lead::create([
            'business_user_id' => $business->id,
            'lead_name'        => 'VIP Investor',
            'lead_email'       => 'vip@investor.com',
            'message'          => 'Ready to fund project.',
        ]);

        $response = $this->actingAs($business)->get(route('dashboard.leads.index'));

        $response->assertStatus(200);
        $response->assertInertia(fn ($page) => $page
            ->component('Dashboard/Leads')
            ->has('leads.data', 1)
        );
    }

    public function test_personal_account_cannot_access_leads_dashboard()
    {
        $personalUser = User::factory()->create([
            'account_type'      => 'personal',
            'email_verified_at' => now(),
            'nfc_active'        => true,
        ]);

        $response = $this->actingAs($personalUser)->get(route('dashboard.leads.index'));

        $response->assertStatus(403);
    }

    public function test_business_owner_can_filter_leads_by_sub_account()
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

        Lead::create([
            'business_user_id' => $parent->id,
            'lead_name'        => 'Parent Lead',
            'lead_email'       => 'parent@lead.com',
        ]);

        Lead::create([
            'business_user_id' => $subAccount->id,
            'lead_name'        => 'SubAccount Lead',
            'lead_email'       => 'sub@lead.com',
        ]);

        // Filter by sub-account
        $response = $this->actingAs($parent)->get(route('dashboard.leads.index', ['user_id' => $subAccount->id]));

        $response->assertStatus(200);
        $response->assertInertia(fn ($page) => $page
            ->component('Dashboard/Leads')
            ->has('leads.data', 1)
            ->where('leads.data.0.lead_name', 'SubAccount Lead')
        );
    }

    public function test_business_owner_can_delete_lead()
    {
        $business = User::factory()->create([
            'account_type'      => 'business',
            'email_verified_at' => now(),
            'nfc_active'        => true,
        ]);

        $lead = Lead::create([
            'business_user_id' => $business->id,
            'lead_name'        => 'Old Lead',
            'lead_email'       => 'old@lead.com',
        ]);

        $response = $this->actingAs($business)->delete(route('dashboard.leads.destroy', $lead));

        $response->assertRedirect();
        $this->assertDatabaseMissing('leads', ['id' => $lead->id]);
    }

    public function test_business_user_can_search_leads()
    {
        $business = User::factory()->create([
            'account_type'      => 'business',
            'email_verified_at' => now(),
            'nfc_active'        => true,
        ]);

        Lead::create([
            'business_user_id' => $business->id,
            'lead_name'        => 'Target Architect',
            'lead_email'       => 'target@architect.ph',
            'lead_phone'       => '09171234567',
        ]);

        Lead::create([
            'business_user_id' => $business->id,
            'lead_name'        => 'Another Contact',
            'lead_email'       => 'other@contact.com',
            'lead_phone'       => '09187654321',
        ]);

        $response = $this->actingAs($business)->get(route('dashboard.leads.index', ['search' => 'Architect']));

        $response->assertStatus(200);
        $response->assertInertia(fn ($page) => $page
            ->component('Dashboard/Leads')
            ->has('leads.data', 1)
            ->where('leads.data.0.lead_name', 'Target Architect')
        );
    }

    public function test_business_user_can_download_lead_vcard()
    {
        $business = User::factory()->create([
            'account_type'      => 'business',
            'email_verified_at' => now(),
            'nfc_active'        => true,
        ]);

        $lead = Lead::create([
            'business_user_id' => $business->id,
            'lead_name'        => 'Maria Santos',
            'lead_email'       => 'maria@design.ph',
            'lead_phone'       => '+639171234567',
            'message'          => 'Looking for custom residential blueprints.',
        ]);

        $response = $this->actingAs($business)->get(route('dashboard.leads.vcard', $lead));

        $response->assertStatus(200);
        $response->assertHeader('Content-Type', 'text/vcard; charset=utf-8');
        $this->assertStringContainsString('FN:Maria Santos', $response->getContent());
        $this->assertStringContainsString('EMAIL;TYPE=INTERNET:maria@design.ph', $response->getContent());
        $this->assertStringContainsString('TEL;TYPE=CELL:+639171234567', $response->getContent());
    }
}
