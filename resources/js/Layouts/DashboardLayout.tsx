import { Link, usePage } from '@inertiajs/react';
import { PropsWithChildren, useState, useEffect, useCallback } from 'react';
import { PageProps } from '@/types';
import Toast from '@/Components/Toast';
import NotificationDropdown from '@/Components/NotificationDropdown';
import { CreditCard, FolderOpen, ShoppingBag, Globe, MessageCircle, Target, ShoppingCart, FileText, BarChart, Users, Package, Settings, Palette, Banknote, Flame, AlertTriangle } from 'lucide-react';

interface DashboardLayoutProps {
    title?: string;
}

const userNavItems = [
    { category: 'Main',           label: 'Overview',        icon: '⊞',                                                                        href: '/dashboard',           routeKey: 'dashboard' },
    { category: 'Digital Brand',  label: 'Portfolio',       icon: <FolderOpen className="inline-block w-5 h-5 mr-1 align-text-bottom" />,     href: '/dashboard/portfolio',  routeKey: 'dashboard.portfolio' },
    { category: 'Digital Brand',  label: 'QR Vault',         icon: <CreditCard className="inline-block w-5 h-5 mr-1 align-text-bottom" />,     href: '/dashboard/qr-vault',   routeKey: 'dashboard.qrvault' },
    { category: 'E-Commerce',     label: 'Store',           icon: <ShoppingBag className="inline-block w-5 h-5 mr-1 align-text-bottom" />,     href: '/dashboard/store',      routeKey: 'store.index' },
    { category: 'E-Commerce',     label: 'Orders',          icon: <ShoppingCart className="inline-block w-5 h-5 mr-1 align-text-bottom" />,    href: '/dashboard/orders',     routeKey: 'dashboard.orders.index', businessOnly: true },
    { category: 'E-Commerce',     label: 'Quotes',          icon: <FileText className="inline-block w-5 h-5 mr-1 align-text-bottom" />,        href: '/dashboard/quotes',     routeKey: 'dashboard.quotes.index', businessOnly: true },
    { category: 'Network & CRM',  label: 'My Network',      icon: <Globe className="inline-block w-5 h-5 mr-1 align-text-bottom" />,           href: '/dashboard/network',    routeKey: 'network.index' },
    { category: 'Network & CRM',  label: 'Messages',        icon: <MessageCircle className="inline-block w-5 h-5 mr-1 align-text-bottom" />,    href: '/dashboard/chat',       routeKey: 'chat.index' },
    { category: 'Network & CRM',  label: 'Leads',           icon: <Target className="inline-block w-5 h-5 mr-1 align-text-bottom" />,          href: '/dashboard/leads',      routeKey: 'dashboard.leads.index', businessOnly: true },
    { category: 'Network & CRM',  label: 'Analytics',       icon: <BarChart className="inline-block w-5 h-5 mr-1 align-text-bottom" />,        href: '/dashboard/analytics',  routeKey: 'dashboard.analytics', businessOnly: true },
    { category: 'NFC Hardware',   label: 'Order NFC Card',  icon: <Package className="inline-block w-5 h-5 mr-1 align-text-bottom" />,         href: '/dashboard/card-orders', routeKey: 'dashboard.card-orders' },
    { category: 'Account',        label: 'Team',            icon: <Users className="inline-block w-5 h-5 mr-1 align-text-bottom" />,           href: '/dashboard/team',       routeKey: 'dashboard.team.index', businessOnly: true },
    { category: 'Account',        label: 'Settings',        icon: <Settings className="inline-block w-5 h-5 mr-1 align-text-bottom" />,        href: '/profile',              routeKey: 'profile.edit' },
];

