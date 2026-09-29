import React, { useState } from 'react';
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
    AlertCircle,
    FileText,
    ShieldCheck,
    X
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
    const [copied, setCopied] = useState(false);
    const [showCancelModal, setShowCancelModal] = useState(false);

    const { data, setData, post, processing } = useForm({
        reason: '',
    });

    const meetLink = booking.google_meet_link || booking.location_details;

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

    return (
        <div className="min-h-screen bg-[#080A18] text-white selection:bg-[#7C3AED] selection:text-white relative overflow-hidden font-sans">
            <Head title={`Meeting ${isCancelled ? 'Cancelled' : 'Confirmed'} with ${host.name} | ArhiLikha`} />

            {/* Ambient Background Glows */}
            <div className="fixed inset-0 pointer-events-none z-0">
                <div className="absolute -top-32 left-1/3 w-[600px] h-[600px] bg-[#7C3AED]/15 rounded-full blur-[140px]" />
                <div className="absolute bottom-10 right-1/4 w-[500px] h-[500px] bg-[#D4AF6A]/10 rounded-full blur-[140px]" />
            </div>

            <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10 sm:py-14 relative z-10">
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

                {/* Main Glass Card */}
                <div className="bg-[#12172F]/90 border border-[#29283A] rounded-3xl backdrop-blur-2xl shadow-2xl p-6 sm:p-10 text-center relative overflow-hidden">
                    
                    {/* Top Status Icon */}
                    <div className={`inline-flex items-center justify-center w-16 h-16 rounded-3xl text-white shadow-xl mb-6 ${
                        isCancelled
                            ? 'bg-rose-500/20 border border-rose-500/30 text-rose-400 shadow-rose-500/20'
                            : 'bg-gradient-to-tr from-emerald-500 to-teal-400 shadow-emerald-500/30'
                    }`}>
                        {isCancelled ? (
                            <XCircle className="w-8 h-8" />
                        ) : (
                            <CheckCircle2 className="w-8 h-8" />
                        )}
                    </div>

                    <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mb-2">
                        {isCancelled ? 'Meeting Cancelled' : 'Appointment Scheduled!'}
                    </h1>

                    <p className="text-xs sm:text-sm text-slate-400 max-w-md mx-auto mb-8 leading-relaxed">
                        {isCancelled
                            ? 'This scheduled appointment has been officially cancelled.'
                            : `A calendar invite and verified Google Meet room link have been dispatched to ${booking.visitor_email}.`}
                    </p>

                    {/* Meeting Summary Card */}
                    <div className="bg-white/[0.03] border border-white/[0.08] rounded-2xl p-6 text-left space-y-4 mb-8 shadow-lg">
                        
                        {/* Host snippet */}
                        <div className="flex items-center gap-3.5 pb-4 border-b border-white/[0.08]">
                            {host.avatar ? (
                                <img
                                    src={host.avatar}
                                    alt={host.name}
                                    className="w-12 h-12 rounded-xl object-cover ring-2 ring-violet-500/30"
                                />
                            ) : (
                                <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-violet-600 to-indigo-600 flex items-center justify-center text-white font-bold text-lg">
                                    {host.name.charAt(0)}
                                </div>
                            )}
                            <div>
                                <h3 className="font-bold text-white text-sm">{host.name}</h3>
                                <p className="text-xs text-violet-300 font-semibold mt-0.5">
                                    {booking.meeting_type?.name || 'General Meeting'} • {booking.duration_minutes} mins
                                </p>
                            </div>
                        </div>

                        {/* Date & Time */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                            <div className="flex items-center gap-2.5 text-slate-300 bg-white/[0.03] p-3 rounded-xl border border-white/[0.06]">
                                <Calendar className="w-4 h-4 text-violet-400 shrink-0" />
                                <div>
                                    <p className="text-[10px] text-slate-400 uppercase font-semibold">Date</p>
                                    <p className="font-bold text-white">{booking.formatted_date}</p>
                                </div>
                            </div>

                            <div className="flex items-center gap-2.5 text-slate-300 bg-white/[0.03] p-3 rounded-xl border border-white/[0.06]">
                                <Clock className="w-4 h-4 text-fuchsia-400 shrink-0" />
                                <div>
                                    <p className="text-[10px] text-slate-400 uppercase font-semibold">Time</p>
                                    <p className="font-bold text-white">{booking.formatted_time}</p>
                                </div>
                            </div>
                        </div>

                        {/* Purpose */}
                        {booking.purpose && (
                            <div className="bg-white/[0.02] p-3 rounded-xl border border-white/[0.05] text-xs">
                                <p className="text-[10px] text-slate-400 uppercase font-semibold mb-1">Meeting Agenda / Purpose</p>
                                <p className="text-slate-200 font-medium leading-relaxed">{booking.purpose}</p>
                            </div>
                        )}
                    </div>

                    {/* Google Meet Box (Only if not cancelled) */}
                    {!isCancelled && meetLink && (
                        <div className="bg-gradient-to-r from-violet-900/30 via-slate-900/60 to-fuchsia-900/30 border border-violet-500/30 rounded-2xl p-5 mb-8 text-left shadow-xl">
                            <div className="flex items-center justify-between mb-3">
                                <div className="flex items-center gap-2">
                                    <div className="w-7 h-7 rounded-lg bg-violet-500/20 flex items-center justify-center text-violet-400 border border-violet-500/30">
                                        <Video className="w-4 h-4" />
                                    </div>
                                    <span className="font-bold text-sm text-white">Google Meet Video Room</span>
                                </div>
                                <span className="text-[11px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                                    Ready to Join
                                </span>
                            </div>

                            <p className="text-xs text-slate-300 font-mono bg-black/40 p-2.5 rounded-xl border border-white/10 break-all select-all mb-4">
                                {meetLink}
                            </p>

                            <div className="flex flex-col sm:flex-row items-center gap-2.5">
                                <a
                                    href={meetLink}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="w-full sm:w-auto flex-1 py-2.5 px-4 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-pink-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-violet-600/30 transition-all transform hover:-translate-y-0.5 active:translate-y-0"
                                >
                                    <Video className="w-4 h-4" />
                                    <span>Join Google Meet Room</span>
                                    <ExternalLink className="w-3.5 h-3.5 opacity-70" />
                                </a>

                                <button
                                    type="button"
                                    onClick={copyMeetLink}
                                    className="w-full sm:w-auto py-2.5 px-4 rounded-xl bg-white/[0.05] hover:bg-white/10 text-white font-semibold text-xs flex items-center justify-center gap-2 border border-white/10 transition"
                                >
                                    {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                                    <span>{copied ? 'Copied Link' : 'Copy Link'}</span>
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Add to Calendar Section (Only if not cancelled) */}
                    {!isCancelled && (
                        <div className="space-y-3 mb-8">
                            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                                Add to Calendar
                            </p>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                {booking.google_calendar_url && (
                                    <a
                                        href={booking.google_calendar_url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="py-3 px-4 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-xs font-semibold text-white flex items-center justify-center gap-2 transition hover:border-violet-500/40"
                                    >
                                        <Calendar className="w-4 h-4 text-violet-400" />
                                        <span>Add to Google Calendar</span>
                                        <ExternalLink className="w-3.5 h-3.5 opacity-60" />
                                    </a>
                                )}

                                <a
                                    href={`/meet/booking/${booking.token}/ical`}
                                    className="py-3 px-4 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-xs font-semibold text-white flex items-center justify-center gap-2 transition hover:border-violet-500/40"
                                >
                                    <Download className="w-4 h-4 text-fuchsia-400" />
                                    <span>Download iCal (.ics)</span>
                                </a>
                            </div>
                        </div>
                    )}

                    {/* Footer Options: Reschedule / Cancel */}
                    <div className="pt-6 border-t border-white/[0.08] flex items-center justify-between">
                        <Link
                            href={`/meet/${host.username}`}
                            className="text-xs text-violet-400 hover:text-violet-300 font-semibold transition"
                        >
                            Schedule Another Session
                        </Link>

                        {!isCancelled && (
                            <button
                                type="button"
                                onClick={() => setShowCancelModal(true)}
                                className="text-xs text-rose-400 hover:text-rose-300 font-semibold transition"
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
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
                        <motion.div
                            initial={{ scale: 0.95, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.95, opacity: 0 }}
                            className="bg-[#11152B] border border-rose-500/30 rounded-2xl max-w-md w-full p-6 text-left shadow-2xl relative"
                        >
                            <h3 className="text-lg font-bold text-white mb-1">Cancel Scheduled Appointment?</h3>
                            <p className="text-xs text-slate-400 mb-4 leading-relaxed">
                                Are you sure you want to cancel your scheduled meeting with {host.name}? This will free up the time slot on their calendar.
                            </p>

                            <form onSubmit={handleCancel} className="space-y-4">
                                <div>
                                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                                        Reason for Cancellation (Optional)
                                    </label>
                                    <textarea
                                        rows={3}
                                        placeholder="Let the host know why you are cancelling..."
                                        value={data.reason}
                                        onChange={e => setData('reason', e.target.value)}
                                        className="w-full bg-white/[0.04] border border-white/10 rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-rose-500 transition resize-none"
                                    />
                                </div>

                                <div className="flex items-center justify-end gap-3 pt-2 border-t border-white/10">
                                    <button
                                        type="button"
                                        onClick={() => setShowCancelModal(false)}
                                        className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-300 hover:text-white hover:bg-white/5 transition"
                                    >
                                        Keep Appointment
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="px-4 py-2 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-500 text-white shadow-lg shadow-rose-600/30 transition disabled:opacity-50"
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
