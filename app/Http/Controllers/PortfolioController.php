<?php

namespace App\Http\Controllers;

use App\Models\Portfolio;
use App\Models\PortfolioTemplate;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Http\JsonResponse;

class PortfolioController extends Controller
{
    /**
     * Show the user's portfolio dashboard.
     */
    public function edit(Request $request): Response
    {
        $user = $request->user();
        
        $portfolio = $user->portfolio()->with('template')->first();
        $templates = PortfolioTemplate::published()->get();

        return Inertia::render('Dashboard/Portfolio', [
            'portfolio' => $portfolio,
            'templates' => $templates,
        ]);
    }

    /**
     * Update or create the portfolio.
     */
    public function update(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'template_id' => 'required|exists:portfolio_templates,id',
            'custom_data' => 'nullable|array',
        ]);

        $user = $request->user();



        $portfolio = $user->portfolio()->updateOrCreate(
            ['user_id' => $user->id],
            [
                'template_id' => $validated['template_id'],
                'custom_data' => $validated['custom_data'] ?? [],
            ]
        );

        return response()->json([
            'success' => true,
            'message' => 'Portfolio updated successfully.',
            'portfolio' => $portfolio->load('template'),
        ]);
    }
}
