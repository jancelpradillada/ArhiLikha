import { Head, Link, usePage } from '@inertiajs/react';
import DashboardLayout from '@/Layouts/DashboardLayout';
import { PageProps, ProfileData, PaymentMethod } from '@/types';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Zap, PartyPopper, Puzzle, Hand, Package, Lock, Globe, CreditCard,
    Target, ShoppingCart, FileText, Eye, Download, Copy, Check, ExternalLink,
    Users, ArrowUpRight, Sparkles, Building, User, ChevronRight, Handshake,
    Maximize2, Minimize2, X, SmartphoneNfc, Truck, Clock, Briefcase, Mail, QrCode, CheckCircle2, ArrowRight
} from 'lucide-react';

interface DashboardStats {
    leads_count: number;
    network_count: number;
    followers_count: number;
    following_count: number;
    total_views?: number;
    total_downloads?: number;
    conversion_rate?: number;
    nfc_active: boolean;
    has_system_access: boolean;
    account_type: 'personal' | 'business';
    orders_count: number;
    quotes_count: number;
}

interface TeamStats {
    total_members: number;
    active_members: number;
    unassigned_cards: number;
}

interface DashboardIndexProps {
    stats: DashboardStats;
    profile_data: ProfileData;
    payment_details: PaymentMethod[];
    has_portfolio?: boolean;
    public_url?: string;
    latest_order: any;
    recent_leads?: any[];
    recent_orders?: any[];
    recent_quotes?: any[];
    recent_connections?: any[];
    team_stats?: TeamStats | null;
    analytics_metrics?: any;
}

