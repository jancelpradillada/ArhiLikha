import { Link, usePage } from '@inertiajs/react';
import { PropsWithChildren, useState, useEffect, useCallback } from 'react';
import { PageProps } from '@/types';
import Toast from '@/Components/Toast';
import ErrorModal from '@/Components/ErrorModal';
import NotificationDropdown from '@/Components/NotificationDropdown';
import ThemeSwitcher from '@/Components/ThemeSwitcher';
import { useTheme } from '@/Contexts/ThemeContext';
import { LayoutDashboard, CreditCard, FolderOpen, ShoppingBag, Globe, MessageCircle, Target, ShoppingCart, FileText, BarChart, Users, Package, Settings, Palette, Banknote, Flame, AlertTriangle, Calendar, LifeBuoy, Star } from 'lucide-react';

interface DashboardLayoutProps {
    title?: string;
}

const userNavItems = [
    { category: 'Main',           label: 'Overview',        icon: <LayoutDashboard className="inline-block w-5 h-5 mr-1 align-text-bottom" />, href: '/dashboard',           routeKey: 'dashboard' },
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
    { category: 'Support & Help', label: 'Customer Support', icon: <LifeBuoy className="inline-block w-5 h-5 mr-1 align-text-bottom" />,       href: '/dashboard/chat?support=1', routeKey: 'chat.support' },
    { category: 'Account',        label: 'Team',            icon: <Users className="inline-block w-5 h-5 mr-1 align-text-bottom" />,           href: '/dashboard/team',       routeKey: 'dashboard.team.index', businessOnly: true },
    { category: 'Account',        label: 'Settings',        icon: <Settings className="inline-block w-5 h-5 mr-1 align-text-bottom" />,        href: '/profile',              routeKey: 'profile.edit' },
];

const adminNavItems = [
    { category: 'Overview',      label: 'Platform Overview', icon: <LayoutDashboard className="inline-block w-5 h-5 mr-1 align-text-bottom" />, href: '/admin/dashboard',           routeKey: 'admin.dashboard' },
    { category: 'User CRM',      label: 'Users CRM',         icon: <Users className="inline-block w-5 h-5 mr-1 align-text-bottom" />,           href: '/admin/users',               routeKey: 'admin.users.index' },
    { category: 'User CRM',      label: 'Support Inquiries', icon: <LifeBuoy className="inline-block w-5 h-5 mr-1 align-text-bottom" />,       href: '/dashboard/chat?support=1',  routeKey: 'chat.index' },
    { category: 'User CRM',      label: 'Staff CSAT Ratings', icon: <Star className="inline-block w-5 h-5 mr-1 align-text-bottom" />,          href: '/admin/support/ratings',     routeKey: 'admin.support.ratings' },
    { category: 'Fulfillment',   label: 'Card Orders',       icon: <Package className="inline-block w-5 h-5 mr-1 align-text-bottom" />,         href: '/admin/card-orders',         routeKey: 'admin.card-orders.index' },
    { category: 'Fulfillment',   label: 'NFC Designs',       icon: <CreditCard className="inline-block w-5 h-5 mr-1 align-text-bottom" />,      href: '/admin/nfc-designs',         routeKey: 'admin.nfc-designs.index' },
    { category: 'Marketplace',   label: 'Stores & Products', icon: <ShoppingBag className="inline-block w-5 h-5 mr-1 align-text-bottom" />,     href: '/admin/stores',              routeKey: 'admin.stores.index' },
    { category: 'Marketplace',   label: 'Store Orders',      icon: <ShoppingCart className="inline-block w-5 h-5 mr-1 align-text-bottom" />,  href: '/admin/store-orders',        routeKey: 'admin.store-orders.index' },
    { category: 'Marketplace',   label: 'Issue Reports',     icon: <AlertTriangle className="inline-block w-5 h-5 mr-1 align-text-bottom" />, href: '/admin/reports',             routeKey: 'admin.reports.index' },
    { category: 'CMS & Growth',  label: 'Landing Content',   icon: <Globe className="inline-block w-5 h-5 mr-1 align-text-bottom" />,           href: '/admin/landing/features',    routeKey: 'admin.landing.features.index' },
    { category: 'CMS & Growth',  label: 'Pricing Plans',     icon: <Banknote className="inline-block w-5 h-5 mr-1 align-text-bottom" />,        href: '/admin/landing/pricing',     routeKey: 'admin.landing.pricing.index' },
    { category: 'CMS & Growth',  label: 'Promotions',        icon: <Flame className="inline-block w-5 h-5 mr-1 align-text-bottom" />,           href: '/admin/promotions',          routeKey: 'admin.promotions.index' },
    { category: 'System',        label: 'System Settings',   icon: <Settings className="inline-block w-5 h-5 mr-1 align-text-bottom" />,        href: '/admin/settings',            routeKey: 'admin.settings.index' },
];

