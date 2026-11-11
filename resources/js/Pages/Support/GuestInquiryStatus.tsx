import { useState, useEffect, useRef } from 'react';
import { Head, Link } from '@inertiajs/react';
import { 
    LifeBuoy, 
    CheckCircle2, 
    Clock, 
    ShieldCheck, 
    ArrowLeft, 
    Send, 
    Star, 
    MessageSquare, 
    Sparkles, 
    Lock,
    ThumbsUp,
    RefreshCw,
    X
} from 'lucide-react';
import axios from 'axios';

interface MessageItem {
    id: number;
    sender_type: 'guest' | 'staff';
    message: string;
    created_at: string;
    staff?: {
        id: number;
        name: string;
        username: string;
    } | null;
}

interface InquiryData {
    id: number;
    ticket_number: string;
    name: string;
    email: string;
    phone?: string;
    topic: string;
    message: string;
    status: 'pending' | 'open' | 'in_progress' | 'resolved' | 'closed';
    rating?: number | null;
    rating_feedback?: string | null;
    rated_at?: string | null;
    closed_at?: string | null;
    staff_reply?: string;
    replied_at?: string;
    replied_by?: {
        id: number;
        name: string;
        username: string;
    } | null;
    closed_by?: {
        id: number;
        name: string;
        username: string;
    } | null;
    messages?: MessageItem[];
    created_at: string;
    token: string;
}

const RATING_LABELS: Record<number, { label: string; emoji: string }> = {
    1: { label: 'Terrible', emoji: '😡' },
    2: { label: 'Poor', emoji: '🙁' },
    3: { label: 'Okay', emoji: '😐' },
    4: { label: 'Good', emoji: '🙂' },
    5: { label: 'Excellent!', emoji: '🤩' },
};

