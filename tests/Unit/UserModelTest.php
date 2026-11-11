<?php

namespace Tests\Unit;

use App\Models\Connection;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class UserModelTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_role_and_account_type_helpers()
    {
        $admin = new User(['system_role' => 'admin', 'account_type' => 'personal']);
        $this->assertTrue($admin->isAdmin());
        $this->assertTrue($admin->isStaff());
        $this->assertTrue($admin->isPersonal());
        $this->assertFalse($admin->isBusiness());

        $staff = new User(['system_role' => 'staff']);
        $this->assertTrue($staff->isStaff());
        $this->assertFalse($staff->isAdmin());

        $parent = new User(['account_type' => 'business', 'parent_id' => null]);
        $this->assertTrue($parent->isBusiness());
        $this->assertTrue($parent->isParent());
        $this->assertFalse($parent->isSubAccount());

        $subAccount = new User(['account_type' => 'business', 'parent_id' => 10]);
        $this->assertTrue($subAccount->isSubAccount());
        $this->assertFalse($subAccount->isParent());
    }

    public function test_has_connected_helper()
    {
        $userA = User::factory()->create();
        $userB = User::factory()->create();

        $this->assertFalse($userA->hasConnected($userB->id));

        Connection::create([
            'user_id'           => $userA->id,
            'connected_user_id' => $userB->id,
        ]);

        $this->assertTrue($userA->hasConnected($userB->id));
        $this->assertFalse($userB->hasConnected($userA->id));
    }

    public function test_has_system_access_helper()
    {
        // Staff always has access
        $staff = User::factory()->create(['system_role' => 'staff']);
        $this->assertTrue($staff->hasSystemAccess());

        // Standard user without nfc or paid card has no access
        $user = User::factory()->create([
            'system_role' => 'user',
            'nfc_active'  => false,
        ]);
        $this->assertFalse($user->hasSystemAccess());

        // Enabling nfc grants access
        $user->nfc_active = true;
        $user->save();
        $this->assertTrue($user->hasSystemAccess());
    }
}