export default function DashboardLayout({ children, title = 'Dashboard' }: PropsWithChildren<DashboardLayoutProps>) {
    const { auth, unread_messages_count, platform_settings, errors, flash } = usePage<PageProps>().props as any;
    const user = auth.user as any;
    const { resolvedTheme } = useTheme();
    const isDark = resolvedTheme === 'dark';
    const unreadCount = Number(unread_messages_count || 0);
    const isStoreEnabled = platform_settings?.store_enabled !== false;
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [isMobile, setIsMobile] = useState(window.innerWidth < 769);
    const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
    const [globalErrorModal, setGlobalErrorModal] = useState<{
        isOpen: boolean;
        title?: string;
        message: string;
        details?: string[];
    }>({
        isOpen: false,
        message: '',
    });
    const currentPath = window.location.pathname;

    useEffect(() => {
        const serverError = errors?.error || flash?.error;
        if (serverError) {
            setGlobalErrorModal({
                isOpen: true,
                title: 'Action Prohibited',
                message: typeof serverError === 'string' ? serverError : String(serverError),
            });
        }
    }, [errors?.error, flash?.error]);

    useEffect(() => {
        const handleShowErrorModal = (e: any) => {
            if (e.detail?.message) {
                setGlobalErrorModal({
                    isOpen: true,
                    title: e.detail.title || 'Action Prohibited',
                    message: e.detail.message,
                    details: e.detail.details || [],
                });
            }
        };
        window.addEventListener('show-error-modal' as any, handleShowErrorModal);
        return () => window.removeEventListener('show-error-modal' as any, handleShowErrorModal);
    }, []);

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

    const baseItems = user?.system_role === 'admin'
        ? adminNavItems
        : (user?.system_role === 'staff'
            ? [
                { category: 'Support Desk', label: 'Support Inquiries', icon: <LifeBuoy className="inline-block w-5 h-5 mr-1 align-text-bottom" />, href: '/dashboard/chat?support=1', routeKey: 'chat.index' },
                ...userNavItems
              ]
            : userNavItems);
    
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
        ? 'radial-gradient(circle at 85% 0%, rgba(212,175,90,0.05) 0%, transparent 50%), #000000'
        : '#F4F1EA';

    return (
        <div style={{ fontFamily: "'Outfit', sans-serif", background: canvasBg, color: isDark ? '#FFFFFF' : '#111111', height: '100dvh', overflow: 'hidden', display: 'flex' }} className="theme-transition">
            <Toast />
            <ErrorModal
                isOpen={globalErrorModal.isOpen}
                title={globalErrorModal.title}
                message={globalErrorModal.message}
                details={globalErrorModal.details}
                onClose={() => setGlobalErrorModal(prev => ({ ...prev, isOpen: false }))}
            />
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&display=swap');
                * { box-sizing: border-box; }
                .sidebar-nav-item { display: flex; align-items: center; gap: 12px; padding: 12px 16px; border-radius: 12px; font-size: 15px; font-weight: 500; color: ${isDark ? '#8E8B82' : '#5F5D57'}; transition: all 0.2s ease; cursor: pointer; text-decoration: none; position: relative; border: 1px solid transparent; }
                .sidebar-nav-item svg { color: ${isDark ? '#8E8B82' : '#77746D'}; stroke: ${isDark ? '#8E8B82' : '#77746D'}; transition: all 0.2s ease; }
                .sidebar-nav-item:hover { background: ${isDark ? 'rgba(212,175,90,0.08)' : 'rgba(201,166,107,0.12)'}; color: ${isDark ? '#FFFFFF' : '#171717'}; border-color: ${isDark ? 'rgba(212,175,90,0.25)' : 'rgba(201,166,107,0.35)'}; }
                .sidebar-nav-item:hover svg { color: ${isDark ? '#F4D58D' : '#C9A66B'}; stroke: ${isDark ? '#F4D58D' : '#C9A66B'}; }
                .sidebar-nav-item.active { background: ${isDark ? 'rgba(212,175,90,0.14)' : 'rgba(201,166,107,0.16)'}; color: ${isDark ? '#FFFFFF' : '#171717'}; border-color: ${isDark ? 'rgba(212,175,90,0.40)' : '#C9A66B'}; box-shadow: ${isDark ? '0 4px 20px rgba(0,0,0,0.60), 0 0 15px rgba(212,175,90,0.15)' : '0 2px 10px rgba(201,166,107,0.18)'}; font-weight: 600; }
                .sidebar-nav-item.active svg { color: #D4AF5A; stroke: #D4AF5A; }
                .sidebar-nav-item.active::before { content: ''; position: absolute; left: -1px; top: 20%; bottom: 20%; width: 3px; border-radius: 0 3px 3px 0; background: #D4AF5A; box-shadow: 0 0 10px rgba(212,175,90,0.6); }
                .glass { background: var(--bg-card); backdrop-filter: blur(20px); border: 1px solid var(--border-primary); }
                .main-content { flex: 1; overflow-y: auto; background-color: var(--bg-canvas); color: var(--text-primary); }
                .top-bar { position: sticky; top: 0; z-index: 30; padding: 14px 24px; display: flex; align-items: center; justify-content: space-between; background: var(--bg-topbar); backdrop-filter: blur(24px); border-bottom: 1px solid var(--border-primary); box-shadow: ${isDark ? '0 4px 24px rgba(0,0,0,0.5)' : '0 4px 20px rgba(0,0,0,0.03)'}; }
                @media (max-width: 768px) { 
                    .sidebar { transform: translateX(-100%); transition: transform 0.3s cubic-bezier(0.4,0,0.2,1); position: fixed; z-index: 9999; height: 100dvh; } 
                    .sidebar.open { transform: translateX(0); }
                    .top-bar { padding: 10px 14px; gap: 8px; }
                }
                @media (min-width: 769px) { .hamburger-btn { display: none !important; } }
                .sub-badge { font-size: 10px; font-weight: 700; padding: 2px 8px; border-radius: 999px; letter-spacing: 0.03em; }
                .nav-section-label { font-size: 11px; font-weight: 700; color: ${isDark ? '#77746D' : '#8E8B82'}; letter-spacing: 0.14em; text-transform: uppercase; padding: 0 16px; margin-bottom: 8px; }
                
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
                        border-radius: 14px;
                        background: var(--bg-card);
                        padding: 12px 14px;
                        box-shadow: var(--shadow-card);
                    }
                    .responsive-table td {
                        border: none !important;
                        position: relative;
                        padding-left: 45% !important;
                        text-align: right !important;
                        min-height: 38px;
                        display: flex;
                        justify-content: flex-end;
                        align-items: center;
                        padding-top: 6px !important;
                        padding-bottom: 6px !important;
                    }
                    .responsive-table td:before {
                        position: absolute;
                        top: 50%;
                        transform: translateY(-50%);
                        left: 10px;
                        width: 40%;
                        padding-right: 8px;
                        white-space: nowrap;
                        text-align: left;
                        font-weight: 700;
                        font-size: 11px;
                        color: var(--text-muted);
                        content: attr(data-label);
                        overflow: hidden;
                        text-overflow: ellipsis;
                    }
                    /* Primary / Identity card header in mobile view */
                    .responsive-table td:first-child,
                    .responsive-table td[data-primary="true"] {
                        padding-left: 0 !important;
                        justify-content: flex-start !important;
                        text-align: left !important;
                        border-bottom: 1px solid var(--border-primary) !important;
                        padding-bottom: 10px !important;
                        margin-bottom: 6px !important;
                    }
                    .responsive-table td:first-child:before,
                    .responsive-table td[data-primary="true"]:before {
                        display: none !important;
                        content: '' !important;
                    }
                    /* Empty state rows or colspan cells */
                    .responsive-table td[colspan],
                    .responsive-table td.empty-state {
                        padding-left: 16px !important;
                        padding-right: 16px !important;
                        padding-top: 24px !important;
                        padding-bottom: 24px !important;
                        justify-content: center !important;
                        text-align: center !important;
                        width: 100% !important;
                    }
                    .responsive-table td[colspan]:before,
                    .responsive-table td.empty-state:before {
                        display: none !important;
                        content: '' !important;
                    }
                }
            `}</style>

            {/* ── SIDEBAR (Deep Obsidian Black & Champagne Gold Hairline) ────────── */}
            <aside
                className={`sidebar ${sidebarOpen ? 'open' : ''}`}
                style={{
                    width: '248px',
                    borderRight: isDark ? '1px solid rgba(212,175,90,0.16)' : '1px solid #DDD9D0',
                    background: isDark ? '#020203' : '#FFFFFF',
                    display: 'flex',
                    flexDirection: 'column',
                    flexShrink: 0,
                    padding: '20px 12px',
                    boxShadow: isDark ? '4px 0 32px rgba(0,0,0,0.85)' : '4px 0 24px rgba(0,0,0,0.04)',
                    transition: 'background 0.2s ease, border-color 0.2s ease'
                }}
            >
                {/* Logo */}
                <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '6px 10px', marginBottom: '28px', textDecoration: 'none' }}>
                    <div style={{ width: '34px', height: '34px', borderRadius: '10px', background: isDark ? '#050508' : '#F8F6F1', border: isDark ? '1px solid rgba(212,175,90,0.38)' : '1px solid rgba(212,175,90,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: '15px', color: '#D4AF5A', boxShadow: isDark ? '0 4px 14px rgba(0,0,0,0.8), 0 0 12px rgba(212,175,90,0.2)' : '0 2px 8px rgba(0,0,0,0.05)' }}>A</div>
                    <span style={{ fontWeight: 800, fontSize: '16px', color: isDark ? '#FFFFFF' : '#171717', letterSpacing: '-0.01em' }}>ArhiLikha</span>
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
                <div style={{ height: '1px', background: isDark ? 'linear-gradient(90deg, transparent, #292929, transparent)' : 'linear-gradient(90deg, transparent, #DDD9D0, transparent)', margin: '16px 0 12px' }} />

                {/* User card */}
                <div style={{ borderRadius: '16px', padding: '14px', background: isDark ? '#151515' : '#F8F6F1', border: isDark ? '1px solid #292929' : '1px solid #DDD9D0', transition: 'background 0.2s, border-color 0.2s' }}>
                    {/* System Access status */}
                    <div style={{ marginBottom: '10px' }}>
                        {user?.has_system_access !== false
                            ? <span className="sub-badge" style={{ background: 'rgba(201,166,107,0.10)', color: '#C9A66B', border: '1px solid rgba(201,166,107,0.25)' }}>● Access Active</span>
                            : <span className="sub-badge" style={{ background: 'rgba(239,68,68,0.10)', color: '#EF4444', border: '1px solid rgba(239,68,68,0.25)' }}>○ No Access</span>
                        }
                        {user?.account_type === 'business' && (
                            <span className="sub-badge" style={{ marginLeft: '4px', background: 'rgba(201,166,107,0.15)', color: '#C9A66B', border: '1px solid rgba(201,166,107,0.30)' }}>BIZ</span>
                        )}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
                        <div style={{ width: '38px', height: '38px', borderRadius: '11px', background: isDark ? '#111111' : '#EFECE6', border: '1px solid rgba(201,166,107,0.35)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '13px', color: '#C9A66B', flexShrink: 0, boxShadow: isDark ? '0 4px 10px rgba(0,0,0,0.3)' : '0 1px 3px rgba(0,0,0,0.06)', overflow: 'hidden' }}>
                            {user?.avatar ? <img src={user.avatar} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : initials}
                        </div>
                        <div style={{ minWidth: 0 }}>
                            <div style={{ fontWeight: 700, fontSize: '13px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', color: isDark ? '#FFFFFF' : '#171717' }}>{user?.name}</div>
                            <div style={{ fontSize: '11px', color: isDark ? '#9B9891' : '#6F6B63', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user?.email}</div>
                        </div>
                    </div>
                    {user?.username && (
                        <a
                            href={`/p/${user.username}`} target="_blank" rel="noopener noreferrer"
                            style={{ width: '100%', background: isDark ? 'rgba(212,175,90,0.10)' : 'rgba(212,175,90,0.12)', border: isDark ? '1px solid rgba(212,175,90,0.30)' : '1px solid rgba(212,175,90,0.40)', borderRadius: '10px', padding: '8px', fontSize: '12px', color: isDark ? '#F4D58D' : '#8A6D24', cursor: 'pointer', textAlign: 'center', display: 'block', textDecoration: 'none', transition: 'all 0.2s', marginBottom: '8px', fontWeight: 600 }}
                            onMouseOver={e => { e.currentTarget.style.background = isDark ? 'rgba(212,175,90,0.18)' : 'rgba(212,175,90,0.22)'; e.currentTarget.style.color = isDark ? '#FFFFFF' : '#6B5215'; }}
                            onMouseOut={e => { e.currentTarget.style.background = isDark ? 'rgba(212,175,90,0.10)' : 'rgba(212,175,90,0.12)'; e.currentTarget.style.color = isDark ? '#F4D58D' : '#8A6D24'; }}
                        >
                            View Public Profile ↗
                        </a>
                    )}
                    <Link
                        href="/logout" method="post" as="button"
                        style={{ width: '100%', background: isDark ? '#050508' : '#FFFFFF', border: isDark ? '1px solid rgba(212,175,90,0.16)' : '1px solid #DDD9D0', borderRadius: '10px', padding: '7px', fontSize: '12px', color: isDark ? '#8E8B82' : '#5F5D57', cursor: 'pointer', textAlign: 'center', display: 'block', textDecoration: 'none', transition: 'all 0.2s' }}
                        onMouseOver={e => (e.currentTarget.style.color = isDark ? '#FFFFFF' : '#171717')}
                        onMouseOut={e => (e.currentTarget.style.color = isDark ? '#8E8B82' : '#5F5D57')}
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
                    <div style={{ display: 'flex', alignItems: 'center', gap: isMobile ? '8px' : '12px', minWidth: 0, flex: 1 }}>
                        {/* Mobile hamburger */}
                        {isMobile && (
                            <button
                                className="hamburger-btn"
                                onClick={() => setSidebarOpen(!sidebarOpen)}
                                style={{
                                    background: isDark ? '#050508' : '#FFFFFF',
                                    border: `1px solid ${isDark ? 'rgba(212,175,90,0.25)' : '#DDD9D0'}`,
                                    color: isDark ? '#D4AF5A' : '#9C7A43',
                                    cursor: 'pointer',
                                    width: '38px',
                                    height: '38px',
                                    borderRadius: '10px',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    transition: 'all 0.2s',
                                    flexShrink: 0
                                }}
                            >
                                <div style={{ width: '18px', height: '2px', background: 'currentColor', marginBottom: '4px', transition: 'all 0.3s', transform: sidebarOpen ? 'translateY(6px) rotate(45deg)' : 'none' }} />
                                <div style={{ width: '18px', height: '2px', background: 'currentColor', marginBottom: '4px', transition: 'all 0.3s', opacity: sidebarOpen ? 0 : 1 }} />
                                <div style={{ width: '18px', height: '2px', background: 'currentColor', transition: 'all 0.3s', transform: sidebarOpen ? 'translateY(-6px) rotate(-45deg)' : 'none' }} />
                            </button>
                        )}
                        <h1 
                            style={{ 
                                fontWeight: 800, 
                                fontSize: isMobile ? '16px' : '20px', 
                                margin: 0, 
                                letterSpacing: '-0.01em', 
                                color: isDark ? '#FFFFFF' : '#111111',
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis'
                            }}
                            title={title}
                        >
                            {title}
                        </h1>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: isMobile ? '6px' : '10px', flexShrink: 0 }}>
                        {/* Top bar Message shortcut button */}
                        <Link
                            href="/dashboard/chat"
                            title="Direct Messages"
                            style={{
                                position: 'relative',
                                background: isDark ? '#050508' : '#FFFFFF',
                                border: `1px solid ${isDark ? 'rgba(212,175,90,0.25)' : '#DDD9D0'}`,
                                color: isDark ? '#D4AF5A' : '#9C7A43',
                                width: '40px',
                                height: '40px',
                                borderRadius: '12px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                textDecoration: 'none',
                                transition: 'all 0.2s',
                                boxShadow: isDark ? 'none' : '0 2px 8px rgba(0,0,0,0.03)'
                            }}
                        >
                            <MessageCircle className="w-5 h-5" />
                            {unreadCount > 0 && (
                                <span style={{ position: 'absolute', top: '-4px', right: '-4px', background: '#EF4444', color: '#FFFFFF', fontSize: '10px', fontWeight: 800, minWidth: '18px', height: '18px', borderRadius: '99px', display: 'flex', alignItems: 'center', justifyContent: 'center', border: `2px solid ${isDark ? '#000000' : '#FFFFFF'}`, boxShadow: '0 0 8px rgba(239,68,68,0.5)', padding: '0 4px' }}>
                                    {unreadCount > 99 ? '99+' : unreadCount}
                                </span>
                            )}
                        </Link>

                        <NotificationDropdown />

                        {/* Theme Switcher Toggle */}
                        <ThemeSwitcher />

                        {deferredPrompt && (
                            <button onClick={installPWA} style={{ background: '#D4AF5A', color: '#000000', border: 'none', padding: '7px 14px', borderRadius: '99px', fontSize: '12px', fontWeight: 700, cursor: 'pointer', transition: 'all 0.2s', boxShadow: '0 4px 12px rgba(212,175,90,0.35)' }}>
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
