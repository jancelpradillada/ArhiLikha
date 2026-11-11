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
        $query = Product::with('user:id,name,username,email')
            ->orderBy('created_at', 'desc');

        if ($search = $request->input('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('description', 'like', "%{$search}%")
                  ->orWhereHas('user', function ($uq) use ($search) {
                      $uq->where('name', 'like', "%{$search}%")
                         ->orWhere('username', 'like', "%{$search}%")
                         ->orWhere('email', 'like', "%{$search}%");
                  });
            });
        }

        if ($type = $request->input('type')) {
            if (in_array($type, ['product', 'service'])) {
                $query->where('listing_type', $type);
            }
        }

        $products = $query->paginate(15)->withQueryString();

        $products->getCollection()->transform(function ($p) {
            $attrs = $p->getAttribute('attributes');
            $p->is_hidden_by_admin = is_array($attrs) && !empty($attrs['is_hidden_by_admin']);
            return $p;
        });
            
        $reports = \App\Models\StoreReport::with(['seller:id,name,username,email', 'product:id,name'])
            ->latest()
            ->paginate(15);

        return Inertia::render('Admin/Stores', [
            'products' => $products,
            'reports'  => $reports,
            'filters'  => [
                'search' => $request->input('search', ''),
                'type'   => $request->input('type', 'all'),
            ],
        ]);
    }

    public function toggleActive(Product $product)
    {
        $attrs = $product->getAttribute('attributes') ?? [];
        $attrs['is_hidden_by_admin'] = !($attrs['is_hidden_by_admin'] ?? false);
        $product->setAttribute('attributes', $attrs);
        $product->save();

        $status = $attrs['is_hidden_by_admin'] ? 'hidden' : 'published';
        return redirect()->back()->with('success', "Listing '{$product->name}' is now {$status}.");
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
