<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\CardOrder;
use App\Models\Order;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\StreamedResponse;

class FinancialAuditController extends Controller
{
    /**
     * Display a paginated listing of unified sales & financial audit records.
     */
    public function index(Request $request)
    {
        $filters = $this->extractFilters($request);
        $kpis = $this->calculateKpis($filters);
        $transactions = $this->getFilteredTransactions($filters);
        $courierRecords = $this->getCourierRecords($filters);

        // Paginate the unified collection
        $perPage = 15;
        $page = LengthAwarePaginator::resolveCurrentPage();
        $total = $transactions->count();
        $items = $transactions->slice(($page - 1) * $perPage, $perPage)->values();

        $paginated = new LengthAwarePaginator(
            $items,
            $total,
            $perPage,
            $page,
            [
                'path'  => LengthAwarePaginator::resolveCurrentPath(),
                'query' => $request->query(),
            ]
        );

        return Inertia::render('Admin/FinancialAudit', [
            'kpis'            => $kpis,
            'transactions'    => $paginated,
            'courier_records' => $courierRecords,
            'filters'         => [
                'channel'        => $filters['channel'],
                'payment_status' => $filters['payment_status'],
                'payment_method' => $filters['payment_method'],
                'date_range'     => $filters['date_range'],
                'start_date'     => $filters['start_date'],
                'end_date'       => $filters['end_date'],
                'search'         => $filters['search'],
            ],
            'payment_methods' => $this->getAvailablePaymentMethods(),
        ]);
    }

    /**
     * Audit and update a transaction's payment status, reference, or internal audit notes.
     */
    public function auditPayment(Request $request, string $type, int $id)
    {
        $validated = $request->validate([
            'payment_status'    => 'required|in:pending,paid,failed,refunded',
            'payment_method'    => 'nullable|string|max:100',
            'payment_reference' => 'nullable|string|max:255',
            'admin_notes'       => 'nullable|string|max:1000',
        ]);

        if ($type === 'hardware') {
            $order = CardOrder::findOrFail($id);
            $order->payment_status = $validated['payment_status'];
            if (!empty($validated['payment_method'])) {
                $order->payment_method = $validated['payment_method'];
            }
            if (!empty($validated['payment_reference'])) {
                $order->payment_reference = $validated['payment_reference'];
            }
            if (isset($validated['admin_notes'])) {
                $order->admin_notes = $validated['admin_notes'];
            }
            $order->save();

            // When paid, activate access if customer exists
            if ($validated['payment_status'] === 'paid' && $order->user) {
                $order->user->update(['has_system_access' => true]);
            }
        } elseif ($type === 'store') {
            $order = Order::findOrFail($id);
            $order->payment_status = $validated['payment_status'];
            if (!empty($validated['payment_method'])) {
                $order->payment_method = $validated['payment_method'];
            }
            if (!empty($validated['payment_reference'])) {
                $order->payment_reference = $validated['payment_reference'];
            }
            if (isset($validated['admin_notes'])) {
                $order->notes = $validated['admin_notes'];
            }
            $order->save();
        } else {
            return back()->with('error', 'Invalid transaction type.');
        }

        return back()->with('success', 'Transaction audit status successfully updated.');
    }

