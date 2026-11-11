<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class VCardAndQrVaultTest extends TestCase
{
    use RefreshDatabase;

    public function test_public_user_can_download_vcard_for_active_nfc_user()
    {
        $user = User::factory()->create([
            'name'         => 'Maria Santos',
            'username'     => 'mariasantos',
            'email'        => 'maria@santos.ph',
            'nfc_active'   => true,
            'profile_data' => [
                'tagline'  => 'Principal Architect',
                'phone'    => '+63 917 888 9999',
                'company'  => 'Santos Design Atelier',
                'address'  => 'Makati City, Metro Manila',
                'website'  => 'https://santosatelier.ph',
            ],
        ]);

        $response = $this->get(route('public.vcard', ['username' => 'mariasantos']));

        $response->assertStatus(200);
        $response->assertHeader('Content-Type', 'text/vcard; charset=utf-8');
        
        $content = $response->getContent();
        $this->assertStringContainsString('BEGIN:VCARD', $content);
        $this->assertStringContainsString('FN:Maria Santos', $content);
        $this->assertStringContainsString('TITLE:Principal Architect', $content);
        $this->assertStringContainsString('ORG:Santos Design Atelier', $content);
        $this->assertStringContainsString('TEL;TYPE=CELL:+63 917 888 9999', $content);
        $this->assertStringContainsString('URL:https://santosatelier.ph', $content);
        $this->assertStringContainsString('END:VCARD', $content);
    }

    public function test_vcard_download_creates_profile_hits_telemetry()
    {
        $user = User::factory()->create([
            'username'   => 'vcardtelemetry',
            'nfc_active' => true,
        ]);

        $this->get(route('public.vcard', ['username' => 'vcardtelemetry']));

        $this->assertDatabaseHas('profile_hits', [
            'user_id'     => $user->id,
            'action_type' => 'vcard_download',
        ]);
    }

    public function test_vcard_download_returns_404_if_nfc_inactive()
    {
        $user = User::factory()->create([
            'username'   => 'inactivenfc',
            'nfc_active' => false,
        ]);

        $response = $this->get(route('public.vcard', ['username' => 'inactivenfc']));

        $response->assertStatus(404);
    }

    public function test_authenticated_user_can_access_qr_vault_dashboard()
    {
        $user = User::factory()->create([
            'email_verified_at' => now(),
            'payment_details'   => [
                ['provider' => 'GCash', 'account_name' => 'Maria', 'account_number' => '09171234567'],
            ],
        ]);

        $response = $this->actingAs($user)->get(route('dashboard.qrvault'));

        $response->assertStatus(200);
        $response->assertInertia(fn ($page) => $page
            ->component('Dashboard/QrVault')
            ->has('payment_details', 1)
        );
    }

    public function test_unauthenticated_user_cannot_access_qr_vault()
    {
        $response = $this->get(route('dashboard.qrvault'));

        $response->assertRedirect(route('login'));
    }
}
