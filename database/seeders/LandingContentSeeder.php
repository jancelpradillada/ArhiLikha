<?php

namespace Database\Seeders;

use App\Models\LandingFeature;
use App\Models\PricingPlan;
use Illuminate\Database\Seeder;

class LandingContentSeeder extends Seeder
{
    public function run(): void
    {
        // ── Landing Features ───────────────────────────────────────────────────
        LandingFeature::truncate();

        $features = [
            [
                'icon'        => '📲',
                'title'       => 'NFC Tap & Share',
                'tagline'     => 'Zero friction, maximum impact.',
                'description' => 'One tap from any modern iPhone or Android — no app required, no download needed. Your full digital identity loads instantly on their screen the moment they touch your card.',
                'perks'       => ['Works with iPhone & Android', 'No app required', 'Instant page load'],
                'gradient'    => 'from-violet-500 to-purple-600',
                'glow_color'  => 'rgba(139,92,246,0.25)',
                'sort_order'  => 1,
                'is_active'   => true,
            ],
            [
                'icon'        => '🎯',
                'title'       => 'Lead Capture',
                'tagline'     => 'Turn every handshake into a prospect.',
                'description' => 'Business profiles gate your digital portfolio behind a smart lead form. Every visitor who wants to see your work first leaves their name, email, and phone — automatically logged in your dashboard.',
                'perks'       => ['Auto-logged to dashboard', 'Custom form fields', 'Export leads as CSV'],
                'gradient'    => 'from-rose-500 to-pink-600',
                'glow_color'  => 'rgba(236,72,153,0.25)',
                'sort_order'  => 2,
                'is_active'   => true,
            ],
            [
                'icon'        => '🗂️',
                'title'       => 'Digital Portfolio',
                'tagline'     => 'Your best work, beautifully presented.',
                'description' => 'Showcase projects, case studies, and achievements with stunning admin-curated templates. Each template is designed to make your work look professional and polished on any screen size.',
                'perks'       => ['Admin-curated templates', 'Mobile-first layouts', 'Media & video support'],
                'gradient'    => 'from-amber-500 to-orange-500',
                'glow_color'  => 'rgba(245,158,11,0.25)',
                'sort_order'  => 3,
                'is_active'   => true,
            ],
            [
                'icon'        => '💳',
                'title'       => 'Bank QR Vault',
                'tagline'     => 'All your payment QRs in one tap.',
                'description' => 'Store all your e-wallet and bank QR codes — GCash, Maya, BDO, BPI, and more — in a single secure vault. Clients pay you in seconds without asking for account numbers.',
                'perks'       => ['GCash, Maya, BDO & more', 'Secure storage', 'Instant payment sharing'],
                'gradient'    => 'from-emerald-500 to-teal-500',
                'glow_color'  => 'rgba(16,185,129,0.25)',
                'sort_order'  => 4,
                'is_active'   => true,
            ],
            [
                'icon'        => '👤',
                'title'       => 'vCard Download',
                'tagline'     => 'One tap — saved to their phonebook.',
                'description' => "Save your full contact details directly to anyone's phone contacts with a single tap. No manual entry, no typos — your name, number, email, and website land perfectly every time.",
                'perks'       => ['Compatible with all phones', 'Full contact details', 'No manual entry'],
                'gradient'    => 'from-sky-500 to-blue-600',
                'glow_color'  => 'rgba(14,165,233,0.25)',
                'sort_order'  => 5,
                'is_active'   => true,
            ],
            [
                'icon'        => '📊',
                'title'       => 'Analytics',
                'tagline'     => "Know who's tapping — and why.",
                'description' => 'See exactly who tapped your card, when they visited, what they clicked, and where they were located. Business-tier analytics include heatmaps and lead funnel tracking to help you close more deals.',
                'perks'       => ['Real-time tap tracking', 'Heatmaps (Business)', 'Lead funnel insights'],
                'gradient'    => 'from-indigo-500 to-violet-600',
                'glow_color'  => 'rgba(99,102,241,0.25)',
                'sort_order'  => 6,
                'is_active'   => true,
            ],
            [
                'icon'        => '👥',
                'title'       => 'Team Management',
                'tagline'     => 'Scale your networking across your entire team.',
                'description' => 'Business accounts can create and manage unlimited sub-accounts for employees. Track aggregate analytics, monitor leads captured by every team member, and ensure consistent branding across your entire organization.',
                'perks'       => ['Manage sub-accounts', 'Aggregated team analytics', 'Team-wide lead tracking'],
                'gradient'    => 'from-fuchsia-500 to-rose-600',
                'glow_color'  => 'rgba(217,70,239,0.25)',
                'sort_order'  => 7,
                'is_active'   => true,
            ],
        ];

        foreach ($features as $feature) {
            LandingFeature::create($feature);
        }

        // ── Pricing Plans ──────────────────────────────────────────────────────
        PricingPlan::truncate();

        $plans = [
            [
                'tier'         => 'Personal',
                'price'        => '₱149',
                'period'       => '/mo',
                'tagline'      => 'Your digital identity, perfected.',
                'gradient'     => 'from-slate-800 to-slate-900',
                'border_class' => 'border-slate-700',
                'badge'        => null,
                'card_features' => [
                    'NFC-enabled digital profile',
                    'Social link hub (unlimited)',
                    'vCard / Save Contact',
                    'Bank QR Vault (up to 3)',
                    'Custom username (/p/you)',
                    'Basic analytics',
                ],
                'compare_features' => [
                    ['name' => 'NFC-enabled profile',        'value' => true],
                    ['name' => 'Social link hub',            'value' => 'Unlimited'],
                    ['name' => 'vCard download',             'value' => true],
                    ['name' => 'Custom username',            'value' => true],
                    ['name' => 'Bank QR Vault',              'value' => 'Up to 3'],
                    ['name' => 'Basic analytics',            'value' => true],
                    ['name' => 'Team Analytics & Leads',     'value' => false],
                    ['name' => 'Team Management',            'value' => false],
                    ['name' => 'Lead Capture gate',          'value' => false],
                    ['name' => 'Full Digital Portfolio',     'value' => false],
                    ['name' => 'Priority support',           'value' => false],
                    ['name' => 'Canva card design included', 'value' => false],
                ],
                'cta_label'      => 'Get Personal',
                'cta_style'      => 'bg-white/10 hover:bg-white/20 text-white border border-white/20',
                'is_highlighted' => false,
                'is_active'      => true,
                'sort_order'     => 1,
            ],
            [
                'tier'         => 'Business',
                'price'        => '₱349',
                'period'       => '/mo',
                'tagline'      => 'Turn every tap into a lead.',
                'gradient'     => 'from-violet-600 to-purple-800',
                'border_class' => 'border-violet-400/40',
                'badge'        => 'Most Popular',
                'card_features' => [
                    'Everything in Personal',
                    'Lead Capture gatekeeper',
                    'Full Digital Portfolio',
                    'Unlimited QR Codes',
                    'Team Management & Sub-accounts',
                    'Aggregated Team Analytics & Leads',
                    'Priority support',
                    'Canva card design included',
                ],
                'compare_features' => [
                    ['name' => 'NFC-enabled profile',        'value' => true],
                    ['name' => 'Social link hub',            'value' => 'Unlimited'],
                    ['name' => 'vCard download',             'value' => true],
                    ['name' => 'Custom username',            'value' => true],
                    ['name' => 'Bank QR Vault',              'value' => 'Unlimited'],
                    ['name' => 'Basic analytics',            'value' => true],
                    ['name' => 'Team Analytics & Leads',     'value' => true],
                    ['name' => 'Team Management',            'value' => true],
                    ['name' => 'Lead Capture gate',          'value' => true],
                    ['name' => 'Full Digital Portfolio',     'value' => true],
                    ['name' => 'Priority support',           'value' => true],
                    ['name' => 'Canva card design included', 'value' => true],
                ],
                'cta_label'      => 'Get Business',
                'cta_style'      => 'bg-white text-violet-700 hover:bg-violet-50 font-bold',
                'is_highlighted' => true,
                'is_active'      => true,
                'sort_order'     => 2,
            ],
        ];

        foreach ($plans as $plan) {
            PricingPlan::create($plan);
        }
    }
}