    /**
     * Export the filtered financial ledger or courier expense report to CSV for bookkeeping and audit compliance.
     */
    public function exportCsv(Request $request): StreamedResponse
    {
        $filters = $this->extractFilters($request);

        if ($request->query('report') === 'courier' || $filters['channel'] === 'courier') {
            return $this->exportCourierCsv($filters);
        }

        $transactions = $this->getFilteredTransactions($filters);
        $filename = 'arhilikha-sales-audit-' . date('Y-m-d-His') . '.csv';

        $headers = [
            'Content-Type'        => 'text/csv; charset=UTF-8',
            'Content-Disposition' => "attachment; filename=\"{$filename}\"",
            'Pragma'              => 'no-cache',
            'Cache-Control'       => 'must-revalidate, post-check=0, pre-check=0',
            'Expires'             => '0',
        ];

        $callback = function () use ($transactions) {
            $handle = fopen('php://output', 'w');

            // BOM for Excel UTF-8 compatibility
            fputs($handle, "\xEF\xBB\xBF");

            // CSV Header Row
            fputcsv($handle, [
                'Date & Time',
                'Transaction Type',
                'Reference Code',
                'Customer Name',
                'Customer Email',
                'Customer Phone',
                'Payment Method',
                'Payment Reference',
                'Base Amount (PHP)',
                'Shipping Fee (PHP)',
                'Customization Fee (PHP)',
                'Total Amount (PHP)',
                'Payment Status',
                'Fulfillment Status',
                'Items Summary',
                'Audit Notes',
            ]);

            foreach ($transactions as $t) {
                fputcsv($handle, [
                    $t['formatted_date'],
                    $t['type_label'],
                    $t['reference_code'],
                    $t['customer_name'],
                    $t['customer_email'],
                    $t['customer_phone'],
                    $t['payment_method'],
                    $t['payment_reference'],
                    number_format($t['amount'], 2, '.', ''),
                    number_format($t['shipping_fee'], 2, '.', ''),
                    number_format($t['customization_fee'], 2, '.', ''),
                    number_format($t['total'], 2, '.', ''),
                    strtoupper($t['payment_status']),
                    ucfirst(str_replace('_', ' ', $t['fulfillment_status'])),
                    $t['items_summary'],
                    $t['admin_notes'] ?? '',
                ]);
            }

            fclose($handle);
        };

        return response()->stream($callback, 200, $headers);
    }

    /**
     * Dedicated CSV export for actual courier & shipping expenses reconciliation.
     */
    protected function exportCourierCsv(array $filters): StreamedResponse
    {
        $records = $this->getCourierRecords($filters);
        $filename = 'arhilikha-courier-expenses-' . date('Y-m-d-His') . '.csv';

        $headers = [
            'Content-Type'        => 'text/csv; charset=UTF-8',
            'Content-Disposition' => "attachment; filename=\"{$filename}\"",
            'Pragma'              => 'no-cache',
            'Cache-Control'       => 'must-revalidate, post-check=0, pre-check=0',
            'Expires'             => '0',
        ];

        $callback = function () use ($records) {
            $handle = fopen('php://output', 'w');
            fputs($handle, "\xEF\xBB\xBF");

            fputcsv($handle, [
                'Order Date',
                'Order Reference',
                'Customer Name',
                'Contact Phone',
                'Region',
                'Delivery Address',
                'Courier Service',
                'Tracking / Waybill #',
                'Branch Receipt #',
                'NFC Price (PHP)',
                'Customization Fee (PHP)',
                'Hardware Revenue (PHP)',
                'Declared Shipping Fee (PHP)',
                'Actual Courier Cost (PHP)',
                'Net Margin After Courier (PHP)',
                'Order Status',
                'Payment Status',
                'Dispatched At',
                'Delivered At',
                'Customer Acknowledged At',
            ]);

            foreach ($records as $r) {
                $actual = $r['actual_shipping_cost'] !== null ? number_format($r['actual_shipping_cost'], 2, '.', '') : 'N/A';
                $variance = $r['net_variance'] !== null ? number_format($r['net_variance'], 2, '.', '') : 'N/A';

                fputcsv($handle, [
                    $r['created_at_formatted'],
                    $r['reference_code'],
                    $r['customer_name'],
                    $r['customer_phone'] ?? 'N/A',
                    ucfirst(str_replace('_', ' ', $r['shipping_region'])),
                    $r['shipping_address'],
                    $r['courier_name'],
                    $r['tracking_number'] ?? 'N/A',
                    $r['courier_receipt_no'] ?? 'N/A',
                    number_format($r['nfc_base_price'], 2, '.', ''),
                    number_format($r['customization_fee'], 2, '.', ''),
                    number_format($r['hardware_revenue'], 2, '.', ''),
                    number_format($r['customer_shipping_fee'], 2, '.', ''),
                    $actual,
                    $variance,
                    strtoupper($r['status']),
                    strtoupper($r['payment_status']),
                    $r['shipped_at'] ?? 'Pending',
                    $r['delivered_at'] ?? 'Pending',
                    $r['acknowledged_at'] ?? 'Not Confirmed',
                ]);
            }

            fclose($handle);
        };

        return response()->stream($callback, 200, $headers);
    }