const adminNavItems = [
    { category: 'Overview',             label: 'Platform Overview', icon: '⊞',                                                                        href: '/admin/dashboard',            routeKey: 'admin.dashboard' },
    { category: 'User & CRM',           label: 'Users CRM',         icon: <Users className="inline-block w-5 h-5 mr-1 align-text-bottom" />,           href: '/admin/users',                routeKey: 'admin.users.index' },
    { category: 'User & CRM',           label: 'Portfolios CRM',    icon: <FolderOpen className="inline-block w-5 h-5 mr-1 align-text-bottom" />,     href: '/admin/portfolios',           routeKey: 'admin.portfolios.index' },
    { category: 'User & CRM',           label: 'Issue Reports',     icon: <AlertTriangle className="inline-block w-5 h-5 mr-1 align-text-bottom" />, href: '/admin/reports',              routeKey: 'admin.reports.index' },
    { category: 'User & CRM',           label: 'Messages',          icon: <MessageCircle className="inline-block w-5 h-5 mr-1 align-text-bottom" />,    href: '/dashboard/chat',          routeKey: 'chat.index' },
    { category: 'Assets & Fulfillment', label: 'Portfolio Themes',  icon: <Palette className="inline-block w-5 h-5 mr-1 align-text-bottom" />,        href: '/admin/portfolio-templates',  routeKey: 'admin.portfolio-templates.index' },
    { category: 'Assets & Fulfillment', label: 'Stores & Products', icon: <ShoppingBag className="inline-block w-5 h-5 mr-1 align-text-bottom" />,     href: '/admin/stores',               routeKey: 'admin.stores.index' },
    { category: 'Assets & Fulfillment', label: 'Card Orders',       icon: <Package className="inline-block w-5 h-5 mr-1 align-text-bottom" />,         href: '/admin/card-orders',          routeKey: 'admin.card-orders.index' },
    { category: 'Assets & Fulfillment', label: 'NFC Designs',       icon: <CreditCard className="inline-block w-5 h-5 mr-1 align-text-bottom" />,      href: '/admin/nfc-designs',          routeKey: 'admin.nfc-designs.index' },
    { category: 'CMS & Marketing',      label: 'Landing Content',   icon: <Globe className="inline-block w-5 h-5 mr-1 align-text-bottom" />,           href: '/admin/landing/features',     routeKey: 'admin.landing.features.index' },
    { category: 'CMS & Marketing',      label: 'Pricing Plans',     icon: <Banknote className="inline-block w-5 h-5 mr-1 align-text-bottom" />,        href: '/admin/landing/pricing',      routeKey: 'admin.landing.pricing.index' },
    { category: 'CMS & Marketing',      label: 'Promotions',        icon: <Flame className="inline-block w-5 h-5 mr-1 align-text-bottom" />,           href: '/admin/promotions',           routeKey: 'admin.promotions.index' },
    { category: 'System',               label: 'System Settings',   icon: <Settings className="inline-block w-5 h-5 mr-1 align-text-bottom" />,        href: '/admin/settings',             routeKey: 'admin.settings.index' },
];

