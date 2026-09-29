import { Head, Link, usePage } from '@inertiajs/react';
import DashboardLayout from '@/Layouts/DashboardLayout';
import { motion } from 'framer-motion';
import { 
    Circle, AlertTriangle, Users, Building, Wifi, Eye, Save, Target, 
    Handshake, Clipboard, ShoppingBag, Package, User, ArrowUpRight, 
    CheckCircle2, DollarSign, Percent, ExternalLink, ChevronRight, ShieldCheck 
} from 'lucide-react';

interface DashboardProps {
    stats: {
        total_users: number;
        personal_users: number;
        business_users: number;
        new_users_30d: number;
        nfc_active: number;
        nfc_penetration_rate?: number;
        orders_total: number;
        orders_paid: number;
        orders_pending: number;
        orders_processing: number;
        orders_shipped: number;
        orders_completed: number;
        new_orders_30d: number;
        profile_views: number;
        profile_views_30d: number;
        vcard_downloads: number;
        conversion_rate?: number;
        leads: number;
        connections: number;
        portfolios: number;
        products: number;
        pending_reports?: number;
        total_reports?: number;
    };
    financials: {
        card_order_revenue: number;
        card_order_revenue_30d: number;
        total_revenue: number;
        aov?: number;
    };
    recent_orders: any[];
    recent_users: any[];
}