    /**
     * Parse request filter inputs.
     */
    protected function extractFilters(Request $request): array
    {
        return [
            'channel'        => in_array($request->input('channel'), ['all', 'hardware', 'store', 'courier']) ? $request->input('channel') : 'all',
            'payment_status' => $request->input('payment_status', 'all'),
            'payment_method' => $request->input('payment_method', 'all'),
            'date_range'     => $request->input('date_range', 'all'),
            'start_date'     => $request->input('start_date'),
            'end_date'       => $request->input('end_date'),
            'search'         => trim($request->input('search', '')),
        ];
    }

    /**
     * Compute summary KPIs across all records.
     */
    protected function calculateKpis(array $filters): array
    {
        // 1. Hardware Card Orders (Base amount + shipping)
        $paidCardOrders = CardOrder::where('payment_status', 'paid');
        $pendingCardOrders = CardOrder::where('payment_status', 'pending');

        $hardwarePaidSum = (float) $paidCardOrders->sum(DB::raw('amount + COALESCE(shipping_fee, 0)'));
        $hardwarePendingSum = (float) $pendingCardOrders->sum(DB::raw('amount + COALESCE(shipping_fee, 0)'));
        $hardwareCount = (int) CardOrder::count();

        // 2. Marketplace Store Orders
        $paidStoreOrders = Order::where('payment_status', 'paid');
        $pendingStoreOrders = Order::where('payment_status', 'pending');

        $storePaidSum = (float) $paidStoreOrders->sum('total');
        $storePendingSum = (float) $pendingStoreOrders->sum('total');
        $storeCount = (int) Order::count();

        // 3. Courier & Actual Shipping Expenses
        $courierExpenseSum = (float) CardOrder::whereNotNull('actual_shipping_cost')->sum('actual_shipping_cost');
        $shippingRevenueSum = (float) CardOrder::where('payment_status', 'paid')->sum('shipping_fee');

        // Net margin: Actual price of NFC + Customization Fee (if customized) minus actual courier expenses
        $hardwareRevenueWithCourier = 0.0;
        $ordersWithCourier = CardOrder::with('nfcDesign')->whereNotNull('actual_shipping_cost')->get();
        foreach ($ordersWithCourier as $co) {
            $basePrice = $co->nfcDesign?->price !== null
                ? (float) $co->nfcDesign->price
                : max(0.0, (float)$co->amount - (float)($co->shipping_fee ?? 0) - (float)($co->customization_fee ?? 0));
            $hardwareRevenueWithCourier += ($basePrice + (float)($co->customization_fee ?? 0));
        }
        $shippingNetMargin = $hardwareRevenueWithCourier - $courierExpenseSum;
        $parcelsDispatchedCount = (int) CardOrder::whereNotNull('tracking_number')->count();
        $parcelsAcknowledgedCount = (int) CardOrder::whereNotNull('acknowledged_at')->count();

        $courierBreakdown = CardOrder::whereNotNull('courier_name')
            ->select('courier_name', DB::raw('count(*) as count'), DB::raw('SUM(COALESCE(actual_shipping_cost, 0)) as total_cost'))
            ->groupBy('courier_name')
            ->get();

        // Totals
        $realizedRevenue = $hardwarePaidSum + $storePaidSum;
        $pendingReceivables = $hardwarePendingSum + $storePendingSum;
        $totalTransactions = $hardwareCount + $storeCount;
        $totalPaidCount = (int) $paidCardOrders->count() + (int) $paidStoreOrders->count();
        $aov = $totalPaidCount > 0 ? round($realizedRevenue / $totalPaidCount, 2) : 0;

        // Payment method distribution
        $methodsCard = CardOrder::whereNotNull('payment_method')
            ->select('payment_method', DB::raw('count(*) as count'), DB::raw('SUM(amount + COALESCE(shipping_fee,0)) as total'))
            ->groupBy('payment_method')
            ->get();

        $methodsStore = Order::whereNotNull('payment_method')
            ->select('payment_method', DB::raw('count(*) as count'), DB::raw('SUM(total) as total'))
            ->groupBy('payment_method')
            ->get();

        $methodTotals = [];
        foreach ($methodsCard as $m) {
            $name = strtolower($m->payment_method);
            $methodTotals[$name] = ($methodTotals[$name] ?? 0) + (float) $m->total;
        }
        foreach ($methodsStore as $m) {
            $name = strtolower($m->payment_method);
            $methodTotals[$name] = ($methodTotals[$name] ?? 0) + (float) $m->total;
        }

        return [
            'realized_revenue'          => $realizedRevenue,
            'hardware_sales'            => $hardwarePaidSum,
            'marketplace_gmv'           => $storePaidSum,
            'pending_receivables'       => $pendingReceivables,
            'total_transactions'        => $totalTransactions,
            'paid_transactions'         => $totalPaidCount,
            'average_order_value'       => $aov,
            'method_totals'             => $methodTotals,
            'courier_expenses_total'    => $courierExpenseSum,
            'shipping_revenue_total'    => $shippingRevenueSum,
            'shipping_net_margin'       => $shippingNetMargin,
            'parcels_dispatched_count'  => $parcelsDispatchedCount,
            'parcels_acknowledged_count'=> $parcelsAcknowledgedCount,
            'courier_breakdown'         => $courierBreakdown,
        ];
    }

