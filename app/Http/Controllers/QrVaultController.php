<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;

class QrVaultController extends Controller
{
    /**
     * Display the QR Vault / Payment Details page.
     * BUG-13: Extracted from inline closure in routes/web.php.
     */
    public function index(Request $request)
    {
        $user = $request->user();

        return Inertia::render('Dashboard/QrVault', [
            'payment_details' => $user->payment_details ?? [],
        ]);
    }
}
