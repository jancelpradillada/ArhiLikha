import React, { useState, useEffect, useMemo } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import { motion } from 'framer-motion';
import {
    Calendar,
    Clock,
    Video,
    ChevronLeft,
    ChevronRight,
    User,
    Mail,
    Phone,
    Building,
    FileText,
    CheckCircle2,
    AlertCircle,
    Sparkles,
    ArrowLeft,
    Loader2,
    ArrowRight,
    Lock,
    ShieldCheck,
    Sun,
    Moon
} from 'lucide-react';
import axios from 'axios';

interface MeetingType {
    id: number | null;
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

interface Host {
    name: string;
    username: string;
    avatar: string | null;
    headline: string;
    bio: string | null;
    is_online: boolean;
    has_system_access?: boolean;
}

interface TimeSlot {
    time: string;
    formatted_time: string;
    start_datetime: string;
    end_datetime: string;
    available: boolean;
}

interface DurationBracket {
    datetime: string;
    time: string;
    formatted_time: string;
    duration_minutes: number;
    label: string;
}

interface Props {
    host: Host;
    meetingTypes: MeetingType[];
}

function formatLocalYmd(date: Date): string {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}

function parseLocalDateTime(str: string): Date {
    return new Date(str.replace(' ', 'T'));
}

export default function Book({ host, meetingTypes = [] }: Props) {
    // Sync theme with public profile & portfolio ('arhilikha-public-theme')
    const [theme, setTheme] = useState<'dark' | 'light'>(() => {
        if (typeof window !== 'undefined') {
            const saved = localStorage.getItem('arhilikha-public-theme');
            if (saved === 'dark' || saved === 'light') return saved;
        }
        return 'dark';
    });
    const isDark = theme === 'dark';

    useEffect(() => {
        if (typeof document !== 'undefined') {
            if (theme === 'dark') {
                document.documentElement.classList.add('dark');
                document.documentElement.setAttribute('data-theme', 'dark');
            } else {
                document.documentElement.classList.remove('dark');
                document.documentElement.setAttribute('data-theme', 'light');
            }
            try {
                localStorage.setItem('arhilikha-public-theme', theme);
            } catch {}
        }
    }, [theme]);

    const [selectedType, setSelectedType] = useState<MeetingType>(meetingTypes[0] || null);

    // Local timezone date bounds (Today through Today + 60 days)
    const today = useMemo(() => {
        const d = new Date();
        d.setHours(0, 0, 0, 0);
        return d;
    }, []);
    const todayString = useMemo(() => formatLocalYmd(today), [today]);

    const maxDate = useMemo(() => {
        const d = new Date(today);
        d.setDate(d.getDate() + 60);
        return d;
    }, [today]);
    const maxDateString = useMemo(() => formatLocalYmd(maxDate), [maxDate]);

    const [currentMonth, setCurrentMonth] = useState<Date>(new Date(today.getFullYear(), today.getMonth(), 1));
    const [selectedDate, setSelectedDate] = useState<string>(todayString);
    const [slots, setSlots] = useState<TimeSlot[]>([]);
    const [loadingSlots, setLoadingSlots] = useState<boolean>(false);
    const [slotsError, setSlotsError] = useState<string>('');

    // Bracket Selection States
    const [selectedStartSlot, setSelectedStartSlot] = useState<TimeSlot | null>(null);
    const [selectedEndBracket, setSelectedEndBracket] = useState<DurationBracket | null>(null);
    const [isEnteringDetails, setIsEnteringDetails] = useState<boolean>(false);
    const [clientErrors, setClientErrors] = useState<Record<string, string>>({});

    // Form
    const { data, setData, post, processing, errors, clearErrors } = useForm({
        meeting_type_id: selectedType?.id || '',
        start_datetime: '',
        end_datetime: '',
        visitor_name: '',
        visitor_email: '',
        visitor_phone: '',
        visitor_company: '',
        purpose: '',
        message: '',
    });

    // Update meeting type id in form
    useEffect(() => {
        if (selectedType) {
            setData('meeting_type_id', selectedType.id || '');
        }
    }, [selectedType]);

    // Fetch slots when selectedDate or selectedType changes
    useEffect(() => {
        if (!selectedDate || host.has_system_access === false) return;

        let isMounted = true;
        setLoadingSlots(true);
        setSlotsError('');
        setSelectedStartSlot(null);
        setSelectedEndBracket(null);
        setIsEnteringDetails(false);

        axios.get(`/api/meet/${host.username}/slots`, {
            params: {
                date: selectedDate,
                meeting_type_id: selectedType?.id || undefined,
            },
        })
            .then(res => {
                if (isMounted) {
                    setSlots(res.data.slots || []);
                    setLoadingSlots(false);
                }
            })
            .catch(() => {
                if (isMounted) {
                    setSlots([]);
                    setSlotsError('Unable to load available times. Please try again.');
                    setLoadingSlots(false);
                }
            });

        return () => {
            isMounted = false;
        };
    }, [selectedDate, selectedType, host.username]);

    // Compute continuous available time brackets from the selected start slot, capped at host closing hour
    const availableBrackets = useMemo(() => {
        if (!selectedStartSlot || slots.length === 0) return [];

        const startDt = parseLocalDateTime(selectedStartSlot.start_datetime);
        const startIndex = slots.findIndex(s => s.start_datetime === selectedStartSlot.start_datetime);
        if (startIndex === -1 || Number.isNaN(startDt.getTime())) return [];

        // Maximum operating closing boundary for this date based on the latest generated slot
        const maxWindowEnd = slots.reduce((latest, s) => {
            const slotEnd = parseLocalDateTime(s.end_datetime);
            return slotEnd > latest ? slotEnd : latest;
        }, parseLocalDateTime(selectedStartSlot.end_datetime));

        const brackets: DurationBracket[] = [];
        const preferred = selectedType?.duration_minutes || 30;
        const durationSet = new Set([15, 30, 45, 60, 90, 120, 150, 180, 240, preferred]);
        const durationOptions = Array.from(durationSet)
            .filter(d => d >= 15 && d <= 480)
            .sort((a, b) => a - b);

        for (const duration of durationOptions) {
            const endDt = new Date(startDt.getTime() + duration * 60000);

            // Never offer brackets that exceed the host's operating closing hour
            if (endDt > maxWindowEnd) {
                break;
            }

            const y = endDt.getFullYear();
            const m = String(endDt.getMonth() + 1).padStart(2, '0');
            const d = String(endDt.getDate()).padStart(2, '0');
            const h = String(endDt.getHours()).padStart(2, '0');
            const min = String(endDt.getMinutes()).padStart(2, '0');
            const s = String(endDt.getSeconds()).padStart(2, '0');
            const endDtStr = `${y}-${m}-${d} ${h}:${min}:${s}`;

            let isAllowed = true;
            for (let i = startIndex; i < slots.length; i++) {
                const curSlot = slots[i];
                const curSlotStart = parseLocalDateTime(curSlot.start_datetime);
                if (curSlotStart >= endDt) break;
                if (!curSlot.available) {
                    isAllowed = false;
                    break;
                }
            }

            if (isAllowed) {
                const hours = endDt.getHours();
                const minutes = endDt.getMinutes();
                const ampm = hours >= 12 ? 'PM' : 'AM';
                const formattedHour = hours % 12 === 0 ? 12 : hours % 12;
                const formattedTime = `${formattedHour}:${String(minutes).padStart(2, '0')} ${ampm}`;

                const hourPart = Math.floor(duration / 60);
                const minPart = duration % 60;
                let durText = '';
                if (hourPart > 0 && minPart > 0) durText = `${hourPart}h ${minPart}m`;
                else if (hourPart > 0) durText = `${hourPart} hr${hourPart > 1 ? 's' : ''}`;
                else durText = `${minPart} mins`;

                brackets.push({
                    datetime: endDtStr,
                    time: `${h}:${min}`,
                    formatted_time: formattedTime,
                    duration_minutes: duration,
                    label: durText,
                });
            } else {
                break;
            }
        }

        return brackets;
    }, [selectedStartSlot, slots, selectedType]);

    // Auto-select preferred duration bracket when start slot changes
    useEffect(() => {
        if (!selectedStartSlot || availableBrackets.length === 0) {
            setSelectedEndBracket(null);
            return;
        }

        const preferredMinutes = selectedType?.duration_minutes || 30;
        const matched = availableBrackets.find(b => b.duration_minutes === preferredMinutes) || availableBrackets[0];
        setSelectedEndBracket(matched || null);
    }, [selectedStartSlot, availableBrackets, selectedType]);

    // Sync form start and end datetimes
    useEffect(() => {
        if (selectedStartSlot && selectedEndBracket) {
            setData(prev => ({
                ...prev,
                start_datetime: selectedStartSlot.start_datetime,
                end_datetime: selectedEndBracket.datetime,
            }));
        } else {
            setData(prev => ({
                ...prev,
                start_datetime: '',
                end_datetime: '',
            }));
        }
    }, [selectedStartSlot, selectedEndBracket]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedStartSlot || !selectedEndBracket) return;

        const nextErrors: Record<string, string> = {};
        const nameTrimmed = data.visitor_name.trim();
        const emailTrimmed = data.visitor_email.trim();
        const phoneTrimmed = data.visitor_phone.trim();
        const purposeTrimmed = data.purpose.trim();

        if (!nameTrimmed) {
            nextErrors.visitor_name = 'Please enter your full name.';
        } else if (nameTrimmed.length > 100) {
            nextErrors.visitor_name = 'Name cannot exceed 100 characters.';
        }

        if (!emailTrimmed) {
            nextErrors.visitor_email = 'Please enter your email address.';
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTrimmed)) {
            nextErrors.visitor_email = 'Please enter a valid email address.';
        }

