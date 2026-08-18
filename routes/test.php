<?php
namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Support\Facades\Route;

Route::get('/test-subaccount-products', function() {
    $user = User::whereNotNull('parent_id')->first();
    if (!$user) return "No subaccount";
    
    $parent = $user->parentAccount()->with('products')->first();
    $user->setRelation('products', $parent->products);
    
    return [
        'user_products_count' => count($user->products),
        'parent_products_count' => count($parent->products)
    ];
});