    /**
     * Retrieve, normalize, and merge all sales transactions matching the filters.
     */
    protected function getFilteredTransactions(array $filters): Collection
    {
        $transactions = collect();

        [$startDate, $endDate] = $this->resolveDateBoundaries($filters);

        // Channel: Hardware NFC Card Orders
        if (in_array($filters['channel'], ['all', 'hardware'])) {
            $cardOrders = $this->queryCardOrders($filters, $startDate, $endDate);
            foreach ($cardOrders as $co) {
                $transactions->push($this->normalizeCardOrder($co));
            }
        }

        // Channel: Marketplace Store Orders
        if (in_array($filters['channel'], ['all', 'store'])) {
            $storeOrders = $this->queryStoreOrders($filters, $startDate, $endDate);
            foreach ($storeOrders as $so) {
                $transactions->push($this->normalizeStoreOrder($so));
            }
        }

        // Sort unified collection by newest first
        return $transactions->sortByDesc('created_at_raw')->values();
    }

    protected function resolveDateBoundaries(array $filters): array
    {
        $now = Carbon::now();
        $start = null;
        $end = null;

        switch ($filters['date_range']) {
            case 'today':
                $start = $now->copy()->startOfDay();
                $end = $now->copy()->endOfDay();
                break;
            case 'this_week':
                $start = $now->copy()->startOfWeek();
                $end = $now->copy()->endOfWeek();
                break;
            case 'this_month':
                $start = $now->copy()->startOfMonth();
                $end = $now->copy()->endOfMonth();
                break;
            case 'last_month':
                $start = $now->copy()->subMonth()->startOfMonth();
                $end = $now->copy()->subMonth()->endOfMonth();
                break;
            case 'year_to_date':
                $start = $now->copy()->startOfYear();
                $end = $now->copy()->endOfDay();
                break;
            case 'custom':
                $start = !empty($filters['start_date']) ? Carbon::parse($filters['start_date'])->startOfDay() : null;
                $end = !empty($filters['end_date']) ? Carbon::parse($filters['end_date'])->endOfDay() : null;
                break;
        }

        return [$start, $end];
    }

