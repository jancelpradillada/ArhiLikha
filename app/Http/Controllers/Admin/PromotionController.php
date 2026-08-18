<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Promotion;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PromotionController extends Controller
{
    public function index(): Response
    {
        $promotions = Promotion::latest()->get();

        return Inertia::render('Admin/Promotions', [
            'promotions' => $promotions,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'title'               => 'required|string|max:200',
            'description'         => 'nullable|string|max:1000',
            'image_url'           => 'nullable|url|max:500',
            'call_to_action_link' => 'nullable|url|max:500',
            'is_active'           => 'boolean',
        ]);

        Promotion::create($validated);

        return back()->with('message', 'Promotion created successfully.');
    }

    public function update(Request $request, Promotion $promotion)
    {
        $validated = $request->validate([
            'title'               => 'required|string|max:200',
            'description'         => 'nullable|string|max:1000',
            'image_url'           => 'nullable|url|max:500',
            'call_to_action_link' => 'nullable|url|max:500',
            'is_active'           => 'boolean',
        ]);

        $promotion->update($validated);

        return back()->with('message', 'Promotion updated successfully.');
    }

    public function destroy(Promotion $promotion)
    {
        $promotion->delete();

        return back()->with('message', 'Promotion deleted.');
    }
}
