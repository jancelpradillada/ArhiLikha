<?php

namespace Tests\Feature;

use App\Models\Lead;
use App\Models\NfcCard;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class TeamManagementTest extends TestCase
{
    use RefreshDatabase;

    public function test_business_owner_can_toggle_sub_account_active_status(): void
    {
        $business = User::factory()->create([
            'account_type' => 'business',
            'nfc_active'   => true,
            'is_active'    => true,
        ]);

        $member = User::factory()->create([
            'parent_id'    => $business->id,
            'account_type' => 'business',
            'is_active'    => true,
        ]);

        $response = $this->actingAs($business)
            ->patch(route('dashboard.team.toggle-status', ['member' => $member->id]));

        $response->assertSessionHas('success');
        $this->assertFalse($member->fresh()->is_active);

        // Toggle back to active
        $this->actingAs($business)
            ->patch(route('dashboard.team.toggle-status', ['member' => $member->id]));

        $this->assertTrue($member->fresh()->is_active);
    }

    public function test_inactive_user_cannot_login(): void
    {
        $user = User::factory()->create([
            'email'     => 'inactive@company.com',
            'password'  => bcrypt('password123'),
            'is_active' => false,
        ]);

        $response = $this->post(route('login'), [
            'login'    => 'inactive@company.com',
            'password' => 'password123',
        ]);

        $response->assertSessionHasErrors('login');
        $this->assertGuest();
    }

    public function test_business_owner_can_update_team_member_details(): void
    {
        $business = User::factory()->create([
            'account_type' => 'business',
            'nfc_active'   => true,
            'is_active'    => true,
        ]);

        $member = User::factory()->create([
            'parent_id'    => $business->id,
            'account_type' => 'business',
            'name'         => 'Original Name',
            'username'     => 'junior_rep',
            'profile_data' => ['job_title' => 'Junior Rep'],
        ]);

        $response = $this->actingAs($business)
            ->put(route('dashboard.team.update', ['member' => $member->id]), [
                'name'       => 'Updated Name',
                'username'   => $member->username,
                'email'      => $member->email,
                'job_title'  => 'Senior Architect',
                'department' => 'Design & Engineering',
                'phone'      => '+63 917 000 1122',
            ]);

        $response->assertSessionHas('success');
        $updated = $member->fresh();
        $this->assertEquals('Updated Name', $updated->name);
        $this->assertEquals('Senior Architect', $updated->profile_data['job_title']);
        $this->assertEquals('Design & Engineering', $updated->profile_data['department']);
    }

    public function test_offboard_deactivate_reclaims_card_to_company_pool(): void
    {
        $business = User::factory()->create([
            'account_type' => 'business',
            'nfc_active'   => true,
            'is_active'    => true,
        ]);

        $member = User::factory()->create([
            'parent_id'    => $business->id,
            'account_type' => 'business',
            'is_active'    => true,
            'nfc_active'   => true,
        ]);

        $card = NfcCard::create([
            'activation_code' => 'ALK-TEST-001',
            'user_id'         => $member->id,
            'business_id'     => $business->id,
            'status'          => 'active',
            'activated_at'    => now(),
        ]);

        $response = $this->actingAs($business)
            ->post(route('dashboard.team.offboard', ['member' => $member->id]), [
                'action'       => 'deactivate',
                'reclaim_card' => true,
            ]);

        $response->assertSessionHas('success');
        $this->assertFalse($member->fresh()->is_active);
        $this->assertFalse($member->fresh()->nfc_active);

        // Verify card is returned to company pool
        $cardRefreshed = $card->fresh();
        $this->assertNull($cardRefreshed->user_id);
        $this->assertEquals('unassigned', $cardRefreshed->status);
        $this->assertEquals($business->id, $cardRefreshed->business_id);
    }

    public function test_offboard_convert_to_personal_detaches_and_preserves_leads(): void
    {
        $business = User::factory()->create([
            'account_type' => 'business',
            'nfc_active'   => true,
            'is_active'    => true,
        ]);

        $member = User::factory()->create([
            'parent_id'    => $business->id,
            'account_type' => 'business',
            'is_active'    => true,
            'nfc_active'   => true,
            'profile_data' => [
                'department'     => 'Sales',
                'business_hours' => '9 AM - 5 PM',
                'address'        => 'Company Tower',
                'bio'            => 'Personal architect bio',
            ],
        ]);

        // Create a lead captured by this member
        $lead = Lead::create([
            'business_user_id' => $member->id,
            'lead_name'        => 'Valued Client',
            'lead_email'       => 'client@acme.com',
            'message'          => 'Interested in project quote',
        ]);

        $response = $this->actingAs($business)
            ->post(route('dashboard.team.offboard', ['member' => $member->id]), [
                'action'       => 'convert_to_personal',
                'reclaim_card' => true,
            ]);

        $response->assertSessionHas('success');
        $memberFresh = $member->fresh();

        // Account is now personal
        $this->assertNull($memberFresh->parent_id);
        $this->assertEquals('personal', $memberFresh->account_type);
        $this->assertTrue($memberFresh->is_active);

        // Corporate fields stripped, personal bio preserved
        $this->assertArrayNotHasKey('department', $memberFresh->profile_data);
        $this->assertArrayNotHasKey('address', $memberFresh->profile_data);
        $this->assertEquals('Personal architect bio', $memberFresh->profile_data['bio']);

        // Lead transferred to business
        $this->assertEquals($business->id, $lead->fresh()->business_user_id);
    }

    public function test_business_owner_can_assign_unassigned_card_from_pool(): void
    {
        $business = User::factory()->create([
            'account_type' => 'business',
            'nfc_active'   => true,
            'is_active'    => true,
        ]);

        $member = User::factory()->create([
            'parent_id'    => $business->id,
            'account_type' => 'business',
            'nfc_active'   => false,
        ]);

        $card = NfcCard::create([
            'activation_code' => 'ALK-POOL-001',
            'user_id'         => null,
            'business_id'     => $business->id,
            'status'          => 'unassigned',
        ]);

        $response = $this->actingAs($business)
            ->post(route('dashboard.team.assign-card', ['member' => $member->id]), [
                'nfc_card_id' => $card->id,
            ]);

        $response->assertSessionHas('success');
        $this->assertTrue($member->fresh()->nfc_active);

        $cardFresh = $card->fresh();
        $this->assertEquals($member->id, $cardFresh->user_id);
        $this->assertEquals('active', $cardFresh->status);
    }
}
