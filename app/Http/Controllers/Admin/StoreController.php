<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Product;
use Illuminate\Http\Request;
use Inertia\Inertia;

class StoreController extends Controller
{
    public function index(Request $request)
    {
        $products = Product::with('user:id,name,username,email')
            ->orderBy('created_at', 'desc')
            ->paginate(15);
            
        $reports = \App\Models\StoreReport::with(['seller:id,name,username,email', 'product:id,name'])
            ->latest()
            ->paginate(15);

        return Inertia::render('Admin/Stores', [
            'products' => $products,
            'reports'  => $reports,
        ]);
    }
    
    public function destroy(Product $product)
    {
        // Admin deleting a store item
        if ($product->image_path) {
            \Illuminate\Support\Facades\Storage::disk('public')->delete($product->image_path);
        }
        $product->delete();
        
        return redirect()->back()->with('success', 'Product/Service deleted successfully.');
    }
}
