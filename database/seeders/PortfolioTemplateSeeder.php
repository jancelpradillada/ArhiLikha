<?php

namespace Database\Seeders;

use App\Models\PortfolioTemplate;
use Illuminate\Database\Seeder;

class PortfolioTemplateSeeder extends Seeder
{
    public function run(): void
    {
        $templates = [
            [
                'name'          => 'Creative Masonry',
                'slug'          => 'creative-masonry',
                'description'   => 'A dynamic, uneven grid layout ideal for photographers and designers.',
                'preview_image' => 'https://images.unsplash.com/photo-1507238692062-71c00ed6651a?auto=format&fit=crop&q=80&w=400&h=300',
                'is_published'  => true,
                'layout_config' => [
                    'accent_color'    => '#7c3aed',
                    'bg_style'        => 'dark',
                    'font_family'     => 'Outfit',
                    'hero_layout'     => 'centered',
                    'projects_layout' => 'masonry',
                    'show_sections'   => ['hero', 'projects', 'skills', 'timeline', 'certs'],
                ],
            ],
            [
                'name'          => 'Corporate Case Study',
                'slug'          => 'corporate-case-study',
                'description'   => 'A structured, wide-row layout with heavy emphasis on text, metrics, and outcomes.',
                'preview_image' => 'https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&q=80&w=400&h=300',
                'is_published'  => true,
                'layout_config' => [
                    'accent_color'    => '#0284c7',
                    'bg_style'        => 'dark',
                    'font_family'     => 'Inter',
                    'hero_layout'     => 'split',
                    'projects_layout' => 'grid',
                    'show_sections'   => ['hero', 'projects', 'skills', 'timeline', 'certs'],
                ],
            ],
            [
                'name'          => 'Minimalist Slide',
                'slug'          => 'minimalist-slide',
                'description'   => 'A clean, single-column showcase that focuses on large imagery and minimal text.',
                'preview_image' => 'https://images.unsplash.com/photo-1512314889357-e157c22f938d?auto=format&fit=crop&q=80&w=400&h=300',
                'is_published'  => true,
                'layout_config' => [
                    'accent_color'    => '#059669',
                    'bg_style'        => 'dark',
                    'font_family'     => 'DM Sans',
                    'hero_layout'     => 'minimal',
                    'projects_layout' => 'cinematic',
                    'show_sections'   => ['hero', 'projects', 'skills', 'timeline', 'certs'],
                ],
            ],
            [
                'name'          => 'Dark Minimal',
                'slug'          => 'dark-minimal',
                'description'   => 'Sleek dark gradient theme with split hero layout.',
                'preview_image' => null,
                'is_published'  => true,
                'layout_config' => [
                    'accent_color'    => '#6d28d9',
                    'bg_style'        => 'gradient',
                    'font_family'     => 'Outfit',
                    'hero_layout'     => 'split',
                    'projects_layout' => 'grid',
                    'show_sections'   => ['hero', 'projects', 'skills', 'timeline', 'certs'],
                ],
            ],
        ];

        foreach ($templates as $template) {
            PortfolioTemplate::updateOrCreate(['slug' => $template['slug']], $template);
        }
    }
}
