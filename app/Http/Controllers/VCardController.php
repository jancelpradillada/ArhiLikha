<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;

class VCardController extends Controller
{
    /**
     * Generate and download a vCard for the given user profile.
     */
    public function download(Request $request, string $username)
    {
        $user = User::where('username', $username)
            ->where('nfc_active', true)
            ->firstOrFail();

        // Log the download action
        $user->profileHits()->create([
            'visitor_ip'  => hash('sha256', $request->ip()),
            'action_type' => 'vcard_download',
        ]);

        $data = $user->profile_data ?? [];

        $firstName = $user->name;
        $lastName  = '';
        if (str_contains($user->name, ' ')) {
            $parts = explode(' ', $user->name, 2);
            $firstName = $parts[0];
            $lastName  = $parts[1];
        }

        $vcard = "BEGIN:VCARD\r\n";
        $vcard .= "VERSION:3.0\r\n";
        $vcard .= "N:{$lastName};{$firstName};;;\r\n";
        $vcard .= "FN:{$user->name}\r\n";

        if (!empty($data['tagline'])) {
            $vcard .= "TITLE:{$data['tagline']}\r\n";
        }
        
        $email = $data['email'] ?? $user->email;
        $vcard .= "EMAIL;TYPE=INTERNET:{$email}\r\n";

        if (!empty($data['phone'])) {
            $vcard .= "TEL;TYPE=CELL:{$data['phone']}\r\n";
        }
        if (!empty($data['company'])) {
            $vcard .= "ORG:{$data['company']}\r\n";
        }
        if (!empty($data['address'])) {
            $vcard .= "ADR;TYPE=WORK:;;{$data['address']};;;;\r\n";
        }

        if (!empty($data['website'])) {
            $vcard .= "URL:{$data['website']}\r\n";
        }

        $vcard .= "END:VCARD\r\n";

        $filename = preg_replace('/[^a-zA-Z0-9]+/', '_', $user->name) . '.vcf';

        return response($vcard)
            ->header('Content-Type', 'text/vcard; charset=utf-8')
            ->header('Content-Disposition', 'attachment; filename="' . $filename . '"');
    }
}
