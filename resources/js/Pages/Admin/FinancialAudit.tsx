import { Head, router, Link } from '@inertiajs/react';
import DashboardLayout from '@/Layouts/DashboardLayout';
import Pagination from '@/Components/Pagination';
import { useTheme } from '@/Contexts/ThemeContext';
import {
    Banknote,
    Search,
    Download,
    CreditCard,
    ShoppingBag,
    Package,
    Clock,
    CheckCircle2,
    AlertCircle,
    XCircle,
    DollarSign,
    Calendar,
    ArrowUpRight,
    Filter,
    RotateCcw,
    X,
    FileText,
    ExternalLink,
    Sparkles,
    ShieldCheck,
    Eye,
    TrendingUp,
    Phone,
    Mail,
    MapPin,
    Receipt,
    Truck
} from 'lucide-react';
import { useState } from 'react';

export interface CourierRecord {
    id: number;
    reference_code: string;
    created_at_formatted: string;
    customer_name: string;
    customer_phone?: string;
    shipping_region: string;
    shipping_address: string;
    courier_name: string;
    tracking_number?: string;
    courier_receipt_no?: string;
    courier_receipt_url?: string;
    nfc_base_price?: number;
    customization_fee?: number;
    hardware_revenue?: number;
    customer_shipping_fee: number;
    actual_shipping_cost?: number | null;
    net_variance?: number | null;
    status: string;
    payment_status: string;
    shipped_at?: string;
    delivered_at?: string;
    acknowledged_at?: string;
}

interface TransactionRecord {
    id: string;
    original_id: number;
    type: 'hardware' | 'store';
    type_label: string;
    reference_code: string;
    created_at_raw: string;
    formatted_date: string;
    customer_name: string;
    customer_email: string;
    customer_phone: string;
    shipping_address: string;
    amount: number;
    shipping_fee: number;
    customization_fee: number;
    total: number;
    payment_method: string;
    payment_status: 'paid' | 'pending' | 'failed' | 'refunded';
    payment_reference: string;
    payment_proof_url?: string | null;
    fulfillment_status: string;
    admin_notes?: string | null;
    items_summary: string;
    details?: {
        design_name?: string;
        is_customized?: boolean;
        card_name?: string;
        card_company?: string;
        card_position?: string;
        card_email?: string;
        card_contact_number?: string;
        tracking_number?: string;
        courier_name?: string;
        seller_name?: string;
        seller_username?: string;
        items_count?: number;
    };
}

interface FinancialAuditProps {
    kpis: {
        realized_revenue: number;
        hardware_sales: number;
        marketplace_gmv: number;
        pending_receivables: number;
        total_transactions: number;
        paid_transactions: number;
        average_order_value: number;
        method_totals: Record<string, number>;
        courier_expenses_total?: number;
        shipping_revenue_total?: number;
        shipping_net_margin?: number;
        parcels_dispatched_count?: number;
        parcels_acknowledged_count?: number;
        courier_breakdown?: Array<{ courier_name: string; count: number; total_cost: number }>;
    };
    transactions: {
        data: TransactionRecord[];
        links: any[];
        total: number;
        current_page: number;
        last_page: number;
    };
    courier_records?: CourierRecord[];
    filters: {
        channel: string;
        payment_status: string;
        payment_method: string;
        date_range: string;
        start_date?: string;
        end_date?: string;
        search?: string;
    };
    payment_methods: string[];
}

