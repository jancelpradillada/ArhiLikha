import { useState, useMemo } from 'react';
import { Head, router, Link, usePage } from '@inertiajs/react';
import DashboardLayout from '@/Layouts/DashboardLayout';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    Title,
    Tooltip,
    Legend,
    Filler
} from 'chart.js';
import { Line, Bar } from 'react-chartjs-2';
import { 
    BarChart3, 
    Globe, 
    Store as StoreIcon, 
    Calendar, 
    TrendingUp, 
    Users, 
    MailCheck, 
    Download, 
    Eye,
    ArrowUpRight,
    MapPin,
    Sparkles,
    ShoppingBag,
    Check,
    ChevronDown,
    CalendarDays,
    Zap,
    Building2,
    DollarSign,
    X,
    Lock,
    Package
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    Title,
    Tooltip,
    Legend,
    Filler
);

interface TeamMemberPerformance {
    id: number;
    name: string;
    username: string;
    views: number;
    downloads: number;
    leads: number;
    conversion_rate: number;
}

interface AnalyticsProps {
    chartLabels: string[];
    chartData: number[];
    revenueChartData?: number[];
    metrics: {
        total_views: number;
        total_downloads: number;
        total_leads?: number;
        conversion_rate: number;
        lead_conversion_rate?: number;
        total_orders?: number | null;
        total_revenue?: number | null;
    };
    topLocations?: { name: string; count: number }[];
    topProducts?: { product_name: string; total_sold: number; total_revenue: number }[];
    teamPerformance?: TeamMemberPerformance[];
    sub_accounts?: any[];
    filter_user_id?: string | number | null;
    days?: number;
    start_date?: string;
    end_date?: string;
    is_custom_range?: boolean;
    is_store_enabled?: boolean;
    has_system_access?: boolean;
}

const DATE_FILTERS = [
    { label: '7D',  value: 7,  desc: 'Last 7 days' },
    { label: '14D', value: 14, desc: 'Last 14 days' },
    { label: '30D', value: 30, desc: 'Last 30 days' },
    { label: '90D', value: 90, desc: 'Last 90 days' },
];