        if (phoneTrimmed && !/^[+\d\s()\-]{7,30}$/.test(phoneTrimmed)) {
            nextErrors.visitor_phone = 'Please enter a valid mobile or phone number.';
        }

        if (!purposeTrimmed) {
            nextErrors.purpose = 'Please describe the meeting agenda or purpose.';
        } else if (purposeTrimmed.length > 500) {
            nextErrors.purpose = 'Meeting purpose cannot exceed 500 characters.';
        }

        if (Object.keys(nextErrors).length > 0) {
            setClientErrors(nextErrors);
            return;
        }

        setClientErrors({});
        clearErrors();
        post(`/meet/${host.username}/book`, {
            preserveScroll: true,
        });
    };

    const clearFieldError = (field: string) => {
        if (clientErrors[field]) {
            setClientErrors(prev => {
                const next = { ...prev };
                delete next[field];
                return next;
            });
        }
        clearErrors(field as any);
    };

    // Calendar helper functions
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const firstDayIndex = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const monthNames = [
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'
    ];

    const prevMonth = () => {
        if (canGoPrev) setCurrentMonth(new Date(year, month - 1, 1));
    };

    const nextMonth = () => {
        if (canGoNext) setCurrentMonth(new Date(year, month + 1, 1));
    };

    const canGoPrev = useMemo(() => {
        const currentYear = today.getFullYear();
        const currentMonthIdx = today.getMonth();
        return year > currentYear || (year === currentYear && month > currentMonthIdx);
    }, [year, month, today]);

    const canGoNext = useMemo(() => {
        const maxYear = maxDate.getFullYear();
        const maxMonthIdx = maxDate.getMonth();
        return year < maxYear || (year === maxYear && month < maxMonthIdx);
    }, [year, month, maxDate]);

    const formatFullSelectedDate = (dateString: string) => {
        try {
            const [y, m, d] = dateString.split('-').map(Number);
            const dateObj = new Date(y, m - 1, d);
            return dateObj.toLocaleDateString('en-US', {
                weekday: 'short',
                month: 'short',
                day: 'numeric',
            });
        } catch {
            return dateString;
        }
    };

    const formBannerError = errors.start_datetime || errors.end_datetime || errors.meeting_type_id;

    const inputClasses = (hasErr: boolean) =>
        `w-full rounded-xl pl-10 pr-4 py-2.5 text-xs sm:text-sm border transition focus:outline-none focus:ring-1 ${
            isDark
                ? `bg-[#0F0F12] text-[#F8F7F2] placeholder-[#6F6B63] ${hasErr ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500' : 'border-[#2A2A2F] focus:border-[#D4AF5A] focus:ring-[#D4AF5A]'}`
                : `bg-white text-[#17171A] placeholder-[#9B978E] ${hasErr ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500' : 'border-[#DDD9D0] focus:border-[#C9A227] focus:ring-[#C9A227]'}`
        }`;

    return (
        <div
            className={`min-h-screen relative overflow-x-hidden font-sans transition-colors duration-300 ${
                isDark
                    ? 'bg-[#0C0D12] text-[#F8F7F2] selection:bg-[#D4AF5A] selection:text-[#0D0D0F]'
                    : 'bg-[#F4F1EA] text-[#17171A] selection:bg-[#D4AF5A]/30 selection:text-[#17171A]'
            }`}
        >
            <Head title={`Schedule a Meeting with ${host.name} | ArhiLikha`} />

            {/* Ambient Champagne Gold Glows */}
            <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
                <div
                    className={`absolute -top-32 left-1/4 w-[520px] h-[520px] rounded-full blur-[140px] ${
                        isDark ? 'bg-[#D4AF5A]/12' : 'bg-[#D4AF5A]/18'
                    }`}
                />
                <div
                    className={`absolute bottom-0 right-1/4 w-[480px] h-[480px] rounded-full blur-[140px] ${
                        isDark ? 'bg-[#C9A66B]/8' : 'bg-[#F4D58D]/20'
                    }`}
                />
            </div>

            <div className="max-w-5xl mx-auto px-3.5 sm:px-6 py-5 sm:py-10 relative z-10">
                {/* Header Back Link, Brand & Theme Toggle */}
                <div className="flex items-center justify-between gap-2 mb-5 sm:mb-6">
                    <Link
                        href={`/p/${host.username}`}
                        className={`inline-flex items-center gap-1.5 sm:gap-2 h-9 text-xs font-semibold px-3 sm:px-3.5 rounded-xl backdrop-blur-md border transition min-w-0 shrink ${
                            isDark
                                ? 'text-[#B8B4A8] hover:text-[#F8F7F2] bg-[#151518]/90 hover:bg-[#1E1E22] border-[#2A2A2F]'
                                : 'text-[#4F4C46] hover:text-[#17171A] bg-white/90 hover:bg-white border-[#E5E1D8] shadow-xs'
                        }`}
                    >
                        <ArrowLeft className="w-3.5 h-3.5 shrink-0 text-[#D4AF5A]" />
                        <span className="sm:hidden whitespace-nowrap">Profile</span>
                        <span className="hidden sm:inline truncate max-w-xs md:max-w-md">
                            Return to {host.name}&apos;s Profile
                        </span>
                    </Link>

                    <div className="flex items-center gap-2 shrink-0">
                        <div
                            className={`inline-flex items-center gap-1.5 h-9 text-[10px] sm:text-xs font-bold uppercase tracking-wider px-2.5 sm:px-3 rounded-xl sm:rounded-full border whitespace-nowrap ${
                                isDark
                                    ? 'text-[#F4D58D] bg-[#D4AF5A]/12 border-[#D4AF5A]/30'
                                    : 'text-[#8A6D24] bg-[#D4AF5A]/12 border-[#D4AF5A]/35'
                            }`}
                        >
                            <Sparkles className="w-3.5 h-3.5 text-[#D4AF5A] shrink-0" />
                            <span>
                                <span className="hidden min-[360px]:inline">ArhiLikha </span>Meetings
                            </span>
                        </div>

                        <button
                            type="button"
                            onClick={() => setTheme(isDark ? 'light' : 'dark')}
                            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
                            title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
                            className={`w-9 h-9 rounded-xl border flex items-center justify-center transition shrink-0 cursor-pointer ${
                                isDark
                                    ? 'bg-[#151518] hover:bg-[#1F1F24] border-[#2A2A2F] text-[#D4AF5A]'
                                    : 'bg-white hover:bg-[#F8F6F1] border-[#E5E1D8] text-[#8A6D24] shadow-xs'
                            }`}
                        >
                            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                        </button>
                    </div>
                </div>

                {/* Master Booking Card */}
                <div
                    className={`rounded-3xl backdrop-blur-2xl border overflow-hidden transition-colors ${
                        isDark
                            ? 'bg-[#151518]/95 border-[#2A2A2F] shadow-[0_25px_70px_rgba(0,0,0,0.65)]'
                            : 'bg-white border-[#E5E1D8] shadow-[0_20px_55px_rgba(23,23,26,0.08)]'
                    }`}
                >
                    <div className="grid grid-cols-1 lg:grid-cols-12 lg:min-h-[620px]">
                        {/* ── Left Column: Host & Meeting Details ── */}
                        <div
                            className={`lg:col-span-4 p-4 sm:p-6 lg:p-8 border-b lg:border-b-0 lg:border-r flex flex-col justify-between gap-5 ${
                                isDark
                                    ? 'bg-[#121215] border-[#2A2A2F]'
                                    : 'bg-[#F8F6F1] border-[#E5E1D8]'
                            }`}
                        >
                            <div>
                                {/* Host Profile Info */}
                                <div className="flex items-center gap-3.5 sm:gap-4 mb-5 sm:mb-6">
                                    <div className="relative flex-shrink-0">
                                        {host.avatar ? (
                                            <img
                                                src={host.avatar}
                                                alt={host.name}
                                                className={`w-14 h-14 sm:w-16 sm:h-16 rounded-2xl object-cover ring-2 shadow-lg ${
                                                    isDark ? 'ring-[#D4AF5A]/45' : 'ring-[#D4AF5A]/50'
                                                }`}
                                            />
                                        ) : (
                                            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-tr from-[#C9A66B] via-[#D4AF5A] to-[#F4D58D] flex items-center justify-center text-[#0D0D0F] text-xl sm:text-2xl font-black shadow-lg">
                                                {host.name.charAt(0)}
                                            </div>
                                        )}
                                        {host.is_online && (
                                            <span
                                                className={`absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-400 border-2 rounded-full ${
                                                    isDark ? 'border-[#121215]' : 'border-[#F8F6F1]'
                                                }`}
                                                title="Active now"
                                            />
                                        )}
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <h1
                                            className={`text-lg sm:text-xl font-black tracking-tight leading-snug break-words ${
                                                isDark ? 'text-[#F8F7F2]' : 'text-[#17171A]'
                                            }`}
                                        >
                                            {host.name}
                                        </h1>
                                        <p
                                            className={`text-xs font-mono mt-0.5 truncate ${
                                                isDark ? 'text-[#D4AF5A]' : 'text-[#8A6D24]'
                                            }`}
                                        >
                                            @{host.username}
                                        </p>
                                        {host.headline && (
                                            <p
                                                className={`text-xs font-medium mt-1 line-clamp-2 ${
                                                    isDark ? 'text-[#B8B4A8]' : 'text-[#5F5D57]'
                                                }`}
                                            >
                                                {host.headline}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                {/* Meeting Type Selector if multiple */}
                                {meetingTypes.length > 1 && (
                                    <div className="mb-5 sm:mb-6">
                                        <label
                                            className={`text-[11px] font-bold uppercase tracking-wider mb-2.5 block ${
                                                isDark ? 'text-[#8A867C]' : 'text-[#6F6B63]'
                                            }`}
                                        >
                                            Select Meeting Type
                                        </label>
                                        <div className="space-y-2">
                                            {meetingTypes.map(type => {
                                                const active = selectedType?.id === type.id;
                                                return (
                                                    <button
                                                        key={type.id || 'default'}
                                                        type="button"
                                                        onClick={() => {
                                                            setSelectedType(type);
                                                            if (typeof window !== 'undefined' && window.innerWidth < 1024) {
                                                                setTimeout(() => {
                                                                    document.getElementById('booking-calendar-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                                                                }, 80);
                                                            }
                                                        }}
                                                        className={`w-full text-left p-3.5 rounded-2xl transition-all border cursor-pointer ${
                                                            active
                                                                ? isDark
                                                                    ? 'bg-[#D4AF5A]/15 border-[#D4AF5A] text-[#F8F7F2] shadow-md shadow-[#D4AF5A]/15'
                                                                    : 'bg-[#D4AF5A]/14 border-[#C9A227] text-[#17171A] shadow-sm'
                                                                : isDark
                                                                    ? 'bg-white/[0.02] border-[#2A2A2F] text-[#B8B4A8] hover:bg-white/[0.05]'
                                                                    : 'bg-white border-[#E5E1D8] text-[#4F4C46] hover:border-[#D4AF5A]/50'
                                                        }`}
                                                    >
                                                        <div className="flex items-center justify-between gap-2">
                                                            <span
                                                                className={`font-bold text-sm truncate ${
                                                                    isDark ? 'text-[#F8F7F2]' : 'text-[#17171A]'
                                                                }`}
                                                            >
                                                                {type.name}
                                                            </span>
                                                            <span
                                                                className={`text-xs px-2 py-0.5 rounded-full font-semibold shrink-0 border ${
                                                                    isDark
                                                                        ? 'bg-[#D4AF5A]/15 text-[#F4D58D] border-[#D4AF5A]/30'
                                                                        : 'bg-[#D4AF5A]/15 text-[#8A6D24] border-[#D4AF5A]/35'
                                                                }`}
                                                            >
                                                                {type.duration_minutes}m
                                                            </span>
                                                        </div>
                                                        {type.description && (
                                                            <p
                                                                className={`text-xs mt-1 line-clamp-2 leading-relaxed ${
                                                                    isDark ? 'text-[#8A867C]' : 'text-[#6F6B63]'
                                                                }`}
                                                            >
                                                                {type.description}
                                                            </p>
                                                        )}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>
                                )}

                                {/* Selected Meeting Type Metadata */}
                                {selectedType && (
                                    <div
                                        className={`border rounded-2xl p-4 space-y-3 ${
                                            isDark
                                                ? 'bg-[#18181B] border-[#2A2A2F]'
                                                : 'bg-white border-[#E5E1D8]'
                                        }`}
                                    >
                                        <div className="flex items-center gap-3 text-sm">
                                            <div
                                                className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 border ${
                                                    isDark
                                                        ? 'bg-[#D4AF5A]/15 text-[#D4AF5A] border-[#D4AF5A]/30'
                                                        : 'bg-[#D4AF5A]/12 text-[#8A6D24] border-[#D4AF5A]/30'
                                                }`}
                                            >
                                                <Clock className="w-4 h-4" />
                                            </div>
                                            <div className="min-w-0">
                                                <p className={`text-[10px] font-bold uppercase tracking-wider ${isDark ? 'text-[#8A867C]' : 'text-[#6F6B63]'}`}>
                                                    Duration
                                                </p>
                                                <p className={`font-bold text-xs sm:text-sm ${isDark ? 'text-[#F8F7F2]' : 'text-[#17171A]'}`}>
                                                    {selectedEndBracket ? `${selectedEndBracket.label} (Selected)` : `${selectedType.duration_minutes} minutes`}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-3 text-sm">
                                            <div
                                                className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 border ${
                                                    isDark
                                                        ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/25'
                                                        : 'bg-emerald-500/10 text-emerald-600 border-emerald-500/25'
                                                }`}
                                            >
                                                <Video className="w-4 h-4" />
                                            </div>
                                            <div className="min-w-0">
                                                <p className={`text-[10px] font-bold uppercase tracking-wider ${isDark ? 'text-[#8A867C]' : 'text-[#6F6B63]'}`}>
                                                    Location
                                                </p>
                                                <p className={`font-bold text-xs sm:text-sm ${isDark ? 'text-[#F8F7F2]' : 'text-[#17171A]'}`}>
                                                    {selectedType.location_type === 'google_meet' ? 'Google Meet Video Call' :
                                                     selectedType.location_type === 'zoom' ? 'Zoom Video Call' :
                                                     selectedType.location_type === 'phone' ? 'Phone Call' :
                                                     selectedType.location_type === 'in_person' ? 'In-Person Meeting' : 'Direct Call / Link'}
                                                </p>
                                            </div>
                                        </div>

                                        {selectedType.description && (
                                            <div
                                                className={`pt-2.5 border-t text-xs leading-relaxed ${
                                                    isDark
                                                        ? 'border-[#2A2A2F] text-[#B8B4A8]'
                                                        : 'border-[#EFECE4] text-[#5F5D57]'
                                                }`}
                                            >
                                                {selectedType.description}
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>

                            {/* Trust & Privacy Notice Card */}
                            <div
                                className={`border rounded-2xl p-4 text-xs ${
                                    isDark
                                        ? 'bg-[#D4AF5A]/[0.07] border-[#D4AF5A]/25'
                                        : 'bg-[#D4AF5A]/[0.08] border-[#D4AF5A]/30'
                                }`}
                            >
                                <p
                                    className={`font-bold flex items-center gap-1.5 mb-1 ${
                                        isDark ? 'text-[#F4D58D]' : 'text-[#8A6D24]'
                                    }`}
                                >
                                    <ShieldCheck className={`w-4 h-4 shrink-0 ${isDark ? 'text-[#D4AF5A]' : 'text-[#A98225]'}`} />
                                    <span>Encrypted &amp; Private</span>
                                </p>
                                <p className={`text-[11px] leading-relaxed ${isDark ? 'text-[#B8B4A8]' : 'text-[#4F4C46]'}`}>
                                    Host calendar details are shielded. Confirmed bookings include verified meeting details and calendar invitations.
                                </p>
                            </div>
                        </div>

                        {/* ── Right Column: Booking Steps ── */}
                        <div id="booking-calendar-section" className="lg:col-span-8 p-4 sm:p-6 lg:p-8 flex flex-col justify-center scroll-mt-16">
                            {host.has_system_access === false ? (
                                <div
                                    className={`border rounded-3xl p-6 sm:p-10 text-center flex flex-col items-center justify-center my-auto ${
                                        isDark ? 'bg-[#18181B] border-[#2A2A2F]' : 'bg-[#F8F6F1] border-[#E5E1D8]'
                                    }`}
                                >
                                    <div className="w-16 h-16 rounded-2xl bg-[#D4AF5A]/15 text-[#D4AF5A] border border-[#D4AF5A]/30 flex items-center justify-center mx-auto mb-4">
                                        <Lock className="w-8 h-8" />
                                    </div>
                                    <h2 className={`text-xl font-bold mb-2 ${isDark ? 'text-[#F8F7F2]' : 'text-[#17171A]'}`}>
                                        Calendar Booking Unavailable
                                    </h2>
                                    <p className={`text-xs sm:text-sm max-w-md mx-auto leading-relaxed mb-6 ${isDark ? 'text-[#B8B4A8]' : 'text-[#5F5D57]'}`}>
                                        {host.name} has not yet activated their official ArhiLikha NFC Card. Calendar booking is only accessible for verified cardholders.
                                    </p>
                                    <Link
                                        href={`/p/${host.username}`}
                                        className={`inline-flex items-center gap-2 px-5 py-3 rounded-xl text-xs sm:text-sm font-bold border transition ${
                                            isDark
                                                ? 'bg-[#222226] hover:bg-[#2A2A2F] text-[#F8F7F2] border-[#2A2A2F]'
                                                : 'bg-white hover:bg-[#F4F1EA] text-[#17171A] border-[#DDD9D0]'
                                        }`}
                                    >
                                        <ArrowLeft className="w-4 h-4 text-[#D4AF5A]" />
                                        <span>Return to {host.name}&apos;s Profile</span>
                                    </Link>
                                </div>
                            ) : !isEnteringDetails ? (
                                /* Step 1: Select Date & Time Bracket */
                                <div className="space-y-5 sm:space-y-6">
                                    <div>
                                        <h2 className={`text-lg sm:text-xl font-black tracking-tight flex items-center gap-2 ${isDark ? 'text-[#F8F7F2]' : 'text-[#17171A]'}`}>
                                            <Calendar className={`w-5 h-5 shrink-0 ${isDark ? 'text-[#D4AF5A]' : 'text-[#A98225]'}`} />
                                            <span>Select a Date &amp; Time Bracket</span>
                                        </h2>
                                        <p className={`text-xs mt-1 ${isDark ? 'text-[#8A867C]' : 'text-[#6F6B63]'}`}>
                                            Pick a day (up to 60 days ahead), start time, and meeting duration bracket.
                                        </p>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-12 gap-4 sm:gap-6">
                                        {/* Calendar Grid (MD 7 cols) */}
                                        <div
                                            className={`md:col-span-7 border rounded-2xl p-3.5 sm:p-5 ${
                                                isDark
                                                    ? 'bg-[#18181B] border-[#2A2A2F]'
                                                    : 'bg-[#F8F6F1] border-[#E5E1D8]'
                                            }`}
                                        >
                                            {/* Calendar Month Header */}
                                            <div className="flex items-center justify-between mb-4">
                                                <h3 className={`font-bold text-sm ${isDark ? 'text-[#F8F7F2]' : 'text-[#17171A]'}`}>
                                                    {monthNames[month]} {year}
                                                </h3>
                                                <div className="flex items-center gap-1">
                                                    <button
                                                        type="button"
                                                        onClick={prevMonth}
                                                        disabled={!canGoPrev}
                                                        aria-label="Previous month"
                                                        className={`w-8 h-8 rounded-lg flex items-center justify-center disabled:opacity-30 disabled:cursor-not-allowed transition cursor-pointer ${
                                                            isDark
                                                                ? 'hover:bg-white/10 text-[#B8B4A8]'
                                                                : 'hover:bg-black/5 text-[#4F4C46]'
                                                        }`}
                                                    >
                                                        <ChevronLeft className="w-4 h-4" />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={nextMonth}
                                                        disabled={!canGoNext}
                                                        aria-label="Next month"
                                                        className={`w-8 h-8 rounded-lg flex items-center justify-center disabled:opacity-30 disabled:cursor-not-allowed transition cursor-pointer ${
                                                            isDark
                                                                ? 'hover:bg-white/10 text-[#B8B4A8]'
                                                                : 'hover:bg-black/5 text-[#4F4C46]'
                                                        }`}
                                                    >
                                                        <ChevronRight className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            </div>

                                            {/* Weekday Labels */}
                                            <div className={`grid grid-cols-7 text-center text-[11px] font-bold uppercase mb-2 ${isDark ? 'text-[#77746D]' : 'text-[#858179]'}`}>
                                                {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((day, i) => (
                                                    <div key={i} className="py-1">{day}</div>
                                                ))}
                                            </div>

                                            {/* Days Matrix */}
                                            <div className="grid grid-cols-7 gap-1">
                                                {Array.from({ length: firstDayIndex }).map((_, i) => (
                                                    <div key={`empty-${i}`} className="h-9 sm:h-10" />
                                                ))}

                                                {Array.from({ length: daysInMonth }).map((_, i) => {
                                                    const dayNum = i + 1;
                                                    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
                                                    const isPast = dateStr < todayString;
                                                    const isBeyondLimit = dateStr > maxDateString;
                                                    const isDisabled = isPast || isBeyondLimit;
                                                    const isSelected = selectedDate === dateStr;
                                                    const isToday = dateStr === todayString;

                                                    return (
                                                        <button
                                                            key={dateStr}
                                                            type="button"
                                                            disabled={isDisabled}
                                                            onClick={() => setSelectedDate(dateStr)}
                                                            className={`h-9 sm:h-10 rounded-xl text-xs transition-all relative flex flex-col items-center justify-center ${
                                                                isSelected
                                                                    ? 'bg-gradient-to-r from-[#D4AF5A] to-[#F4D58D] text-[#0D0D0F] font-black shadow-md shadow-[#D4AF5A]/30 scale-105 z-10 cursor-pointer'
                                                                    : isDisabled
                                                                        ? isDark
                                                                            ? 'text-[#4A4843] cursor-not-allowed opacity-40'
                                                                            : 'text-[#B5B1A8] cursor-not-allowed opacity-50'
                                                                        : isDark
                                                                            ? 'text-[#E8E5DE] font-semibold hover:bg-[#D4AF5A]/15 hover:text-[#F4D58D] cursor-pointer'
                                                                            : 'text-[#17171A] font-semibold hover:bg-[#D4AF5A]/15 hover:text-[#8A6D24] cursor-pointer'
                                                            }`}
                                                        >
                                                            <span>{dayNum}</span>
                                                            {isToday && !isSelected && (
                                                                <span className="w-1.5 h-1.5 rounded-full bg-[#D4AF5A] absolute bottom-1" />
                                                            )}
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        </div>

                                        {/* Time Slots & Bracket Column (MD 5 cols) */}
                                        <div
                                            className={`md:col-span-5 border rounded-2xl p-3.5 sm:p-5 flex flex-col justify-between ${
                                                isDark
                                                    ? 'bg-[#18181B] border-[#2A2A2F]'
                                                    : 'bg-[#F8F6F1] border-[#E5E1D8]'
                                            }`}
                                        >
                                            <div>
                                                <div className="flex items-center justify-between gap-2 mb-3">
                                                    <h3 className={`font-bold text-xs uppercase tracking-wider ${isDark ? 'text-[#B8B4A8]' : 'text-[#5F5D57]'}`}>
                                                        {selectedStartSlot ? '1. Start Time' : 'Available Times'}
                                                    </h3>
                                                    <span className={`text-[11px] font-bold shrink-0 ${isDark ? 'text-[#D4AF5A]' : 'text-[#8A6D24]'}`}>
                                                        {formatFullSelectedDate(selectedDate)}
                                                    </span>
                                                </div>

                                                {/* Start Time Slots List */}
                                                <div className="overflow-y-auto max-h-[210px] pr-1 mb-4 scrollbar-thin">
                                                    {loadingSlots ? (
                                                        <div className={`h-32 flex flex-col items-center justify-center gap-2 ${isDark ? 'text-[#8A867C]' : 'text-[#6F6B63]'}`}>
                                                            <Loader2 className="w-6 h-6 animate-spin text-[#D4AF5A]" />
                                                            <span className="text-xs">Finding available slots...</span>
                                                        </div>
                                                    ) : slotsError ? (
                                                        <div className="h-32 flex flex-col items-center justify-center text-rose-500 text-center px-3">
                                                            <AlertCircle className="w-6 h-6 mb-1.5" />
                                                            <p className="text-xs font-semibold">{slotsError}</p>
                                                        </div>
                                                    ) : slots.length === 0 ? (
                                                        <div className="h-32 flex flex-col items-center justify-center text-center px-3">
                                                            <AlertCircle className={`w-7 h-7 mb-1.5 ${isDark ? 'text-[#6F6B63]' : 'text-[#9B978E]'}`} />
                                                            <p className={`text-xs font-bold ${isDark ? 'text-[#B8B4A8]' : 'text-[#4F4C46]'}`}>No slots available</p>
                                                            <p className={`text-[11px] mt-0.5 ${isDark ? 'text-[#77746D]' : 'text-[#6F6B63]'}`}>Please try another date</p>
                                                        </div>
                                                    ) : (
                                                        <div className="grid grid-cols-2 md:grid-cols-1 gap-1.5">
                                                            {slots.map(slot => {
                                                                const isSelected = selectedStartSlot?.start_datetime === slot.start_datetime;
                                                                return (
                                                                    <button
                                                                        key={slot.start_datetime}
                                                                        type="button"
                                                                        disabled={!slot.available}
                                                                        onClick={() => setSelectedStartSlot(slot)}
                                                                        className={`w-full py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-between gap-1.5 transition-all border ${
                                                                            isSelected
                                                                                ? 'bg-gradient-to-r from-[#D4AF5A] to-[#F4D58D] text-[#0D0D0F] shadow-md shadow-[#D4AF5A]/25 font-black border-[#D4AF5A] cursor-pointer'
                                                                                : slot.available
                                                                                    ? isDark
                                                                                        ? 'bg-[#D4AF5A]/10 hover:bg-[#D4AF5A]/20 text-[#F4D58D] border-[#D4AF5A]/25 cursor-pointer'
                                                                                        : 'bg-white hover:bg-[#D4AF5A]/12 text-[#17171A] border-[#DDD9D0] hover:border-[#D4AF5A] cursor-pointer'
                                                                                    : isDark
                                                                                        ? 'bg-white/[0.02] text-[#55534D] cursor-not-allowed border-[#222226] opacity-55'
                                                                                        : 'bg-black/[0.03] text-[#9B978E] cursor-not-allowed border-[#E5E1D8] opacity-60'
                                                                        }`}
                                                                    >
                                                                        <span className="truncate">{slot.formatted_time}</span>
                                                                        <span
                                                                            className={`text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded-full shrink-0 ${
                                                                                isSelected
                                                                                    ? 'bg-[#0D0D0F]/15 text-[#0D0D0F] font-bold'
                                                                                    : slot.available
                                                                                        ? isDark
                                                                                            ? 'bg-[#D4AF5A]/15 text-[#D4AF5A]'
                                                                                            : 'bg-[#D4AF5A]/15 text-[#8A6D24]'
                                                                                        : isDark
                                                                                            ? 'bg-white/[0.04] text-[#55534D]'
                                                                                            : 'bg-black/[0.05] text-[#9B978E]'
                                                                            }`}
                                                                        >
                                                                            {isSelected ? 'Picked' : slot.available ? 'Pick' : 'Busy'}
                                                                        </span>
                                                                    </button>
                                                                );
                                                            })}
                                                        </div>
                                                    )}
                                                </div>

                                                {/* Step 2: Time Bracket / Duration Picker */}
                                                {selectedStartSlot && availableBrackets.length > 0 && (
                                                    <motion.div
                                                        initial={{ opacity: 0, height: 0 }}
                                                        animate={{ opacity: 1, height: 'auto' }}
                                                        className={`pt-3 border-t ${isDark ? 'border-[#2A2A2F]' : 'border-[#E5E1D8]'}`}
                                                    >
                                                        <div className="flex items-center justify-between mb-2">
                                                            <h4 className={`text-xs font-bold flex items-center gap-1.5 ${isDark ? 'text-[#F8F7F2]' : 'text-[#17171A]'}`}>
                                                                <Clock className="w-3.5 h-3.5 text-[#D4AF5A]" />
                                                                <span>2. Duration Bracket</span>
                                                            </h4>
                                                        </div>

                                                        <div className="grid grid-cols-2 gap-1.5 max-h-[140px] overflow-y-auto pr-1 mb-3 scrollbar-thin">
                                                            {availableBrackets.map(bracket => {
                                                                const isBracketSelected = selectedEndBracket?.datetime === bracket.datetime;
                                                                return (
                                                                    <button
                                                                        key={bracket.datetime}
                                                                        type="button"
                                                                        onClick={() => setSelectedEndBracket(bracket)}
                                                                        className={`py-2 px-2 rounded-xl text-[11px] font-semibold flex flex-col items-center justify-center transition-all border cursor-pointer ${
                                                                            isBracketSelected
                                                                                ? 'bg-gradient-to-r from-[#D4AF5A] to-[#F4D58D] text-[#0D0D0F] font-black shadow-md shadow-[#D4AF5A]/25 border-[#D4AF5A]'
                                                                                : isDark
                                                                                    ? 'bg-[#121215] hover:bg-white/[0.06] text-[#B8B4A8] border-[#2A2A2F]'
                                                                                    : 'bg-white hover:bg-[#D4AF5A]/10 text-[#4F4C46] border-[#DDD9D0]'
                                                                        }`}
                                                                    >
                                                                        <span>{bracket.label}</span>
                                                                        <span className="text-[10px] opacity-80 font-normal">until {bracket.formatted_time}</span>
                                                                    </button>
                                                                );
                                                            })}
                                                        </div>
                                                    </motion.div>
                                                )}
                                            </div>

                                            {/* Confirm Bracket & Continue Button */}
                                            {selectedStartSlot && selectedEndBracket && (
                                                <motion.div
                                                    initial={{ opacity: 0, y: 5 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    className={`pt-3 border-t ${isDark ? 'border-[#2A2A2F]' : 'border-[#E5E1D8]'}`}
                                                >
                                                    <div
                                                        className={`border rounded-xl p-2.5 text-center mb-3 ${
                                                            isDark
                                                                ? 'bg-[#D4AF5A]/12 border-[#D4AF5A]/30'
                                                                : 'bg-[#D4AF5A]/12 border-[#D4AF5A]/35'
                                                        }`}
                                                    >
                                                        <p className={`text-[11px] font-bold ${isDark ? 'text-[#F4D58D]' : 'text-[#8A6D24]'}`}>
                                                            {selectedStartSlot.formatted_time} – {selectedEndBracket.formatted_time} ({selectedEndBracket.label})
                                                        </p>
                                                    </div>

                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            setClientErrors({});
                                                            clearErrors();
                                                            setIsEnteringDetails(true);
                                                        }}
                                                        className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#D4AF5A] to-[#F4D58D] hover:brightness-105 text-[#0D0D0F] font-black text-xs flex items-center justify-center gap-1.5 shadow-lg shadow-[#D4AF5A]/25 transition-all transform hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
                                                    >
                                                        <span>Continue to Details</span>
                                                        <ArrowRight className="w-3.5 h-3.5" />
                                                    </button>
                                                </motion.div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                /* Step 2: Visitor Details Form */
                                <motion.form
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    onSubmit={handleSubmit}
                                    noValidate
                                    className="space-y-6 flex-1 flex flex-col justify-between"
                                >
                                    <div>
                                        {/* Back to Slot Selection & Summary Banner */}
                                        <div
                                            className={`flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b mb-5 gap-2.5 ${
                                                isDark ? 'border-[#2A2A2F]' : 'border-[#E5E1D8]'
                                            }`}
                                        >
                                            <button
                                                type="button"
                                                onClick={() => setIsEnteringDetails(false)}
                                                className={`inline-flex items-center gap-1.5 text-xs font-bold transition self-start cursor-pointer ${
                                                    isDark ? 'text-[#B8B4A8] hover:text-[#F8F7F2]' : 'text-[#5F5D57] hover:text-[#17171A]'
                                                }`}
                                            >
                                                <ChevronLeft className="w-4 h-4 text-[#D4AF5A]" />
                                                <span>Change Time Bracket</span>
                                            </button>

                                            <div className="text-left sm:text-right">
                                                <span
                                                    className={`inline-block max-w-full break-words text-xs font-bold px-3 py-1 rounded-full border ${
                                                        isDark
                                                            ? 'text-[#F4D58D] bg-[#D4AF5A]/12 border-[#D4AF5A]/30'
                                                            : 'text-[#8A6D24] bg-[#D4AF5A]/12 border-[#D4AF5A]/35'
                                                    }`}
                                                >
                                                    {formatFullSelectedDate(selectedDate)} • {selectedStartSlot?.formatted_time} – {selectedEndBracket?.formatted_time} ({selectedEndBracket?.label})
                                                </span>
                                            </div>
                                        </div>

                                        <h2 className={`text-lg sm:text-xl font-black tracking-tight mb-1 ${isDark ? 'text-[#F8F7F2]' : 'text-[#17171A]'}`}>
                                            Enter Your Details
                                        </h2>
                                        <p className={`text-xs mb-5 leading-relaxed ${isDark ? 'text-[#8A867C]' : 'text-[#6F6B63]'}`}>
                                            Your verified meeting link and calendar invitation will be dispatched directly to your email address.
                                        </p>

                                        {formBannerError && (
                                            <div className="bg-rose-500/10 border border-rose-500/30 rounded-xl p-3 text-xs text-rose-500 dark:text-rose-400 flex items-center gap-2 mb-4 font-medium">
                                                <AlertCircle className="w-4 h-4 shrink-0" />
                                                <span>{formBannerError}</span>
                                            </div>
                                        )}

                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                            {/* Visitor Name */}
                                            <div>
                                                <label className={`block text-xs font-bold mb-1.5 ${isDark ? 'text-[#B8B4A8]' : 'text-[#4F4C46]'}`}>
                                                    Your Full Name <span className="text-rose-500">*</span>
                                                </label>
                                                <div className="relative">
                                                    <User className="w-4 h-4 text-[#8A867C] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                                                    <input
                                                        type="text"
                                                        required
                                                        maxLength={100}
                                                        placeholder="Juan Dela Cruz"
                                                        value={data.visitor_name}
                                                        onChange={e => {
                                                            clearFieldError('visitor_name');
                                                            setData('visitor_name', e.target.value);
                                                        }}
                                                        className={inputClasses(Boolean(clientErrors.visitor_name || errors.visitor_name))}
                                                    />
                                                </div>
                                                {(clientErrors.visitor_name || errors.visitor_name) && (
                                                    <p className="text-xs text-rose-500 dark:text-rose-400 mt-1">
                                                        {clientErrors.visitor_name || errors.visitor_name}
                                                    </p>
                                                )}
                                            </div>

                                            {/* Visitor Email */}
                                            <div>
                                                <label className={`block text-xs font-bold mb-1.5 ${isDark ? 'text-[#B8B4A8]' : 'text-[#4F4C46]'}`}>
                                                    Email Address <span className="text-rose-500">*</span>
                                                </label>
                                                <div className="relative">
                                                    <Mail className="w-4 h-4 text-[#8A867C] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                                                    <input
                                                        type="email"
                                                        required
                                                        maxLength={150}
                                                        placeholder="juan@example.com"
                                                        value={data.visitor_email}
                                                        onChange={e => {
                                                            clearFieldError('visitor_email');
                                                            setData('visitor_email', e.target.value);
                                                        }}
                                                        className={inputClasses(Boolean(clientErrors.visitor_email || errors.visitor_email))}
                                                    />
                                                </div>
                                                {(clientErrors.visitor_email || errors.visitor_email) && (
                                                    <p className="text-xs text-rose-500 dark:text-rose-400 mt-1">
                                                        {clientErrors.visitor_email || errors.visitor_email}
                                                    </p>
                                                )}
                                            </div>

                                            {/* Visitor Phone */}
                                            <div>
                                                <label className={`block text-xs font-bold mb-1.5 ${isDark ? 'text-[#B8B4A8]' : 'text-[#4F4C46]'}`}>
                                                    Mobile Number (Optional)
                                                </label>
                                                <div className="relative">
                                                    <Phone className="w-4 h-4 text-[#8A867C] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                                                    <input
                                                        type="tel"
                                                        maxLength={30}
                                                        placeholder="+63 912 345 6789"
                                                        value={data.visitor_phone}
                                                        onChange={e => {
                                                            clearFieldError('visitor_phone');
                                                            setData('visitor_phone', e.target.value);
                                                        }}
                                                        className={inputClasses(Boolean(clientErrors.visitor_phone || errors.visitor_phone))}
                                                    />
                                                </div>
                                                {(clientErrors.visitor_phone || errors.visitor_phone) && (
                                                    <p className="text-xs text-rose-500 dark:text-rose-400 mt-1">
                                                        {clientErrors.visitor_phone || errors.visitor_phone}
                                                    </p>
                                                )}
                                            </div>

                                            {/* Visitor Company */}
                                            <div>
                                                <label className={`block text-xs font-bold mb-1.5 ${isDark ? 'text-[#B8B4A8]' : 'text-[#4F4C46]'}`}>
                                                    Company / Studio (Optional)
                                                </label>
                                                <div className="relative">
                                                    <Building className="w-4 h-4 text-[#8A867C] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                                                    <input
                                                        type="text"
                                                        maxLength={100}
                                                        placeholder="Studio Design Inc."
                                                        value={data.visitor_company}
                                                        onChange={e => {
                                                            clearFieldError('visitor_company');
                                                            setData('visitor_company', e.target.value);
                                                        }}
                                                        className={inputClasses(Boolean(errors.visitor_company))}
                                                    />
                                                </div>
                                                {errors.visitor_company && (
                                                    <p className="text-xs text-rose-500 dark:text-rose-400 mt-1">{errors.visitor_company}</p>
                                                )}
                                            </div>
                                        </div>

                                        {/* Meeting Purpose */}
                                        <div className="mt-4">
                                            <label className={`block text-xs font-bold mb-1.5 ${isDark ? 'text-[#B8B4A8]' : 'text-[#4F4C46]'}`}>
                                                Meeting Agenda / Purpose <span className="text-rose-500">*</span>
                                            </label>
                                            <div className="relative">
                                                <FileText className="w-4 h-4 text-[#8A867C] absolute left-3.5 top-3 pointer-events-none" />
                                                <input
                                                    type="text"
                                                    required
                                                    maxLength={500}
                                                    placeholder="e.g. Project Consultation, Partnership Pitch"
                                                    value={data.purpose}
                                                    onChange={e => {
                                                        clearFieldError('purpose');
                                                        setData('purpose', e.target.value);
                                                    }}
                                                    className={inputClasses(Boolean(clientErrors.purpose || errors.purpose))}
                                                />
                                            </div>
                                            {(clientErrors.purpose || errors.purpose) && (
                                                <p className="text-xs text-rose-500 dark:text-rose-400 mt-1">
                                                    {clientErrors.purpose || errors.purpose}
                                                </p>
                                            )}
                                        </div>

                                        {/* Additional Notes */}
                                        <div className="mt-4">
                                            <label className={`block text-xs font-bold mb-1.5 ${isDark ? 'text-[#B8B4A8]' : 'text-[#4F4C46]'}`}>
                                                Additional Notes or Questions (Optional)
                                            </label>
                                            <textarea
                                                rows={2}
                                                maxLength={1000}
                                                placeholder="Share any files, goals, or preparation questions beforehand..."
                                                value={data.message}
                                                onChange={e => {
                                                    clearFieldError('message');
                                                    setData('message', e.target.value);
                                                }}
                                                className={`w-full rounded-xl p-3 text-xs sm:text-sm border transition resize-none focus:outline-none focus:ring-1 ${
                                                    isDark
                                                        ? 'bg-[#0F0F12] border-[#2A2A2F] text-[#F8F7F2] placeholder-[#6F6B63] focus:border-[#D4AF5A] focus:ring-[#D4AF5A]'
                                                        : 'bg-white border-[#DDD9D0] text-[#17171A] placeholder-[#9B978E] focus:border-[#C9A227] focus:ring-[#C9A227]'
                                                }`}
                                            />
                                            {errors.message && (
                                                <p className="text-xs text-rose-500 dark:text-rose-400 mt-1">{errors.message}</p>
                                            )}
                                        </div>
                                    </div>

                                    {/* Action Buttons */}
                                    <div
                                        className={`pt-4 border-t flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3 ${
                                            isDark ? 'border-[#2A2A2F]' : 'border-[#E5E1D8]'
                                        }`}
                                    >
                                        <button
                                            type="button"
                                            onClick={() => setIsEnteringDetails(false)}
                                            className={`w-full sm:w-auto px-5 py-2.5 rounded-xl border text-xs font-bold transition cursor-pointer ${
                                                isDark
                                                    ? 'border-[#2A2A2F] bg-[#18181B] hover:bg-[#222226] text-[#B8B4A8] hover:text-[#F8F7F2]'
                                                    : 'border-[#DDD9D0] bg-[#F8F6F1] hover:bg-[#EFECE4] text-[#4F4C46] hover:text-[#17171A]'
                                            }`}
                                        >
                                            Back
                                        </button>

                                        <button
                                            type="submit"
                                            disabled={processing}
                                            className="w-full sm:w-auto px-6 py-3 rounded-xl bg-gradient-to-r from-[#D4AF5A] to-[#F4D58D] hover:brightness-105 text-[#0D0D0F] font-black text-xs sm:text-sm shadow-lg shadow-[#D4AF5A]/25 transition-all transform hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
                                        >
                                            {processing ? (
                                                <>
                                                    <Loader2 className="w-4 h-4 animate-spin" />
                                                    <span>Scheduling Appointment...</span>
                                                </>
                                            ) : (
                                                <>
                                                    <CheckCircle2 className="w-4 h-4" />
                                                    <span>Confirm Booking</span>
                                                </>
                                            )}
                                        </button>
                                    </div>
                                </motion.form>
                            )}
                        </div>
                    </div>
                </div>

                {/* Footer Branding */}
                <div className={`mt-6 sm:mt-8 text-center text-xs ${isDark ? 'text-[#77746D]' : 'text-[#6F6B63]'}`}>
                    <p>
                        Powered by{' '}
                        <span className={`font-bold ${isDark ? 'text-[#D4AF5A]' : 'text-[#8A6D24]'}`}>
                            ArhiLikha Meetings
                        </span>{' '}
                        • NFC-Connected Digital Ecosystem
                    </p>
                </div>
            </div>
        </div>
    );
}
