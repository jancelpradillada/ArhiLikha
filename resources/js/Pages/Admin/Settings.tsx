import { useState } from 'react';
import { Head, useForm, router } from '@inertiajs/react';
import DashboardLayout from '@/Layouts/DashboardLayout';
import FileUpload from '@/Components/FileUpload';
import { v4 as uuidv4 } from 'uuid';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Globe,
    CreditCard,
    Truck,
    ShoppingBag,
    UserCheck,
    FileText,
    ShieldAlert,
    Lock,
    Save,
    Plus,
    Trash2,
    Check,
    HelpCircle,
    AlertCircle,
    Info,
    ExternalLink,
    ShieldCheck,
    CheckCircle2,
    AlertTriangle,
    KeyRound,
    Users,
    Layers,
    Store,
    Sliders,
    Sparkles,
    Building2,
    DollarSign,
    Mail,
    Phone,
    Share2
} from 'lucide-react';

interface PaymentAccount {
    id: string;
    label: string;
    account_name: string;
    account_number: string;
    qr_image_url: string | null;
}

interface FaqItem {
    q: string;
    a: string;
}

interface AdminSettingsProps {
    settings: {
        // General
        platform_name?: string;
        platform_tagline?: string;
        support_email?: string;
        support_phone?: string;
        currency_symbol?: string;
        currency_code?: string;
        social_facebook?: string;
        social_instagram?: string;
        social_linkedin?: string;
        social_tiktok?: string;

        // Payment
        payment_accounts?: PaymentAccount[];

        // Hardware & Shipping
        card_customization_fee?: string;
        shipping_fee_metro_manila?: string;
        shipping_fee_provincial?: string;
        free_shipping_threshold?: string;
        estimated_turnaround?: string;
        card_packaging_notes?: string;

        // Store & Marketplace
        store_enabled?: boolean;
        max_products_personal?: string;
        max_products_business?: string;
        allow_cod?: boolean;
        order_cancellation_hours?: string;

        // Membership & Access
        allow_registration?: boolean;
        require_email_verification?: boolean;
        free_subscription_months?: string;
        default_account_type?: string;

        // CMS & Public Content
        landing_hero_badge?: string;
        landing_hero_title?: string;
        landing_hero_desc?: string;
        pricing_hero_title?: string;
        pricing_hero_desc?: string;
        pricing_hero_subdesc?: string;
        pricing_faq?: FaqItem[];
        offers_hero_title?: string;
        offers_hero_desc?: string;

        // Security & Operations
        maintenance_mode?: boolean;
        maintenance_message?: string;
        admin_notify_emails?: string;
    };
}

type SettingsTab = 'general' | 'payments' | 'shipping' | 'store' | 'membership' | 'cms' | 'security';

