import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Head, Link, useForm, router, usePage } from '@inertiajs/react';
import DashboardLayout from '@/Layouts/DashboardLayout';
import { useTheme } from '@/Contexts/ThemeContext';
import {
    Calendar,
    Clock,
    Video,
    Plus,
    Trash2,
    Edit3,
    CheckCircle2,
    XCircle,
    Copy,
    Check,
    ExternalLink,
    ShieldCheck,
    AlertCircle,
    Sparkles,
    ChevronRight,
    User,
    Mail,
    Phone,
    Building,
    FileText,
    Radio,
    X,
    Lock,
    ArrowRight,
    ArrowLeft,
    MapPin,
    AlertTriangle,
    SlidersHorizontal
} from 'lucide-react';

interface MeetingType {
    id: number;
    name: string;
    slug: string;
    description: string | null;
    duration_minutes: number;
    buffer_before_minutes: number;
    buffer_after_minutes: number;
    location_type: string;
    location_details: string | null;
    color: string;
    is_active: boolean;
}

interface Booking {
    id: number;
    booking_token: string;
    visitor_name: string;
    visitor_email: string;
    visitor_phone: string | null;
    visitor_company: string | null;
    purpose: string;
    message: string | null;
    start_datetime: string;
    end_datetime: string;
    status: string;
    google_meet_link: string | null;
    location_details: string | null;
    cancellation_reason: string | null;
    cancelled_by: string | null;
    meeting_type: MeetingType | null;
}

interface WeeklyRule {
    id?: number;
    day_of_week: number;
    start_time: string;
    end_time: string;
    is_available: boolean;
}

interface BlockedTime {
    id: number;
    start_datetime: string;
    end_datetime: string;
    reason: string | null;
    is_all_day: boolean;
}

interface Props {
    upcomingBookings: Booking[];
    pastBookings: Booking[];
    meetingTypes: MeetingType[];
    weeklyRules: WeeklyRule[];
    blockedTimes: BlockedTime[];
    bookingUrl: string | null;
    googleMeetLink?: string;
    has_system_access?: boolean;
}

