import React, { useState, useEffect, useMemo } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Calendar,
    Clock,
    Video,
    Globe,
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
    Check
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

export default function Book({ host, meetingTypes = [] }: Props) {
    const [selectedType, setSelectedType] = useState<MeetingType>(meetingTypes[0] || null);

    // Calendar date state: formatted 'YYYY-MM-DD'
    const today = new Date();
    const todayString = today.toISOString().split('T')[0];

    const [currentMonth, setCurrentMonth] = useState<Date>(new Date(today.getFullYear(), today.getMonth(), 1));
    const [selectedDate, setSelectedDate] = useState<string>(todayString);
    const [slots, setSlots] = useState<TimeSlot[]>([]);
    const [loadingSlots, setLoadingSlots] = useState<boolean>(false);

    // Bracket Selection States
    const [selectedStartSlot, setSelectedStartSlot] = useState<TimeSlot | null>(null);
    const [selectedEndBracket, setSelectedEndBracket] = useState<DurationBracket | null>(null);
    const [isEnteringDetails, setIsEnteringDetails] = useState<boolean>(false);

    // Form
    const { data, setData, post, processing, errors } = useForm({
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
        setSelectedStartSlot(null);
        setSelectedEndBracket(null);
        setIsEnteringDetails(false);

        axios.get(`/api/meet/${host.username}/slots`, {
            params: {
                date: selectedDate,
                meeting_type_id: selectedType?.id || undefined,
            }
        })
        .then(res => {
            if (isMounted) {
                setSlots(res.data.slots || []);
                setLoadingSlots(false);
            }
        })
        .catch(err => {
            console.error('Failed to load slots', err);
            if (isMounted) {
                setSlots([]);
                setLoadingSlots(false);
            }
        });

        return () => {
            isMounted = false;
        };
    }, [selectedDate, selectedType, host.username]);

    // Compute continuous available time brackets from the selected start slot
    const availableBrackets = useMemo(() => {
        if (!selectedStartSlot || slots.length === 0) return [];

        const startDt = new Date(selectedStartSlot.start_datetime);
        const startIndex = slots.findIndex(s => s.start_datetime === selectedStartSlot.start_datetime);
        if (startIndex === -1) return [];

        const brackets: DurationBracket[] = [];
        const durationOptions = [15, 30, 45, 60, 90, 120, 150, 180, 240];

        for (const duration of durationOptions) {
            const endDt = new Date(startDt.getTime() + duration * 60000);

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
                const curSlotStart = new Date(curSlot.start_datetime);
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
    }, [selectedStartSlot, slots]);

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

        post(`/meet/${host.username}/book`, {
            preserveScroll: true,
        });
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
        setCurrentMonth(new Date(year, month - 1, 1));
    };

    const nextMonth = () => {
        setCurrentMonth(new Date(year, month + 1, 1));
    };

    const canGoPrev = useMemo(() => {
        const currentYear = today.getFullYear();
        const currentMonthIdx = today.getMonth();
        return year > currentYear || (year === currentYear && month > currentMonthIdx);
    }, [year, month, today]);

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

    return (
        <div className="min-h-screen bg-[#080A18] text-white selection:bg-[#7C3AED] selection:text-white relative overflow-x-hidden font-sans">
            <Head title={`Schedule a Meeting with ${host.name} | ArhiLikha`} />

            {/* Ambient Background Glows */}
            <div className="fixed inset-0 pointer-events-none z-0">
                <div className="absolute -top-32 left-1/4 w-[600px] h-[600px] bg-[#7C3AED]/15 rounded-full blur-[140px]" />
                <div className="absolute top-1/2 right-1/4 w-[500px] h-[500px] bg-[#D4AF6A]/10 rounded-full blur-[140px]" />
                <div className="absolute bottom-10 left-1/3 w-[500px] h-[500px] bg-[#5B21B6]/12 rounded-full blur-[140px]" />
            </div>

            <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12 relative z-10">
                {/* Header Back Link & Brand */}
                <div className="flex items-center justify-between mb-6">
                    <Link
                        href={`/p/${host.username}`}
                        className="inline-flex items-center gap-2 text-xs font-semibold text-slate-300 hover:text-white bg-white/[0.04] hover:bg-white/[0.08] px-3.5 py-2 rounded-xl backdrop-blur-md border border-[#29283A] transition"
                    >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        <span>Return to {host.name}'s Profile</span>
                    </Link>

                    <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#D4AF6A] bg-[#7C3AED]/15 border border-[#7C3AED]/30 px-3 py-1.5 rounded-full">
                        <Sparkles className="w-3.5 h-3.5 text-[#D4AF6A]" />
                        <span>ArhiLikha Meetings</span>
                    </div>
                </div>

                {/* Master Booking Card */}
                <div className="bg-[#12172F]/90 border border-[#29283A] rounded-3xl backdrop-blur-2xl shadow-2xl overflow-hidden">
                    <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[620px]">
                        
                        {/* ── Left Column: Host & Meeting Details ── */}
                        <div className="lg:col-span-4 p-6 sm:p-8 bg-[#11152B]/85 border-b lg:border-b-0 lg:border-r border-[#29283A] flex flex-col justify-between">
                            <div>
                                {/* Host Profile Info */}
                                <div className="flex items-center gap-4 mb-6">
                                    <div className="relative flex-shrink-0">
                                        {host.avatar ? (
                                            <img
                                                src={host.avatar}
                                                alt={host.name}
                                                className="w-16 h-16 rounded-2xl object-cover ring-2 ring-violet-500/40 shadow-lg"
                                            />
                                        ) : (
                                            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-violet-600 to-indigo-600 flex items-center justify-center text-white text-2xl font-extrabold shadow-lg">
                                                {host.name.charAt(0)}
                                            </div>
                                        )}
                                        {host.is_online && (
                                            <span
                                                className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-400 border-2 border-[#11152B] rounded-full"
                                                title="Active now"
                                            />
                                        )}
                                    </div>
                                    <div>
                                        <h1 className="text-xl font-bold text-white tracking-tight">{host.name}</h1>
                                        <p className="text-xs text-violet-300 font-mono mt-0.5">@{host.username}</p>
                                        {host.headline && (
                                            <p className="text-xs text-slate-300 font-medium mt-1 line-clamp-1">{host.headline}</p>
                                        )}
                                    </div>
                                </div>

                                {/* Meeting Type Selector if multiple */}
                                {meetingTypes.length > 1 && (
                                    <div className="mb-6">
                                        <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2.5 block">
                                            Select Meeting Type
                                        </label>
                                        <div className="space-y-2">
                                            {meetingTypes.map(type => (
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
                                                    className={`w-full text-left p-3.5 rounded-2xl transition-all border ${
                                                        selectedType?.id === type.id
                                                            ? 'bg-violet-600/20 border-violet-500 text-white shadow-md shadow-violet-600/20'
                                                            : 'bg-white/[0.02] border-white/[0.06] text-slate-300 hover:bg-white/[0.05]'
                                                    }`}
                                                >
                                                    <div className="flex items-center justify-between">
                                                        <span className="font-bold text-sm text-white">{type.name}</span>
                                                        <span className="text-xs px-2 py-0.5 rounded-full bg-violet-500/20 text-violet-300 border border-violet-500/30 font-semibold">
                                                            {type.duration_minutes}m
                                                        </span>
                                                    </div>
                                                    {type.description && (
                                                        <p className="text-xs text-slate-400 mt-1 line-clamp-2 leading-relaxed">{type.description}</p>
                                                    )}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Selected Meeting Type Metadata */}
                                {selectedType && (
                                    <div className="bg-white/[0.03] border border-white/[0.08] rounded-2xl p-4 space-y-3 mb-6">
                                        <div className="flex items-center gap-3 text-slate-300 text-sm">
                                            <div className="w-8 h-8 rounded-xl bg-violet-500/20 flex items-center justify-center text-violet-400 border border-violet-500/30">
                                                <Clock className="w-4 h-4" />
                                            </div>
                                            <div>
                                                <p className="text-[11px] text-slate-400 font-semibold uppercase tracking-wider">Duration</p>
                                                <p className="font-bold text-white text-xs sm:text-sm">
                                                    {selectedEndBracket ? `${selectedEndBracket.label} (Custom Bracket)` : `${selectedType.duration_minutes} minutes`}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-3 text-slate-300 text-sm">
                                            <div className="w-8 h-8 rounded-xl bg-emerald-500/20 flex items-center justify-center text-emerald-400 border border-emerald-500/30">
                                                <Video className="w-4 h-4" />
                                            </div>
                                            <div>
                                                <p className="text-[11px] text-slate-400 font-semibold uppercase tracking-wider">Location</p>
                                                <p className="font-bold text-white text-xs sm:text-sm">
                                                    {selectedType.location_type === 'google_meet' ? 'Google Meet Video Call' :
                                                     selectedType.location_type === 'zoom' ? 'Zoom Video Call' :
                                                     selectedType.location_type === 'phone' ? 'Phone Call' :
                                                     selectedType.location_type === 'in_person' ? 'In-Person Meeting' : 'Direct Call / Link'}
                                                </p>
                                            </div>
                                        </div>

                                        {selectedType.description && (
                                            <div className="pt-2 border-t border-white/[0.06] text-xs text-slate-300 leading-relaxed">
                                                {selectedType.description}
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>

                            {/* Trust & Privacy Notice Card */}
                            <div className="bg-violet-950/30 border border-violet-500/20 rounded-2xl p-4 text-xs text-violet-200/80">
                                <p className="font-bold text-violet-200 flex items-center gap-1.5 mb-1">
                                    <ShieldCheck className="w-4 h-4 text-violet-400" />
                                    <span>Encrypted & Private</span>
                                </p>
                                <p className="text-[11px] leading-relaxed text-slate-400">
                                    Host calendar details are shielded. Confirmed bookings include verified Google Meet rooms and calendar invitations.
                                </p>
                            </div>
                        </div>

                        {/* ── Right Column: Booking Steps ── */}
                        <div id="booking-calendar-section" className="lg:col-span-8 p-6 sm:p-8 flex flex-col justify-center scroll-mt-20">
                            
                            {host.has_system_access === false ? (
                                <div className="bg-white/[0.02] border border-white/[0.08] rounded-3xl p-8 sm:p-12 text-center flex flex-col items-center justify-center my-auto">
                                    <div className="w-16 h-16 rounded-2xl bg-amber-500/10 text-amber-400 border border-amber-500/20 flex items-center justify-center mx-auto mb-4">
                                        <Lock className="w-8 h-8" />
                                    </div>
                                    <h2 className="text-xl font-bold text-white mb-2">Calendar Booking Unavailable</h2>
                                    <p className="text-xs sm:text-sm text-slate-400 max-w-md mx-auto leading-relaxed mb-6">
                                        {host.name} has not yet paired their official ArhiLikha NFC Card. Calendar booking is only accessible for verified cardholders.
                                    </p>
                                    <Link 
                                        href={`/p/${host.username}`} 
                                        className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] text-white text-xs sm:text-sm font-semibold border border-white/10 transition"
                                    >
                                        <ArrowLeft className="w-4 h-4" />
                                        <span>Return to {host.name}'s Profile</span>
                                    </Link>
                                </div>
                            ) : !isEnteringDetails ? (
                                /* Step 1: Select Date & Time Bracket */
                                <div className="space-y-6">
                                    <div>
                                        <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
                                            <Calendar className="w-5 h-5 text-violet-400" />
                                            <span>Select a Date & Time Bracket</span>
                                        </h2>
                                        <p className="text-xs text-slate-400 mt-1">
                                            Pick a day, start time, and flexible meeting duration bracket.
                                        </p>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                                        
                                        {/* Calendar Grid (MD 7 cols) */}
                                        <div className="md:col-span-7 bg-white/[0.02] border border-white/[0.08] rounded-2xl p-5 shadow-lg">
                                            {/* Calendar Month Header */}
                                            <div className="flex items-center justify-between mb-4">
                                                <h3 className="font-bold text-sm text-white">
                                                    {monthNames[month]} {year}
                                                </h3>
                                                <div className="flex items-center gap-1">
                                                    <button
                                                        type="button"
                                                        onClick={prevMonth}
                                                        disabled={!canGoPrev}
                                                        className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed text-slate-300 transition"
                                                    >
                                                        <ChevronLeft className="w-4 h-4" />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={nextMonth}
                                                        className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-white/10 text-slate-300 transition"
                                                    >
                                                        <ChevronRight className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            </div>

                                            {/* Weekday Labels */}
                                            <div className="grid grid-cols-7 text-center text-xs font-semibold text-slate-500 mb-2">
                                                {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((day, i) => (
                                                    <div key={i} className="py-1">{day}</div>
                                                ))}
                                            </div>

                                            {/* Days Matrix */}
                                            <div className="grid grid-cols-7 gap-1">
                                                {Array.from({ length: firstDayIndex }).map((_, i) => (
                                                    <div key={`empty-${i}`} className="h-10" />
                                                ))}

                                                {Array.from({ length: daysInMonth }).map((_, i) => {
                                                    const dayNum = i + 1;
                                                    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
                                                    const isPast = dateStr < todayString;
                                                    const isSelected = selectedDate === dateStr;
                                                    const isToday = dateStr === todayString;

                                                    return (
                                                        <button
                                                            key={dateStr}
                                                            type="button"
                                                            disabled={isPast}
                                                            onClick={() => setSelectedDate(dateStr)}
                                                            className={`h-10 rounded-xl text-xs font-medium transition-all relative flex flex-col items-center justify-center ${
                                                                isSelected
                                                                    ? 'bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white font-extrabold shadow-lg shadow-violet-600/30 scale-105 z-10'
                                                                    : isPast
                                                                    ? 'text-slate-600 cursor-not-allowed opacity-40'
                                                                    : 'text-slate-200 hover:bg-white/10 hover:text-white'
                                                            }`}
                                                        >
                                                            <span>{dayNum}</span>
                                                            {isToday && !isSelected && (
                                                                <span className="w-1 h-1 rounded-full bg-violet-400 absolute bottom-1.5" />
                                                            )}
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        </div>

                                        {/* Time Slots & Bracket Column (MD 5 cols) */}
                                        <div className="md:col-span-5 bg-white/[0.02] border border-white/[0.08] rounded-2xl p-5 flex flex-col justify-between shadow-lg">
                                            <div>
                                                <div className="flex items-center justify-between mb-3">
                                                    <h3 className="font-bold text-xs uppercase tracking-wider text-slate-300">
                                                        {selectedStartSlot ? '1. Start Time' : 'Available Times'}
                                                    </h3>
                                                    <span className="text-[11px] text-violet-300 font-semibold">
                                                        {formatFullSelectedDate(selectedDate)}
                                                    </span>
                                                </div>

                                                {/* Start Time Slots List */}
                                                <div className="overflow-y-auto max-h-[180px] pr-1 space-y-1.5 mb-4 scrollbar-thin">
                                                    {loadingSlots ? (
                                                        <div className="h-32 flex flex-col items-center justify-center text-slate-400 gap-2">
                                                            <Loader2 className="w-6 h-6 animate-spin text-violet-400" />
                                                            <span className="text-xs">Finding available slots...</span>
                                                        </div>
                                                    ) : slots.length === 0 ? (
                                                        <div className="h-32 flex flex-col items-center justify-center text-slate-400 text-center px-4">
                                                            <AlertCircle className="w-7 h-7 text-slate-500 mb-1.5" />
                                                            <p className="text-xs font-semibold text-slate-300">No slots available</p>
                                                            <p className="text-[11px] text-slate-500 mt-0.5">Please try another date</p>
                                                        </div>
                                                    ) : (
                                                        slots.map(slot => {
                                                            const isSelected = selectedStartSlot?.start_datetime === slot.start_datetime;
                                                            return (
                                                                <button
                                                                    key={slot.start_datetime}
                                                                    type="button"
                                                                    disabled={!slot.available}
                                                                    onClick={() => setSelectedStartSlot(slot)}
                                                                    className={`w-full py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-between transition-all ${
                                                                        isSelected
                                                                            ? 'bg-violet-600 text-white shadow-md shadow-violet-600/30 font-bold border border-violet-400'
                                                                            : slot.available
                                                                            ? 'bg-violet-600/10 hover:bg-violet-600/20 text-violet-200 border border-violet-500/20'
                                                                            : 'bg-white/[0.02] text-slate-600 cursor-not-allowed border border-white/[0.04] opacity-50'
                                                                    }`}
                                                                >
                                                                    <span>{slot.formatted_time}</span>
                                                                    <span className={`text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full ${
                                                                        isSelected ? 'bg-white/20 text-white' : slot.available ? 'bg-violet-500/20 text-violet-300' : 'bg-slate-800 text-slate-600'
                                                                    }`}>
                                                                        {isSelected ? 'Selected' : slot.available ? 'Pick' : 'Busy'}
                                                                    </span>
                                                                </button>
                                                            );
                                                        })
                                                    )}
                                                </div>

                                                {/* Step 2: Time Bracket / Duration Picker */}
                                                {selectedStartSlot && availableBrackets.length > 0 && (
                                                    <motion.div
                                                        initial={{ opacity: 0, height: 0 }}
                                                        animate={{ opacity: 1, height: 'auto' }}
                                                        className="pt-3 border-t border-white/[0.08]"
                                                    >
                                                        <div className="flex items-center justify-between mb-2">
                                                            <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                                                                <Clock className="w-3.5 h-3.5 text-violet-400" />
                                                                <span>2. Duration Bracket:</span>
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
                                                                        className={`py-2 px-2 rounded-xl text-[11px] font-semibold flex flex-col items-center justify-center transition-all ${
                                                                            isBracketSelected
                                                                                ? 'bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white font-bold shadow-md shadow-violet-600/30 scale-102 border border-violet-400'
                                                                                : 'bg-white/[0.04] hover:bg-white/[0.08] text-slate-300 border border-white/10'
                                                                        }`}
                                                                    >
                                                                        <span>{bracket.label}</span>
                                                                        <span className="text-[10px] opacity-75 font-normal">until {bracket.formatted_time}</span>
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
                                                    className="pt-3 border-t border-white/[0.08]"
                                                >
                                                    <div className="bg-violet-950/40 border border-violet-500/25 rounded-xl p-2.5 text-center mb-3">
                                                        <p className="text-[11px] text-violet-300 font-semibold">
                                                            {selectedStartSlot.formatted_time} – {selectedEndBracket.formatted_time} ({selectedEndBracket.label})
                                                        </p>
                                                    </div>

                                                    <button
                                                        type="button"
                                                        onClick={() => setIsEnteringDetails(true)}
                                                        className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-violet-600 via-fuchsia-600 to-pink-600 hover:from-violet-500 hover:to-pink-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-lg shadow-violet-600/30 transition-all transform hover:-translate-y-0.5 active:translate-y-0"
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
                                    className="space-y-6 flex-1 flex flex-col justify-between"
                                >
                                    <div>
                                        {/* Back to Slot Selection & Summary Banner */}
                                        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-white/[0.08] mb-6 gap-2">
                                            <button
                                                type="button"
                                                onClick={() => setIsEnteringDetails(false)}
                                                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white transition"
                                            >
                                                <ChevronLeft className="w-4 h-4" />
                                                <span>Change Time Bracket</span>
                                            </button>

                                            <div className="text-left sm:text-right">
                                                <span className="text-xs text-violet-300 font-semibold bg-violet-500/10 border border-violet-500/20 px-3 py-1 rounded-full">
                                                    {formatFullSelectedDate(selectedDate)} • {selectedStartSlot?.formatted_time} – {selectedEndBracket?.formatted_time} ({selectedEndBracket?.label})
                                                </span>
                                            </div>
                                        </div>

                                        <h2 className="text-xl font-bold text-white tracking-tight mb-1">
                                            Enter Your Details
                                        </h2>
                                        <p className="text-xs text-slate-400 mb-6 leading-relaxed">
                                            An authentic Google Meet link and calendar invitation will be dispatched directly to your email address.
                                        </p>

                                        {errors.start_datetime && (
                                            <div className="bg-rose-500/10 border border-rose-500/20 rounded-xl p-3 text-xs text-rose-300 flex items-center gap-2 mb-4">
                                                <AlertCircle className="w-4 h-4 shrink-0" />
                                                <span>{errors.start_datetime}</span>
                                            </div>
                                        )}

                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                            {/* Visitor Name */}
                                            <div>
                                                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                                                    Your Full Name <span className="text-rose-400">*</span>
                                                </label>
                                                <div className="relative">
                                                    <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                                                    <input
                                                        type="text"
                                                        required
                                                        placeholder="Juan Dela Cruz"
                                                        value={data.visitor_name}
                                                        onChange={e => setData('visitor_name', e.target.value)}
                                                        className="w-full bg-white/[0.04] border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition"
                                                    />
                                                </div>
                                                {errors.visitor_name && <p className="text-xs text-rose-400 mt-1">{errors.visitor_name}</p>}
                                            </div>

                                            {/* Visitor Email */}
                                            <div>
                                                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                                                    Email Address <span className="text-rose-400">*</span>
                                                </label>
                                                <div className="relative">
                                                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                                                    <input
                                                        type="email"
                                                        required
                                                        placeholder="juan@example.com"
                                                        value={data.visitor_email}
                                                        onChange={e => setData('visitor_email', e.target.value)}
                                                        className="w-full bg-white/[0.04] border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition"
                                                    />
                                                </div>
                                                {errors.visitor_email && <p className="text-xs text-rose-400 mt-1">{errors.visitor_email}</p>}
                                            </div>

                                            {/* Visitor Phone */}
                                            <div>
                                                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                                                    Mobile Number (Optional)
                                                </label>
                                                <div className="relative">
                                                    <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                                                    <input
                                                        type="tel"
                                                        placeholder="+63 912 345 6789"
                                                        value={data.visitor_phone}
                                                        onChange={e => setData('visitor_phone', e.target.value)}
                                                        className="w-full bg-white/[0.04] border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition"
                                                    />
                                                </div>
                                                {errors.visitor_phone && <p className="text-xs text-rose-400 mt-1">{errors.visitor_phone}</p>}
                                            </div>

                                            {/* Visitor Company */}
                                            <div>
                                                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                                                    Company / Studio (Optional)
                                                </label>
                                                <div className="relative">
                                                    <Building className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                                                    <input
                                                        type="text"
                                                        placeholder="Studio Design Inc."
                                                        value={data.visitor_company}
                                                        onChange={e => setData('visitor_company', e.target.value)}
                                                        className="w-full bg-white/[0.04] border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition"
                                                    />
                                                </div>
                                                {errors.visitor_company && <p className="text-xs text-rose-400 mt-1">{errors.visitor_company}</p>}
                                            </div>
                                        </div>

                                        {/* Meeting Purpose */}
                                        <div className="mt-4">
                                            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                                                Meeting Agenda / Purpose <span className="text-rose-400">*</span>
                                            </label>
                                            <div className="relative">
                                                <FileText className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
                                                <input
                                                    type="text"
                                                    required
                                                    placeholder="e.g. Project Consultation, Partnership Pitch"
                                                    value={data.purpose}
                                                    onChange={e => setData('purpose', e.target.value)}
                                                    className="w-full bg-white/[0.04] border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition"
                                                />
                                            </div>
                                            {errors.purpose && <p className="text-xs text-rose-400 mt-1">{errors.purpose}</p>}
                                        </div>

                                        {/* Additional Notes */}
                                        <div className="mt-4">
                                            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                                                Additional Notes or Questions (Optional)
                                            </label>
                                            <textarea
                                                rows={2}
                                                placeholder="Share any files, goals, or preparation questions beforehand..."
                                                value={data.message}
                                                onChange={e => setData('message', e.target.value)}
                                                className="w-full bg-white/[0.04] border border-white/10 rounded-xl p-3 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition resize-none"
                                            />
                                            {errors.message && <p className="text-xs text-rose-400 mt-1">{errors.message}</p>}
                                        </div>
                                    </div>

                                    {/* Action Buttons */}
                                    <div className="pt-4 border-t border-white/[0.08] flex items-center justify-between gap-4">
                                        <button
                                            type="button"
                                            onClick={() => setIsEnteringDetails(false)}
                                            className="px-5 py-2.5 rounded-xl border border-white/10 text-slate-300 hover:text-white hover:bg-white/5 text-xs font-semibold transition"
                                        >
                                            Back
                                        </button>

                                        <button
                                            type="submit"
                                            disabled={processing}
                                            className="px-6 py-3 rounded-xl bg-gradient-to-r from-violet-600 via-fuchsia-600 to-pink-600 hover:from-violet-500 hover:to-pink-500 text-white font-bold text-xs sm:text-sm shadow-lg shadow-violet-600/30 hover:shadow-violet-600/50 transition-all transform hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50 flex items-center gap-2"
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
                <div className="mt-8 text-center text-xs text-slate-500">
                    <p>Powered by <span className="font-semibold text-slate-400">ArhiLikha Meetings</span> • NFC-Connected Digital Ecosystem</p>
                </div>
            </div>
        </div>
    );
}
