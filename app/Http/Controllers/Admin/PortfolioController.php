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
        $query = User::whereHas('portfolio', function ($q) {
                $q->whereNotNull('custom_data');
            })
            ->with(['portfolio.template'])
            ->select('id', 'name', 'username', 'email');

        if ($search = $request->input('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('username', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%");
            });
        }

        if ($templateId = $request->input('template_id')) {
            if ($templateId !== 'all') {
                $query->whereHas('portfolio', function ($q) use ($templateId) {
                    $q->where('template_id', $templateId);
                });
            }
        }

        $users = $query->paginate(15)->withQueryString();
            
        $users->getCollection()->transform(function ($user) {
            $portfolio = $user->portfolio;
            $data = $portfolio ? $portfolio->custom_data : [];
            $projectsCount = isset($data['projects']) && is_array($data['projects']) ? count($data['projects']) : 0;
            return [
                'id'                 => $user->id,
                'name'               => $user->name,
                'username'           => $user->username,
                'email'              => $user->email,
                'projects_count'     => $projectsCount,
                'hero_statement'     => $data['hero_statement'] ?? null,
                'template_name'      => $portfolio && $portfolio->template ? $portfolio->template->name : null,
                'is_hidden_by_admin' => !empty($data['is_hidden_by_admin']),
            ];
        });

        $templates = PortfolioTemplate::select('id', 'name')->orderBy('name')->get();

        return Inertia::render('Admin/Portfolios', [
            'users'     => $users,
            'templates' => $templates,
            'filters'   => [
                'search'      => $request->input('search', ''),
                'template_id' => $request->input('template_id', 'all'),
            ],
        ]);
    }

    public function toggleModerate(User $user)
    {
        if ($user->portfolio) {
            $data = $user->portfolio->custom_data ?? [];
            $data['is_hidden_by_admin'] = !($data['is_hidden_by_admin'] ?? false);
            $user->portfolio->custom_data = $data;
            $user->portfolio->save();

            $status = $data['is_hidden_by_admin'] ? 'hidden' : 'visible';
            return redirect()->back()->with('success', "Portfolio for {$user->name} is now {$status}.");
        }

        return redirect()->back()->withErrors(['error' => 'Portfolio not found.']);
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

