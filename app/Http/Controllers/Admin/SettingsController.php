<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Setting;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;

class SettingsController extends Controller
{
    public function index()
    {
        $settings = Setting::all()->pluck('value', 'key')->toArray();

        $paymentAccounts = isset($settings['payment_accounts'])
            ? json_decode($settings['payment_accounts'], true)
            : [];

        return Inertia::render('Admin/Settings', [
            'settings' => [
                'maintenance_mode'    => isset($settings['maintenance_mode']) && $settings['maintenance_mode'] === 'true',
                'pricing_hero_title'  => $settings['pricing_hero_title'] ?? 'Pick your <span class="gradient-text">card</span>',
                'pricing_hero_desc'   => $settings['pricing_hero_desc']  ?? 'Purchase your physical smart ID once and get full lifetime access to the entire ArhiLikha platform.',
                'pricing_hero_subdesc'=> $settings['pricing_hero_subdesc'] ?? 'No hidden fees. One-time purchase. Lifetime access.',
                'pricing_faq'         => isset($settings['pricing_faq']) ? json_decode($settings['pricing_faq'], true) : [
                    ['q' => 'Is there a long-term contract?', 'a' => 'No. ArhiLikha requires no contract or subscription. It is a one-time purchase for the physical smart card, which grants you lifetime access to the digital platform.'],
                    ['q' => 'Does the physical NFC card cost extra?', 'a' => 'The physical NFC card is the product itself. When you buy a card, you get lifetime access to the system included.'],
                    ['q' => 'Can I upgrade my account later?', 'a' => 'Absolutely. You can purchase a Business card at any time to upgrade your account capabilities and gain access to advanced features.'],
                    ['q' => 'What payment methods do you accept?', 'a' => 'We accept GCash, Maya, bank transfer (BDO, BPI, UnionBank), and major credit/debit cards. All transactions are secured.'],
                ],
                'offers_hero_title'   => $settings['offers_hero_title'] ?? 'Special <span class="gradient-text">Offers</span>',
                'offers_hero_desc'    => $settings['offers_hero_desc']  ?? 'Exclusive deals, seasonal discounts, and bundles — curated for professionals who want the best at the best price.',
                'payment_accounts'    => $paymentAccounts,
            ]
        ]);
    }

    public function update(Request $request)
    {
        $request->validate([
            'maintenance_mode'    => 'boolean',
            'pricing_hero_title'  => 'nullable|string|max:255',
            'pricing_hero_desc'   => 'nullable|string|max:500',
            'pricing_hero_subdesc'=> 'nullable|string|max:500',
            'pricing_faq'         => 'nullable|array',
            'offers_hero_title'   => 'nullable|string|max:255',
            'offers_hero_desc'    => 'nullable|string|max:500',
            'current_password'    => ['nullable', 'required_with:password', 'current_password'],
            'password'            => ['nullable', 'confirmed', Password::defaults()],
            // Payment accounts
            'payment_accounts'              => 'nullable|array',
            'payment_accounts.*.id'         => 'required|string|max:100',
            'payment_accounts.*.label'      => 'required|string|max:100',
            'payment_accounts.*.account_name'   => 'required|string|max:200',
            'payment_accounts.*.account_number' => 'required|string|max:100',
            'payment_accounts.*.qr_image_url'   => 'nullable|string|max:500',
        ]);

        $settingsToUpdate = [
            'maintenance_mode'    => $request->has('maintenance_mode') ? ($request->boolean('maintenance_mode') ? 'true' : 'false') : null,
            'pricing_hero_title'  => $request->input('pricing_hero_title'),
            'pricing_hero_desc'   => $request->input('pricing_hero_desc'),
            'pricing_hero_subdesc'=> $request->input('pricing_hero_subdesc'),
            'pricing_faq'         => $request->has('pricing_faq') ? json_encode($request->input('pricing_faq')) : null,
            'offers_hero_title'   => $request->input('offers_hero_title'),
            'offers_hero_desc'    => $request->input('offers_hero_desc'),
            'payment_accounts'    => $request->has('payment_accounts') ? json_encode($request->input('payment_accounts')) : null,
        ];

        foreach ($settingsToUpdate as $key => $value) {
            if ($value !== null) {
                Setting::updateOrCreate(
                    ['key' => $key],
                    ['value' => (string) $value]
                );
            }
        }

        if ($request->filled('password')) {
            $request->user()->update([
                'password' => Hash::make($request->password),
            ]);
        }

        return back()->with('status', 'settings-updated');
    }
}
