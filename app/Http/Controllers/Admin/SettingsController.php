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
        $settings = Setting::getAll();

        $paymentAccounts = isset($settings['payment_accounts'])
            ? json_decode($settings['payment_accounts'], true)
            : [];

        $pricingFaq = isset($settings['pricing_faq'])
            ? json_decode($settings['pricing_faq'], true)
            : [
                ['q' => 'Is there a long-term contract?', 'a' => 'No. ArhiLikha requires no contract or subscription. It is a one-time purchase for the physical smart card, which grants you lifetime access to the digital platform.'],
                ['q' => 'Does the physical NFC card cost extra?', 'a' => 'The physical NFC card is the product itself. When you buy a card, you get lifetime access to the system included.'],
                ['q' => 'Can I upgrade my account later?', 'a' => 'Absolutely. You can purchase a Business card at any time to upgrade your account capabilities and gain access to advanced features.'],
                ['q' => 'What payment methods do you accept?', 'a' => 'We accept GCash, Maya, bank transfer (BDO, BPI, UnionBank), and major credit/debit cards. All transactions are secured.'],
            ];

        return Inertia::render('Admin/Settings', [
            'settings' => [
                // 1. General & Brand
                'platform_name'       => $settings['platform_name'] ?? 'ArhiLikha',
                'platform_tagline'    => $settings['platform_tagline'] ?? 'Smart NFC Digital Identity & Portfolios',
                'support_email'       => $settings['support_email'] ?? 'support@arhilikhaph.com',
                'support_phone'       => $settings['support_phone'] ?? '+63 900 000 0000',
                'currency_symbol'     => $settings['currency_symbol'] ?? '₱',
                'currency_code'       => $settings['currency_code'] ?? 'PHP',
                'social_facebook'     => $settings['social_facebook'] ?? '',
                'social_instagram'    => $settings['social_instagram'] ?? '',
                'social_linkedin'     => $settings['social_linkedin'] ?? '',
                'social_tiktok'       => $settings['social_tiktok'] ?? '',

                // 2. Payment Accounts
                'payment_accounts'    => $paymentAccounts,

                // 3. Hardware & Fulfillment
                'card_customization_fee'    => $settings['card_customization_fee'] ?? '150',
                'shipping_fee_metro_manila' => $settings['shipping_fee_metro_manila'] ?? '100',
                'shipping_fee_provincial'   => $settings['shipping_fee_provincial'] ?? '180',
                'free_shipping_threshold'   => $settings['free_shipping_threshold'] ?? '2000',
                'estimated_turnaround'      => $settings['estimated_turnaround'] ?? '3–5 Business Days',
                'card_packaging_notes'      => $settings['card_packaging_notes'] ?? 'Includes customized smart NFC card, QR card backup, and quick start guide.',

                // 4. Marketplace & Store
                'store_enabled'             => !isset($settings['store_enabled']) || $settings['store_enabled'] === 'true',
                'max_products_personal'     => $settings['max_products_personal'] ?? '10',
                'max_products_business'     => $settings['max_products_business'] ?? '100',
                'allow_cod'                 => !isset($settings['allow_cod']) || $settings['allow_cod'] === 'true',
                'order_cancellation_hours'  => $settings['order_cancellation_hours'] ?? '24',

                // 5. Membership & Access
                'allow_registration'        => !isset($settings['allow_registration']) || $settings['allow_registration'] === 'true',
                'require_email_verification'=> isset($settings['require_email_verification']) && $settings['require_email_verification'] === 'true',
                'free_subscription_months'  => $settings['free_subscription_months'] ?? '2',
                'default_account_type'      => $settings['default_account_type'] ?? 'personal',

                // 6. CMS & FAQ
                'landing_hero_badge'  => $settings['landing_hero_badge'] ?? 'NFC · Digital Identity · Lead Management',
                'landing_hero_title'  => $settings['landing_hero_title'] ?? 'Your identity,<br /><span class="gradient-text">one tap away.</span>',
                'landing_hero_desc'   => $settings['landing_hero_desc'] ?? 'ArhiLikha turns a physical NFC card into a living digital profile — complete with portfolio, lead capture, bank QR vault, and real-time analytics.',
                'pricing_hero_title'  => $settings['pricing_hero_title'] ?? 'Pick your <span class="gradient-text">card</span>',
                'pricing_hero_desc'   => $settings['pricing_hero_desc']  ?? 'Purchase your physical smart ID once and get full lifetime access to the entire ArhiLikha platform.',
                'pricing_hero_subdesc'=> $settings['pricing_hero_subdesc'] ?? 'No hidden fees. One-time purchase. Lifetime access.',
                'pricing_faq'         => $pricingFaq,
                'offers_hero_title'   => $settings['offers_hero_title'] ?? 'Special <span class="gradient-text">Offers</span>',
                'offers_hero_desc'    => $settings['offers_hero_desc']  ?? 'Exclusive deals, seasonal discounts, and bundles — curated for professionals who want the best at the best price.',

                // 7. Security & Operations
                'maintenance_mode'    => isset($settings['maintenance_mode']) && $settings['maintenance_mode'] === 'true',
                'maintenance_message' => $settings['maintenance_message'] ?? 'ArhiLikha is currently undergoing scheduled maintenance. We expect to be back online shortly.',
                'admin_notify_emails' => $settings['admin_notify_emails'] ?? '',
            ]
        ]);
    }

    public function update(Request $request)
    {
        $request->validate([
            // General
            'platform_name'       => 'nullable|string|max:100',
            'platform_tagline'    => 'nullable|string|max:200',
            'support_email'       => 'nullable|email|max:150',
            'support_phone'       => 'nullable|string|max:50',
            'currency_symbol'     => 'nullable|string|max:10',
            'currency_code'       => 'nullable|string|max:10',
            'social_facebook'     => 'nullable|url|max:255',
            'social_instagram'    => 'nullable|url|max:255',
            'social_linkedin'     => 'nullable|url|max:255',
            'social_tiktok'       => 'nullable|url|max:255',

            // Hardware & Shipping
            'card_customization_fee'    => 'nullable|numeric|min:0',
            'shipping_fee_metro_manila' => 'nullable|numeric|min:0',
            'shipping_fee_provincial'   => 'nullable|numeric|min:0',
            'free_shipping_threshold'   => 'nullable|numeric|min:0',
            'estimated_turnaround'      => 'nullable|string|max:100',
            'card_packaging_notes'      => 'nullable|string|max:500',

            // Store Policies
            'store_enabled'             => 'nullable|boolean',
            'max_products_personal'     => 'nullable|integer|min:1',
            'max_products_business'     => 'nullable|integer|min:1',
            'allow_cod'                 => 'boolean',
            'order_cancellation_hours'  => 'nullable|integer|min:0',

            // Access
            'allow_registration'        => 'boolean',
            'require_email_verification'=> 'boolean',
            'free_subscription_months'  => 'nullable|integer|min:0',
            'default_account_type'      => 'nullable|in:personal,business',

            // CMS
            'landing_hero_badge'  => 'nullable|string|max:100',
            'landing_hero_title'  => 'nullable|string|max:255',
            'landing_hero_desc'   => 'nullable|string|max:1000',
            'pricing_hero_title'  => 'nullable|string|max:255',
            'pricing_hero_desc'   => 'nullable|string|max:500',
            'pricing_hero_subdesc'=> 'nullable|string|max:500',
            'pricing_faq'         => 'nullable|array',
            'offers_hero_title'   => 'nullable|string|max:255',
            'offers_hero_desc'    => 'nullable|string|max:500',

            // Security
            'maintenance_mode'    => 'boolean',
            'maintenance_message' => 'nullable|string|max:1000',
            'admin_notify_emails' => 'nullable|string|max:500',
            'current_password'    => ['nullable', 'required_with:password', 'current_password'],
            'password'            => ['nullable', 'confirmed', Password::defaults()],

            // Payment accounts
            'payment_accounts'                  => 'nullable|array',
            'payment_accounts.*.id'             => 'required|string|max:100',
            'payment_accounts.*.label'          => 'required|string|max:100',
            'payment_accounts.*.account_name'   => 'required|string|max:200',
            'payment_accounts.*.account_number' => 'required|string|max:100',
            'payment_accounts.*.qr_image_url'   => 'nullable|string|max:500',
        ]);

        $keys = [
            'platform_name',
            'platform_tagline',
            'support_email',
            'support_phone',
            'currency_symbol',
            'currency_code',
            'social_facebook',
            'social_instagram',
            'social_linkedin',
            'social_tiktok',
            'card_customization_fee',
            'shipping_fee_metro_manila',
            'shipping_fee_provincial',
            'free_shipping_threshold',
            'estimated_turnaround',
            'card_packaging_notes',
            'max_products_personal',
            'max_products_business',
            'order_cancellation_hours',
            'free_subscription_months',
            'default_account_type',
            'landing_hero_badge',
            'landing_hero_title',
            'landing_hero_desc',
            'pricing_hero_title',
            'pricing_hero_desc',
            'pricing_hero_subdesc',
            'offers_hero_title',
            'offers_hero_desc',
            'maintenance_message',
            'admin_notify_emails',
        ];

        foreach ($keys as $key) {
            if ($request->has($key)) {
                Setting::set($key, (string) $request->input($key, ''));
            }
        }

        // Booleans
        if ($request->has('store_enabled')) {
            Setting::set('store_enabled', $request->boolean('store_enabled') ? 'true' : 'false');
        }
        if ($request->has('allow_cod')) {
            Setting::set('allow_cod', $request->boolean('allow_cod') ? 'true' : 'false');
        }
        if ($request->has('allow_registration')) {
            Setting::set('allow_registration', $request->boolean('allow_registration') ? 'true' : 'false');
        }
        if ($request->has('require_email_verification')) {
            Setting::set('require_email_verification', $request->boolean('require_email_verification') ? 'true' : 'false');
        }
        if ($request->has('maintenance_mode')) {
            Setting::set('maintenance_mode', $request->boolean('maintenance_mode') ? 'true' : 'false');
        }

        // Arrays / JSON
        if ($request->has('payment_accounts')) {
            Setting::set('payment_accounts', $request->input('payment_accounts', []));
        }
        if ($request->has('pricing_faq')) {
            Setting::set('pricing_faq', $request->input('pricing_faq', []));
        }

        if ($request->filled('password')) {
            $request->user()->update([
                'password' => Hash::make($request->password),
            ]);
        }

        return back()->with('success', 'Platform settings updated successfully.');
    }
}