// ── Stat Card Component ──────────────────────────────────────────────────────
function StatCard({
    icon,
    label,
    value,
    subtext,
    href
}: {
    icon: React.ReactNode;
    label: string;
    value: string | number;
    subtext?: string;
    color?: string;
    href?: string;
}) {
    const content = (
        <motion.div
            whileHover={{ y: -3, scale: 1.01 }}
            transition={{ type: 'spring', stiffness: 400, damping: 25 }}
            className="rounded-2xl p-5 border border-[#DDD9D0] bg-[#FFFFFF] shadow-[0_4px_20px_rgba(0,0,0,0.03)] relative overflow-hidden h-full flex flex-col justify-between transition-all duration-300 group dark:border-[#2A2A2A] dark:bg-[#181818] dark:shadow-[0_8px_32px_rgba(0,0,0,0.4)]"
        >
            <div className="absolute top-0 left-0 right-0 h-[2px] opacity-60 group-hover:opacity-100 transition-opacity bg-[#C9A66B]" />

            <div>
                <div className="flex items-center justify-between mb-3">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center text-lg shadow-sm bg-[#F4F1EA] border border-[#DDD9D0] text-[#9C7A43] dark:bg-[#111111] dark:border-[#2A2A2A] dark:text-[#C9A66B]">
                        {icon}
                    </div>
                    {href && (
                        <span className="text-[#88847C] group-hover:text-[#111111] dark:text-[#9B9891] dark:group-hover:text-[#FFFFFF] transition-colors text-xs">
                            <ArrowUpRight className="w-4 h-4" />
                        </span>
                    )}
                </div>
                <div className="text-3xl font-black text-[#111111] dark:text-[#FFFFFF] tracking-tight leading-none mb-1">
                    {value}
                </div>
                <div className="text-xs font-semibold text-[#88847C] dark:text-[#9B9891] tracking-wide uppercase">
                    {label}
                </div>
            </div>

            {subtext && (
                <div className="mt-3 pt-3 border-t border-[#DDD9D0] dark:border-[#2A2A2A] text-[11px] font-medium text-[#55524C] dark:text-[#9B9891] flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#9C7A43] dark:bg-[#C9A66B]" />
                    <span>{subtext}</span>
                </div>
            )}
        </motion.div>
    );

    return href ? (
        <Link href={href} className="no-underline block h-full">
            {content}
        </Link>
    ) : content;
}

// ── Section Panel Component ──────────────────────────────────────────────────
function Panel({
    title,
    icon,
    linkLabel,
    linkHref,
    children
}: {
    title: string;
    icon?: React.ReactNode;
    linkLabel?: string;
    linkHref?: string;
    children: React.ReactNode;
}) {
    return (
        <div className="rounded-2xl p-5 border border-[#DDD9D0] flex flex-col h-full bg-[#FFFFFF] shadow-[0_4px_20px_rgba(0,0,0,0.03)] dark:border-[#2A2A2A] dark:bg-[#181818] dark:shadow-none">
            <div className="flex justify-between items-center mb-4 pb-3 border-b border-[#DDD9D0] dark:border-[#2A2A2A]">
                <div className="flex items-center gap-2">
                    {icon && <span className="text-[#9C7A43] dark:text-[#C9A66B]">{icon}</span>}
                    <span className="text-sm font-bold text-[#111111] dark:text-[#FFFFFF] tracking-wide">{title}</span>
                </div>
                {linkLabel && linkHref && (
                    <Link href={linkHref} className="text-xs font-semibold text-[#9C7A43] hover:text-[#C9A66B] dark:text-[#C9A66B] dark:hover:text-[#D6B77A] transition-colors flex items-center gap-1">
                        {linkLabel} <span>→</span>
                    </Link>
                )}
            </div>
            <div className="flex-1">
                {children}
            </div>
        </div>
    );
}

const STATUS_ORDER_COLORS: Record<string, string> = {
    pending: '#D6B77A',
    paid: '#C9A66B',
    shipped: '#E5CC9A',
    delivered: '#C9A66B',
    cancelled: '#EF4444',
};

const STATUS_QUOTE_COLORS: Record<string, string> = {
    pending: '#D6B77A',
    responded: '#C9A66B',
    closed: '#9B9891',
};

export default function DashboardIndex({
    stats,
    profile_data,
    payment_details,
    has_portfolio = false,
    public_url,
    latest_order,
    recent_leads,
    recent_orders,
    recent_quotes,
    recent_connections,
    team_stats,
    analytics_metrics
}: DashboardIndexProps) {
    const { auth, flash, platform_settings } = usePage<PageProps & { flash: any }>().props;
    const user = auth.user as any;
    const isStoreEnabled = platform_settings?.store_enabled !== false;

    const [showOnboardingToast, setShowOnboardingToast] = useState(!!(flash as any)?.onboarding_complete);
    const [showActivationToast, setShowActivationToast] = useState(!!(flash as any)?.activation_success);
    const [copied, setCopied] = useState(false);
    const [showCardPhotoModal, setShowCardPhotoModal] = useState(false);
    const [isFullScreenPhoto, setIsFullScreenPhoto] = useState(false);

    const rawCardPhoto = latest_order?.physical_card_photo_path || profile_data?.physical_card_photo;
    const cardPhotoUrl = rawCardPhoto
        ? (rawCardPhoto.startsWith('http') || rawCardPhoto.startsWith('/') ? rawCardPhoto : `/storage/${rawCardPhoto}`)
        : null;

    useEffect(() => {
        if (showOnboardingToast) setTimeout(() => setShowOnboardingToast(false), 5000);
        if (showActivationToast) setTimeout(() => setShowActivationToast(false), 5000);
    }, []);

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                if (isFullScreenPhoto) {
                    setIsFullScreenPhoto(false);
                } else if (showCardPhotoModal) {
                    setShowCardPhotoModal(false);
                }
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [showCardPhotoModal, isFullScreenPhoto]);

    const onboardingSteps = [
        {
            id: 1,
            title: 'Profile Information',
            desc: 'Avatar, headline & bio',
            done: !!(profile_data.avatar && (profile_data.tagline || profile_data.bio)),
            href: '/dashboard/card-setup?step=1',
            icon: User,
        },
        {
            id: 2,
            title: 'Contact Information',
            desc: 'Phone, email & social channels',
            done: !!(profile_data.socials?.length || user?.email),
            href: '/dashboard/card-setup?step=2',
            icon: Mail,
        },
        {
            id: 3,
            title: 'Professional & Work',
            desc: 'Portfolio & service gallery',
            done: !!(has_portfolio || profile_data.bio),
            href: '/dashboard/card-setup?step=3',
            icon: Briefcase,
        },
        {
            id: 4,
            title: 'Payment & QR Vault',
            desc: 'GCash, Maya & custom QR',
            done: payment_details.length > 0,
            href: '/dashboard/card-setup?step=4',
            icon: QrCode,
        },
        {
            id: 5,
            title: 'Public Presence',
            desc: 'Live digital card preview',
            done: !!(profile_data.avatar && (profile_data.tagline || profile_data.bio)),
            href: '/dashboard/card-setup?step=5',
            icon: Globe,
        },
        {
            id: 6,
            title: 'Test Physical Card',
            desc: 'NFC hardware tap check',
            done: !!stats.nfc_active,
            href: '/dashboard/card-setup?step=6',
            icon: SmartphoneNfc,
        },
    ];

    const completedStepsCount = onboardingSteps.filter(s => s.done).length;
    const onboardingPercentage = Math.round((completedStepsCount / onboardingSteps.length) * 100);
    const isOnboardingComplete = completedStepsCount === onboardingSteps.length;

    const resolvedPublicUrl = public_url || `${window.location.origin}/p/${user?.username}`;

    const handleCopyLink = () => {
        navigator.clipboard.writeText(resolvedPublicUrl);
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
    };

    const initials = user?.name
        ? user.name.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase()
        : '?';

    const fmtDate = (d: string) => new Date(d).toLocaleDateString('en-PH', { month: 'short', day: 'numeric' });

    return (
        <DashboardLayout title="Overview">
            <Head title="Dashboard — ArhiLikha" />

            {/* ── SUCCESS TOASTS ─────────────────────────────────────── */}
            <AnimatePresence>
                {(showOnboardingToast || showActivationToast) && (
                    <motion.div
                        initial={{ opacity: 0, y: 50 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 20 }}
                        className="fixed bottom-7 left-1/2 -translate-x-1/2 z-50 bg-gradient-to-r from-emerald-600 to-teal-700 t-text-primary rounded-2xl px-6 py-4 shadow-2xl shadow-emerald-900/50 flex items-center gap-3 font-bold text-sm border border-emerald-400/30 backdrop-blur-xl"
                    >
                        {showActivationToast ? (
                            <>
                                <Zap className="w-5 h-5 text-emerald-200 animate-pulse" />
                                <span>Your NFC card is now LIVE! Your profile is active.</span>
                            </>
                        ) : (
                            <>
                                <PartyPopper className="w-5 h-5 text-emerald-200" />
                                <span>Setup complete! Welcome to ArhiLikha.</span>
                            </>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>

            <div className="max-w-6xl mx-auto space-y-6">

                {/* ── CARDHOLDER ONBOARDING & SETUP HUB (hidden when 100%) ── */}
                {!isOnboardingComplete && (
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="rounded-3xl p-5 sm:p-6 border border-[#D4AF5A]/30 bg-gradient-to-r from-[#141829] via-[#0E111E] to-[#141829] relative overflow-hidden shadow-2xl"
                    >
                        <div className="absolute top-0 right-0 w-80 h-80 bg-[#D4AF5A]/5 rounded-full blur-3xl pointer-events-none" />

                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4 relative z-10">
                            <div className="space-y-1">
                                <div className="flex items-center gap-2">
                                    <span className="p-1.5 rounded-lg bg-[#D4AF5A]/20 text-[#D4AF5A]">
                                        <Sparkles className="w-4 h-4" />
                                    </span>
                                    <span className="font-bold text-sm text-white tracking-tight">Smart Card Setup &amp; Onboarding</span>
                                    <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-[#D4AF5A]/15 border border-[#D4AF5A]/30 text-[#D4AF5A] font-bold">
                                        {completedStepsCount} of {onboardingSteps.length} Steps
                                    </span>
                                </div>
                                <p className="text-xs text-[#A1A1AA] max-w-xl">
                                    Configure your digital identity so anyone tapping or scanning your physical ArhiLikha card sees your complete profile.
                                </p>
                            </div>

                            <div className="flex items-center gap-3 self-start sm:self-auto shrink-0">
                                <span className="text-xl font-black bg-gradient-to-r from-[#D4AF5A] to-[#F4D58D] bg-clip-text text-transparent">
                                    {onboardingPercentage}%
                                </span>
                                <Link
                                    href="/dashboard/card-setup"
                                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#D4AF5A] hover:bg-[#E8CB87] text-[#0D0D12] text-xs font-bold transition-all shadow-md active:scale-95"
                                >
                                    <span>Resume Walkthrough</span>
                                    <ArrowRight className="w-3.5 h-3.5" />
                                </Link>
                            </div>
                        </div>

                        {/* Progress Bar */}
                        <div className="h-2 rounded-full bg-white/[0.06] overflow-hidden mb-5">
                            <div
                                className="h-full bg-gradient-to-r from-[#D4AF5A] to-[#F4D58D] rounded-full transition-all duration-1000 shadow-[0_0_12px_rgba(212,175,90,0.4)]"
                                style={{ width: `${onboardingPercentage}%` }}
                            />
                        </div>

                        {/* 6 Onboarding Step Tiles */}
                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
                            {onboardingSteps.map((step) => {
                                const Icon = step.icon;
                                return (
                                    <Link
                                        key={step.id}
                                        href={step.href}
                                        className={`p-3 rounded-2xl border text-left transition-all hover:scale-[1.01] flex flex-col justify-between h-24 group ${step.done
                                            ? 'bg-emerald-500/[0.04] border-emerald-500/25 hover:border-emerald-500/40 text-white'
                                            : 'bg-white/[0.02] border-white/[0.06] hover:border-[#D4AF5A]/40 text-white/70'
                                            }`}
                                    >
                                        <div className="flex items-center justify-between w-full">
                                            <Icon className={`w-4 h-4 ${step.done ? 'text-emerald-400' : 'text-[#D4AF5A]'}`} />
                                            {step.done ? (
                                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                                            ) : (
                                                <span className="text-[10px] font-mono text-[#D4AF5A] group-hover:underline">0{step.id}</span>
                                            )}
                                        </div>
                                        <div>
                                            <div className="text-[11px] font-bold truncate text-white">
                                                {step.title}
                                            </div>
                                            <div className="text-[9px] text-[#A1A1AA] truncate">
                                                {step.done ? 'Completed' : step.desc}
                                            </div>
                                        </div>
                                    </Link>
                                );
                            })}
                        </div>
                    </motion.div>
                )}

                {/* ── CARDHOLDER IDENTITY & QUICK ACTIONS HUB ─────────────── */}
                <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4 }}
                    className="rounded-3xl p-6 md:p-8 border t-border t-bg-card relative overflow-hidden shadow-2xl"
                >
                    {/* Background decorative glow */}
                    <div className="absolute top-0 right-0 w-80 h-80 bg-[#C9A66B]/5 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />

                    <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 relative z-10">
                        {/* Avatar & Profile Identity */}
                        <div className="flex items-center gap-4 sm:gap-5">
                            <div className="relative shrink-0">
                                <div className="absolute -inset-1 rounded-2xl bg-gradient-to-r from-[#C9A66B]/50 to-[#9C7A43]/40 opacity-75 blur-sm" />
                                {profile_data.avatar ? (
                                    <img
                                        src={profile_data.avatar}
                                        alt={user?.name}
                                        className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover relative z-10 border-2 border-[#C9A66B]/30 bg-slate-900"
                                    />
                                ) : (
                                    <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-[#181818] flex items-center justify-center font-black text-2xl text-[#C9A66B] relative z-10 border-2 border-[#C9A66B]/40">
                                        {initials}
                                    </div>
                                )}
                                {stats.account_type === 'business' && (
                                    <span className="absolute -bottom-1 -right-1 bg-[#C9A66B] text-[9px] font-black tracking-wider px-1.5 py-0.5 rounded-full text-[#0A0A0A] border border-[#D6B77A]/50 z-20 shadow-md">
                                        BIZ
                                    </span>
                                )}
                            </div>

                            <div className="min-w-0">
                                <div className="flex items-center gap-2 flex-wrap mb-1">
                                    <h2 className="text-xl sm:text-2xl font-black t-text-primary tracking-tight leading-tight">
                                        {user?.name}
                                    </h2>
                                    {stats.account_type === 'business' ? (
                                        <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#D4AF5A]/15 t-text-gold-label border border-[#D4AF5A]/30 flex items-center gap-1">
                                            <Building className="w-3 h-3" /> Business
                                        </span>
                                    ) : (
                                        <span className="text-xs font-bold px-2.5 py-0.5 rounded-full t-bg-soft t-text-on-dark-soft border t-border-faint flex items-center gap-1">
                                            <User className="w-3 h-3" /> Personal
                                        </span>
                                    )}
                                </div>
                                <div className="text-xs sm:text-sm t-text-secondary font-semibold mb-2">
                                    @{user?.username} {profile_data.tagline && `• ${profile_data.tagline}`}
                                </div>

                                {/* Public Link Pill with 1-Click Copy & Preview */}
                                <div className="flex items-center gap-2 flex-wrap">
                                    <div className="inline-flex items-center t-bg-overlay border t-border rounded-xl px-3 py-1.5 text-xs t-text-on-dark-soft gap-2 max-w-full">
                                        <span className="text-[#D4AF5A] font-mono text-[11px] truncate max-w-[180px] sm:max-w-[260px]">
                                            {resolvedPublicUrl.replace(/^https?:\/\//, '')}
                                        </span>
                                        <button
                                            onClick={handleCopyLink}
                                            className={`p-1 rounded-lg transition-all flex items-center gap-1 font-bold text-[11px] ${copied
                                                ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-300 border border-emerald-500/30'
                                                : 'hover:t-bg-soft t-text-on-dark-soft hover:t-text-primary'
                                                }`}
                                            title="Copy public link"
                                        >
                                            {copied ? (
                                                <><Check className="w-3.5 h-3.5 text-emerald-400" /> Copied!</>
                                            ) : (
                                                <><Copy className="w-3.5 h-3.5" /> Copy</>
                                            )}
                                        </button>
                                    </div>

                                    <a
                                        href={`/p/${user?.username}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#C9A66B]/15 hover:bg-[#C9A66B]/25 border border-[#C9A66B]/35 text-[#C9A66B] hover:t-text-primary text-xs font-bold transition-all"
                                    >
                                        <ExternalLink className="w-3.5 h-3.5" /> Preview Profile
                                    </a>

                                    {cardPhotoUrl && (
                                        <button
                                            type="button"
                                            onClick={() => setShowCardPhotoModal(true)}
                                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#C9A66B]/15 hover:bg-[#C9A66B]/25 border border-[#C9A66B]/30 text-[#C9A66B] hover:t-text-primary text-xs font-bold transition-all shadow-sm group"
                                            title="View printed physical NFC card"
                                        >
                                            <CreditCard className="w-3.5 h-3.5 text-[#C9A66B] group-hover:scale-110 transition-transform" />
                                            <span>View Physical Card</span>
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Status Badges & Hardware Indicators */}
                        <div className="flex flex-row lg:flex-col items-start lg:items-end gap-2.5 shrink-0 w-full lg:w-auto pt-2 lg:pt-0 border-t lg:border-t-0 t-border">
                            <div className="flex items-center gap-2 flex-wrap">
                                <span className={`text-xs font-bold px-3 py-1.5 rounded-full border flex items-center gap-1.5 ${stats.nfc_active
                                    ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                                    : 't-bg-subtle t-text-on-dark-muted t-border-faint'
                                    }`}>
                                    <span className={`w-2 h-2 rounded-full ${stats.nfc_active ? 'bg-emerald-400 animate-pulse' : 'bg-white/30'}`} />
                                    {stats.nfc_active ? 'NFC Card Active' : 'NFC Inactive'}
                                </span>

                                <span className={`text-xs font-bold px-3 py-1.5 rounded-full border flex items-center gap-1.5 ${stats.has_system_access
                                    ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                                    : 'bg-red-500/15 text-red-300 border-red-500/30'
                                    }`}>
                                    {stats.has_system_access ? '✓ Full Access' : '✗ No Access'}
                                </span>
                            </div>

                            {/* Order / Hardware Action Button */}
                            {stats.nfc_active ? (
                                <a
                                    href={public_url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-1.5 text-xs font-bold px-3.5 py-1.5 rounded-full bg-[#D4AF5A]/20 hover:bg-[#D4AF5A]/30 text-[#D4AF5A] border border-[#D4AF5A]/40 shadow-sm transition-all"
                                >
                                    <SmartphoneNfc className="w-3.5 h-3.5" /> View Digital Card
                                </a>
                            ) : latest_order?.nfc_card?.status === 'ready_to_ship' || latest_order?.status === 'processing' ? (
                                <div className="inline-flex items-center gap-2">
                                    <span className="text-[11px] t-text-muted hidden sm:inline">Your Smart Card has been prepared:</span>
                                    <Link
                                        href={(latest_order?.nfc_card?.activation_token || latest_order?.nfc_card?.activation_code) ? `/activate-card/${latest_order.nfc_card.activation_token || latest_order.nfc_card.activation_code}` : '/dashboard/card-orders'}
                                        className="inline-flex items-center gap-1.5 text-xs font-bold px-3.5 py-1.5 rounded-full bg-[#D4AF5A] hover:bg-[#E8CB87] text-[#0A0A0A] shadow-md transition-all"
                                    >
                                        <Sparkles className="w-3.5 h-3.5" /> Activate My Card
                                    </Link>
                                </div>
                            ) : latest_order?.status === 'shipped' ? (
                                <div className="inline-flex items-center gap-2">
                                    <span className="text-[11px] t-text-muted hidden sm:inline">
                                        Card in transit {latest_order.tracking_number ? `(${latest_order.tracking_number})` : ''}:
                                    </span>
                                    <Link
                                        href={(latest_order?.nfc_card?.activation_token || latest_order?.nfc_card?.activation_code) ? `/activate-card/${latest_order.nfc_card.activation_token || latest_order.nfc_card.activation_code}` : '/dashboard/card-orders'}
                                        className="inline-flex items-center gap-1.5 text-xs font-bold px-3.5 py-1.5 rounded-full bg-[#D4AF5A] hover:bg-[#E8CB87] text-[#0A0A0A] shadow-md transition-all"
                                    >
                                        <Truck className="w-3.5 h-3.5" /> Ready to Activate
                                    </Link>
                                </div>
                            ) : !latest_order ? (
                                <Link
                                    href="/dashboard/card-orders"
                                    className="inline-flex items-center gap-1.5 text-xs font-bold px-3.5 py-1.5 rounded-full bg-[#D4AF5A] hover:bg-[#E8CB87] text-[#0A0A0A] shadow-lg shadow-[#D4AF5A]/20 transition-all"
                                >
                                    <Package className="w-3.5 h-3.5" /> Order Smart Card
                                </Link>
                            ) : (
                                <Link
                                    href="/dashboard/card-orders"
                                    className="inline-flex items-center gap-1.5 text-xs font-bold px-3.5 py-1.5 rounded-full bg-white/[0.08] hover:bg-white/[0.12] t-text-primary border t-border transition-all"
                                >
                                    <Clock className="w-3.5 h-3.5" /> View Order Status
                                </Link>
                            )}
                        </div>
                    </div>

                    {/* Quick Navigation Chips */}
                    <div className="mt-6 pt-5 border-t t-border flex items-center gap-2 overflow-x-auto pb-1 text-xs">
                        <span className="t-text-muted font-bold uppercase tracking-wider text-[10px] shrink-0 mr-1">Quick Links:</span>
                        <Link href="/profile" className="px-3 py-1.5 rounded-xl t-bg-surface t-hover-bg-elevated t-text-secondary hover:t-text-primary border t-border hover:border-[#C9A66B]/30 font-semibold shrink-0 transition-colors">
                            Edit Profile & Links
                        </Link>
                        <Link href="/dashboard/qr-vault" className="px-3 py-1.5 rounded-xl t-bg-surface t-hover-bg-elevated t-text-secondary hover:t-text-primary border t-border hover:border-[#C9A66B]/30 font-semibold shrink-0 transition-colors">
                            QR Vault ({payment_details.length})
                        </Link>
                        <Link href="/dashboard/portfolio" className="px-3 py-1.5 rounded-xl t-bg-surface t-hover-bg-elevated t-text-secondary hover:t-text-primary border t-border hover:border-[#C9A66B]/30 font-semibold shrink-0 transition-colors">
                            Portfolio Editor
                        </Link>
                        {stats.account_type === 'business' && isStoreEnabled && (
                            <Link href="/dashboard/store" className="px-3 py-1.5 rounded-xl t-bg-surface t-hover-bg-elevated t-text-secondary hover:t-text-primary border t-border hover:border-[#C9A66B]/30 font-semibold shrink-0 transition-colors">
                                Manage Store & Services
                            </Link>
                        )}
                        <Link href="/dashboard/card-orders" className="px-3 py-1.5 rounded-xl t-bg-surface t-hover-bg-elevated t-text-secondary hover:t-text-primary border t-border hover:border-[#C9A66B]/30 font-semibold shrink-0 transition-colors">
                            Card Orders
                        </Link>
                    </div>
                </motion.div>

                {!stats.has_system_access ? (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="text-center py-16 px-6 rounded-3xl border t-border t-bg-card"
                    >
                        <div className="w-16 h-16 rounded-2xl bg-[#C9A66B]/15 border border-[#C9A66B]/30 flex items-center justify-center text-3xl mx-auto mb-4 text-[#C9A66B]">
                            <Lock className="w-8 h-8" />
                        </div>
                        <h3 className="text-2xl font-black t-text-primary mb-2">Dashboard Locked</h3>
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
                        {/* ── PRIMARY KPI METRICS GRID ───────────────────────────── */}
                        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                            {/* Card Taps & Profile Views (For ALL users) */}
                            <StatCard
                                icon={<Eye className="w-5 h-5" />}
                                label="Card Taps / Views"
                                value={analytics_metrics?.total_views ?? stats.total_views ?? 0}
                                subtext="Last 30 days traffic"
                                href="/dashboard/analytics"
                            />

                            {/* Contact Saves / vCard Downloads */}
                            <StatCard
                                icon={<Download className="w-5 h-5" />}
                                label="Contact Downloads"
                                value={analytics_metrics?.total_downloads ?? stats.total_downloads ?? 0}
                                subtext={`${analytics_metrics?.conversion_rate ?? stats.conversion_rate ?? 0}% conversion rate`}
                                href="/dashboard/analytics"
                            />

                            {/* Network Contacts */}
                            <StatCard
                                icon={<Globe className="w-5 h-5" />}
                                label="Network Contacts"
                                value={stats.network_count}
                                subtext={`${stats.followers_count} inbound followers`}
                                href="/dashboard/network"
                            />

                            {/* Fourth Card: Leads for Business, Payment Methods for Personal */}
                            {stats.account_type === 'business' ? (
                                <StatCard
                                    icon={<Target className="w-5 h-5" />}
                                    label="Leads Captured"
                                    value={stats.leads_count}
                                    subtext="Prospective clients"
                                    href="/dashboard/leads"
                                />
                            ) : (
                                <StatCard
                                    icon={<CreditCard className="w-5 h-5" />}
                                    label="Payment QR Vault"
                                    value={payment_details.length}
                                    subtext="GCash, Maya & QR PH"
                                    href="/dashboard/qr-vault"
                                />
                            )}
                        </div>

                        {/* Extra Business Stat Cards (Store Orders & Quotes) */}
                        {stats.account_type === 'business' && isStoreEnabled && (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <StatCard
                                    icon={<ShoppingCart className="w-5 h-5" />}
                                    label="Store Orders"
                                    value={stats.orders_count}
                                    subtext="E-commerce purchases"
                                    href="/dashboard/orders"
                                />
                                <StatCard
                                    icon={<FileText className="w-5 h-5" />}
                                    label="Service Quotes"
                                    value={stats.quotes_count}
                                    subtext="Custom inquiries"
                                    href="/dashboard/quotes"
                                />
                            </div>
                        )}

                        {/* ── TEAM MANAGEMENT WIDGET (for business accounts) ─────── */}
                        {team_stats && (
                            <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="rounded-2xl p-5 border border-[#D4AF5A]/20 t-bg-card flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                            >
                                <div className="flex items-center gap-3.5">
                                    <div className="w-10 h-10 rounded-xl bg-[#D4AF5A]/15 border border-[#D4AF5A]/30 flex items-center justify-center text-[#D4AF5A]">
                                        <Users className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <div className="font-bold t-text-primary text-sm">Team & Corporate Card Management</div>
                                        <div className="text-xs t-text-on-dark-muted flex items-center gap-3 mt-0.5">
                                            <span><strong>{team_stats.active_members}</strong> / {team_stats.total_members} Active Seats</span>
                                            <span>•</span>
                                            <span><strong>{team_stats.unassigned_cards}</strong> Unassigned Cards in Pool</span>
                                        </div>
                                    </div>
                                </div>
                                <Link
                                    href="/dashboard/team"
                                    className="inline-flex items-center gap-1.5 text-xs font-bold px-4 py-2 rounded-xl bg-[#D4AF5A] hover:bg-[#F4D58D] text-[#0D0D0F] shadow-md shadow-[#D4AF5A]/20 transition-all shrink-0"
                                >
                                    Manage Team Members →
                                </Link>
                            </motion.div>
                        )}

                        {/* ── ACTIVITY & PERFORMANCE FEEDS ──────────────────────── */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                            {/* Section 1: Inbound Connections for Personal / Leads for Business */}
                            {stats.account_type === 'personal' ? (
                                <Panel
                                    title="Recent Inbound Connections"
                                    icon={<Globe className="w-4 h-4" />}
                                    linkLabel="View Network"
                                    linkHref="/dashboard/network"
                                >
                                    {recent_connections && recent_connections.length > 0 ? (
                                        <div className="divide-y divide-white/5">
                                            {recent_connections.map((conn: any) => (
                                                <Link
                                                    key={conn.id}
                                                    href={`/p/${conn.username}`}
                                                    className="py-3 px-2.5 -mx-2 rounded-xl hover:bg-white/[0.04] transition-all flex items-center justify-between gap-3 group block"
                                                >
                                                    <div className="flex items-center gap-3 min-w-0">
                                                        <div className="w-9 h-9 rounded-xl t-bg-surface border t-border flex items-center justify-center font-bold text-sm t-text-gold-label shrink-0 overflow-hidden group-hover:border-[#D4AF5A]/40 transition-colors">
                                                            {conn.avatar ? (
                                                                <img src={conn.avatar} alt="" className="w-full h-full object-cover" />
                                                            ) : (
                                                                conn.name.slice(0, 2).toUpperCase()
                                                            )}
                                                        </div>
                                                        <div className="min-w-0">
                                                            <div className="font-semibold text-sm t-text-primary truncate group-hover:t-text-gold-label transition-colors">{conn.name}</div>
                                                            <div className="text-xs t-text-on-dark-muted truncate">@{conn.username}</div>
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center gap-2 shrink-0">
                                                        <span className="text-[11px] t-text-on-dark-faint">{conn.created_at}</span>
                                                        <ChevronRight className="w-4 h-4 t-text-on-dark-faint group-hover:text-[#D4AF5A] group-hover:translate-x-0.5 transition-all" />
                                                    </div>
                                                </Link>
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="text-center py-8">
                                            <div className="w-12 h-12 rounded-2xl t-bg-subtle flex items-center justify-center mx-auto mb-2 t-text-on-dark-muted">
                                                <Handshake className="w-6 h-6" />
                                            </div>
                                            <p className="text-xs t-text-on-dark-muted max-w-xs mx-auto mb-3">
                                                No connections yet. Tap your NFC card or share your public link to instantly receive contact saves!
                                            </p>
                                            <button
                                                onClick={handleCopyLink}
                                                className="text-xs font-bold text-[#D4AF5A] hover:t-text-gold-label underline"
                                            >
                                                Copy Your Card Link
                                            </button>
                                        </div>
                                    )}
                                </Panel>
                            ) : (
                                <Panel
                                    title="Recent Leads"
                                    icon={<Target className="w-4 h-4" />}
                                    linkLabel="View All Leads"
                                    linkHref="/dashboard/leads"
                                >
                                    {recent_leads && recent_leads.length > 0 ? (
                                        <div className="divide-y divide-white/5">
                                            {recent_leads.map((lead: any) => (
                                                <Link
                                                    key={lead.id}
                                                    href="/dashboard/leads"
                                                    className="py-3 px-2.5 -mx-2 rounded-xl hover:bg-white/[0.04] transition-all flex items-center justify-between gap-3 group block"
                                                >
                                                    <div>
                                                        <div className="font-semibold text-sm t-text-primary group-hover:t-text-gold-label transition-colors">{lead.lead_name}</div>
                                                        <div className="text-xs t-text-on-dark-muted">{lead.lead_email}</div>
                                                    </div>
                                                    <div className="flex items-center gap-2 shrink-0">
                                                        <span className="text-[11px] t-text-on-dark-faint">{fmtDate(lead.created_at)}</span>
                                                        <ChevronRight className="w-4 h-4 t-text-on-dark-faint group-hover:text-[#D4AF5A] group-hover:translate-x-0.5 transition-all" />
                                                    </div>
                                                </Link>
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="text-center py-8 text-xs t-text-on-dark-muted">
                                            No leads captured yet.
                                        </div>
                                    )}
                                </Panel>
                            )}

                            {/* Section 2: Store Orders for Business / 30-Day Growth for Personal */}
                            {stats.account_type === 'business' && isStoreEnabled ? (
                                <Panel
                                    title="Recent Store Orders"
                                    icon={<ShoppingCart className="w-4 h-4" />}
                                    linkLabel="View All Orders"
                                    linkHref="/dashboard/orders"
                                >
                                    {recent_orders && recent_orders.length > 0 ? (
                                        <div className="divide-y divide-white/5">
                                            {recent_orders.map((order: any) => (
                                                <Link
                                                    key={order.id}
                                                    href="/dashboard/orders"
                                                    className="py-3 px-2.5 -mx-2 rounded-xl hover:bg-white/[0.04] transition-all flex items-center justify-between gap-3 group block"
                                                >
                                                    <div>
                                                        <div className="font-semibold text-sm t-text-primary group-hover:t-text-gold-label transition-colors">{order.customer_name}</div>
                                                        <div className="text-xs font-bold text-emerald-400">
                                                            {order.total > 0 ? `₱${Number(order.total).toLocaleString()}` : 'Quote/TBD'}
                                                        </div>
                                                    </div>
                                                    <div className="text-right flex items-center gap-2">
                                                        <div>
                                                            <span
                                                                className="text-[10px] font-bold px-2 py-0.5 rounded-full border inline-block mb-1 capitalize"
                                                                style={{
                                                                    background: `${STATUS_ORDER_COLORS[order.payment_status] ?? '#94a3b8'}22`,
                                                                    color: STATUS_ORDER_COLORS[order.payment_status] ?? '#94a3b8',
                                                                    borderColor: `${STATUS_ORDER_COLORS[order.payment_status] ?? '#94a3b8'}44`
                                                                }}
                                                            >
                                                                {order.payment_status}
                                                            </span>
                                                            <div className="text-[11px] t-text-on-dark-faint">{fmtDate(order.created_at)}</div>
                                                        </div>
                                                        <ChevronRight className="w-4 h-4 t-text-on-dark-faint group-hover:text-[#D4AF5A] group-hover:translate-x-0.5 transition-all shrink-0" />
                                                    </div>
                                                </Link>
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="text-center py-8 text-xs t-text-on-dark-muted">
                                            No store orders received yet.
                                        </div>
                                    )}
                                </Panel>
                            ) : (
                                <Panel
                                    title="30-Day Engagement Velocity"
                                    icon={<Sparkles className="w-4 h-4" />}
                                    linkLabel="View Analytics"
                                    linkHref="/dashboard/analytics"
                                >
                                    <div className="space-y-4">
                                        <div className="grid grid-cols-3 gap-3 text-center">
                                            <Link
                                                href="/dashboard/analytics"
                                                className="t-bg-subtle hover:t-bg-soft p-3 rounded-xl border t-border-faint hover:border-[#D4AF5A]/40 transition-all block group"
                                                title="View profile views analytics"
                                            >
                                                <div className="text-xs t-text-on-dark-muted group-hover:t-text-gold-label mb-1 transition-colors flex items-center justify-center gap-1">
                                                    <span>Views</span>
                                                    <ArrowUpRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                                                </div>
                                                <div className="text-xl font-black text-[#A98225] dark:text-[#D4AF5A]">{analytics_metrics?.total_views ?? 0}</div>
                                            </Link>
                                            <Link
                                                href="/dashboard/analytics"
                                                className="t-bg-subtle hover:t-bg-soft p-3 rounded-xl border t-border-faint hover:border-emerald-500/40 transition-all block group"
                                                title="View contact downloads analytics"
                                            >
                                                <div className="text-xs t-text-on-dark-muted group-hover:text-emerald-600 dark:group-hover:text-emerald-300 mb-1 transition-colors flex items-center justify-center gap-1">
                                                    <span>Downloads</span>
                                                    <ArrowUpRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                                                </div>
                                                <div className="text-xl font-black text-emerald-700 dark:text-emerald-400">{analytics_metrics?.total_downloads ?? 0}</div>
                                            </Link>
                                            <Link
                                                href="/dashboard/analytics"
                                                className="t-bg-subtle hover:t-bg-soft p-3 rounded-xl border t-border-faint hover:border-blue-500/40 transition-all block group"
                                                title="View conversion rate analytics"
                                            >
                                                <div className="text-xs t-text-on-dark-muted group-hover:text-blue-600 dark:group-hover:text-blue-300 mb-1 transition-colors flex items-center justify-center gap-1">
                                                    <span>Conversion</span>
                                                    <ArrowUpRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                                                </div>
                                                <div className="text-xl font-black text-blue-700 dark:text-blue-400">{analytics_metrics?.conversion_rate ?? 0}%</div>
                                            </Link>
                                        </div>

                                        <div className="p-4 rounded-xl bg-gradient-to-r from-amber-500/10 to-orange-500/5 border border-amber-500/20 flex items-start gap-3">
                                            <Target className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                                            <div className="text-xs">
                                                <div className="font-bold text-amber-800 dark:text-amber-300 mb-1">
                                                    {isStoreEnabled ? 'Want Lead Capture & Store Orders?' : 'Want Lead Capture & Client CRM?'}
                                                </div>
                                                <p className="text-[#5F5D57] dark:t-text-on-dark-soft mb-2 leading-relaxed font-medium">
                                                    {isStoreEnabled
                                                        ? 'Upgrade to a Business account to collect inquiries directly and sell products/services on your profile.'
                                                        : 'Upgrade to a Business account to collect inquiries directly, capture qualified leads, and grow your network.'}
                                                </p>
                                                <Link
                                                    href="/pricing"
                                                    className="inline-flex items-center gap-1 font-bold text-amber-700 hover:text-amber-900 dark:text-amber-400 dark:hover:text-amber-300 underline"
                                                >
                                                    View Business Upgrade Options →
                                                </Link>
                                            </div>
                                        </div>
                                    </div>
                                </Panel>
                            )}

                        </div>

                        {/* Recent Quotes for Business Accounts */}
                        {stats.account_type === 'business' && recent_quotes && recent_quotes.length > 0 && (
                            <Panel
                                title="Recent Quote Requests"
                                icon={<FileText className="w-4 h-4" />}
                                linkLabel="View All Quotes"
                                linkHref="/dashboard/quotes"
                            >
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                                    {recent_quotes.map((q: any) => (
                                        <Link
                                            key={q.id}
                                            href="/dashboard/quotes"
                                            className="p-3.5 rounded-xl t-bg-surface t-hover-bg-elevated border t-border hover:border-[#D4AF5A]/30 flex flex-col justify-between transition-all group block shadow-sm"
                                        >
                                            <div>
                                                <div className="flex justify-between items-start gap-2 mb-1.5">
                                                    <span className="font-semibold text-sm t-text-primary group-hover:t-text-gold-label transition-colors">{q.customer_name}</span>
                                                    <span
                                                        className="text-[10px] font-bold px-2 py-0.5 rounded-full border capitalize shrink-0"
                                                        style={{
                                                            background: `${STATUS_QUOTE_COLORS[q.status] ?? '#94a3b8'}22`,
                                                            color: STATUS_QUOTE_COLORS[q.status] ?? '#94a3b8',
                                                            borderColor: `${STATUS_QUOTE_COLORS[q.status] ?? '#94a3b8'}44`
                                                        }}
                                                    >
                                                        {q.status}
                                                    </span>
                                                </div>
                                                {q.product && (
                                                    <div className="text-xs text-[#D4AF5A] flex items-center gap-1 mb-2">
                                                        <Package className="w-3.5 h-3.5" /> {q.product.name}
                                                    </div>
                                                )}
                                            </div>
                                            <div className="flex items-center justify-between text-[11px] t-text-on-dark-faint pt-2 border-t t-border-faint">
                                                <span>{fmtDate(q.created_at)}</span>
                                                <ChevronRight className="w-3.5 h-3.5 t-text-on-dark-faint group-hover:text-[#D4AF5A] group-hover:translate-x-0.5 transition-all" />
                                            </div>
                                        </Link>
                                    ))}
                                </div>
                            </Panel>
                        )}
                    </>
                )}

            </div>

            {/* ── PHYSICAL CARD PHOTO MODAL ───────────────────────── */}
            <AnimatePresence>
                {showCardPhotoModal && cardPhotoUrl && (
                    <div
                        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
                        onClick={() => setShowCardPhotoModal(false)}
                    >
                        <motion.div
                            initial={{ opacity: 0, scale: 0.94, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.94, y: 20 }}
                            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                            className="relative w-full max-w-2xl rounded-3xl border t-border-subtle bg-gradient-to-b from-slate-900/95 to-slate-950/95 shadow-2xl p-6 sm:p-7 overflow-hidden text-left"
                            onClick={(e) => e.stopPropagation()}
                        >
                            {/* Decorative background glow */}
                            <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />

                            {/* Header */}
                            <div className="flex items-start justify-between gap-4 mb-5 relative z-10">
                                <div>
                                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-[11px] font-bold tracking-wide uppercase mb-2">
                                        <CreditCard className="w-3.5 h-3.5" />
                                        Physical Hardware
                                    </div>
                                    <h3 className="text-xl sm:text-2xl font-black t-text-primary tracking-tight">
                                        Your Printed Physical Card
                                    </h3>
                                    <p className="text-xs sm:text-sm t-text-on-dark-muted mt-0.5">
                                        High-resolution photo of your manufactured NFC smart business card.
                                    </p>
                                </div>
                                <button
                                    onClick={() => setShowCardPhotoModal(false)}
                                    className="p-2 rounded-xl t-text-on-dark-muted hover:t-text-primary t-bg-subtle hover:t-bg-soft transition-colors border t-border-faint"
                                    title="Close dialog (Esc)"
                                >
                                    <X className="w-5 h-5" />
                                </button>
                            </div>

                            {/* Photo Presentation Area - Clickable to fullscreen */}
                            <div
                                onClick={() => setIsFullScreenPhoto(true)}
                                className="group relative rounded-2xl overflow-hidden border t-border-faint bg-black/60 cursor-pointer shadow-xl transition-all duration-300 hover:border-amber-400/50"
                                title="Click to view full screen"
                            >
                                <img
                                    src={cardPhotoUrl}
                                    alt="Printed Physical Card"
                                    className="w-full max-h-[50vh] sm:max-h-[56vh] object-contain mx-auto block transition-transform duration-500 group-hover:scale-[1.02]"
                                />

                                {/* Hover overlay badge */}
                                <div className="absolute inset-0 t-bg-overlay opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
                                    <span className="px-4 py-2 rounded-xl bg-black/75 border t-border-subtle t-text-primary font-bold text-xs flex items-center gap-2 backdrop-blur-md shadow-xl transform translate-y-2 group-hover:translate-y-0 transition-transform">
                                        <Maximize2 className="w-4 h-4 text-amber-400" />
                                        Click to view full screen
                                    </span>
                                </div>

                                <span className="absolute bottom-3 right-3 px-2.5 py-1 rounded-lg bg-black/70 border t-border-faint text-[11px] t-text-on-dark-soft backdrop-blur-sm flex items-center gap-1.5">
                                    <Maximize2 className="w-3 h-3 text-amber-400" /> Full Screen
                                </span>
                            </div>

                            {/* Action Bar */}
                            <div className="mt-5 pt-4 border-t t-border-faint flex items-center justify-between gap-3 flex-wrap relative z-10">
                                <span className="text-xs t-text-on-dark-muted">
                                    Click card image to expand to full screen.
                                </span>

                                <div className="flex items-center gap-2">
                                    <a
                                        href={cardPhotoUrl}
                                        download
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl t-bg-soft hover:t-bg-subtle border t-border-faint t-text-primary text-xs font-bold transition-all"
                                    >
                                        <Download className="w-4 h-4" /> Download
                                    </a>
                                    <button
                                        type="button"
                                        onClick={() => setIsFullScreenPhoto(true)}
                                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black text-xs transition-all shadow-lg shadow-amber-500/20"
                                    >
                                        <Maximize2 className="w-4 h-4" /> Open Full Screen
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* ── FULL SCREEN LIGHTBOX ─────────────────────────────── */}
            <AnimatePresence>
                {isFullScreenPhoto && cardPhotoUrl && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-2xl flex flex-col justify-between p-4 sm:p-6 select-none"
                        onClick={() => setIsFullScreenPhoto(false)}
                    >
                        {/* Top Bar */}
                        <div
                            className="flex items-center justify-between gap-4 z-10 w-full max-w-7xl mx-auto"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className="flex items-center gap-2 t-text-primary">
                                <CreditCard className="w-5 h-5 text-amber-400" />
                                <span className="text-sm font-black tracking-wide">
                                    {user?.name ? `${user.name}'s Physical Card` : 'Physical Card Photo'}
                                </span>
                            </div>

                            <div className="flex items-center gap-2">
                                <a
                                    href={cardPhotoUrl}
                                    download
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="p-2.5 rounded-xl t-bg-soft hover:t-bg-soft t-text-primary transition-colors border t-border-faint text-xs font-bold flex items-center gap-1.5"
                                    title="Download image"
                                >
                                    <Download className="w-4 h-4" />
                                    <span className="hidden sm:inline">Download</span>
                                </a>

                                <button
                                    onClick={() => setIsFullScreenPhoto(false)}
                                    className="p-2.5 rounded-xl t-bg-soft hover:t-bg-soft t-text-primary transition-colors border t-border-faint"
                                    title="Exit full screen (Esc)"
                                >
                                    <Minimize2 className="w-5 h-5" />
                                </button>
                            </div>
                        </div>

                        {/* Centered Image */}
                        <div className="flex-1 flex items-center justify-center p-2 sm:p-6 overflow-hidden">
                            <motion.img
                                initial={{ scale: 0.9, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                exit={{ scale: 0.9, opacity: 0 }}
                                transition={{ type: 'spring', damping: 25, stiffness: 260 }}
                                src={cardPhotoUrl}
                                alt="Physical Card Full Screen"
                                className="max-h-[85vh] max-w-[95vw] object-contain rounded-2xl shadow-2xl border t-border-faint"
                                onClick={(e) => e.stopPropagation()}
                            />
                        </div>

                        {/* Bottom Instruction */}
                        <div className="text-center text-xs t-text-on-dark-muted z-10">
                            Click outside or press <kbd className="px-1.5 py-0.5 rounded t-bg-soft t-text-on-dark-soft font-mono text-[11px]">ESC</kbd> to exit full screen
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </DashboardLayout>
    );
}