    protected function queryCardOrders(array $filters, ?Carbon $startDate, ?Carbon $endDate): Collection
    {
        $q = CardOrder::with(['user', 'nfcDesign', 'nfcCard']);

        if ($filters['payment_status'] !== 'all') {
            $q->where('payment_status', $filters['payment_status']);
        }

        if ($filters['payment_method'] !== 'all') {
            $q->where('payment_method', $filters['payment_method']);
        }

        if ($startDate && $endDate) {
            $q->whereBetween('created_at', [$startDate, $endDate]);
        }

        if (!empty($filters['search'])) {
            $s = $filters['search'];
            $q->where(function ($sub) use ($s) {
                $sub->where('id', 'like', "%{$s}%")
                    ->orWhere('shipping_name', 'like', "%{$s}%")
                    ->orWhere('contact_number', 'like', "%{$s}%")
                    ->orWhere('payment_reference', 'like', "%{$s}%")
                    ->orWhere('card_company', 'like', "%{$s}%")
                    ->orWhere('card_email', 'like', "%{$s}%")
                    ->orWhereHas('user', function ($uq) use ($s) {
                        $uq->where('name', 'like', "%{$s}%")
                           ->orWhere('email', 'like', "%{$s}%")
                           ->orWhere('username', 'like', "%{$s}%");
                    });
            });
        }

        return $q->latest()->get();
    }

    protected function queryStoreOrders(array $filters, ?Carbon $startDate, ?Carbon $endDate): Collection
    {
        $q = Order::with(['seller', 'buyer', 'items.product']);

        if ($filters['payment_status'] !== 'all') {
            $q->where('payment_status', $filters['payment_status']);
        }

        if ($filters['payment_method'] !== 'all') {
            $q->where('payment_method', $filters['payment_method']);
        }

        if ($startDate && $endDate) {
            $q->whereBetween('created_at', [$startDate, $endDate]);
        }

        if (!empty($filters['search'])) {
            $s = $filters['search'];
            $q->where(function ($sub) use ($s) {
                $sub->where('invoice_number', 'like', "%{$s}%")
                    ->orWhere('customer_name', 'like', "%{$s}%")
                    ->orWhere('customer_email', 'like', "%{$s}%")
                    ->orWhere('customer_phone', 'like', "%{$s}%")
                    ->orWhere('payment_reference', 'like', "%{$s}%")
                    ->orWhereHas('seller', function ($uq) use ($s) {
                        $uq->where('name', 'like', "%{$s}%")
                           ->orWhere('username', 'like', "%{$s}%");
                    });
            });
        }

        return $q->latest()->get();
    }

    protected function formatProofUrl(?string $path): ?string
    {
        if (empty($path)) {
            return null;
        }

        if (str_starts_with($path, 'http://') || str_starts_with($path, 'https://')) {
            return $path;
        }

        $cleanPath = ltrim($path, '/');
        if (str_starts_with($cleanPath, 'storage/')) {
            $cleanPath = substr($cleanPath, 8);
        }

        return asset('storage/' . $cleanPath);
    }

