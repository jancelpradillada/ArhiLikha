<?php

namespace App\Http\Controllers;

use App\Models\LandingFeature;
use App\Models\PricingPlan;
use App\Models\Promotion;
use Inertia\Inertia;
use Inertia\Response;

class MarketingController extends Controller
{
    /**
     * Homepage — hero + teasers.
     */
    public function index(): Response
    {
        $features = LandingFeature::active()->ordered()->get();
        $plans    = PricingPlan::active()->ordered()->get();

        $promotions = Promotion::active()
            ->latest()
            ->get(['id', 'title', 'description', 'image_url', 'call_to_action_link']);

        $settings = \App\Models\Setting::whereIn('key', [
            'landing_hero_badge',
            'landing_hero_title',
            'landing_hero_desc',
            'pricing_hero_title',
            'pricing_hero_desc',
            'pricing_hero_subdesc',
            'offers_hero_title',
            'offers_hero_desc',
        ])->pluck('value', 'key');

        return Inertia::render('Welcome', [
            'features'    => $features,
            'plans'       => $plans,
            'promotions'  => $promotions,
            'pageContent' => [
                'landing_hero_badge'   => $settings['landing_hero_badge'] ?? 'NFC · Digital Identity · Lead Management',
                'landing_hero_title'   => $settings['landing_hero_title'] ?? 'Your identity,<br /><span class="gradient-text">one tap away.</span>',
                'landing_hero_desc'    => $settings['landing_hero_desc'] ?? 'ArhiLikha turns a physical NFC card into a living digital profile — complete with portfolio, lead capture, bank QR vault, and real-time analytics.',
                'pricing_hero_title'   => $settings['pricing_hero_title'] ?? 'Pick your <span class="gradient-text">card</span>',
                'pricing_hero_desc'    => $settings['pricing_hero_desc'] ?? 'Purchase your physical smart ID once and get full lifetime access to the entire ArhiLikha platform.',
                'pricing_hero_subdesc' => $settings['pricing_hero_subdesc'] ?? 'No hidden fees. One-time purchase. Lifetime access.',
            ],
        ]);
    }

    /**
     * Dedicated Features page — data-driven from DB.
     */
    public function features(): Response
    {
        $features = LandingFeature::active()->ordered()->get();

        return Inertia::render('Features', [
            'features' => $features,
        ]);
    }

    /**
     * Dedicated Pricing page — data-driven from DB.
     */
    public function pricing(): Response
    {
        $plans = PricingPlan::active()->ordered()->get();
        
        $settings = \App\Models\Setting::whereIn('key', [
            'pricing_hero_title', 'pricing_hero_desc', 'pricing_hero_subdesc', 'pricing_faq'
        ])->pluck('value', 'key');

        return Inertia::render('Pricing', [
            'plans' => $plans,
            'pageContent' => [
                'pricing_hero_title' => $settings['pricing_hero_title'] ?? 'Pick your <span class="gradient-text">card</span>',
                'pricing_hero_desc'  => $settings['pricing_hero_desc']  ?? 'Purchase your physical smart ID once and get full lifetime access to the entire ArhiLikha platform.',
                'pricing_hero_subdesc' => $settings['pricing_hero_subdesc'] ?? 'No hidden fees. One-time purchase. Lifetime access.',
                'pricing_faq' => isset($settings['pricing_faq']) ? json_decode($settings['pricing_faq'], true) : null,
            ]
        ]);
    }

    /**
     * Dedicated Offers / Promotions page.
     */
    public function offers(): Response
    {
        $promotions = Promotion::active()
            ->latest()
            ->get(['id', 'title', 'description', 'image_url', 'call_to_action_link']);

        $settings = \App\Models\Setting::whereIn('key', ['offers_hero_title', 'offers_hero_desc'])->pluck('value', 'key');

        return Inertia::render('Offers', [
            'promotions' => $promotions,
            'pageContent' => [
                'offers_hero_title' => $settings['offers_hero_title'] ?? 'Special <span className="gradient-text">Offers</span>',
                'offers_hero_desc' => $settings['offers_hero_desc'] ?? 'Exclusive deals, seasonal discounts, and bundles — curated for professionals who want the best at the best price.',
            ]
        ]);
    }
}
