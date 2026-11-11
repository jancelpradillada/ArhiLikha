<?php

namespace Tests\Feature;

use App\Models\Portfolio;
use App\Models\PortfolioTemplate;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PortfolioTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_can_view_portfolio_editor_dashboard()
    {
        $user = User::factory()->create([
            'email_verified_at' => now(),
            'nfc_active' => true,
        ]);

        $response = $this->actingAs($user)->get(route('portfolio.edit'));

        $response->assertStatus(200);
        $response->assertInertia(fn ($page) => $page->component('Dashboard/Portfolio'));
    }

    public function test_user_can_update_portfolio_template_and_custom_data()
    {
        $user = User::factory()->create([
            'email_verified_at' => now(),
            'nfc_active' => true,
        ]);

        $template = PortfolioTemplate::create([
            'name' => 'Signature Theme',
            'slug' => 'signature-theme',
            'description' => 'Architectural signature showcase',
            'layout_config' => ['accent_color' => '#D4AF5A'],
            'is_published' => true,
        ]);

        $customData = [
            'layout_type' => 'signature',
            'hero_statement' => 'Crafting sustainable luxury spaces.',
            'about_us' => 'Modern architectural design studio.',
            'projects' => [
                [
                    'id' => 'proj-1',
                    'title' => 'Green Tower',
                    'subtitle' => 'Turnkey Architecture',
                    'challenge' => 'Zero carbon footprint design',
                    'process' => 'Passive cooling and solar alignment',
                    'result' => 'Award-winning sustainable skyscraper',
                ],
            ],
            'skills' => ['Revit', 'BIM', 'Sustainable Architecture'],
        ];

        $response = $this->actingAs($user)->patchJson(route('portfolio.update'), [
            'template_id' => $template->id,
            'custom_data' => $customData,
        ]);

        $response->assertStatus(200);
        $response->assertJson([
            'success' => true,
            'message' => 'Portfolio updated successfully.',
        ]);

        $this->assertDatabaseHas('portfolios', [
            'user_id' => $user->id,
            'template_id' => $template->id,
        ]);

        $savedPortfolio = Portfolio::where('user_id', $user->id)->first();
        $this->assertEquals('signature', $savedPortfolio->custom_data['layout_type']);
        $this->assertEquals('Crafting sustainable luxury spaces.', $savedPortfolio->custom_data['hero_statement']);
    }

    public function test_sub_account_inherits_parent_portfolio_context()
    {
        $parent = User::factory()->create([
            'account_type' => 'business',
            'email_verified_at' => now(),
            'nfc_active' => true,
        ]);

        $subAccount = User::factory()->create([
            'parent_id' => $parent->id,
            'email_verified_at' => now(),
            'nfc_active' => true,
        ]);

        $response = $this->actingAs($subAccount)->get(route('portfolio.edit'));

        $response->assertStatus(200);
        $response->assertInertia(fn ($page) => $page
            ->component('Dashboard/Portfolio')
            ->where('is_sub_account', true)
            ->where('parent_business.id', $parent->id)
        );
    }

    public function test_public_user_can_view_published_portfolio()
    {
        $user = User::factory()->create([
            'username' => 'architectjane',
            'nfc_active' => true,
        ]);

        $template = PortfolioTemplate::create([
            'name' => 'Signature Theme',
            'slug' => 'signature-theme',
            'description' => 'Architectural signature showcase',
            'layout_config' => ['accent_color' => '#D4AF5A'],
            'is_published' => true,
        ]);

        Portfolio::create([
            'user_id' => $user->id,
            'template_id' => $template->id,
            'custom_data' => [
                'hero_statement' => 'Designing modern urban dwellings.',
            ],
        ]);

        $response = $this->get(route('public.portfolio', ['username' => 'architectjane']));

        $response->assertStatus(200);
        $response->assertInertia(fn ($page) => $page
            ->component('Portfolio/Show')
            ->where('profile.username', 'architectjane')
        );
    }

    public function test_public_portfolio_returns_404_if_user_not_found()
    {
        $response = $this->get(route('public.portfolio', ['username' => 'nonexistent_architect_user']));

        $response->assertStatus(404);
    }

    public function test_admin_can_manage_portfolio_templates()
    {
        $admin = User::factory()->create([
            'system_role' => 'admin',
            'email_verified_at' => now(),
        ]);

        // Create template
        $response = $this->actingAs($admin)->post(route('admin.portfolio-templates.store'), [
            'name' => 'Minimalist Studio',
            'slug' => 'minimalist-studio',
            'description' => 'Ultra sleek clean layout',
            'layout_config' => [
                'accent_color' => '#111827',
                'bg_style' => 'dark',
                'font_family' => 'Outfit',
                'hero_layout' => 'centered',
                'projects_layout' => 'grid',
                'show_sections' => ['hero', 'projects', 'skills'],
            ],
            'is_published' => true,
        ]);

        $response->assertSessionHasNoErrors();
        $this->assertDatabaseHas('portfolio_templates', [
            'slug' => 'minimalist-studio',
            'is_published' => true,
        ]);

        $template = PortfolioTemplate::where('slug', 'minimalist-studio')->first();

        // Toggle publish
        $toggleResponse = $this->actingAs($admin)->post(route('admin.portfolio-templates.toggle-publish', $template));
        $toggleResponse->assertSessionHasNoErrors();

        $this->assertDatabaseHas('portfolio_templates', [
            'id' => $template->id,
            'is_published' => false,
        ]);
    }
}
