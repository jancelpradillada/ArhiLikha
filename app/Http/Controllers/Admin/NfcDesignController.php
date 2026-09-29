<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\NfcDesign;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\Storage;

class NfcDesignController extends Controller
{
    public function index()
    {
        $designs = NfcDesign::latest()->get();
        return Inertia::render('Admin/NfcDesigns', [
            'designs' => $designs
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name'         => 'required|string|max:255',
            'price'        => 'required|numeric|min:0',
            'account_type' => 'required|in:personal,business',
            'image'        => 'required|image|max:2048',
            'back_image'   => 'nullable|image|max:2048',
            'is_active'    => 'boolean'
        ]);

        $path = $request->file('image')->store('nfc_designs', 'public');
        $backPath = null;
        if ($request->hasFile('back_image')) {
            $backPath = $request->file('back_image')->store('nfc_designs', 'public');
        }

        NfcDesign::create([
            'name'            => $validated['name'],
            'price'           => $validated['price'],
            'account_type'    => $validated['account_type'],
            'image_path'      => '/storage/' . $path,
            'back_image_path' => $backPath ? '/storage/' . $backPath : null,
            'is_active'       => $request->boolean('is_active', true)
        ]);

        return back()->with('success', 'NFC Design added successfully.');
    }

    public function update(Request $request, NfcDesign $nfcDesign)
    {
        $validated = $request->validate([
            'name'         => 'required|string|max:255',
            'price'        => 'required|numeric|min:0',
            'account_type' => 'required|in:personal,business',
            'image'        => 'nullable|image|max:2048',
            'back_image'   => 'nullable|image|max:2048',
            'is_active'    => 'boolean'
        ]);

        if ($request->hasFile('image')) {
            // Optionally delete old image here
            $path = $request->file('image')->store('nfc_designs', 'public');
            $nfcDesign->image_path = '/storage/' . $path;
        }

        if ($request->hasFile('back_image')) {
            $backPath = $request->file('back_image')->store('nfc_designs', 'public');
            $nfcDesign->back_image_path = '/storage/' . $backPath;
        }

        $nfcDesign->name         = $validated['name'];
        $nfcDesign->price        = $validated['price'];
        $nfcDesign->account_type = $validated['account_type'];
        $nfcDesign->is_active    = $request->boolean('is_active', true);
        $nfcDesign->save();

        return back()->with('success', 'NFC Design updated successfully.');
    }

    public function destroy(NfcDesign $nfcDesign)
    {
        $nfcDesign->delete();
        return back()->with('success', 'NFC Design deleted.');
    }
}
