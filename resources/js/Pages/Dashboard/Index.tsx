import { Head, Link, usePage } from '@inertiajs/react';
import DashboardLayout from '@/Layouts/DashboardLayout';
import { PageProps, ProfileData, PaymentMethod } from '@/types';
import { useState, useEffect } from 'react';
import { Zap, PartyPopper, Puzzle, Hand, Package, Lock, Globe, CreditCard, Target, ShoppingCart, FileText } from 'lucide-react';

interface DashboardStats {
    leads_count: number;
    network_count: number;
    nfc_active: boolean;
    has_system_access: boolean;
    account_type: 'personal' | 'business';
    orders_count: number;
    quotes_count: number;
}

interface DashboardIndexProps {
    stats: DashboardStats;
    profile_data: ProfileData;
    payment_details: PaymentMethod[];
    latest_order: any;
    recent_leads?: any[];
    recent_orders?: any[];
    recent_quotes?: any[];
    analytics_metrics?: any;
}

// ── Small stat card ──────────────────────────────────────────────────────────
function StatCard({ icon, label, value, color, href }: { icon: React.ReactNode; label: string; value: string | number; color: string; href?: string }) {
    const inner = (
        <div style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '18px', padding: '20px', transition: 'all 0.2s', cursor: href ? 'pointer' : 'default' }}
            onMouseOver={e => href && ((e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.07)')}
            onMouseOut={e => href && ((e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.04)')}
        >
            <div style={{ fontSize: '28px', marginBottom: '10px' }}>{icon}</div>
            <div style={{ fontSize: '32px', fontWeight: 800, color: 'white', lineHeight: 1, marginBottom: '4px' }}>{value}</div>
            <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.45)', fontWeight: 500 }}>{label}</div>
            <div style={{ marginTop: '10px', height: '3px', borderRadius: '99px', background: color, opacity: 0.6 }} />
        </div>
    );
    return href ? <Link href={href} style={{ textDecoration: 'none', display: 'block' }}>{inner}</Link> : inner;
}

// ── Section panel ────────────────────────────────────────────────────────────
function Panel({ title, linkLabel, linkHref, children }: { title: string; linkLabel?: string; linkHref?: string; children: React.ReactNode }) {
    return (
        <div style={{ background: 'rgba(0,0,0,0.2)', borderRadius: '14px', padding: '16px', border: '1px solid rgba(255,255,255,0.05)', display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                <span style={{ fontSize: '14px', fontWeight: 700, color: 'rgba(255,255,255,0.75)' }}>{title}</span>
                {linkLabel && linkHref && (
                    <Link href={linkHref} style={{ fontSize: '12px', color: '#a78bfa', textDecoration: 'none', fontWeight: 600 }}>{linkLabel} ↗</Link>
                )}
            </div>
            {children}
        </div>
    );
}

const STATUS_ORDER_COLORS: Record<string, string> = {
    pending:   '#fbbf24',
    paid:      '#34d399',
    shipped:   '#60a5fa',
    delivered: '#a78bfa',
    cancelled: '#f87171',
};

const STATUS_QUOTE_COLORS: Record<string, string> = {
    pending:   '#fbbf24',
    responded: '#34d399',
    closed:    '#94a3b8',
};

export default function DashboardIndex({ stats, profile_data, payment_details, latest_order, recent_leads, recent_orders, recent_quotes, analytics_metrics }: DashboardIndexProps) {
    const { auth, flash } = usePage<PageProps & { flash: any }>().props;
    const user = auth.user as any;

    const [showOnboardingToast, setShowOnboardingToast] = useState(!!(flash as any)?.onboarding_complete);
    const [showActivationToast, setShowActivationToast] = useState(!!(flash as any)?.activation_success);

    useEffect(() => {
        if (showOnboardingToast) setTimeout(() => setShowOnboardingToast(false), 5000);
        if (showActivationToast) setTimeout(() => setShowActivationToast(false), 5000);
    }, []);

    const profileCompleteness = (() => {
        let score = 0;
        if (profile_data.avatar)          score += 20;
        if (profile_data.tagline)         score += 20;
        if (profile_data.bio)             score += 15;
        if (profile_data.socials?.length) score += 25;
        if (payment_details.length)       score += 20;
        return score;
    })();

    const isComplete = profileCompleteness >= 100;

    const fmtDate = (d: string) => new Date(d).toLocaleDateString('en-PH', { month: 'short', day: 'numeric' });

    return (
        <DashboardLayout title="Overview">
            <Head title="Dashboard — ArhiLikha" />

            {/* ── SUCCESS TOASTS ─────────────────────────────────────── */}
            {(showOnboardingToast || showActivationToast) && (
                <div style={{ position: 'fixed', bottom: '28px', left: '50%', transform: 'translateX(-50%)', zIndex: 999, background: 'linear-gradient(135deg, #059669, #047857)', color: 'white', borderRadius: '16px', padding: '16px 24px', boxShadow: '0 20px 60px rgba(5,150,105,0.4)', display: 'flex', alignItems: 'center', gap: '12px', fontWeight: 700, fontSize: '14px', whiteSpace: 'nowrap' }}>
                    {showActivationToast
                        ? <><span style={{ fontSize: '20px' }}><Zap className="inline-block w-5 h-5 mr-1 align-text-bottom" /></span> Your NFC card is now LIVE! Your profile is active.</>
                        : <><span style={{ fontSize: '20px' }}><PartyPopper className="inline-block w-5 h-5 mr-1 align-text-bottom" /></span> Setup complete! Welcome to ArhiLikha.</>}
                </div>
            )}

            {/* ── PROFILE COMPLETENESS (top, hidden at 100%) ─────────── */}
            {!isComplete && (
                <div style={{ background: 'linear-gradient(135deg, rgba(124,58,237,0.12), rgba(236,72,153,0.08))', border: '1px solid rgba(124,58,237,0.25)', borderRadius: '18px', padding: '20px 24px', marginBottom: '24px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', flexWrap: 'wrap', gap: '8px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <span style={{ fontSize: '18px' }}><Puzzle className="inline-block w-5 h-5 mr-1 align-text-bottom" /></span>
                            <span style={{ fontWeight: 700, fontSize: '15px' }}>Profile Completeness</span>
                        </div>
                        <span style={{ fontSize: '22px', fontWeight: 900, background: 'linear-gradient(90deg, #7c3aed, #ec4899)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{profileCompleteness}%</span>
                    </div>
                    <div style={{ height: '8px', background: 'rgba(255,255,255,0.08)', borderRadius: '99px', overflow: 'hidden', marginBottom: '12px' }}>
                        <div style={{ height: '100%', width: `${profileCompleteness}%`, background: 'linear-gradient(90deg, #7c3aed, #ec4899)', borderRadius: '99px', transition: 'width 1s ease' }} />
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                        {[
                            { label: 'Avatar',      done: !!profile_data.avatar,            href: '/profile#avatar' },
                            { label: 'Tagline',     done: !!profile_data.tagline,           href: '/profile#tagline' },
                            { label: 'Bio',         done: !!profile_data.bio,               href: '/profile#bio' },
                            { label: 'Socials',     done: !!(profile_data.socials?.length), href: '/profile#socials' },
                            { label: 'QR Payment',  done: payment_details.length > 0,       href: '/dashboard/qr-vault' },
                        ].map(({ label, done, href }) => (
                            <Link key={label} href={done ? '#' : href}
                                style={{ fontSize: '11px', fontWeight: 600, padding: '4px 11px', borderRadius: '99px', textDecoration: 'none', transition: 'all 0.2s', cursor: done ? 'default' : 'pointer',
                                    ...(done
                                        ? { background: 'rgba(5,150,105,0.15)', color: '#34d399', border: '1px solid rgba(5,150,105,0.25)' }
                                        : { background: 'rgba(239,68,68,0.08)', color: 'rgba(255,255,255,0.5)', border: '1px solid rgba(239,68,68,0.2)' })
                                }}>
                                {done ? '✓' : '+'} {label}
                            </Link>
                        ))}
                    </div>
                </div>
            )}

            {/* ── WELCOME BANNER ─────────────────────────────────────── */}
            <div style={{ background: 'linear-gradient(135deg, rgba(124,58,237,0.15), rgba(219,39,119,0.08))', border: '1px solid rgba(124,58,237,0.2)', borderRadius: '20px', padding: '24px 28px', marginBottom: '28px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
                <div>
                    <h2 style={{ fontSize: '22px', fontWeight: 800, margin: 0, marginBottom: '4px' }}>
                        Welcome back, {user?.name?.split(' ')[0]} <Hand className="inline-block w-5 h-5 mr-1 align-text-bottom" />
                    </h2>
                    <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '14px', margin: 0 }}>
                        {stats.nfc_active
                            ? 'Your NFC card is active and live — every tap goes to your profile.'
                            : latest_order
                                ? latest_order.status === 'shipped'
                                    ? 'Your NFC card is on the way! Once it arrives, activate it here.'
                                    : 'Your NFC card order is currently ' + latest_order.status.toUpperCase() + '. We will notify you once shipped.'
                                : "You haven't ordered your physical NFC card yet."}
                    </p>
                    {!stats.nfc_active && latest_order?.status === 'shipped' && (
                        <a href="/activate" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', marginTop: '10px', background: 'rgba(124,58,237,0.2)', border: '1px solid rgba(124,58,237,0.35)', color: '#a78bfa', padding: '6px 14px', borderRadius: '99px', fontSize: '12px', fontWeight: 700, textDecoration: 'none' }}>
                            <Zap className="inline-block w-5 h-5 mr-1 align-text-bottom" /> Enter Activation Code
                        </a>
                    )}
                    {!stats.nfc_active && !latest_order && (
                        <a href="/onboarding" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', marginTop: '10px', background: 'rgba(52,211,153,0.2)', border: '1px solid rgba(52,211,153,0.35)', color: '#34d399', padding: '6px 14px', borderRadius: '99px', fontSize: '12px', fontWeight: 700, textDecoration: 'none' }}>
                            <Package className="inline-block w-5 h-5 mr-1 align-text-bottom" /> Order Your Card Now
                        </a>
                    )}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                    <div style={{ fontSize: '12px', fontWeight: 700, padding: '6px 14px', borderRadius: '99px', ...(stats.nfc_active ? { background: 'rgba(5,150,105,0.2)', color: '#34d399', border: '1px solid rgba(5,150,105,0.3)' } : { background: 'rgba(107,114,128,0.2)', color: 'rgba(255,255,255,0.4)', border: '1px solid rgba(107,114,128,0.3)' }) }}>
                        {stats.nfc_active ? '● NFC Active' : '○ NFC Inactive'}
                    </div>
                    <div style={{ fontSize: '12px', fontWeight: 700, padding: '6px 14px', borderRadius: '99px', ...(stats.has_system_access ? { background: 'rgba(5,150,105,0.2)', color: '#34d399', border: '1px solid rgba(5,150,105,0.3)' } : { background: 'rgba(239,68,68,0.15)', color: '#f87171', border: '1px solid rgba(239,68,68,0.25)' }) }}>
                        {stats.has_system_access ? '✓ System Access Active' : '✗ No System Access'}
                    </div>
                </div>
            </div>

            {!stats.has_system_access ? (
                <div style={{ textAlign: 'center', padding: '60px 24px', background: 'rgba(255,255,255,0.02)', border: '1px dashed rgba(255,255,255,0.1)', borderRadius: '24px' }}>
                    <div style={{ fontSize: '48px', marginBottom: '16px' }}><Lock className="inline-block w-5 h-5 mr-1 align-text-bottom" /></div>
                    <h3 style={{ fontSize: '24px', fontWeight: 800, margin: '0 0 12px 0' }}>Dashboard Locked</h3>
                    <p style={{ color: 'rgba(255,255,255,0.5)', maxWidth: '400px', margin: '0 auto 24px', lineHeight: 1.6 }}>
                        To unlock the full potential of ArhiLikha and access your dashboard, you need to purchase an NFC Card. If you've already ordered, please wait for admin approval.
                    </p>
                    <Link href="/dashboard/card-orders" style={{ display: 'inline-block', background: 'linear-gradient(135deg, #7c3aed, #4f46e5)', color: 'white', fontWeight: 700, padding: '12px 32px', borderRadius: '99px', textDecoration: 'none', boxShadow: '0 10px 20px rgba(124,58,237,0.3)' }}>
                        Order an NFC Card
                    </Link>
                </div>
            ) : (
                <>
                    {/* ── STAT CARDS ──────────────────────────────────────── */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '16px', marginBottom: '28px' }}>
                        <StatCard icon={<Globe className="inline-block w-5 h-5 mr-1 align-text-bottom" />} label="Network Contacts" value={stats.network_count}
                            color="linear-gradient(90deg, #7c3aed, #6d28d9)" href="/dashboard/network" />
                        <StatCard icon={<CreditCard className="inline-block w-5 h-5 mr-1 align-text-bottom" />} label="Payment Methods" value={payment_details.length}
                            color="linear-gradient(90deg, #059669, #047857)" href="/dashboard/qr-vault" />
                        {stats.account_type === "business" && (<>
                            <StatCard icon={<Target className="inline-block w-5 h-5 mr-1 align-text-bottom" />} label="Leads Captured" value={stats.leads_count}
                                color="linear-gradient(90deg, #f59e0b, #d97706)" href="/dashboard/leads" />
                            <StatCard icon={<ShoppingCart className="inline-block w-5 h-5 mr-1 align-text-bottom" />} label="Store Orders" value={stats.orders_count}
                                color="linear-gradient(90deg, #10b981, #059669)" href="/dashboard/orders" />
                            <StatCard icon={<FileText className="inline-block w-5 h-5 mr-1 align-text-bottom" />} label="Quote Requests" value={stats.quotes_count}
                                color="linear-gradient(90deg, #8b5cf6, #7c3aed)" href="/dashboard/quotes" />
                        </>)}
                    </div>

                    {/* ── PERFORMANCE OVERVIEW ────────────────────────────── */}
                    <div style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '18px', padding: '24px', marginBottom: '28px' }}>
                        <h3 style={{ fontSize: '18px', fontWeight: 700, margin: '0 0 20px 0' }}>Performance Overview</h3>

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>

                            {/* Analytics — Last 30 Days */}
                            <Panel title="Last 30 Days" linkLabel={stats.account_type === 'business' ? 'View All' : undefined} linkHref={stats.account_type === 'business' ? '/dashboard/analytics' : undefined}>
                                <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                                    {[
                                        { label: 'Profile Views',    value: analytics_metrics?.total_views || 0,     color: '#a78bfa' },
                                        { label: 'vCard Downloads',  value: analytics_metrics?.total_downloads || 0, color: '#60a5fa' },
                                        { label: 'Conversion Rate',  value: `${analytics_metrics?.conversion_rate || 0}%`, color: '#34d399' },
                                    ].map(m => (
                                        <div key={m.label} style={{ flex: 1, minWidth: '70px' }}>
                                            <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)', marginBottom: '4px' }}>{m.label}</div>
                                            <div style={{ fontSize: '22px', fontWeight: 800, color: m.color }}>{m.value}</div>
                                        </div>
                                    ))}
                                </div>
                            </Panel>

                            {/* Leads */}
                            {stats.account_type === 'business' ? (
                                <Panel title="Recent Leads" linkLabel="View All" linkHref="/dashboard/leads">
                                    {recent_leads && recent_leads.length > 0 ? (
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                            {recent_leads.map((lead: any) => (
                                                <div key={lead.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '8px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                                    <div>
                                                        <div style={{ fontSize: '13px', fontWeight: 600 }}>{lead.lead_name}</div>
                                                        <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)' }}>{lead.lead_email}</div>
                                                    </div>
                                                    <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.3)', textAlign: 'right' }}>{fmtDate(lead.created_at)}</div>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.3)', textAlign: 'center', padding: '16px 0' }}>No leads yet.</div>
                                    )}
                                </Panel>
                            ) : (
                                <div style={{ textAlign: 'center', padding: '16px', background: 'linear-gradient(135deg, rgba(245,158,11,0.1), rgba(217,119,6,0.05))', borderRadius: '14px', border: '1px dashed rgba(245,158,11,0.3)', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                                    <h4 style={{ fontSize: '15px', fontWeight: 700, margin: '0 0 6px 0', color: '#fbbf24' }}><Target className="inline-block w-5 h-5 mr-1 align-text-bottom" /> Unlock Lead Capture</h4>
                                    <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.6)', margin: '0 0 12px 0' }}>
                                        Automatically capture contact info from your profile visitors with a Business account.
                                    </p>
                                    <Link href="/pricing" style={{ display: 'inline-block', background: 'linear-gradient(135deg, #f59e0b, #d97706)', color: 'white', fontWeight: 700, fontSize: '12px', padding: '6px 16px', borderRadius: '99px', textDecoration: 'none' }}>
                                        Upgrade to Business
                                    </Link>
                                </div>
                            )}

                            {/* Store Orders */}
                            {stats.account_type === 'business' && (
                                <Panel title="Recent Orders" linkLabel="View All" linkHref="/dashboard/orders">
                                    {recent_orders && recent_orders.length > 0 ? (
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                            {recent_orders.map((order: any) => (
                                                <div key={order.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '8px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                                    <div>
                                                        <div style={{ fontSize: '13px', fontWeight: 600 }}>{order.customer_name}</div>
                                                        <div style={{ fontSize: '11px', fontWeight: 700, color: order.total > 0 ? '#34d399' : 'rgba(255,255,255,0.4)' }}>
                                                            {order.total > 0 ? `₱${Number(order.total).toLocaleString()}` : 'Quote/TBD'}
                                                        </div>
                                                    </div>
                                                    <div style={{ textAlign: 'right' }}>
                                                        <div style={{ fontSize: '10px', fontWeight: 700, padding: '2px 8px', borderRadius: '99px', marginBottom: '2px', background: `${STATUS_ORDER_COLORS[order.payment_status] ?? '#94a3b8'}22`, color: STATUS_ORDER_COLORS[order.payment_status] ?? '#94a3b8', border: `1px solid ${STATUS_ORDER_COLORS[order.payment_status] ?? '#94a3b8'}44`, textTransform: 'capitalize' }}>
                                                            {order.payment_status}
                                                        </div>
                                                        <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.3)' }}>{fmtDate(order.created_at)}</div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.3)', textAlign: 'center', padding: '16px 0' }}>No orders yet.</div>
                                    )}
                                </Panel>
                            )}

                            {/* Quote Requests */}
                            {stats.account_type === 'business' && (
                                <Panel title="Recent Quotes" linkLabel="View All" linkHref="/dashboard/quotes">
                                    {recent_quotes && recent_quotes.length > 0 ? (
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                            {recent_quotes.map((q: any) => (
                                                <div key={q.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '8px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                                    <div>
                                                        <div style={{ fontSize: '13px', fontWeight: 600 }}>{q.customer_name}</div>
                                                        {q.product && (
                                                            <div style={{ fontSize: '11px', color: "#a78bfa" }}><Package className="inline-block w-5 h-5 mr-1 align-text-bottom" /> {q.product.name}</div>
                                                        )}
                                                    </div>
                                                    <div style={{ textAlign: "right" }}>
                                                        <div style={{ fontSize: '10px', fontWeight: 700, padding: '2px 8px', borderRadius: '99px', marginBottom: '2px', background: `${STATUS_QUOTE_COLORS[q.status] ?? '#94a3b8'}22`, color: STATUS_QUOTE_COLORS[q.status] ?? '#94a3b8', border: `1px solid ${STATUS_QUOTE_COLORS[q.status] ?? '#94a3b8'}44`, textTransform: 'capitalize' }}>
                                                            {q.status}
                                                        </div>
                                                        <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.3)' }}>{fmtDate(q.created_at)}</div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.3)', textAlign: 'center', padding: '16px 0' }}>No quote requests yet.</div>
                                    )}
                                </Panel>
                            )}

                        </div>
                    </div>
                </>
            )}

        </DashboardLayout>
    );
}
