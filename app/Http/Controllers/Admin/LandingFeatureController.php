<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\LandingFeature;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class LandingFeatureController extends Controller
{
    public function index(): Response
    {
        $features = LandingFeature::orderBy('sort_order')->get();

        return Inertia::render('Admin/LandingFeatures', [
            'features' => $features,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'icon'        => 'required|string|max:10',
            'title'       => 'required|string|max:100',
            'tagline'     => 'nullable|string|max:150',
            'description' => 'required|string|max:1000',
            'perks'       => 'nullable|array',
            'perks.*'     => 'string|max:100',
            'gradient'    => 'required|string|max:100',
            'glow_color'  => 'nullable|string|max:50',
            'sort_order'  => 'integer|min:0',
            'is_active'   => 'boolean',
        ]);

        LandingFeature::create($validated);

        return back()->with('message', 'Feature created successfully.');
    }

    public function update(Request $request, LandingFeature $feature)
    {
        $validated = $request->validate([
            'icon'        => 'required|string|max:10',
            'title'       => 'required|string|max:100',
            'tagline'     => 'nullable|string|max:150',
            'description' => 'required|string|max:1000',
            'perks'       => 'nullable|array',
            'perks.*'     => 'string|max:100',
            'gradient'    => 'required|string|max:100',
            'glow_color'  => 'nullable|string|max:50',
            'sort_order'  => 'integer|min:0',
            'is_active'   => 'boolean',
        ]);

        $feature->update($validated);

        return back()->with('message', 'Feature updated successfully.');
    }

    public function destroy(LandingFeature $feature)
    {
        $feature->delete();

        return back()->with('message', 'Feature deleted.');
    }
}
