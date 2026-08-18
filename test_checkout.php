<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$user = App\Models\User::whereNotNull('parent_id')->first();
$productOwner = $user->isSubAccount() ? $user->parentAccount : $user;
echo 'Owner: ' . $productOwner->id . ' - Products count: ' . $productOwner->products()->count();
