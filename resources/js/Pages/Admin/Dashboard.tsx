import { Head, Link, usePage } from '@inertiajs/react';
import DashboardLayout from '@/Layouts/DashboardLayout';
import { 
    Users, Building, Wifi, Eye, Save, Target, 
    Handshake, ShoppingBag, Package, User, ArrowUpRight, 
    AlertTriangle, ShieldCheck, ChevronRight, Sparkles,
    TrendingUp, ExternalLink, ArrowRight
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

const statusBadges: Record<string, { bg: string; border: string; text: string; label: string }> = {
    pending:    { bg: 'bg-[#D4AF5A]/10',  border: 'border-[#D4AF5A]/30',  text: 'text-[#D4AF5A]',  label: 'Pending'    },
    processing: { bg: 'bg-white/5',       border: 'border-[#D4AF5A]/40',  text: 'text-[#F4D58D]',  label: 'Processing' },
    shipped:    { bg: 'bg-[#D4AF5A]/20',  border: 'border-[#D4AF5A]/60',  text: 'text-[#FFE8A3]',  label: 'Shipped'    },
    completed:  { bg: 'bg-emerald-500/10',border: 'border-emerald-500/30',text: 'text-emerald-400',label: 'Completed'  },
    cancelled:  { bg: 'bg-rose-500/10',   border: 'border-rose-500/30',   text: 'text-rose-400',   label: 'Cancelled'  },
};

const paymentBadges: Record<string, { bg: string; border: string; text: string }> = {
    paid:    { bg: 'bg-[#D4AF5A]/15', border: 'border-[#D4AF5A]/40', text: 'text-[#D4AF5A]' },
    pending: { bg: 'bg-amber-500/10', border: 'border-amber-500/30', text: 'text-amber-400' },
    failed:  { bg: 'bg-rose-500/10',  border: 'border-rose-500/30',  text: 'text-rose-400' },
};

export default function AdminDashboard({ stats, financials, recent_orders, recent_users }: DashboardProps) {
    const { platform_settings } = usePage<any>().props;
    const isStoreEnabled = platform_settings?.store_enabled !== false;

    const personalPct = stats.total_users > 0 ? Math.round((stats.personal_users / stats.total_users) * 100) : 0;
    const businessPct = Math.max(0, 100 - personalPct);

    const nfcAdoptionRate = stats.nfc_penetration_rate ?? 
        (stats.total_users > 0 ? Math.round((stats.nfc_active / stats.total_users) * 100) : 0);

    const conversionRate = stats.conversion_rate ?? 
        (stats.profile_views > 0 ? Math.round((stats.vcard_downloads / stats.profile_views) * 100) : 0);

    const hasPendingActions = stats.orders_pending > 0 || (isStoreEnabled && (stats.pending_reports || 0) > 0);

    const pipelineSteps = [
        { label: 'Paid Orders',       statusKey: 'paid',       count: stats.orders_paid,       sub: 'Confirmed revenue' },
        { label: 'Hardware Prep',     statusKey: 'processing', count: stats.orders_processing, sub: 'In production'    },
        { label: 'In Transit',        statusKey: 'shipped',    count: stats.orders_shipped,    sub: 'Dispatched cards'  },
        { label: 'Completed',         statusKey: 'completed',  count: stats.orders_completed,  sub: 'Customer delivered'},
    ];

    return (
        <DashboardLayout title="Platform Overview">
            <Head title="Platform Overview — ArhiLikha Admin" />

            <div className="max-w-7xl mx-auto space-y-7 pb-16">

                {/* ── 1. ULTRA-DEEP BLACK & RADIANT GOLD HERO SUITE ── */}
                <div className="relative overflow-hidden rounded-3xl bg-white dark:bg-[#030304] border border-zinc-200 dark:border-[#D4AF5A]/35 p-6 sm:p-8 shadow-sm dark:shadow-[0_0_50px_-10px_rgba(212,175,90,0.12)]">
                    {/* Glowing Gold Ambient Lighting */}
                    <div className="absolute top-0 right-1/4 w-96 h-96 bg-[#D4AF5A]/12 rounded-full blur-[100px] pointer-events-none" />
                    <div className="absolute -bottom-10 -left-10 w-80 h-80 bg-[#D4AF5A]/8 rounded-full blur-[90px] pointer-events-none" />
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#D4AF5A]/[0.02] to-transparent pointer-events-none" />

                    <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                        <div>
                            <div className="flex flex-wrap items-center gap-2.5 mb-3">
                                <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#D4AF5A]/15 border border-[#D4AF5A]/40 text-[#8A6D24] dark:text-[#D4AF5A] text-xs font-black tracking-wider uppercase shadow-[0_0_15px_rgba(212,175,90,0.15)]">
                                    <Sparkles className="w-3.5 h-3.5 text-[#D4AF5A]" />
                                    <span>Executive Command Suite</span>
                                </span>
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-zinc-100 dark:bg-black/80 border border-zinc-200 dark:border-white/10 text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                                    <span className="w-2 h-2 rounded-full bg-emerald-500 dark:bg-emerald-400 animate-pulse shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
                                    <span>Live Telemetry</span>
                                </span>
                            </div>

                            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-zinc-900 dark:text-white tracking-tight">
                                Platform Overview
                            </h1>
                            <p className="text-zinc-500 dark:text-[#A1A1AA] text-sm mt-1.5 max-w-2xl leading-relaxed">
                                Real-time commercial revenue, smart NFC hardware lifecycle, and platform governance.
                            </p>
                        </div>

                        {/* Status Alert & Actions */}
                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
                            {hasPendingActions ? (
                                <Link
                                    href="/admin/card-orders?status=pending"
                                    className="px-5 py-3 rounded-2xl bg-amber-50 dark:bg-black/90 border border-amber-500/50 hover:border-amber-400 text-amber-800 dark:text-amber-300 font-bold text-xs tracking-wide shadow-sm dark:shadow-[0_0_25px_-5px_rgba(245,158,11,0.25)] transition-all flex items-center justify-between gap-3 group"
                                >
                                    <div className="flex items-center gap-2.5">
                                        <div className="w-8 h-8 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-600 dark:text-amber-400">
                                            <AlertTriangle className="w-4 h-4" />
                                        </div>
                                        <div className="text-left">
                                            <div className="text-[11px] font-black text-amber-900 dark:text-amber-200">Attention Required</div>
                                            <div className="text-[10px] text-amber-700 dark:text-amber-300/80">{stats.orders_pending} orders awaiting fulfillment</div>
                                        </div>
                                    </div>
                                    <ArrowRight className="w-4 h-4 text-amber-600 dark:text-amber-300 group-hover:translate-x-1 transition-transform" />
                                </Link>
                            ) : (
                                <div className="px-4 py-2.5 rounded-2xl bg-zinc-100 dark:bg-black/90 border border-zinc-200 dark:border-[#D4AF5A]/30 text-zinc-800 dark:text-[#D4AF5A] text-xs font-bold flex items-center gap-2.5 shadow-sm dark:shadow-md">
                                    <ShieldCheck className="w-4 h-4 text-[#D4AF5A] shrink-0" />
                                    <span>All Platform Queues Operational</span>
                                </div>
                            )}

                            <Link
                                href="/admin/card-orders"
                                className="px-6 py-3.5 rounded-2xl bg-[#D4AF5A] hover:bg-[#F4D58D] text-black font-black text-xs tracking-wide shadow-[0_0_25px_rgba(212,175,90,0.35)] transition-all transform hover:-translate-y-0.5 active:translate-y-0 flex items-center justify-center gap-2 cursor-pointer"
                            >
                                <Package className="w-4 h-4" />
                                <span>Card Orders</span>
                            </Link>
                        </div>
                    </div>
                </div>

                {/* ── 2. COMMERCIAL & ADOPTION MASTERPIECE (GOLD TIER ON JET BLACK) ── */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {/* 1. All-Time Revenue */}
                    <div className="relative overflow-hidden rounded-3xl bg-white dark:bg-[#040406] border border-zinc-200 dark:border-[#D4AF5A]/45 p-6 shadow-sm dark:shadow-[0_0_35px_-8px_rgba(212,175,90,0.18)] group hover:border-[#D4AF5A] transition-all">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-[#D4AF5A]/10 rounded-full blur-2xl pointer-events-none" />
                        
                        <div className="flex items-center justify-between mb-4">
                            <span className="text-xs font-bold uppercase tracking-wider text-[#8A6D24] dark:text-[#D4AF5A]">
                                Gross Revenue
                            </span>
                            <div className="w-9 h-9 rounded-xl bg-zinc-100 dark:bg-black border border-zinc-200 dark:border-[#D4AF5A]/50 text-[#8A6D24] dark:text-[#D4AF5A] flex items-center justify-center font-black text-sm shadow-sm dark:shadow-[0_0_12px_rgba(212,175,90,0.2)]">
                                ₱
                            </div>
                        </div>

                        <div className="text-3xl sm:text-4xl font-black text-[#8A6D24] dark:text-[#D4AF5A] tracking-tight leading-none mb-3">
                            ₱{Number(financials.total_revenue).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </div>

                        <div className="pt-3 border-t border-zinc-100 dark:border-white/[0.08] flex items-center justify-between text-xs">
                            <span className="text-zinc-500 dark:text-zinc-400">Past 30 days:</span>
                            <span className="font-bold text-[#8A6D24] dark:text-[#F4D58D]">
                                +₱{Number(financials.card_order_revenue_30d).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </span>
                        </div>
                    </div>

                    {/* 2. Average Order Value */}
                    <div className="relative overflow-hidden rounded-3xl bg-white dark:bg-[#040406] border border-zinc-200 dark:border-[#D4AF5A]/25 hover:border-[#D4AF5A]/60 p-6 shadow-sm transition-all group">
                        <div className="flex items-center justify-between mb-4">
                            <span className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 group-hover:text-[#D4AF5A] transition-colors">
                                Average Order Value
                            </span>
                            <div className="w-9 h-9 rounded-xl bg-zinc-100 dark:bg-black border border-zinc-200 dark:border-white/10 group-hover:border-[#D4AF5A]/40 text-[#8A6D24] dark:text-[#D4AF5A] flex items-center justify-center transition-colors">
                                <ShoppingBag className="w-4 h-4" />
                            </div>
                        </div>

                        <div className="text-3xl sm:text-4xl font-black text-zinc-900 dark:text-white tracking-tight leading-none mb-3">
                            ₱{Number(financials.aov || (stats.orders_paid > 0 ? financials.card_order_revenue / stats.orders_paid : 0)).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </div>

                        <div className="pt-3 border-t border-zinc-100 dark:border-white/[0.08] flex items-center justify-between text-xs">
                            <span className="text-zinc-500 dark:text-zinc-400">Paid Volume:</span>
                            <span className="font-bold text-[#8A6D24] dark:text-[#D4AF5A]">{stats.orders_paid} orders</span>
                        </div>
                    </div>

                    {/* 3. NFC Hardware Adoption Rate */}
                    <div className="relative overflow-hidden rounded-3xl bg-white dark:bg-[#040406] border border-zinc-200 dark:border-[#D4AF5A]/35 hover:border-[#D4AF5A]/70 p-6 shadow-sm transition-all group">
                        <div className="flex items-center justify-between mb-4">
                            <span className="text-xs font-bold uppercase tracking-wider text-[#8A6D24] dark:text-[#D4AF5A]">
                                Hardware Adoption
                            </span>
                            <div className="w-9 h-9 rounded-xl bg-zinc-100 dark:bg-black border border-zinc-200 dark:border-[#D4AF5A]/40 text-[#8A6D24] dark:text-[#D4AF5A] flex items-center justify-center shadow-sm dark:shadow-[0_0_12px_rgba(212,175,90,0.15)]">
                                <Wifi className="w-4 h-4" />
                            </div>
                        </div>

                        <div className="flex items-baseline gap-2 mb-3">
                            <span className="text-3xl sm:text-4xl font-black text-[#8A6D24] dark:text-[#D4AF5A] tracking-tight leading-none">
                                {nfcAdoptionRate}%
                            </span>
                            <span className="text-xs text-zinc-500 dark:text-zinc-400 font-semibold">penetration</span>
                        </div>

                        <div className="pt-3 border-t border-zinc-100 dark:border-white/[0.08] flex items-center justify-between text-xs">
                            <span className="text-zinc-500 dark:text-zinc-400">Paired hardware:</span>
                            <span className="font-bold text-zinc-900 dark:text-white">{stats.nfc_active} of {stats.total_users} users</span>
                        </div>
                    </div>

                    {/* 4. Tap-To-Save Conversion Rate */}
                    <div className="relative overflow-hidden rounded-3xl bg-white dark:bg-[#040406] border border-zinc-200 dark:border-[#D4AF5A]/25 hover:border-[#D4AF5A]/60 p-6 shadow-sm transition-all group">
                        <div className="flex items-center justify-between mb-4">
                            <span className="text-xs font-bold uppercase tracking-wider text-[#8A6D24] dark:text-[#F4D58D]">
                                Tap-To-Save Rate
                            </span>
                            <div className="w-9 h-9 rounded-xl bg-zinc-100 dark:bg-black border border-zinc-200 dark:border-[#D4AF5A]/30 text-[#8A6D24] dark:text-[#F4D58D] flex items-center justify-center">
                                <Target className="w-4 h-4" />
                            </div>
                        </div>

                        <div className="flex items-baseline gap-2 mb-3">
                            <span className="text-3xl sm:text-4xl font-black text-[#8A6D24] dark:text-[#F4D58D] tracking-tight leading-none">
                                {conversionRate}%
                            </span>
                            <span className="text-xs text-zinc-500 dark:text-zinc-400 font-semibold">lead conversion</span>
                        </div>

                        <div className="pt-3 border-t border-zinc-100 dark:border-white/[0.08] flex items-center justify-between text-xs">
                            <span className="text-zinc-500 dark:text-zinc-400">vCards downloaded:</span>
                            <span className="font-bold text-zinc-900 dark:text-white">{stats.vcard_downloads.toLocaleString()}</span>
                        </div>
                    </div>
                </div>

                {/* ── 3. CONSOLIDATED TELEMETRY PANELS (PITCH BLACK & GOLD GLASS) ── */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                    {/* PANEL A: USER COMMUNITY & ACCOUNT TIER GOVERNANCE */}
                    <div className="rounded-3xl bg-white dark:bg-[#040406] border border-zinc-200 dark:border-[#D4AF5A]/25 p-6 sm:p-7 shadow-sm dark:shadow-xl flex flex-col justify-between">
                        <div>
                            <div className="flex items-center justify-between mb-6">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-xl bg-zinc-100 dark:bg-black border border-zinc-200 dark:border-[#D4AF5A]/40 flex items-center justify-center text-[#8A6D24] dark:text-[#D4AF5A] shadow-sm dark:shadow-[0_0_15px_rgba(212,175,90,0.12)]">
                                        <Users className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <h3 className="text-base font-black text-zinc-900 dark:text-white tracking-tight">Community & Account Tiers</h3>
                                        <p className="text-xs text-zinc-500 dark:text-zinc-400">Registered platform directory and tier segmentation</p>
                                    </div>
                                </div>

                                <Link
                                    href="/admin/users"
                                    className="text-xs font-bold text-[#8A6D24] dark:text-[#D4AF5A] hover:underline flex items-center gap-1 transition-colors"
                                >
                                    <span>CRM Directory</span>
                                    <ChevronRight className="w-3.5 h-3.5" />
                                </Link>
                            </div>

                            {/* Large Metric Row */}
                            <div className="grid grid-cols-3 gap-3 mb-6 p-4 rounded-2xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-white/10">
                                <div>
                                    <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">Total Users</div>
                                    <div className="text-2xl font-black text-zinc-900 dark:text-white mt-1">{stats.total_users}</div>
                                    <div className="text-[10px] text-[#8A6D24] dark:text-[#D4AF5A] font-semibold mt-0.5">+{stats.new_users_30d} this month</div>
                                </div>
                                <div className="border-l border-zinc-200 dark:border-white/10 pl-3">
                                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#8A6D24] dark:text-[#D4AF5A]">Personal</div>
                                    <div className="text-2xl font-black text-[#8A6D24] dark:text-[#D4AF5A] mt-1">{stats.personal_users}</div>
                                    <div className="text-[10px] text-zinc-500 dark:text-zinc-400 font-semibold mt-0.5">{personalPct}% of total</div>
                                </div>
                                <div className="border-l border-zinc-200 dark:border-white/10 pl-3">
                                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#A07722] dark:text-[#F4D58D]">Business</div>
                                    <div className="text-2xl font-black text-[#A07722] dark:text-[#F4D58D] mt-1">{stats.business_users}</div>
                                    <div className="text-[10px] text-zinc-500 dark:text-zinc-400 font-semibold mt-0.5">{businessPct}% of total</div>
                                </div>
                            </div>

                            {/* Dual-Tier Segmented Liquid Gold Bar */}
                            <div className="space-y-2 mb-2">
                                <div className="flex justify-between text-xs font-bold">
                                    <span className="text-[#8A6D24] dark:text-[#D4AF5A] flex items-center gap-1.5">
                                        <User className="w-3.5 h-3.5" /> Personal Tier ({personalPct}%)
                                    </span>
                                    <span className="text-[#A07722] dark:text-[#F4D58D] flex items-center gap-1.5">
                                        <Building className="w-3.5 h-3.5" /> Business Tier ({businessPct}%)
                                    </span>
                                </div>
                                <div className="h-3 rounded-full bg-zinc-200 dark:bg-black overflow-hidden flex p-0.5 border border-zinc-300 dark:border-[#D4AF5A]/30">
                                    <div 
                                        className="h-full bg-gradient-to-r from-[#8C6B28] to-[#D4AF5A] rounded-l-full transition-all duration-1000 shadow-[0_0_10px_rgba(212,175,90,0.5)]" 
                                        style={{ width: `${personalPct}%` }} 
                                    />
                                    <div 
                                        className="h-full bg-gradient-to-r from-[#D4AF5A] to-[#F4D58D] rounded-r-full transition-all duration-1000 shadow-[0_0_10px_rgba(244,213,141,0.5)]" 
                                        style={{ width: `${businessPct}%` }} 
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="pt-4 border-t border-zinc-100 dark:border-white/[0.08] flex items-center justify-between text-xs">
                            <span className="text-zinc-500 dark:text-zinc-400">Hardware Deployment:</span>
                            <span className="font-bold text-[#8A6D24] dark:text-[#D4AF5A]">{stats.nfc_active} smart cards actively paired</span>
                        </div>
                    </div>

                    {/* PANEL B: GLOBAL NETWORK & ENGAGEMENT RADAR */}
                    <div className="rounded-3xl bg-white dark:bg-[#040406] border border-zinc-200 dark:border-[#D4AF5A]/25 p-6 sm:p-7 shadow-sm dark:shadow-xl flex flex-col justify-between">
                        <div>
                            <div className="flex items-center justify-between mb-6">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-xl bg-zinc-100 dark:bg-black border border-zinc-200 dark:border-[#D4AF5A]/40 flex items-center justify-center text-[#8A6D24] dark:text-[#D4AF5A] shadow-sm dark:shadow-[0_0_15px_rgba(212,175,90,0.12)]">
                                        <TrendingUp className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <h3 className="text-base font-black text-zinc-900 dark:text-white tracking-tight">Global Network Radar</h3>
                                        <p className="text-xs text-zinc-500 dark:text-zinc-400">Profile impressions, digital handshakes, and client leads</p>
                                    </div>
                                </div>

                                <div className="text-[11px] font-bold text-[#8A6D24] dark:text-[#D4AF5A] bg-[#D4AF5A]/10 px-3 py-1 rounded-full border border-[#D4AF5A]/30 shadow-sm">
                                    Active Signals
                                </div>
                            </div>

                            {/* 4 Metric Grid */}
                            <div className="grid grid-cols-2 gap-3 mb-6">
                                <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-white/10 hover:border-[#D4AF5A]/40 transition-colors">
                                    <div className="flex items-center justify-between mb-2">
                                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#8A6D24] dark:text-[#D4AF5A]">Impressions</span>
                                        <Eye className="w-4 h-4 text-[#D4AF5A]" />
                                    </div>
                                    <div className="text-2xl font-black text-zinc-900 dark:text-white">{stats.profile_views.toLocaleString()}</div>
                                    <div className="text-[10px] text-[#8A6D24] dark:text-[#F4D58D] font-semibold mt-1">+{stats.profile_views_30d} past 30d</div>
                                </div>

                                <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-white/10 hover:border-[#D4AF5A]/40 transition-colors">
                                    <div className="flex items-center justify-between mb-2">
                                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#8A6D24] dark:text-[#F4D58D]">Contact Saves</span>
                                        <Save className="w-4 h-4 text-[#8A6D24] dark:text-[#F4D58D]" />
                                    </div>
                                    <div className="text-2xl font-black text-[#8A6D24] dark:text-[#F4D58D]">{stats.vcard_downloads.toLocaleString()}</div>
                                    <div className="text-[10px] text-zinc-500 dark:text-zinc-400 font-semibold mt-1">vCard downloads</div>
                                </div>

                                <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-white/10 hover:border-[#D4AF5A]/40 transition-colors">
                                    <div className="flex items-center justify-between mb-2">
                                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#8A6D24] dark:text-[#D4AF5A]">Leads Captured</span>
                                        <Target className="w-4 h-4 text-[#D4AF5A]" />
                                    </div>
                                    <div className="text-2xl font-black text-zinc-900 dark:text-white">{stats.leads.toLocaleString()}</div>
                                    <div className="text-[10px] text-zinc-500 dark:text-zinc-400 font-semibold mt-1">Inbound inquiries</div>
                                </div>

                                <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-white/10 hover:border-[#D4AF5A]/40 transition-colors">
                                    <div className="flex items-center justify-between mb-2">
                                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#8A6D24] dark:text-[#F4D58D]">Connections</span>
                                        <Handshake className="w-4 h-4 text-[#8A6D24] dark:text-[#F4D58D]" />
                                    </div>
                                    <div className="text-2xl font-black text-[#8A6D24] dark:text-[#F4D58D]">{stats.connections.toLocaleString()}</div>
                                    <div className="text-[10px] text-zinc-500 dark:text-zinc-400 font-semibold mt-1">Networking taps</div>
                                </div>
                            </div>
                        </div>

                        <div className="pt-4 border-t border-zinc-100 dark:border-white/[0.08] flex items-center justify-between text-xs">
                            <span className="text-zinc-500 dark:text-zinc-400">Published Digital Portfolios:</span>
                            <span className="font-bold text-[#8A6D24] dark:text-[#D4AF5A]">{stats.portfolios} live creator showcases</span>
                        </div>
                    </div>
                </div>

                {/* ── 4. ORDER PIPELINE STEPPER (JET BLACK & METALLIC GOLD) ── */}
                <div className="rounded-3xl bg-white dark:bg-[#040406] border border-zinc-200 dark:border-[#D4AF5A]/30 p-6 sm:p-7 shadow-sm dark:shadow-xl">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
                        <div>
                            <h3 className="text-base font-black text-zinc-900 dark:text-white tracking-tight flex items-center gap-2">
                                <span>Fulfillment & Order Pipeline</span>
                                <span className="text-xs px-3 py-0.5 rounded-full bg-[#D4AF5A]/20 text-[#8A6D24] dark:text-[#D4AF5A] border border-[#D4AF5A]/40 font-black shadow-[0_0_12px_rgba(212,175,90,0.2)]">
                                    {stats.orders_total} Total
                                </span>
                            </h3>
                            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">Physical card manufacturing and dispatch workflow stages</p>
                        </div>

                        <Link
                            href="/admin/card-orders"
                            className="text-xs font-black text-[#8A6D24] dark:text-[#D4AF5A] hover:text-[#B89230] dark:hover:text-[#F4D58D] flex items-center gap-1 transition-colors self-start sm:self-auto"
                        >
                            <span>Open Card Orders Module</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {pipelineSteps.map((step, idx) => (
                            <Link
                                key={step.label}
                                href={`/admin/card-orders?status=${step.statusKey}`}
                                className="group p-5 rounded-2xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-[#D4AF5A]/25 hover:border-[#D4AF5A] transition-all shadow-sm dark:shadow-md hover:scale-[1.01] block hover:shadow-[0_0_20px_rgba(212,175,90,0.2)]"
                            >
                                <div className="flex items-center justify-between text-xs font-bold text-zinc-400 dark:text-zinc-500 group-hover:text-[#D4AF5A] transition-colors mb-2">
                                    <span>PHASE 0{idx + 1}</span>
                                    <ArrowUpRight className="w-3.5 h-3.5 text-[#D4AF5A] opacity-0 group-hover:opacity-100 transition-opacity" />
                                </div>
                                <div className="text-2xl sm:text-3xl font-black text-[#8A6D24] dark:text-[#D4AF5A] mb-1 group-hover:text-[#B89230] dark:group-hover:text-[#F4D58D] transition-colors">
                                    {step.count}
                                </div>
                                <div className="font-bold text-xs text-zinc-900 dark:text-white">{step.label}</div>
                                <div className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">{step.sub}</div>
                            </Link>
                        ))}
                    </div>
                </div>

                {/* ── 5. RECENT ACTIVITY LEDGER (TRUE BLACK & GOLD TABLES) ── */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                    {/* A. RECENT CARD ORDERS (2 COLS) */}
                    <div className="lg:col-span-2 rounded-3xl bg-white dark:bg-[#040406] border border-zinc-200 dark:border-[#D4AF5A]/25 p-6 shadow-sm dark:shadow-xl flex flex-col justify-between">
                        <div>
                            <div className="flex items-center justify-between mb-5">
                                <div>
                                    <h3 className="text-base font-black text-zinc-900 dark:text-white tracking-tight">Recent Physical Card Orders</h3>
                                    <p className="text-xs text-zinc-500 dark:text-zinc-400">Latest hardware orders awaiting processing or in transit</p>
                                </div>
                                <Link
                                    href="/admin/card-orders"
                                    className="text-xs font-bold text-[#8A6D24] dark:text-[#D4AF5A] hover:underline flex items-center gap-1"
                                >
                                    <span>View All ({stats.orders_total})</span>
                                    <ChevronRight className="w-3.5 h-3.5" />
                                </Link>
                            </div>

                            <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse text-xs">
                                    <thead>
                                        <tr className="border-b border-zinc-200 dark:border-white/10 text-zinc-500 dark:text-zinc-400 font-bold uppercase tracking-wider text-[10px]">
                                            <th className="py-3 px-3">Customer</th>
                                            <th className="py-3 px-3">Tier</th>
                                            <th className="py-3 px-3">Payment</th>
                                            <th className="py-3 px-3">Fulfillment</th>
                                            <th className="py-3 px-3 text-right">Amount</th>
                                            <th className="py-3 px-3 text-right">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-zinc-100 dark:divide-white/[0.06]">
                                        {recent_orders.length === 0 ? (
                                            <tr>
                                                <td colSpan={6} className="py-8 text-center text-zinc-400 dark:text-zinc-500">
                                                    No recent card orders recorded yet.
                                                </td>
                                            </tr>
                                        ) : (
                                            recent_orders.map((order) => {
                                                const sc = statusBadges[order.status] ?? statusBadges.pending;
                                                const pc = paymentBadges[order.payment_status] ?? paymentBadges.pending;
                                                return (
                                                    <tr key={order.id} className="hover:bg-zinc-50 dark:hover:bg-black/60 transition-colors">
                                                        <td className="py-3 px-3">
                                                            <div className="font-bold text-zinc-900 dark:text-white">{order.user_name}</div>
                                                            <div className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate max-w-[140px]">{order.user_email}</div>
                                                        </td>
                                                        <td className="py-3 px-3">
                                                            <span className="inline-flex px-2 py-0.5 rounded-md text-[10px] font-bold capitalize border bg-zinc-100 dark:bg-black border-zinc-200 dark:border-[#D4AF5A]/30 text-[#8A6D24] dark:text-[#D4AF5A]">
                                                                {order.account_type}
                                                            </span>
                                                        </td>
                                                        <td className="py-3 px-3">
                                                            <span className={`inline-flex px-2 py-0.5 rounded-md text-[10px] font-bold capitalize border ${pc.bg} ${pc.border} ${pc.text}`}>
                                                                {order.payment_status}
                                                            </span>
                                                        </td>
                                                        <td className="py-3 px-3">
                                                            <span className={`inline-flex px-2 py-0.5 rounded-md text-[10px] font-bold capitalize border ${sc.bg} ${sc.border} ${sc.text}`}>
                                                                {sc.label}
                                                            </span>
                                                        </td>
                                                        <td className="py-3 px-3 text-right font-black text-[#8A6D24] dark:text-[#D4AF5A]">
                                                            ₱{Number(order.amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                                        </td>
                                                        <td className="py-3 px-3 text-right">
                                                            <Link
                                                                href={`/admin/card-orders?search=${encodeURIComponent(order.user_name)}`}
                                                                className="px-3 py-1 rounded-lg bg-zinc-100 dark:bg-black hover:bg-zinc-200 dark:hover:bg-[#D4AF5A]/20 text-[#8A6D24] dark:text-[#D4AF5A] border border-zinc-200 dark:border-[#D4AF5A]/40 text-[11px] font-bold transition shadow-sm"
                                                            >
                                                                Manage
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

                        <div className="pt-3 mt-4 border-t border-zinc-100 dark:border-white/[0.08] flex items-center justify-between text-[11px] text-zinc-500 dark:text-zinc-400">
                            <span>Fulfillment SLA: 24h from paid confirmation</span>
                            <Link href="/admin/card-orders" className="text-[#8A6D24] dark:text-[#D4AF5A] hover:underline font-bold">Fulfillment Center →</Link>
                        </div>
                    </div>

                    {/* B. RECENT USERS (1 COL) */}
                    <div className="rounded-3xl bg-white dark:bg-[#040406] border border-zinc-200 dark:border-[#D4AF5A]/25 p-6 shadow-sm dark:shadow-xl flex flex-col justify-between">
                        <div>
                            <div className="flex items-center justify-between mb-5">
                                <div>
                                    <h3 className="text-base font-black text-zinc-900 dark:text-white tracking-tight">Recent Registrations</h3>
                                    <p className="text-xs text-zinc-500 dark:text-zinc-400">Latest community members</p>
                                </div>
                                <Link
                                    href="/admin/users"
                                    className="text-xs font-bold text-[#8A6D24] dark:text-[#D4AF5A] hover:underline flex items-center gap-1"
                                >
                                    <span>CRM Directory</span>
                                    <ChevronRight className="w-3.5 h-3.5" />
                                </Link>
                            </div>

                            <div className="space-y-3">
                                {recent_users.length === 0 ? (
                                    <div className="py-8 text-center text-zinc-400 dark:text-zinc-500 text-xs">
                                        No recent registrations found.
                                    </div>
                                ) : (
                                    recent_users.map((user) => (
                                        <div
                                            key={user.id}
                                            className="p-3 rounded-2xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-white/10 flex items-center justify-between gap-3 hover:border-[#D4AF5A]/40 transition shadow-sm dark:shadow-none"
                                        >
                                            <div className="flex items-center gap-3 min-w-0">
                                                <div className="w-9 h-9 rounded-xl bg-zinc-100 dark:bg-[#030304] border border-zinc-200 dark:border-[#D4AF5A]/40 flex items-center justify-center font-black text-xs text-[#8A6D24] dark:text-[#D4AF5A] shrink-0 shadow-sm dark:shadow-[0_0_10px_rgba(212,175,90,0.15)]">
                                                    {user.name.slice(0, 2).toUpperCase()}
                                                </div>
                                                <div className="min-w-0">
                                                    <div className="font-bold text-xs text-zinc-900 dark:text-white truncate">{user.name}</div>
                                                    <div className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400 truncate">@{user.username}</div>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-1.5 shrink-0">
                                                {user.nfc_active && (
                                                    <span className="text-[9px] font-extrabold px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-black text-[#8A6D24] dark:text-[#D4AF5A] border border-zinc-200 dark:border-[#D4AF5A]/40 shadow-sm">
                                                        NFC
                                                    </span>
                                                )}
                                                <a
                                                    href={`/p/${user.username}`}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="p-1.5 rounded-lg bg-zinc-100 dark:bg-black hover:bg-zinc-200 dark:hover:bg-[#D4AF5A]/15 text-[#8A6D24] dark:text-[#D4AF5A] border border-zinc-200 dark:border-[#D4AF5A]/30 transition"
                                                    title="Preview vCard"
                                                >
                                                    <ExternalLink className="w-3 h-3" />
                                                </a>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>

                        <div className="pt-3 mt-4 border-t border-zinc-100 dark:border-white/[0.08] flex items-center justify-between text-[11px] text-zinc-500 dark:text-zinc-400">
                            <span>User CRM & Governance</span>
                            <Link href="/admin/users" className="text-[#8A6D24] dark:text-[#D4AF5A] hover:underline font-bold">View Directory →</Link>
                        </div>
                    </div>

                </div>

            </div>
        </DashboardLayout>
    );
}
