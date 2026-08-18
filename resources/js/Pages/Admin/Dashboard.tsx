import { Head, Link } from '@inertiajs/react';
import DashboardLayout from '@/Layouts/DashboardLayout';
import { Circle, AlertTriangle, Users, Building, Wifi, Eye, Save, Target, Handshake, Clipboard, ShoppingBag, Package, User } from 'lucide-react';

interface DashboardProps {
    stats: {
        total_users: number;
        personal_users: number;
        business_users: number;
        new_users_30d: number;
        nfc_active: number;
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
    };
    recent_orders: any[];
    recent_users: any[];
}

function StatCard({ icon, label, value, sub, color, href }: { icon: React.ReactNode; label: string; value: string | number; sub?: string; color?: string; href?: string }) {
    const inner = (
        <>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                <div style={{ fontSize: '26px' }}>{icon}</div>
                {sub && <div style={{ fontSize: '11px', fontWeight: 700, color: '#34d399', background: 'rgba(52,211,153,0.12)', padding: '3px 10px', borderRadius: '99px', border: '1px solid rgba(52,211,153,0.25)' }}>{sub}</div>}
            </div>
            <div style={{ fontSize: '12px', fontWeight: 700, color: 'rgba(255,255,255,0.45)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '6px' }}>{label}</div>
            <div style={{ fontSize: '34px', fontWeight: 900, color: color ?? 'white', lineHeight: 1 }}>{value}</div>
        </>
    );
    const style: React.CSSProperties = {
        background: 'rgba(255,255,255,0.03)',
        border: '1px solid rgba(255,255,255,0.08)',
        borderRadius: '20px',
        padding: '22px 24px',
        transition: 'all 0.2s',
        textDecoration: 'none',
        display: 'block',
        cursor: href ? 'pointer' : 'default',
    };
    if (href) return <Link href={href} style={style} className="stat-card-hover">{inner}</Link>;
    return <div style={style}>{inner}</div>;
}

function SectionTitle({ children }: { children: React.ReactNode }) {
    return (
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
            <div style={{ width: '4px', height: '22px', background: 'linear-gradient(180deg, #7c3aed, #db2777)', borderRadius: '4px' }} />
            <h3 style={{ fontSize: '18px', fontWeight: 800, margin: 0, color: 'white' }}>{children}</h3>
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
    const personalPct = stats.total_users > 0 ? Math.round((stats.personal_users / stats.total_users) * 100) : 0;
    const businessPct = 100 - personalPct;

    const orderFunnel = [
        { label: 'Paid',       value: stats.orders_paid,       color: '#34d399' },
        { label: 'Processing', value: stats.orders_processing,  color: '#60a5fa' },
        { label: 'Shipped',    value: stats.orders_shipped,     color: '#a78bfa' },
        { label: 'Completed',  value: stats.orders_completed,   color: '#f59e0b' },
    ];
    const maxFunnel = Math.max(...orderFunnel.map(f => f.value), 1);

    return (
        <DashboardLayout title="Platform Overview">
            <Head title="Platform Overview — Admin" />

            <style>{`
                .stat-card-hover:hover {
                    background: rgba(255,255,255,0.06) !important;
                    border-color: rgba(255,255,255,0.15) !important;
                    transform: translateY(-2px);
                    box-shadow: 0 12px 30px rgba(0,0,0,0.25);
                }
                .stat-card-hover { transition: all 0.2s !important; }
                .table-row { transition: background 0.15s; }
                .table-row:hover { background: rgba(255,255,255,0.04); }
                .section-card {
                    background: rgba(255,255,255,0.02);
                    border: 1px solid rgba(255,255,255,0.08);
                    border-radius: 20px;
                    padding: 24px;
                }
                .progress-bar {
                    height: 8px; border-radius: 99px;
                    background: rgba(255,255,255,0.07);
                    overflow: hidden; position: relative;
                }
                .progress-fill {
                    height: 100%; border-radius: 99px;
                    transition: width 1s cubic-bezier(0.4,0,0.2,1);
                }
                @media (max-width: 640px) {
                    .grid-4 { grid-template-columns: 1fr 1fr !important; }
                    .grid-3 { grid-template-columns: 1fr !important; }
                    .grid-2 { grid-template-columns: 1fr !important; }
                }
            `}</style>

            <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '32px' }}>

                {/* ── HEADER ─────────────────────────────────────────────────── */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
                    <div>
                        <h2 style={{ fontSize: '28px', fontWeight: 900, margin: '0 0 4px' }}>Platform Overview</h2>
                        <p style={{ color: 'rgba(255,255,255,0.5)', margin: 0, fontSize: '14px' }}>Real-time snapshot of ArhiLikha platform activity and performance.</p>
                    </div>
                    <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.35)', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', padding: '6px 14px', borderRadius: "99px" }}>
                        <Circle className="inline-block w-5 h-5 mr-1 align-text-bottom" /> Live data
                    </div>
                </div>

                {/* ── REVENUE KPIs ────────────────────────────────────────────── */}
                <div style={{ display: "grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px,1fr))', gap: '20px" }}>
                    <div style={{ background: 'linear-gradient(135deg, rgba(124,58,237,0.25), rgba(219,39,119,0.15))', border: '1px solid rgba(124,58,237,0.35)', borderRadius: '24px', padding: '28px', position: 'relative', overflow: 'hidden' }}>
                        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '3px', background: 'linear-gradient(90deg, #7c3aed, #db2777)' }} />
                        <div style={{ fontSize: '13px', fontWeight: 700, color: 'rgba(255,255,255,0.55)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '8px' }}>Total Revenue (All Time)</div>
                        <div style={{ fontSize: '46px', fontWeight: 900, color: '#34d399', lineHeight: 1 }}>
                            ₱{Number(financials.total_revenue).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </div>
                        <div style={{ marginTop: '12px', fontSize: '13px', color: 'rgba(255,255,255,0.4)' }}>
                            <span style={{ color: '#34d399', fontWeight: 700 }}>
                                ₱{Number(financials.card_order_revenue_30d).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </span> earned last 30 days
                        </div>
                    </div>

                    <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '24px', padding: '28px', position: 'relative', overflow: 'hidden' }}>
                        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '3px', background: 'linear-gradient(90deg, #3b82f6, #8b5cf6)' }} />
                        <div style={{ fontSize: '13px', fontWeight: 700, color: 'rgba(255,255,255,0.55)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '8px' }}>Card Order Revenue</div>
                        <div style={{ fontSize: '46px', fontWeight: 900, color: 'white', lineHeight: 1 }}>
                            ₱{Number(financials.card_order_revenue).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </div>
                        <div style={{ marginTop: '12px', fontSize: '13px', color: 'rgba(255,255,255,0.4)' }}>
                            from <span style={{ color: 'white', fontWeight: 700 }}>{stats.orders_paid}</span> paid orders
                        </div>
                    </div>

                    <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '24px', padding: '28px', position: 'relative', overflow: 'hidden' }}>
                        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '3px', background: 'linear-gradient(90deg, #f59e0b, #ef4444)' }} />
                        <div style={{ fontSize: '13px', fontWeight: 700, color: 'rgba(255,255,255,0.55)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '8px' }}>Pending Card Orders</div>
                        <div style={{ fontSize: '46px', fontWeight: 900, color: stats.orders_pending > 0 ? '#fbbf24' : 'white', lineHeight: 1 }}>
                            {stats.orders_pending}
                        </div>
                        <div style={{ marginTop: '12px', fontSize: '13px', color: 'rgba(255,255,255,0.4)' }}>
                            {stats.orders_pending > 0 ? <><AlertTriangle className="inline-block w-5 h-5 mr-1 align-text-bottom" /> Needs your attention</> : "✓ All orders processed"}
                        </div>
                    </div>

                    <Link href="/admin/reports?status=pending" style={{ background: (stats.pending_reports || 0) > 0 ? 'rgba(239,68,68,0.08)' : 'rgba(255,255,255,0.02)', border: (stats.pending_reports || 0) > 0 ? '1px solid rgba(239,68,68,0.3)' : '1px solid rgba(255,255,255,0.08)', borderRadius: '24px', padding: '28px', position: 'relative', overflow: 'hidden', textDecoration: 'none', display: 'block' }}>
                        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '3px', background: 'linear-gradient(90deg, #ef4444, #f59e0b)' }} />
                        <div style={{ fontSize: '13px', fontWeight: 700, color: 'rgba(255,255,255,0.55)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '8px' }}>Store Issue Reports</div>
                        <div style={{ fontSize: '46px', fontWeight: 900, color: (stats.pending_reports || 0) > 0 ? '#f87171' : 'white', lineHeight: 1 }}>
                            {stats.pending_reports || 0}
                        </div>
                        <div style={{ marginTop: '12px', fontSize: '13px', color: 'rgba(255,255,255,0.4)' }}>
                            {(stats.pending_reports || 0) > 0 ? <><AlertTriangle className="inline-block w-4 h-4 mr-1 align-text-bottom text-red-400" /> Pending customer issues</> : "✓ No pending customer issues"}
                        </div>
                    </Link>
                </div>

                {/* ── USER + CARD STATS ────────────────────────────────────────── */}
                <div>
                    <SectionTitle>User Statistics</SectionTitle>
                    <div className="grid-4" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}>
                        <StatCard icon={<Users className="inline-block w-5 h-5 mr-1 align-text-bottom" />} label="Total Users" value={stats.total_users} sub={`+${stats.new_users_30d} this month`} href="/admin/users" />
                        <StatCard icon={<Circle className="inline-block w-5 h-5 mr-1 align-text-bottom" />} label="Personal Accounts" value={stats.personal_users} color="#a78bfa" href="/admin/users" />
                        <StatCard icon={<Building className="inline-block w-5 h-5 mr-1 align-text-bottom" />} label="Business Accounts" value={stats.business_users} color="#60a5fa" href="/admin/users" />
                        <StatCard icon={<Wifi className="inline-block w-5 h-5 mr-1 align-text-bottom" />} label="NFC Active Cards" value={stats.nfc_active} color="#34d399" />
                    </div>
                </div>

                {/* ── ACCOUNT TYPE BREAKDOWN ──────────────────────────────────── */}
                <div className="section-card">
                    <SectionTitle>Account Type Breakdown</SectionTitle>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        <div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '13px', fontWeight: 600 }}>
                                <span style={{ color: "#a78bfa" }}><Circle className="inline-block w-5 h-5 mr-1 align-text-bottom" /> Personal</span>
                                <span>{stats.personal_users} users ({personalPct}%)</span>
                            </div>
                            <div className="progress-bar">
                                <div className="progress-fill" style={{ width: `${personalPct}%`, background: "linear-gradient(90deg, #7c3aed, #a78bfa)" }} />
                            </div>
                        </div>
                        <div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '13px', fontWeight: 600 }}>
                                <span style={{ color: "#60a5fa" }}><Circle className="inline-block w-5 h-5 mr-1 align-text-bottom" /> Business</span>
                                <span>{stats.business_users} users ({businessPct}%)</span>
                            </div>
                            <div className="progress-bar">
                                <div className="progress-fill" style={{ width: `${businessPct}%`, background: "linear-gradient(90deg, #3b82f6, #60a5fa)" }} />
                            </div>
                        </div>
                        <div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '13px', fontWeight: 600 }}>
                                <span style={{ color: "#34d399" }}><Wifi className="inline-block w-5 h-5 mr-1 align-text-bottom" /> NFC Active</span>
                                <span>{stats.nfc_active} cards ({stats.total_users > 0 ? Math.round((stats.nfc_active / stats.total_users) * 100) : 0}%)</span>
                            </div>
                            <div className="progress-bar">
                                <div className="progress-fill" style={{ width: `${stats.total_users > 0 ? (stats.nfc_active / stats.total_users) * 100 : 0}%`, background: "linear-gradient(90deg, #059669, #34d399)" }} />
                            </div>
                        </div>
                    </div>
                </div>

                {/* ── ENGAGEMENT METRICS ──────────────────────────────────────── */}
                <div>
                    <SectionTitle>Engagement Metrics</SectionTitle>
                    <div className="grid-4" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}>
                        <StatCard icon={<Eye className="inline-block w-5 h-5 mr-1 align-text-bottom" />} label="Profile Views" value={stats.profile_views.toLocaleString()} sub={`+${stats.profile_views_30d} this month`} color="#f59e0b" />
                        <StatCard icon={<Save className="inline-block w-5 h-5 mr-1 align-text-bottom" />} label="vCard Downloads" value={stats.vcard_downloads.toLocaleString()} color="#34d399" />
                        <StatCard icon={<Target className="inline-block w-5 h-5 mr-1 align-text-bottom" />} label="Leads Captured" value={stats.leads.toLocaleString()} color="#f87171" />
                        <StatCard icon={<Handshake className="inline-block w-5 h-5 mr-1 align-text-bottom" />} label="Network Connections" value={stats.connections.toLocaleString()} color="#60a5fa" />
                    </div>
                </div>

                {/* ── PLATFORM CONTENT ────────────────────────────────────────── */}
                <div>
                    <SectionTitle>Platform Content</SectionTitle>
                    <div className="grid-3" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
                        <StatCard icon={<Clipboard className="inline-block w-5 h-5 mr-1 align-text-bottom" />} label="Portfolios Published" value={stats.portfolios} color="#a78bfa" href="/admin/portfolios" />
                        <StatCard icon={<ShoppingBag className="inline-block w-5 h-5 mr-1 align-text-bottom" />} label="Products & Services" value={stats.products} color="#f59e0b" href="/admin/stores" />
                        <StatCard icon={<Package className="inline-block w-5 h-5 mr-1 align-text-bottom" />} label="Total Card Orders" value={stats.orders_total} sub={`+${stats.new_orders_30d} this month`} href="/admin/card-orders" />
                    </div>
                </div>

                {/* ── ORDER PIPELINE ──────────────────────────────────────────── */}
                <div className="section-card">
                    <SectionTitle>Order Processing Pipeline</SectionTitle>
                    <div style={{ display: "grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px,1fr))', gap: '16px" }}>
                        {orderFunnel.map((item, i) => (
                            <div key={item.label} style={{ position: 'relative' }}>
                                <div style={{ fontSize: '11px', fontWeight: 700, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '10px' }}>
                                    {i + 1}. {item.label}
                                </div>
                                <div style={{ height: '80px', background: 'rgba(255,255,255,0.04)', borderRadius: '12px', position: 'relative', overflow: 'hidden', display: 'flex', alignItems: 'flex-end' }}>
                                    <div style={{
                                        width: '100%',
                                        height: `${Math.max((item.value / maxFunnel) * 100, item.value > 0 ? 15 : 0)}%`,
                                        background: `${item.color}33`,
                                        borderTop: `3px solid ${item.color}`,
                                        borderRadius: '0 0 12px 12px',
                                        transition: 'height 1s cubic-bezier(0.4,0,0.2,1)',
                                    }} />
                                </div>
                                <div style={{ fontSize: '28px', fontWeight: 900, color: item.color, marginTop: '10px' }}>{item.value}</div>
                            </div>
                        ))}
                    </div>
                    <div style={{ marginTop: '16px', paddingTop: '16px', borderTop: '1px solid rgba(255,255,255,0.06)', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                        <Link href="/admin/card-orders" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '13px', fontWeight: 700, color: '#a78bfa', textDecoration: 'none', background: 'rgba(124,58,237,0.12)', padding: '6px 14px', borderRadius: '99px', border: '1px solid rgba(124,58,237,0.25)' }}>
                            Manage All Orders →
                        </Link>
                        {stats.orders_pending > 0 && (
                            <Link href="/admin/card-orders" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '13px', fontWeight: 700, color: '#fbbf24', textDecoration: 'none', background: 'rgba(245,158,11,0.12)', padding: '6px 14px', borderRadius: '99px', border: '1px solid rgba(245,158,11,0.25)' }}>
                                <AlertTriangle className="inline-block w-5 h-5 mr-1 align-text-bottom" /> {stats.orders_pending} pending
                            </Link>
                        )}
                    </div>
                </div>

                {/* ── RECENT ORDERS ───────────────────────────────────────────── */}
                <div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <div style={{ width: '4px', height: '22px', background: 'linear-gradient(180deg, #7c3aed, #db2777)', borderRadius: '4px' }} />
                            <h3 style={{ fontSize: '18px', fontWeight: 800, margin: 0 }}>Recent Card Orders</h3>
                        </div>
                        <Link href="/admin/card-orders" style={{ fontSize: '13px', color: '#a78bfa', textDecoration: 'none', fontWeight: 600 }}>View all →</Link>
                    </div>
                    <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '20px', overflow: 'hidden' }}>
                        <div style={{ overflowX: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '600px' }}>
                                <thead>
                                    <tr style={{ background: 'rgba(255,255,255,0.04)', borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
                                        {['User', 'Account', 'Payment', 'Order Status', 'Amount', 'Date'].map(h => (
                                            <th key={h} style={{ padding: '14px 20px', textAlign: 'left', fontSize: '11px', fontWeight: 700, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.07em', whiteSpace: 'nowrap' }}>{h}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {recent_orders.length === 0 ? (
                                        <tr><td colSpan={6} style={{ padding: '32px', textAlign: 'center', color: 'rgba(255,255,255,0.3)', fontSize: '14px' }}>No orders yet.</td></tr>
                                    ) : recent_orders.map((order, i) => {
                                        const sc = statusColors[order.status] ?? statusColors.pending;
                                        const pc = paymentColors[order.payment_status] ?? paymentColors.pending;
                                        return (
                                            <tr key={order.id} className="table-row" style={{ borderBottom: i < recent_orders.length - 1 ? '1px solid rgba(255,255,255,0.05)' : 'none' }}>
                                                <td style={{ padding: '14px 20px' }}>
                                                    <div style={{ fontWeight: 700, fontSize: '14px' }}>{order.user_name}</div>
                                                    <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)' }}>{order.user_email}</div>
                                                </td>
                                                <td style={{ padding: '14px 20px' }}>
                                                    <span style={{ fontSize: '12px', fontWeight: 700, padding: '3px 10px', borderRadius: '99px', background: order.account_type === 'business' ? 'rgba(59,130,246,0.15)' : 'rgba(139,92,246,0.15)', color: order.account_type === 'business' ? '#60a5fa' : '#a78bfa' }}>
                                                        {order.account_type === "business" ? <><Building className="inline-block w-5 h-5 mr-1 align-text-bottom" /> Business</> : <><Circle className="inline-block w-5 h-5 mr-1 align-text-bottom" /> Personal</>}
                                                    </span>
                                                </td>
                                                <td style={{ padding: "14px 20px" }}>
                                                    <span style={{ fontSize: '12px', fontWeight: 700, padding: '3px 10px', borderRadius: '99px', background: pc.bg, color: pc.color }}>
                                                        {order.payment_status}
                                                    </span>
                                                </td>
                                                <td style={{ padding: '14px 20px' }}>
                                                    <span style={{ fontSize: '12px', fontWeight: 700, padding: '3px 10px', borderRadius: '99px', background: sc.bg, color: sc.color }}>
                                                        {sc.label}
                                                    </span>
                                                </td>
                                                <td style={{ padding: '14px 20px', fontWeight: 800, color: '#34d399' }}>
                                                    ₱{Number(order.amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                                </td>
                                                <td style={{ padding: '14px 20px', fontSize: '12px', color: 'rgba(255,255,255,0.4)', whiteSpace: 'nowrap' }}>
                                                    {order.created_at}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                {/* ── RECENT USERS ────────────────────────────────────────────── */}
                <div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <div style={{ width: '4px', height: '22px', background: 'linear-gradient(180deg, #3b82f6, #06b6d4)', borderRadius: '4px' }} />
                            <h3 style={{ fontSize: '18px', fontWeight: 800, margin: 0 }}>Recently Registered Users</h3>
                        </div>
                        <Link href="/admin/users" style={{ fontSize: '13px', color: '#60a5fa', textDecoration: 'none', fontWeight: 600 }}>View all →</Link>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '14px' }}>
                        {recent_users.length === 0 ? (
                            <div style={{ color: 'rgba(255,255,255,0.3)', fontSize: '14px', gridColumn: '1/-1', textAlign: 'center', padding: '24px' }}>No users yet.</div>
                        ) : recent_users.map((user) => (
                            <Link href="/admin/users" key={user.id} style={{ display: 'flex', alignItems: 'center', gap: '14px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '16px', padding: '16px 18px', textDecoration: 'none', transition: 'all 0.2s' }} className="stat-card-hover">
                                <div style={{ width: '42px', height: '42px', borderRadius: '12px', background: user.account_type === 'business' ? 'rgba(59,130,246,0.2)' : 'rgba(124,58,237,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px', flexShrink: 0 }}>
                                    {user.account_type === "business" ? <Building className="inline-block w-5 h-5 mr-1 align-text-bottom" /> : <User className="inline-block w-5 h-5 mr-1 align-text-bottom" />}
                                </div>
                                <div style={{ flex: 1, minWidth: 0 }}>
                                    <div style={{ fontWeight: 700, fontSize: '14px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user.name}</div>
                                    <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>@{user.username} · {user.email}</div>
                                </div>
                                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '4px', flexShrink: 0 }}>
                                    <span style={{ fontSize: '11px', fontWeight: 700, padding: '2px 8px', borderRadius: '99px', background: user.account_type === 'business' ? 'rgba(59,130,246,0.15)' : 'rgba(124,58,237,0.15)', color: user.account_type === 'business' ? '#60a5fa' : '#a78bfa' }}>
                                        {user.account_type}
                                    </span>
                                    {user.nfc_active && <span style={{ fontSize: '11px', fontWeight: 700, padding: '2px 8px', borderRadius: '99px', background: 'rgba(52,211,153,0.12)', color: '#34d399' }}>NFC Active</span>}
                                    <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.3)' }}>{user.created_at}</span>
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>

            </div>
        </DashboardLayout>
    );
}
