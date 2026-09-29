import { Link, usePage } from '@inertiajs/react';
import { PropsWithChildren, useState, useEffect, useCallback } from 'react';
import { PageProps } from '@/types';
import Toast from '@/Components/Toast';
import NotificationDropdown from '@/Components/NotificationDropdown';
import ThemeSwitcher from '@/Components/ThemeSwitcher';
import { useTheme } from '@/Contexts/ThemeContext';
import { CreditCard, FolderOpen, ShoppingBag, Globe, MessageCircle, Target, ShoppingCart, FileText, BarChart, Users, Package, Settings, Palette, Banknote, Flame, AlertTriangle, Calendar } from 'lucide-react';

interface DashboardLayoutProps {
    title?: string;
}

const userNavItems = [
    { category: 'Main',           label: 'Overview',        icon: '⊞',                                                                        href: '/dashboard',           routeKey: 'dashboard' },
    { category: 'Digital Brand',  label: 'Portfolio',       icon: <FolderOpen className="inline-block w-5 h-5 mr-1 align-text-bottom" />,     href: '/dashboard/portfolio',  routeKey: 'dashboard.portfolio' },
    { category: 'Digital Brand',  label: 'QR Vault',         icon: <CreditCard className="inline-block w-5 h-5 mr-1 align-text-bottom" />,     href: '/dashboard/qr-vault',   routeKey: 'dashboard.qrvault' },
    { category: 'E-Commerce',     label: 'Store',           icon: <ShoppingBag className="inline-block w-5 h-5 mr-1 align-text-bottom" />,     href: '/dashboard/store',      routeKey: 'store.index', businessOnly: true },
    { category: 'E-Commerce',     label: 'Orders',          icon: <ShoppingCart className="inline-block w-5 h-5 mr-1 align-text-bottom" />,    href: '/dashboard/orders',     routeKey: 'dashboard.orders.index', businessOnly: true },
    { category: 'E-Commerce',     label: 'My Purchases',    icon: <Package className="inline-block w-5 h-5 mr-1 align-text-bottom" />,         href: '/dashboard/purchases',  routeKey: 'purchases.index' },
    { category: 'E-Commerce',     label: 'Quotes',          icon: <FileText className="inline-block w-5 h-5 mr-1 align-text-bottom" />,        href: '/dashboard/quotes',     routeKey: 'dashboard.quotes.index', businessOnly: true },
    { category: 'Network & CRM',  label: 'My Network',      icon: <Globe className="inline-block w-5 h-5 mr-1 align-text-bottom" />,           href: '/dashboard/network',    routeKey: 'network.index' },
    { category: 'Network & CRM',  label: 'Messages',        icon: <MessageCircle className="inline-block w-5 h-5 mr-1 align-text-bottom" />,    href: '/dashboard/chat',       routeKey: 'chat.index' },
    { category: 'Network & CRM',  label: 'Meetings',        icon: <Calendar className="inline-block w-5 h-5 mr-1 align-text-bottom" />,         href: '/dashboard/meetings',   routeKey: 'dashboard.meetings.index' },
    { category: 'Network & CRM',  label: 'Leads',           icon: <Target className="inline-block w-5 h-5 mr-1 align-text-bottom" />,          href: '/dashboard/leads',      routeKey: 'dashboard.leads.index', businessOnly: true },
    { category: 'Network & CRM',  label: 'Analytics',       icon: <BarChart className="inline-block w-5 h-5 mr-1 align-text-bottom" />,        href: '/dashboard/analytics',  routeKey: 'dashboard.analytics' },
    { category: 'NFC Hardware',   label: 'Order NFC Card',  icon: <Package className="inline-block w-5 h-5 mr-1 align-text-bottom" />,         href: '/dashboard/card-orders', routeKey: 'dashboard.card-orders' },
    { category: 'Account',        label: 'Team',            icon: <Users className="inline-block w-5 h-5 mr-1 align-text-bottom" />,           href: '/dashboard/team',       routeKey: 'dashboard.team.index', businessOnly: true },
    { category: 'Account',        label: 'Settings',        icon: <Settings className="inline-block w-5 h-5 mr-1 align-text-bottom" />,        href: '/profile',              routeKey: 'profile.edit' },
];

