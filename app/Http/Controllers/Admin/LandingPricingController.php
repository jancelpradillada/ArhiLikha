<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\PricingPlan;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class LandingPricingController extends Controller
{
    public function index(): Response
    {
        $plans = PricingPlan::orderBy('sort_order')->get();

        return Inertia::render('Admin/LandingPricing', [
            'plans' => $plans,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'tier'             => 'required|string|max:50',
            'price'            => 'required|string|max:20',
            'period'           => 'required|string|max:10',
            'tagline'          => 'nullable|string|max:200',
            'gradient'         => 'required|string|max:100',
            'border_class'     => 'required|string|max:100',
            'badge'            => 'nullable|string|max:50',
            'card_features'    => 'required|array',
            'card_features.*'  => 'string|max:200',
            'compare_features' => 'required|array',
            'compare_features.*.name'  => 'required|string|max:100',
            'compare_features.*.value' => 'required',
            'cta_label'        => 'required|string|max:50',
            'cta_style'        => 'required|string|max:200',
            'is_highlighted'   => 'boolean',
            'is_active'        => 'boolean',
            'sort_order'       => 'integer|min:0',
        ]);

        PricingPlan::create($validated);

        return back()->with('message', 'Pricing plan created successfully.');
    }

    public function update(Request $request, PricingPlan $plan)
    {
        $validated = $request->validate([
            'tier'             => 'required|string|max:50',
            'price'            => 'required|string|max:20',
            'period'           => 'required|string|max:10',
            'tagline'          => 'nullable|string|max:200',
            'gradient'         => 'required|string|max:100',
            'border_class'     => 'required|string|max:100',
            'badge'            => 'nullable|string|max:50',
            'card_features'    => 'required|array',
            'card_features.*'  => 'string|max:200',
            'compare_features' => 'required|array',
            'compare_features.*.name'  => 'required|string|max:100',
            'compare_features.*.value' => 'required',
            'cta_label'        => 'required|string|max:50',
            'cta_style'        => 'required|string|max:200',
            'is_highlighted'   => 'boolean',
            'is_active'        => 'boolean',
            'sort_order'       => 'integer|min:0',
        ]);

        $plan->update($validated);

        return back()->with('message', 'Pricing plan updated successfully.');
    }

    public function destroy(PricingPlan $plan)
    {
        $plan->delete();

        return back()->with('message', 'Pricing plan deleted.');
    }
}
