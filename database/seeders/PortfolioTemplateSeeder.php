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
                'layout_config' => ['style' => 'masonry'],
            ],
            [
                'name'          => 'Corporate Case Study',
                'slug'          => 'corporate-case-study',
                'description'   => 'A structured, wide-row layout with heavy emphasis on text, metrics, and outcomes.',
                'preview_image' => 'https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&q=80&w=400&h=300',
                'is_published'  => true,
                'layout_config' => ['style' => 'corporate'],
            ],
            [
                'name'          => 'Minimalist Slide',
                'slug'          => 'minimalist-slide',
                'description'   => 'A clean, single-column showcase that focuses on large imagery and minimal text.',
                'preview_image' => 'https://images.unsplash.com/photo-1512314889357-e157c22f938d?auto=format&fit=crop&q=80&w=400&h=300',
                'is_published'  => true,
                'layout_config' => ['style' => 'minimalist'],
            ],
        ];

        foreach ($templates as $template) {
            PortfolioTemplate::updateOrCreate(['slug' => $template['slug']], $template);
        }
    }
}
