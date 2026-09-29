<?php

namespace App\Http\Controllers;

use App\Models\Lead;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardLeadController extends Controller
{
    /**
     * Display a listing of the user's captured leads.
     */
    public function index(Request $request): Response
    {
        $user = $request->user();
        // Ensure only business accounts or their subaccounts can access this
        if ($user->account_type !== 'business' && !$user->isSubAccount()) {
            abort(403, 'Lead Capture is available for Business accounts only.');
        }

        $query = Lead::query();
        
        $subAccounts = [];
        $filterUserId = $request->query('user_id');

        if ($user->isParent()) {
            $subAccounts = $user->subAccounts()->get(['id', 'name', 'username']);
            $userIds = $subAccounts->pluck('id')->push($user->id)->toArray();
            
            if ($filterUserId && in_array($filterUserId, $userIds)) {
                $query->where('business_user_id', $filterUserId);
            } else {
                $query->whereIn('business_user_id', $userIds);
            }
        } else {
            $query->where('business_user_id', $user->id);
        }

        $leads = $query->with('businessUser:id,name,username')
            ->latest()
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('Dashboard/Leads', [
            'leads' => $leads,
            'sub_accounts' => $subAccounts,
            'filter_user_id' => $filterUserId,
        ]);
    }

    /**
     * Remove the specified lead from storage.
     */
    public function destroy(Request $request, Lead $lead): RedirectResponse
    {
        $user = $request->user();

        // Ensure the user owns this lead or is the parent of the owner
        $canDelete = false;
        
        if ($lead->business_user_id === $user->id) {
            $canDelete = true;
        } elseif ($user->isParent()) {
            $subAccountIds = $user->subAccounts()->pluck('id')->toArray();
            if (in_array($lead->business_user_id, $subAccountIds)) {
                $canDelete = true;
            }
        }

        if (!$canDelete) {
            abort(403, 'Unauthorized action.');
        }

        $lead->delete();

        return redirect()->back()->with('success', 'Lead removed successfully.');
    }

    /**
     * Export captured leads to a streamed CSV file.
     */
    public function exportCsv(Request $request)
    {
        $user = $request->user();
        if ($user->account_type !== 'business' && !$user->isSubAccount()) {
            abort(403, 'Lead Capture is available for Business accounts only.');
        }

        $query = Lead::query();
        $filterUserId = $request->query('user_id');

        if ($user->isParent()) {
            $subAccounts = $user->subAccounts()->get(['id', 'name', 'username']);
            $userIds = $subAccounts->pluck('id')->push($user->id)->toArray();
            
            if ($filterUserId && in_array($filterUserId, $userIds)) {
                $query->where('business_user_id', $filterUserId);
            } else {
                $query->whereIn('business_user_id', $userIds);
            }
        } else {
            $query->where('business_user_id', $user->id);
        }

        $leads = $query->with('businessUser:id,name,username')->latest()->get();

        $filename = "arhilikha-leads-" . date('Y-m-d') . ".csv";

        $headers = [
            "Content-type"        => "text/csv",
            "Content-Disposition" => "attachment; filename=$filename",
            "Pragma"              => "no-cache",
            "Cache-Control"       => "must-revalidate, post-check=0, pre-check=0",
            "Expires"             => "0"
        ];

        $sanitizeCell = function ($value) {
            if ($value === null || $value === '') {
                return '';
            }
            $str = (string) $value;
            if (preg_match('/^[=\+\-@\t\r]/', $str)) {
                return "'" . $str;
            }
            return $str;
        };

        $callback = function() use($leads, $sanitizeCell) {
            $file = fopen('php://output', 'w');
            fputcsv($file, ['ID', 'Lead Name', 'Email', 'Phone', 'Message', 'Captured By', 'Date Captured']);

            foreach ($leads as $lead) {
                fputcsv($file, [
                    $sanitizeCell($lead->id),
                    $sanitizeCell($lead->lead_name),
                    $sanitizeCell($lead->lead_email),
                    $sanitizeCell($lead->lead_phone ?? ''),
                    $sanitizeCell($lead->message ?? ''),
                    $sanitizeCell($lead->businessUser ? $lead->businessUser->name : ''),
                    $sanitizeCell($lead->created_at ? $lead->created_at->format('Y-m-d H:i:s') : ''),
                ]);
            }

            fclose($file);
        };

        return response()->stream($callback, 200, $headers);
    }
}