const adminNavItems = [
    { category: 'Overview',      label: 'Platform Overview', icon: '⊞',                                                                        href: '/admin/dashboard',           routeKey: 'admin.dashboard' },
    { category: 'User CRM',      label: 'Users CRM',         icon: <Users className="inline-block w-5 h-5 mr-1 align-text-bottom" />,           href: '/admin/users',               routeKey: 'admin.users.index' },
    { category: 'User CRM',      label: 'Meetings',          icon: <Calendar className="inline-block w-5 h-5 mr-1 align-text-bottom" />,        href: '/admin/meetings',            routeKey: 'admin.meetings.index' },
    { category: 'User CRM',      label: 'Portfolios Review', icon: <FolderOpen className="inline-block w-5 h-5 mr-1 align-text-bottom" />,     href: '/admin/portfolios',          routeKey: 'admin.portfolios.index' },
    { category: 'User CRM',      label: 'Messages',          icon: <MessageCircle className="inline-block w-5 h-5 mr-1 align-text-bottom" />,    href: '/dashboard/chat',            routeKey: 'chat.index' },
    { category: 'Fulfillment',   label: 'Card Orders',       icon: <Package className="inline-block w-5 h-5 mr-1 align-text-bottom" />,         href: '/admin/card-orders',         routeKey: 'admin.card-orders.index' },
    { category: 'Fulfillment',   label: 'NFC Designs',       icon: <CreditCard className="inline-block w-5 h-5 mr-1 align-text-bottom" />,      href: '/admin/nfc-designs',         routeKey: 'admin.nfc-designs.index' },
    { category: 'Marketplace',   label: 'Stores & Products', icon: <ShoppingBag className="inline-block w-5 h-5 mr-1 align-text-bottom" />,     href: '/admin/stores',              routeKey: 'admin.stores.index' },
    { category: 'Marketplace',   label: 'Issue Reports',     icon: <AlertTriangle className="inline-block w-5 h-5 mr-1 align-text-bottom" />, href: '/admin/reports',             routeKey: 'admin.reports.index' },
    { category: 'CMS & Growth',  label: 'Landing Content',   icon: <Globe className="inline-block w-5 h-5 mr-1 align-text-bottom" />,           href: '/admin/landing/features',    routeKey: 'admin.landing.features.index' },
    { category: 'CMS & Growth',  label: 'Pricing Plans',     icon: <Banknote className="inline-block w-5 h-5 mr-1 align-text-bottom" />,        href: '/admin/landing/pricing',     routeKey: 'admin.landing.pricing.index' },
    { category: 'CMS & Growth',  label: 'Promotions',        icon: <Flame className="inline-block w-5 h-5 mr-1 align-text-bottom" />,           href: '/admin/promotions',          routeKey: 'admin.promotions.index' },
    { category: 'System',        label: 'System Settings',   icon: <Settings className="inline-block w-5 h-5 mr-1 align-text-bottom" />,        href: '/admin/settings',            routeKey: 'admin.settings.index' },
];

