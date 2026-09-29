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

        $parentBusiness = null;
        $parentPortfolio = null;

        if ($user->isSubAccount()) {
            $parent = $user->parentAccount()->first();
            if ($parent) {
                $parentBusiness = [
                    'id'       => $parent->id,
                    'name'     => $parent->name,
                    'username' => $parent->username,
                    'avatar'   => $parent->profile_data['avatar'] ?? null,
                    'tagline'  => $parent->profile_data['tagline'] ?? null,
                ];
                $parentPortfolio = $parent->portfolio()->with('template')->first();
            }
        }

        return Inertia::render('Dashboard/Portfolio', [
            'portfolio'        => $portfolio,
            'templates'        => $templates,
            'is_main_business' => $user->isParent(),
            'is_sub_account'   => $user->isSubAccount(),
            'parent_business'  => $parentBusiness,
            'parent_portfolio' => $parentPortfolio,
        ]);
    }

    /**
     * Update or create the portfolio.
     */
    public function update(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'template_id' => 'nullable|exists:portfolio_templates,id',
            'custom_data' => 'nullable|array',
        ]);

        $user = $request->user();

        $templateId = $validated['template_id'] ?? null;
        if (!$templateId) {
            $existing = $user->portfolio()->value('template_id');
            if ($existing) {
                $templateId = $existing;
            } else {
                $defaultTpl = PortfolioTemplate::first();
                if (!$defaultTpl) {
                    $defaultTpl = PortfolioTemplate::create([
                        'name' => 'Default Theme',
                        'slug' => 'default-theme',
                        'description' => 'System default responsive portfolio theme',
                        'layout_config' => [
                            'accent_color' => '#D4AF5A',
                            'bg_style' => 'dark',
                            'font_family' => 'Outfit',
                            'hero_layout' => 'centered',
                            'projects_layout' => 'grid',
                            'show_sections' => ['hero', 'projects', 'skills', 'timeline', 'certs'],
                        ],
                        'is_active' => true,
                    ]);
                }
                $templateId = $defaultTpl->id;
            }
        }

        $portfolio = $user->portfolio()->updateOrCreate(
            ['user_id' => $user->id],
            [
                'template_id' => $templateId,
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
