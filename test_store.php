<?php

require 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Http\Kernel::class);

$subUser = App\Models\User::whereNotNull('parent_id')->first();
if (!$subUser) {
    echo "No subaccount found\n";
    exit;
}
echo "Found subaccount: " . $subUser->username . "\n";

$request = Illuminate\Http\Request::create("/p/{$subUser->username}/store", 'GET');
$response = $kernel->handle($request);
echo "Status code: " . $response->getStatusCode() . "\n";

if ($response->getStatusCode() != 200) {
    echo "Response content: " . substr($response->getContent(), 0, 500) . "\n";
}