export default function AdminSettings({ settings }: AdminSettingsProps) {
    const [activeTab, setActiveTab] = useState<SettingsTab>('general');

    const handleTabSwitch = (tab: SettingsTab) => {
        setActiveTab(tab);
        if (typeof window !== 'undefined' && window.innerWidth < 1024) {
            setTimeout(() => {
                const pane = document.getElementById('settings-content-pane');
                if (pane) {
                    pane.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
            }, 80);
        }
    };

    // ── 1. General & Brand Form ─────────────────────────────────────────────
    const { 
        data: generalData, 
        setData: setGeneralData, 
        patch: patchGeneral, 
        processing: generalProcessing, 
        recentlySuccessful: generalSaved,
        errors: generalErrors 
    } = useForm({
        platform_name: settings.platform_name || 'ArhiLikha',
        platform_tagline: settings.platform_tagline || '',
        support_email: settings.support_email || '',
        support_phone: settings.support_phone || '',
        currency_symbol: settings.currency_symbol || '₱',
        currency_code: settings.currency_code || 'PHP',
        social_facebook: settings.social_facebook || '',
        social_instagram: settings.social_instagram || '',
        social_linkedin: settings.social_linkedin || '',
        social_tiktok: settings.social_tiktok || '',
    });

    const handleGeneralSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        patchGeneral('/admin/settings', { preserveScroll: true });
    };

    // ── 2. Payment Accounts State ────────────────────────────────────────────
    const [paymentAccounts, setPaymentAccounts] = useState<PaymentAccount[]>(
        (settings.payment_accounts || []).map((a: any) => ({ ...a, qr_image_url: a.qr_image_url || null }))
    );
    const [savingPayments, setSavingPayments] = useState(false);
    const [paymentsSaved, setPaymentsSaved] = useState(false);

    const addPaymentAccount = () => {
        setPaymentAccounts(prev => [
            ...prev,
            {
                id: uuidv4(),
                label: '',
                account_name: '',
                account_number: '',
                qr_image_url: null,
            }
        ]);
    };

    const updatePaymentAccount = (id: string, field: keyof PaymentAccount, value: string | null) => {
        setPaymentAccounts(prev => prev.map(a => a.id === id ? { ...a, [field]: value } : a));
    };

    const removePaymentAccount = (id: string) => {
        setPaymentAccounts(prev => prev.filter(a => a.id !== id));
    };

    const savePaymentAccounts = (e: React.FormEvent) => {
        e.preventDefault();
        setSavingPayments(true);
        router.patch(
            '/admin/settings',
            { payment_accounts: paymentAccounts as any },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setSavingPayments(false);
                    setPaymentsSaved(true);
                    setTimeout(() => setPaymentsSaved(false), 3000);
                },
                onError: () => setSavingPayments(false),
            }
        );
    };

    // ── 3. Hardware & Shipping Form ─────────────────────────────────────────
    const { 
        data: shippingData, 
        setData: setShippingData, 
        patch: patchShipping, 
        processing: shippingProcessing, 
        recentlySuccessful: shippingSaved,
        errors: shippingErrors 
    } = useForm({
        card_customization_fee: settings.card_customization_fee || '150',
        shipping_fee_metro_manila: settings.shipping_fee_metro_manila || '100',
        shipping_fee_provincial: settings.shipping_fee_provincial || '180',
        free_shipping_threshold: settings.free_shipping_threshold || '2000',
        estimated_turnaround: settings.estimated_turnaround || '3–5 Business Days',
        card_packaging_notes: settings.card_packaging_notes || '',
    });

    const handleShippingSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        patchShipping('/admin/settings', { preserveScroll: true });
    };

    // ── 4. Store & Marketplace Form ─────────────────────────────────────────
    const { 
        data: storeData, 
        setData: setStoreData, 
        patch: patchStore, 
        processing: storeProcessing, 
        recentlySuccessful: storeSaved,
        errors: storeErrors 
    } = useForm({
        store_enabled: settings.store_enabled ?? true,
        max_products_personal: settings.max_products_personal || '10',
        max_products_business: settings.max_products_business || '100',
        allow_cod: settings.allow_cod ?? true,
        order_cancellation_hours: settings.order_cancellation_hours || '24',
    });

    const handleStoreSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        patchStore('/admin/settings', { preserveScroll: true });
    };

    // ── 5. Membership & Access Form ─────────────────────────────────────────
    const { 
        data: accessData, 
        setData: setAccessData, 
        patch: patchAccess, 
        processing: accessProcessing, 
        recentlySuccessful: accessSaved,
        errors: accessErrors 
    } = useForm({
        allow_registration: settings.allow_registration ?? true,
        require_email_verification: settings.require_email_verification ?? false,
        free_subscription_months: settings.free_subscription_months || '2',
        default_account_type: settings.default_account_type || 'personal',
    });

    const handleAccessSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        patchAccess('/admin/settings', { preserveScroll: true });
    };

    // ── 6. CMS & Landing Page Form ──────────────────────────────────────────
    const { 
        data: cmsData, 
        setData: setCmsData, 
        patch: patchCms, 
        processing: cmsProcessing, 
        recentlySuccessful: cmsSaved,
        errors: cmsErrors 
    } = useForm({
        landing_hero_badge: settings.landing_hero_badge || '',
        landing_hero_title: settings.landing_hero_title || '',
        landing_hero_desc: settings.landing_hero_desc || '',
        pricing_hero_title: settings.pricing_hero_title || '',
        pricing_hero_desc: settings.pricing_hero_desc || '',
        pricing_hero_subdesc: settings.pricing_hero_subdesc || '',
        pricing_faq: settings.pricing_faq || [],
        offers_hero_title: settings.offers_hero_title || '',
        offers_hero_desc: settings.offers_hero_desc || '',
    });

    const handleCmsSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        patchCms('/admin/settings', { preserveScroll: true });
    };

    const addFaqItem = () => {
        setCmsData('pricing_faq', [...cmsData.pricing_faq, { q: '', a: '' }]);
    };

    const updateFaqItem = (idx: number, field: 'q' | 'a', value: string) => {
        const updated = [...cmsData.pricing_faq];
        updated[idx][field] = value;
        setCmsData('pricing_faq', updated);
    };

    const removeFaqItem = (idx: number) => {
        setCmsData('pricing_faq', cmsData.pricing_faq.filter((_, i) => i !== idx));
    };

    // ── 7. Security & Operations Form ───────────────────────────────────────
    const { 
        data: securityData, 
        setData: setSecurityData, 
        patch: patchSecurity, 
        processing: securityProcessing, 
        recentlySuccessful: securitySaved,
        errors: securityErrors 
    } = useForm({
        maintenance_mode: settings.maintenance_mode ?? false,
        maintenance_message: settings.maintenance_message || '',
        admin_notify_emails: settings.admin_notify_emails || '',
    });

    const handleSecuritySubmit = (e: React.FormEvent) => {
        e.preventDefault();
        patchSecurity('/admin/settings', { preserveScroll: true });
    };

    // ── 8. Admin Password Change Form ───────────────────────────────────────
    const { 
        data: passwordData, 
        setData: setPasswordData, 
        patch: patchPassword, 
        processing: passwordProcessing, 
        recentlySuccessful: passwordSaved, 
        reset: passwordReset, 
        errors: passwordErrors 
    } = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    const handlePasswordSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        patchPassword('/admin/settings', {
            preserveScroll: true,
            onSuccess: () => passwordReset(),
        });
    };

    // Navigation Category Items
    const tabList: { key: SettingsTab; label: string; desc: string; icon: any; badge?: string; badgeColor?: string }[] = [
        { key: 'general', label: 'General & Brand', desc: 'Identity, contacts, currency & socials', icon: Globe },
        { key: 'payments', label: 'Payment Accounts', desc: 'GCash, Maya, Bank QR receiving accounts', icon: CreditCard, badge: `${paymentAccounts.length}` },
        { key: 'shipping', label: 'Hardware & Logistics', desc: 'Courier rates, regions & free thresholds', icon: Truck },
        { key: 'store', label: 'Marketplace & Store', desc: 'E-commerce toggles, quotas & policies', icon: ShoppingBag },
        { key: 'membership', label: 'Access & Registration', desc: 'Signups, verification & default tiers', icon: UserCheck },
        { key: 'cms', label: 'CMS & Landing Page', desc: 'Hero headlines, value copy & FAQ items', icon: FileText },
        {
            key: 'security',
            label: 'Security & Operations',
            desc: 'Maintenance mode & admin credentials',
            icon: ShieldAlert,
            badge: securityData.maintenance_mode ? 'ACTIVE' : undefined,
            badgeColor: '#ef4444'
        },
    ];

    return (
        <DashboardLayout title="System Settings">
            <Head title="System Platform Settings — Super Admin" />

            <div className="max-w-7xl mx-auto space-y-6 pb-20">

                {/* ── HERO BANNER ────────────────────────────────────────── */}
                <div className="relative overflow-hidden rounded-3xl t-bg-card border t-border p-6 sm:p-8 shadow-xl">
                    <div className="absolute top-0 right-1/4 w-80 h-80 bg-[#D4AF5A]/8 rounded-full blur-3xl pointer-events-none" />
                    <div className="absolute bottom-0 left-1/4 w-80 h-80 bg-[#7C3AED]/8 rounded-full blur-3xl pointer-events-none" />

                    <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                        <div>
                            <div className="flex flex-wrap items-center gap-2 mb-3">
                                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#D4AF5A]/10 border border-[#D4AF5A]/25 text-[#D4AF5A] text-xs font-bold tracking-wider uppercase">
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                                    <span>Platform Governance &amp; Core Configuration</span>
                                </div>

                                {securityData.maintenance_mode && (
                                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/15 border border-rose-500/35 text-rose-400 text-xs font-bold uppercase tracking-wider animate-pulse">
                                        <AlertTriangle className="w-3.5 h-3.5" />
                                        <span>Maintenance Mode Active</span>
                                    </div>
                                )}
                            </div>

                            <h1 className="text-2xl sm:text-3xl font-black t-text-primary tracking-tight flex items-center gap-3">
                                <span>System &amp; Platform Settings</span>
                                <Sliders className="w-6 h-6 text-[#D4AF5A]" />
                            </h1>

                            <p className="t-text-secondary text-sm mt-1 max-w-2xl leading-relaxed">
                                Authorize platform parameters, official checkout e-wallets, courier fulfillment rates, marketplace policies, and operational security.
                            </p>
                        </div>
                    </div>
                </div>

                {/* ── DUAL PANE LAYOUT: NAVIGATION RAIL + CONTENT PANE ──── */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">

                    {/* LEFT NAVIGATION RAIL (lg:col-span-4) */}
                    <div className="lg:col-span-4 rounded-3xl t-bg-card border t-border p-3 shadow-xl space-y-1.5 lg:sticky lg:top-6">
                        <div className="px-4 py-2 text-[10px] font-extrabold uppercase tracking-wider t-text-muted">
                            Configuration Modules
                        </div>

                        {tabList.map(tab => {
                            const Icon = tab.icon;
                            const isActive = activeTab === tab.key;

                            return (
                                <button
                                    key={tab.key}
                                    type="button"
                                    onClick={() => handleTabSwitch(tab.key)}
                                    className={`w-full p-3.5 rounded-2xl transition-all flex items-center gap-3.5 text-left cursor-pointer group ${
                                        isActive
                                            ? 'bg-[#D4AF5A] text-[#0D0D0F] shadow-md shadow-[#D4AF5A]/15 font-bold'
                                            : 't-text-secondary hover:t-text-primary hover:t-bg-surface border border-transparent'
                                    }`}
                                >
                                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-all ${
                                        isActive
                                            ? 'bg-[#0D0D0F]/15 text-[#0D0D0F]'
                                            : 't-bg-surface text-[#D4AF5A] group-hover:bg-[#D4AF5A]/10 group-hover:text-[#D4AF5A]'
                                    }`}>
                                        <Icon className="w-4 h-4" />
                                    </div>

                                    <div className="flex-1 min-w-0">
                                        <div className="text-xs font-extrabold flex items-center justify-between">
                                            <span className="truncate">{tab.label}</span>
                                            {tab.badge && (
                                                <span className={`px-2 py-0.5 rounded-md text-[10px] font-black ${
                                                    isActive
                                                        ? 'bg-[#0D0D0F] text-[#D4AF5A]'
                                                        : tab.badgeColor ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30' : 't-bg-surface t-text-muted border t-border'
                                                }`}>
                                                    {tab.badge}
                                                </span>
                                            )}
                                        </div>
                                        <div className={`text-[11px] truncate mt-0.5 ${
                                            isActive ? 'text-[#0D0D0F]/80 font-medium' : 't-text-muted'
                                        }`}>
                                            {tab.desc}
                                        </div>
                                    </div>
                                </button>
                            );
                        })}
                    </div>

                    {/* RIGHT CONFIGURATION PANE (lg:col-span-8) */}
                    <div id="settings-content-pane" className="lg:col-span-8 scroll-mt-20">
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={activeTab}
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -8 }}
                                transition={{ duration: 0.18, ease: 'easeOut' }}
                            >

                                {/* ── TAB 1: GENERAL & BRAND ─────────────────────────── */}
                                {activeTab === 'general' && (
                                    <form onSubmit={handleGeneralSubmit} className="rounded-3xl t-bg-card border t-border p-6 sm:p-8 shadow-xl space-y-6">
                                        <div className="border-b t-border pb-4 flex items-center justify-between">
                                            <div>
                                                <h3 className="text-lg font-extrabold t-text-primary flex items-center gap-2">
                                                    <Globe className="w-5 h-5 text-[#D4AF5A]" />
                                                    <span>General Brand &amp; Contact Settings</span>
                                                </h3>
                                                <p className="text-xs t-text-muted mt-1">
                                                    Global brand identity, customer support coordinates, and default monetary currency symbols.
                                                </p>
                                            </div>

                                            {generalSaved && (
                                                <span className="text-xs font-bold text-emerald-400 flex items-center gap-1.5 animate-pulse">
                                                    <CheckCircle2 className="w-4 h-4" /> Saved
                                                </span>
                                            )}
                                        </div>

                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                            <div className="space-y-1.5">
                                                <label className="text-xs font-semibold t-text-secondary block">Platform Name *</label>
                                                <input
                                                    type="text"
                                                    value={generalData.platform_name}
                                                    onChange={e => setGeneralData('platform_name', e.target.value)}
                                                    required
                                                    className="w-full t-bg-surface border t-border focus:border-[#D4AF5A] rounded-2xl px-4 py-2.5 text-sm t-text-primary focus:outline-none focus:ring-1 focus:ring-[#D4AF5A] transition-all font-medium placeholder:t-text-muted"
                                                />
                                                <p className="text-[11px] t-text-muted">Brand name displayed in page titles, navigation, and transactional emails.</p>
                                                {generalErrors.platform_name && <p className="text-xs text-rose-400 mt-1">{generalErrors.platform_name}</p>}
                                            </div>

                                            <div className="space-y-1.5">
                                                <label className="text-xs font-semibold t-text-secondary block">Platform Tagline</label>
                                                <input
                                                    type="text"
                                                    value={generalData.platform_tagline}
                                                    onChange={e => setGeneralData('platform_tagline', e.target.value)}
                                                    className="w-full t-bg-surface border t-border focus:border-[#D4AF5A] rounded-2xl px-4 py-2.5 text-sm t-text-primary focus:outline-none focus:ring-1 focus:ring-[#D4AF5A] transition-all font-medium placeholder:t-text-muted"
                                                />
                                                <p className="text-[11px] t-text-muted">Marketing tagline displayed on search previews and hero headings.</p>
                                            </div>

                                            <div className="space-y-1.5">
                                                <label className="text-xs font-semibold t-text-secondary block">Support Email</label>
                                                <input
                                                    type="email"
                                                    value={generalData.support_email}
                                                    onChange={e => setGeneralData('support_email', e.target.value)}
                                                    className="w-full t-bg-surface border t-border focus:border-[#D4AF5A] rounded-2xl px-4 py-2.5 text-sm t-text-primary focus:outline-none focus:ring-1 focus:ring-[#D4AF5A] transition-all font-medium placeholder:t-text-muted"
                                                />
                                            </div>

                                            <div className="space-y-1.5">
                                                <label className="text-xs font-semibold t-text-secondary block">Support Hotline / Phone</label>
                                                <input
                                                    type="text"
                                                    value={generalData.support_phone}
                                                    onChange={e => setGeneralData('support_phone', e.target.value)}
                                                    className="w-full t-bg-surface border t-border focus:border-[#D4AF5A] rounded-2xl px-4 py-2.5 text-sm t-text-primary focus:outline-none focus:ring-1 focus:ring-[#D4AF5A] transition-all font-medium placeholder:t-text-muted"
                                                />
                                            </div>

                                            <div className="space-y-1.5">
                                                <label className="text-xs font-semibold t-text-secondary block">Currency Symbol</label>
                                                <input
                                                    type="text"
                                                    value={generalData.currency_symbol}
                                                    onChange={e => setGeneralData('currency_symbol', e.target.value)}
                                                    className="w-full t-bg-surface border t-border focus:border-[#D4AF5A] rounded-2xl px-4 py-2.5 text-sm t-text-primary focus:outline-none focus:ring-1 focus:ring-[#D4AF5A] transition-all font-mono font-bold"
                                                />
                                            </div>

                                            <div className="space-y-1.5">
                                                <label className="text-xs font-semibold t-text-secondary block">ISO Currency Code</label>
                                                <input
                                                    type="text"
                                                    value={generalData.currency_code}
                                                    onChange={e => setGeneralData('currency_code', e.target.value)}
                                                    className="w-full t-bg-surface border t-border focus:border-[#D4AF5A] rounded-2xl px-4 py-2.5 text-sm t-text-primary focus:outline-none focus:ring-1 focus:ring-[#D4AF5A] transition-all font-mono font-bold"
                                                />
                                            </div>
                                        </div>

                                        {/* Social Links Sub-section */}
                                        <div className="pt-5 border-t t-border space-y-4">
                                            <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#D4AF5A] flex items-center gap-1.5">
                                                <Share2 className="w-3.5 h-3.5" />
                                                <span>Official Social Profiles &amp; Channels</span>
                                            </h4>

                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                <div className="space-y-1">
                                                    <label className="text-xs t-text-secondary block">Facebook Page</label>
                                                    <input
                                                        type="url"
                                                        value={generalData.social_facebook}
                                                        onChange={e => setGeneralData('social_facebook', e.target.value)}
                                                        placeholder="https://facebook.com/arhilikhaph"
                                                        className="w-full t-bg-surface border t-border rounded-xl px-3.5 py-2 text-xs t-text-primary focus:outline-none focus:border-[#D4AF5A] font-mono"
                                                    />
                                                </div>
                                                <div className="space-y-1">
                                                    <label className="text-xs t-text-secondary block">Instagram Profile</label>
                                                    <input
                                                        type="url"
                                                        value={generalData.social_instagram}
                                                        onChange={e => setGeneralData('social_instagram', e.target.value)}
                                                        placeholder="https://instagram.com/arhilikhaph"
                                                        className="w-full t-bg-surface border t-border rounded-xl px-3.5 py-2 text-xs t-text-primary focus:outline-none focus:border-[#D4AF5A] font-mono"
                                                    />
                                                </div>
                                                <div className="space-y-1">
                                                    <label className="text-xs t-text-secondary block">LinkedIn Organization</label>
                                                    <input
                                                        type="url"
                                                        value={generalData.social_linkedin}
                                                        onChange={e => setGeneralData('social_linkedin', e.target.value)}
                                                        placeholder="https://linkedin.com/company/arhilikhaph"
                                                        className="w-full t-bg-surface border t-border rounded-xl px-3.5 py-2 text-xs t-text-primary focus:outline-none focus:border-[#D4AF5A] font-mono"
                                                    />
                                                </div>
                                                <div className="space-y-1">
                                                    <label className="text-xs t-text-secondary block">TikTok Account</label>
                                                    <input
                                                        type="url"
                                                        value={generalData.social_tiktok}
                                                        onChange={e => setGeneralData('social_tiktok', e.target.value)}
                                                        placeholder="https://tiktok.com/@arhilikhaph"
                                                        className="w-full t-bg-surface border t-border rounded-xl px-3.5 py-2 text-xs t-text-primary focus:outline-none focus:border-[#D4AF5A] font-mono"
                                                    />
                                                </div>
                                            </div>
                                        </div>

                                        <div className="pt-4 border-t t-border flex items-center justify-end">
                                            <button
                                                type="submit"
                                                disabled={generalProcessing}
                                                className="px-6 py-2.5 rounded-xl bg-[#D4AF5A] hover:bg-[#F4D58D] text-[#0D0D0F] text-xs font-bold shadow-md shadow-[#D4AF5A]/15 transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
                                            >
                                                <Save className="w-4 h-4" />
                                                <span>{generalProcessing ? 'Saving Brand Settings...' : 'Save General Settings'}</span>
                                            </button>
                                        </div>
                                    </form>
                                )}

                                {/* ── TAB 2: PAYMENT ACCOUNTS ────────────────────────── */}
                                {activeTab === 'payments' && (
                                    <form onSubmit={savePaymentAccounts} className="rounded-3xl t-bg-card border t-border p-6 sm:p-8 shadow-xl space-y-6">
                                        <div className="border-b t-border pb-4 flex items-center justify-between">
                                            <div>
                                                <h3 className="text-lg font-extrabold t-text-primary flex items-center gap-2">
                                                    <CreditCard className="w-5 h-5 text-[#D4AF5A]" />
                                                    <span>Official Payment Receiving Accounts</span>
                                                </h3>
                                                <p className="text-xs t-text-muted mt-1">
                                                    Add GCash, Maya, and Bank QR Ph receiving accounts for card checkout verification.
                                                </p>
                                            </div>

                                            <div className="flex items-center gap-2">
                                                {paymentsSaved && (
                                                    <span className="text-xs font-bold text-emerald-400 flex items-center gap-1 animate-pulse">
                                                        <CheckCircle2 className="w-4 h-4" /> Saved
                                                    </span>
                                                )}
                                                <button
                                                    type="button"
                                                    onClick={addPaymentAccount}
                                                    className="px-4 py-2 rounded-xl bg-[#D4AF5A]/10 hover:bg-[#D4AF5A]/20 border border-[#D4AF5A]/30 text-[#D4AF5A] text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                                                >
                                                    <Plus className="w-3.5 h-3.5 stroke-[3]" />
                                                    <span>Add Account</span>
                                                </button>
                                            </div>
                                        </div>

                                        <div className="space-y-4">
                                            {paymentAccounts.length === 0 ? (
                                                <div className="p-8 rounded-2xl border border-dashed t-border text-center t-text-muted text-xs">
                                                    No receiving payment accounts configured. Click "+ Add Account" above to add one.
                                                </div>
                                            ) : (
                                                paymentAccounts.map((account, idx) => (
                                                    <div key={account.id} className="p-5 rounded-2xl t-bg-surface border t-border space-y-4">
                                                        <div className="flex items-center justify-between">
                                                            <div className="flex items-center gap-2">
                                                                <span className="w-6 h-6 rounded-lg bg-[#D4AF5A]/15 text-[#D4AF5A] flex items-center justify-center font-mono font-bold text-xs">
                                                                    {idx + 1}
                                                                </span>
                                                                <span className="text-xs font-extrabold t-text-primary">
                                                                    {account.label || 'New Payment Account'}
                                                                </span>
                                                            </div>
                                                            <button
                                                                type="button"
                                                                onClick={() => removePaymentAccount(account.id)}
                                                                className="px-2.5 py-1 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 text-xs font-bold flex items-center gap-1 transition-all cursor-pointer"
                                                            >
                                                                <Trash2 className="w-3 h-3" />
                                                                <span>Remove</span>
                                                            </button>
                                                        </div>

                                                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                                            <div className="space-y-1">
                                                                <label className="text-[11px] t-text-secondary block">Method Label (e.g. GCash, Maya, BDO)</label>
                                                                <input
                                                                    type="text"
                                                                    value={account.label}
                                                                    onChange={e => updatePaymentAccount(account.id, 'label', e.target.value)}
                                                                    required
                                                                    className="w-full t-bg-card border t-border rounded-xl px-3 py-2 text-xs t-text-primary focus:outline-none focus:border-[#D4AF5A] font-semibold"
                                                                />
                                                            </div>

                                                            <div className="space-y-1">
                                                                <label className="text-[11px] t-text-secondary block">Beneficiary Name</label>
                                                                <input
                                                                    type="text"
                                                                    value={account.account_name}
                                                                    onChange={e => updatePaymentAccount(account.id, 'account_name', e.target.value)}
                                                                    required
                                                                    className="w-full t-bg-card border t-border rounded-xl px-3 py-2 text-xs t-text-primary focus:outline-none focus:border-[#D4AF5A] font-semibold"
                                                                />
                                                            </div>

                                                            <div className="space-y-1">
                                                                <label className="text-[11px] t-text-secondary block">Account Number / Phone</label>
                                                                <input
                                                                    type="text"
                                                                    value={account.account_number}
                                                                    onChange={e => updatePaymentAccount(account.id, 'account_number', e.target.value)}
                                                                    required
                                                                    className="w-full t-bg-card border t-border rounded-xl px-3 py-2 text-xs t-text-primary focus:outline-none focus:border-[#D4AF5A] font-mono font-bold"
                                                                />
                                                            </div>
                                                        </div>

                                                        {/* QR Code Upload Component */}
                                                        <div className="p-4 rounded-xl t-bg-elevated border t-border flex flex-col sm:flex-row items-center gap-4">
                                                            <div className="flex-1 w-full">
                                                                <label className="text-[11px] font-bold text-[#D4AF5A] block mb-1">
                                                                    Official QR Code Image (QR Ph / E-Wallet)
                                                                </label>
                                                                <FileUpload
                                                                    endpoint="/upload/payment-account-qr"
                                                                    fieldName="qr_image"
                                                                    currentUrl={account.qr_image_url}
                                                                    onSuccess={url => updatePaymentAccount(account.id, 'qr_image_url', url)}
                                                                    extraData={{ entry_id: account.id }}
                                                                />
                                                            </div>
                                                        </div>
                                                    </div>
                                                ))
                                            )}
                                        </div>

                                        <div className="pt-4 border-t t-border flex items-center justify-end">
                                            <button
                                                type="submit"
                                                disabled={savingPayments}
                                                className="px-6 py-2.5 rounded-xl bg-[#D4AF5A] hover:bg-[#F4D58D] text-[#0D0D0F] text-xs font-bold shadow-md shadow-[#D4AF5A]/15 transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
                                            >
                                                <Save className="w-4 h-4" />
                                                <span>{savingPayments ? 'Saving Payment Accounts...' : 'Save Payment Accounts'}</span>
                                            </button>
                                        </div>
                                    </form>
                                )}

                                {/* ── TAB 3: HARDWARE & LOGISTICS ────────────────────── */}
                                {activeTab === 'shipping' && (
                                    <form onSubmit={handleShippingSubmit} className="rounded-3xl t-bg-card border t-border p-6 sm:p-8 shadow-xl space-y-6">
                                        <div className="border-b t-border pb-4 flex items-center justify-between">
                                            <div>
                                                <h3 className="text-lg font-extrabold t-text-primary flex items-center gap-2">
                                                    <Truck className="w-5 h-5 text-[#D4AF5A]" />
                                                    <span>Hardware Shipping &amp; Logistics</span>
                                                </h3>
                                                <p className="text-xs t-text-muted mt-1">
                                                    Courier delivery charges, free threshold qualifications, and packaging notes.
                                                </p>
                                            </div>

                                            {shippingSaved && (
                                                <span className="text-xs font-bold text-emerald-400 flex items-center gap-1 animate-pulse">
                                                    <CheckCircle2 className="w-4 h-4" /> Saved
                                                </span>
                                            )}
                                        </div>

                                        <div className="p-4 rounded-2xl bg-[#D4AF5A]/10 border border-[#D4AF5A]/30">
                                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                                <div>
                                                    <label className="text-xs font-bold t-text-primary block">Card Customization Fee (PHP)</label>
                                                    <p className="text-[11px] t-text-secondary mt-0.5">
                                                        Additional charge applied when a customer chooses personalized name, logo, or custom front engraving instead of a standard generic card.
                                                    </p>
                                                </div>
                                                <div className="w-full sm:w-44 shrink-0">
                                                    <input
                                                        type="number"
                                                        value={shippingData.card_customization_fee}
                                                        onChange={e => setShippingData('card_customization_fee', e.target.value)}
                                                        required
                                                        min="0"
                                                        className="w-full t-bg-surface border t-border focus:border-[#D4AF5A] rounded-2xl px-4 py-2.5 text-sm t-text-primary focus:outline-none focus:ring-1 focus:ring-[#D4AF5A] font-mono font-bold"
                                                    />
                                                </div>
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                            <div className="space-y-1.5">
                                                <label className="text-xs font-semibold t-text-secondary block">Metro Manila Rate (PHP)</label>
                                                <input
                                                    type="number"
                                                    value={shippingData.shipping_fee_metro_manila}
                                                    onChange={e => setShippingData('shipping_fee_metro_manila', e.target.value)}
                                                    required
                                                    min="0"
                                                    className="w-full t-bg-surface border t-border focus:border-[#D4AF5A] rounded-2xl px-4 py-2.5 text-sm t-text-primary focus:outline-none focus:ring-1 focus:ring-[#D4AF5A] font-mono font-bold"
                                                />
                                            </div>

                                            <div className="space-y-1.5">
                                                <label className="text-xs font-semibold t-text-secondary block">Provincial Delivery Rate (PHP)</label>
                                                <input
                                                    type="number"
                                                    value={shippingData.shipping_fee_provincial}
                                                    onChange={e => setShippingData('shipping_fee_provincial', e.target.value)}
                                                    required
                                                    min="0"
                                                    className="w-full t-bg-surface border t-border focus:border-[#D4AF5A] rounded-2xl px-4 py-2.5 text-sm t-text-primary focus:outline-none focus:ring-1 focus:ring-[#D4AF5A] font-mono font-bold"
                                                />
                                            </div>

                                            <div className="space-y-1.5">
                                                <label className="text-xs font-semibold t-text-secondary block">Free Delivery Threshold (PHP)</label>
                                                <input
                                                    type="number"
                                                    value={shippingData.free_shipping_threshold}
                                                    onChange={e => setShippingData('free_shipping_threshold', e.target.value)}
                                                    required
                                                    min="0"
                                                    className="w-full t-bg-surface border t-border focus:border-[#D4AF5A] rounded-2xl px-4 py-2.5 text-sm t-text-primary focus:outline-none focus:ring-1 focus:ring-[#D4AF5A] font-mono font-bold"
                                                />
                                            </div>
                                        </div>

                                        <div className="space-y-1.5">
                                            <label className="text-xs font-semibold t-text-secondary block">Estimated Production &amp; Delivery Turnaround</label>
                                            <input
                                                type="text"
                                                value={shippingData.estimated_turnaround}
                                                onChange={e => setShippingData('estimated_turnaround', e.target.value)}
                                                placeholder="e.g. 3–5 Business Days"
                                                className="w-full t-bg-surface border t-border focus:border-[#D4AF5A] rounded-2xl px-4 py-2.5 text-sm t-text-primary focus:outline-none focus:ring-1 focus:ring-[#D4AF5A]"
                                            />
                                        </div>

                                        <div className="space-y-1.5">
                                            <label className="text-xs font-semibold t-text-secondary block">Packaging Notes &amp; Disclaimers</label>
                                            <textarea
                                                rows={3}
                                                value={shippingData.card_packaging_notes}
                                                onChange={e => setShippingData('card_packaging_notes', e.target.value)}
                                                className="w-full t-bg-surface border t-border focus:border-[#D4AF5A] rounded-2xl px-4 py-2.5 text-sm t-text-primary focus:outline-none focus:ring-1 focus:ring-[#D4AF5A] resize-none"
                                            />
                                        </div>

                                        <div className="pt-4 border-t t-border flex items-center justify-end">
                                            <button
                                                type="submit"
                                                disabled={shippingProcessing}
                                                className="px-6 py-2.5 rounded-xl bg-[#D4AF5A] hover:bg-[#F4D58D] text-[#0D0D0F] text-xs font-bold shadow-md shadow-[#D4AF5A]/15 transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
                                            >
                                                <Save className="w-4 h-4" />
                                                <span>{shippingProcessing ? 'Saving Logistics...' : 'Save Logistics Settings'}</span>
                                            </button>
                                        </div>
                                    </form>
                                )}

                                {/* ── TAB 4: MARKETPLACE & STORE ─────────────────────── */}
                                {activeTab === 'store' && (
                                    <form onSubmit={handleStoreSubmit} className="rounded-3xl t-bg-card border t-border p-6 sm:p-8 shadow-xl space-y-6">
                                        <div className="border-b t-border pb-4 flex items-center justify-between">
                                            <div>
                                                <h3 className="text-lg font-extrabold t-text-primary flex items-center gap-2">
                                                    <ShoppingBag className="w-5 h-5 text-[#D4AF5A]" />
                                                    <span>Marketplace &amp; User Store Policies</span>
                                                </h3>
                                                <p className="text-xs t-text-muted mt-1">
                                                    Govern profile storefront capabilities, product limits, and ordering rules.
                                                </p>
                                            </div>

                                            {storeSaved && (
                                                <span className="text-xs font-bold text-emerald-400 flex items-center gap-1 animate-pulse">
                                                    <CheckCircle2 className="w-4 h-4" /> Saved
                                                </span>
                                            )}
                                        </div>

                                        {/* Store Master Toggle */}
                                        <div className="p-4 rounded-2xl t-bg-surface border t-border flex items-center justify-between">
                                            <div>
                                                <div className="text-xs font-bold t-text-primary">Enable Storefront Module</div>
                                                <div className="text-[11px] t-text-muted">Allows users to list items for direct customer orders</div>
                                            </div>
                                            <label className="relative inline-flex items-center cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    checked={storeData.store_enabled}
                                                    onChange={e => setStoreData('store_enabled', e.target.checked)}
                                                    className="sr-only peer"
                                                />
                                                <div className="w-11 h-6 bg-zinc-700/60 dark:bg-zinc-700/60 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#D4AF5A]" />
                                            </label>
                                        </div>

                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                            <div className="space-y-1.5">
                                                <label className="text-xs font-semibold t-text-secondary block">Max Products (Personal Tier)</label>
                                                <input
                                                    type="number"
                                                    value={storeData.max_products_personal}
                                                    onChange={e => setStoreData('max_products_personal', e.target.value)}
                                                    required
                                                    min="1"
                                                    className="w-full t-bg-surface border t-border focus:border-[#D4AF5A] rounded-2xl px-4 py-2.5 text-sm t-text-primary focus:outline-none focus:ring-1 focus:ring-[#D4AF5A] font-mono font-bold"
                                                />
                                            </div>

                                            <div className="space-y-1.5">
                                                <label className="text-xs font-semibold t-text-secondary block">Max Products (Business Tier)</label>
                                                <input
                                                    type="number"
                                                    value={storeData.max_products_business}
                                                    onChange={e => setStoreData('max_products_business', e.target.value)}
                                                    required
                                                    min="1"
                                                    className="w-full t-bg-surface border t-border focus:border-[#D4AF5A] rounded-2xl px-4 py-2.5 text-sm t-text-primary focus:outline-none focus:ring-1 focus:ring-[#D4AF5A] font-mono font-bold"
                                                />
                                            </div>
                                        </div>

                                        {/* Allow COD Toggle */}
                                        <div className="p-4 rounded-2xl t-bg-surface border t-border flex items-center justify-between">
                                            <div>
                                                <div className="text-xs font-bold t-text-primary">Permit Cash on Delivery (COD)</div>
                                                <div className="text-[11px] t-text-muted">Offers cash payment options during store checkouts</div>
                                            </div>
                                            <label className="relative inline-flex items-center cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    checked={storeData.allow_cod}
                                                    onChange={e => setStoreData('allow_cod', e.target.checked)}
                                                    className="sr-only peer"
                                                />
                                                <div className="w-11 h-6 bg-zinc-700/60 dark:bg-zinc-700/60 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#D4AF5A]" />
                                            </label>
                                        </div>

                                        <div className="space-y-1.5">
                                            <label className="text-xs font-semibold t-text-secondary block">Order Cancellation Grace Period (Hours)</label>
                                            <input
                                                type="number"
                                                value={storeData.order_cancellation_hours}
                                                onChange={e => setStoreData('order_cancellation_hours', e.target.value)}
                                                min="0"
                                                className="w-full t-bg-surface border t-border focus:border-[#D4AF5A] rounded-2xl px-4 py-2.5 text-sm t-text-primary focus:outline-none focus:ring-1 focus:ring-[#D4AF5A] font-mono font-bold"
                                            />
                                        </div>

                                        <div className="pt-4 border-t t-border flex items-center justify-end">
                                            <button
                                                type="submit"
                                                disabled={storeProcessing}
                                                className="px-6 py-2.5 rounded-xl bg-[#D4AF5A] hover:bg-[#F4D58D] text-[#0D0D0F] text-xs font-bold shadow-md shadow-[#D4AF5A]/15 transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
                                            >
                                                <Save className="w-4 h-4" />
                                                <span>{storeProcessing ? 'Saving Policies...' : 'Save Store Policies'}</span>
                                            </button>
                                        </div>
                                    </form>
                                )}

                                {/* ── TAB 5: ACCESS & REGISTRATION ───────────────────── */}
                                {activeTab === 'membership' && (
                                    <form onSubmit={handleAccessSubmit} className="rounded-3xl t-bg-card border t-border p-6 sm:p-8 shadow-xl space-y-6">
                                        <div className="border-b t-border pb-4 flex items-center justify-between">
                                            <div>
                                                <h3 className="text-lg font-extrabold t-text-primary flex items-center gap-2">
                                                    <UserCheck className="w-5 h-5 text-[#D4AF5A]" />
                                                    <span>Access &amp; Registration Governance</span>
                                                </h3>
                                                <p className="text-xs t-text-muted mt-1">
                                                    Govern new user onboarding, verification requirements, and default account tiers.
                                                </p>
                                            </div>

                                            {accessSaved && (
                                                <span className="text-xs font-bold text-emerald-400 flex items-center gap-1 animate-pulse">
                                                    <CheckCircle2 className="w-4 h-4" /> Saved
                                                </span>
                                            )}
                                        </div>

                                        <div className="p-4 rounded-2xl t-bg-surface border t-border flex items-center justify-between">
                                            <div>
                                                <div className="text-xs font-bold t-text-primary">Open Public Registration</div>
                                                <div className="text-[11px] t-text-muted">Allows new visitors to create accounts on the platform</div>
                                            </div>
                                            <label className="relative inline-flex items-center cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    checked={accessData.allow_registration}
                                                    onChange={e => setAccessData('allow_registration', e.target.checked)}
                                                    className="sr-only peer"
                                                />
                                                <div className="w-11 h-6 bg-zinc-700/60 dark:bg-zinc-700/60 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#D4AF5A]" />
                                            </label>
                                        </div>

                                        <div className="p-4 rounded-2xl t-bg-surface border t-border flex items-center justify-between">
                                            <div>
                                                <div className="text-xs font-bold t-text-primary">Enforce Email Verification</div>
                                                <div className="text-[11px] t-text-muted">Users must verify their email address before accessing dashboard</div>
                                            </div>
                                            <label className="relative inline-flex items-center cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    checked={accessData.require_email_verification}
                                                    onChange={e => setAccessData('require_email_verification', e.target.checked)}
                                                    className="sr-only peer"
                                                />
                                                <div className="w-11 h-6 bg-zinc-700/60 dark:bg-zinc-700/60 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#D4AF5A]" />
                                            </label>
                                        </div>

                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                            <div className="space-y-1.5">
                                                <label className="text-xs font-semibold t-text-secondary block">Default Tier for Signups</label>
                                                <select
                                                    value={accessData.default_account_type}
                                                    onChange={e => setAccessData('default_account_type', e.target.value)}
                                                    className="w-full t-bg-surface border t-border focus:border-[#D4AF5A] rounded-2xl px-4 py-2.5 text-sm t-text-primary focus:outline-none font-semibold cursor-pointer"
                                                >
                                                    <option value="personal">Personal Account</option>
                                                    <option value="business">Business Account</option>
                                                </select>
                                            </div>

                                            <div className="space-y-1.5">
                                                <label className="text-xs font-semibold t-text-secondary block">Free Trial Duration (Months)</label>
                                                <input
                                                    type="number"
                                                    value={accessData.free_subscription_months}
                                                    onChange={e => setAccessData('free_subscription_months', e.target.value)}
                                                    min="0"
                                                    className="w-full t-bg-surface border t-border focus:border-[#D4AF5A] rounded-2xl px-4 py-2.5 text-sm t-text-primary focus:outline-none font-mono font-bold"
                                                />
                                            </div>
                                        </div>

                                        <div className="pt-4 border-t t-border flex items-center justify-end">
                                            <button
                                                type="submit"
                                                disabled={accessProcessing}
                                                className="px-6 py-2.5 rounded-xl bg-[#D4AF5A] hover:bg-[#F4D58D] text-[#0D0D0F] text-xs font-bold shadow-md shadow-[#D4AF5A]/15 transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
                                            >
                                                <Save className="w-4 h-4" />
                                                <span>{accessProcessing ? 'Saving Access...' : 'Save Access Rules'}</span>
                                            </button>
                                        </div>
                                    </form>
                                )}

                                {/* ── TAB 6: CMS & FAQ ───────────────────────────────── */}
                                {activeTab === 'cms' && (
                                    <form onSubmit={handleCmsSubmit} className="rounded-3xl t-bg-card border t-border p-6 sm:p-8 shadow-xl space-y-6">
                                        <div className="border-b t-border pb-4 flex items-center justify-between">
                                            <div>
                                                <h3 className="text-lg font-extrabold t-text-primary flex items-center gap-2">
                                                    <FileText className="w-5 h-5 text-[#D4AF5A]" />
                                                    <span>Public CMS &amp; Marketing Copy</span>
                                                </h3>
                                                <p className="text-xs t-text-muted mt-1">
                                                    Modify hero headings, promotional badges, and FAQ items displayed across marketing pages.
                                                </p>
                                            </div>

                                            {cmsSaved && (
                                                <span className="text-xs font-bold text-emerald-400 flex items-center gap-1 animate-pulse">
                                                    <CheckCircle2 className="w-4 h-4" /> Saved
                                                </span>
                                            )}
                                        </div>

                                        <div className="space-y-4">
                                            <div className="space-y-1.5">
                                                <label className="text-xs font-semibold t-text-secondary block">Landing Hero Badge</label>
                                                <input
                                                    type="text"
                                                    value={cmsData.landing_hero_badge}
                                                    onChange={e => setCmsData('landing_hero_badge', e.target.value)}
                                                    className="w-full t-bg-surface border t-border focus:border-[#D4AF5A] rounded-2xl px-4 py-2.5 text-sm t-text-primary focus:outline-none"
                                                />
                                            </div>

                                            <div className="space-y-1.5">
                                                <label className="text-xs font-semibold t-text-secondary block">Landing Hero Title (HTML Supported)</label>
                                                <input
                                                    type="text"
                                                    value={cmsData.landing_hero_title}
                                                    onChange={e => setCmsData('landing_hero_title', e.target.value)}
                                                    className="w-full t-bg-surface border t-border focus:border-[#D4AF5A] rounded-2xl px-4 py-2.5 text-sm t-text-primary focus:outline-none font-mono"
                                                />
                                            </div>

                                            <div className="space-y-1.5">
                                                <label className="text-xs font-semibold t-text-secondary block">Landing Hero Description</label>
                                                <textarea
                                                    rows={3}
                                                    value={cmsData.landing_hero_desc}
                                                    onChange={e => setCmsData('landing_hero_desc', e.target.value)}
                                                    className="w-full t-bg-surface border t-border focus:border-[#D4AF5A] rounded-2xl px-4 py-2.5 text-sm t-text-primary focus:outline-none resize-none"
                                                />
                                            </div>
                                        </div>

                                        {/* FAQ Item Accordion Manager */}
                                        <div className="pt-5 border-t t-border space-y-4">
                                            <div className="flex items-center justify-between">
                                                <div>
                                                    <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#D4AF5A]">
                                                        Frequently Asked Questions (FAQ)
                                                    </h4>
                                                    <p className="text-[11px] t-text-muted mt-0.5">Appears on public pricing and features pages</p>
                                                </div>

                                                <button
                                                    type="button"
                                                    onClick={addFaqItem}
                                                    className="px-3 py-1.5 rounded-xl bg-[#D4AF5A]/10 hover:bg-[#D4AF5A]/20 border border-[#D4AF5A]/30 text-[#D4AF5A] text-xs font-bold transition-all flex items-center gap-1 cursor-pointer"
                                                >
                                                    <Plus className="w-3.5 h-3.5" />
                                                    <span>Add FAQ Item</span>
                                                </button>
                                            </div>

                                            <div className="space-y-3">
                                                {cmsData.pricing_faq.map((faq, idx) => (
                                                    <div key={idx} className="p-4 rounded-2xl t-bg-surface border t-border space-y-2">
                                                        <div className="flex items-center justify-between">
                                                            <span className="text-[11px] font-mono font-bold text-[#D4AF5A]">
                                                                QUESTION #{idx + 1}
                                                            </span>
                                                            <button
                                                                type="button"
                                                                onClick={() => removeFaqItem(idx)}
                                                                className="text-rose-400 hover:text-rose-300 text-xs font-bold cursor-pointer"
                                                            >
                                                                Remove
                                                            </button>
                                                        </div>
                                                        <input
                                                            type="text"
                                                            value={faq.q}
                                                            onChange={e => updateFaqItem(idx, 'q', e.target.value)}
                                                            placeholder="Question title"
                                                            className="w-full t-bg-card border t-border rounded-xl px-3 py-2 text-xs t-text-primary font-bold"
                                                        />
                                                        <textarea
                                                            rows={2}
                                                            value={faq.a}
                                                            onChange={e => updateFaqItem(idx, 'a', e.target.value)}
                                                            placeholder="Answer description"
                                                            className="w-full t-bg-card border t-border rounded-xl px-3 py-2 text-xs t-text-primary resize-none"
                                                        />
                                                    </div>
                                                ))}
                                            </div>
                                        </div>

                                        <div className="pt-4 border-t t-border flex items-center justify-end">
                                            <button
                                                type="submit"
                                                disabled={cmsProcessing}
                                                className="px-6 py-2.5 rounded-xl bg-[#D4AF5A] hover:bg-[#F4D58D] text-[#0D0D0F] text-xs font-bold shadow-md shadow-[#D4AF5A]/15 transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
                                            >
                                                <Save className="w-4 h-4" />
                                                <span>{cmsProcessing ? 'Saving CMS...' : 'Save CMS Content'}</span>
                                            </button>
                                        </div>
                                    </form>
                                )}

                                {/* ── TAB 7: SECURITY & OPERATIONS ───────────────────── */}
                                {activeTab === 'security' && (
                                    <div className="space-y-6">
                                        {/* Maintenance Mode Danger Zone */}
                                        <form onSubmit={handleSecuritySubmit} className="rounded-3xl t-bg-card border border-rose-500/30 p-6 sm:p-8 shadow-xl space-y-6">
                                            <div className="border-b t-border pb-4 flex items-center justify-between">
                                                <div>
                                                    <h3 className="text-lg font-extrabold t-text-primary flex items-center gap-2">
                                                        <ShieldAlert className="w-5 h-5 text-rose-400" />
                                                        <span>Operational Maintenance &amp; Broadcaster</span>
                                                    </h3>
                                                    <p className="text-xs t-text-muted mt-1">
                                                        When maintenance is toggled, non-admin visitors will be redirected to the maintenance splash.
                                                    </p>
                                                </div>

                                                {securitySaved && (
                                                    <span className="text-xs font-bold text-emerald-400 flex items-center gap-1 animate-pulse">
                                                        <CheckCircle2 className="w-4 h-4" /> Saved
                                                    </span>
                                                )}
                                            </div>

                                            <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/25 flex items-center justify-between">
                                                <div>
                                                    <div className="text-xs font-bold text-rose-400">Enable Maintenance Mode</div>
                                                    <div className="text-[11px] t-text-muted">Restricts public access while maintenance is ongoing</div>
                                                </div>
                                                <label className="relative inline-flex items-center cursor-pointer">
                                                    <input
                                                        type="checkbox"
                                                        checked={securityData.maintenance_mode}
                                                        onChange={e => setSecurityData('maintenance_mode', e.target.checked)}
                                                        className="sr-only peer"
                                                    />
                                                    <div className="w-11 h-6 bg-zinc-700/60 dark:bg-zinc-700/60 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-rose-500" />
                                                </label>
                                            </div>

                                            <div className="space-y-1.5">
                                                <label className="text-xs font-semibold t-text-secondary block">Public Broadcast Notice</label>
                                                <textarea
                                                    rows={3}
                                                    value={securityData.maintenance_message}
                                                    onChange={e => setSecurityData('maintenance_message', e.target.value)}
                                                    className="w-full t-bg-surface border t-border focus:border-rose-500 rounded-2xl px-4 py-2.5 text-sm t-text-primary focus:outline-none resize-none"
                                                />
                                            </div>

                                            <div className="space-y-1.5">
                                                <label className="text-xs font-semibold t-text-secondary block">Emergency Admin Alert Notification Emails</label>
                                                <input
                                                    type="text"
                                                    value={securityData.admin_notify_emails}
                                                    onChange={e => setSecurityData('admin_notify_emails', e.target.value)}
                                                    placeholder="admin@arhilikhaph.com, dev@arhilikhaph.com"
                                                    className="w-full t-bg-surface border t-border focus:border-[#D4AF5A] rounded-2xl px-4 py-2.5 text-sm t-text-primary focus:outline-none font-mono text-xs"
                                                />
                                            </div>

                                            <div className="pt-4 border-t t-border flex items-center justify-end">
                                                <button
                                                    type="submit"
                                                    disabled={securityProcessing}
                                                    className="px-6 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow-md shadow-rose-600/20 transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
                                                >
                                                    <Save className="w-4 h-4" />
                                                    <span>{securityProcessing ? 'Saving Security...' : 'Save Operations Settings'}</span>
                                                </button>
                                            </div>
                                        </form>

                                        {/* Admin Password Change Card */}
                                        <form onSubmit={handlePasswordSubmit} className="rounded-3xl t-bg-card border t-border p-6 sm:p-8 shadow-xl space-y-6">
                                            <div className="border-b t-border pb-4 flex items-center justify-between">
                                                <div>
                                                    <h3 className="text-lg font-extrabold t-text-primary flex items-center gap-2">
                                                        <KeyRound className="w-5 h-5 text-[#D4AF5A]" />
                                                        <span>Update Super Admin Password</span>
                                                    </h3>
                                                    <p className="text-xs t-text-muted mt-1">
                                                        Change your super administrator account authentication credentials.
                                                    </p>
                                                </div>

                                                {passwordSaved && (
                                                    <span className="text-xs font-bold text-emerald-400 flex items-center gap-1 animate-pulse">
                                                        <CheckCircle2 className="w-4 h-4" /> Password Updated
                                                    </span>
                                                )}
                                            </div>

                                            <div className="space-y-4">
                                                <div className="space-y-1.5">
                                                    <label className="text-xs font-semibold t-text-secondary block">Current Password *</label>
                                                    <input
                                                        type="password"
                                                        value={passwordData.current_password}
                                                        onChange={e => setPasswordData('current_password', e.target.value)}
                                                        required
                                                        className="w-full t-bg-surface border t-border focus:border-[#D4AF5A] rounded-2xl px-4 py-2.5 text-sm t-text-primary focus:outline-none"
                                                    />
                                                    {passwordErrors.current_password && <p className="text-xs text-rose-400 mt-1">{passwordErrors.current_password}</p>}
                                                </div>

                                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                    <div className="space-y-1.5">
                                                        <label className="text-xs font-semibold t-text-secondary block">New Password *</label>
                                                        <input
                                                            type="password"
                                                            value={passwordData.password}
                                                            onChange={e => setPasswordData('password', e.target.value)}
                                                            required
                                                            className="w-full t-bg-surface border t-border focus:border-[#D4AF5A] rounded-2xl px-4 py-2.5 text-sm t-text-primary focus:outline-none"
                                                        />
                                                        {passwordErrors.password && <p className="text-xs text-rose-400 mt-1">{passwordErrors.password}</p>}
                                                    </div>

                                                    <div className="space-y-1.5">
                                                        <label className="text-xs font-semibold t-text-secondary block">Confirm New Password *</label>
                                                        <input
                                                            type="password"
                                                            value={passwordData.password_confirmation}
                                                            onChange={e => setPasswordData('password_confirmation', e.target.value)}
                                                            required
                                                            className="w-full t-bg-surface border t-border focus:border-[#D4AF5A] rounded-2xl px-4 py-2.5 text-sm t-text-primary focus:outline-none"
                                                        />
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="pt-4 border-t t-border flex items-center justify-end">
                                                <button
                                                    type="submit"
                                                    disabled={passwordProcessing}
                                                    className="px-6 py-2.5 rounded-xl bg-[#D4AF5A] hover:bg-[#F4D58D] text-[#0D0D0F] text-xs font-bold shadow-md shadow-[#D4AF5A]/15 transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
                                                >
                                                    <Lock className="w-4 h-4" />
                                                    <span>{passwordProcessing ? 'Updating Password...' : 'Update Admin Password'}</span>
                                                </button>
                                            </div>
                                        </form>
                                    </div>
                                )}

                            </motion.div>
                        </AnimatePresence>
                    </div>

                </div>

            </div>
        </DashboardLayout>
    );
}
