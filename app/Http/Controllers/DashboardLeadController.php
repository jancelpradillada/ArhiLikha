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
        if ($user->account_type !== 'business' && !$user->isSubAccount()) {
            abort(403, 'Lead Capture is available for Business accounts only.');
        }

        $query = Lead::query();
        
        $subAccounts = [];
        $filterUserId = $request->query('user_id');
        $search = trim((string) $request->query('search', ''));

        if ($user->isParent()) {
            $subAccounts = $user->subAccounts()->get(['id', 'name', 'username']);
            $userIds = $subAccounts->pluck('id')->push($user->id)->toArray();
            
            if ($filterUserId && in_array($filterUserId, $userIds)) {
                $query->where('business_user_id', $filterUserId);
            } else {
                $query->whereIn('business_user_id', $userIds);
            }
        } else {
            $userIds = [$user->id];
            $query->where('business_user_id', $user->id);
        }

        // Apply keyword search
        if (!empty($search)) {
            $query->where(function ($q) use ($search) {
                $q->where('lead_name', 'like', "%{$search}%")
                  ->orWhere('lead_email', 'like', "%{$search}%")
                  ->orWhere('lead_phone', 'like', "%{$search}%")
                  ->orWhere('message', 'like', "%{$search}%");
            });
        }

        // Calculate KPI summary metrics
        $kpiBaseQuery = Lead::query();
        if ($user->isParent()) {
            $kpiBaseQuery->whereIn('business_user_id', $userIds);
        } else {
            $kpiBaseQuery->where('business_user_id', $user->id);
        }

        $totalLeads = (clone $kpiBaseQuery)->count();
        $newThisWeek = (clone $kpiBaseQuery)->where('created_at', '>=', now()->subDays(7))->count();
        $activeRepsCount = (clone $kpiBaseQuery)->distinct('business_user_id')->count('business_user_id');

        $kpis = [
            'total_leads'   => $totalLeads,
            'new_this_week' => $newThisWeek,
            'active_reps'   => $activeRepsCount,
        ];

        $leads = $query->with('businessUser:id,name,username')
            ->latest()
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('Dashboard/Leads', [
            'leads'          => $leads,
            'sub_accounts'   => $subAccounts,
            'filter_user_id' => $filterUserId,
            'filters'        => [
                'search'  => $search,
                'user_id' => $filterUserId,
            ],
            'kpis'           => $kpis,
        ]);
    }

    /**
     * Download an individual lead as a standard vCard (.vcf) file.
     */
    public function downloadVCard(Request $request, Lead $lead)
    {
        $user = $request->user();
        $canAccess = false;

        if ($lead->business_user_id === $user->id) {
            $canAccess = true;
        } elseif ($user->isParent()) {
            $subAccountIds = $user->subAccounts()->pluck('id')->toArray();
            if (in_array($lead->business_user_id, $subAccountIds)) {
                $canAccess = true;
            }
        }

        if (!$canAccess) {
            abort(403, 'Unauthorized access to lead.');
        }

        $escape = fn($val) => str_replace(["\r\n", "\r", "\n"], '\n', trim((string)$val));
        $nameParts = explode(' ', trim($lead->lead_name), 2);
        $firstName = $nameParts[0] ?? '';
        $lastName = $nameParts[1] ?? '';

        $vcard = "BEGIN:VCARD\r\n";
        $vcard .= "VERSION:3.0\r\n";
        $vcard .= "N:{$escape($lastName)};{$escape($firstName)};;;\r\n";
        $vcard .= "FN:{$escape($lead->lead_name)}\r\n";
        if (!empty($lead->lead_email)) {
            $vcard .= "EMAIL;TYPE=INTERNET:{$escape($lead->lead_email)}\r\n";
        }
        if (!empty($lead->lead_phone)) {
            $vcard .= "TEL;TYPE=CELL:{$escape($lead->lead_phone)}\r\n";
        }
        if (!empty($lead->message)) {
            $vcard .= "NOTE:{$escape($lead->message)}\r\n";
        }
        $vcard .= "END:VCARD\r\n";

        $safeName = preg_replace('/[^a-zA-Z0-9]+/', '_', $lead->lead_name);
        $filename = "Lead_{$safeName}.vcf";

        return response($vcard)
            ->header('Content-Type', 'text/vcard; charset=utf-8')
            ->header('Content-Disposition', 'attachment; filename="' . $filename . '"');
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
        $search = trim((string) $request->query('search', ''));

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

        // Apply search keyword filter to export if set
        if (!empty($search)) {
            $query->where(function ($q) use ($search) {
                $q->where('lead_name', 'like', "%{$search}%")
                  ->orWhere('lead_email', 'like', "%{$search}%")
                  ->orWhere('lead_phone', 'like', "%{$search}%")
                  ->orWhere('message', 'like', "%{$search}%");
            });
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
