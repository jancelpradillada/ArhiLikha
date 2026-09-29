<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\PortfolioTemplate;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Str;

class PortfolioController extends Controller
{
    // ── User Portfolios CRM ────────────────────────────────────────────────
    public function index(Request $request)
    {
        $users = User::whereHas('portfolio', function ($q) {
                $q->whereNotNull('custom_data');
            })
            ->with('portfolio')
            ->select('id', 'name', 'username', 'email')
            ->paginate(15);
            
        $users->getCollection()->transform(function ($user) {
            $data = $user->portfolio ? $user->portfolio->custom_data : [];
            $projectsCount = isset($data['projects']) && is_array($data['projects']) ? count($data['projects']) : 0;
            return [
                'id'             => $user->id,
                'name'           => $user->name,
                'username'       => $user->username,
                'email'          => $user->email,
                'projects_count' => $projectsCount,
                'hero_statement' => $data['hero_statement'] ?? null,
            ];
        });

        return Inertia::render('Admin/Portfolios', [
            'users' => $users
        ]);
    }
    
    public function destroy(User $user)
    {
        if ($user->portfolio) {
            $user->portfolio->custom_data = null;
            $user->portfolio->save();
        }
        
        return redirect()->back()->with('success', 'Portfolio data deleted successfully.');
    }

    // ── Portfolio Templates CRUD ───────────────────────────────────────────
    public function templates()
    {
        $templates = PortfolioTemplate::withCount('portfolios')
            ->orderByDesc('created_at')
            ->get();

        return Inertia::render('Admin/PortfolioTemplates', [
            'templates' => $templates,
        ]);
    }

    public function storeTemplate(Request $request)
    {
        $validated = $request->validate([
            'name'                          => 'required|string|max:120',
            'slug'                          => 'nullable|string|max:120|unique:portfolio_templates,slug',
            'description'                   => 'nullable|string|max:500',
            'layout_config'                 => 'required|array',
            'layout_config.accent_color'    => 'required|string|max:30',
            'layout_config.bg_style'        => 'required|in:dark,light,gradient',
            'layout_config.font_family'     => 'required|string|max:80',
            'layout_config.hero_layout'     => 'required|in:centered,split,minimal',
            'layout_config.projects_layout' => 'required|in:grid,masonry,cinematic',
            'layout_config.show_sections'   => 'required|array',
            'is_published'                  => 'boolean',
        ]);

        $validated['slug'] = $validated['slug']
            ? Str::slug($validated['slug'])
            : Str::slug($validated['name']);

        $validated['is_published'] = $request->has('is_published') ? (bool) $request->input('is_published') : true;

        PortfolioTemplate::create($validated);

        return redirect()->back()->with('success', 'Template created successfully.');
    }

    public function updateTemplate(Request $request, PortfolioTemplate $template)
    {
        $validated = $request->validate([
            'name'                          => 'required|string|max:120',
            'slug'                          => 'nullable|string|max:120|unique:portfolio_templates,slug,' . $template->id,
            'description'                   => 'nullable|string|max:500',
            'layout_config'                 => 'required|array',
            'layout_config.accent_color'    => 'required|string|max:30',
            'layout_config.bg_style'        => 'required|in:dark,light,gradient',
            'layout_config.font_family'     => 'required|string|max:80',
            'layout_config.hero_layout'     => 'required|in:centered,split,minimal',
            'layout_config.projects_layout' => 'required|in:grid,masonry,cinematic',
            'layout_config.show_sections'   => 'required|array',
            'is_published'                  => 'boolean',
        ]);

        if (!empty($validated['slug'])) {
            $validated['slug'] = Str::slug($validated['slug']);
        }

        $template->update($validated);

        return redirect()->back()->with('success', 'Template updated successfully.');
    }

    public function togglePublish(PortfolioTemplate $template)
    {
        $template->update(['is_published' => !$template->is_published]);

        return redirect()->back()->with('success', $template->is_published
            ? "'{$template->name}' is now published and available to users."
            : "'{$template->name}' was unpublished and moved to drafts."
        );
    }

    public function destroyTemplate(PortfolioTemplate $template)
    {
        if ($template->portfolios()->count() > 0) {
            return redirect()->back()->withErrors([
                'error' => 'Cannot delete: ' . $template->portfolios()->count() . ' user(s) are using this template.',
            ]);
        }

        $template->delete();

        return redirect()->back()->with('success', 'Template deleted.');
    }
}

