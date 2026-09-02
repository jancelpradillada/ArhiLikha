import { Head, router } from '@inertiajs/react';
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
import { Line } from 'react-chartjs-2';
import { BarChart, Globe, Store as StoreIcon } from 'lucide-react';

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

interface AnalyticsProps {
    chartLabels: string[];
    chartData: number[];
    revenueChartData?: number[];
    metrics: {
        total_views: number;
        total_downloads: number;
        conversion_rate: number;
        total_orders?: number;
        total_revenue?: number;
    };
    topLocations?: { name: string; count: number }[];
    topProducts?: { product_name: string; total_sold: number; total_revenue: number }[];
    sub_accounts?: any[];
    filter_user_id?: string | number | null;
    days?: number;
}

const DATE_FILTERS = [
    { label: '7D',  value: 7,  desc: 'Last 7 days' },
    { label: '14D', value: 14, desc: 'Last 14 days' },
    { label: '30D', value: 30, desc: 'Last 30 days' },
    { label: '90D', value: 90, desc: 'Last 90 days' },
];

export default function Analytics({ chartLabels, chartData, revenueChartData = [], metrics, topLocations = [], topProducts = [], sub_accounts = [], filter_user_id, days = 7 }: AnalyticsProps) {

    const navigate = (newDays: number, userId?: string | number | null) => {
        const params: Record<string, any> = { days: newDays };
        if (userId) params.user_id = userId;
        router.get('/dashboard/analytics', params, { preserveScroll: true });
    };

    const activeFilter = DATE_FILTERS.find(f => f.value === days) ?? DATE_FILTERS[0];

    const data = {
        labels: chartLabels,
        datasets: [
            {
                label: 'Profile Views',
                data: chartData,
                borderColor: '#7c3aed',
                backgroundColor: 'rgba(124, 58, 237, 0.15)',
                borderWidth: 2.5,
                fill: true,
                tension: 0.4,
                pointBackgroundColor: '#db2777',
                pointBorderColor: '#ffffff',
                pointBorderWidth: 2,
                pointHoverBackgroundColor: '#ffffff',
                pointHoverBorderColor: '#db2777',
                pointRadius: days <= 14 ? 5 : 3,
                pointHoverRadius: 7,
            },
        ],
    };

    const revenueData = {
        labels: chartLabels,
        datasets: [
            {
                label: 'Revenue',
                data: revenueChartData,
                borderColor: '#10b981',
                backgroundColor: 'rgba(16, 185, 129, 0.15)',
                borderWidth: 2.5,
                fill: true,
                tension: 0.4,
                pointBackgroundColor: '#059669',
                pointBorderColor: '#ffffff',
                pointBorderWidth: 2,
                pointHoverBackgroundColor: '#ffffff',
                pointHoverBorderColor: '#059669',
                pointRadius: days <= 14 ? 5 : 3,
                pointHoverRadius: 7,
            },
        ],
    };

    const maxTicks = days <= 7 ? 7 : days <= 14 ? 7 : days <= 30 ? 10 : 12;

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { display: false },
            tooltip: {
                backgroundColor: 'rgba(15,10,30,0.95)',
                borderColor: 'rgba(124,58,237,0.3)',
                borderWidth: 1,
                titleFont: { family: 'Outfit', size: 12 },
                bodyFont: { family: 'Outfit', size: 15, weight: 'bold' as const },
                padding: 12,
                cornerRadius: 10,
                displayColors: false,
                callbacks: {
                    title: (items: any[]) => items[0]?.label ?? '',
                    label: (item: any) => `${item.raw} views`,
                },
            },
        },
        scales: {
            y: {
                beginAtZero: true,
                grid: { color: 'rgba(255,255,255,0.05)', drawBorder: false },
                ticks: {
                    color: 'rgba(255,255,255,0.4)',
                    font: { family: 'Outfit', size: 11 },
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
                    color: 'rgba(255,255,255,0.4)',
                    font: { family: 'Outfit', size: 11 },
                    maxTicksLimit: maxTicks,
                    maxRotation: 0,
                },
            },
        },
        interaction: { intersect: false, mode: 'index' as const },
    };

    const revenueOptions = {
        ...options,
        plugins: {
            ...options.plugins,
            tooltip: {
                ...options.plugins.tooltip,
                borderColor: 'rgba(16,185,129,0.3)',
                callbacks: {
                    title: (items: any[]) => items[0]?.label ?? '',
                    label: (item: any) => `₱${item.raw.toLocaleString()}`,
                },
            },
        },
        scales: {
            ...options.scales,
            y: {
                ...options.scales.y,
                ticks: {
                    ...options.scales.y.ticks,
                    callback: function(value: any) {
                        if (value >= 1000000) return '₱' + (value / 1000000).toFixed(1).replace(/\.0$/, '') + 'M';
                        if (value >= 1000) return '₱' + (value / 1000).toFixed(1).replace(/\.0$/, '') + 'K';
                        return '₱' + value;
                    }
                }
            }
        }
    };

    return (
        <DashboardLayout title="Analytics">
            <Head title="Analytics — ArhiLikha" />
            <style>{`
                .date-filter-btn { padding: 7px 16px; border-radius: 99px; font-size: 12px; font-weight: 700; cursor: pointer; transition: all 0.2s; border: 1px solid transparent; font-family: 'Outfit', sans-serif; }
                .date-filter-btn.active { background: white; color: black; border-color: white; }
                .date-filter-btn:not(.active) { background: rgba(255,255,255,0.07); color: rgba(255,255,255,0.55); border-color: rgba(255,255,255,0.1); }
                .date-filter-btn:not(.active):hover { background: rgba(255,255,255,0.12); color: white; }
            `}</style>

            <div style={{ maxWidth: '1000px', margin: '0 auto' }}>

                {/* ── HEADER BANNER ─────────────────────────────────────── */}
                <div style={{ background: 'linear-gradient(135deg, rgba(245,158,11,0.15), rgba(219,39,119,0.08))', border: '1px solid rgba(245,158,11,0.2)', borderRadius: '20px', padding: '24px 28px', marginBottom: '28px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
                    <div>
                        <h2 style={{ fontSize: '22px', fontWeight: 800, margin: 0, marginBottom: "4px" }}>
                            Business Analytics <BarChart className="inline-block w-5 h-5 mr-1 align-text-bottom" />
                        </h2>
                        <p style={{ color: "rgba(255,255,255,0.6)', fontSize: '14px", margin: 0 }}>
                            Showing data for the <strong style={{ color: 'white' }}>{activeFilter.desc}</strong>.
                        </p>
                    </div>
                    {sub_accounts && sub_accounts.length > 0 && (
                        <select
                            value={filter_user_id || ''}
                            onChange={e => navigate(days, e.target.value || null)}
                            style={{ background: 'rgba(255,255,255,0.05)', color: 'white', border: '1px solid rgba(255,255,255,0.1)', padding: '10px 16px', borderRadius: '12px', fontSize: '14px', outline: 'none' }}
                        >
                            <option value="" style={{ color: 'black' }}>All Team Members</option>
                            <option value={sub_accounts[0]?.parent_id || ''} style={{ color: 'black' }}>My Profile</option>
                            {sub_accounts.map(sub => (
                                <option key={sub.id} value={sub.id} style={{ color: 'black' }}>{sub.name}</option>
                            ))}
                        </select>
                    )}
                </div>

                {/* ── METRIC CARDS ──────────────────────────────────────── */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '28px' }}>
                    {[
                        { label: 'Total Views',        value: metrics.total_views,     color: 'white' },
                        { label: 'Contact Downloads',  value: metrics.total_downloads, color: '#34d399' },
                        { label: 'Conversion Rate',    value: `${metrics.conversion_rate}%`, color: '#a78bfa' },
                        { label: 'Store Orders',       value: metrics.total_orders ?? 0, color: '#3b82f6' },
                        { label: 'Store Revenue',      value: `₱${(metrics.total_revenue ?? 0).toLocaleString()}`, color: '#10b981' },
                    ].map(m => (
                        <div key={m.label} style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '18px', padding: '24px', textAlign: 'center' }}>
                            <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.45)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '10px' }}>{m.label}</div>
                            <div style={{ fontSize: '32px', fontWeight: 900, lineHeight: 1, color: m.color }}>{m.value}</div>
                            <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.3)', marginTop: '6px' }}>{activeFilter.desc}</div>
                        </div>
                    ))}
                </div>

                {/* ── CHART + LOCATIONS ─────────────────────────────────── */}
                <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap' }}>

                    {/* Chart */}
                    <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '24px', padding: '24px', flex: '1 1 560px' }}>

                        {/* Chart header: title + date filter pills */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
                            <div style={{ fontSize: '14px', fontWeight: 700, color: 'rgba(255,255,255,0.75)' }}>
                                Profile Views
                                <span style={{ marginLeft: '8px', fontSize: '12px', color: 'rgba(255,255,255,0.35)', fontWeight: 500 }}>{activeFilter.desc}</span>
                            </div>
                            {/* Date filter buttons */}
                            <div style={{ display: 'flex', gap: '6px' }}>
                                {DATE_FILTERS.map(f => (
                                    <button
                                        key={f.value}
                                        className={`date-filter-btn ${days === f.value ? 'active' : ''}`}
                                        onClick={() => navigate(f.value, filter_user_id)}
                                    >
                                        {f.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div style={{ height: '340px' }}>
                            <Line data={data} options={options} />
                        </div>
                    </div>

                    {/* Top Locations */}
                    <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '24px', padding: '24px', flex: '1 1 260px', overflowY: 'auto', maxHeight: '420px' }}>
                        <div style={{ fontSize: '14px', fontWeight: 700, marginBottom: '16px', color: 'rgba(255,255,255,0.75)' }}>Top Locations <Globe className="inline-block w-5 h-5 mr-1 align-text-bottom" /></div>

                        {topLocations.length === 0 ? (
                            <div style={{ color: 'rgba(255,255,255,0.3)', fontSize: '13px', textAlign: 'center', marginTop: '60px' }}>
                                No location data yet.
                            </div>
                        ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                {topLocations.map((loc, i) => {
                                    const maxCount = topLocations[0].count;
                                    const pct = Math.round((loc.count / maxCount) * 100);
                                    return (
                                        <div key={i} style={{ padding: '12px 14px', background: 'rgba(255,255,255,0.03)', borderRadius: '12px' }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                                                <span style={{ fontSize: '13px', fontWeight: 600 }}>{loc.name}</span>
                                                <span style={{ fontSize: '13px', fontWeight: 800, color: '#a78bfa' }}>{loc.count}</span>
                                            </div>
                                            <div style={{ height: '4px', background: 'rgba(255,255,255,0.07)', borderRadius: '99px', overflow: 'hidden' }}>
                                                <div style={{ height: '100%', width: `${pct}%`, background: 'linear-gradient(90deg, #7c3aed, #a78bfa)', borderRadius: '99px' }} />
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </div>

                {/* ── STORE REVENUE & TOP PRODUCTS ──────────────────────── */}
                <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap', marginTop: '24px' }}>

                    {/* Revenue Chart */}
                    <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '24px', padding: '24px', flex: '1 1 560px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
                            <div style={{ fontSize: '14px', fontWeight: 700, color: 'rgba(255,255,255,0.75)' }}>
                                Store Revenue
                                <span style={{ marginLeft: '8px', fontSize: '12px', color: 'rgba(255,255,255,0.35)', fontWeight: 500 }}>{activeFilter.desc}</span>
                            </div>
                        </div>

                        <div style={{ height: '340px' }}>
                            <Line data={revenueData} options={revenueOptions} />
                        </div>
                    </div>

                    {/* Top Products */}
                    <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '24px', padding: '24px', flex: '1 1 260px', overflowY: 'auto', maxHeight: '420px' }}>
                        <div style={{ fontSize: '14px', fontWeight: 700, marginBottom: '16px', color: 'rgba(255,255,255,0.75)' }}>Top Products <StoreIcon className="inline-block w-5 h-5 mr-1 align-text-bottom" /></div>

                        {(!topProducts || topProducts.length === 0) ? (
                            <div style={{ color: 'rgba(255,255,255,0.3)', fontSize: '13px', textAlign: 'center', marginTop: '60px' }}>
                                No sales data yet.
                            </div>
                        ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                {topProducts.map((prod, i) => {
                                    const maxCount = topProducts[0].total_sold;
                                    const pct = Math.round((prod.total_sold / maxCount) * 100);
                                    return (
                                        <div key={i} style={{ padding: '12px 14px', background: 'rgba(255,255,255,0.03)', borderRadius: '12px' }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                                                <span style={{ fontSize: '13px', fontWeight: 600 }}>{prod.product_name}</span>
                                                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
                                                    <span style={{ fontSize: '13px', fontWeight: 800, color: '#10b981' }}>{prod.total_sold} sold</span>
                                                    <span style={{ fontSize: '10px', color: 'rgba(255,255,255,0.4)' }}>₱{Number(prod.total_revenue).toLocaleString()}</span>
                                                </div>
                                            </div>
                                            <div style={{ height: '4px', background: 'rgba(255,255,255,0.07)', borderRadius: '99px', overflow: 'hidden' }}>
                                                <div style={{ height: '100%', width: `${pct}%`, background: 'linear-gradient(90deg, #10b981, #059669)', borderRadius: '99px' }} />
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
}