export default function Analytics({
    has_system_access = true,
    chartLabels,
    chartData,
    revenueChartData = [],
    metrics,
    topLocations = [],
    topProducts = [],
    teamPerformance = [],
    sub_accounts = [],
    filter_user_id,
    days = 7,
    start_date = '',
    end_date = '',
    is_custom_range = false,
    is_store_enabled = true,
}: AnalyticsProps) {

    const { auth } = usePage<any>().props;
    const isBusinessAccount = auth?.user?.account_type === 'business' || Boolean(auth?.user?.parent_id);

    // Graph Type Toggles: Line vs Bar
    const [chartType, setChartType] = useState<'line' | 'bar'>('line');
    const [revenueChartType, setRevenueChartType] = useState<'line' | 'bar'>('line');

    // Date Range State
    const [isCustomModalOpen, setIsCustomModalOpen] = useState(false);
    const [customStart, setCustomStart] = useState(start_date || '');
    const [customEnd, setCustomEnd] = useState(end_date || '');

    const navigate = (params: Record<string, any>) => {
        router.get('/dashboard/analytics', params, { preserveScroll: true });
    };

    const handlePresetClick = (presetDays: number) => {
        setIsCustomModalOpen(false);
        const params: Record<string, any> = { days: presetDays };
        if (filter_user_id) params.user_id = filter_user_id;
        navigate(params);
    };

    const handleCustomSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!customStart || !customEnd) return;
        setIsCustomModalOpen(false);
        const params: Record<string, any> = {
            start_date: customStart,
            end_date: customEnd,
        };
        if (filter_user_id) params.user_id = filter_user_id;
        navigate(params);
    };

    const activeFilter = !is_custom_range
        ? (DATE_FILTERS.find(f => f.value === days) ?? DATE_FILTERS[0])
        : { label: 'Custom', value: 0, desc: `${start_date} to ${end_date}` };

    // Compute key quick insights
    const { peakDay, dailyAverage, totalInteractions } = useMemo(() => {
        let maxViews = 0;
        let peakDate = '—';
        chartData.forEach((val, idx) => {
            if (val > maxViews) {
                maxViews = val;
                peakDate = chartLabels[idx] || '—';
            }
        });

        const avg = chartData.length > 0 
            ? Math.round(metrics.total_views / chartData.length) 
            : 0;

        const interactions = metrics.total_views + metrics.total_downloads + (metrics.total_leads || 0) + (metrics.total_orders || 0);

        return {
            peakDay: { date: peakDate, count: maxViews },
            dailyAverage: avg,
            totalInteractions: interactions,
        };
    }, [chartData, chartLabels, metrics]);

    // Views Chart Data (Line & Bar)
    const lineData = {
        labels: chartLabels,
        datasets: [
            {
                label: 'Profile Views',
                data: chartData,
                borderColor: '#D4AF5A',
                backgroundColor: (context: any) => {
                    const ctx = context.chart.ctx;
                    const gradient = ctx.createLinearGradient(0, 0, 0, 300);
                    gradient.addColorStop(0, 'rgba(212, 175, 90, 0.35)');
                    gradient.addColorStop(1, 'rgba(212, 175, 90, 0.0)');
                    return gradient;
                },
                borderWidth: 2.5,
                fill: true,
                tension: 0.35,
                pointBackgroundColor: '#D4AF5A',
                pointBorderColor: '#ffffff',
                pointBorderWidth: 2,
                pointHoverBackgroundColor: '#ffffff',
                pointHoverBorderColor: '#F4D58D',
                pointRadius: days <= 14 ? 5 : 3,
                pointHoverRadius: 7,
            },
        ],
    };

    const barData = {
        labels: chartLabels,
        datasets: [
            {
                label: 'Profile Views',
                data: chartData,
                backgroundColor: 'rgba(212, 175, 90, 0.75)',
                borderColor: '#D4AF5A',
                borderWidth: 1,
                borderRadius: 8,
                hoverBackgroundColor: '#F4D58D',
            },
        ],
    };

    // Revenue Chart Data (Line & Bar)
    const revenueLineData = {
        labels: chartLabels,
        datasets: [
            {
                label: 'Store Revenue',
                data: revenueChartData,
                borderColor: '#D4AF5A',
                backgroundColor: (context: any) => {
                    const ctx = context.chart.ctx;
                    const gradient = ctx.createLinearGradient(0, 0, 0, 300);
                    gradient.addColorStop(0, 'rgba(212, 175, 90, 0.35)');
                    gradient.addColorStop(1, 'rgba(212, 175, 90, 0.0)');
                    return gradient;
                },
                borderWidth: 2.5,
                fill: true,
                tension: 0.35,
                pointBackgroundColor: '#D4AF5A',
                pointBorderColor: '#ffffff',
                pointBorderWidth: 2,
                pointHoverBackgroundColor: '#ffffff',
                pointHoverBorderColor: '#F4D58D',
                pointRadius: days <= 14 ? 5 : 3,
                pointHoverRadius: 7,
            },
        ],
    };

    const revenueBarData = {
        labels: chartLabels,
        datasets: [
            {
                label: 'Store Revenue',
                data: revenueChartData,
                backgroundColor: 'rgba(212, 175, 90, 0.75)',
                borderColor: '#D4AF5A',
                borderWidth: 1,
                borderRadius: 8,
                hoverBackgroundColor: '#F4D58D',
            },
        ],
    };

    const maxTicks = days <= 7 ? 7 : days <= 14 ? 7 : days <= 30 ? 10 : 12;

    const commonOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { display: false },
            tooltip: {
                backgroundColor: 'rgba(21, 21, 24, 0.95)',
                borderColor: '#2A2A2F',
                borderWidth: 1,
                titleFont: { size: 12, weight: 'bold' as const },
                bodyFont: { size: 14, weight: 'bold' as const },
                padding: 12,
                cornerRadius: 12,
                displayColors: false,
                callbacks: {
                    title: (items: any[]) => items[0]?.label ?? '',
                    label: (item: any) => `${item.raw} profile views`,
                },
            },
        },
        scales: {
            y: {
                beginAtZero: true,
                grid: { color: 'rgba(255, 255, 255, 0.04)', drawBorder: false },
                ticks: {
                    color: 'rgba(255, 255, 255, 0.4)',
                    font: { size: 11 },
                    precision: 0,
                    maxTicksLimit: 6,
                    callback: function(value: any) {
                        if (value >= 1000000) return (value / 1000000).toFixed(1).replace(/\.0$/, '') + 'M';
                        if (value >= 1000) return (value / 1000).toFixed(1).replace(/\.0$/, '') + 'K';
                        return value;
                    }
                },
            },
            x: {
                grid: { display: false, drawBorder: false },
                ticks: {
                    color: 'rgba(255, 255, 255, 0.4)',
                    font: { size: 11 },
                    maxTicksLimit: maxTicks,
                    maxRotation: 0,
                },
            },
        },
        interaction: { intersect: false, mode: 'index' as const },
    };

    const revenueOptions = {
        ...commonOptions,
        plugins: {
            ...commonOptions.plugins,
            tooltip: {
                ...commonOptions.plugins.tooltip,
                borderColor: 'rgba(16, 185, 129, 0.3)',
                callbacks: {
                    title: (items: any[]) => items[0]?.label ?? '',
                    label: (item: any) => `₱${Number(item.raw).toLocaleString()}`,
                },
            },
        },
        scales: {
            ...commonOptions.scales,
            y: {
                ...commonOptions.scales.y,
                ticks: {
                    ...commonOptions.scales.y.ticks,
                    callback: function(value: any) {
                        if (value >= 1000000) return '₱' + (value / 1000000).toFixed(1).replace(/\.0$/, '') + 'M';
                        if (value >= 1000) return '₱' + (value / 1000).toFixed(1).replace(/\.0$/, '') + 'K';
                        return '₱' + value;
                    }
                }
            }
        }
    };

    // Metric items to display
    const metricCards = [
        { 
            label: 'Total Views',       
            value: metrics.total_views.toLocaleString(), 
            color: 't-text-primary', 
            icon: <Eye className="w-5 h-5 text-[#D4AF5A]" />,
            iconBg: 'bg-[#D4AF5A]/15 border-[#D4AF5A]/30',
            badge: 'Profile Impressions'
        },
        { 
            label: 'Contact Downloads', 
            value: metrics.total_downloads.toLocaleString(), 
            color: 'text-emerald-400', 
            icon: <Download className="w-5 h-5 text-emerald-400" />,
            iconBg: 'bg-emerald-500/15 border-emerald-500/30',
            badge: 'vCard Saves'
        },
        { 
            label: 'Leads Captured',    
            value: (metrics.total_leads ?? 0).toLocaleString(), 
            color: 'text-sky-400', 
            icon: <MailCheck className="w-5 h-5 text-sky-400" />,
            iconBg: 'bg-sky-500/15 border-sky-500/30',
            badge: `Conv. ${metrics.lead_conversion_rate ?? 0}%`
        },
        { 
            label: 'Contact Conv. Rate',
            value: `${metrics.conversion_rate}%`, 
            color: 't-text-gold-label', 
            icon: <TrendingUp className="w-5 h-5 text-[#D4AF5A]" />,
            iconBg: 'bg-[#D4AF5A]/15 border-[#D4AF5A]/30',
            badge: 'Save Ratio'
        },
    ];

    if (is_store_enabled && isBusinessAccount) {
        metricCards.push(
            { 
                label: 'Store Orders',  
                value: (metrics.total_orders ?? 0).toLocaleString(), 
                color: 'text-blue-400', 
                icon: <ShoppingBag className="w-5 h-5 text-blue-400" />,
                iconBg: 'bg-blue-500/15 border-blue-500/30',
                badge: 'Completed Orders'
            },
            { 
                label: 'Store Revenue', 
                value: `₱${Number(metrics.total_revenue ?? 0).toLocaleString()}`, 
                color: 'text-emerald-400', 
                icon: <DollarSign className="w-5 h-5 text-emerald-400" />,
                iconBg: 'bg-emerald-500/15 border-emerald-500/30',
                badge: 'Gross Sales'
            },
        );
    }

    return (
        <DashboardLayout title="Analytics">
            <Head title="Analytics — ArhiLikha" />

            <div className="max-w-7xl mx-auto space-y-6">
                {!has_system_access ? (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="text-center py-20 px-6 rounded-3xl border t-border t-bg-card shadow-xl my-8"
                    >
                        <div className="w-16 h-16 rounded-2xl bg-[#C9A66B]/15 border border-[#C9A66B]/30 flex items-center justify-center text-3xl mx-auto mb-4 text-[#C9A66B]">
                            <Lock className="w-8 h-8" />
                        </div>
                        <h3 className="text-2xl font-black t-text-primary mb-2">Analytics Locked</h3>
                        <p className="t-text-on-dark-muted max-w-md mx-auto mb-6 text-sm leading-relaxed">
                            To unlock your live dashboard, analytics, and CRM features, you need an activated ArhiLikha NFC Card.
                        </p>
                        <Link
                            href="/dashboard/card-orders"
                            className="inline-flex items-center gap-2 bg-[#C9A66B] hover:bg-[#D6B77A] text-[#0A0A0A] font-bold px-8 py-3.5 rounded-full shadow-xl shadow-[#C9A66B]/20 transition-all text-sm"
                        >
                            <Package className="w-4 h-4" /> Order Your Smart Card
                        </Link>
                    </motion.div>
                ) : (
                    <>
                        {/* ── HERO BANNER & FILTER TOOLBAR ───────────────────────── */}
                <div className="relative overflow-hidden rounded-3xl t-bg-card border t-border p-6 sm:p-8 shadow-2xl">
                    {/* Ambient subtle flares */}
                    <div className="absolute top-0 right-1/4 w-72 h-72 bg-[#D4AF5A]/10 rounded-full blur-3xl pointer-events-none" />
                    <div className="absolute bottom-0 left-1/4 w-72 h-72 bg-[#A98225]/5 rounded-full blur-3xl pointer-events-none" />

                    <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                        {/* Title & Status */}
                        <div>
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#D4AF5A]/10 border border-[#D4AF5A]/25 t-text-gold-label text-xs font-bold tracking-wider uppercase mb-3">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                                <span>Live Performance Telemetry</span>
                            </div>
                            <h1 className="text-2xl sm:text-3xl font-black t-text-primary tracking-tight flex items-center gap-2.5">
                                <span>Analytics &amp; Insights</span>
                                <BarChart3 className="w-6 h-6 text-[#D4AF5A]" />
                            </h1>
                            <p className="t-text-secondary text-sm mt-1 max-w-xl">
                                Tracking engagement, contact saves, and conversions for <strong className="t-text-primary">{activeFilter.desc}</strong>.
                            </p>
                        </div>

                        {/* Controls Toolbar */}
                        <div className="flex flex-wrap items-center gap-3">
                            {/* Team Member Filter (Business Parent Accounts) */}
                            {sub_accounts && sub_accounts.length > 0 && (
                                <div className="relative">
                                    <select
                                        value={filter_user_id || ''}
                                        onChange={e => {
                                            const params: Record<string, any> = is_custom_range 
                                                ? { start_date, end_date } 
                                                : { days };
                                            if (e.target.value) params.user_id = e.target.value;
                                            navigate(params);
                                        }}
                                        className="appearance-none t-bg-surface t-hover-bg-elevated t-text-primary border t-border rounded-2xl pl-4 pr-10 py-2.5 text-xs font-semibold focus:outline-none focus:border-[#D4AF5A] focus:ring-1 focus:ring-[#D4AF5A] transition-all cursor-pointer shadow-sm"
                                    >
                                        <option value="" className="t-bg-surface t-text-primary">All Team Members</option>
                                        <option value={sub_accounts[0]?.parent_id || ''} className="t-bg-surface t-text-primary">My Profile</option>
                                        {sub_accounts.map(sub => (
                                            <option key={sub.id} value={sub.id} className="t-bg-surface t-text-primary">{sub.name}</option>
                                        ))}
                                    </select>
                                    <ChevronDown className="w-4 h-4 t-text-on-dark-muted absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                                </div>
                            )}

                            {/* Preset Pills */}
                            <div className="flex items-center gap-1.5 p-1 rounded-2xl t-bg-canvas border t-border backdrop-blur-md">
                                {DATE_FILTERS.map(f => {
                                    const isActive = !is_custom_range && days === f.value;
                                    return (
                                        <button
                                            key={f.value}
                                            onClick={() => handlePresetClick(f.value)}
                                            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                                                isActive
                                                    ? 'bg-[#D4AF5A] text-[#0D0D0F] shadow-md shadow-[#D4AF5A]/20'
                                                    : 't-text-secondary hover:t-text-primary hover:bg-white/5'
                                            }`}
                                        >
                                            {f.label}
                                        </button>
                                    );
                                })}

                                <button
                                    type="button"
                                    onClick={() => setIsCustomModalOpen(true)}
                                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                                        is_custom_range
                                            ? 'bg-[#D4AF5A] text-[#0D0D0F] shadow-md shadow-[#D4AF5A]/20'
                                            : 't-text-secondary hover:t-text-primary hover:bg-white/5'
                                    }`}
                                >
                                    <Calendar className="w-3.5 h-3.5" />
                                    <span>Custom</span>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* ── QUICK TELEMETRY INSIGHTS STRIP ─────────────────────── */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="rounded-2xl t-bg-surface border t-border p-4 flex items-center gap-3.5">
                        <div className="w-10 h-10 rounded-xl bg-[#D4AF5A]/15 border border-[#D4AF5A]/30 text-[#D4AF5A] flex items-center justify-center shrink-0">
                            <Zap className="w-5 h-5" />
                        </div>
                        <div>
                            <div className="text-[11px] font-bold uppercase tracking-wider t-text-muted">Peak Traffic Day</div>
                            <div className="text-sm font-bold t-text-primary mt-0.5">
                                {peakDay.date} <span className="text-[#D4AF5A] font-mono">({peakDay.count} views)</span>
                            </div>
                        </div>
                    </div>

                    <div className="rounded-2xl t-bg-surface border t-border p-4 flex items-center gap-3.5">
                        <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                            <TrendingUp className="w-5 h-5" />
                        </div>
                        <div>
                            <div className="text-[11px] font-bold uppercase tracking-wider t-text-muted">Daily Velocity</div>
                            <div className="text-sm font-bold t-text-primary mt-0.5">
                                ~{dailyAverage} views <span className="text-emerald-400 font-mono">/ day avg</span>
                            </div>
                        </div>
                    </div>

                    <div className="rounded-2xl t-bg-surface border t-border p-4 flex items-center gap-3.5">
                        <div className="w-10 h-10 rounded-xl bg-[#7C3AED]/15 border border-[#7C3AED]/30 text-[#C4B5FD] flex items-center justify-center shrink-0">
                            <Sparkles className="w-5 h-5" />
                        </div>
                        <div>
                            <div className="text-[11px] font-bold uppercase tracking-wider t-text-muted">Total Touchpoints</div>
                            <div className="text-sm font-bold t-text-primary mt-0.5">
                                {totalInteractions.toLocaleString()} <span className="text-[#C4B5FD] font-mono">total actions</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* ── KPI METRIC CARDS ───────────────────────────────────── */}
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
                    {metricCards.map((m, i) => (
                        <div 
                            key={i} 
                            className="rounded-2xl t-bg-surface border t-border p-5 hover:border-[#D4AF5A]/40 hover:shadow-lg hover:shadow-[#D4AF5A]/10 transition-all flex flex-col justify-between group"
                        >
                            <div className="flex items-center justify-between mb-4">
                                <div className={`w-10 h-10 rounded-xl border flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform ${m.iconBg}`}>
                                    {m.icon}
                                </div>
                                <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full t-bg-subtle border t-border-faint t-text-secondary">
                                    {m.badge}
                                </span>
                            </div>

                            <div>
                                <div className={`text-2xl sm:text-3xl font-black tracking-tight ${m.color}`}>
                                    {m.value}
                                </div>
                                <div className="text-xs font-bold t-text-muted uppercase tracking-wider mt-1">
                                    {m.label}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* ── PROFILE VIEWS CHART + TOP LOCATIONS ────────────────── */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                    {/* Views Chart (2 Cols on Desktop) */}
                    <div className="lg:col-span-2 rounded-3xl t-bg-surface border t-border p-6 sm:p-7 shadow-xl">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                            <div>
                                <h2 className="text-lg font-black t-text-primary tracking-tight flex items-center gap-2">
                                    <Eye className="w-5 h-5 text-[#D4AF5A]" />
                                    <span>Profile Views Trend</span>
                                </h2>
                                <p className="text-xs t-text-secondary mt-0.5">
                                    Daily card taps and online profile views across {activeFilter.desc}
                                </p>
                            </div>

                            {/* Chart View Switcher */}
                            <div className="flex items-center gap-1 p-1 t-bg-canvas border t-border rounded-xl self-start sm:self-auto">
                                <button
                                    type="button"
                                    onClick={() => setChartType('line')}
                                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                                        chartType === 'line'
                                            ? 'bg-[#D4AF5A] text-[#0D0D0F] shadow-sm font-bold'
                                            : 't-text-secondary hover:t-text-primary'
                                    }`}
                                >
                                    📈 Smooth Line
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setChartType('bar')}
                                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                                        chartType === 'bar'
                                            ? 'bg-[#D4AF5A] text-[#0D0D0F] shadow-sm font-bold'
                                            : 't-text-secondary hover:t-text-primary'
                                    }`}
                                >
                                    📊 Column Bars
                                </button>
                            </div>
                        </div>

                        <div className="h-80 w-full">
                            {chartType === 'line' ? (
                                <Line data={lineData} options={commonOptions} />
                            ) : (
                                <Bar data={barData} options={commonOptions} />
                            )}
                        </div>
                    </div>

                    {/* Top Locations (1 Col on Desktop) */}
                    <div className="rounded-3xl t-bg-surface border t-border p-6 sm:p-7 shadow-xl flex flex-col justify-between">
                        <div>
                            <div className="flex items-center justify-between mb-2">
                                <h3 className="text-base font-black t-text-primary tracking-tight flex items-center gap-2">
                                    <Globe className="w-4 h-4 text-[#D4AF5A]" />
                                    <span>Top Visitor Locations</span>
                                </h3>
                                <span className="text-[10px] font-mono t-text-muted uppercase tracking-wider">
                                    Geolocation
                                </span>
                            </div>
                            <p className="text-xs t-text-secondary mb-5">
                                Geographic distribution of visitors tapping or viewing your profile.
                            </p>

                            {topLocations.length === 0 ? (
                                <div className="text-center py-12 px-4 rounded-2xl border border-dashed t-border t-bg-card">
                                    <div className="w-12 h-12 rounded-2xl mx-auto mb-3 flex items-center justify-center bg-[#D4AF5A]/10 text-[#D4AF5A] border border-[#D4AF5A]/20">
                                        <MapPin className="w-6 h-6" />
                                    </div>
                                    <div className="text-sm font-bold t-text-primary">No locations recorded yet</div>
                                    <div className="text-xs t-text-muted mt-1 max-w-xs mx-auto">
                                        When visitors tap your card and share their city, regional insights will populate here.
                                    </div>
                                </div>
                            ) : (
                                <div className="space-y-3.5">
                                    {topLocations.map((loc, i) => {
                                        const maxCount = topLocations[0]?.count || 1;
                                        const pct = Math.round((loc.count / maxCount) * 100);
                                        const rankColors = [
                                            'bg-[#D4AF5A]/20 t-text-gold-label border-[#D4AF5A]/40',
                                            't-bg-soft t-text-primary t-border-subtle',
                                            'bg-[#A98225]/20 text-[#D4AF5A] border-[#A98225]/40',
                                        ];
                                        const badgeStyle = rankColors[i] || 't-bg-subtle t-text-secondary t-border-faint';

                                        return (
                                            <div key={i} className="p-3.5 rounded-2xl t-bg-card border t-border hover:t-border-strong transition-all">
                                                <div className="flex items-center justify-between mb-2">
                                                    <div className="flex items-center gap-2.5 min-w-0">
                                                        <span className={`w-5 h-5 rounded-md border text-[10px] font-black flex items-center justify-center shrink-0 ${badgeStyle}`}>
                                                            {i + 1}
                                                        </span>
                                                        <span className="text-xs font-bold t-text-primary truncate">
                                                            {loc.name}
                                                        </span>
                                                    </div>
                                                    <span className="text-xs font-mono font-bold text-[#D4AF5A] shrink-0 ml-2">
                                                        {loc.count} {loc.count === 1 ? 'hit' : 'hits'}
                                                    </span>
                                                </div>
                                                <div className="h-1.5 w-full t-bg-canvas rounded-full overflow-hidden">
                                                    <div 
                                                        className="h-full bg-gradient-to-r from-[#D4AF5A] via-[#F4D58D] to-[#D4AF5A] rounded-full transition-all duration-700" 
                                                        style={{ width: `${pct}%` }} 
                                                    />
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>

                        <div className="mt-4 pt-4 border-t t-border text-[11px] t-text-muted text-center">
                            Privacy-compliant approximate geolocation
                        </div>
                    </div>
                </div>

                {/* ── TEAM MEMBER PERFORMANCE LEADERBOARD (ORGANIZATION) ── */}
                {teamPerformance && teamPerformance.length > 0 && (
                    <div className="rounded-3xl t-bg-surface border t-border p-6 sm:p-7 shadow-xl">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
                            <div>
                                <h3 className="text-lg font-black t-text-primary tracking-tight flex items-center gap-2">
                                    <Users className="w-5 h-5 text-[#D4AF5A]" />
                                    <span>Team Representative Performance</span>
                                </h3>
                                <p className="text-xs t-text-secondary mt-0.5">
                                    Individual profile views, contact saves, and inbound leads generated by each team member
                                </p>
                            </div>
                            <span className="text-xs font-semibold px-3 py-1 rounded-full t-bg-subtle t-text-secondary border t-border self-start sm:self-auto">
                                {teamPerformance.length} Team Members
                            </span>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs border-collapse">
                                <thead>
                                    <tr className="border-b t-border t-text-muted uppercase tracking-wider text-[11px]">
                                        <th className="py-3 px-4">Representative</th>
                                        <th className="py-3 px-4 text-center">Profile Views</th>
                                        <th className="py-3 px-4 text-center">Contact Downloads</th>
                                        <th className="py-3 px-4 text-center">Leads Captured</th>
                                        <th className="py-3 px-4 text-right">Conversion Ratio</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[var(--border-primary)]">
                                    {teamPerformance.map((member, idx) => (
                                        <tr key={member.id} className="hover:bg-white/[0.02] transition-colors group">
                                            <td className="py-3.5 px-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#1B1B1F] via-[#222226] to-[#151518] text-[#D4AF5A] border t-border font-black text-xs flex items-center justify-center shrink-0 shadow-sm">
                                                        {member.name.charAt(0).toUpperCase()}
                                                    </div>
                                                    <div className="min-w-0">
                                                        <div className="font-bold t-text-primary group-hover:t-text-gold-label transition-colors truncate">
                                                            {member.name}
                                                        </div>
                                                        <div className="text-[11px] t-text-muted font-mono">
                                                            @{member.username}
                                                        </div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="py-3.5 px-4 text-center font-bold t-text-primary">
                                                {member.views.toLocaleString()}
                                            </td>
                                            <td className="py-3.5 px-4 text-center font-bold text-emerald-400">
                                                {member.downloads.toLocaleString()}
                                            </td>
                                            <td className="py-3.5 px-4 text-center font-bold text-sky-400">
                                                {member.leads.toLocaleString()}
                                            </td>
                                            <td className="py-3.5 px-4 text-right">
                                                <span className="inline-flex items-center gap-1 font-mono font-bold px-2.5 py-1 rounded-full text-[11px] bg-[#D4AF5A]/10 border border-[#D4AF5A]/25 t-text-gold-label">
                                                    {member.conversion_rate}%
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* ── STORE REVENUE & TOP PRODUCTS (WHEN STORE IS ENABLED AND USER IS BUSINESS) ── */}
                {is_store_enabled && isBusinessAccount && (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                        {/* Revenue Trend Chart */}
                        <div className="lg:col-span-2 rounded-3xl t-bg-surface border t-border p-6 sm:p-7 shadow-xl">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                                <div>
                                    <h3 className="text-lg font-black t-text-primary tracking-tight flex items-center gap-2">
                                        <DollarSign className="w-5 h-5 text-emerald-400" />
                                        <span>Store Revenue Trend</span>
                                    </h3>
                                    <p className="text-xs t-text-secondary mt-0.5">
                                        Gross product sales and order revenue generated across {activeFilter.desc}
                                    </p>
                                </div>

                                <div className="flex items-center gap-1 p-1 t-bg-canvas border t-border rounded-xl self-start sm:self-auto">
                                    <button
                                        type="button"
                                        onClick={() => setRevenueChartType('line')}
                                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                                            revenueChartType === 'line'
                                                ? 'bg-emerald-600 t-text-primary shadow-sm'
                                                : 't-text-secondary hover:t-text-primary'
                                        }`}
                                    >
                                        📈 Smooth Line
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setRevenueChartType('bar')}
                                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                                            revenueChartType === 'bar'
                                                ? 'bg-emerald-600 t-text-primary shadow-sm'
                                                : 't-text-secondary hover:t-text-primary'
                                        }`}
                                    >
                                        📊 Column Bars
                                    </button>
                                </div>
                            </div>

                            <div className="h-80 w-full">
                                {revenueChartType === 'line' ? (
                                    <Line data={revenueLineData} options={revenueOptions} />
                                ) : (
                                    <Bar data={revenueBarData} options={revenueOptions} />
                                )}
                            </div>
                        </div>

                        {/* Top Selling Products */}
                        <div className="rounded-3xl t-bg-surface border t-border p-6 sm:p-7 shadow-xl flex flex-col justify-between">
                            <div>
                                <div className="flex items-center justify-between mb-2">
                                    <h3 className="text-base font-black t-text-primary tracking-tight flex items-center gap-2">
                                        <StoreIcon className="w-4 h-4 text-emerald-400" />
                                        <span>Top Selling Products</span>
                                    </h3>
                                    <span className="text-[10px] font-mono text-emerald-400 uppercase tracking-wider">
                                        Sales
                                    </span>
                                </div>
                                <p className="text-xs t-text-secondary mb-5">
                                    Highest converting listings published in your digital store.
                                </p>

                                {(!topProducts || topProducts.length === 0) ? (
                                    <div className="text-center py-12 px-4 rounded-2xl border border-dashed t-border t-bg-card">
                                        <div className="w-12 h-12 rounded-2xl mx-auto mb-3 flex items-center justify-center bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                                            <ShoppingBag className="w-6 h-6" />
                                        </div>
                                        <div className="text-sm font-bold t-text-primary">No sales recorded yet</div>
                                        <div className="text-xs t-text-muted mt-1 max-w-xs mx-auto">
                                            Orders placed through your digital store will rank here.
                                        </div>
                                    </div>
                                ) : (
                                    <div className="space-y-3.5">
                                        {topProducts.map((prod, i) => {
                                            const maxSold = topProducts[0]?.total_sold || 1;
                                            const pct = Math.round((prod.total_sold / maxSold) * 100);

                                            return (
                                                <div key={i} className="p-3.5 rounded-2xl t-bg-card border t-border hover:t-border-strong transition-all">
                                                    <div className="flex items-center justify-between mb-2">
                                                        <span className="text-xs font-bold t-text-primary truncate max-w-[180px]">
                                                            {prod.product_name}
                                                        </span>
                                                        <div className="flex flex-col items-end shrink-0 ml-2">
                                                            <span className="text-xs font-bold text-emerald-400 font-mono">
                                                                {prod.total_sold} sold
                                                            </span>
                                                            <span className="text-[10px] t-text-muted font-mono">
                                                                ₱{Number(prod.total_revenue).toLocaleString()}
                                                            </span>
                                                        </div>
                                                    </div>
                                                    <div className="h-1.5 w-full t-bg-canvas rounded-full overflow-hidden">
                                                        <div 
                                                            className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all duration-700" 
                                                            style={{ width: `${pct}%` }} 
                                                        />
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>

                            <div className="mt-4 pt-4 border-t t-border text-[11px] t-text-muted text-center">
                                Direct checkout &amp; Stripe / Bank QR orders
                            </div>
                        </div>
                    </div>
                )}
                    </>
                )}
            </div>

            {/* ── CUSTOM DATE RANGE MODAL ───────────────────────── */}
            <AnimatePresence>
                {isCustomModalOpen && (
                    <div 
                        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md"
                        onClick={() => setIsCustomModalOpen(false)}
                    >
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 12 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 12 }}
                            transition={{ duration: 0.2, ease: 'easeOut' }}
                            onClick={(e) => e.stopPropagation()}
                            className="relative w-full max-w-md overflow-hidden rounded-3xl t-bg-surface border t-border p-6 sm:p-7 shadow-2xl"
                        >
                            {/* Ambient flare */}
                            <div className="absolute -top-24 -right-24 w-48 h-48 bg-[#D4AF5A]/15 rounded-full blur-3xl pointer-events-none" />
                            <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-[#A98225]/10 rounded-full blur-3xl pointer-events-none" />

                            {/* Modal Header */}
                            <div className="relative z-10 flex items-start justify-between gap-4 mb-6">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-2xl bg-[#D4AF5A] flex items-center justify-center text-[#0D0D0F] shadow-lg shadow-[#D4AF5A]/20 shrink-0 font-bold">
                                        <CalendarDays className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <h3 className="text-base font-extrabold t-text-primary">Custom Date Range</h3>
                                        <p className="text-xs t-text-secondary mt-0.5">Filter telemetry across a specific timeframe</p>
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setIsCustomModalOpen(false)}
                                    className="w-8 h-8 rounded-xl t-bg-subtle hover:t-bg-soft t-text-on-dark-soft hover:t-text-primary flex items-center justify-center transition-colors cursor-pointer"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            </div>

                            {/* Modal Form */}
                            <form onSubmit={handleCustomSubmit} className="relative z-10 space-y-4">
                                <div className="space-y-1.5">
                                    <label className="text-xs font-semibold t-text-secondary block">
                                        Start Date (From)
                                    </label>
                                    <input
                                        type="date"
                                        value={customStart}
                                        onChange={(e) => setCustomStart(e.target.value)}
                                        required
                                        className="w-full t-bg-canvas border t-border focus:border-[#D4AF5A] rounded-2xl px-4 py-2.5 text-sm t-text-primary focus:outline-none focus:ring-1 focus:ring-[#D4AF5A] transition-all [color-scheme:dark]"
                                    />
                                </div>

                                <div className="space-y-1.5">
                                    <label className="text-xs font-semibold t-text-secondary block">
                                        End Date (To)
                                    </label>
                                    <input
                                        type="date"
                                        value={customEnd}
                                        min={customStart || undefined}
                                        onChange={(e) => setCustomEnd(e.target.value)}
                                        required
                                        className="w-full t-bg-canvas border t-border focus:border-[#D4AF5A] rounded-2xl px-4 py-2.5 text-sm t-text-primary focus:outline-none focus:ring-1 focus:ring-[#D4AF5A] transition-all [color-scheme:dark]"
                                    />
                                </div>

                                {customStart && customEnd && (
                                    <div className="p-3 rounded-2xl bg-[#D4AF5A]/10 border border-[#D4AF5A]/20 text-xs t-text-gold-label flex items-center justify-between">
                                        <span className="t-text-secondary font-medium">Selected Window:</span>
                                        <span className="font-bold t-text-primary font-mono">{customStart} → {customEnd}</span>
                                    </div>
                                )}

                                <div className="flex items-center justify-end gap-3 pt-4 border-t t-border">
                                    <button
                                        type="button"
                                        onClick={() => setIsCustomModalOpen(false)}
                                        className="px-4 py-2.5 rounded-xl border t-border t-text-secondary hover:t-text-primary t-hover-bg-card text-xs font-bold transition-all cursor-pointer"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="px-5 py-2.5 rounded-xl bg-[#D4AF5A] hover:bg-[#F4D58D] text-[#0D0D0F] text-xs font-bold shadow-lg shadow-[#D4AF5A]/20 transition-all cursor-pointer"
                                    >
                                        Apply Filter
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </DashboardLayout>
    );
}