    protected function normalizeCardOrder(CardOrder $co): array
    {
        $proofUrl = $this->formatProofUrl($co->payment_proof_path);

        return [
            'id'                 => 'hardware_' . $co->id,
            'original_id'        => $co->id,
            'type'               => 'hardware',
            'type_label'         => 'NFC Smart Card',
            'reference_code'     => 'ORD-' . str_pad($co->id, 5, '0', STR_PAD_LEFT),
            'created_at_raw'     => $co->created_at->toISOString(),
            'formatted_date'     => $co->created_at->format('M d, Y h:i A'),
            'customer_name'      => $co->shipping_name ?: ($co->user?->name ?? 'Guest Order'),
            'customer_email'     => $co->user?->email ?: ($co->card_email ?? 'N/A'),
            'customer_phone'     => $co->contact_number ?: ($co->card_contact_number ?? 'N/A'),
            'shipping_address'   => $co->shipping_address ?? 'N/A',
            'amount'             => (float) $co->amount,
            'shipping_fee'       => (float) ($co->shipping_fee ?? 0),
            'customization_fee'  => (float) ($co->customization_fee ?? 0),
            'total'              => (float) ($co->amount + ($co->shipping_fee ?? 0)),
            'payment_method'     => $co->payment_method ?: 'Direct / Manual',
            'payment_status'     => $co->payment_status ?: 'pending',
            'payment_reference'  => $co->payment_reference ?: 'N/A',
            'payment_proof_url'  => $proofUrl,
            'fulfillment_status' => $co->status ?: 'pending',
            'admin_notes'        => $co->admin_notes,
            'items_summary'      => ($co->nfcDesign?->name ?? 'Custom') . ' Card' . ($co->is_customized ? ' (Custom Engraved)' : ''),
            'details'            => [
                'design_name'          => $co->nfcDesign?->name,
                'is_customized'        => (bool) $co->is_customized,
                'card_name'            => $co->card_name,
                'card_company'         => $co->card_company,
                'card_position'        => $co->card_position,
                'card_email'           => $co->card_email,
                'card_contact_number'  => $co->card_contact_number,
                'tracking_number'      => $co->tracking_number,
                'courier_name'         => $co->courier_name,
                'actual_shipping_cost' => $co->actual_shipping_cost !== null ? (float) $co->actual_shipping_cost : null,
                'courier_receipt_no'   => $co->courier_receipt_no,
                'courier_receipt_url'  => $this->formatProofUrl($co->courier_receipt_path),
                'shipped_at'           => $co->shipped_at?->format('M d, Y h:i A'),
                'delivered_at'         => $co->delivered_at?->format('M d, Y h:i A'),
                'acknowledged_at'      => $co->acknowledged_at?->format('M d, Y h:i A'),
            ],
        ];
    }