export default function DashboardLayout({ children, title = 'Dashboard' }: PropsWithChildren<DashboardLayoutProps>) {
    const { auth, unread_messages_count } = usePage<PageProps>().props as any;
    const user = auth.user as any;
    const unreadCount = Number(unread_messages_count || 0);
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [isMobile, setIsMobile] = useState(window.innerWidth < 769);
    const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
    const currentPath = window.location.pathname;

    useEffect(() => {
        const handleResize = () => setIsMobile(window.innerWidth < 769);
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    useEffect(() => {
        const handleToggleSidebar = () => setSidebarOpen(prev => !prev);
        window.addEventListener('toggle-sidebar', handleToggleSidebar);
        return () => window.removeEventListener('toggle-sidebar', handleToggleSidebar);
    }, []);

    useEffect(() => {
        const handleBeforeInstallPrompt = (e: any) => {
            e.preventDefault();
            setDeferredPrompt(e);
        };
        window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
        return () => window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    }, []);

    const installPWA = async () => {
        if (!deferredPrompt) return;
        deferredPrompt.prompt();
        const { outcome } = await deferredPrompt.userChoice;
        if (outcome === 'accepted') {
            setDeferredPrompt(null);
        }
    };

    const initials = user?.name
        ? user.name.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase()
        : '?';

    const baseItems = user?.system_role === 'admin' ? adminNavItems : userNavItems;
    
    const visibleItems = baseItems.filter(item => {
        if ((item as any).businessOnly) {
            // Business features should be visible to business accounts OR sub-accounts
            if (user?.account_type === 'business' || user?.parent_id) {
                // Wait, Team Management should ONLY be for parent accounts
                if ((item as any).label === 'Team' && user?.parent_id) {
                    return false;
                }
                return true;
            }
            return false;
        }
        return true;
    });

    const isActive = (href: string) => {
        if (href === '/dashboard') return currentPath === '/dashboard';
        return currentPath.startsWith(href);
    };

    return (
        <div style={{ fontFamily: "'Outfit', sans-serif", background: 'radial-gradient(ellipse at 18% 0%, rgba(109,40,217,0.22) 0%, transparent 52%), radial-gradient(ellipse at 85% 100%, rgba(79,70,229,0.1) 0%, transparent 48%), #070b1a', color: 'white', height: '100dvh', overflow: 'hidden', display: 'flex' }}>
            <Toast />
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&display=swap');
                * { box-sizing: border-box; }
                .sidebar-nav-item { display: flex; align-items: center; gap: 12px; padding: 12px 16px; border-radius: 12px; font-size: 15.5px; font-weight: 500; color: rgba(255,255,255,0.45); transition: all 0.2s ease; cursor: pointer; text-decoration: none; position: relative; border: 1px solid transparent; }
                .sidebar-nav-item:hover { background: rgba(139,92,246,0.08); color: rgba(255,255,255,0.85); border-color: rgba(139,92,246,0.12); }
                .sidebar-nav-item.active { background: linear-gradient(135deg, rgba(124,58,237,0.28), rgba(109,40,217,0.18)); color: #c4b5fd; border-color: rgba(139,92,246,0.45); box-shadow: 0 0 18px rgba(124,58,237,0.18), inset 0 0 12px rgba(124,58,237,0.06); font-weight: 600; }
                .sidebar-nav-item.active::before { content: ''; position: absolute; left: -1px; top: 20%; bottom: 20%; width: 3px; border-radius: 0 3px 3px 0; background: linear-gradient(180deg, #a78bfa, #7c3aed); box-shadow: 0 0 8px rgba(167,139,250,0.6); }
                .glass { background: rgba(139,92,246,0.06); backdrop-filter: blur(20px); border: 1px solid rgba(139,92,246,0.14); }
                .main-content { flex: 1; overflow-y: auto; }
                .top-bar { position: sticky; top: 0; z-index: 30; padding: 14px 24px; display: flex; align-items: center; justify-content: space-between; background: rgba(7,11,26,0.88); backdrop-filter: blur(24px); border-bottom: 1px solid rgba(139,92,246,0.12); box-shadow: 0 1px 0 rgba(139,92,246,0.06), 0 4px 24px rgba(0,0,0,0.25); }
                @media (max-width: 768px) { .sidebar { transform: translateX(-100%); transition: transform 0.3s cubic-bezier(0.4,0,0.2,1); position: fixed; z-index: 9999; height: 100dvh; } .sidebar.open { transform: translateX(0); } }
                @media (min-width: 769px) { .hamburger-btn { display: none !important; } }
                .sub-badge { font-size: 10px; font-weight: 700; padding: 2px 8px; border-radius: 999px; letter-spacing: 0.03em; }
                .nav-section-label { font-size: 11px; font-weight: 700; color: rgba(255,255,255,0.2); letter-spacing: 0.12em; text-transform: uppercase; padding: 0 16px; margin-bottom: 8px; }
                
                /* Custom scrollbar for smooth UI */
                ::-webkit-scrollbar { width: 5px; height: 5px; }
                ::-webkit-scrollbar-track { background: transparent; }
                ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 10px; }
                ::-webkit-scrollbar-thumb:hover { background: rgba(255,255,255,0.2); }

                /* Responsive Table CSS */
                @media (max-width: 768px) {
                    .responsive-table, .responsive-table thead, .responsive-table tbody, .responsive-table th, .responsive-table td, .responsive-table tr {
                        display: block;
                    }
                    .responsive-table thead tr {
                        position: absolute;
                        top: -9999px;
                        left: -9999px;
                    }
                    .responsive-table tr {
                        margin-bottom: 1rem;
                        border: 1px solid rgba(255,255,255,0.1);
                        border-radius: 12px;
                        background: rgba(255,255,255,0.03);
                        padding: 10px;
                    }
                    .responsive-table td {
                        border: none !important;
                        position: relative;
                        padding-left: 50% !important;
                        text-align: right !important;
                        min-height: 40px;
                        display: flex;
                        justify-content: flex-end;
                        align-items: center;
                    }
                    .responsive-table td:before {
                        position: absolute;
                        top: 50%;
                        transform: translateY(-50%);
                        left: 15px;
                        width: 45%;
                        padding-right: 10px;
                        white-space: nowrap;
                        text-align: left;
                        font-weight: 700;
                        color: rgba(255,255,255,0.5);
                        content: attr(data-label);
                    }
                }
            `}</style>

            {/* ── SIDEBAR ────────────────────────────────────────────────── */}
            <aside
                className={`sidebar ${sidebarOpen ? 'open' : ''}`}
                style={{ width: '248px', borderRight: '1px solid rgba(139,92,246,0.13)', background: 'linear-gradient(180deg, #0d1030 0%, #090d22 60%, #07091d 100%)', display: 'flex', flexDirection: 'column', flexShrink: 0, padding: '20px 12px', boxShadow: '4px 0 32px rgba(0,0,0,0.4)' }}
            >
                {/* Logo */}
                <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '6px 10px', marginBottom: '28px', textDecoration: 'none' }}>
                    <div style={{ width: '34px', height: '34px', borderRadius: '10px', background: 'linear-gradient(135deg, #8b5cf6 0%, #6d28d9 60%, #4f46e5 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: '15px', color: 'white', boxShadow: '0 4px 14px rgba(124,58,237,0.55)' }}>A</div>
                    <span style={{ fontWeight: 800, fontSize: '16px', color: 'white', letterSpacing: '-0.01em' }}>ArhiLikha</span>
                </Link>

                {/* Nav items */}
                <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '16px', overflowY: 'auto', overflowX: 'hidden', paddingRight: '4px', paddingBottom: '10px' }}>
                    {(() => {
                        const grouped = visibleItems.reduce((acc, item) => {
                            const cat = (item as any).category || 'Menu';
                            if (!acc[cat]) acc[cat] = [];
                            acc[cat].push(item);
                            return acc;
                        }, {} as Record<string, typeof visibleItems>);
                        
                        return Object.entries(grouped).map(([category, items]) => (
                            <div key={category}>
                                <div className="nav-section-label">{category}</div>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                                    {items.map(item => (
                                        <Link key={item.href} href={item.href} className={`sidebar-nav-item ${isActive(item.href) ? 'active' : ''}`} onClick={() => isMobile && setSidebarOpen(false)}>
                                            <span style={{ fontSize: '20px', lineHeight: 1, flexShrink: 0 }}>{item.icon}</span>
                                            <span>{item.label}</span>
                                            {item.label === 'Messages' && unreadCount > 0 && (
                                                <span style={{ marginLeft: 'auto', background: 'linear-gradient(135deg, #ef4444, #dc2626)', color: 'white', fontSize: '11px', fontWeight: 800, padding: '2px 8px', borderRadius: '99px', boxShadow: '0 0 10px rgba(239,68,68,0.5)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                                                    {unreadCount > 99 ? '99+' : unreadCount}
                                                </span>
                                            )}
                                        </Link>
                                    ))}
                                </div>
                            </div>
                        ));
                    })()}
                </nav>

                {/* Gradient divider */}
                <div style={{ height: '1px', background: 'linear-gradient(90deg, transparent, rgba(139,92,246,0.25), transparent)', margin: '16px 0 12px' }} />

                {/* User card */}
                <div className="glass" style={{ borderRadius: '16px', padding: '14px' }}>
                    {/* System Access status */}
                    <div style={{ marginBottom: '10px' }}>
                        {user?.has_system_access !== false
                            ? <span className="sub-badge" style={{ background: 'rgba(5,150,105,0.2)', color: '#34d399', border: '1px solid rgba(5,150,105,0.3)' }}>● Access Active</span>
                            : <span className="sub-badge" style={{ background: 'rgba(239,68,68,0.15)', color: '#f87171', border: '1px solid rgba(239,68,68,0.25)' }}>○ No Access</span>
                        }
                        {user?.account_type === 'business' && (
                            <span className="sub-badge" style={{ marginLeft: '4px', background: 'rgba(245,158,11,0.15)', color: '#fbbf24', border: '1px solid rgba(245,158,11,0.25)' }}>BIZ</span>
                        )}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
                        <div style={{ width: '38px', height: '38px', borderRadius: '11px', background: 'linear-gradient(135deg, #8b5cf6, #6d28d9)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '13px', flexShrink: 0, boxShadow: '0 4px 10px rgba(124,58,237,0.45)', overflow: 'hidden' }}>
                            {user?.avatar ? <img src={user.avatar} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : initials}
                        </div>
                        <div style={{ minWidth: 0 }}>
                            <div style={{ fontWeight: 700, fontSize: '13px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', color: 'white' }}>{user?.name}</div>
                            <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.3)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user?.email}</div>
                        </div>
                    </div>
                    {user?.username && (
                        <a
                            href={`/p/${user.username}`} target="_blank" rel="noopener noreferrer"
                            style={{ width: '100%', background: 'rgba(139,92,246,0.12)', border: '1px solid rgba(139,92,246,0.3)', borderRadius: '10px', padding: '8px', fontSize: '12px', color: '#a78bfa', cursor: 'pointer', textAlign: 'center', display: 'block', textDecoration: 'none', transition: 'all 0.2s', marginBottom: '8px', fontWeight: 600 }}
                            onMouseOver={e => { e.currentTarget.style.background = 'rgba(139,92,246,0.22)'; e.currentTarget.style.color = '#c4b5fd'; }}
                            onMouseOut={e => { e.currentTarget.style.background = 'rgba(139,92,246,0.12)'; e.currentTarget.style.color = '#a78bfa'; }}
                        >
                            View Public Profile ↗
                        </a>
                    )}
                    <Link
                        href="/logout" method="post" as="button"
                        style={{ width: '100%', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '10px', padding: '7px', fontSize: '12px', color: 'rgba(255,255,255,0.5)', cursor: 'pointer', textAlign: 'center', display: 'block', textDecoration: 'none', transition: 'all 0.2s' }}
                        onMouseOver={e => (e.currentTarget.style.color = 'white')}
                        onMouseOut={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.5)')}
                    >
                        Sign Out
                    </Link>
                </div>
            </aside>

            {/* Mobile overlay */}
            {sidebarOpen && (
                <div onClick={() => setSidebarOpen(false)} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.65)', zIndex: 9998, backdropFilter: 'blur(4px)' }} />
            )}

            {/* ── MAIN ─────────────────────────────────────────────────── */}
            <div className="main-content" style={title === 'Messages' ? { overflow: 'hidden', display: 'flex', flexDirection: 'column', height: '100dvh', maxHeight: '100dvh' } : undefined}>
                {/* Top bar */}
                <div className="top-bar" style={isMobile && title === 'Messages' ? { display: 'none' } : undefined}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        {/* Mobile hamburger */}
                        {isMobile && (
                            <button
                                className="hamburger-btn"
                                onClick={() => setSidebarOpen(!sidebarOpen)}
                                style={{ background: 'rgba(139,92,246,0.1)', border: '1px solid rgba(139,92,246,0.22)', color: '#a78bfa', cursor: 'pointer', width: '42px', height: '42px', borderRadius: '10px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s', flexShrink: 0 }}
                            >
                                <div style={{ width: '22px', height: '2px', background: 'currentColor', marginBottom: '5px', transition: 'all 0.3s', transform: sidebarOpen ? 'translateY(7px) rotate(45deg)' : 'none' }} />
                                <div style={{ width: '22px', height: '2px', background: 'currentColor', marginBottom: '5px', transition: 'all 0.3s', opacity: sidebarOpen ? 0 : 1 }} />
                                <div style={{ width: '22px', height: '2px', background: 'currentColor', transition: 'all 0.3s', transform: sidebarOpen ? 'translateY(-7px) rotate(-45deg)' : 'none' }} />
                            </button>
                        )}
                        <h1 style={{ fontWeight: 800, fontSize: '20px', margin: 0, letterSpacing: '-0.01em' }}>{title}</h1>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        {/* Top bar Message shortcut button */}
                        <Link
                            href="/dashboard/chat"
                            title="Direct Messages"
                            style={{ position: 'relative', background: 'rgba(139,92,246,0.1)', border: '1px solid rgba(139,92,246,0.25)', color: '#c4b5fd', width: '40px', height: '40px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', textDecoration: 'none', transition: 'all 0.2s' }}
                        >
                            <MessageCircle className="w-5 h-5" />
                            {unreadCount > 0 && (
                                <span style={{ position: 'absolute', top: '-4px', right: '-4px', background: '#ef4444', color: 'white', fontSize: '10px', fontWeight: 800, minWidth: '18px', height: '18px', borderRadius: '99px', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '2px solid #070b1a', boxShadow: '0 0 8px rgba(239,68,68,0.6)', padding: '0 4px' }}>
                                    {unreadCount > 99 ? '99+' : unreadCount}
                                </span>
                            )}
                        </Link>

                        <NotificationDropdown />
                        {deferredPrompt && (
                            <button onClick={installPWA} style={{ background: 'linear-gradient(135deg, #10b981, #059669)', color: 'white', border: 'none', padding: '7px 14px', borderRadius: '99px', fontSize: '12px', fontWeight: 700, cursor: 'pointer', transition: 'filter 0.2s', boxShadow: '0 4px 12px rgba(16,185,129,0.3)' }}>
                                ↓ Install App
                            </button>
                        )}
                    </div>
                </div>

                {/* Page content */}
                <div style={{
                    padding: title === 'Messages' ? '0' : (isMobile ? '16px 12px' : '28px 24px'),
                    maxWidth: '100vw',
                    overflowX: 'hidden',
                    flex: title === 'Messages' ? 1 : undefined,
                    display: title === 'Messages' ? 'flex' : undefined,
                    flexDirection: title === 'Messages' ? 'column' : undefined,
                    height: title === 'Messages' ? '100%' : undefined,
                    minHeight: 0
                }}>
                    {children}
                </div>
            </div>
        </div>
    );
}
