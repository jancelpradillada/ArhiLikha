<?php

namespace Tests\Feature;

use App\Models\SupportInquiry;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SupportRatingsTest extends TestCase
{
    use RefreshDatabase;

    public function test_staff_can_view_ratings_report_with_paginated_feedback(): void
    {
        $admin = User::factory()->create([
            'system_role' => 'admin',
        ]);

        $staff = User::factory()->create([
            'system_role' => 'staff',
        ]);

        // Create inquiries with ratings
        for ($i = 1; $i <= 15; $i++) {
            SupportInquiry::create([
                'ticket_number'   => 'INQ-TEST-' . str_pad($i, 4, '0', STR_PAD_LEFT),
                'name'            => "Guest User {$i}",
                'email'           => "guest{$i}@example.com",
                'topic'           => 'General Inquiry',
                'message'         => 'Test inquiry message',
                'status'          => 'closed',
                'rating'          => ($i % 5) + 1,
                'rating_feedback' => "Great support feedback comment #{$i}",
                'rated_at'        => now()->subMinutes($i * 10),
                'replied_by_id'   => $staff->id,
                'closed_by_id'    => $staff->id,
                'token'           => 'token_' . $i . '_' . uniqid(),
            ]);
        }

        $response = $this->actingAs($admin)->get('/admin/support/ratings');

        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->component('Admin/SupportRatings')
            ->has('metrics')
            ->has('staff_stats')
            ->has('recent_feedbacks.data', 10)
            ->where('recent_feedbacks.total', 15)
            ->where('recent_feedbacks.current_page', 1)
        );
    }

    public function test_star_filter_query_filters_feedback_in_report(): void
    {
        $admin = User::factory()->create([
            'system_role' => 'admin',
        ]);

        // Create 3 five-star and 2 one-star inquiries
        for ($i = 1; $i <= 3; $i++) {
            SupportInquiry::create([
                'ticket_number'   => 'INQ-FIVE-' . $i,
                'name'            => "Five Star Guest {$i}",
                'email'           => "five{$i}@example.com",
                'topic'           => 'General Inquiry',
                'message'         => 'Test message',
                'status'          => 'closed',
                'rating'          => 5,
                'rating_feedback' => "Outstanding experience #{$i}",
                'rated_at'        => now()->subMinutes($i),
                'token'           => 'token_five_' . $i . '_' . uniqid(),
            ]);
        }

        for ($i = 1; $i <= 2; $i++) {
            SupportInquiry::create([
                'ticket_number'   => 'INQ-ONE-' . $i,
                'name'            => "One Star Guest {$i}",
                'email'           => "one{$i}@example.com",
                'topic'           => 'General Inquiry',
                'message'         => 'Test message',
                'status'          => 'closed',
                'rating'          => 1,
                'rating_feedback' => "Disappointing #{$i}",
                'rated_at'        => now()->subMinutes(10 + $i),
                'token'           => 'token_one_' . $i . '_' . uniqid(),
            ]);
        }

        $response = $this->actingAs($admin)->get('/admin/support/ratings?star=5');

        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->component('Admin/SupportRatings')
            ->where('recent_feedbacks.total', 3)
            ->where('active_star', '5')
            ->has('recent_feedbacks.data', 3)
        );
    }
}