export default function DashboardLayout({ children, title = 'Dashboard' }: PropsWithChildren<DashboardLayoutProps>) {
    const { auth, unread_messages_count, platform_settings } = usePage<PageProps>().props as any;
    const user = auth.user as any;
    const { resolvedTheme } = useTheme();
    const isDark = resolvedTheme === 'dark';
    const unreadCount = Number(unread_messages_count || 0);
    const isStoreEnabled = platform_settings?.store_enabled !== false;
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
        if (!isStoreEnabled) {
            // Hide customer/seller store & orders
            if (item.category === 'E-Commerce') {
                return false;
            }
            // Hide admin stores & issue reports
            if (item.category === 'Marketplace') {
                return false;
            }
        }

        if ((item as any).businessOnly) {
            // Business features should be visible to business accounts OR sub-accounts
            if (user?.account_type === 'business' || user?.parent_id) {
                // Team Management should ONLY be for parent accounts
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

    const canvasBg = isDark
        ? 'radial-gradient(circle at 85% 0%, rgba(212,175,90,0.04) 0%, transparent 45%), radial-gradient(circle at 18% 20%, rgba(124,58,237,0.04) 0%, transparent 35%), #0D0D0F'
        : 'linear-gradient(180deg, #F5F3EE 0%, #F8F6F1 100%)';

    return (
        <div style={{ fontFamily: "'Outfit', sans-serif", background: canvasBg, color: isDark ? '#F8F7F2' : '#17171A', height: '100dvh', overflow: 'hidden', display: 'flex' }} className="theme-transition">
            <Toast />
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&display=swap');
                * { box-sizing: border-box; }
                .sidebar-nav-item { display: flex; align-items: center; gap: 12px; padding: 12px 16px; border-radius: 12px; font-size: 15px; font-weight: 500; color: #B5B1A8; transition: all 0.2s ease; cursor: pointer; text-decoration: none; position: relative; border: 1px solid transparent; }
                .sidebar-nav-item:hover { background: rgba(201,162,39,0.07); color: #F8F7F2; border-color: rgba(201,162,39,0.15); }
                .sidebar-nav-item.active { background: rgba(201,162,39,0.12); color: #F4D58D; border-color: rgba(201,162,39,0.35); box-shadow: 0 4px 20px rgba(0,0,0,0.25); font-weight: 600; }
                .sidebar-nav-item.active::before { content: ''; position: absolute; left: -1px; top: 20%; bottom: 20%; width: 3px; border-radius: 0 3px 3px 0; background: #C9A227; box-shadow: 0 0 8px rgba(201,162,39,0.6); }
                .glass { background: var(--bg-card); backdrop-filter: blur(20px); border: 1px solid var(--border-primary); }
                .main-content { flex: 1; overflow-y: auto; background-color: var(--bg-canvas); color: var(--text-primary); }
                .top-bar { position: sticky; top: 0; z-index: 30; padding: 14px 24px; display: flex; align-items: center; justify-content: space-between; background: var(--bg-topbar); backdrop-filter: blur(24px); border-bottom: 1px solid var(--border-primary); box-shadow: ${isDark ? '0 4px 24px rgba(0,0,0,0.4)' : '0 4px 20px rgba(20,20,20,0.04)'}; }
                @media (max-width: 768px) { .sidebar { transform: translateX(-100%); transition: transform 0.3s cubic-bezier(0.4,0,0.2,1); position: fixed; z-index: 9999; height: 100dvh; } .sidebar.open { transform: translateX(0); } }
                @media (min-width: 769px) { .hamburger-btn { display: none !important; } }
                .sub-badge { font-size: 10px; font-weight: 700; padding: 2px 8px; border-radius: 999px; letter-spacing: 0.03em; }
                .nav-section-label { font-size: 11px; font-weight: 700; color: #77746D; letter-spacing: 0.12em; text-transform: uppercase; padding: 0 16px; margin-bottom: 8px; }
                
                /* Custom scrollbar for smooth UI */
                ::-webkit-scrollbar { width: 5px; height: 5px; }
                ::-webkit-scrollbar-track { background: var(--scrollbar-track); }
                ::-webkit-scrollbar-thumb { background: var(--scrollbar-thumb); border-radius: 10px; }
                ::-webkit-scrollbar-thumb:hover { background: var(--scrollbar-thumb-hover); }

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
                        border: 1px solid var(--border-primary);
                        border-radius: 12px;
                        background: var(--bg-card);
                        padding: 10px;
                        box-shadow: var(--shadow-card);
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
                        color: var(--text-muted);
                        content: attr(data-label);
                    }
                }
            `}</style>

            {/* ── SIDEBAR (Intentionally Charcoal Dark across both modes) ────────── */}
            <aside
                className={`sidebar ${sidebarOpen ? 'open' : ''}`}
                style={{ width: '248px', borderRight: '1px solid #2A2A2F', background: '#151518', display: 'flex', flexDirection: 'column', flexShrink: 0, padding: '20px 12px', boxShadow: '4px 0 32px rgba(0,0,0,0.5)' }}
            >
                {/* Logo */}
                <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '6px 10px', marginBottom: '28px', textDecoration: 'none' }}>
                    <div style={{ width: '34px', height: '34px', borderRadius: '10px', background: '#1B1B1F', border: '1px solid rgba(212,175,90,0.35)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: '15px', color: '#D4AF5A', boxShadow: '0 4px 14px rgba(0,0,0,0.4)' }}>A</div>
                    <span style={{ fontWeight: 800, fontSize: '16px', color: '#F8F7F2', letterSpacing: '-0.01em' }}>ArhiLikha</span>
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
                <div style={{ height: '1px', background: 'linear-gradient(90deg, transparent, #2A2A2F, transparent)', margin: '16px 0 12px' }} />

                {/* User card */}
                <div style={{ borderRadius: '16px', padding: '14px', background: '#1B1B1F', border: '1px solid #2A2A2F' }}>
                    {/* System Access status */}
                    <div style={{ marginBottom: '10px' }}>
                        {user?.has_system_access !== false
                            ? <span className="sub-badge" style={{ background: 'rgba(52,211,153,0.12)', color: '#34D399', border: '1px solid rgba(52,211,153,0.25)' }}>● Access Active</span>
                            : <span className="sub-badge" style={{ background: 'rgba(248,113,113,0.12)', color: '#F87171', border: '1px solid rgba(248,113,113,0.25)' }}>○ No Access</span>
                        }
                        {user?.account_type === 'business' && (
                            <span className="sub-badge" style={{ marginLeft: '4px', background: 'rgba(212,175,90,0.12)', color: '#D4AF5A', border: '1px solid rgba(212,175,90,0.30)' }}>BIZ</span>
                        )}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
                        <div style={{ width: '38px', height: '38px', borderRadius: '11px', background: '#151518', border: '1px solid rgba(212,175,90,0.35)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '13px', color: '#D4AF5A', flexShrink: 0, boxShadow: '0 4px 10px rgba(0,0,0,0.3)', overflow: 'hidden' }}>
                            {user?.avatar ? <img src={user.avatar} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : initials}
                        </div>
                        <div style={{ minWidth: 0 }}>
                            <div style={{ fontWeight: 700, fontSize: '13px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', color: '#F8F7F2' }}>{user?.name}</div>
                            <div style={{ fontSize: '11px', color: '#77746D', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user?.email}</div>
                        </div>
                    </div>
                    {user?.username && (
                        <a
                            href={`/p/${user.username}`} target="_blank" rel="noopener noreferrer"
                            style={{ width: '100%', background: 'rgba(212,175,90,0.10)', border: '1px solid rgba(212,175,90,0.35)', borderRadius: '10px', padding: '8px', fontSize: '12px', color: '#D4AF5A', cursor: 'pointer', textAlign: 'center', display: 'block', textDecoration: 'none', transition: 'all 0.2s', marginBottom: '8px', fontWeight: 600 }}
                            onMouseOver={e => { e.currentTarget.style.background = 'rgba(212,175,90,0.18)'; e.currentTarget.style.color = '#F4D58D'; }}
                            onMouseOut={e => { e.currentTarget.style.background = 'rgba(212,175,90,0.10)'; e.currentTarget.style.color = '#D4AF5A'; }}
                        >
                            View Public Profile ↗
                        </a>
                    )}
                    <Link
                        href="/logout" method="post" as="button"
                        style={{ width: '100%', background: 'rgba(255,255,255,0.03)', border: '1px solid #2A2A2F', borderRadius: '10px', padding: '7px', fontSize: '12px', color: '#B5B1A8', cursor: 'pointer', textAlign: 'center', display: 'block', textDecoration: 'none', transition: 'all 0.2s' }}
                        onMouseOver={e => (e.currentTarget.style.color = '#F8F7F2')}
                        onMouseOut={e => (e.currentTarget.style.color = '#B5B1A8')}
                    >
                        Sign Out
                    </Link>
                </div>
            </aside>

            {/* Mobile overlay */}
            {sidebarOpen && (
                <div onClick={() => setSidebarOpen(false)} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', zIndex: 9998, backdropFilter: 'blur(4px)' }} />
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
                                style={{
                                    background: isDark ? '#1B1B1F' : '#FFFFFF',
                                    border: `1px solid ${isDark ? '#303036' : '#E5E1D8'}`,
                                    color: isDark ? '#D4AF5A' : '#C9A227',
                                    cursor: 'pointer',
                                    width: '42px',
                                    height: '42px',
                                    borderRadius: '10px',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    transition: 'all 0.2s',
                                    flexShrink: 0
                                }}
                            >
                                <div style={{ width: '22px', height: '2px', background: 'currentColor', marginBottom: '5px', transition: 'all 0.3s', transform: sidebarOpen ? 'translateY(7px) rotate(45deg)' : 'none' }} />
                                <div style={{ width: '22px', height: '2px', background: 'currentColor', marginBottom: '5px', transition: 'all 0.3s', opacity: sidebarOpen ? 0 : 1 }} />
                                <div style={{ width: '22px', height: '2px', background: 'currentColor', transition: 'all 0.3s', transform: sidebarOpen ? 'translateY(-7px) rotate(-45deg)' : 'none' }} />
                            </button>
                        )}
                        <h1 style={{ fontWeight: 800, fontSize: '20px', margin: 0, letterSpacing: '-0.01em', color: isDark ? '#F8F7F2' : '#17171A' }}>{title}</h1>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        {/* Top bar Message shortcut button */}
                        <Link
                            href="/dashboard/chat"
                            title="Direct Messages"
                            style={{
                                position: 'relative',
                                background: isDark ? '#1B1B1F' : '#FFFFFF',
                                border: `1px solid ${isDark ? '#303036' : '#E5E1D8'}`,
                                color: isDark ? '#D4AF5A' : '#C9A227',
                                width: '40px',
                                height: '40px',
                                borderRadius: '12px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                textDecoration: 'none',
                                transition: 'all 0.2s',
                                boxShadow: isDark ? 'none' : '0 2px 8px rgba(20,20,20,0.04)'
                            }}
                        >
                            <MessageCircle className="w-5 h-5" />
                            {unreadCount > 0 && (
                                <span style={{ position: 'absolute', top: '-4px', right: '-4px', background: '#F87171', color: '#0D0D0F', fontSize: '10px', fontWeight: 800, minWidth: '18px', height: '18px', borderRadius: '99px', display: 'flex', alignItems: 'center', justifyContent: 'center', border: `2px solid ${isDark ? '#0D0D0F' : '#FFFFFF'}`, boxShadow: '0 0 8px rgba(248,113,113,0.6)', padding: '0 4px' }}>
                                    {unreadCount > 99 ? '99+' : unreadCount}
                                </span>
                            )}
                        </Link>

                        <NotificationDropdown />

                        {/* Theme Switcher Toggle */}
                        <ThemeSwitcher />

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