    /**
     * Retrieve list of orders with courier drop-off details & shipping expenses.
     */
    protected function getCourierRecords(array $filters): Collection
    {
        $q = CardOrder::with(['user', 'nfcDesign'])
            ->where(function ($sub) {
                $sub->whereNotNull('tracking_number')
                    ->orWhereNotNull('actual_shipping_cost')
                    ->orWhere('shipping_fee', '>', 0);
            });

        [$startDate, $endDate] = $this->resolveDateBoundaries($filters);
        if ($startDate && $endDate) {
            $q->whereBetween('created_at', [$startDate, $endDate]);
        }

        if (!empty($filters['search'])) {
            $s = $filters['search'];
            $q->where(function ($sub) use ($s) {
                $sub->where('shipping_name', 'like', "%{$s}%")
                    ->orWhere('tracking_number', 'like', "%{$s}%")
                    ->orWhere('courier_name', 'like', "%{$s}%")
                    ->orWhere('courier_receipt_no', 'like', "%{$s}%")
                    ->orWhere('id', 'like', "%{$s}%");
            });
        }

        return $q->latest()->get()->map(function (CardOrder $co) {
            $charged = (float) ($co->shipping_fee ?? 0);
            $actual = $co->actual_shipping_cost !== null ? (float) $co->actual_shipping_cost : null;

            // Actual price of the NFC and customization fee (if customized)
            $nfcBasePrice = $co->nfcDesign?->price !== null
                ? (float) $co->nfcDesign->price
                : max(0.0, (float)$co->amount - (float)($co->shipping_fee ?? 0) - (float)($co->customization_fee ?? 0));
            $customizationFee = (float) ($co->customization_fee ?? 0);
            $hardwareRevenue = $nfcBasePrice + $customizationFee;

            // Deduct actual courier expenses from (actual price of NFC + customization fee)
            $variance = $actual !== null ? round($hardwareRevenue - $actual, 2) : null;

            return [
                'id'                    => $co->id,
                'reference_code'        => 'ORD-' . str_pad($co->id, 5, '0', STR_PAD_LEFT),
                'created_at_formatted'  => $co->created_at->format('M d, Y'),
                'customer_name'         => $co->shipping_name ?: ($co->user?->name ?? 'Guest'),
                'customer_phone'        => $co->contact_number,
                'shipping_region'       => $co->shipping_region ?? 'metro_manila',
                'shipping_address'      => $co->shipping_address,
                'courier_name'          => $co->courier_name ?: 'Not Assigned',
                'tracking_number'       => $co->tracking_number,
                'courier_receipt_no'    => $co->courier_receipt_no,
                'courier_receipt_url'   => $this->formatProofUrl($co->courier_receipt_path),
                'nfc_base_price'        => $nfcBasePrice,
                'customization_fee'     => $customizationFee,
                'hardware_revenue'      => $hardwareRevenue,
                'customer_shipping_fee' => $charged,
                'actual_shipping_cost'  => $actual,
                'net_variance'          => $variance,
                'status'                => $co->status,
                'payment_status'        => $co->payment_status,
                'shipped_at'            => $co->shipped_at?->format('M d, Y h:i A'),
                'delivered_at'          => $co->delivered_at?->format('M d, Y h:i A'),
                'acknowledged_at'       => $co->acknowledged_at?->format('M d, Y h:i A'),
            ];
        });
    }

    protected function normalizeStoreOrder(Order $so): array
    {
        $proofUrl = $this->formatProofUrl($so->payment_proof_path);

        return [
            'id'                 => 'store_' . $so->id,
            'original_id'        => $so->id,
            'type'               => 'store',
            'type_label'         => 'Store Order',
            'reference_code'     => $so->invoice_number ?: ('INV-' . str_pad($so->id, 5, '0', STR_PAD_LEFT)),
            'created_at_raw'     => $so->created_at->toISOString(),
            'formatted_date'     => $so->created_at->format('M d, Y h:i A'),
            'customer_name'      => $so->customer_name ?: ($so->buyer?->name ?? 'Customer'),
            'customer_email'     => $so->customer_email ?: ($so->buyer?->email ?? 'N/A'),
            'customer_phone'     => $so->customer_phone ?? 'N/A',
            'shipping_address'   => $so->shipping_address ?? 'N/A',
            'amount'             => (float) ($so->subtotal ?? $so->total),
            'shipping_fee'       => 0.0,
            'customization_fee'  => 0.0,
            'total'              => (float) $so->total,
            'payment_method'     => $so->payment_method ?: 'Store Checkout',
            'payment_status'     => $so->payment_status ?: 'pending',
            'payment_reference'  => $so->payment_reference ?: 'N/A',
            'payment_proof_url'  => $proofUrl,
            'fulfillment_status' => $so->order_status ?: 'pending',
            'admin_notes'        => $so->notes,
            'items_summary'      => $so->items->pluck('product.name')->filter()->join(', ') ?: 'Store Items',
            'details'            => [
                'seller_name'     => $so->seller?->name,
                'seller_username' => $so->seller?->username,
                'items_count'     => $so->items->count(),
            ],
        ];
    }

    protected function getAvailablePaymentMethods(): array
    {
        $cardMethods = CardOrder::whereNotNull('payment_method')->distinct()->pluck('payment_method')->all();
        $storeMethods = Order::whereNotNull('payment_method')->distinct()->pluck('payment_method')->all();

        return array_values(array_unique(array_filter(array_merge($cardMethods, $storeMethods))));
    }
}
