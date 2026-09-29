<?php

namespace App\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class FileUploadController extends Controller
{
    /*
    |--------------------------------------------------------------------------
    | Allowed MIME types & max sizes
    |--------------------------------------------------------------------------
    */
    private const IMAGE_RULES = ['required', 'file', 'image', 'mimes:jpeg,jpg,png,webp', 'max:5120']; // 5 MB
    private const QR_RULES    = ['required', 'file', 'image', 'mimes:jpeg,jpg,png,webp', 'max:3072']; // 3 MB
    private const CANVA_RULES = ['required', 'file', 'mimes:jpeg,jpg,png,webp,pdf', 'max:20480'];    // 20 MB

    /*
    |--------------------------------------------------------------------------
    | Upload: Profile Avatar
    |--------------------------------------------------------------------------
    | Stores to: storage/app/public/avatars/{user_id}/avatar.{ext}
    | Public URL:  /storage/avatars/{user_id}/avatar.{ext}
    */
    public function uploadAvatar(Request $request): JsonResponse
    {
        $request->validate(['avatar' => self::IMAGE_RULES]);

        $user = $request->user();
        $dir  = "avatars/{$user->id}";

        // Delete old avatar if exists
        $this->deleteDirectory($dir);

        $ext  = $request->file('avatar')->getClientOriginalExtension();
        $path = $request->file('avatar')->storeAs($dir, "avatar.{$ext}", 'public');

        // Persist URL to profile_data JSON column (with cache-buster)
        $profileData            = $user->profile_data ?? [];
        $profileData['avatar']  = asset("storage/{$path}") . '?v=' . time();
        $user->update(['profile_data' => $profileData]);

        return response()->json([
            'success' => true,
            'url'     => $profileData['avatar'],
            'message' => 'Avatar updated successfully.',
        ]);
    }

    /*
    |--------------------------------------------------------------------------
    | Upload: Profile Cover Photo
    |--------------------------------------------------------------------------
    | Stores to: storage/app/public/cover_photos/{user_id}/cover.{ext}
    | Public URL:  /storage/cover_photos/{user_id}/cover.{ext}
    */
    public function uploadCoverPhoto(Request $request): JsonResponse
    {
        $request->validate(['cover_photo' => self::IMAGE_RULES]);

        $user = $request->user();
        $dir  = "cover_photos/{$user->id}";

        // Delete old cover photo if exists
        $this->deleteDirectory($dir);

        $ext  = $request->file('cover_photo')->getClientOriginalExtension();
        $path = $request->file('cover_photo')->storeAs($dir, "cover.{$ext}", 'public');

        // Persist URL to profile_data JSON column (with cache-buster)
        $profileData                 = $user->profile_data ?? [];
        $profileData['cover_photo']  = asset("storage/{$path}") . '?v=' . time();
        $user->update(['profile_data' => $profileData]);

        return response()->json([
            'success' => true,
            'url'     => $profileData['cover_photo'],
            'message' => 'Cover photo updated successfully.',
        ]);
    }

    /*
    |--------------------------------------------------------------------------
    | Upload: Portfolio Image
    |--------------------------------------------------------------------------
    | Stores to: storage/app/public/portfolio_images/{user_id}/{uuid}.{ext}
    | Returns the public URL for use in portfolio custom_data JSON.
    */
    public function uploadPortfolioImage(Request $request): JsonResponse
    {
        $request->validate(['image' => self::IMAGE_RULES]);

        $user = $request->user();
        $dir  = "portfolio_images/{$user->id}";
        $ext  = $request->file('image')->getClientOriginalExtension();
        $name = Str::uuid() . '.' . $ext;
        $path = $request->file('image')->storeAs($dir, $name, 'public');

        return response()->json([
            'success' => true,
            'url'     => asset("storage/{$path}"),
            'message' => 'Image uploaded successfully.',
        ]);
    }

    /*
    |--------------------------------------------------------------------------
    | Upload: Bank / E-Wallet QR Code
    |--------------------------------------------------------------------------
    | Stores to: storage/app/public/bank_qr/{user_id}/{uuid}.{ext}
    | Returns the URL to be embedded in the payment_details JSON array entry.
    */
    public function uploadBankQR(Request $request): JsonResponse
    {
        $request->validate([
            'qr_image'  => self::QR_RULES,
            'entry_id'  => ['required', 'string', 'max:64', 'regex:/^[a-zA-Z0-9_\-]+$/'], // client-side UUID for the QR entry
        ]);

        $user    = $request->user();
        $dir     = "bank_qr/{$user->id}";
        $ext     = $request->file('qr_image')->getClientOriginalExtension();
        $name    = $request->input('entry_id') . '.' . $ext;
        $path    = $request->file('qr_image')->storeAs($dir, $name, 'public');

        return response()->json([
            'success' => true,
            'url'     => asset("storage/{$path}"),
            'message' => 'QR code uploaded successfully.',
        ]);
    }

