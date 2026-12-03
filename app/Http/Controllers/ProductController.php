<?php

namespace App\Http\Controllers;

use App\Models\Product;
use App\Models\ProductVariantCombination;
use App\Models\Setting;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class ProductController extends Controller
{
    public function index(Request $request)
    {
        $user  = $request->user();
        $owner = $this->ensureBusinessOwner($user);
        $products = $owner->products()->latest()->get();
        $reports  = \App\Models\StoreReport::where('seller_user_id', $owner->id)
            ->with(['product:id,name'])
            ->latest()
            ->get();

        return Inertia::render('Dashboard/Store', [
            'products' => $products->load('variantCombinations'),
            'reports'  => $reports,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name'                   => 'required|string|max:255',
            'description'            => 'nullable|string',
            'price'                  => 'nullable|numeric|min:0',
            'is_price_variable'      => 'boolean',
            'external_payment_link'  => 'nullable|url|max:255',
            'image'                  => 'nullable|image|max:5120',
            'images.*'               => 'nullable|image|max:5120',
            'attributes'             => 'nullable|array',
            'attributes.*.name'      => 'nullable|string|max:100',
            'attributes.*.options'   => 'nullable|array',
            'listing_type'           => 'required|in:product,service',
            'service_delivery'       => 'nullable|string|max:255',
            'stock'                  => 'nullable|integer|min:0',
            'variant_combinations'           => 'nullable|array',
            'variant_combinations.*.combination' => 'required|array',
            'variant_combinations.*.price'       => 'required|numeric|min:0',
            'variant_combinations.*.stock'       => 'nullable|integer|min:0',
            'variant_combinations.*.sku'         => 'nullable|string|max:100',
        ]);

        $isVariable = $request->boolean('is_price_variable');
        $price = $isVariable ? 0 : ($validated['price'] ?? 0);

        $imagePath = null;
        if ($request->hasFile('image')) {
            $imagePath = $request->file('image')->store('products', 'public');
        }

        $images = [];
        if ($request->hasFile('images')) {
            foreach ($request->file('images') as $file) {
                $images[] = $file->store('products', 'public');
            }
        }

        if ($imagePath && !in_array($imagePath, $images)) {
            array_unshift($images, $imagePath);
        }

        $user  = $request->user();
        $owner = $this->ensureBusinessOwner($user);

        $maxAllowed = (int) Setting::get('max_products_business', '100');

        if ($owner->products()->count() >= $maxAllowed) {
            return back()->withErrors([
                'name' => "You have reached the maximum allowed listings ({$maxAllowed}) for your account tier.",
            ]);
        }

        $product = $owner->products()->create([
            'name'                  => $validated['name'],
            'description'           => $validated['description'],
            'price'                 => $price,
            'is_price_variable'     => $isVariable,
            'external_payment_link' => $validated['external_payment_link'],
            'image_path'            => $imagePath ?? ($images[0] ?? null),
            'images'                => $images,
            'attributes'            => $validated['attributes'] ?? null,
            'listing_type'          => $validated['listing_type'],
            'service_delivery'      => $validated['service_delivery'] ?? null,
            'stock'                 => $validated['stock'] ?? null,
        ]);

        // Sync variant combinations (Option B)
        if (!empty($validated['variant_combinations'])) {
            foreach ($validated['variant_combinations'] as $combo) {
                $product->variantCombinations()->create([
                    'combination' => $combo['combination'],
                    'price'       => $combo['price'],
                    'stock'       => $combo['stock'] ?? null,
                    'sku'         => $combo['sku'] ?? null,
                ]);
            }
        }

        return back()->with('message', 'Listing added successfully.');
    }

    public function update(Request $request, Product $product)
    {
        $this->ensureBusinessOwner($request->user());
        $this->authorizeProductAccess($request->user(), $product);

        $validated = $request->validate([
            'name'                   => 'required|string|max:255',
            'description'            => 'nullable|string',
            'price'                  => 'nullable|numeric|min:0',
            'is_price_variable'      => 'boolean',
            'external_payment_link'  => 'nullable|url|max:255',
            'image'                  => 'nullable|image|max:5120',
            'images.*'               => 'nullable|image|max:5120',
            'retained_images'        => 'nullable|array',
            'attributes'             => 'nullable|array',
            'attributes.*.name'      => 'nullable|string|max:100',
            'attributes.*.options'   => 'nullable|array',
            'listing_type'           => 'required|in:product,service',
            'service_delivery'       => 'nullable|string|max:255',
            'stock'                  => 'nullable|integer|min:0',
            'variant_combinations'           => 'nullable|array',
            'variant_combinations.*.combination' => 'required|array',
            'variant_combinations.*.price'       => 'required|numeric|min:0',
            'variant_combinations.*.stock'       => 'nullable|integer|min:0',
            'variant_combinations.*.sku'         => 'nullable|string|max:100',
        ]);

        $isVariable = $request->boolean('is_price_variable');
        $price = $isVariable ? 0 : ($validated['price'] ?? 0);

        // Manage retained vs deleted images safely
        $existingImages = is_array($product->images) ? $product->images : ($product->image_path ? [$product->image_path] : []);
        $rawRetained = $request->input('retained_images', $existingImages);
        $retainedImages = is_array($rawRetained) ? array_values(array_intersect($rawRetained, $existingImages)) : $existingImages;

        // Delete discarded image files (only those that actually belonged to this product)
        $discardedImages = array_diff($existingImages, $retainedImages);
        foreach ($discardedImages as $discarded) {
            Storage::disk('public')->delete($discarded);
        }

        $imagesList = array_values($retainedImages);

        if ($request->hasFile('image')) {
            if ($product->image_path && !in_array($product->image_path, $imagesList)) {
                Storage::disk('public')->delete($product->image_path);
            }
            $newCover = $request->file('image')->store('products', 'public');
            $product->image_path = $newCover;
            if (!in_array($newCover, $imagesList)) {
                array_unshift($imagesList, $newCover);
            }
        }

        if ($request->hasFile('images')) {
            foreach ($request->file('images') as $file) {
                $imagesList[] = $file->store('products', 'public');
            }
        }

        $product->update([
            'name'                  => $validated['name'],
            'description'           => $validated['description'],
            'price'                 => $price,
            'is_price_variable'     => $isVariable,
            'external_payment_link' => $validated['external_payment_link'],
            'image_path'            => $product->image_path ?? ($imagesList[0] ?? null),
            'images'                => array_values(array_unique($imagesList)),
            'attributes'            => $validated['attributes'] ?? null,
            'listing_type'          => $validated['listing_type'],
            'service_delivery'      => $validated['service_delivery'] ?? null,
            'stock'                 => $validated['stock'] ?? null,
        ]);

        // Sync variant combinations — delete all existing and recreate (Option B)
        if ($request->has('variant_combinations')) {
            $product->variantCombinations()->delete();
            foreach ($validated['variant_combinations'] ?? [] as $combo) {
                $product->variantCombinations()->create([
                    'combination' => $combo['combination'],
                    'price'       => $combo['price'],
                    'stock'       => $combo['stock'] ?? null,
                    'sku'         => $combo['sku'] ?? null,
                ]);
            }
        }

        return back()->with('message', 'Listing updated successfully.');
    }

    public function destroy(Request $request, Product $product)
    {
        $this->ensureBusinessOwner($request->user());
        $this->authorizeProductAccess($request->user(), $product);

        // Prevent deleting a product that has existing order items, because cascading deletion would erase past customer receipts
        if (\App\Models\OrderItem::where('product_id', $product->id)->exists()) {
            return back()->withErrors([
                'error' => 'This product cannot be deleted because it has existing customer order records. Please set its stock to 0 or archive it instead to preserve sales history.',
            ]);
        }

        if ($product->image_path) {
            Storage::disk('public')->delete($product->image_path);
        }

        if (is_array($product->images)) {
            foreach ($product->images as $imgPath) {
                Storage::disk('public')->delete($imgPath);
            }
        }

        $product->delete();
        return back()->with('message', 'Listing deleted successfully.');
    }

    private function ensureBusinessOwner($user)
    {
        $owner = $user->isSubAccount() ? ($user->parentAccount ?? $user) : $user;
        if (!$owner->isBusiness()) {
            abort(403, 'Store management is available for Business accounts only.');
        }
        return $owner;
    }

    private function authorizeProductAccess($user, Product $product)
    {
        $owner = $user->isSubAccount() ? ($user->parentAccount ?? $user) : $user;
        if ($product->user_id !== $owner->id) {
            abort(403);
        }
    }
}