export default function GuestInquiryStatus({ inquiry: initialInquiry }: { inquiry: InquiryData }) {
    const [inquiry, setInquiry] = useState<InquiryData>(initialInquiry);
    const [messages, setMessages] = useState<MessageItem[]>(initialInquiry.messages || []);
    const [newMessage, setNewMessage] = useState('');
    const [isSending, setIsSending] = useState(false);
    const [isPolling, setIsPolling] = useState(false);

    // Rating State
    const [selectedRating, setSelectedRating] = useState<number>(inquiry.rating || 5);
    const [hoverRating, setHoverRating] = useState<number>(0);
    const [feedbackText, setFeedbackText] = useState(inquiry.rating_feedback || '');
    const [submittingRating, setSubmittingRating] = useState(false);
    const [ratingSuccess, setRatingSuccess] = useState(Boolean(inquiry.rating));
    const [showRatingModal, setShowRatingModal] = useState<boolean>(Boolean(initialInquiry.status === 'closed' && !initialInquiry.rating));

    const messagesContainerRef = useRef<HTMLDivElement>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const isClosed = inquiry.status === 'closed';
    const isPending = inquiry.status === 'pending';
    const isInProgress = inquiry.status === 'in_progress';
    const isResolved = inquiry.status === 'resolved';

    // Auto-scroll to bottom
    const scrollToBottom = (smooth = true) => {
        const doScroll = () => {
            if (messagesContainerRef.current) {
                messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight;
            }
            if (messagesEndRef.current) {
                messagesEndRef.current.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'end' });
            }
        };

        doScroll();
        requestAnimationFrame(doScroll);
        setTimeout(doScroll, 40);
        setTimeout(doScroll, 120);
    };

    useEffect(() => {
        scrollToBottom(false);
    }, [messages.length]);

    // ── Live Polling Loop (every 2 seconds with cache-busting) ────────────────
    useEffect(() => {
        let isMounted = true;

        const pollMessages = async () => {
            try {
                setIsPolling(true);
                const res = await axios.get(`/api/inquiry/${inquiry.token}/messages?_t=${Date.now()}`);
                if (!isMounted) return;

                if (res.data?.success) {
                    setInquiry(prev => {
                        if (res.data.status === 'closed' && prev.status !== 'closed' && !prev.rating && !ratingSuccess) {
                            setShowRatingModal(true);
                        }
                        return {
                            ...prev,
                            status: res.data.status,
                            rating: res.data.rating ?? prev.rating,
                            ...res.data.inquiry,
                        };
                    });
                    if (res.data.messages && Array.isArray(res.data.messages)) {
                        setMessages(prev => {
                            if (JSON.stringify(prev) !== JSON.stringify(res.data.messages)) {
                                setTimeout(() => scrollToBottom(true), 80);
                                return res.data.messages;
                            }
                            return prev;
                        });
                    }
                }
            } catch (err) {
                console.warn('Poll error:', err);
            } finally {
                if (isMounted) setIsPolling(false);
            }
        };

        const interval = setInterval(pollMessages, 2000);
        return () => {
            isMounted = false;
            clearInterval(interval);
        };
    }, [inquiry.token]);

    // ── Send Guest Message ───────────────────────────────────────────────────
    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        const text = newMessage.trim();
        if (!text || isSending || isClosed) return;

        setIsSending(true);
        try {
            const res = await axios.post(`/api/inquiry/${inquiry.token}/messages`, {
                message: text,
            });

            if (res.data?.success) {
                setNewMessage('');
                if (res.data.messages) {
                    setMessages(res.data.messages);
                }
                setTimeout(() => scrollToBottom(true), 100);
            }
        } catch (err: any) {
            alert(err.response?.data?.message || 'Failed to send message. Please try again.');
        } finally {
            setIsSending(false);
        }
    };

    // ── Submit CSAT Rating ───────────────────────────────────────────────────
    const handleSubmitRating = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedRating || submittingRating) return;

        setSubmittingRating(true);
        try {
            const res = await axios.post(`/api/inquiry/${inquiry.token}/rate`, {
                rating: selectedRating,
                rating_feedback: feedbackText,
            });

            if (res.data?.success) {
                setRatingSuccess(true);
                setInquiry(prev => ({
                    ...prev,
                    rating: selectedRating,
                    rating_feedback: feedbackText,
                }));
            }
        } catch (err: any) {
            alert(err.response?.data?.message || 'Failed to submit rating. Please try again.');
        } finally {
            setSubmittingRating(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#000000] text-white flex flex-col justify-between" style={{ fontFamily: "'Outfit', sans-serif" }}>
            <Head title={`Ticket ${inquiry.ticket_number} — Live Customer Support`} />

            {/* Navigation Header */}
            <header className="border-b border-[rgba(212,175,90,0.16)] bg-[#050508] py-4 px-6 sticky top-0 z-20">
                <div className="max-w-4xl mx-auto flex items-center justify-between">
                    <Link href="/" className="flex items-center gap-2.5 text-decoration-none">
                        <div className="w-9 h-9 rounded-xl bg-[#090A0F] border border-[rgba(212,175,90,0.35)] flex items-center justify-center font-black text-sm text-[#D4AF5A]">A</div>
                        <span className="font-extrabold text-lg text-white tracking-tight">ArhiLikha</span>
                    </Link>

                    <div className="flex items-center gap-3">
                        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[rgba(212,175,90,0.12)] border border-[rgba(212,175,90,0.25)] text-[#D4AF5A] text-xs font-bold font-mono">
                            {inquiry.ticket_number}
                        </div>
                        <div className="flex items-center gap-1.5 text-[11px] text-[#8E8B82]">
                            <span className={`w-2 h-2 rounded-full ${isClosed ? 'bg-zinc-500' : 'bg-emerald-400 animate-pulse'}`} />
                            <span className="hidden sm:inline">{isClosed ? 'Closed Session' : 'Live Sync Active'}</span>
                        </div>
                    </div>
                </div>
            </header>

            {/* Main Content / Chat Container */}
            <main className="max-w-3xl mx-auto w-full px-4 sm:px-6 py-6 flex-1 flex flex-col">
                <Link
                    href="/"
                    className="inline-flex items-center gap-2 text-xs font-semibold text-[#8E8B82] hover:text-[#D4AF5A] transition mb-4 self-start"
                >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Return to Homepage</span>
                </Link>

                {/* Ticket Meta Ribbon */}
                <div className="bg-[#050508] border border-[rgba(212,175,90,0.2)] rounded-3xl p-5 sm:p-6 shadow-xl mb-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[rgba(212,175,90,0.12)]">
                        <div>
                            <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-xs font-bold uppercase tracking-wider text-[#D4AF5A]">{inquiry.topic}</span>
                                <span className="text-[#8E8B82] text-xs">•</span>
                                <span className="text-xs text-[#8E8B82] font-mono">{inquiry.ticket_number}</span>
                            </div>
                            <h1 className="text-xl sm:text-2xl font-black text-white mt-1 m-0">
                                Live Customer Support
                            </h1>
                        </div>

                        <div>
                            {isClosed ? (
                                <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-zinc-800 border border-zinc-700 text-zinc-300 text-xs font-bold">
                                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                                    <span>Resolved &amp; Closed</span>
                                </span>
                            ) : isInProgress ? (
                                <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-sky-500/15 border border-sky-500/30 text-sky-400 text-xs font-bold">
                                    <MessageSquare className="w-4 h-4" />
                                    <span>Specialist In Chat</span>
                                </span>
                            ) : isPending ? (
                                <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-amber-500/15 border border-amber-500/35 text-amber-300 text-xs font-bold">
                                    <Clock className="w-4 h-4 animate-spin" />
                                    <span>Pending Staff Review</span>
                                </span>
                            ) : (
                                <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[rgba(212,175,90,0.15)] border border-[rgba(212,175,90,0.35)] text-[#F4D58D] text-xs font-bold">
                                    <Clock className="w-4 h-4" />
                                    <span>Specialist Connected</span>
                                </span>
                            )}
                        </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-4 text-xs">
                        <div>
                            <span className="text-[#8E8B82] block text-[10px] font-semibold uppercase">Customer</span>
                            <span className="font-bold text-white mt-0.5 block">{inquiry.name}</span>
                        </div>
                        <div>
                            <span className="text-[#8E8B82] block text-[10px] font-semibold uppercase">Assigned Agent</span>
                            <span className="font-bold text-emerald-400 mt-0.5 block">
                                {(inquiry.closed_by || inquiry.replied_by)?.name || 'ArhiLikha Support Team'}
                            </span>
                        </div>
                        <div className="col-span-2 sm:col-span-1">
                            <span className="text-[#8E8B82] block text-[10px] font-semibold uppercase">Status</span>
                            <span className={`font-semibold text-xs mt-0.5 inline-block capitalize ${
                                isClosed ? 'text-zinc-300' :
                                isInProgress ? 'text-sky-400' :
                                isPending ? 'text-amber-400' :
                                'text-[#E5E3DC]'
                            }`}>
                                {inquiry.status.replace('_', ' ')}
                            </span>
                        </div>
                    </div>
                </div>

                {/* ── LIVE CHAT MESSAGE STREAM ────────────────────────────── */}
                <div className="bg-[#050508] border border-[rgba(212,175,90,0.2)] rounded-3xl p-5 sm:p-6 shadow-2xl flex-1 flex flex-col justify-between min-h-[420px] mb-6">
                    <div ref={messagesContainerRef} className="space-y-4 overflow-y-auto max-h-[520px] pr-2">
                        {messages.length === 0 ? (
                            <div className="p-4 rounded-2xl bg-[#090A0F] border border-[rgba(212,175,90,0.16)] text-xs text-[#E5E3DC]">
                                <div className="font-bold text-white mb-1">Original Inquiry:</div>
                                <p className="m-0 leading-relaxed">{inquiry.message}</p>
                            </div>
                        ) : (
                            messages.map((msg) => {
                                const isGuest = msg.sender_type === 'guest';

                                return (
                                    <div
                                        key={msg.id}
                                        className={`flex flex-col ${isGuest ? 'items-end' : 'items-start'}`}
                                    >
                                        <div className="flex items-center gap-1.5 mb-1 px-1">
                                            <span className="text-[11px] font-bold text-[#8E8B82]">
                                                {isGuest ? 'You' : (msg.staff?.name || 'Support Specialist')}
                                            </span>
                                            {!isGuest && (
                                                <span className="text-[9px] font-extrabold uppercase px-1.5 py-0.2 rounded bg-[#D4AF5A] text-black">
                                                    Staff
                                                </span>
                                            )}
                                            <span className="text-[10px] text-zinc-500">
                                                {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </span>
                                        </div>

                                        <div
                                            className={`max-w-[85%] sm:max-w-[75%] rounded-2xl p-4 text-xs sm:text-sm leading-relaxed whitespace-pre-wrap shadow-md ${
                                                isGuest
                                                    ? 'bg-[#D4AF5A] text-[#0D0D0F] font-semibold rounded-br-none'
                                                    : 'bg-[#0E0F17] border border-[rgba(212,175,90,0.3)] text-white rounded-bl-none'
                                            }`}
                                        >
                                            {msg.message}
                                        </div>
                                    </div>
                                );
                            })
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Chat Input or Closed Message Notice */}
                    <div className="pt-4 border-t border-[rgba(212,175,90,0.14)] mt-4">
                        {isClosed ? (
                            <div className="p-3.5 rounded-2xl bg-zinc-900 border border-zinc-800 text-center text-xs text-[#8E8B82] flex flex-wrap items-center justify-center gap-2">
                                <Lock className="w-4 h-4 text-[#D4AF5A]" />
                                <span>This support conversation has been resolved and closed.</span>
                                <button
                                    type="button"
                                    onClick={() => setShowRatingModal(true)}
                                    className="ml-2 px-3 py-1.5 rounded-xl bg-[rgba(212,175,90,0.18)] hover:bg-[rgba(212,175,90,0.3)] text-[#F4D58D] hover:text-white border border-[rgba(212,175,90,0.35)] font-bold text-xs transition cursor-pointer inline-flex items-center gap-1.5 shadow-sm"
                                >
                                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                                    <span>{ratingSuccess || inquiry.rating ? 'View Your Rating' : 'Rate Your Experience'}</span>
                                </button>
                            </div>
                        ) : (
                            <form onSubmit={handleSendMessage} className="flex items-center gap-2">
                                <input
                                    type="text"
                                    value={newMessage}
                                    onChange={e => setNewMessage(e.target.value)}
                                    placeholder="Type your message to support specialist..."
                                    disabled={isSending}
                                    className="flex-1 bg-[#090A0F] border border-[rgba(212,175,90,0.25)] focus:border-[#D4AF5A] rounded-2xl px-4 py-3 text-xs sm:text-sm text-white placeholder-zinc-500 focus:outline-none focus:ring-1 focus:ring-[#D4AF5A] transition"
                                />
                                <button
                                    type="submit"
                                    disabled={isSending || !newMessage.trim()}
                                    className="px-5 py-3 rounded-2xl bg-[#D4AF5A] hover:bg-[#F4D58D] text-black font-bold text-xs sm:text-sm flex items-center gap-1.5 transition disabled:opacity-50 cursor-pointer shadow-md"
                                >
                                    <Send className="w-4 h-4" />
                                    <span className="hidden sm:inline">Send</span>
                                </button>
                            </form>
                        )}
                    </div>
                </div>

                {/* ── CSAT POST-CHAT RATING MODAL (OVERLAYS CHAT AT CENTER) ────────── */}
                {isClosed && showRatingModal && (
                    <div 
                        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200"
                        style={{ fontFamily: "'Outfit', sans-serif" }}
                    >
                        <div className="relative w-full max-w-lg bg-[#050508] border border-[rgba(212,175,90,0.35)] rounded-3xl shadow-2xl p-6 sm:p-8 text-white overflow-hidden animate-in zoom-in-95 duration-200">
                            <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#D4AF5A] via-[#F4D58D] to-[#8C6B28]" />

                            {/* Close button */}
                            <button
                                type="button"
                                onClick={() => setShowRatingModal(false)}
                                className="absolute top-5 right-5 p-1.5 rounded-lg text-[#8E8B82] hover:text-white bg-[#000000] hover:bg-[#090A0F] border border-[rgba(212,175,90,0.2)] transition cursor-pointer"
                                title="Close modal (view chat)"
                            >
                                <X className="w-4 h-4" />
                            </button>

                            {ratingSuccess || inquiry.rating ? (
                                <div className="text-center py-4 space-y-3">
                                    <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center mx-auto">
                                        <ThumbsUp className="w-6 h-6" />
                                    </div>
                                    <h3 className="text-lg font-black text-white m-0">Thank You for Your Feedback!</h3>
                                    <div className="flex items-center justify-center gap-1 mt-1">
                                        {[1, 2, 3, 4, 5].map(s => (
                                            <Star
                                                key={s}
                                                className={`w-5 h-5 ${
                                                    s <= (inquiry.rating || selectedRating)
                                                        ? 'text-amber-400 fill-amber-400'
                                                        : 'text-zinc-700'
                                                }`}
                                            />
                                        ))}
                                    </div>
                                    <p className="text-xs text-[#8E8B82] max-w-md mx-auto m-0 leading-relaxed">
                                        You rated this support experience <strong className="text-white">{inquiry.rating || selectedRating} / 5 stars</strong>
                                        {inquiry.rating_feedback ? ` ("${inquiry.rating_feedback}")` : ''}. We truly appreciate your time!
                                    </p>
                                    <div className="pt-2">
                                        <button
                                            type="button"
                                            onClick={() => setShowRatingModal(false)}
                                            className="px-6 py-2 rounded-xl bg-[rgba(212,175,90,0.2)] hover:bg-[rgba(212,175,90,0.35)] border border-[rgba(212,175,90,0.4)] text-[#F4D58D] text-xs font-bold transition cursor-pointer"
                                        >
                                            Close &amp; Return to Chat
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <form onSubmit={handleSubmitRating} className="space-y-4">
                                    <div className="text-center">
                                        <span className="text-[10px] font-bold uppercase tracking-widest text-[#D4AF5A] block mb-1">
                                            Support Quality Review
                                        </span>
                                        <h3 className="text-lg sm:text-xl font-black text-white m-0">
                                            How was your customer support experience?
                                        </h3>
                                        <p className="text-xs text-[#8E8B82] mt-1 m-0">
                                            Your rating helps us recognize our team and improve customer service.
                                        </p>
                                    </div>

                                    {/* Interactive Star Picker */}
                                    <div className="flex flex-col items-center justify-center gap-2 py-3">
                                        <div className="flex items-center gap-2">
                                            {[1, 2, 3, 4, 5].map(star => {
                                                const activeStar = hoverRating || selectedRating;
                                                const isFilled = star <= activeStar;

                                                return (
                                                    <button
                                                        key={star}
                                                        type="button"
                                                        onMouseEnter={() => setHoverRating(star)}
                                                        onMouseLeave={() => setHoverRating(0)}
                                                        onClick={() => setSelectedRating(star)}
                                                        className="p-1 hover:scale-110 active:scale-95 transition cursor-pointer"
                                                    >
                                                        <Star
                                                            className={`w-8 h-8 sm:w-9 sm:h-9 transition-colors ${
                                                                isFilled
                                                                    ? 'text-amber-400 fill-amber-400 drop-shadow-[0_0_8px_rgba(251,191,36,0.5)]'
                                                                    : 'text-zinc-600 hover:text-zinc-400'
                                                            }`}
                                                        />
                                                    </button>
                                                );
                                            })}
                                        </div>

                                        {/* Star Label & Emoji */}
                                        <div className="text-xs font-bold text-amber-300 font-mono flex items-center gap-1.5 h-5">
                                            <span>{RATING_LABELS[hoverRating || selectedRating]?.emoji}</span>
                                            <span>{RATING_LABELS[hoverRating || selectedRating]?.label}</span>
                                        </div>
                                    </div>

                                    {/* Optional Feedback Textarea */}
                                    <div className="space-y-1">
                                        <label className="text-[11px] font-semibold text-[#8E8B82] block">
                                            Any additional thoughts or comments? (Optional)
                                        </label>
                                        <textarea
                                            rows={3}
                                            value={feedbackText}
                                            onChange={e => setFeedbackText(e.target.value)}
                                            placeholder="Tell us what went well or how we can improve..."
                                            className="w-full bg-[#090A0F] border border-[rgba(212,175,90,0.25)] focus:border-[#D4AF5A] rounded-2xl p-3 text-xs text-white placeholder-zinc-500 focus:outline-none focus:ring-1 focus:ring-[#D4AF5A] transition resize-none"
                                        />
                                    </div>

                                    <div className="text-center pt-2 flex items-center justify-center gap-3">
                                        <button
                                            type="button"
                                            onClick={() => setShowRatingModal(false)}
                                            className="px-4 py-2.5 rounded-xl border border-zinc-700 hover:border-zinc-500 text-zinc-400 hover:text-white text-xs font-semibold transition cursor-pointer"
                                        >
                                            Skip / View Chat
                                        </button>
                                        <button
                                            type="submit"
                                            disabled={submittingRating}
                                            className="px-6 py-2.5 rounded-xl bg-[#D4AF5A] hover:bg-[#F4D58D] text-black font-extrabold text-xs shadow-lg transition cursor-pointer disabled:opacity-50"
                                        >
                                            {submittingRating ? 'Submitting Rating...' : 'Submit Support Review'}
                                        </button>
                                    </div>
                                </form>
                            )}
                        </div>
                    </div>
                )}
            </main>

            {/* Footer */}
            <footer className="border-t border-[rgba(212,175,90,0.16)] bg-[#050508] py-5 px-6 text-center text-xs text-[#8E8B82]">
                <p className="m-0">
                    Need further help? Contact us anytime at{' '}
                    <a href="mailto:support@arhilikhaph.com" className="text-[#D4AF5A] hover:underline font-semibold">
                        support@arhilikhaph.com
                    </a>
                </p>
            </footer>
        </div>
    );
}
