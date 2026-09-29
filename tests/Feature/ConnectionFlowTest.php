<?php

namespace Tests\Feature;

use App\Models\Connection;
use App\Models\User;
use App\Notifications\NewConnectionNotification;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Tests\TestCase;

class ConnectionFlowTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_saving_card_creates_connection_and_notifies_card_owner(): void
    {
        Notification::fake();

        $userA = User::factory()->create(['name' => 'Alice']);
        $userB = User::factory()->create(['name' => 'Bob']);

        $response = $this->actingAs($userA)->post(route('connections.store'), [
            'connected_user_id' => $userB->id,
        ]);

        $response->assertStatus(201);
        $this->assertDatabaseHas('connections', [
            'user_id'           => $userA->id,
            'connected_user_id' => $userB->id,
        ]);

        // User B must receive a notification
        Notification::assertSentTo($userB, NewConnectionNotification::class, function ($notification) use ($userA) {
            return $notification->follower->id === $userA->id;
        });
    }

    public function test_card_owner_network_reflects_inbound_followers(): void
    {
        $userA = User::factory()->create(['name' => 'Alice', 'username' => 'alice']);
        $userB = User::factory()->create(['name' => 'Bob', 'username' => 'bob']);

        // Alice saves Bob's card
        Connection::create([
            'user_id'           => $userA->id,
            'connected_user_id' => $userB->id,
        ]);

        // When Bob visits My Network
        $response = $this->actingAs($userB)->get(route('network.index'));

        $response->assertOk();
        $response->assertInertia(function ($page) use ($userA) {
            $page->component('Dashboard/Network')
                ->has('followers', 1)
                ->where('followers.0.id', $userA->id)
                ->where('followers.0.is_mutual', false)
                ->where('total_followers', 1)
                ->where('total_following', 0);
        });
    }

    public function test_mutual_connection_is_detected_when_connecting_back(): void
    {
        $userA = User::factory()->create(['name' => 'Alice', 'username' => 'alice']);
        $userB = User::factory()->create(['name' => 'Bob', 'username' => 'bob']);

        // Alice saves Bob
        Connection::create([
            'user_id'           => $userA->id,
            'connected_user_id' => $userB->id,
        ]);

        // Bob connects back with Alice
        $this->actingAs($userB)->post(route('connections.store'), [
            'connected_user_id' => $userA->id,
        ]);

        // Verify Bob's network page shows mutual connection
        $response = $this->actingAs($userB)->get(route('network.index'));
        $response->assertOk();
        $response->assertInertia(function ($page) {
            $page->component('Dashboard/Network')
                ->where('mutual_count', 1)
                ->where('followers.0.is_mutual', true);
        });
    }

    public function test_dashboard_metric_counts_inbound_followers(): void
    {
        $userA = User::factory()->create();
        $userB = User::factory()->create();

        // Alice saves Bob's card
        Connection::create([
            'user_id'           => $userA->id,
            'connected_user_id' => $userB->id,
        ]);

        // Bob's dashboard index
        $response = $this->actingAs($userB)->get(route('dashboard'));
        $response->assertOk();
        $response->assertInertia(function ($page) {
            $page->component('Dashboard/Index')
                ->where('stats.network_count', 1)
                ->where('stats.followers_count', 1)
                ->where('stats.following_count', 0);
        });
    }

    public function test_guest_registration_with_connect_param_auto_creates_connection(): void
    {
        Notification::fake();

        $userB = User::factory()->create(['username' => 'bob']);

        $response = $this->post(route('register', ['connect' => $userB->id, 'redirect' => '/p/bob']), [
            'name'                  => 'Charlie Guest',
            'email'                 => 'charlie@example.com',
            'password'              => 'Password123!',
            'password_confirmation' => 'Password123!',
        ]);

        $response->assertRedirect('/p/bob');

        $newUser = User::where('email', 'charlie@example.com')->first();
        $this->assertNotNull($newUser);

        // Verify connection was created automatically
        $this->assertDatabaseHas('connections', [
            'user_id'           => $newUser->id,
            'connected_user_id' => $userB->id,
        ]);

        // Verify Bob received notification
        Notification::assertSentTo($userB, NewConnectionNotification::class);
    }
}