const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export default function Meetings({
    upcomingBookings = [],
    pastBookings = [],
    meetingTypes = [],
    weeklyRules: initialWeeklyRules = [],
    blockedTimes = [],
    bookingUrl,
    googleMeetLink = '',
    has_system_access = false,
}: Props) {
    const { auth } = usePage<any>().props;
    const isBusiness = auth?.user?.account_type === 'business';
    const { resolvedTheme } = useTheme();
    const isDark = resolvedTheme === 'dark';

    // ── Theme color map (no hardcoded hex in JSX) ──────────────────────────
    const tc = {
        card: isDark ? '#1B1B1F' : '#FFFFFF',
        cardInner: isDark ? '#151518' : '#F8F6F1',
        canvas: isDark ? '#0D0D0F' : '#F5F3EE',
        elevated: isDark ? '#222226' : '#FFFFFF',
        border: isDark ? '#2A2A2F' : '#E5E1D8',
        borderStrong: isDark ? '#34343A' : '#D8D3C8',
        textPrimary: isDark ? '#F8F7F2' : '#17171A',
        textSecondary: isDark ? '#B5B1A8' : '#5F5D57',
        textMuted: isDark ? '#77746D' : '#858179',
        gold: isDark ? '#D4AF5A' : '#C9A227',
        goldLight: isDark ? '#F4D58D' : '#D4AF5A',
        inputBg: isDark ? '#0D0D0F' : '#FFFFFF',
        shadow: isDark ? '0 4px 20px rgba(0,0,0,0.35)' : '0 4px 20px rgba(20,20,20,0.06)',
        shadowLg: isDark ? '0 10px 30px rgba(0,0,0,0.5)' : '0 10px 30px rgba(20,20,20,0.08)',
    };

    const [activeTab, setActiveTab] = useState<'upcoming' | 'types' | 'availability' | 'blocked' | 'history'>('upcoming');
    const [mobileSubpage, setMobileSubpage] = useState<'hub' | 'upcoming' | 'types' | 'availability' | 'blocked' | 'history'>('hub');
    const [copiedUrl, setCopiedUrl] = useState(false);
    const [copiedMeetId, setCopiedMeetId] = useState<number | null>(null);

    // Meet Link Form
    const meetForm = useForm({
        google_meet_link: googleMeetLink,
    });
    const [meetClientError, setMeetClientError] = useState('');
    const [availabilityClientErrors, setAvailabilityClientErrors] = useState<Record<number, string>>({});
    const [blockedClientError, setBlockedClientError] = useState('');

    const getMinDateTimeLocal = () => {
        const now = new Date();
        now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
        return now.toISOString().slice(0, 16);
    };

    const handleSaveMeetLink = (e: React.FormEvent) => {
        e.preventDefault();
        const trimmed = meetForm.data.google_meet_link.trim();
        if (trimmed !== '' && !trimmed.startsWith('https://meet.google.com/')) {
            setMeetClientError('Google Meet link must start with https://meet.google.com/.');
            return;
        }
        setMeetClientError('');
        meetForm.clearErrors();
        meetForm.post('/dashboard/meetings/google-meet-link', {
            preserveScroll: true,
        });
    };

    // Modals
    const [typeModalOpen, setTypeModalOpen] = useState(false);
    const [editingType, setEditingType] = useState<MeetingType | null>(null);
    const [cancelModalBooking, setCancelModalBooking] = useState<Booking | null>(null);
    const [blockedModalOpen, setBlockedModalOpen] = useState(false);

    // Meeting Type Form
    const typeForm = useForm({
        name: '',
        description: '',
        duration_minutes: 30,
        buffer_before_minutes: 0,
        buffer_after_minutes: 15,
        location_type: 'google_meet',
        location_details: '',
        color: '#8b5cf6',
        is_active: true,
    });

    // Weekly Availability Form
    const availabilityForm = useForm({
        rules: initialWeeklyRules.map(r => ({
            day_of_week: r.day_of_week,
            start_time: r.start_time || '09:00',
            end_time: r.end_time || '17:00',
            is_available: Boolean(r.is_available),
        })),
    });

    // Blocked Date Form
    const blockedForm = useForm({
        start_datetime: '',
        end_datetime: '',
        reason: '',
        is_all_day: false,
    });

    // Cancel Reason Form
    const cancelForm = useForm({
        status: 'cancelled',
        reason: '',
    });

    const copyBookingUrl = () => {
        if (!bookingUrl) return;
        navigator.clipboard.writeText(bookingUrl);
        setCopiedUrl(true);
        setTimeout(() => setCopiedUrl(false), 2200);
    };

    const copyMeetLink = (bookingId: number, link: string) => {
        navigator.clipboard.writeText(link);
        setCopiedMeetId(bookingId);
        setTimeout(() => setCopiedMeetId(null), 2200);
    };

    const openCreateTypeModal = () => {
        setEditingType(null);
        typeForm.clearErrors();
        typeForm.setData({
            name: '',
            description: '',
            duration_minutes: 30,
            buffer_before_minutes: 0,
            buffer_after_minutes: 15,
            location_type: 'google_meet',
            location_details: '',
            color: '#8b5cf6',
            is_active: true,
        });
        setTypeModalOpen(true);
    };

    const openEditTypeModal = (type: MeetingType) => {
        setEditingType(type);
        typeForm.clearErrors();
        typeForm.setData({
            name: type.name,
            description: type.description || '',
            duration_minutes: type.duration_minutes,
            buffer_before_minutes: type.buffer_before_minutes,
            buffer_after_minutes: type.buffer_after_minutes,
            location_type: type.location_type,
            location_details: type.location_details || '',
            color: type.color || '#8b5cf6',
            is_active: type.is_active,
        });
        setTypeModalOpen(true);
    };

    const handleSaveType = (e: React.FormEvent) => {
        e.preventDefault();
        if (editingType) {
            typeForm.patch(`/dashboard/meetings/types/${editingType.id}`, {
                preserveScroll: true,
                onSuccess: () => setTypeModalOpen(false),
            });
        } else {
            typeForm.post('/dashboard/meetings/types', {
                preserveScroll: true,
                onSuccess: () => setTypeModalOpen(false),
            });
        }
    };

    const handleDeleteType = (id: number) => {
        if (confirm('Are you sure you want to remove this meeting type?')) {
            router.delete(`/dashboard/meetings/types/${id}`, { preserveScroll: true });
        }
    };

    const handleSaveAvailability = (e: React.FormEvent) => {
        e.preventDefault();
        const clientErrors: Record<number, string> = {};
        availabilityForm.data.rules.forEach((rule, idx) => {
            if (rule.is_available) {
                if (!rule.start_time || !rule.end_time) {
                    clientErrors[idx] = `Please enter both start and end times for ${dayNames[rule.day_of_week]}.`;
                } else if (rule.end_time <= rule.start_time) {
                    clientErrors[idx] = `End time must be after start time for ${dayNames[rule.day_of_week]}.`;
                }
            }
        });

        if (Object.keys(clientErrors).length > 0) {
            setAvailabilityClientErrors(clientErrors);
            return;
        }

        setAvailabilityClientErrors({});
        availabilityForm.clearErrors();
        availabilityForm.post('/dashboard/meetings/availability', { preserveScroll: true });
    };

    const applyWeekdayPreset = () => {
        const updated = availabilityForm.data.rules.map(rule => {
            // Monday (1) to Friday (5)
            const isWeekday = rule.day_of_week >= 1 && rule.day_of_week <= 5;
            return {
                ...rule,
                start_time: '09:00',
                end_time: '17:00',
                is_available: isWeekday,
            };
        });
        setAvailabilityClientErrors({});
        availabilityForm.clearErrors();
        availabilityForm.setData('rules', updated);
    };

    const handleSaveBlocked = (e: React.FormEvent) => {
        e.preventDefault();
        const start = blockedForm.data.start_datetime ? new Date(blockedForm.data.start_datetime) : null;
        const end = blockedForm.data.end_datetime ? new Date(blockedForm.data.end_datetime) : null;

        if (!start || !end) {
            setBlockedClientError('Both start and end date & time are required.');
            return;
        }
        if (end <= start) {
            setBlockedClientError('End date & time must be later than start date & time.');
            return;
        }
        if (end <= new Date()) {
            setBlockedClientError('Blocked window cannot be completely in the past.');
            return;
        }

        setBlockedClientError('');
        blockedForm.clearErrors();
        blockedForm.post('/dashboard/meetings/blocked', {
            preserveScroll: true,
            onSuccess: () => {
                setBlockedModalOpen(false);
                blockedForm.reset();
                setBlockedClientError('');
            },
        });
    };

    const handleDeleteBlocked = (id: number) => {
        if (confirm('Remove this blocked time window?')) {
            router.delete(`/dashboard/meetings/blocked/${id}`, { preserveScroll: true });
        }
    };

    const handleCompleteBooking = (id: number) => {
        if (confirm('Mark this meeting as successfully completed?')) {
            router.patch(
                `/dashboard/meetings/bookings/${id}/status`,
                { status: 'completed' },
                { preserveScroll: true }
            );
        }
    };

    const handleCancelBooking = (e: React.FormEvent) => {
        e.preventDefault();
        if (!cancelModalBooking) return;

        cancelForm.patch(`/dashboard/meetings/bookings/${cancelModalBooking.id}/status`, {
            preserveScroll: true,
            onSuccess: () => {
                setCancelModalBooking(null);
                cancelForm.reset();
            },
        });
    };

    const formatDateDisplay = (dateStr: string) => {
        try {
            const date = new Date(dateStr);
            return date.toLocaleDateString('en-US', {
                weekday: 'short',
                month: 'short',
                day: 'numeric',
                year: 'numeric',
                hour: 'numeric',
                minute: '2-digit',
            });
        } catch {
            return dateStr;
        }
    };

    const completedCount = useMemo(() => {
        return pastBookings.filter(b => b.status === 'completed').length;
    }, [pastBookings]);

    const tabsContainerRef = useRef<HTMLDivElement>(null);
    const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

    const scrollTabToCenter = (tabKey: string) => {
        const tabEl = tabRefs.current[tabKey];
        const container = tabsContainerRef.current;
        if (tabEl && container) {
            const scrollLeft = tabEl.offsetLeft - (container.clientWidth / 2) + (tabEl.clientWidth / 2);
            container.scrollTo({ left: Math.max(0, scrollLeft), behavior: 'smooth' });
        }
    };

    useEffect(() => {
        scrollTabToCenter(activeTab);
    }, [activeTab]);

    const navigateToMobileSubpage = (subpage: 'hub' | 'upcoming' | 'types' | 'availability' | 'blocked' | 'history') => {
        if (subpage !== 'hub') {
            setActiveTab(subpage);
        }
        setMobileSubpage(subpage);
        if (typeof window !== 'undefined') {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    };

    const handleSwitchTab = (tab: 'upcoming' | 'types' | 'availability' | 'blocked' | 'history') => {
        setActiveTab(tab);
        setMobileSubpage(tab);
        setTimeout(() => scrollTabToCenter(tab), 50);
        if (typeof window !== 'undefined' && window.innerWidth < 1024) {
            setTimeout(() => {
                const target = document.getElementById('meetings-tab-content');
                if (target) {
                    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
            }, 80);
        }
    };

    return (
        <DashboardLayout title="Meetings">
            <Head title="Meeting Booking & Scheduling Engine — ArhiLikha" />

            <div className="space-y-6 max-w-7xl mx-auto pb-16">

                {/* ── NFC Card Inactive Alert Banner ── */}
                {!has_system_access && (
                    <div className="relative overflow-hidden rounded-2xl bg-amber-500/10 border border-amber-500/25 p-5 backdrop-blur-xl shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                        <div className="flex items-start gap-3.5">
                            <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-300 flex items-center justify-center shrink-0 mt-0.5 border border-amber-500/30">
                                <Lock className="w-5 h-5" />
                            </div>
                            <div>
                                <div className="flex items-center gap-2">
                                    <h3 className="text-sm font-bold text-amber-200">Public Booking Link Inactive</h3>
                                    <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                                        NFC Card Required
                                    </span>
                                </div>
                                <p className="text-xs text-amber-200/80 mt-1 max-w-2xl leading-relaxed">
                                    Your calendar booking page is currently locked to the public. Order or pair an ArhiLikha NFC Card to publish your booking link and accept appointments automatically.
                                </p>
                            </div>
                        </div>
                        <Link
                            href="/dashboard/card-orders"
                            className="shrink-0 px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-extrabold text-xs shadow-lg shadow-amber-500/20 transition-all transform hover:-translate-y-0.5 active:translate-y-0 flex items-center gap-1.5"
                        >
                            <span>Order ArhiLikha NFC Card</span>
                            <ChevronRight className="w-4 h-4" />
                        </Link>
                    </div>
                )}

                {/* ── Header & Quick Booking URL Box ── */}
                <div className="relative overflow-hidden rounded-2xl t-bg-card border t-border p-6 sm:p-8 backdrop-blur-xl shadow-2xl">
                    <div className="absolute top-0 right-0 w-96 h-96 bg-[#D4AF5A]/10 rounded-full blur-[110px] pointer-events-none" />

                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
                        <div>
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#D4AF5A]/10 border border-[#D4AF5A]/25 t-text-gold-label text-xs font-semibold mb-3">
                                <Sparkles className="w-3.5 h-3.5 text-[#D4AF5A]" />
                                <span>Built-in Scheduling Engine</span>
                            </div>
                            <h1 className="text-2xl sm:text-3xl font-extrabold t-text-primary tracking-tight">
                                Meetings & Calendar Hub
                            </h1>
                            <p className="text-xs sm:text-sm t-text-secondary mt-1 max-w-xl leading-relaxed">
                                Share your personal booking page, automate Google Meet rooms, and let clients schedule directly into your calendar without compromising your private schedule.
                            </p>
                        </div>

                        {/* Quick Booking URL Box */}
                        {bookingUrl && (
                            <div className="rounded-2xl t-bg-surface border t-border p-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0 shadow-lg">
                                <div>
                                    <div className="flex items-center gap-2">
                                        <p className="text-[11px] font-semibold t-text-secondary uppercase tracking-wider">
                                            Your Public Booking URL
                                        </p>
                                        {!has_system_access && (
                                            <span className="text-[9px] font-bold text-amber-400 bg-amber-400/10 border border-amber-400/20 px-1.5 py-0.5 rounded">
                                                Locked
                                            </span>
                                        )}
                                    </div>
                                    <p className="text-xs font-mono text-[#D4AF5A] truncate max-w-xs sm:max-w-sm mt-0.5">
                                        {bookingUrl}
                                    </p>
                                </div>

                                <div className="flex items-center gap-2">
                                    <button
                                        type="button"
                                        onClick={copyBookingUrl}
                                        className="flex-1 sm:flex-none py-2 px-3.5 rounded-xl bg-[#D4AF5A] hover:bg-[#F4D58D] text-[#0D0D0F] font-bold text-xs flex items-center justify-center gap-1.5 shadow-lg shadow-[#D4AF5A]/20 transition-all transform hover:-translate-y-0.5 active:translate-y-0"
                                    >
                                        {copiedUrl ? <Check className="w-3.5 h-3.5 text-emerald-800" /> : <Copy className="w-3.5 h-3.5" />}
                                        <span>{copiedUrl ? 'Copied' : 'Copy'}</span>
                                    </button>

                                    <a
                                        href={bookingUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="py-2 px-3 rounded-xl t-bg-card t-hover-bg-elevated border t-border t-text-primary text-xs font-medium flex items-center justify-center transition"
                                        title="Open public booking page"
                                    >
                                        <ExternalLink className="w-3.5 h-3.5" />
                                    </a>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* ── 4-Metric Operations Telemetry Strip ── */}
                <div className="hidden sm:grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {/* Upcoming Bookings */}
                    <button
                        type="button"
                        onClick={() => handleSwitchTab('upcoming')}
                        className={`text-left relative group overflow-hidden rounded-2xl t-bg-surface border p-5 backdrop-blur-xl shadow-xl transition-all hover:scale-[1.01] cursor-pointer ${activeTab === 'upcoming' ? 't-bg-elevated border-[#D4AF5A] ring-1 ring-[var(--color-gold)]/50' : 't-border hover:border-[#D4AF5A]/40'
                            }`}
                    >
                        <div className="absolute top-0 right-0 w-28 h-28 bg-[#D4AF5A]/10 rounded-full blur-2xl group-hover:bg-[#D4AF5A]/20 transition-all pointer-events-none" />
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold uppercase tracking-wider t-text-secondary group-hover:t-text-gold-label transition-colors">Upcoming Meetings</span>
                            <div className="w-9 h-9 rounded-xl bg-[#D4AF5A]/15 border border-[#D4AF5A]/30 flex items-center justify-center text-[#D4AF5A] shadow-sm group-hover:bg-[#D4AF5A]/25 transition-colors">
                                <Calendar className="w-4 h-4" />
                            </div>
                        </div>
                        <div className="mt-3 flex items-baseline gap-2">
                            <span className="text-2xl font-black t-text-primary tracking-tight">{upcomingBookings.length}</span>
                            <span className="text-xs t-text-secondary font-medium">scheduled</span>
                        </div>
                        <div className="mt-2 text-xs t-text-secondary flex items-center justify-between">
                            <div className="flex items-center gap-1.5">
                                <Clock className="w-3.5 h-3.5 text-[#D4AF5A]" />
                                <span>Confirmed events</span>
                            </div>
                            <span className="text-[11px] text-[#D4AF5A] opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-0.5">
                                View <ChevronRight className="w-3 h-3" />
                            </span>
                        </div>
                    </button>

                    {/* Completed Sessions */}
                    <button
                        type="button"
                        onClick={() => handleSwitchTab('history')}
                        className={`text-left relative group overflow-hidden rounded-2xl t-bg-surface border p-5 backdrop-blur-xl shadow-xl transition-all hover:scale-[1.01] cursor-pointer ${activeTab === 'history' ? 't-bg-elevated border-emerald-500 ring-1 ring-emerald-500/50' : 't-border hover:border-emerald-500/40'
                            }`}
                    >
                        <div className="absolute top-0 right-0 w-28 h-28 bg-emerald-500/10 rounded-full blur-2xl group-hover:bg-emerald-500/20 transition-all pointer-events-none" />
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold uppercase tracking-wider t-text-secondary group-hover:text-emerald-300 transition-colors">Completed Sessions</span>
                            <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shadow-sm group-hover:bg-emerald-500/25 transition-colors">
                                <CheckCircle2 className="w-4 h-4" />
                            </div>
                        </div>
                        <div className="mt-3 flex items-baseline gap-2">
                            <span className="text-2xl font-black t-text-primary tracking-tight">{completedCount}</span>
                            <span className="text-xs text-emerald-400/80 font-medium">finished</span>
                        </div>
                        <div className="mt-2 text-xs t-text-secondary flex items-center justify-between">
                            <span>Past successful meetings</span>
                            <span className="text-[11px] text-emerald-400 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-0.5">
                                View <ChevronRight className="w-3 h-3" />
                            </span>
                        </div>
                    </button>

                    {/* Meeting Types Configured */}
                    <button
                        type="button"
                        onClick={() => handleSwitchTab('types')}
                        className={`text-left relative group overflow-hidden rounded-2xl t-bg-surface border p-5 backdrop-blur-xl shadow-xl transition-all hover:scale-[1.01] cursor-pointer ${activeTab === 'types' ? 't-bg-elevated border-[#D4AF5A] ring-1 ring-[var(--color-gold)]/50' : 't-border hover:border-[#D4AF5A]/40'
                            }`}
                    >
                        <div className="absolute top-0 right-0 w-28 h-28 bg-[#D4AF5A]/10 rounded-full blur-2xl group-hover:bg-[#D4AF5A]/20 transition-all pointer-events-none" />
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold uppercase tracking-wider t-text-secondary group-hover:t-text-gold-label transition-colors">Meeting Types</span>
                            <div className="w-9 h-9 rounded-xl bg-[#D4AF5A]/15 border border-[#D4AF5A]/30 flex items-center justify-center text-[#D4AF5A] shadow-sm group-hover:bg-[#D4AF5A]/25 transition-colors">
                                <SlidersHorizontal className="w-4 h-4" />
                            </div>
                        </div>
                        <div className="mt-3 flex items-baseline gap-2">
                            <span className="text-2xl font-black t-text-primary tracking-tight">{meetingTypes.length || 1}</span>
                            <span className="text-xs t-text-gold-label/80 font-medium">templates</span>
                        </div>
                        <div className="mt-2 text-xs t-text-secondary flex items-center justify-between">
                            <span>Duration & locations</span>
                            <span className="text-[11px] text-[#D4AF5A] opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-0.5">
                                Manage <ChevronRight className="w-3 h-3" />
                            </span>
                        </div>
                    </button>

                    {/* Google Meet Connection */}
                    <button
                        type="button"
                        onClick={() => {
                            const input = document.querySelector('input[type="url"]') as HTMLInputElement;
                            if (input) {
                                input.scrollIntoView({ behavior: 'smooth', block: 'center' });
                                input.focus();
                            }
                        }}
                        className="text-left relative group overflow-hidden rounded-2xl t-bg-surface border t-border hover:border-[#D4AF5A]/40 p-5 backdrop-blur-xl shadow-xl transition-all hover:scale-[1.01] cursor-pointer"
                    >
                        <div className="absolute top-0 right-0 w-28 h-28 bg-[#D4AF5A]/10 rounded-full blur-2xl group-hover:bg-[#D4AF5A]/20 transition-all pointer-events-none" />
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold uppercase tracking-wider t-text-secondary group-hover:t-text-gold-label transition-colors">Google Meet Room</span>
                            <div className="w-9 h-9 rounded-xl bg-[#D4AF5A]/15 border border-[#D4AF5A]/30 flex items-center justify-center text-[#D4AF5A] shadow-sm group-hover:bg-[#D4AF5A]/25 transition-colors">
                                <Video className="w-4 h-4" />
                            </div>
                        </div>
                        <div className="mt-3 flex items-baseline gap-2">
                            <span className="text-lg font-bold t-text-primary tracking-tight">
                                {meetForm.data.google_meet_link ? 'Connected' : 'Not Set'}
                            </span>
                            <span className={`w-2 h-2 rounded-full ${meetForm.data.google_meet_link ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`} />
                        </div>
                        <div className="mt-2 text-xs t-text-secondary flex items-center justify-between">
                            <span>Auto-attached to bookings</span>
                            <span className="text-[11px] text-[#D4AF5A] opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-0.5">
                                Configure <ChevronRight className="w-3 h-3" />
                            </span>
                        </div>
                    </button>
                </div>

                {/* ── Google Meet Link Configuration Card ── */}
                <div className="rounded-2xl t-bg-surface border t-border p-5 sm:p-6 backdrop-blur-xl shadow-xl">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div>
                            <div className="flex items-center gap-2 mb-1">
                                <div className="w-7 h-7 rounded-lg bg-[#D4AF5A]/15 flex items-center justify-center text-[#D4AF5A] border border-[#D4AF5A]/30">
                                    <Video className="w-4 h-4" />
                                </div>
                                <h3 className="text-sm font-bold t-text-primary">
                                    {isBusiness ? "Business Google Meet Room" : "Personal Google Meet Room"}
                                </h3>
                                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${meetForm.data.google_meet_link
                                    ? 'text-emerald-400 bg-emerald-500/10 border border-emerald-500/20'
                                    : 'text-amber-400 bg-amber-500/10 border border-amber-500/20'
                                    }`}>
                                    {meetForm.data.google_meet_link ? 'Active' : 'Unconfigured'}
                                </span>
                            </div>
                            <p className="text-xs t-text-secondary max-w-2xl leading-relaxed">
                                Enter your permanent Google Meet room link. When set, anyone who schedules an appointment receives your authentic video link directly on their confirmation page and calendar invitation.
                            </p>
                        </div>

                        <a
                            href="https://meet.google.com/"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3.5 py-2 rounded-xl t-bg-card t-hover-bg-elevated border t-border text-xs font-semibold t-text-gold-label hover:t-text-primary flex items-center justify-center gap-1.5 transition shrink-0"
                            title="Open Google Meet to create a meeting for later"
                        >
                            <span>Generate Meet Link</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                    </div>

                    <form onSubmit={handleSaveMeetLink} className="mt-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                        <div className="relative flex-1">
                            <Video className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 t-text-muted" />
                            <input
                                type="url"
                                placeholder="https://meet.google.com/xxx-yyyy-zzz"
                                value={meetForm.data.google_meet_link}
                                onChange={e => {
                                    setMeetClientError('');
                                    meetForm.clearErrors('google_meet_link');
                                    meetForm.setData('google_meet_link', e.target.value);
                                }}
                                className={`w-full pl-10 pr-4 py-2.5 rounded-xl t-bg-canvas border ${meetClientError || meetForm.errors.google_meet_link ? 'border-rose-500' : 't-border focus:border-[#D4AF5A]'} t-text-primary placeholder-[var(--text-muted)] text-xs font-mono focus:outline-none focus:ring-1 focus:ring-[#D4AF5A] transition`}
                            />
                        </div>
                        <button
                            type="submit"
                            disabled={meetForm.processing}
                            className="px-5 py-2.5 rounded-xl bg-[#D4AF5A] hover:bg-[#F4D58D] text-[#0D0D0F] font-bold text-xs shadow-md shadow-[#D4AF5A]/20 transition disabled:opacity-50 shrink-0 cursor-pointer"
                        >
                            {meetForm.processing ? 'Saving...' : 'Save Room Link'}
                        </button>
                    </form>
                    {(meetClientError || meetForm.errors.google_meet_link) && (
                        <p className="mt-2 text-xs font-medium text-rose-500 dark:text-rose-400">
                            {meetClientError || meetForm.errors.google_meet_link}
                        </p>
                    )}
                </div>

                {/* ── Navigation Tabs (Desktop Only) ── */}
                <div
                    ref={tabsContainerRef}
                    className="hidden md:flex items-center gap-2 p-1.5 rounded-2xl t-bg-surface border t-border backdrop-blur-xl shadow-xl overflow-x-auto scrollbar-none scroll-smooth no-scrollbar"
                    style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
                >
                    {[
                        { key: 'upcoming', label: 'Upcoming Meetings', count: upcomingBookings.length, icon: Calendar },
                        { key: 'types', label: 'Meeting Types', count: meetingTypes.length, icon: Clock },
                        { key: 'availability', label: 'Weekly Availability', icon: ShieldCheck },
                        { key: 'blocked', label: 'Blocked Dates', count: blockedTimes.length, icon: XCircle },
                        { key: 'history', label: 'History & Cancelled', count: pastBookings.length, icon: FileText },
                    ].map(tab => {
                        const Icon = tab.icon;
                        const isActive = activeTab === tab.key;
                        return (
                            <button
                                key={tab.key}
                                ref={el => { tabRefs.current[tab.key] = el; }}
                                type="button"
                                onClick={() => handleSwitchTab(tab.key as any)}
                                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap flex-shrink-0 cursor-pointer ${isActive
                                    ? 'bg-[#D4AF5A] text-[#0D0D0F] shadow-md shadow-[#D4AF5A]/20'
                                    : 't-text-secondary hover:t-text-primary hover:bg-white/[0.04]'
                                    }`}
                            >
                                <Icon className="w-4 h-4" />
                                <span>{tab.label}</span>
                                {tab.count !== undefined && (
                                    <span className={`text-[10px] px-2 py-0.5 rounded-full ${isActive ? 't-bg-canvas/20 text-[#0D0D0F]' : 't-bg-soft t-text-secondary'
                                        }`}>
                                        {tab.count}
                                    </span>
                                )}
                            </button>
                        );
                    })}
                </div>

                {/* ── MOBILE EDITORIAL NAVIGATION HUB (Mobile Only) ────────────── */}
                {mobileSubpage === 'hub' && (
                    <div className="block md:hidden space-y-4">
                        <div className="text-center py-2">
                            <h3 className="font-display text-lg font-extrabold t-text-primary tracking-tight">Meeting Management</h3>
                            <p className="text-xs t-text-secondary mt-0.5">Select a subpage below to manage your calendar and bookings</p>
                        </div>

                        <div className="space-y-3">
                            {/* Card 1: Upcoming Meetings */}
                            <button
                                type="button"
                                onClick={() => navigateToMobileSubpage('upcoming')}
                                className="w-full p-4 rounded-2xl t-bg-card border t-border hover:border-[#D4AF5A] transition-all flex items-center gap-3.5 text-left group shadow-sm active:scale-[0.99] cursor-pointer"
                            >
                                <div className="w-11 h-11 rounded-xl bg-[#D4AF5A]/15 border border-[#D4AF5A]/30 flex items-center justify-center text-[#D4AF5A] shrink-0">
                                    <Calendar className="w-5 h-5" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="text-xs font-bold uppercase tracking-wider t-text-primary mb-0.5 flex items-center justify-between">
                                        <span>Upcoming Meetings</span>
                                        <span className="text-[10px] font-semibold text-[#D4AF5A] bg-[#D4AF5A]/10 px-2 py-0.5 rounded-full border border-[#D4AF5A]/20">
                                            {upcomingBookings.length} Scheduled
                                        </span>
                                    </div>
                                    <div className="text-[11px] t-text-muted truncate">
                                        Confirmed appointments, video meeting links & client details
                                    </div>
                                </div>
                                <ChevronRight className="w-4 h-4 t-text-muted group-hover:text-[#D4AF5A] transition-transform group-hover:translate-x-0.5 shrink-0" />
                            </button>

                            {/* Card 2: Meeting Types */}
                            <button
                                type="button"
                                onClick={() => navigateToMobileSubpage('types')}
                                className="w-full p-4 rounded-2xl t-bg-card border t-border hover:border-[#D4AF5A] transition-all flex items-center gap-3.5 text-left group shadow-sm active:scale-[0.99] cursor-pointer"
                            >
                                <div className="w-11 h-11 rounded-xl bg-[#D4AF5A]/15 border border-[#D4AF5A]/30 flex items-center justify-center text-[#D4AF5A] shrink-0">
                                    <Clock className="w-5 h-5" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="text-xs font-bold uppercase tracking-wider t-text-primary mb-0.5 flex items-center justify-between">
                                        <span>Meeting Types & Formats</span>
                                        <span className="text-[10px] font-semibold text-[#D4AF5A] bg-[#D4AF5A]/10 px-2 py-0.5 rounded-full border border-[#D4AF5A]/20">
                                            {meetingTypes.length} Available
                                        </span>
                                    </div>
                                    <div className="text-[11px] t-text-muted truncate">
                                        Consultation durations, pricing, locations & descriptions
                                    </div>
                                </div>
                                <ChevronRight className="w-4 h-4 t-text-muted group-hover:text-[#D4AF5A] transition-transform group-hover:translate-x-0.5 shrink-0" />
                            </button>

                            {/* Card 3: Weekly Availability */}
                            <button
                                type="button"
                                onClick={() => navigateToMobileSubpage('availability')}
                                className="w-full p-4 rounded-2xl t-bg-card border t-border hover:border-[#D4AF5A] transition-all flex items-center gap-3.5 text-left group shadow-sm active:scale-[0.99] cursor-pointer"
                            >
                                <div className="w-11 h-11 rounded-xl bg-[#D4AF5A]/15 border border-[#D4AF5A]/30 flex items-center justify-center text-[#D4AF5A] shrink-0">
                                    <ShieldCheck className="w-5 h-5" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="text-xs font-bold uppercase tracking-wider t-text-primary mb-0.5 flex items-center justify-between">
                                        <span>Weekly Availability</span>
                                        <span className="text-[10px] font-semibold text-[#D4AF5A] bg-[#D4AF5A]/10 px-2 py-0.5 rounded-full border border-[#D4AF5A]/20">
                                            {availabilityForm.data.rules.filter((r: any) => r.is_available).length} Active Days
                                        </span>
                                    </div>
                                    <div className="text-[11px] t-text-muted truncate">
                                        Working hours, consultation slots & buffer intervals
                                    </div>
                                </div>
                                <ChevronRight className="w-4 h-4 t-text-muted group-hover:text-[#D4AF5A] transition-transform group-hover:translate-x-0.5 shrink-0" />
                            </button>

                            {/* Card 4: Blocked Dates */}
                            <button
                                type="button"
                                onClick={() => navigateToMobileSubpage('blocked')}
                                className="w-full p-4 rounded-2xl t-bg-card border t-border hover:border-[#D4AF5A] transition-all flex items-center gap-3.5 text-left group shadow-sm active:scale-[0.99] cursor-pointer"
                            >
                                <div className="w-11 h-11 rounded-xl bg-[#D4AF5A]/15 border border-[#D4AF5A]/30 flex items-center justify-center text-[#D4AF5A] shrink-0">
                                    <XCircle className="w-5 h-5" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="text-xs font-bold uppercase tracking-wider t-text-primary mb-0.5 flex items-center justify-between">
                                        <span>Blocked Dates & Overrides</span>
                                        <span className="text-[10px] font-semibold text-[#D4AF5A] bg-[#D4AF5A]/10 px-2 py-0.5 rounded-full border border-[#D4AF5A]/20">
                                            {blockedTimes.length} Overrides
                                        </span>
                                    </div>
                                    <div className="text-[11px] t-text-muted truncate">
                                        Vacation leaves, custom day overrides & blackout periods
                                    </div>
                                </div>
                                <ChevronRight className="w-4 h-4 t-text-muted group-hover:text-[#D4AF5A] transition-transform group-hover:translate-x-0.5 shrink-0" />
                            </button>

                            {/* Card 5: History & Completed */}
                            <button
                                type="button"
                                onClick={() => navigateToMobileSubpage('history')}
                                className="w-full p-4 rounded-2xl t-bg-card border t-border hover:border-[#D4AF5A] transition-all flex items-center gap-3.5 text-left group shadow-sm active:scale-[0.99] cursor-pointer"
                            >
                                <div className="w-11 h-11 rounded-xl bg-[#D4AF5A]/15 border border-[#D4AF5A]/30 flex items-center justify-center text-[#D4AF5A] shrink-0">
                                    <FileText className="w-5 h-5" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="text-xs font-bold uppercase tracking-wider t-text-primary mb-0.5 flex items-center justify-between">
                                        <span>History & Cancelled</span>
                                        <span className="text-[10px] font-semibold text-[#D4AF5A] bg-[#D4AF5A]/10 px-2 py-0.5 rounded-full border border-[#D4AF5A]/20">
                                            {pastBookings.length} Records
                                        </span>
                                    </div>
                                    <div className="text-[11px] t-text-muted truncate">
                                        Completed meetings, cancellations & past attendee records
                                    </div>
                                </div>
                                <ChevronRight className="w-4 h-4 t-text-muted group-hover:text-[#D4AF5A] transition-transform group-hover:translate-x-0.5 shrink-0" />
                            </button>
                        </div>
                    </div>
                )}

                {/* ── STICKY TOP SUBPAGE PILL (Mobile Only when inside a subpage) ─ */}
                {mobileSubpage !== 'hub' && (
                    <div className="block md:hidden sticky top-2 z-30 mb-5">
                        <div className="p-2 rounded-2xl t-bg-surface/95 border border-[#D4AF5A]/35 backdrop-blur-xl shadow-lg flex items-center justify-between gap-2">
                            <button
                                type="button"
                                onClick={() => navigateToMobileSubpage('hub')}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-black/10 dark:bg-white/10 text-xs font-bold t-text-primary hover:bg-[#D4AF5A]/20 transition cursor-pointer"
                            >
                                <ArrowLeft className="w-3.5 h-3.5 text-[#D4AF5A]" />
                                <span>Overview</span>
                            </button>

                            <div className="text-xs font-extrabold uppercase tracking-wider t-text-primary text-center truncate px-2">
                                {mobileSubpage === 'upcoming' && 'Upcoming Meetings'}
                                {mobileSubpage === 'types' && 'Meeting Types'}
                                {mobileSubpage === 'availability' && 'Weekly Availability'}
                                {mobileSubpage === 'blocked' && 'Blocked Dates'}
                                {mobileSubpage === 'history' && 'Meeting History'}
                            </div>

                            <div className="px-2.5 py-1 rounded-full bg-[#D4AF5A]/20 text-[#D4AF5A] text-[10px] font-bold">
                                {mobileSubpage === 'upcoming' && upcomingBookings.length}
                                {mobileSubpage === 'types' && meetingTypes.length}
                                {mobileSubpage === 'availability' && `${availabilityForm.data.rules.filter((r: any) => r.is_available).length}d`}
                                {mobileSubpage === 'blocked' && blockedTimes.length}
                                {mobileSubpage === 'history' && pastBookings.length}
                            </div>
                        </div>
                    </div>
                )}

                {/* ── TAB CONTENT CONTAINER WITH MOBILE AUTO-SCROLL TARGET ── */}
                <div id="meetings-tab-content" className={mobileSubpage === 'hub' ? 'hidden md:block scroll-mt-20 space-y-6' : 'block scroll-mt-20 space-y-6'}>

                    {/* ── TAB 1: UPCOMING MEETINGS ── */}
                    {activeTab === 'upcoming' && (
                        <div className="space-y-4">
                            {upcomingBookings.length === 0 ? (
                                <div className="rounded-2xl t-bg-surface border t-border p-12 text-center backdrop-blur-xl shadow-xl">
                                    <div className="w-14 h-14 rounded-2xl bg-[#D4AF5A]/10 border border-[#D4AF5A]/20 text-[#D4AF5A] flex items-center justify-center mx-auto mb-3">
                                        <Calendar className="w-7 h-7" />
                                    </div>
                                    <h3 className="text-base font-bold t-text-primary mb-1">No Upcoming Meetings Scheduled</h3>
                                    <p className="text-xs t-text-secondary max-w-sm mx-auto mb-5 leading-relaxed">
                                        Share your booking link or tap your NFC card with contacts to start receiving appointments directly on your calendar.
                                    </p>
                                    {bookingUrl && (
                                        <button
                                            type="button"
                                            onClick={copyBookingUrl}
                                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#D4AF5A] hover:bg-[#F4D58D] text-[#0D0D0F] text-xs font-bold shadow-lg shadow-[#D4AF5A]/20 transition-all transform hover:-translate-y-0.5 active:translate-y-0"
                                        >
                                            <Copy className="w-3.5 h-3.5" />
                                            <span>Copy Booking Link</span>
                                        </button>
                                    )}
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {upcomingBookings.map(booking => {
                                        const meetLink = booking.google_meet_link || booking.location_details;
                                        return (
                                            <div
                                                key={booking.id}
                                                className="rounded-2xl t-bg-surface border t-border p-5 hover:border-[#D4AF5A]/40 transition-all backdrop-blur-xl shadow-xl flex flex-col justify-between"
                                            >
                                                <div>
                                                    <div className="flex items-center justify-between gap-2 mb-3">
                                                        <span className="text-xs font-bold px-2.5 py-0.5 rounded-lg bg-[#D4AF5A]/15 t-text-gold-label border border-[#D4AF5A]/30">
                                                            {booking.meeting_type?.name || 'Meeting'} ({booking.meeting_type?.duration_minutes || 30}m)
                                                        </span>
                                                        <span className="text-[11px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                                                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                                                            Confirmed
                                                        </span>
                                                    </div>

                                                    <h3 className="text-base font-bold t-text-primary flex items-center gap-2">
                                                        <User className="w-4 h-4 text-[#D4AF5A] shrink-0" />
                                                        <span>{booking.visitor_name}</span>
                                                    </h3>

                                                    <div className="text-xs t-text-secondary space-y-1 mt-2">
                                                        <a
                                                            href={`mailto:${booking.visitor_email}`}
                                                            className="flex items-center gap-1.5 hover:t-text-gold-label transition"
                                                        >
                                                            <Mail className="w-3.5 h-3.5 t-text-muted" />
                                                            <span>{booking.visitor_email}</span>
                                                        </a>
                                                        {booking.visitor_phone && (
                                                            <p className="flex items-center gap-1.5">
                                                                <Phone className="w-3.5 h-3.5 t-text-muted" />
                                                                <span>{booking.visitor_phone}</span>
                                                            </p>
                                                        )}
                                                        {booking.visitor_company && (
                                                            <p className="flex items-center gap-1.5">
                                                                <Building className="w-3.5 h-3.5 t-text-muted" />
                                                                <span>{booking.visitor_company}</span>
                                                            </p>
                                                        )}
                                                    </div>

                                                    {/* Date & Time Pill */}
                                                    <div className="t-bg-card border t-border rounded-xl p-3 my-3 text-xs flex items-center gap-2.5 t-text-secondary">
                                                        <Clock className="w-4 h-4 text-[#D4AF5A] shrink-0" />
                                                        <span className="font-semibold t-text-primary">
                                                            {formatDateDisplay(booking.start_datetime)}
                                                        </span>
                                                    </div>

                                                    {/* Purpose Note */}
                                                    {booking.purpose && (
                                                        <p className="text-xs t-text-secondary t-bg-card/60 p-2.5 rounded-xl border t-border mb-4 line-clamp-2">
                                                            <span className="font-bold t-text-muted">Purpose: </span>
                                                            {booking.purpose}
                                                        </p>
                                                    )}
                                                </div>

                                                {/* Action Buttons */}
                                                <div className="pt-3 border-t t-border space-y-2">
                                                    {meetLink && (
                                                        <div className="flex items-center gap-2">
                                                            <a
                                                                href={meetLink}
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                                className="flex-1 py-2 px-3 rounded-xl bg-[#D4AF5A] hover:bg-[#F4D58D] text-[#0D0D0F] font-bold text-xs flex items-center justify-center gap-1.5 shadow-md shadow-[#D4AF5A]/20 transition-all transform hover:-translate-y-0.5 active:translate-y-0"
                                                            >
                                                                <Video className="w-3.5 h-3.5" />
                                                                <span>Join Google Meet</span>
                                                                <ExternalLink className="w-3 h-3 opacity-70" />
                                                            </a>

                                                            <button
                                                                type="button"
                                                                onClick={() => copyMeetLink(booking.id, meetLink)}
                                                                className="py-2 px-3 rounded-xl t-bg-card t-hover-bg-elevated t-text-primary text-xs font-medium border t-border transition"
                                                                title="Copy Meet Link"
                                                            >
                                                                {copiedMeetId === booking.id ? (
                                                                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                                                                ) : (
                                                                    <Copy className="w-3.5 h-3.5" />
                                                                )}
                                                            </button>
                                                        </div>
                                                    )}

                                                    <div className="flex items-center justify-between gap-2">
                                                        <button
                                                            type="button"
                                                            onClick={() => handleCompleteBooking(booking.id)}
                                                            className="py-1.5 px-3 rounded-lg text-xs font-semibold text-emerald-400 hover:text-emerald-300 hover:bg-emerald-500/10 transition flex items-center gap-1"
                                                        >
                                                            <CheckCircle2 className="w-3.5 h-3.5" />
                                                            <span>Mark Completed</span>
                                                        </button>

                                                        <button
                                                            type="button"
                                                            onClick={() => {
                                                                cancelForm.clearErrors();
                                                                setCancelModalBooking(booking);
                                                            }}
                                                            className="py-1.5 px-3 rounded-lg text-xs font-semibold text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 transition flex items-center gap-1"
                                                        >
                                                            <XCircle className="w-3.5 h-3.5" />
                                                            <span>Cancel Meeting</span>
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    )}

                    {/* ── TAB 2: MEETING TYPES ── */}
                    {activeTab === 'types' && (
                        <div className="space-y-6">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                <div>
                                    <h2 className="text-lg font-bold t-text-primary">Configured Meeting Templates</h2>
                                    <p className="text-xs t-text-secondary">Define the duration, buffer times, and locations visitors can book with you.</p>
                                </div>
                                <button
                                    type="button"
                                    onClick={openCreateTypeModal}
                                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#D4AF5A] hover:bg-[#F4D58D] text-[#0D0D0F] font-bold text-xs shadow-lg shadow-[#D4AF5A]/20 transition-all transform hover:-translate-y-0.5 active:translate-y-0 shrink-0"
                                >
                                    <Plus className="w-4 h-4" />
                                    <span>Create Meeting Type</span>
                                </button>
                            </div>

                            {meetingTypes.length === 0 ? (
                                <div className="rounded-2xl t-bg-surface border t-border p-12 text-center backdrop-blur-xl shadow-xl">
                                    <Clock className="w-12 h-12 t-text-muted mx-auto mb-3" />
                                    <h3 className="text-base font-bold t-text-primary mb-1">No Custom Meeting Types</h3>
                                    <p className="text-xs t-text-secondary mb-6 max-w-sm mx-auto leading-relaxed">
                                        You are currently using the default 30-minute General Consultation. Create specialized templates for 15-min discovery calls, 60-min project reviews, or in-person sessions.
                                    </p>
                                    <button
                                        type="button"
                                        onClick={openCreateTypeModal}
                                        className="px-5 py-2.5 rounded-xl bg-[#D4AF5A] hover:bg-[#F4D58D] text-[#0D0D0F] text-xs font-bold transition shadow-md shadow-[#D4AF5A]/20"
                                    >
                                        Create First Template
                                    </button>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    {meetingTypes.map(type => (
                                        <div
                                            key={type.id}
                                            className="rounded-2xl t-bg-surface border t-border p-5 hover:border-[#D4AF5A]/40 transition-all backdrop-blur-xl shadow-xl flex flex-col justify-between"
                                        >
                                            <div>
                                                <div className="flex items-center justify-between mb-3">
                                                    <span
                                                        className="w-3.5 h-3.5 rounded-full ring-2 ring-white/10"
                                                        style={{ backgroundColor: type.color || '#D4AF5A' }}
                                                    />
                                                    <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full ${type.is_active ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30' : 'bg-slate-800 text-slate-400'
                                                        }`}>
                                                        {type.is_active ? 'Active' : 'Disabled'}
                                                    </span>
                                                </div>

                                                <h3 className="text-base font-bold t-text-primary mb-1">{type.name}</h3>
                                                {type.description && (
                                                    <p className="text-xs t-text-secondary mb-4 line-clamp-2 leading-relaxed">{type.description}</p>
                                                )}

                                                <div className="space-y-2 py-3 border-y t-border text-xs t-text-secondary">
                                                    <div className="flex items-center justify-between">
                                                        <span className="t-text-muted">Duration:</span>
                                                        <span className="font-bold t-text-primary">{type.duration_minutes} minutes</span>
                                                    </div>
                                                    <div className="flex items-center justify-between">
                                                        <span className="t-text-muted">Buffer Time:</span>
                                                        <span>{type.buffer_before_minutes}m before / {type.buffer_after_minutes}m after</span>
                                                    </div>
                                                    <div className="flex items-center justify-between">
                                                        <span className="t-text-muted">Location:</span>
                                                        <span className="capitalize font-semibold text-[#D4AF5A]">
                                                            {type.location_type.replace('_', ' ')}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="pt-4 flex items-center justify-end gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() => openEditTypeModal(type)}
                                                    className="p-2 rounded-xl t-bg-card t-hover-bg-elevated t-text-secondary hover:t-text-primary border t-border transition"
                                                    title="Edit Template"
                                                >
                                                    <Edit3 className="w-4 h-4" />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => handleDeleteType(type.id)}
                                                    className="p-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 transition"
                                                    title="Delete Template"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {/* ── TAB 3: WEEKLY AVAILABILITY ── */}
                    {activeTab === 'availability' && (
                        <div className="rounded-2xl t-bg-surface border t-border p-4 sm:p-6 backdrop-blur-xl shadow-xl space-y-5 sm:space-y-6 overflow-hidden">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b t-border pb-4">
                                <div>
                                    <h2 className="text-lg font-bold t-text-primary">Weekly Availability Schedule</h2>
                                    <p className="text-xs t-text-secondary">Set the default active operating hours when clients can book meetings with you.</p>
                                </div>
                                <button
                                    type="button"
                                    onClick={applyWeekdayPreset}
                                    className="w-full sm:w-auto px-3.5 py-2 sm:py-1.5 rounded-xl bg-[#D4AF5A]/10 hover:bg-[#D4AF5A]/20 t-text-gold-label border border-[#D4AF5A]/25 text-xs font-semibold transition shrink-0 text-center cursor-pointer"
                                >
                                    Apply 9 AM - 5 PM Weekdays
                                </button>
                            </div>

                            <form onSubmit={handleSaveAvailability} className="space-y-3">
                                {(availabilityForm.errors as Record<string, string>).rules && (
                                    <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs font-medium text-rose-500 dark:text-rose-400">
                                        {(availabilityForm.errors as Record<string, string>).rules}
                                    </div>
                                )}
                                {availabilityForm.data.rules.map((rule, idx) => {
                                    const isDayActive = rule.is_available;
                                    const serverErrors = availabilityForm.errors as Record<string, string>;
                                    const dayError =
                                        availabilityClientErrors[idx] ||
                                        serverErrors[`rules.${idx}.end_time`] ||
                                        serverErrors[`rules.${idx}.start_time`] ||
                                        serverErrors[`rules.${idx}.day_of_week`];
                                    const clearDayError = () => {
                                        if (availabilityClientErrors[idx]) {
                                            setAvailabilityClientErrors(prev => {
                                                const next = { ...prev };
                                                delete next[idx];
                                                return next;
                                            });
                                        }
                                    };
                                    const toggleDay = (nextVal?: boolean) => {
                                        clearDayError();
                                        const updated = availabilityForm.data.rules.map((r, i) =>
                                            i === idx ? { ...r, is_available: nextVal ?? !r.is_available } : r
                                        );
                                        availabilityForm.setData('rules', updated);
                                    };
                                    return (
                                        <div key={rule.day_of_week} className="space-y-1.5">
                                            <div
                                                onClick={() => toggleDay()}
                                                className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 p-3.5 sm:p-4 rounded-xl border transition overflow-hidden cursor-pointer select-none hover:border-[#D4AF5A]/50 ${dayError
                                                    ? 't-bg-card border-rose-500/70'
                                                    : isDayActive
                                                        ? 't-bg-card t-border'
                                                        : 't-bg-canvas/40 t-border/50 opacity-60 hover:opacity-85'
                                                    }`}
                                            >
                                                {/* Day Name & Toggle */}
                                                <div className="flex items-center justify-between sm:justify-start gap-3 sm:w-44 shrink-0">
                                                    <div className="flex items-center gap-3">
                                                        <input
                                                            type="checkbox"
                                                            id={`day-${rule.day_of_week}`}
                                                            aria-label={`Toggle ${dayNames[rule.day_of_week]} availability`}
                                                            checked={rule.is_available}
                                                            onClick={e => e.stopPropagation()}
                                                            onChange={e => toggleDay(e.target.checked)}
                                                            className="w-4 h-4 rounded text-[#D4AF5A] focus:ring-[#D4AF5A] accent-[#D4AF5A] t-bg-canvas t-border cursor-pointer"
                                                        />
                                                        <span className="text-sm font-bold t-text-primary select-none">
                                                            {dayNames[rule.day_of_week]}
                                                        </span>
                                                    </div>
                                                    <span
                                                        className={`sm:hidden text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${isDayActive
                                                            ? 'bg-[#D4AF5A]/12 text-[#8A6D24] dark:text-[#D4AF5A] border-[#D4AF5A]/30'
                                                            : 't-bg-subtle t-text-muted t-border'
                                                            }`}
                                                    >
                                                        {isDayActive ? 'Active' : 'Off'}
                                                    </span>
                                                </div>

                                                {/* Time Inputs */}
                                                {isDayActive ? (
                                                    <div
                                                        onClick={e => e.stopPropagation()}
                                                        className="grid grid-cols-1 min-[380px]:grid-cols-2 sm:flex sm:items-center gap-2.5 sm:gap-3 w-full sm:w-auto text-xs min-w-0 cursor-default"
                                                    >
                                                        <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2 min-w-0">
                                                            <span className="text-[10px] sm:text-xs font-semibold uppercase sm:normal-case tracking-wider sm:tracking-normal t-text-secondary">
                                                                From
                                                            </span>
                                                            <input
                                                                type="time"
                                                                required
                                                                value={rule.start_time}
                                                                onChange={e => {
                                                                    clearDayError();
                                                                    const updated = availabilityForm.data.rules.map((r, i) =>
                                                                        i === idx ? { ...r, start_time: e.target.value } : r
                                                                    );
                                                                    availabilityForm.setData('rules', updated);
                                                                }}
                                                                className={`w-full sm:w-auto min-w-0 px-2.5 sm:px-3 py-2 sm:py-1.5 rounded-lg t-bg-canvas border ${dayError ? 'border-rose-500' : 't-border'} t-text-primary text-xs focus:border-[#D4AF5A] focus:outline-none`}
                                                            />
                                                        </div>
                                                        <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2 min-w-0">
                                                            <span className="text-[10px] sm:text-xs font-semibold uppercase sm:normal-case tracking-wider sm:tracking-normal t-text-secondary">
                                                                to
                                                            </span>
                                                            <input
                                                                type="time"
                                                                required
                                                                value={rule.end_time}
                                                                onChange={e => {
                                                                    clearDayError();
                                                                    const updated = availabilityForm.data.rules.map((r, i) =>
                                                                        i === idx ? { ...r, end_time: e.target.value } : r
                                                                    );
                                                                    availabilityForm.setData('rules', updated);
                                                                }}
                                                                className={`w-full sm:w-auto min-w-0 px-2.5 sm:px-3 py-2 sm:py-1.5 rounded-lg t-bg-canvas border ${dayError ? 'border-rose-500' : 't-border'} t-text-primary text-xs focus:border-[#D4AF5A] focus:outline-none`}
                                                            />
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <span className="hidden sm:inline text-xs t-text-muted font-semibold italic">Unavailable</span>
                                                )}
                                            </div>
                                            {dayError && (
                                                <p className="text-xs font-medium text-rose-500 dark:text-rose-400 px-1">
                                                    {dayError}
                                                </p>
                                            )}
                                        </div>
                                    );
                                })}

                                <div className="flex justify-end pt-4">
                                    <button
                                        type="submit"
                                        disabled={availabilityForm.processing}
                                        className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-[#D4AF5A] hover:bg-[#F4D58D] text-[#0D0D0F] font-bold text-xs shadow-lg shadow-[#D4AF5A]/20 transition disabled:opacity-50 cursor-pointer"
                                    >
                                        {availabilityForm.processing ? 'Saving...' : 'Save Availability'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    )}

                    {/* ── TAB 4: BLOCKED DATES ── */}
                    {activeTab === 'blocked' && (
                        <div className="space-y-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <h2 className="text-lg font-bold t-text-primary">Blocked Dates & Vacations</h2>
                                    <p className="text-xs t-text-secondary">Prevent appointments during holidays, personal leaves, or busy project sprints.</p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setBlockedClientError('');
                                        blockedForm.clearErrors();
                                        setBlockedModalOpen(true);
                                    }}
                                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#D4AF5A] hover:bg-[#F4D58D] text-[#0D0D0F] font-bold text-xs shadow-lg shadow-[#D4AF5A]/20 transition-all transform hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
                                >
                                    <Plus className="w-4 h-4" />
                                    <span>Block New Window</span>
                                </button>
                            </div>

                            {blockedTimes.length === 0 ? (
                                <div className="rounded-2xl t-bg-surface border t-border p-12 text-center backdrop-blur-xl shadow-xl">
                                    <CheckCircle2 className="w-12 h-12 t-text-muted mx-auto mb-3" />
                                    <h3 className="text-base font-bold t-text-primary mb-1">No Blocked Windows</h3>
                                    <p className="text-xs t-text-secondary max-w-sm mx-auto mb-5 leading-relaxed">
                                        Your calendar follows your regular weekly availability without any date overrides.
                                    </p>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {blockedTimes.map(blocked => (
                                        <div
                                            key={blocked.id}
                                            className="rounded-2xl t-bg-surface border t-border p-5 backdrop-blur-xl shadow-xl flex items-center justify-between gap-4"
                                        >
                                            <div>
                                                <div className="flex items-center gap-2 mb-1">
                                                    <span className="text-xs font-bold text-rose-400 bg-rose-500/10 border border-rose-500/20 px-2.5 py-0.5 rounded-md">
                                                        Blocked
                                                    </span>
                                                    {blocked.reason && (
                                                        <span className="text-xs font-semibold t-text-primary">{blocked.reason}</span>
                                                    )}
                                                </div>
                                                <p className="text-xs t-text-secondary mt-1">
                                                    {formatDateDisplay(blocked.start_datetime)} → {formatDateDisplay(blocked.end_datetime)}
                                                </p>
                                            </div>

                                            <button
                                                type="button"
                                                onClick={() => handleDeleteBlocked(blocked.id)}
                                                className="p-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 transition"
                                                title="Delete Block"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {/* ── TAB 5: HISTORY & CANCELLED ── */}
                    {activeTab === 'history' && (
                        <div className="rounded-2xl t-bg-surface border t-border backdrop-blur-xl shadow-2xl overflow-hidden">
                            <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                                    <thead>
                                        <tr className="border-b t-border t-bg-card">
                                            <th className="py-4 px-5 font-semibold t-text-secondary uppercase tracking-wider text-[11px]">Visitor</th>
                                            <th className="py-4 px-5 font-semibold t-text-secondary uppercase tracking-wider text-[11px]">Meeting Type</th>
                                            <th className="py-4 px-5 font-semibold t-text-secondary uppercase tracking-wider text-[11px]">Date & Time</th>
                                            <th className="py-4 px-5 font-semibold t-text-secondary uppercase tracking-wider text-[11px]">Status</th>
                                            <th className="py-4 px-5 font-semibold t-text-secondary uppercase tracking-wider text-[11px]">Purpose / Reason</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-[var(--border-primary)]">
                                        {pastBookings.length === 0 ? (
                                            <tr>
                                                <td colSpan={5} className="py-12 text-center t-text-secondary">
                                                    No meeting history or cancelled appointments recorded yet.
                                                </td>
                                            </tr>
                                        ) : (
                                            pastBookings.map(b => (
                                                <tr key={b.id} className="hover:bg-white/[0.02] transition-colors">
                                                    <td className="py-4 px-5">
                                                        <div className="font-bold t-text-primary">{b.visitor_name}</div>
                                                        <div className="text-xs t-text-secondary">{b.visitor_email}</div>
                                                    </td>
                                                    <td className="py-4 px-5">
                                                        <span className="text-xs font-semibold t-text-gold-label">
                                                            {b.meeting_type?.name || 'General Meeting'}
                                                        </span>
                                                    </td>
                                                    <td className="py-4 px-5 t-text-secondary">
                                                        {formatDateDisplay(b.start_datetime)}
                                                    </td>
                                                    <td className="py-4 px-5">
                                                        <span className={`px-2.5 py-1 rounded-full text-xs font-bold capitalize border ${b.status === 'completed'
                                                            ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                                                            : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
                                                            }`}>
                                                            {b.status}
                                                        </span>
                                                    </td>
                                                    <td className="py-4 px-5 t-text-secondary max-w-xs truncate">
                                                        {b.cancellation_reason || b.purpose || '—'}
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {/* ── MOBILE RETURN TO HUB BUTTON (Mobile Only when subpage active) ── */}
                    {mobileSubpage !== 'hub' && (
                        <div className="block md:hidden text-center pt-8 pb-4">
                            <button
                                type="button"
                                onClick={() => navigateToMobileSubpage('hub')}
                                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full border border-[#D4AF5A]/40 t-bg-surface text-[#D4AF5A] text-xs font-bold shadow-md hover:bg-[#D4AF5A]/10 transition active:scale-95 cursor-pointer"
                            >
                                <ArrowLeft className="w-4 h-4" />
                                <span>Back to Meetings Overview</span>
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* ── CREATE / EDIT MEETING TYPE MODAL ── */}
            {typeModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
                    <div className="relative w-full max-w-lg t-bg-surface border t-border rounded-2xl shadow-2xl p-6 sm:p-8 max-h-[90vh] overflow-y-auto scrollbar-thin">
                        <button
                            type="button"
                            onClick={() => setTypeModalOpen(false)}
                            className="absolute top-5 right-5 p-1.5 rounded-lg t-text-secondary hover:t-text-primary t-bg-card t-hover-bg-elevated border t-border transition"
                        >
                            <X className="w-4 h-4" />
                        </button>

                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-10 h-10 rounded-xl bg-[#D4AF5A] flex items-center justify-center text-[#0D0D0F] shadow-md">
                                <Clock className="w-5 h-5" />
                            </div>
                            <div>
                                <h3 className="text-lg font-bold t-text-primary">
                                    {editingType ? 'Edit Meeting Template' : 'Create Meeting Template'}
                                </h3>
                                <p className="text-xs t-text-secondary">Configure appointment parameters and buffers</p>
                            </div>
                        </div>

                        <form onSubmit={handleSaveType} className="space-y-4">
                            <div>
                                <label className="block text-xs font-semibold t-text-secondary mb-1.5">Template Name</label>
                                <input
                                    type="text"
                                    placeholder="e.g. 30-Minute Discovery Call"
                                    maxLength={100}
                                    value={typeForm.data.name}
                                    onChange={e => typeForm.setData('name', e.target.value)}
                                    required
                                    className={`w-full px-4 py-2.5 rounded-xl t-bg-canvas border ${typeForm.errors.name ? 'border-rose-500' : 't-border focus:border-[#D4AF5A]'} t-text-primary text-sm focus:outline-none focus:ring-1 focus:ring-[#D4AF5A] transition`}
                                />
                                {typeForm.errors.name && <p className="mt-1 text-xs text-rose-500 dark:text-rose-400">{typeForm.errors.name}</p>}
                            </div>

                            <div>
                                <label className="block text-xs font-semibold t-text-secondary mb-1.5">Description</label>
                                <textarea
                                    rows={2}
                                    maxLength={500}
                                    placeholder="Brief explanation of what this meeting covers..."
                                    value={typeForm.data.description}
                                    onChange={e => typeForm.setData('description', e.target.value)}
                                    className={`w-full px-4 py-2.5 rounded-xl t-bg-canvas border ${typeForm.errors.description ? 'border-rose-500' : 't-border focus:border-[#D4AF5A]'} t-text-primary text-sm focus:outline-none focus:ring-1 focus:ring-[#D4AF5A] transition`}
                                />
                                {typeForm.errors.description && <p className="mt-1 text-xs text-rose-500 dark:text-rose-400">{typeForm.errors.description}</p>}
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold t-text-secondary mb-1.5">Duration (Minutes)</label>
                                    <input
                                        type="number"
                                        min={5}
                                        max={480}
                                        value={typeForm.data.duration_minutes}
                                        onChange={e => {
                                            const parsed = parseInt(e.target.value, 10);
                                            typeForm.setData('duration_minutes', Number.isNaN(parsed) ? 0 : parsed);
                                        }}
                                        required
                                        className={`w-full px-4 py-2.5 rounded-xl t-bg-canvas border ${typeForm.errors.duration_minutes ? 'border-rose-500' : 't-border focus:border-[#D4AF5A]'} t-text-primary text-sm focus:outline-none focus:ring-1 focus:ring-[#D4AF5A] transition`}
                                    />
                                    {typeForm.errors.duration_minutes && <p className="mt-1 text-xs text-rose-500 dark:text-rose-400">{typeForm.errors.duration_minutes}</p>}
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold t-text-secondary mb-1.5">Color Accent</label>
                                    <input
                                        type="color"
                                        value={typeForm.data.color}
                                        onChange={e => typeForm.setData('color', e.target.value)}
                                        className="w-full h-10 rounded-xl t-bg-canvas border t-border cursor-pointer p-1"
                                    />
                                    {typeForm.errors.color && <p className="mt-1 text-xs text-rose-500 dark:text-rose-400">{typeForm.errors.color}</p>}
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold t-text-secondary mb-1.5">Buffer Before (Minutes)</label>
                                    <input
                                        type="number"
                                        min={0}
                                        max={120}
                                        value={typeForm.data.buffer_before_minutes}
                                        onChange={e => {
                                            const parsed = parseInt(e.target.value, 10);
                                            typeForm.setData('buffer_before_minutes', Number.isNaN(parsed) ? 0 : parsed);
                                        }}
                                        className={`w-full px-4 py-2.5 rounded-xl t-bg-canvas border ${typeForm.errors.buffer_before_minutes ? 'border-rose-500' : 't-border focus:border-[#D4AF5A]'} t-text-primary text-sm focus:outline-none focus:ring-1 focus:ring-[#D4AF5A] transition`}
                                    />
                                    {typeForm.errors.buffer_before_minutes && <p className="mt-1 text-xs text-rose-500 dark:text-rose-400">{typeForm.errors.buffer_before_minutes}</p>}
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold t-text-secondary mb-1.5">Buffer After (Minutes)</label>
                                    <input
                                        type="number"
                                        min={0}
                                        max={120}
                                        value={typeForm.data.buffer_after_minutes}
                                        onChange={e => {
                                            const parsed = parseInt(e.target.value, 10);
                                            typeForm.setData('buffer_after_minutes', Number.isNaN(parsed) ? 0 : parsed);
                                        }}
                                        className={`w-full px-4 py-2.5 rounded-xl t-bg-canvas border ${typeForm.errors.buffer_after_minutes ? 'border-rose-500' : 't-border focus:border-[#D4AF5A]'} t-text-primary text-sm focus:outline-none focus:ring-1 focus:ring-[#D4AF5A] transition`}
                                    />
                                    {typeForm.errors.buffer_after_minutes && <p className="mt-1 text-xs text-rose-500 dark:text-rose-400">{typeForm.errors.buffer_after_minutes}</p>}
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold t-text-secondary mb-1.5">Location Type</label>
                                <select
                                    value={typeForm.data.location_type}
                                    onChange={e => typeForm.setData('location_type', e.target.value)}
                                    className="w-full px-4 py-2.5 rounded-xl t-bg-canvas border t-border focus:border-[#D4AF5A] t-text-primary text-sm focus:outline-none focus:ring-1 focus:ring-[#D4AF5A] transition"
                                >
                                    <option value="google_meet">Google Meet (Automatic)</option>
                                    <option value="zoom">Zoom</option>
                                    <option value="phone">Phone Call</option>
                                    <option value="in_person">In-Person Meeting</option>
                                    <option value="custom">Custom Location</option>
                                </select>
                                {typeForm.errors.location_type && <p className="mt-1 text-xs text-rose-500 dark:text-rose-400">{typeForm.errors.location_type}</p>}
                            </div>

                            <div>
                                <label className="block text-xs font-semibold t-text-secondary mb-1.5">
                                    {typeForm.data.location_type === 'google_meet'
                                        ? 'Custom Google Meet Room (optional)'
                                        : typeForm.data.location_type === 'zoom'
                                            ? 'Zoom Meeting Link'
                                            : typeForm.data.location_type === 'phone'
                                                ? 'Phone Number / Call Instructions'
                                                : 'Meeting Address / Location Details'}
                                </label>
                                <input
                                    type={typeForm.data.location_type === 'zoom' || typeForm.data.location_type === 'google_meet' ? 'url' : 'text'}
                                    maxLength={255}
                                    placeholder={
                                        typeForm.data.location_type === 'google_meet'
                                            ? 'https://meet.google.com/xxx-yyyy-zzz'
                                            : typeForm.data.location_type === 'zoom'
                                                ? 'https://zoom.us/j/1234567890'
                                                : typeForm.data.location_type === 'phone'
                                                    ? 'e.g. +63 917 123 4567'
                                                    : 'e.g. Studio Office, Makati City'
                                    }
                                    value={typeForm.data.location_details}
                                    onChange={e => typeForm.setData('location_details', e.target.value)}
                                    className={`w-full px-4 py-2.5 rounded-xl t-bg-canvas border ${typeForm.errors.location_details ? 'border-rose-500' : 't-border focus:border-[#D4AF5A]'} t-text-primary text-sm focus:outline-none focus:ring-1 focus:ring-[#D4AF5A] transition`}
                                />
                                {typeForm.errors.location_details && <p className="mt-1 text-xs text-rose-500 dark:text-rose-400">{typeForm.errors.location_details}</p>}
                            </div>

                            <div className="flex items-center justify-end gap-3 pt-4 border-t t-border">
                                <button
                                    type="button"
                                    onClick={() => setTypeModalOpen(false)}
                                    className="px-4 py-2.5 rounded-xl t-bg-card t-hover-bg-elevated t-text-secondary hover:t-text-primary text-xs font-semibold border t-border transition cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={typeForm.processing}
                                    className="px-5 py-2.5 rounded-xl bg-[#D4AF5A] hover:bg-[#F4D58D] text-[#0D0D0F] text-xs font-bold shadow-lg shadow-[#D4AF5A]/20 transition disabled:opacity-50 cursor-pointer"
                                >
                                    {typeForm.processing ? 'Saving...' : editingType ? 'Update Template' : 'Create Template'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* ── CANCEL BOOKING MODAL ── */}
            {cancelModalBooking && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
                    <div className="relative w-full max-w-md t-bg-surface border border-rose-500/30 rounded-2xl shadow-2xl p-6 text-center">
                        <div className="w-12 h-12 rounded-2xl bg-rose-500/20 border border-rose-500/40 flex items-center justify-center text-rose-400 mx-auto mb-3">
                            <AlertTriangle className="w-6 h-6" />
                        </div>

                        <h3 className="text-lg font-bold t-text-primary">Cancel Scheduled Meeting?</h3>
                        <p className="text-xs t-text-secondary mt-1 leading-relaxed">
                            Are you sure you want to cancel the meeting with <strong className="t-text-primary">{cancelModalBooking.visitor_name}</strong> on {formatDateDisplay(cancelModalBooking.start_datetime)}?
                        </p>

                        <form onSubmit={handleCancelBooking} className="mt-4 space-y-4 text-left">
                            {cancelForm.errors.status && (
                                <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs font-medium text-rose-500 dark:text-rose-400">
                                    {cancelForm.errors.status}
                                </div>
                            )}
                            <div>
                                <label className="block text-xs font-semibold t-text-secondary mb-1">Reason for cancellation (optional)</label>
                                <textarea
                                    rows={2}
                                    maxLength={500}
                                    placeholder="Explain why you are cancelling..."
                                    value={cancelForm.data.reason}
                                    onChange={e => cancelForm.setData('reason', e.target.value)}
                                    className="w-full px-3 py-2 rounded-xl t-bg-canvas border t-border t-text-primary text-xs focus:border-rose-500 focus:outline-none transition"
                                />
                                {cancelForm.errors.reason && <p className="mt-1 text-xs text-rose-500 dark:text-rose-400">{cancelForm.errors.reason}</p>}
                            </div>

                            <div className="flex items-center justify-center gap-3">
                                <button
                                    type="button"
                                    onClick={() => setCancelModalBooking(null)}
                                    className="px-4 py-2 rounded-xl t-bg-card t-hover-bg-elevated t-text-secondary hover:t-text-primary text-xs font-semibold border t-border transition cursor-pointer"
                                >
                                    Keep Meeting
                                </button>
                                <button
                                    type="submit"
                                    disabled={cancelForm.processing}
                                    className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow-lg shadow-rose-600/30 transition disabled:opacity-50 cursor-pointer"
                                >
                                    {cancelForm.processing ? 'Cancelling...' : 'Confirm Cancellation'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* ── ADD BLOCKED WINDOW MODAL ── */}
            {blockedModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
                    <div className="relative w-full max-w-md t-bg-surface border t-border rounded-2xl shadow-2xl p-6">
                        <button
                            type="button"
                            onClick={() => setBlockedModalOpen(false)}
                            className="absolute top-4 right-4 p-1.5 rounded-lg t-text-secondary hover:t-text-primary t-bg-card t-hover-bg-elevated border t-border transition cursor-pointer"
                        >
                            <X className="w-4 h-4" />
                        </button>

                        <h3 className="text-lg font-bold t-text-primary mb-1">Block Specific Dates / Time</h3>
                        <p className="text-xs t-text-secondary mb-4">Prevent bookings during this window</p>

                        <form onSubmit={handleSaveBlocked} className="space-y-4">
                            {blockedClientError && (
                                <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs font-medium text-rose-500 dark:text-rose-400">
                                    {blockedClientError}
                                </div>
                            )}

                            <div>
                                <label className="block text-xs font-semibold t-text-secondary mb-1">Start Date & Time</label>
                                <input
                                    type="datetime-local"
                                    min={getMinDateTimeLocal()}
                                    value={blockedForm.data.start_datetime}
                                    onChange={e => {
                                        setBlockedClientError('');
                                        blockedForm.clearErrors('start_datetime');
                                        blockedForm.setData('start_datetime', e.target.value);
                                    }}
                                    required
                                    className={`w-full px-3 py-2 rounded-xl t-bg-canvas border ${blockedForm.errors.start_datetime ? 'border-rose-500' : 't-border'} t-text-primary text-xs focus:border-[#D4AF5A] focus:outline-none transition`}
                                />
                                {blockedForm.errors.start_datetime && <p className="mt-1 text-xs text-rose-500 dark:text-rose-400">{blockedForm.errors.start_datetime}</p>}
                            </div>

                            <div>
                                <label className="block text-xs font-semibold t-text-secondary mb-1">End Date & Time</label>
                                <input
                                    type="datetime-local"
                                    min={blockedForm.data.start_datetime || getMinDateTimeLocal()}
                                    value={blockedForm.data.end_datetime}
                                    onChange={e => {
                                        setBlockedClientError('');
                                        blockedForm.clearErrors('end_datetime');
                                        blockedForm.setData('end_datetime', e.target.value);
                                    }}
                                    required
                                    className={`w-full px-3 py-2 rounded-xl t-bg-canvas border ${blockedForm.errors.end_datetime ? 'border-rose-500' : 't-border'} t-text-primary text-xs focus:border-[#D4AF5A] focus:outline-none transition`}
                                />
                                {blockedForm.errors.end_datetime && <p className="mt-1 text-xs text-rose-500 dark:text-rose-400">{blockedForm.errors.end_datetime}</p>}
                            </div>

                            <div>
                                <label className="block text-xs font-semibold t-text-secondary mb-1">Reason / Note (optional)</label>
                                <input
                                    type="text"
                                    maxLength={255}
                                    placeholder="e.g. Doctor's appointment, Vacation"
                                    value={blockedForm.data.reason}
                                    onChange={e => blockedForm.setData('reason', e.target.value)}
                                    className="w-full px-3 py-2 rounded-xl t-bg-canvas border t-border t-text-primary text-xs focus:border-[#D4AF5A] focus:outline-none transition"
                                />
                                {blockedForm.errors.reason && <p className="mt-1 text-xs text-rose-500 dark:text-rose-400">{blockedForm.errors.reason}</p>}
                            </div>

                            <div className="flex items-center justify-end gap-3 pt-3 border-t t-border">
                                <button
                                    type="button"
                                    onClick={() => setBlockedModalOpen(false)}
                                    className="px-4 py-2 rounded-xl t-bg-card t-hover-bg-elevated t-text-secondary hover:t-text-primary text-xs font-semibold border t-border transition"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={blockedForm.processing}
                                    className="px-4 py-2 rounded-xl bg-[#D4AF5A] hover:bg-[#F4D58D] text-[#0D0D0F] text-xs font-bold shadow-md shadow-[#D4AF5A]/20 transition disabled:opacity-50"
                                >
                                    {blockedForm.processing ? 'Blocking...' : 'Save Block'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </DashboardLayout>
    );
}