export default function FinancialAudit({ kpis, transactions, courier_records = [], filters, payment_methods }: FinancialAuditProps) {
    const { resolvedTheme } = useTheme();
    const isDark = resolvedTheme === 'dark';
    const [search, setSearch] = useState(filters.search || '');
    const [channel, setChannel] = useState(filters.channel || 'all');
    const [paymentStatus, setPaymentStatus] = useState(filters.payment_status || 'all');
    const [paymentMethod, setPaymentMethod] = useState(filters.payment_method || 'all');
    const [dateRange, setDateRange] = useState(filters.date_range || 'all');
    const [startDate, setStartDate] = useState(filters.start_date || '');
    const [endDate, setEndDate] = useState(filters.end_date || '');

    // Audit / Receipt Modal State
    const [selectedTx, setSelectedTx] = useState<TransactionRecord | null>(null);
    const [auditStatus, setAuditStatus] = useState<'paid' | 'pending' | 'failed' | 'refunded'>('paid');
    const [auditMethod, setAuditMethod] = useState('');
    const [auditRef, setAuditRef] = useState('');
    const [auditNotes, setAuditNotes] = useState('');
    const [isAuditing, setIsAuditing] = useState(false);
    const [previewProof, setPreviewProof] = useState<string | null>(null);

    // Courier Drop-off & Actual Expense Edit Modal State
    const [editingCourierRecord, setEditingCourierRecord] = useState<CourierRecord | null>(null);
    const [editCourierName, setEditCourierName] = useState('LBC Express');
    const [editTrackingNumber, setEditTrackingNumber] = useState('');
    const [editActualCost, setEditActualCost] = useState('');
    const [editReceiptNo, setEditReceiptNo] = useState('');
    const [editReceiptFile, setEditReceiptFile] = useState<File | null>(null);
    const [isSavingCourier, setIsSavingCourier] = useState(false);

    const openCourierEditModal = (rec: CourierRecord) => {
        setEditingCourierRecord(rec);
        setEditCourierName(rec.courier_name && rec.courier_name !== 'Not Assigned' ? rec.courier_name : 'LBC Express');
        setEditTrackingNumber(rec.tracking_number || '');
        setEditActualCost(rec.actual_shipping_cost !== null && rec.actual_shipping_cost !== undefined ? String(rec.actual_shipping_cost) : '');
        setEditReceiptNo(rec.courier_receipt_no || '');
        setEditReceiptFile(null);
    };

    const handleSaveCourierDropoff = (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingCourierRecord) return;
        if (!editTrackingNumber.trim()) {
            alert('Please enter a tracking or waybill number.');
            return;
        }
        if (!editActualCost || isNaN(Number(editActualCost))) {
            alert('Please enter a valid actual courier fee charged by the branch.');
            return;
        }

        const formData = new FormData();
        formData.append('courier_name', editCourierName.trim());
        formData.append('tracking_number', editTrackingNumber.trim());
        formData.append('actual_shipping_cost', editActualCost.trim());
        if (editReceiptNo) formData.append('courier_receipt_no', editReceiptNo.trim());
        if (editReceiptFile) formData.append('courier_receipt', editReceiptFile);

        setIsSavingCourier(true);
        router.post(`/admin/card-orders/${editingCourierRecord.id}/courier-expense`, formData, {
            preserveScroll: true,
            onSuccess: () => {
                setIsSavingCourier(false);
                setEditingCourierRecord(null);
            },
            onError: () => {
                setIsSavingCourier(false);
            }
        });
    };

    const resolveProofUrl = (url?: string | null): string => {
        if (!url) return '';
        if (url.startsWith('http://') || url.startsWith('https://')) {
            return url.replace(/\/storage\/\/storage\//g, '/storage/').replace(/\/storage\/storage\//g, '/storage/');
        }
        const clean = url.replace(/^\/+/, '');
        if (clean.startsWith('storage/')) return '/' + clean;
        return '/storage/' + clean;
    };

    const applyFilters = (overrides = {}) => {
        const queryParams: Record<string, any> = {
            search: search.trim() || undefined,
            channel: channel !== 'all' ? channel : undefined,
            payment_status: paymentStatus !== 'all' ? paymentStatus : undefined,
            payment_method: paymentMethod !== 'all' ? paymentMethod : undefined,
            date_range: dateRange !== 'all' ? dateRange : undefined,
            start_date: dateRange === 'custom' && startDate ? startDate : undefined,
            end_date: dateRange === 'custom' && endDate ? endDate : undefined,
            ...overrides,
        };

        // Clean out undefined
        Object.keys(queryParams).forEach(k => queryParams[k] === undefined && delete queryParams[k]);

        router.get('/admin/finance', queryParams, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    const handleSearchSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        applyFilters();
    };

    const handleResetFilters = () => {
        setSearch('');
        setChannel('all');
        setPaymentStatus('all');
        setPaymentMethod('all');
        setDateRange('all');
        setStartDate('');
        setEndDate('');
        router.get('/admin/finance');
    };

    const handleExportCsv = (isCourier = false) => {
        const params = new URLSearchParams();
        if (isCourier || channel === 'courier') {
            params.set('report', 'courier');
        } else {
            if (channel !== 'all') params.set('channel', channel);
        }
        if (search) params.set('search', search);
        if (paymentStatus !== 'all') params.set('payment_status', paymentStatus);
        if (paymentMethod !== 'all') params.set('payment_method', paymentMethod);
        if (dateRange !== 'all') params.set('date_range', dateRange);
        if (dateRange === 'custom' && startDate) params.set('start_date', startDate);
        if (dateRange === 'custom' && endDate) params.set('end_date', endDate);

        window.location.href = `/admin/finance/export?${params.toString()}`;
    };

    const openAuditModal = (tx: TransactionRecord) => {
        setSelectedTx(tx);
        setAuditStatus(tx.payment_status);
        setAuditMethod(tx.payment_method || '');
        setAuditRef(tx.payment_reference === 'N/A' ? '' : tx.payment_reference);
        setAuditNotes(tx.admin_notes || '');
    };

    const submitAudit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedTx) return;

        setIsAuditing(true);
        router.patch(
            `/admin/finance/${selectedTx.type}/${selectedTx.original_id}/audit`,
            {
                payment_status: auditStatus,
                payment_method: auditMethod,
                payment_reference: auditRef,
                admin_notes: auditNotes,
            },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setIsAuditing(false);
                    setSelectedTx(null);
                },
                onError: () => {
                    setIsAuditing(false);
                },
            }
        );
    };

    const formatCurrency = (val: number) => {
        return new Intl.NumberFormat('en-PH', {
            style: 'currency',
            currency: 'PHP',
            minimumFractionDigits: 2,
        }).format(val);
    };

    return (
        <DashboardLayout title="Financial Records & Sales Audit">
            <Head title="Financial Records & Sales Audit — ArhiLikha Admin" />

            <div className="max-w-7xl mx-auto space-y-6">

                {/* ── HEADER BANNER ────────────────────────────────────────── */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-3xl bg-white dark:bg-[#121214] border border-[#E5E1D8] dark:border-[#262626] shadow-sm">
                    <div className="space-y-1">
                        <div className="flex items-center gap-2.5">
                            <div className="w-10 h-10 rounded-xl bg-[#D4AF5A]/15 border border-[#D4AF5A]/30 flex items-center justify-center text-[#8A6D24] dark:text-[#D4AF5A]">
                                {channel === 'courier' ? <Truck className="w-5 h-5" /> : <Banknote className="w-5 h-5" />}
                            </div>
                            <div>
                                <h1 className="text-xl sm:text-2xl font-black text-neutral-900 dark:text-white tracking-tight">
                                    {channel === 'courier' ? 'Courier & Shipping Expense Audit' : 'Financial Records & Sales Audit'}
                                </h1>
                                <p className="text-xs text-neutral-500 dark:text-neutral-400">
                                    {channel === 'courier'
                                        ? 'Audited actual courier drop-off charges (LBC, J&T, etc.) against customer shipping revenue to reconcile logistics margins.'
                                        : 'Audited general ledger across NFC Smart Card sales, marketplace store commissions, and logistics.'}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-2.5 flex-wrap">
                        <button
                            onClick={() => handleExportCsv(channel === 'courier')}
                            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white dark:bg-white/[0.04] hover:bg-[#D4AF5A]/10 border border-[#D4AF5A]/40 text-[#8A6D24] dark:text-[#F4D58D] text-xs font-bold transition-all shadow-xs active:scale-95 cursor-pointer"
                            title={channel === 'courier' ? 'Export courier expenses to CSV' : 'Export filtered records to CSV'}
                        >
                            <Download className="w-4 h-4 text-[#D4AF5A]" />
                            <span>{channel === 'courier' ? 'Export Courier Expenses CSV' : 'Export Audit CSV'}</span>
                        </button>
                    </div>
                </div>

                {/* ── KPI HIGHLIGHTS ROW ────────────────────────────────────── */}
                {channel === 'courier' ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        {/* Actual Courier Cost Paid */}
                        <div className="p-5 rounded-2xl border border-rose-500/25 bg-rose-500/[0.04] dark:bg-rose-500/[0.06] relative overflow-hidden flex flex-col justify-between shadow-xs">
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-xs font-bold uppercase tracking-wider text-rose-800 dark:text-rose-300">
                                    Actual Courier Expenses
                                </span>
                                <div className="w-8 h-8 rounded-lg bg-rose-500/15 text-rose-600 dark:text-rose-400 flex items-center justify-center">
                                    <Truck className="w-4 h-4" />
                                </div>
                            </div>
                            <div>
                                <div className="text-2xl sm:text-3xl font-extrabold text-rose-950 dark:text-rose-100 tracking-tight tabular-nums">
                                    {formatCurrency(kpis.courier_expenses_total || 0)}
                                </div>
                                <div className="text-[11px] text-rose-700 dark:text-rose-400 font-medium mt-1">
                                    Paid at courier drop-offs (LBC, J&amp;T, etc.)
                                </div>
                            </div>
                        </div>

                        {/* Customer Shipping Revenue Billed */}
                        <div className="p-5 rounded-2xl border border-[#D4AF5A]/30 bg-[#D4AF5A]/[0.03] dark:bg-[#D4AF5A]/[0.05] relative overflow-hidden flex flex-col justify-between shadow-xs">
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-xs font-bold uppercase tracking-wider text-[#8A6D24] dark:text-[#D4AF5A]">
                                    Customer Shipping Revenue
                                </span>
                                <div className="w-8 h-8 rounded-lg bg-[#D4AF5A]/20 text-[#8A6D24] dark:text-[#D4AF5A] flex items-center justify-center">
                                    <Package className="w-4 h-4" />
                                </div>
                            </div>
                            <div>
                                <div className="text-2xl sm:text-3xl font-extrabold text-neutral-900 dark:text-white tracking-tight tabular-nums">
                                    {formatCurrency(kpis.shipping_revenue_total || 0)}
                                </div>
                                <div className="text-[11px] text-neutral-500 dark:text-neutral-400 font-medium mt-1">
                                    Shipping fees billed to customers
                                </div>
                            </div>
                        </div>

                        {/* Net Shipping Variance */}
                        <div className={`p-5 rounded-2xl border relative overflow-hidden flex flex-col justify-between shadow-xs ${(kpis.shipping_net_margin || 0) >= 0
                            ? 'border-emerald-500/25 bg-emerald-500/[0.04] dark:bg-emerald-500/[0.06]'
                            : 'border-amber-500/25 bg-amber-500/[0.04] dark:bg-amber-500/[0.06]'
                            }`}>
                            <div className="flex items-center justify-between mb-2">
                                <span className={`text-xs font-bold uppercase tracking-wider ${(kpis.shipping_net_margin || 0) >= 0 ? 'text-emerald-800 dark:text-emerald-300' : 'text-amber-800 dark:text-amber-300'}`}>
                                    Net Shipping Variance
                                </span>
                                <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${(kpis.shipping_net_margin || 0) >= 0 ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400' : 'bg-amber-500/20 text-amber-600 dark:text-amber-400'}`}>
                                    <TrendingUp className="w-4 h-4" />
                                </div>
                            </div>
                            <div>
                                <div className={`text-2xl sm:text-3xl font-extrabold tracking-tight tabular-nums ${(kpis.shipping_net_margin || 0) >= 0 ? 'text-emerald-950 dark:text-emerald-100' : 'text-amber-950 dark:text-amber-100'}`}>
                                    {(kpis.shipping_net_margin || 0) >= 0 ? '+' : ''}{formatCurrency(kpis.shipping_net_margin || 0)}
                                </div>
                                <div className={`text-[11px] font-medium mt-1 ${(kpis.shipping_net_margin || 0) >= 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-amber-700 dark:text-amber-400'}`}>
                                    {(kpis.shipping_net_margin || 0) >= 0 ? 'Surplus / Logistics profit' : 'Platform subsidized coverage'}
                                </div>
                            </div>
                        </div>

                        {/* Delivery Acknowledgments */}
                        <div className="p-5 rounded-2xl border border-sky-500/20 bg-sky-500/[0.03] dark:bg-sky-500/[0.05] relative overflow-hidden flex flex-col justify-between shadow-xs">
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-xs font-bold uppercase tracking-wider text-sky-800 dark:text-sky-300">
                                    Dispatched &amp; Received
                                </span>
                                <div className="w-8 h-8 rounded-lg bg-sky-500/15 text-sky-600 dark:text-sky-400 flex items-center justify-center">
                                    <CheckCircle2 className="w-4 h-4" />
                                </div>
                            </div>
                            <div>
                                <div className="text-2xl sm:text-3xl font-extrabold text-neutral-900 dark:text-white tracking-tight tabular-nums">
                                    {kpis.parcels_acknowledged_count || 0} <span className="text-sm font-normal text-neutral-400">/ {kpis.parcels_dispatched_count || 0}</span>
                                </div>
                                <div className="text-[11px] text-neutral-500 dark:text-neutral-400 font-medium mt-1">
                                    Customer-confirmed deliveries
                                </div>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        {/* Realized Revenue */}
                        <div className="p-5 rounded-2xl border border-emerald-500/20 bg-emerald-500/[0.03] dark:bg-emerald-500/[0.05] relative overflow-hidden flex flex-col justify-between shadow-xs">
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
                                    Realized Revenue
                                </span>
                                <div className="w-8 h-8 rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                                    <DollarSign className="w-4 h-4" />
                                </div>
                            </div>
                            <div>
                                <div className="text-2xl sm:text-3xl font-extrabold text-emerald-950 dark:text-emerald-100 tracking-tight tabular-nums">
                                    {formatCurrency(kpis.realized_revenue)}
                                </div>
                                <div className="text-[11px] text-emerald-700 dark:text-emerald-400 font-medium mt-1 flex items-center gap-1.5">
                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                    <span>{kpis.paid_transactions} paid transactions settled</span>
                                </div>
                            </div>
                        </div>

                        {/* Hardware NFC Cards */}
                        <div className="p-5 rounded-2xl border border-[#D4AF5A]/30 bg-[#D4AF5A]/[0.03] dark:bg-[#D4AF5A]/[0.05] relative overflow-hidden flex flex-col justify-between shadow-xs">
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-xs font-bold uppercase tracking-wider text-[#8A6D24] dark:text-[#D4AF5A]">
                                    Hardware NFC Sales
                                </span>
                                <div className="w-8 h-8 rounded-lg bg-[#D4AF5A]/20 text-[#8A6D24] dark:text-[#D4AF5A] flex items-center justify-center">
                                    <Package className="w-4 h-4" />
                                </div>
                            </div>
                            <div>
                                <div className="text-2xl sm:text-3xl font-extrabold text-neutral-900 dark:text-white tracking-tight tabular-nums">
                                    {formatCurrency(kpis.hardware_sales)}
                                </div>
                                <div className="text-[11px] text-neutral-500 dark:text-neutral-400 font-medium mt-1">
                                    Physical smart cards + custom engraving
                                </div>
                            </div>
                        </div>

                        {/* Marketplace Store GMV */}
                        <div className="p-5 rounded-2xl border border-sky-500/20 bg-sky-500/[0.03] dark:bg-sky-500/[0.05] relative overflow-hidden flex flex-col justify-between shadow-xs">
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-xs font-bold uppercase tracking-wider text-sky-800 dark:text-sky-300">
                                    Marketplace GMV
                                </span>
                                <div className="w-8 h-8 rounded-lg bg-sky-500/15 text-sky-600 dark:text-sky-400 flex items-center justify-center">
                                    <ShoppingBag className="w-4 h-4" />
                                </div>
                            </div>
                            <div>
                                <div className="text-2xl sm:text-3xl font-extrabold text-neutral-900 dark:text-white tracking-tight tabular-nums">
                                    {formatCurrency(kpis.marketplace_gmv)}
                                </div>
                                <div className="text-[11px] text-neutral-500 dark:text-neutral-400 font-medium mt-1">
                                    Creator store e-commerce volume
                                </div>
                            </div>
                        </div>

                        {/* Pending Receivables */}
                        <div className="p-5 rounded-2xl border border-amber-500/25 bg-amber-500/[0.04] dark:bg-amber-500/[0.06] relative overflow-hidden flex flex-col justify-between shadow-xs">
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
                                    Unsettled Receivables
                                </span>
                                <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                                    <Clock className="w-4 h-4" />
                                </div>
                            </div>
                            <div>
                                <div className="text-2xl sm:text-3xl font-extrabold text-amber-950 dark:text-amber-100 tracking-tight tabular-nums">
                                    {formatCurrency(kpis.pending_receivables)}
                                </div>
                                <div className="text-[11px] text-amber-700 dark:text-amber-400 font-medium mt-1 flex items-center gap-1.5">
                                    <AlertCircle className="w-3.5 h-3.5" />
                                    <span>Awaiting payment audit &amp; proof check</span>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* ── FILTER & AUDIT BAR ────────────────────────────────────── */}
                <div className="p-5 rounded-3xl bg-white dark:bg-[#121214] border border-[#E5E1D8] dark:border-[#262626] shadow-sm space-y-4">
                    {/* Top Filter Controls: Search & Date Range */}
                    <form onSubmit={handleSearchSubmit} className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
                        {/* Search Input */}
                        <div className="md:col-span-4 relative">
                            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search by Order #, Invoice, Name, Reference..."
                                className="w-full pl-10 pr-4 py-2.5 rounded-xl text-xs bg-[#F8F6F1] dark:bg-white/[0.04] border border-[#DDD9D0] dark:border-white/10 text-neutral-900 dark:text-white placeholder-neutral-400 focus:outline-none focus:border-[#D4AF5A]"
                            />
                        </div>

                        {/* Date Range Selector */}
                        <div className="md:col-span-3">
                            <select
                                value={dateRange}
                                onChange={(e) => {
                                    setDateRange(e.target.value);
                                    applyFilters({ date_range: e.target.value });
                                }}
                                style={{ colorScheme: isDark ? 'dark' : 'light' }}
                                className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-[#F8F6F1] dark:bg-[#121214] border border-[#DDD9D0] dark:border-white/10 text-neutral-900 dark:text-neutral-100 focus:outline-none focus:border-[#D4AF5A]"
                            >
                                <option value="all">📅 Date Range: All Time</option>
                                <option value="today">Today</option>
                                <option value="this_week">This Week</option>
                                <option value="this_month">This Month</option>
                                <option value="last_month">Last Month</option>
                                <option value="year_to_date">Year-to-Date (YTD)</option>
                                <option value="custom">Custom Date Range...</option>
                            </select>
                        </div>

                        {/* Payment Status Dropdown */}
                        <div className="md:col-span-2">
                            <select
                                value={paymentStatus}
                                onChange={(e) => {
                                    setPaymentStatus(e.target.value);
                                    applyFilters({ payment_status: e.target.value });
                                }}
                                style={{ colorScheme: isDark ? 'dark' : 'light' }}
                                className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-[#F8F6F1] dark:bg-[#121214] border border-[#DDD9D0] dark:border-white/10 text-neutral-900 dark:text-neutral-100 focus:outline-none focus:border-[#D4AF5A]"
                            >
                                <option value="all">Payment: All</option>
                                <option value="paid">✓ Paid / Settled</option>
                                <option value="pending">⏳ Pending Verification</option>
                                <option value="failed">✕ Failed</option>
                                <option value="refunded">↺ Refunded</option>
                            </select>
                        </div>

                        {/* Payment Method Dropdown */}
                        <div className="md:col-span-2">
                            <select
                                value={paymentMethod}
                                onChange={(e) => {
                                    setPaymentMethod(e.target.value);
                                    applyFilters({ payment_method: e.target.value });
                                }}
                                style={{ colorScheme: isDark ? 'dark' : 'light' }}
                                className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-[#F8F6F1] dark:bg-[#121214] border border-[#DDD9D0] dark:border-white/10 text-neutral-900 dark:text-neutral-100 focus:outline-none focus:border-[#D4AF5A]"
                            >
                                <option value="all">Method: All</option>
                                {payment_methods.map((m) => (
                                    <option key={m} value={m}>
                                        {m}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Filter Action Buttons */}
                        <div className="md:col-span-1 flex items-center gap-1.5">
                            <button
                                type="submit"
                                className="w-full py-2.5 rounded-xl bg-[#D4AF5A] hover:bg-[#E8CB87] text-[#0D0D12] text-xs font-bold transition-all shadow-xs flex items-center justify-center"
                                title="Apply Search"
                            >
                                <Search className="w-4 h-4" />
                            </button>
                            {(search || channel !== 'all' || paymentStatus !== 'all' || paymentMethod !== 'all' || dateRange !== 'all') && (
                                <button
                                    type="button"
                                    onClick={handleResetFilters}
                                    className="p-2.5 rounded-xl bg-neutral-100 hover:bg-neutral-200 dark:bg-white/[0.04] dark:hover:bg-white/[0.08] text-neutral-600 dark:text-neutral-400 text-xs transition-all"
                                    title="Reset All Filters"
                                >
                                    <RotateCcw className="w-4 h-4" />
                                </button>
                            )}
                        </div>
                    </form>

                    {/* Custom Date Pickers (visible only when 'custom' is selected) */}
                    {dateRange === 'custom' && (
                        <div className="flex items-center gap-3 pt-2 border-t border-[#F0ECE1] dark:border-white/10 flex-wrap">
                            <span className="text-xs font-semibold text-neutral-500">Custom Dates:</span>
                            <div className="flex items-center gap-2">
                                <label className="text-xs text-neutral-400">From:</label>
                                <input
                                    type="date"
                                    value={startDate}
                                    onChange={(e) => setStartDate(e.target.value)}
                                    className="px-3 py-1.5 rounded-xl text-xs bg-[#F8F6F1] dark:bg-white/[0.04] border border-[#DDD9D0] dark:border-white/10 text-neutral-900 dark:text-white"
                                />
                            </div>
                            <div className="flex items-center gap-2">
                                <label className="text-xs text-neutral-400">To:</label>
                                <input
                                    type="date"
                                    value={endDate}
                                    onChange={(e) => setEndDate(e.target.value)}
                                    className="px-3 py-1.5 rounded-xl text-xs bg-[#F8F6F1] dark:bg-white/[0.04] border border-[#DDD9D0] dark:border-white/10 text-neutral-900 dark:text-white"
                                />
                            </div>
                            <button
                                type="button"
                                onClick={() => applyFilters()}
                                className="px-3.5 py-1.5 rounded-xl bg-[#D4AF5A] text-[#0D0D12] text-xs font-bold"
                            >
                                Apply Range
                            </button>
                        </div>
                    )}

                    {/* Channel Selector Pills */}
                    <div className="flex items-center gap-2 pt-2 border-t border-[#F0ECE1] dark:border-white/10 overflow-x-auto pb-1 [scrollbar-width:none]">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-400 shrink-0 mr-1">
                            Channel:
                        </span>
                        {[
                            { key: 'all', label: 'All Transactions' },
                            { key: 'hardware', label: '📇 NFC Smart Cards' },
                            { key: 'store', label: '🛍️ Marketplace Store' },
                            { key: 'courier', label: '🚚 Courier Expenses & Waybills' },
                        ].map((c) => (
                            <button
                                key={c.key}
                                type="button"
                                onClick={() => {
                                    setChannel(c.key);
                                    applyFilters({ channel: c.key });
                                }}
                                className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 transition-all ${channel === c.key
                                    ? 'bg-[#D4AF5A] text-[#0D0D12] shadow-xs'
                                    : 'bg-[#F8F6F1] dark:bg-white/[0.04] text-neutral-600 dark:text-neutral-300 border border-[#DDD9D0] dark:border-white/10 hover:border-[#D4AF5A]/40'
                                    }`}
                            >
                                {c.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* ── COURIER OR GENERAL FINANCIAL LEDGER TABLE ─────────────── */}
                <div className="rounded-3xl bg-white dark:bg-[#121214] border border-[#E5E1D8] dark:border-[#262626] shadow-sm overflow-hidden">
                    <div className="p-5 border-b border-[#F0ECE1] dark:border-white/10 flex items-center justify-between gap-4">
                        <div className="flex items-center gap-2">
                            <span className="font-bold text-sm text-neutral-900 dark:text-white">
                                {channel === 'courier' ? 'Courier Drop-off & Logistics Expense Ledger' : 'General Sales Audit Ledger'}
                            </span>
                            <span className="px-2.5 py-0.5 rounded-full bg-[#D4AF5A]/15 text-[#8A6D24] dark:text-[#D4AF5A] text-[11px] font-bold">
                                {channel === 'courier' ? `${courier_records.length} Shipments Tracked` : `${transactions.total} Entries`}
                            </span>
                        </div>
                        {channel !== 'courier' ? (
                            <div className="text-xs text-neutral-400">
                                Page {transactions.current_page} of {transactions.last_page || 1}
                            </div>
                        ) : (
                            <button
                                onClick={() => handleExportCsv(true)}
                                className="inline-flex items-center gap-1.5 text-xs text-[#8A6D24] dark:text-[#F4D58D] font-bold hover:underline cursor-pointer"
                            >
                                <Download className="w-3.5 h-3.5 text-[#D4AF5A]" />
                                <span>Export Logistics Report CSV</span>
                            </button>
                        )}
                    </div>

                    {channel === 'courier' ? (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs">
                                <thead className="bg-[#F8F6F1] dark:bg-white/[0.02] border-b border-[#F0ECE1] dark:border-white/10 text-[11px] font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                                    <tr>
                                        <th className="py-3.5 px-4">Date &amp; Order #</th>
                                        <th className="py-3.5 px-4">Customer &amp; Address</th>
                                        <th className="py-3.5 px-4">Courier &amp; Waybill</th>
                                        <th className="py-3.5 px-4">Branch Receipt</th>
                                        <th className="py-3.5 px-4 text-right">Customer Fee</th>
                                        <th className="py-3.5 px-4 text-right">Actual Courier Cost</th>
                                        <th className="py-3.5 px-4 text-right">Net Margin (NFC − Courier)</th>
                                        <th className="py-3.5 px-4 text-center">Fulfillment &amp; Recv</th>
                                        <th className="py-3.5 px-4 text-right">Logistics Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[#F0ECE1] dark:divide-white/5 font-medium text-neutral-700 dark:text-neutral-300">
                                    {courier_records.length === 0 ? (
                                        <tr>
                                            <td colSpan={9} className="py-12 text-center text-neutral-400">
                                                <div className="w-12 h-12 mx-auto mb-2 rounded-2xl bg-neutral-100 dark:bg-white/5 flex items-center justify-center text-neutral-400">
                                                    <Truck className="w-6 h-6" />
                                                </div>
                                                <div className="font-bold text-sm text-neutral-800 dark:text-neutral-200">
                                                    No Courier Drop-off Records Found
                                                </div>
                                                <p className="text-xs text-neutral-500 mt-1 max-w-sm mx-auto">
                                                    Dispatched card orders with waybill tracking or actual courier expenses will appear here.
                                                </p>
                                            </td>
                                        </tr>
                                    ) : (
                                        courier_records.map((rec) => (
                                            <tr key={rec.id} className="hover:bg-[#F8F6F1]/50 dark:hover:bg-white/[0.02] transition">
                                                <td className="py-3.5 px-4">
                                                    <div className="font-bold text-neutral-900 dark:text-white font-mono">
                                                        {rec.reference_code}
                                                    </div>
                                                    <div className="text-[11px] text-neutral-400 mt-0.5">
                                                        {rec.created_at_formatted}
                                                    </div>
                                                </td>
                                                <td className="py-3.5 px-4 max-w-xs">
                                                    <div className="font-semibold text-neutral-900 dark:text-white flex items-center gap-1.5">
                                                        <span>{rec.customer_name}</span>
                                                        <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase ${rec.shipping_region === 'metro_manila'
                                                            ? 'bg-violet-500/10 text-violet-600 dark:text-violet-400 border border-violet-500/20'
                                                            : 'bg-[#D4AF5A]/15 text-[#8A6D24] dark:text-[#D4AF5A] border border-[#D4AF5A]/30'
                                                            }`}>
                                                            {rec.shipping_region === 'metro_manila' ? 'Metro Manila' : 'Provincial'}
                                                        </span>
                                                    </div>
                                                    <div className="text-[11px] text-neutral-400 flex items-center gap-1 mt-0.5 truncate">
                                                        <MapPin className="w-3 h-3 text-neutral-400 shrink-0" />
                                                        <span className="truncate">{rec.shipping_address}</span>
                                                    </div>
                                                </td>
                                                <td className="py-3.5 px-4">
                                                    <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold bg-[#D4AF5A]/15 border border-[#D4AF5A]/30 text-[#8A6D24] dark:text-[#D4AF5A]">
                                                        <Truck className="w-3 h-3" />
                                                        <span>{rec.courier_name}</span>
                                                    </div>
                                                    <div className="font-mono text-[11px] text-neutral-600 dark:text-neutral-300 font-semibold mt-1">
                                                        {rec.tracking_number || <span className="italic text-neutral-400 font-normal">Pending Waybill</span>}
                                                    </div>
                                                </td>
                                                <td className="py-3.5 px-4">
                                                    {rec.courier_receipt_no ? (
                                                        <div className="font-mono text-[11px] text-neutral-800 dark:text-neutral-200 font-semibold">
                                                            {rec.courier_receipt_no}
                                                        </div>
                                                    ) : (
                                                        <span className="text-[11px] text-neutral-400 italic">No O.R. #</span>
                                                    )}
                                                    {rec.courier_receipt_url && (
                                                        <a
                                                            href={rec.courier_receipt_url}
                                                            target="_blank"
                                                            rel="noreferrer"
                                                            className="inline-flex items-center gap-1 text-[10px] text-blue-500 hover:text-blue-400 font-semibold mt-0.5 transition block"
                                                        >
                                                            <Receipt className="w-2.5 h-2.5" /> View Branch Receipt
                                                        </a>
                                                    )}
                                                </td>
                                                <td className="py-3.5 px-4 text-right">
                                                    <div className="font-bold text-neutral-900 dark:text-white tabular-nums">
                                                        {formatCurrency(rec.customer_shipping_fee)}
                                                    </div>
                                                    <div className="text-[10px] text-neutral-400">
                                                        {rec.payment_status === 'paid' ? 'Paid by user' : 'Pending payment'}
                                                    </div>
                                                </td>
                                                <td className="py-3.5 px-4 text-right">
                                                    {rec.actual_shipping_cost !== null && rec.actual_shipping_cost !== undefined ? (
                                                        <div className="font-extrabold text-rose-600 dark:text-rose-400 tabular-nums">
                                                            {formatCurrency(rec.actual_shipping_cost)}
                                                        </div>
                                                    ) : (
                                                        <span className="text-neutral-400 italic text-[11px]">Unencoded</span>
                                                    )}
                                                </td>
                                                <td className="py-3.5 px-4 text-right">
                                                    {rec.net_variance !== null && rec.net_variance !== undefined ? (
                                                        <div className={`font-extrabold tabular-nums ${rec.net_variance >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                                                            {rec.net_variance >= 0 ? '+' : ''}{formatCurrency(rec.net_variance)}
                                                        </div>
                                                    ) : (
                                                        <span className="text-neutral-400 italic text-[11px]">—</span>
                                                    )}
                                                    <div className="text-[9px] uppercase tracking-wider font-semibold text-neutral-400">
                                                        {rec.net_variance !== null && rec.net_variance !== undefined && rec.net_variance >= 0 ? 'Hardware Margin' : 'Deficit'}
                                                    </div>
                                                    {rec.hardware_revenue !== undefined && (
                                                        <div className="text-[9px] text-neutral-400">
                                                            (NFC Rev: {formatCurrency(rec.hardware_revenue)})
                                                        </div>
                                                    )}
                                                </td>
                                                <td className="py-3.5 px-4 text-center">
                                                    <div className="flex flex-col items-center gap-1">
                                                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${rec.status === 'completed'
                                                            ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30'
                                                            : rec.status === 'shipped'
                                                                ? 'bg-blue-500/15 text-blue-600 dark:text-blue-400 border border-blue-500/30'
                                                                : 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30'
                                                            }`}>
                                                            {rec.status}
                                                        </span>
                                                        {rec.acknowledged_at ? (
                                                            <span className="text-[9px] font-semibold text-emerald-500 flex items-center gap-0.5">
                                                                <CheckCircle2 className="w-2.5 h-2.5" /> Received by User
                                                            </span>
                                                        ) : rec.status === 'shipped' ? (
                                                            <span className="text-[9px] font-medium text-neutral-400">
                                                                In Transit
                                                            </span>
                                                        ) : null}
                                                    </div>
                                                </td>
                                                <td className="py-3.5 px-4 text-right">
                                                    <button
                                                        type="button"
                                                        onClick={() => openCourierEditModal(rec)}
                                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#D4AF5A]/15 hover:bg-[#D4AF5A]/25 border border-[#D4AF5A]/40 text-[#8A6D24] dark:text-[#D4AF5A] hover:text-[#B8963D] dark:hover:text-[#F4D58D] text-xs font-bold transition-all shadow-xs active:scale-95 cursor-pointer whitespace-nowrap"
                                                    >
                                                        <Truck className="w-3.5 h-3.5" />
                                                        <span>{rec.actual_shipping_cost !== null ? 'Edit Logistics' : 'Encode Drop-off'}</span>
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    ) : (

                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs">
                                <thead className="bg-[#F8F6F1] dark:bg-white/[0.02] border-b border-[#F0ECE1] dark:border-white/10 text-[11px] font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                                    <tr>
                                        <th className="py-3.5 px-4">Date &amp; Ref #</th>
                                        <th className="py-3.5 px-4">Channel</th>
                                        <th className="py-3.5 px-4">Customer</th>
                                        <th className="py-3.5 px-4">Items / Details</th>
                                        <th className="py-3.5 px-4 text-right">Total (PHP)</th>
                                        <th className="py-3.5 px-4">Payment Method</th>
                                        <th className="py-3.5 px-4 text-center">Payment Status</th>
                                        <th className="py-3.5 px-4 text-right">Audit Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[#F0ECE1] dark:divide-white/5">
                                    {transactions.data.length > 0 ? (
                                        transactions.data.map((tx) => (
                                            <tr key={tx.id} className="hover:bg-[#F8F6F1]/60 dark:hover:bg-white/[0.02] transition-colors">
                                                {/* Date & Ref */}
                                                <td className="py-3.5 px-4">
                                                    <div className="font-bold text-neutral-900 dark:text-white font-mono">
                                                        {tx.reference_code}
                                                    </div>
                                                    <div className="text-[11px] text-neutral-400 flex items-center gap-1 mt-0.5">
                                                        <Clock className="w-3 h-3" />
                                                        <span>{tx.formatted_date}</span>
                                                    </div>
                                                </td>

                                                {/* Channel */}
                                                <td className="py-3.5 px-4">
                                                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider ${tx.type === 'hardware'
                                                        ? 'bg-[#D4AF5A]/15 text-[#8A6D24] dark:text-[#D4AF5A] border border-[#D4AF5A]/30'
                                                        : 'bg-sky-500/10 text-sky-700 dark:text-sky-300 border border-sky-500/25'
                                                        }`}>
                                                        {tx.type === 'hardware' ? <Package className="w-3 h-3" /> : <ShoppingBag className="w-3 h-3" />}
                                                        <span>{tx.type_label}</span>
                                                    </span>
                                                </td>

                                                {/* Customer */}
                                                <td className="py-3.5 px-4">
                                                    <div className="font-semibold text-neutral-900 dark:text-white truncate max-w-[160px]">
                                                        {tx.customer_name}
                                                    </div>
                                                    <div className="text-[11px] text-neutral-400 truncate max-w-[160px]">
                                                        {tx.customer_email}
                                                    </div>
                                                </td>

                                                {/* Items / Summary */}
                                                <td className="py-3.5 px-4">
                                                    <div className="font-medium text-neutral-700 dark:text-neutral-300 truncate max-w-[200px]" title={tx.items_summary}>
                                                        {tx.items_summary}
                                                    </div>
                                                    {tx.details?.is_customized && (
                                                        <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-[#D4AF5A]/10 text-[#8A6D24] dark:text-[#D4AF5A]">
                                                            Custom Engraved
                                                        </span>
                                                    )}
                                                </td>

                                                {/* Total Amount */}
                                                <td className="py-3.5 px-4 text-right">
                                                    <div className="font-extrabold text-neutral-900 dark:text-white tabular-nums">
                                                        {formatCurrency(tx.total)}
                                                    </div>
                                                    {tx.shipping_fee > 0 && (
                                                        <div className="text-[10px] text-neutral-400">
                                                            incl. {formatCurrency(tx.shipping_fee)} ship
                                                        </div>
                                                    )}
                                                </td>

                                                {/* Payment Method & Ref */}
                                                <td className="py-3.5 px-4">
                                                    <div className="font-semibold text-neutral-800 dark:text-neutral-200">
                                                        {tx.payment_method}
                                                    </div>
                                                    <div className="text-[10px] text-neutral-400 font-mono truncate max-w-[140px]" title={tx.payment_reference}>
                                                        Ref: {tx.payment_reference}
                                                    </div>
                                                </td>

                                                {/* Payment Status */}
                                                <td className="py-3.5 px-4 text-center">
                                                    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${tx.payment_status === 'paid'
                                                        ? 'bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 border border-emerald-500/25'
                                                        : tx.payment_status === 'pending'
                                                            ? 'bg-amber-500/10 text-amber-800 dark:text-amber-300 border border-amber-500/30'
                                                            : tx.payment_status === 'refunded'
                                                                ? 'bg-purple-500/10 text-purple-700 dark:text-purple-300 border border-purple-500/30'
                                                                : 'bg-rose-500/10 text-rose-800 dark:text-rose-300 border border-rose-500/30'
                                                        }`}>
                                                        {tx.payment_status === 'paid' && <CheckCircle2 className="w-3 h-3 text-emerald-500" />}
                                                        {tx.payment_status === 'pending' && <Clock className="w-3 h-3 text-amber-500" />}
                                                        {tx.payment_status === 'failed' && <XCircle className="w-3 h-3 text-rose-500" />}
                                                        <span>{tx.payment_status}</span>
                                                    </span>
                                                </td>

                                                {/* Action Button */}
                                                <td className="py-3.5 px-4 text-right">
                                                    <button
                                                        onClick={() => openAuditModal(tx)}
                                                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#D4AF5A]/15 hover:bg-[#D4AF5A]/25 border border-[#D4AF5A]/40 text-[#8A6D24] dark:text-[#F4D58D] font-bold text-xs transition-all shadow-xs"
                                                    >
                                                        <Receipt className="w-3.5 h-3.5" />
                                                        <span>Audit Slip</span>
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan={8} className="py-12 text-center text-neutral-400">
                                                <div className="w-12 h-12 rounded-2xl bg-neutral-100 dark:bg-white/[0.04] flex items-center justify-center mx-auto mb-3 text-neutral-400">
                                                    <Receipt className="w-6 h-6" />
                                                </div>
                                                <div className="font-bold text-neutral-700 dark:text-neutral-300 text-sm">
                                                    No financial records found
                                                </div>
                                                <p className="text-xs text-neutral-500 mt-1 max-w-sm mx-auto">
                                                    Try adjusting your date range, sales channel, or search parameters.
                                                </p>
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {/* Pagination */}
                    {channel !== 'courier' && (
                        <div className="p-4 border-t border-[#F0ECE1] dark:border-white/10">
                            <Pagination links={transactions.links} />
                        </div>
                    )}
                </div>
            </div>

            {/* ── AUDIT & RECEIPT SLIP MODAL ───────────────────────────────── */}
            {selectedTx && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                    <div className="w-full max-w-2xl bg-white dark:bg-[#141416] border border-[#E5E1D8] dark:border-[#262626] rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
                        {/* Modal Header */}
                        <div className="p-5 border-b border-[#F0ECE1] dark:border-white/10 flex items-center justify-between bg-[#F8F6F1] dark:bg-white/[0.02]">
                            <div className="flex items-center gap-2.5">
                                <div className="w-9 h-9 rounded-xl bg-[#D4AF5A]/15 border border-[#D4AF5A]/30 flex items-center justify-center text-[#8A6D24] dark:text-[#D4AF5A]">
                                    <Receipt className="w-4 h-4" />
                                </div>
                                <div>
                                    <h3 className="font-extrabold text-sm text-neutral-900 dark:text-white">
                                        Audit Slip: {selectedTx.reference_code}
                                    </h3>
                                    <p className="text-[11px] text-neutral-400">
                                        {selectedTx.type_label} • Recorded on {selectedTx.formatted_date}
                                    </p>
                                </div>
                            </div>
                            <button
                                onClick={() => setSelectedTx(null)}
                                className="p-1.5 rounded-lg hover:bg-neutral-200 dark:hover:bg-white/10 text-neutral-500 transition-colors"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Modal Body */}
                        <div className="p-6 overflow-y-auto space-y-6 flex-1 text-xs">
                            {/* Customer & Shipping Summary */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-2xl bg-[#F8F6F1] dark:bg-white/[0.02] border border-[#DDD9D0] dark:border-white/5">
                                <div>
                                    <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 block mb-1">
                                        Customer Details
                                    </span>
                                    <div className="font-bold text-neutral-900 dark:text-white text-sm">
                                        {selectedTx.customer_name}
                                    </div>
                                    <div className="text-neutral-500 flex items-center gap-1.5 mt-0.5">
                                        <Mail className="w-3.5 h-3.5 text-neutral-400" />
                                        <span>{selectedTx.customer_email}</span>
                                    </div>
                                    {selectedTx.customer_phone && selectedTx.customer_phone !== 'N/A' && (
                                        <div className="text-neutral-500 flex items-center gap-1.5 mt-0.5">
                                            <Phone className="w-3.5 h-3.5 text-neutral-400" />
                                            <span>{selectedTx.customer_phone}</span>
                                        </div>
                                    )}
                                </div>

                                <div>
                                    <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 block mb-1">
                                        Fulfillment &amp; Shipping
                                    </span>
                                    <div className="text-neutral-600 dark:text-neutral-300 flex items-start gap-1.5">
                                        <MapPin className="w-3.5 h-3.5 text-neutral-400 shrink-0 mt-0.5" />
                                        <span>{selectedTx.shipping_address}</span>
                                    </div>
                                    {selectedTx.details?.tracking_number && (
                                        <div className="mt-1 font-mono text-[11px] text-[#8A6D24] dark:text-[#D4AF5A]">
                                            Tracking: {selectedTx.details.tracking_number} ({selectedTx.details.courier_name || 'Courier'})
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Itemized Line Items */}
                            <div className="p-4 rounded-2xl border border-[#E5E1D8] dark:border-[#262626] space-y-2.5">
                                <div className="font-bold text-neutral-900 dark:text-white border-b border-[#F0ECE1] dark:border-white/5 pb-2 flex justify-between">
                                    <span>Item / Description</span>
                                    <span>Amount</span>
                                </div>

                                <div className="flex justify-between py-1 text-neutral-700 dark:text-neutral-300">
                                    <div>
                                        <div className="font-medium">{selectedTx.items_summary}</div>
                                        {selectedTx.details?.card_company && (
                                            <div className="text-[11px] text-neutral-400 font-mono">
                                                Engraved: {selectedTx.details.card_company} • {selectedTx.details.card_position}
                                            </div>
                                        )}
                                    </div>
                                    <div className="font-semibold tabular-nums">
                                        {formatCurrency(selectedTx.amount)}
                                    </div>
                                </div>

                                {selectedTx.shipping_fee > 0 && (
                                    <div className="flex justify-between py-1 text-neutral-600 dark:text-neutral-400 text-[11px]">
                                        <span>Shipping &amp; Logistics Fee</span>
                                        <span className="tabular-nums">{formatCurrency(selectedTx.shipping_fee)}</span>
                                    </div>
                                )}

                                <div className="pt-2 border-t border-[#F0ECE1] dark:border-white/10 flex flex-wrap items-center justify-between gap-2 text-sm font-extrabold text-neutral-900 dark:text-white">
                                    <div className="flex items-center gap-2">
                                        <span>Total Audited Amount</span>
                                        <span className="text-emerald-600 dark:text-emerald-400 tabular-nums">
                                            {formatCurrency(selectedTx.total)}
                                        </span>
                                    </div>
                                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-[#D4AF5A]/15 border border-[#D4AF5A]/30 text-[#8A6D24] dark:text-[#F4D58D] text-xs font-bold">
                                        <CreditCard className="w-3.5 h-3.5" />
                                        <span>Channel: {selectedTx.payment_method || 'Direct / Manual'}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Attached Proof of Payment (if available) */}
                            {selectedTx.payment_proof_url && (
                                <div className="p-4 rounded-2xl bg-[#F8F6F1] dark:bg-white/[0.02] border border-[#DDD9D0] dark:border-white/5">
                                    <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 block mb-2">
                                        Attached Customer Proof of Payment (Receipt / Deposit Slip)
                                    </span>
                                    <div className="flex items-center gap-3">
                                        <img
                                            src={resolveProofUrl(selectedTx.payment_proof_url)}
                                            alt="Payment proof"
                                            onClick={() => setPreviewProof(resolveProofUrl(selectedTx.payment_proof_url))}
                                            className="w-16 h-16 rounded-xl object-cover border border-[#DDD9D0] dark:border-white/10 cursor-pointer hover:opacity-85 transition-opacity"
                                        />
                                        <div>
                                            <a
                                                href={resolveProofUrl(selectedTx.payment_proof_url)}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="inline-flex items-center gap-1 font-bold text-[#8A6D24] dark:text-[#D4AF5A] hover:underline"
                                            >
                                                <span>View Full Receipt Image</span>
                                                <ExternalLink className="w-3.5 h-3.5" />
                                            </a>
                                            <div className="text-[10px] text-neutral-400 mt-0.5">
                                                Click to inspect payment slip details &amp; reference timestamp
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Audit Form */}
                            <form id="audit-form" onSubmit={submitAudit} className="space-y-4 pt-2 border-t border-[#F0ECE1] dark:border-white/10">
                                <div className="font-bold text-neutral-900 dark:text-white text-xs flex items-center gap-1.5">
                                    <ShieldCheck className="w-4 h-4 text-[#D4AF5A]" />
                                    <span>Audit &amp; Reconciliation Controls</span>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                    {/* Payment Status */}
                                    <div>
                                        <label className="block text-[11px] font-bold text-neutral-700 dark:text-neutral-300 mb-1">
                                            Payment Status:
                                        </label>
                                        <select
                                            value={auditStatus}
                                            onChange={(e: any) => setAuditStatus(e.target.value)}
                                            style={{ colorScheme: isDark ? 'dark' : 'light' }}
                                            className="w-full px-3 py-2.5 rounded-xl bg-[#F8F6F1] dark:bg-[#121214] border border-[#DDD9D0] dark:border-white/10 text-neutral-900 dark:text-neutral-100 font-semibold text-xs focus:outline-none focus:border-[#D4AF5A]"
                                        >
                                            <option value="paid">✓ Paid &amp; Settled</option>
                                            <option value="pending">⏳ Pending Verification</option>
                                            <option value="failed">✕ Failed / Voided</option>
                                            <option value="refunded">↺ Refunded</option>
                                        </select>
                                    </div>

                                    {/* Bank / E-Wallet Method */}
                                    <div>
                                        <label className="block text-[11px] font-bold text-neutral-700 dark:text-neutral-300 mb-1">
                                            Bank / E-Wallet Method:
                                        </label>
                                        <input
                                            type="text"
                                            value={auditMethod}
                                            onChange={(e) => setAuditMethod(e.target.value)}
                                            placeholder="e.g. GCash, Maya, BDO, BPI"
                                            className="w-full px-3 py-2.5 rounded-xl bg-[#F8F6F1] dark:bg-white/[0.04] border border-[#DDD9D0] dark:border-white/10 text-neutral-900 dark:text-white font-medium text-xs focus:outline-none focus:border-[#D4AF5A]"
                                        />
                                    </div>

                                    {/* Payment Reference */}
                                    <div>
                                        <label className="block text-[11px] font-bold text-neutral-700 dark:text-neutral-300 mb-1">
                                            Verified Transaction Ref #:
                                        </label>
                                        <input
                                            type="text"
                                            value={auditRef}
                                            onChange={(e) => setAuditRef(e.target.value)}
                                            placeholder="e.g. GCash 10029381923"
                                            className="w-full px-3 py-2.5 rounded-xl bg-[#F8F6F1] dark:bg-white/[0.04] border border-[#DDD9D0] dark:border-white/10 text-neutral-900 dark:text-white font-mono text-xs focus:outline-none focus:border-[#D4AF5A]"
                                        />
                                    </div>
                                </div>

                                {/* Internal Audit Note */}
                                <div>
                                    <label className="block text-[11px] font-bold text-neutral-700 dark:text-neutral-300 mb-1">
                                        Internal Accounting Audit Notes:
                                    </label>
                                    <textarea
                                        rows={3}
                                        value={auditNotes}
                                        onChange={(e) => setAuditNotes(e.target.value)}
                                        placeholder="Record audit trail notes, bank statement dates, or verification comments..."
                                        className="w-full p-3 rounded-xl bg-[#F8F6F1] dark:bg-white/[0.04] border border-[#DDD9D0] dark:border-white/10 text-neutral-900 dark:text-white text-xs focus:outline-none focus:border-[#D4AF5A]"
                                    />
                                </div>
                            </form>
                        </div>

                        {/* Modal Footer */}
                        <div className="p-4 border-t border-[#F0ECE1] dark:border-white/10 flex items-center justify-end gap-3 bg-[#F8F6F1] dark:bg-white/[0.02]">
                            <button
                                type="button"
                                onClick={() => setSelectedTx(null)}
                                className="px-4 py-2 rounded-xl text-neutral-600 dark:text-neutral-300 text-xs font-bold hover:bg-neutral-200 dark:hover:bg-white/10 transition-colors"
                            >
                                Close
                            </button>
                            <button
                                type="submit"
                                form="audit-form"
                                disabled={isAuditing}
                                className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#D4AF5A] to-[#F4D58D] text-[#0D0D12] text-xs font-black shadow-md hover:from-[#E8CB87] hover:to-[#FBE7B5] transition-all disabled:opacity-50 flex items-center gap-1.5"
                            >
                                <CheckCircle2 className="w-4 h-4" />
                                <span>{isAuditing ? 'Saving Audit...' : 'Save Audit Status'}</span>
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* ── COURIER DROP-OFF & EXPENSE ENCODING MODAL ──────────────── */}
            {editingCourierRecord && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                    <div className="w-full max-w-xl bg-white dark:bg-[#141416] border border-[#E5E1D8] dark:border-[#262626] rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
                        {/* Modal Header */}
                        <div className="p-5 border-b border-[#F0ECE1] dark:border-white/10 flex items-center justify-between bg-[#F8F6F1] dark:bg-white/[0.02]">
                            <div className="flex items-center gap-2.5">
                                <div className="w-9 h-9 rounded-xl bg-[#D4AF5A]/15 border border-[#D4AF5A]/30 flex items-center justify-center text-[#8A6D24] dark:text-[#D4AF5A]">
                                    <Truck className="w-5 h-5" />
                                </div>
                                <div>
                                    <h3 className="font-black text-sm text-neutral-900 dark:text-white">
                                        Encode Courier Drop-off &amp; Logistics Expense
                                    </h3>
                                    <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                                        Order {editingCourierRecord.reference_code} • {editingCourierRecord.customer_name}
                                    </p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => setEditingCourierRecord(null)}
                                className="p-1 rounded-lg text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200 transition"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Modal Body */}
                        <div className="p-6 overflow-y-auto space-y-4">
                            {/* Summary Pill */}
                            <div className="p-3 rounded-2xl bg-[#D4AF5A]/10 border border-[#D4AF5A]/25 flex items-center justify-between text-xs">
                                <div>
                                    <span className="text-[10px] uppercase tracking-wider font-bold text-[#8A6D24] dark:text-[#D4AF5A] block">
                                        NFC Hardware Revenue:
                                    </span>
                                    <span className="font-extrabold text-neutral-900 dark:text-white tabular-nums">
                                        {formatCurrency(editingCourierRecord.hardware_revenue || 0)}
                                    </span>
                                    {Number(editingCourierRecord.customization_fee) > 0 && (
                                        <span className="text-[10px] text-neutral-400 ml-1">
                                            (inc. {formatCurrency(editingCourierRecord.customization_fee || 0)} custom fee)
                                        </span>
                                    )}
                                </div>
                                <div className="text-right">
                                    <span className="text-[10px] uppercase tracking-wider font-bold text-neutral-500 block">
                                        Declared Ship Fee:
                                    </span>
                                    <span className="font-bold text-neutral-700 dark:text-neutral-300 tabular-nums">
                                        {formatCurrency(editingCourierRecord.customer_shipping_fee)}
                                    </span>
                                </div>
                            </div>

                            <form id="courier-dropoff-form" onSubmit={handleSaveCourierDropoff} className="space-y-3.5">
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    {/* Courier Service */}
                                    <div className="sm:col-span-2">
                                        <label className="block text-[11px] font-bold text-neutral-700 dark:text-neutral-300 mb-1">
                                            Courier Service: <span className="text-rose-500">*</span>
                                        </label>
                                        <div className="flex gap-2">
                                            <select
                                                value={['LBC Express', 'J&T Express', '2GO Express', 'Flash Express', 'Grab Express'].includes(editCourierName) ? editCourierName : 'Other'}
                                                onChange={(e) => {
                                                    if (e.target.value !== 'Other') {
                                                        setEditCourierName(e.target.value);
                                                    }
                                                }}
                                                style={{ colorScheme: isDark ? 'dark' : 'light' }}
                                                className="w-1/2 px-3 py-2 rounded-xl bg-[#F8F6F1] dark:bg-[#121214] border border-[#DDD9D0] dark:border-white/10 text-neutral-900 dark:text-neutral-100 font-semibold text-xs focus:outline-none focus:border-[#D4AF5A]"
                                            >
                                                <option value="LBC Express">LBC Express</option>
                                                <option value="J&T Express">J&T Express</option>
                                                <option value="2GO Express">2GO Express</option>
                                                <option value="Flash Express">Flash Express</option>
                                                <option value="Grab Express">Grab Express</option>
                                                <option value="Other">Other / Custom</option>
                                            </select>
                                            <input
                                                type="text"
                                                value={editCourierName}
                                                onChange={(e) => setEditCourierName(e.target.value)}
                                                placeholder="Courier Name"
                                                className="w-1/2 px-3 py-2 rounded-xl bg-[#F8F6F1] dark:bg-white/[0.04] border border-[#DDD9D0] dark:border-white/10 text-neutral-900 dark:text-white font-medium text-xs focus:outline-none focus:border-[#D4AF5A]"
                                            />
                                        </div>
                                    </div>

                                    {/* Tracking / Waybill Number */}
                                    <div className="sm:col-span-2">
                                        <label className="block text-[11px] font-bold text-neutral-700 dark:text-neutral-300 mb-1">
                                            Delivery Tracking / Waybill #: <span className="text-rose-500">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            value={editTrackingNumber}
                                            onChange={(e) => setEditTrackingNumber(e.target.value)}
                                            placeholder="e.g. 1794-8291-ABCD or 98217482"
                                            className="w-full px-3 py-2 rounded-xl bg-[#F8F6F1] dark:bg-white/[0.04] border border-[#DDD9D0] dark:border-white/10 text-neutral-900 dark:text-white font-mono text-xs focus:outline-none focus:border-[#D4AF5A]"
                                        />
                                    </div>

                                    {/* Actual Courier Cost Charged */}
                                    <div>
                                        <label className="block text-[11px] font-bold text-neutral-700 dark:text-neutral-300 mb-1">
                                            Actual Courier Fee Charged (₱): <span className="text-rose-500">*</span>
                                        </label>
                                        <input
                                            type="number"
                                            step="0.01"
                                            min="0"
                                            value={editActualCost}
                                            onChange={(e) => setEditActualCost(e.target.value)}
                                            placeholder="e.g. 155.00"
                                            className="w-full px-3 py-2 rounded-xl bg-[#F8F6F1] dark:bg-white/[0.04] border border-[#DDD9D0] dark:border-white/10 text-neutral-900 dark:text-white font-bold text-xs focus:outline-none focus:border-[#D4AF5A]"
                                        />
                                        {editActualCost && !isNaN(Number(editActualCost)) && editingCourierRecord.hardware_revenue !== undefined && (
                                            <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold block mt-1">
                                                Net Hardware Margin: {formatCurrency(editingCourierRecord.hardware_revenue - Number(editActualCost))}
                                            </span>
                                        )}
                                    </div>

                                    {/* Branch Receipt / O.R. # */}
                                    <div>
                                        <label className="block text-[11px] font-bold text-neutral-700 dark:text-neutral-300 mb-1">
                                            Branch Receipt / O.R. #:
                                        </label>
                                        <input
                                            type="text"
                                            value={editReceiptNo}
                                            onChange={(e) => setEditReceiptNo(e.target.value)}
                                            placeholder="e.g. OR-847291"
                                            className="w-full px-3 py-2 rounded-xl bg-[#F8F6F1] dark:bg-white/[0.04] border border-[#DDD9D0] dark:border-white/10 text-neutral-900 dark:text-white font-mono text-xs focus:outline-none focus:border-[#D4AF5A]"
                                        />
                                    </div>

                                    {/* Receipt Upload */}
                                    <div className="sm:col-span-2">
                                        <label className="block text-[11px] font-bold text-neutral-700 dark:text-neutral-300 mb-1">
                                            Upload Branch Receipt / Waybill Slip (Photo or PDF):
                                        </label>
                                        <div className="flex items-center gap-2">
                                            <input
                                                type="file"
                                                accept="image/*,application/pdf"
                                                onChange={(e) => setEditReceiptFile(e.target.files?.[0] || null)}
                                                className="text-xs text-neutral-600 dark:text-neutral-300 file:mr-2 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-white/[0.08] file:text-[#8A6D24] dark:file:text-[#D4AF5A] hover:file:bg-white/[0.15] cursor-pointer"
                                            />
                                            {editingCourierRecord.courier_receipt_url && (
                                                <a
                                                    href={editingCourierRecord.courier_receipt_url}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="px-2.5 py-1.5 rounded-xl bg-blue-500/15 border border-blue-500/30 text-blue-500 text-xs font-semibold shrink-0 hover:bg-blue-500/25 transition inline-flex items-center gap-1"
                                                >
                                                    <Receipt className="w-3 h-3" /> View Existing Receipt
                                                </a>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </form>
                        </div>

                        {/* Modal Footer */}
                        <div className="p-4 border-t border-[#F0ECE1] dark:border-white/10 flex items-center justify-end gap-3 bg-[#F8F6F1] dark:bg-white/[0.02]">
                            <button
                                type="button"
                                onClick={() => setEditingCourierRecord(null)}
                                className="px-4 py-2 rounded-xl text-neutral-600 dark:text-neutral-300 text-xs font-bold hover:bg-neutral-200 dark:hover:bg-white/10 transition-colors cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                form="courier-dropoff-form"
                                disabled={isSavingCourier}
                                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#D4AF5A] to-[#F4D58D] text-[#0D0D12] text-xs font-black shadow-md hover:from-[#E8CB87] hover:to-[#FBE7B5] transition-all disabled:opacity-50 flex items-center gap-1.5 cursor-pointer active:scale-95"
                            >
                                <Truck className="w-4 h-4" />
                                <span>{isSavingCourier ? 'Saving Drop-off...' : 'Save Courier Drop-off & Expense'}</span>
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Lightbox for Payment Proof */}
            {previewProof && (
                <div
                    onClick={() => setPreviewProof(null)}
                    className="fixed inset-0 z-60 bg-black/80 flex items-center justify-center p-4 cursor-pointer"
                >
                    <div className="max-w-3xl max-h-[90vh] relative">
                        <img
                            src={previewProof}
                            alt="Full payment proof"
                            className="max-h-[85vh] rounded-2xl object-contain shadow-2xl border border-white/20"
                        />
                        <div className="text-center text-white text-xs mt-3">Click anywhere to close</div>
                    </div>
                </div>
            )}
        </DashboardLayout>
    );
}
