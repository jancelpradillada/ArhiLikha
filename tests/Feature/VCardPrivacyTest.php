<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class VCardPrivacyTest extends TestCase
{
    use RefreshDatabase;

    public function test_vcard_download_succeeds_when_allowed_and_includes_allowed_details(): void
    {
        $user = User::factory()->create([
            'username'   => 'arch_juan',
            'name'       => 'Juan dela Cruz',
            'email'      => 'juan@example.com',
            'nfc_active' => true,
            'profile_data' => [
                'phone'   => '+63 912 345 6789',
                'company' => 'ArhiLikha Studio',
                'tagline' => 'Principal Architect',
                'privacy' => [
                    'allow_vcard_download' => true,
                    'show_phone'           => true,
                    'show_email'           => true,
                ],
            ],
        ]);

        $response = $this->get(route('public.vcard', ['username' => 'arch_juan']));

        $response->assertStatus(200);
        $response->assertHeader('Content-Type', 'text/vcard; charset=utf-8');
        $content = $response->getContent();

        $this->assertStringContainsString('FN:Juan dela Cruz', $content);
        $this->assertStringContainsString('TITLE:Principal Architect', $content);
        $this->assertStringContainsString('EMAIL;TYPE=INTERNET:juan@example.com', $content);
        $this->assertStringContainsString('TEL;TYPE=CELL:+63 912 345 6789', $content);
    }

    public function test_vcard_download_is_blocked_when_user_opts_out_of_vcard_downloads(): void
    {
        $user = User::factory()->create([
            'username'   => 'private_user',
            'name'       => 'Private Juan',
            'email'      => 'private@example.com',
            'nfc_active' => true,
            'profile_data' => [
                'phone'   => '+63 999 888 7777',
                'privacy' => [
                    'allow_vcard_download' => false,
                ],
            ],
        ]);

        $response = $this->get(route('public.vcard', ['username' => 'private_user']));

        $response->assertStatus(403);
    }

    public function test_vcard_omits_phone_when_show_phone_is_false(): void
    {
        $user = User::factory()->create([
            'username'   => 'hidden_phone_user',
            'name'       => 'Maria Santos',
            'email'      => 'maria@example.com',
            'nfc_active' => true,
            'profile_data' => [
                'phone'   => '+63 911 222 3333',
                'privacy' => [
                    'allow_vcard_download' => true,
                    'show_phone'           => false,
                    'show_email'           => true,
                ],
            ],
        ]);

        $response = $this->get(route('public.vcard', ['username' => 'hidden_phone_user']));

        $response->assertStatus(200);
        $content = $response->getContent();

        $this->assertStringContainsString('EMAIL;TYPE=INTERNET:maria@example.com', $content);
        $this->assertStringNotContainsString('+63 911 222 3333', $content);
        $this->assertStringNotContainsString('TEL;TYPE=CELL', $content);
    }

    public function test_vcard_omits_email_when_show_email_is_false(): void
    {
        $user = User::factory()->create([
            'username'   => 'hidden_email_user',
            'name'       => 'Pedro Penduko',
            'email'      => 'pedro@example.com',
            'nfc_active' => true,
            'profile_data' => [
                'phone'   => '+63 944 555 6666',
                'privacy' => [
                    'allow_vcard_download' => true,
                    'show_phone'           => true,
                    'show_email'           => false,
                ],
            ],
        ]);

        $response = $this->get(route('public.vcard', ['username' => 'hidden_email_user']));

        $response->assertStatus(200);
        $content = $response->getContent();

        $this->assertStringContainsString('TEL;TYPE=CELL:+63 944 555 6666', $content);
        $this->assertStringNotContainsString('pedro@example.com', $content);
        $this->assertStringNotContainsString('EMAIL;TYPE=INTERNET', $content);
    }
}