    /*
    |--------------------------------------------------------------------------
    | Upload: Canva Card Design  (Admin / Staff only)
    |--------------------------------------------------------------------------
    | Stores to: storage/app/public/canva_designs/{target_user_id}/{uuid}.{ext}
    | Saves the URL to the target user's profile_data['canva_design_url'].
    */
    public function uploadCanvaDesign(Request $request): JsonResponse
    {
        // Role check — only admin or staff may upload designs for users
        if (! $request->user()->isStaff()) {
            return response()->json(['message' => 'Unauthorized.'], 403);
        }

        $request->validate([
            'design'         => self::CANVA_RULES,
            'target_user_id' => ['required', 'integer', 'exists:users,id'],
        ]);

        $targetUser = \App\Models\User::findOrFail($request->input('target_user_id'));
        $dir        = "canva_designs/{$targetUser->id}";

        // Delete previous design in same directory
        $this->deleteDirectory($dir);

        $ext  = $request->file('design')->getClientOriginalExtension();
        $name = Str::uuid() . '.' . $ext;
        $path = $request->file('design')->storeAs($dir, $name, 'public');
        $url  = asset("storage/{$path}");

        // Persist to target user's profile_data
        $profileData                       = $targetUser->profile_data ?? [];
        $profileData['canva_design_url']   = $url;
        $targetUser->update(['profile_data' => $profileData]);

        return response()->json([
            'success' => true,
            'url'     => $url,
            'message' => "Canva design uploaded for {$targetUser->name}.",
        ]);
    }

    /*
    |--------------------------------------------------------------------------
    | Upload: Payment Account QR (Admin only)
    |--------------------------------------------------------------------------
    | Stores to: storage/app/public/payment_account_qrs/{uuid}.{ext}
    | Returns the URL to be stored in the payment_accounts settings JSON.
    */
    public function uploadPaymentAccountQR(Request $request): JsonResponse
    {
        if (! $request->user()->isStaff()) {
            return response()->json(['message' => 'Unauthorized.'], 403);
        }

        $request->validate([
            'qr_image'  => self::QR_RULES,
            'entry_id'  => ['required', 'string', 'max:64', 'regex:/^[a-zA-Z0-9_\-]+$/'],
        ]);

        $dir  = 'payment_account_qrs';
        $ext  = $request->file('qr_image')->getClientOriginalExtension();
        $name = $request->input('entry_id') . '.' . $ext;
        $path = $request->file('qr_image')->storeAs($dir, $name, 'public');

        return response()->json([
            'success' => true,
            'url'     => asset("storage/{$path}"),
            'message' => 'Payment account QR uploaded.',
        ]);
    }

    /*
    |--------------------------------------------------------------------------
    | Delete a file by its public storage path
    |--------------------------------------------------------------------------
    */
    public function deleteFile(Request $request): JsonResponse
    {
        $request->validate([
            'path' => ['required', 'string'],
        ]);

        // Strip the /storage/ prefix to get the relative storage path
        $relativePath = ltrim(
            str_replace('/storage/', '', $request->input('path')),
            '/'
        );

        // Security: Prevent directory traversal attacks
        if (str_contains($relativePath, '..') || str_contains($relativePath, '\\')) {
            return response()->json(['message' => 'Invalid file path.'], 400);
        }

        // Security: only allow deleting files owned by the current user
        $user          = $request->user();
        $allowedPrefixes = [
            "avatars/{$user->id}/",
            "cover_photos/{$user->id}/",
            "portfolio_images/{$user->id}/",
            "bank_qr/{$user->id}/",
        ];

        $ownedByUser = collect($allowedPrefixes)->contains(
            fn($prefix) => str_starts_with($relativePath, $prefix)
        );

        // Staff/admin may also delete canva designs and payment account QRs within staff folders
        if (! $ownedByUser && $user->isStaff()) {
            $staffPrefixes = ['canva_designs/', 'payment_account_qrs/']; // BUG-04: was 'payment_account_qr/' (missing 's')
            $ownedByUser = collect($staffPrefixes)->contains(
                fn($prefix) => str_starts_with($relativePath, $prefix)
            );
        }

        if (! $ownedByUser) {
            return response()->json(['message' => 'Unauthorized.'], 403);
        }

        $deleted = Storage::disk('public')->delete($relativePath);

        return response()->json([
            'success' => $deleted,
            'message' => $deleted ? 'File deleted.' : 'File not found.',
        ]);
    }

    /*
    |--------------------------------------------------------------------------
    | Helper: wipe all files in a directory (for single-file replacements)
    |--------------------------------------------------------------------------
    */
    private function deleteDirectory(string $dir): void
    {
        if (Storage::disk('public')->exists($dir)) {
            Storage::disk('public')->deleteDirectory($dir);
        }
    }
}