function StatCard({ 
    icon, 
    label, 
    value, 
    sub, 
    color, 
    href 
}: { 
    icon: React.ReactNode; 
    label: string; 
    value: string | number; 
    sub?: string; 
    color?: string; 
    href?: string; 
}) {
    const inner = (
        <motion.div 
            whileHover={{ y: -3, scale: 1.01 }}
            transition={{ type: 'spring', stiffness: 400, damping: 25 }}
            className="t-bg-card border t-border rounded-2xl p-5 shadow-lg relative overflow-hidden h-full flex flex-col justify-between group transition-all duration-300 hover:border-[#D4AF5A]/40"
        >
            <div>
                <div className="flex items-center justify-between mb-3">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center text-lg t-bg-elevated border t-border text-[#D4AF5A]">
                        {icon}
                    </div>
                    {sub && (
                        <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/25">
                            {sub}
                        </span>
                    )}
                    {href && !sub && (
                        <span className="t-text-muted group-hover:text-[#D4AF5A] transition-colors">
                            <ArrowUpRight className="w-4 h-4" />
                        </span>
                    )}
                </div>
                <div className="text-[11px] font-bold t-text-muted uppercase tracking-wider mb-1">
                    {label}
                </div>
                <div className="text-3xl font-black t-text-primary tracking-tight leading-none" style={{ color: color ?? undefined }}>
                    {value}
                </div>
            </div>
            {href && (
                <div className="mt-3 pt-2 border-t t-border flex items-center justify-between text-[11px] font-semibold text-[#D4AF5A] group-hover:text-[#F4D58D]">
                    <span>View details</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                </div>
            )}
        </motion.div>
    );

    return href ? (
        <Link href={href} className="no-underline block h-full">
            {inner}
        </Link>
    ) : inner;
}

function SectionTitle({ children }: { children: React.ReactNode }) {
    return (
        <div className="flex items-center gap-3 mb-5">
            <div className="w-1.5 h-5 rounded-full bg-[#D4AF5A]" />
            <h3 className="text-lg font-extrabold t-text-primary m-0 tracking-tight">{children}</h3>
        </div>
    );
}

const statusColors: Record<string, { bg: string; color: string; label: string }> = {
    pending:    { bg: 'rgba(245,158,11,0.15)',  color: '#fbbf24', label: 'Pending'    },
    processing: { bg: 'rgba(59,130,246,0.15)',  color: '#60a5fa', label: 'Processing' },
    shipped:    { bg: 'rgba(139,92,246,0.15)',  color: '#a78bfa', label: 'Shipped'    },
    completed:  { bg: 'rgba(52,211,153,0.15)',  color: '#34d399', label: 'Completed'  },
    cancelled:  { bg: 'rgba(239,68,68,0.15)',   color: '#f87171', label: 'Cancelled'  },
};

const paymentColors: Record<string, { bg: string; color: string }> = {
    paid:    { bg: 'rgba(52,211,153,0.15)',  color: '#34d399' },
    pending: { bg: 'rgba(245,158,11,0.15)',  color: '#fbbf24' },
    failed:  { bg: 'rgba(239,68,68,0.15)',   color: '#f87171' },
};

export default function AdminDashboard({ stats, financials, recent_orders, recent_users }: DashboardProps) {
    const { platform_settings } = usePage<any>().props;
    const isStoreEnabled = platform_settings?.store_enabled !== false;

    const personalPct = stats.total_users > 0 ? Math.round((stats.personal_users / stats.total_users) * 100) : 0;
    const businessPct = 100 - personalPct;

    const hasPendingActions = stats.orders_pending > 0 || (isStoreEnabled && (stats.pending_reports || 0) > 0);

    const orderFunnel = [
        { label: 'Paid',       statusKey: 'paid',       value: stats.orders_paid,       color: '#34d399' },
        { label: 'Processing', statusKey: 'processing', value: stats.orders_processing, color: '#60a5fa' },
        { label: 'Shipped',    statusKey: 'shipped',    value: stats.orders_shipped,    color: '#a78bfa' },
        { label: 'Completed',  statusKey: 'completed',  value: stats.orders_completed,  color: '#f59e0b' },
    ];
    const maxFunnel = Math.max(...orderFunnel.map(f => f.value), 1);

    return (
        <DashboardLayout title="Platform Overview">
            <Head title="Platform Overview — Admin" />

            <div className="max-w-7xl mx-auto space-y-8">

                {/* ── HEADER & LIVE BADGE ──────────────────────────────────── */}
                <div className="flex items-center justify-between flex-wrap gap-3">
                    <div>
                        <h2 className="text-2xl sm:text-3xl font-black t-text-primary tracking-tight mb-1">
                            Platform Overview
                        </h2>
                        <p className="t-text-muted text-sm m-0">
                            Real-time platform metrics, card order fulfillment, and community health.
                        </p>
                    </div>
                    <div className="text-xs t-text-muted t-bg-subtle border t-border px-3.5 py-1.5 rounded-full flex items-center gap-2 font-semibold">
                        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" /> Live Telemetry
                    </div>
                </div>

                {/* ── OPERATIONS ALERT / COMMAND BAR ───────────────────────── */}
                <motion.div 
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`rounded-2xl p-5 border flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-xl ${
                        hasPendingActions 
                            ? 'bg-amber-500/10 border-amber-500/30' 
                            : 'bg-emerald-500/10 border-emerald-500/25'
                    }`}
                >
                    <div className="flex items-center gap-3.5">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 text-lg ${
                            hasPendingActions ? 'bg-amber-500/20 text-amber-300' : 'bg-emerald-500/20 text-emerald-300'
                        }`}>
                            {hasPendingActions ? <AlertTriangle className="w-5 h-5" /> : <ShieldCheck className="w-5 h-5" />}
                        </div>
                        <div>
                            <div className="font-extrabold t-text-primary text-sm">
                                {hasPendingActions ? 'Action Required in Fulfillment & Support' : 'All Platform Queues are Clear'}
                            </div>
                            <div className="text-xs t-text-secondary mt-0.5 flex items-center gap-3 flex-wrap">
                                {stats.orders_pending > 0 ? (
                                    <span className="text-amber-400 font-bold">● {stats.orders_pending} Card Orders Pending Fulfillment</span>
                                ) : (
                                    <span className="text-emerald-400">✓ No Pending Card Orders</span>
                                )}
                                {isStoreEnabled && (
                                    <>
                                        <span>•</span>
                                        {(stats.pending_reports || 0) > 0 ? (
                                            <span className="text-red-400 font-bold">● {stats.pending_reports} Open Store Issue Reports</span>
                                        ) : (
                                            <span className="text-emerald-400">✓ No Open Store Reports</span>
                                        )}
                                    </>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap w-full md:w-auto">
                        {stats.orders_pending > 0 && (
                            <Link 
                                href="/admin/card-orders?status=pending"
                                className="text-xs font-bold px-4 py-2 rounded-xl bg-[#D4AF5A] hover:bg-[#F4D58D] text-[#0D0D0F] transition-all shadow-md flex items-center gap-1.5 shrink-0"
                            >
                                Process Card Orders →
                            </Link>
                        )}
                        {isStoreEnabled && (stats.pending_reports || 0) > 0 && (
                            <Link 
                                href="/admin/reports?status=pending"
                                className="text-xs font-bold px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white transition-all shadow-md flex items-center gap-1.5 shrink-0"
                            >
                                Review Store Reports →
                            </Link>
                        )}
                        {!hasPendingActions && (
                            <Link 
                                href="/admin/card-orders" 
                                className="text-xs font-bold px-4 py-2 rounded-xl t-bg-surface hover:t-bg-subtle t-text-primary transition-all border t-border flex items-center gap-1.5 shrink-0"
                            >
                                View All Orders
                            </Link>
                        )}
                    </div>
                </motion.div>

                {/* ── COMMERCIAL & FINANCIAL KPIS ──────────────────────────── */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {/* All Time Revenue */}
                    <div className="t-bg-card border t-border rounded-2xl p-6 shadow-sm relative overflow-hidden">
                        <div className="text-[11px] font-bold t-text-muted uppercase tracking-wider mb-2">
                            Total Revenue (All Time)
                        </div>
                        <div className="text-3xl sm:text-4xl font-black text-[#D4AF5A] leading-tight mb-2">
                            ₱{Number(financials.total_revenue).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </div>
                        <div className="text-xs t-text-muted flex items-center gap-1.5">
                            <span className="text-emerald-400 font-bold">
                                ₱{Number(financials.card_order_revenue_30d).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </span>
                            <span>last 30 days</span>
                        </div>
                    </div>

                    {/* Average Order Value */}
                    <div className="t-bg-card border t-border rounded-2xl p-6 shadow-sm">
                        <div className="text-[11px] font-bold t-text-muted uppercase tracking-wider mb-2">
                            Average Order Value (AOV)
                        </div>
                        <div className="text-3xl sm:text-4xl font-black t-text-primary leading-tight mb-2">
                            ₱{Number(financials.aov || (stats.orders_paid > 0 ? financials.card_order_revenue / stats.orders_paid : 0)).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </div>
                        <div className="text-xs t-text-muted">
                            from <span className="t-text-primary font-bold">{stats.orders_paid}</span> paid physical card orders
                        </div>
                    </div>

                    {/* NFC Card Penetration Rate */}
                    <div className="t-bg-card border t-border rounded-2xl p-6 shadow-sm">
                        <div className="text-[11px] font-bold t-text-muted uppercase tracking-wider mb-2">
                            NFC Card Adoption Rate
                        </div>
                        <div className="text-3xl sm:text-4xl font-black text-[#D4AF5A] leading-tight mb-2">
                            {stats.nfc_penetration_rate ?? (stats.total_users > 0 ? Math.round((stats.nfc_active / stats.total_users) * 100) : 0)}%
                        </div>
                        <div className="text-xs t-text-muted">
                            <span className="t-text-primary font-bold">{stats.nfc_active}</span> active cards of {stats.total_users} users
                        </div>
                    </div>

                    {/* Global Tap-to-Save Conversion */}
                    <div className="t-bg-card border t-border rounded-2xl p-6 shadow-sm">
                        <div className="text-[11px] font-bold t-text-muted uppercase tracking-wider mb-2">
                            Global Tap-to-Save Rate
                        </div>
                        <div className="text-3xl sm:text-4xl font-black text-blue-400 leading-tight mb-2">
                            {stats.conversion_rate ?? (stats.profile_views > 0 ? Math.round((stats.vcard_downloads / stats.profile_views) * 100) : 0)}%
                        </div>
                        <div className="text-xs t-text-muted">
                            <span className="t-text-primary font-bold">{stats.vcard_downloads.toLocaleString()}</span> saves from {stats.profile_views.toLocaleString()} views
                        </div>
                    </div>
                </div>

                {/* ── USER STATISTICS ──────────────────────────────────────── */}
                <div>
                    <SectionTitle>User Statistics</SectionTitle>
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                        <StatCard 
                            icon={<Users className="w-5 h-5 text-violet-400" />} 
                            label="Total Registered" 
                            value={stats.total_users} 
                            sub={`+${stats.new_users_30d} this mo`}
                            href="/admin/users" 
                        />
                        <StatCard 
                            icon={<User className="w-5 h-5 text-fuchsia-400" />} 
                            label="Personal Accounts" 
                            value={stats.personal_users} 
                            color="#c084fc" 
                            href="/admin/users" 
                        />
                        <StatCard 
                            icon={<Building className="w-5 h-5 text-blue-400" />} 
                            label="Business Accounts" 
                            value={stats.business_users} 
                            color="#60a5fa" 
                            href="/admin/users" 
                        />
                        <StatCard 
                            icon={<Wifi className="w-5 h-5 text-emerald-400" />} 
                            label="NFC Active Cards" 
                            value={stats.nfc_active} 
                            color="#34d399" 
                            href="/admin/card-orders" 
                        />
                    </div>
                </div>

                {/* ── ACCOUNT TYPE BREAKDOWN ────────────────────────────────── */}
                <div className="t-bg-card border t-border rounded-2xl p-6 shadow-sm">
                    <SectionTitle>Account Type Breakdown</SectionTitle>
                    <div className="space-y-4">
                        <div>
                            <div className="flex justify-between mb-2 text-xs font-semibold">
                                <span className="text-violet-400 flex items-center gap-1.5">
                                    <User className="w-3.5 h-3.5" /> Personal Accounts
                                </span>
                                <span className="t-text-muted">{stats.personal_users} users ({personalPct}%)</span>
                            </div>
                            <div className="h-2 rounded-full t-bg-subtle overflow-hidden">
                                <div className="h-full bg-gradient-to-r from-violet-600 to-fuchsia-500 rounded-full transition-all duration-1000" style={{ width: `${personalPct}%` }} />
                            </div>
                        </div>

                        <div>
                            <div className="flex justify-between mb-2 text-xs font-semibold">
                                <span className="text-blue-400 flex items-center gap-1.5">
                                    <Building className="w-3.5 h-3.5" /> Business Accounts
                                </span>
                                <span className="t-text-muted">{stats.business_users} users ({businessPct}%)</span>
                            </div>
                            <div className="h-2 rounded-full t-bg-subtle overflow-hidden">
                                <div className="h-full bg-gradient-to-r from-blue-600 to-cyan-500 rounded-full transition-all duration-1000" style={{ width: `${businessPct}%` }} />
                            </div>
                        </div>

                        <div>
                            <div className="flex justify-between mb-2 text-xs font-semibold">
                                <span className="text-emerald-400 flex items-center gap-1.5">
                                    <Wifi className="w-3.5 h-3.5" /> NFC Activated Cards
                                </span>
                                <span className="t-text-muted">
                                    {stats.nfc_active} cards ({stats.total_users > 0 ? Math.round((stats.nfc_active / stats.total_users) * 100) : 0}%)
                                </span>
                            </div>
                            <div className="h-2 rounded-full t-bg-subtle overflow-hidden">
                                <div className="h-full bg-gradient-to-r from-[#D4AF5A] to-amber-300 rounded-full transition-all duration-1000" style={{ width: `${stats.total_users > 0 ? (stats.nfc_active / stats.total_users) * 100 : 0}%` }} />
                            </div>
                        </div>
                    </div>
                </div>

                {/* ── ENGAGEMENT METRICS ────────────────────────────────────── */}
                <div>
                    <SectionTitle>Platform Engagement</SectionTitle>
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                        <StatCard 
                            icon={<Eye className="w-5 h-5 text-amber-400" />} 
                            label="Profile Views" 
                            value={stats.profile_views.toLocaleString()} 
                            sub={`+${stats.profile_views_30d} 30d`}
                            color="#fbbf24" 
                        />
                        <StatCard 
                            icon={<Save className="w-5 h-5 text-emerald-400" />} 
                            label="vCard Downloads" 
                            value={stats.vcard_downloads.toLocaleString()} 
                            color="#34d399" 
                        />
                        <StatCard 
                            icon={<Target className="w-5 h-5 text-rose-400" />} 
                            label="Leads Captured" 
                            value={stats.leads.toLocaleString()} 
                            color="#f87171" 
                        />
                        <StatCard 
                            icon={<Handshake className="w-5 h-5 text-blue-400" />} 
                            label="Network Connections" 
                            value={stats.connections.toLocaleString()} 
                            color="#60a5fa" 
                        />
                    </div>
                </div>

                {/* ── PLATFORM CONTENT ──────────────────────────────────────── */}
                <div>
                    <SectionTitle>{isStoreEnabled ? 'Platform Content & Stores' : 'Platform Content'}</SectionTitle>
                    <div className={`grid grid-cols-1 ${isStoreEnabled ? 'sm:grid-cols-3' : 'sm:grid-cols-2'} gap-4`}>
                        <StatCard 
                            icon={<Clipboard className="w-5 h-5 text-violet-400" />} 
                            label="Portfolios Published" 
                            value={stats.portfolios} 
                            color="#a78bfa" 
                            href="/admin/portfolios" 
                        />
                        {isStoreEnabled && (
                            <StatCard 
                                icon={<ShoppingBag className="w-5 h-5 text-amber-400" />} 
                                label="Products & Services" 
                                value={stats.products} 
                                color="#f59e0b" 
                                href="/admin/stores" 
                            />
                        )}
                        <StatCard 
                            icon={<Package className="w-5 h-5 text-emerald-400" />} 
                            label="Total Card Orders" 
                            value={stats.orders_total} 
                            sub={`+${stats.new_orders_30d} 30d`}
                            href="/admin/card-orders" 
                        />
                    </div>
                </div>

                {/* ── ORDER PROCESSING PIPELINE (INTERACTIVE) ───────────────── */}
                <div className="t-bg-card border t-border rounded-2xl p-6 shadow-sm">
                    <div className="flex items-center justify-between mb-5 flex-wrap gap-2">
                        <SectionTitle>Order Processing Pipeline</SectionTitle>
                        <span className="text-xs t-text-muted">Click any stage to view & process orders</span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                        {orderFunnel.map((item, i) => (
                            <Link 
                                key={item.label} 
                                href={`/admin/card-orders?status=${item.statusKey}`}
                                className="no-underline block group"
                            >
                                <div className="t-bg-surface rounded-xl p-4 border t-border hover:border-[#D4AF5A]/40 transition-all">
                                    <div className="text-[11px] font-bold t-text-muted uppercase tracking-wider mb-2 flex items-center justify-between">
                                        <span>{i + 1}. {item.label}</span>
                                        <ArrowUpRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity" style={{ color: item.color }} />
                                    </div>
                                    <div className="h-16 t-bg-subtle rounded-lg relative overflow-hidden flex items-end">
                                        <div 
                                             className="w-full rounded-b-lg transition-all duration-1000"
                                            style={{
                                                height: `${Math.max((item.value / maxFunnel) * 100, item.value > 0 ? 20 : 0)}%`,
                                                background: `${item.color}33`,
                                                borderTop: `3px solid ${item.color}`,
                                            }}
                                        />
                                    </div>
                                    <div className="text-2xl font-black mt-2 leading-none" style={{ color: item.color }}>
                                        {item.value}
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>

                    <div className="mt-5 pt-4 border-t t-border flex items-center justify-between flex-wrap gap-2 text-xs">
                        <Link 
                            href="/admin/card-orders" 
                            className="text-[#D4AF5A] hover:text-[#F4D58D] font-bold flex items-center gap-1 transition-colors"
                        >
                            Open Full Card Orders Manager →
                        </Link>
                        {stats.orders_pending > 0 && (
                            <span className="text-amber-400 font-semibold bg-amber-500/10 px-2.5 py-1 rounded-full border border-amber-500/20">
                                ⚠ {stats.orders_pending} orders awaiting processing
                            </span>
                        )}
                    </div>
                </div>

                {/* ── RECENT CARD ORDERS TABLE ──────────────────────────────── */}
                <div>
                    <div className="flex items-center justify-between mb-4">
                        <SectionTitle>Recent Card Orders</SectionTitle>
                        <Link href="/admin/card-orders" className="text-xs font-bold text-[#D4AF5A] hover:text-[#F4D58D] transition-colors">
                            View all ({stats.orders_total}) →
                        </Link>
                    </div>

                    <div className="t-bg-card rounded-2xl border t-border overflow-hidden shadow-sm">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse min-w-[640px]">
                                <thead>
                                    <tr className="border-b t-border t-bg-subtle text-[11px] font-bold t-text-muted uppercase tracking-wider">
                                        <th className="py-3 px-5">Customer</th>
                                        <th className="py-3 px-5">Account</th>
                                        <th className="py-3 px-5">Payment</th>
                                        <th className="py-3 px-5">Fulfillment</th>
                                        <th className="py-3 px-5">Amount</th>
                                        <th className="py-3 px-5">Date</th>
                                        <th className="py-3 px-5 text-right">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y t-border text-sm">
                                    {recent_orders.length === 0 ? (
                                        <tr>
                                            <td colSpan={7} className="py-8 text-center t-text-muted text-sm">
                                                No card orders recorded yet.
                                            </td>
                                        </tr>
                                    ) : (
                                        recent_orders.map((order) => {
                                            const sc = statusColors[order.status] ?? statusColors.pending;
                                            const pc = paymentColors[order.payment_status] ?? paymentColors.pending;
                                            return (
                                                <tr key={order.id} className="hover:t-bg-surface transition-colors">
                                                    <td className="py-3.5 px-5">
                                                        <div className="font-bold t-text-primary text-sm">{order.user_name}</div>
                                                        <div className="text-xs t-text-muted">{order.user_email}</div>
                                                    </td>
                                                    <td className="py-3.5 px-5">
                                                        <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${
                                                            order.account_type === 'business' 
                                                                ? 'bg-blue-500/15 text-blue-400 border-blue-500/30' 
                                                                : 'bg-violet-500/15 text-violet-400 border-violet-500/30'
                                                        }`}>
                                                            {order.account_type}
                                                        </span>
                                                    </td>
                                                    <td className="py-3.5 px-5">
                                                        <span 
                                                            className="text-[11px] font-bold px-2.5 py-0.5 rounded-full capitalize"
                                                            style={{ background: pc.bg, color: pc.color }}
                                                        >
                                                            {order.payment_status}
                                                        </span>
                                                    </td>
                                                    <td className="py-3.5 px-5">
                                                        <span 
                                                            className="text-[11px] font-bold px-2.5 py-0.5 rounded-full capitalize"
                                                            style={{ background: sc.bg, color: sc.color }}
                                                        >
                                                            {sc.label}
                                                        </span>
                                                    </td>
                                                    <td className="py-3.5 px-5 font-bold text-emerald-400">
                                                        ₱{Number(order.amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                                    </td>
                                                    <td className="py-3.5 px-5 text-xs t-text-muted whitespace-nowrap">
                                                        {order.created_at}
                                                    </td>
                                                    <td className="py-3.5 px-5 text-right">
                                                        <Link 
                                                            href="/admin/card-orders" 
                                                            className="text-xs font-bold px-3 py-1.5 rounded-lg t-bg-subtle hover:t-bg-surface text-[#D4AF5A] hover:text-[#F4D58D] border t-border transition-colors inline-flex items-center gap-1"
                                                        >
                                                            Manage →
                                                        </Link>
                                                    </td>
                                                </tr>
                                            );
                                        })
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                {/* ── RECENTLY REGISTERED USERS ─────────────────────────────── */}
                <div>
                    <div className="flex items-center justify-between mb-4">
                        <SectionTitle>Recently Registered Users</SectionTitle>
                        <Link href="/admin/users" className="text-xs font-bold text-[#D4AF5A] hover:text-[#F4D58D] transition-colors">
                            View CRM ({stats.total_users}) →
                        </Link>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {recent_users.length === 0 ? (
                            <div className="col-span-full py-8 text-center t-text-muted text-sm">
                                No registered users yet.
                            </div>
                        ) : (
                            recent_users.map((user) => (
                                <div 
                                    key={user.id} 
                                    className="t-bg-card rounded-2xl p-4 border t-border hover:t-bg-surface transition-all flex items-center justify-between gap-3 group shadow-sm"
                                >
                                    <div className="flex items-center gap-3 min-w-0">
                                        <div className="w-10 h-10 rounded-xl bg-[#D4AF5A]/10 border border-[#D4AF5A]/30 flex items-center justify-center font-bold text-sm text-[#D4AF5A] shrink-0">
                                            {user.name.slice(0, 2).toUpperCase()}
                                        </div>
                                        <div className="min-w-0">
                                            <div className="font-bold text-sm t-text-primary truncate">{user.name}</div>
                                            <div className="text-xs t-text-muted truncate">@{user.username}</div>
                                        </div>
                                    </div>

                                    <div className="flex flex-col items-end gap-1.5 shrink-0">
                                        <div className="flex items-center gap-1">
                                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full capitalize ${
                                                user.account_type === 'business' 
                                                    ? 'bg-blue-500/15 text-blue-400 border border-blue-500/30' 
                                                    : 'bg-violet-500/15 text-violet-400 border border-violet-500/30'
                                            }`}>
                                                {user.account_type}
                                            </span>
                                            {user.nfc_active && (
                                                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-[#D4AF5A]/15 text-[#D4AF5A] border border-[#D4AF5A]/30">
                                                    NFC
                                                </span>
                                            )}
                                        </div>
                                        <a 
                                            href={`/p/${user.username}`} 
                                            target="_blank" 
                                            rel="noopener noreferrer"
                                            className="text-[11px] t-text-muted group-hover:text-[#D4AF5A] flex items-center gap-1 transition-colors"
                                        >
                                            <span>Profile</span>
                                            <ExternalLink className="w-2.5 h-2.5" />
                                        </a>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>

            </div>
        </DashboardLayout>
    );
}
