import React, { useState, useEffect } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    CheckCircle2,
    Calendar,
    Clock,
    Video,
    Copy,
    Check,
    ExternalLink,
    Download,
    XCircle,
    ArrowLeft,
    Sparkles,
    Sun,
    Moon
} from 'lucide-react';

interface BookingDetails {
    token: string;
    visitor_name: string;
    visitor_email: string;
    purpose: string;
    start_datetime: string;
    end_datetime: string;
    formatted_date: string;
    formatted_time: string;
    duration_minutes: number;
    status: string;
    google_meet_link: string | null;
    location_details: string | null;
    google_calendar_url: string;
    meeting_type: {
        name: string;
        color: string;
    } | null;
}

interface Host {
    name: string;
    username: string;
    avatar: string | null;
    headline: string | null;
}

interface Props {
    booking: BookingDetails;
    host: Host;
}

export default function Confirmation({ booking, host }: Props) {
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

    const [copied, setCopied] = useState(false);
    const [showCancelModal, setShowCancelModal] = useState(false);

    const { data, setData, post, processing, errors, clearErrors } = useForm({
        reason: '',
    });

    const meetLink = booking.google_meet_link || booking.location_details;
    const isUrlLink = Boolean(meetLink && /^https?:\/\//i.test(meetLink));

    const copyMeetLink = () => {
        if (!meetLink) return;
        navigator.clipboard.writeText(meetLink);
        setCopied(true);
        setTimeout(() => setCopied(false), 2200);
    };

    const handleCancel = (e: React.FormEvent) => {
        e.preventDefault();
        post(`/meet/booking/${booking.token}/cancel`, {
            onSuccess: () => setShowCancelModal(false),
        });
    };

    const isCancelled = booking.status === 'cancelled';
    const isCompleted = booking.status === 'completed';

    return (
        <div
            className={`min-h-screen relative overflow-x-hidden font-sans transition-colors duration-300 ${
                isDark
                    ? 'bg-[#0C0D12] text-[#F8F7F2] selection:bg-[#D4AF5A] selection:text-[#0D0D0F]'
                    : 'bg-[#F4F1EA] text-[#17171A] selection:bg-[#D4AF5A]/30 selection:text-[#17171A]'
            }`}
        >
            <Head title={`Meeting ${isCancelled ? 'Cancelled' : 'Confirmed'} with ${host.name} | ArhiLikha`} />

            {/* Ambient Champagne Gold Glows */}
            <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
                <div
                    className={`absolute -top-32 left-1/3 w-[520px] h-[520px] rounded-full blur-[140px] ${
                        isDark ? 'bg-[#D4AF5A]/12' : 'bg-[#D4AF5A]/18'
                    }`}
                />
                <div
                    className={`absolute bottom-10 right-1/4 w-[460px] h-[460px] rounded-full blur-[140px] ${
                        isDark ? 'bg-[#C9A66B]/8' : 'bg-[#F4D58D]/20'
                    }`}
                />
            </div>

            <div className="max-w-2xl mx-auto px-3.5 sm:px-6 py-6 sm:py-12 relative z-10">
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
                        <span className="hidden sm:inline truncate max-w-xs">Return to {host.name}&apos;s Profile</span>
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

                {/* Main Card */}
                <div
                    className={`border rounded-3xl backdrop-blur-2xl p-5 sm:p-10 text-center relative overflow-hidden ${
                        isDark
                            ? 'bg-[#151518]/95 border-[#2A2A2F] shadow-[0_25px_70px_rgba(0,0,0,0.65)]'
                            : 'bg-white border-[#E5E1D8] shadow-[0_20px_55px_rgba(23,23,26,0.08)]'
                    }`}
                >
                    {/* Top Status Icon */}
                    <div
                        className={`inline-flex items-center justify-center w-16 h-16 rounded-3xl shadow-xl mb-5 ${
                            isCancelled
                                ? 'bg-rose-500/15 border border-rose-500/30 text-rose-500'
                                : 'bg-gradient-to-tr from-[#C9A66B] via-[#D4AF5A] to-[#F4D58D] text-[#0D0D0F] shadow-[#D4AF5A]/25'
                        }`}
                    >
                        {isCancelled ? <XCircle className="w-8 h-8" /> : <CheckCircle2 className="w-8 h-8" />}
                    </div>

                    <h1 className={`text-2xl sm:text-3xl font-black tracking-tight mb-2 ${isDark ? 'text-[#F8F7F2]' : 'text-[#17171A]'}`}>
                        {isCancelled ? 'Meeting Cancelled' : isCompleted ? 'Meeting Completed' : 'Appointment Scheduled!'}
                    </h1>

                    <p className={`text-xs sm:text-sm max-w-md mx-auto mb-7 leading-relaxed ${isDark ? 'text-[#B8B4A8]' : 'text-[#5F5D57]'}`}>
                        {isCancelled
                            ? 'This scheduled appointment has been officially cancelled.'
                            : `A calendar invite and verified meeting details have been dispatched to ${booking.visitor_email}.`}
                    </p>

                    {/* Meeting Summary Card */}
                    <div
                        className={`border rounded-2xl p-4 sm:p-6 text-left space-y-4 mb-6 sm:mb-8 ${
                            isDark ? 'bg-[#18181B] border-[#2A2A2F]' : 'bg-[#F8F6F1] border-[#E5E1D8]'
                        }`}
                    >
                        {/* Host snippet */}
                        <div className={`flex items-center gap-3.5 pb-4 border-b ${isDark ? 'border-[#2A2A2F]' : 'border-[#E5E1D8]'}`}>
                            {host.avatar ? (
                                <img
                                    src={host.avatar}
                                    alt={host.name}
                                    className="w-12 h-12 rounded-xl object-cover ring-2 ring-[#D4AF5A]/40 shrink-0"
                                />
                            ) : (
                                <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-[#C9A66B] to-[#F4D58D] flex items-center justify-center text-[#0D0D0F] font-black text-lg shrink-0">
                                    {host.name.charAt(0)}
                                </div>
                            )}
                            <div className="min-w-0">
                                <h3 className={`font-bold text-sm truncate ${isDark ? 'text-[#F8F7F2]' : 'text-[#17171A]'}`}>{host.name}</h3>
                                <p className={`text-xs font-semibold mt-0.5 ${isDark ? 'text-[#D4AF5A]' : 'text-[#8A6D24]'}`}>
                                    {booking.meeting_type?.name || 'General Meeting'} • {booking.duration_minutes} mins
                                </p>
                            </div>
                        </div>

                        {/* Date & Time */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                            <div
                                className={`flex items-center gap-2.5 p-3 rounded-xl border ${
                                    isDark ? 'bg-[#121215] border-[#2A2A2F]' : 'bg-white border-[#E5E1D8]'
                                }`}
                            >
                                <Calendar className="w-4 h-4 text-[#D4AF5A] shrink-0" />
                                <div className="min-w-0">
                                    <p className={`text-[10px] uppercase font-bold ${isDark ? 'text-[#8A867C]' : 'text-[#6F6B63]'}`}>Date</p>
                                    <p className={`font-bold ${isDark ? 'text-[#F8F7F2]' : 'text-[#17171A]'}`}>{booking.formatted_date}</p>
                                </div>
                            </div>

                            <div
                                className={`flex items-center gap-2.5 p-3 rounded-xl border ${
                                    isDark ? 'bg-[#121215] border-[#2A2A2F]' : 'bg-white border-[#E5E1D8]'
                                }`}
                            >
                                <Clock className="w-4 h-4 text-[#D4AF5A] shrink-0" />
                                <div className="min-w-0">
                                    <p className={`text-[10px] uppercase font-bold ${isDark ? 'text-[#8A867C]' : 'text-[#6F6B63]'}`}>Time</p>
                                    <p className={`font-bold ${isDark ? 'text-[#F8F7F2]' : 'text-[#17171A]'}`}>{booking.formatted_time}</p>
                                </div>
                            </div>
                        </div>

                        {/* Purpose */}
                        {booking.purpose && (
                            <div
                                className={`p-3 rounded-xl border text-xs ${
                                    isDark ? 'bg-[#121215] border-[#2A2A2F]' : 'bg-white border-[#E5E1D8]'
                                }`}
                            >
                                <p className={`text-[10px] uppercase font-bold mb-1 ${isDark ? 'text-[#8A867C]' : 'text-[#6F6B63]'}`}>
                                    Meeting Agenda / Purpose
                                </p>
                                <p className={`font-medium leading-relaxed break-words ${isDark ? 'text-[#E8E5DE]' : 'text-[#17171A]'}`}>
                                    {booking.purpose}
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Meeting Room / Location Box */}
                    {!isCancelled && meetLink && (
                        <div
                            className={`border rounded-2xl p-4 sm:p-5 mb-6 sm:mb-8 text-left ${
                                isDark
                                    ? 'bg-gradient-to-r from-[#D4AF5A]/12 to-[#18181B] border-[#D4AF5A]/30'
                                    : 'bg-gradient-to-r from-[#D4AF5A]/12 to-[#F8F6F1] border-[#D4AF5A]/35'
                            }`}
                        >
                            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                                <div className="flex items-center gap-2">
                                    <div className="w-7 h-7 rounded-lg bg-[#D4AF5A]/15 flex items-center justify-center text-[#D4AF5A] border border-[#D4AF5A]/30">
                                        <Video className="w-4 h-4" />
                                    </div>
                                    <span className={`font-bold text-sm ${isDark ? 'text-[#F8F7F2]' : 'text-[#17171A]'}`}>
                                        {booking.google_meet_link ? 'Google Meet Video Room' : 'Meeting Location'}
                                    </span>
                                </div>
                                <span className="text-[11px] font-bold text-emerald-500 dark:text-emerald-400 bg-emerald-500/10 border border-emerald-500/25 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                                    Ready
                                </span>
                            </div>

                            <p
                                className={`text-xs font-mono p-2.5 rounded-xl border break-all select-all mb-4 ${
                                    isDark
                                        ? 'bg-black/40 border-[#2A2A2F] text-[#E8E5DE]'
                                        : 'bg-white border-[#DDD9D0] text-[#17171A]'
                                }`}
                            >
                                {meetLink}
                            </p>

                            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                                {isUrlLink && (
                                    <a
                                        href={meetLink}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="w-full sm:w-auto flex-1 py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#D4AF5A] to-[#F4D58D] hover:brightness-105 text-[#0D0D0F] font-black text-xs flex items-center justify-center gap-2 shadow-lg shadow-[#D4AF5A]/25 transition-all"
                                    >
                                        <Video className="w-4 h-4" />
                                        <span>Join Meeting Room</span>
                                        <ExternalLink className="w-3.5 h-3.5 opacity-80" />
                                    </a>
                                )}

                                <button
                                    type="button"
                                    onClick={copyMeetLink}
                                    className={`w-full sm:w-auto py-2.5 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-2 border transition cursor-pointer ${
                                        isDark
                                            ? 'bg-[#18181B] hover:bg-[#222226] text-[#F8F7F2] border-[#2A2A2F]'
                                            : 'bg-white hover:bg-[#F4F1EA] text-[#17171A] border-[#DDD9D0]'
                                    }`}
                                >
                                    {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4 text-[#D4AF5A]" />}
                                    <span>{copied ? 'Copied' : 'Copy Details'}</span>
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Add to Calendar Section */}
                    {!isCancelled && (
                        <div className="space-y-3 mb-6 sm:mb-8">
                            <p className={`text-[11px] font-bold uppercase tracking-wider ${isDark ? 'text-[#8A867C]' : 'text-[#6F6B63]'}`}>
                                Add to Calendar
                            </p>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                {booking.google_calendar_url && (
                                    <a
                                        href={booking.google_calendar_url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className={`py-3 px-4 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition ${
                                            isDark
                                                ? 'bg-[#18181B] hover:bg-[#222226] border-[#2A2A2F] hover:border-[#D4AF5A]/45 text-[#F8F7F2]'
                                                : 'bg-[#F8F6F1] hover:bg-[#EFECE4] border-[#DDD9D0] hover:border-[#D4AF5A] text-[#17171A]'
                                        }`}
                                    >
                                        <Calendar className="w-4 h-4 text-[#D4AF5A]" />
                                        <span>Add to Google Calendar</span>
                                        <ExternalLink className="w-3.5 h-3.5 opacity-60" />
                                    </a>
                                )}

                                <a
                                    href={`/meet/booking/${booking.token}/ical`}
                                    className={`py-3 px-4 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition ${
                                        isDark
                                            ? 'bg-[#18181B] hover:bg-[#222226] border-[#2A2A2F] hover:border-[#D4AF5A]/45 text-[#F8F7F2]'
                                            : 'bg-[#F8F6F1] hover:bg-[#EFECE4] border-[#DDD9D0] hover:border-[#D4AF5A] text-[#17171A]'
                                    }`}
                                >
                                    <Download className="w-4 h-4 text-[#D4AF5A]" />
                                    <span>Download iCal (.ics)</span>
                                </a>
                            </div>
                        </div>
                    )}

                    {/* Footer Options */}
                    <div
                        className={`pt-5 border-t flex flex-col sm:flex-row items-center justify-between gap-3 ${
                            isDark ? 'border-[#2A2A2F]' : 'border-[#E5E1D8]'
                        }`}
                    >
                        <Link
                            href={`/meet/${host.username}`}
                            className={`text-xs font-bold transition ${
                                isDark ? 'text-[#D4AF5A] hover:text-[#F4D58D]' : 'text-[#8A6D24] hover:text-[#6B541B]'
                            }`}
                        >
                            Schedule Another Session
                        </Link>

                        {!isCancelled && !isCompleted && (
                            <button
                                type="button"
                                onClick={() => {
                                    clearErrors();
                                    setShowCancelModal(true);
                                }}
                                className="text-xs text-rose-500 hover:text-rose-400 font-bold transition cursor-pointer"
                            >
                                Cancel Appointment
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {/* Cancel Meeting Modal */}
            <AnimatePresence>
                {showCancelModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
                        <motion.div
                            initial={{ scale: 0.95, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.95, opacity: 0 }}
                            className={`border border-rose-500/35 rounded-2xl max-w-md w-full p-6 text-left shadow-2xl relative ${
                                isDark ? 'bg-[#151518] text-[#F8F7F2]' : 'bg-white text-[#17171A]'
                            }`}
                        >
                            <h3 className="text-lg font-bold mb-1">Cancel Scheduled Appointment?</h3>
                            <p className={`text-xs mb-4 leading-relaxed ${isDark ? 'text-[#B8B4A8]' : 'text-[#5F5D57]'}`}>
                                Are you sure you want to cancel your scheduled meeting with {host.name}? This will free up the time slot on their calendar.
                            </p>

                            <form onSubmit={handleCancel} className="space-y-4">
                                <div>
                                    <label className={`block text-xs font-bold mb-1 ${isDark ? 'text-[#B8B4A8]' : 'text-[#4F4C46]'}`}>
                                        Reason for Cancellation (Optional)
                                    </label>
                                    <textarea
                                        rows={3}
                                        maxLength={500}
                                        placeholder="Let the host know why you are cancelling..."
                                        value={data.reason}
                                        onChange={e => setData('reason', e.target.value)}
                                        className={`w-full rounded-xl p-3 text-xs border focus:outline-none focus:border-rose-500 transition resize-none ${
                                            isDark
                                                ? 'bg-[#0F0F12] border-[#2A2A2F] text-[#F8F7F2] placeholder-[#6F6B63]'
                                                : 'bg-[#F8F6F1] border-[#DDD9D0] text-[#17171A] placeholder-[#9B978E]'
                                        }`}
                                    />
                                    {errors.reason && (
                                        <p className="mt-1 text-xs text-rose-500 dark:text-rose-400">{errors.reason}</p>
                                    )}
                                </div>

                                <div
                                    className={`flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5 pt-3 border-t ${
                                        isDark ? 'border-[#2A2A2F]' : 'border-[#E5E1D8]'
                                    }`}
                                >
                                    <button
                                        type="button"
                                        onClick={() => setShowCancelModal(false)}
                                        className={`px-4 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                                            isDark
                                                ? 'bg-[#18181B] hover:bg-[#222226] text-[#B8B4A8] border-[#2A2A2F]'
                                                : 'bg-[#F8F6F1] hover:bg-[#EFECE4] text-[#4F4C46] border-[#DDD9D0]'
                                        }`}
                                    >
                                        Keep Appointment
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="px-4 py-2 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-500 text-white shadow-lg shadow-rose-600/25 transition disabled:opacity-50 cursor-pointer"
                                    >
                                        {processing ? 'Cancelling...' : 'Confirm Cancellation'}
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}
