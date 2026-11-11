import { useState, FormEvent } from 'react';
import axios from 'axios';
import { LifeBuoy, X, Send, CheckCircle2, AlertCircle, Copy, Check, ExternalLink } from 'lucide-react';

interface PublicSupportModalProps {
    isOpen?: boolean;
    onClose?: () => void;
    onOpen?: () => void;
    showFloatingButton?: boolean;
}

export default function PublicSupportModal({
    isOpen: controlledIsOpen,
    onClose: controlledOnClose,
    onOpen: controlledOnOpen,
    showFloatingButton = true,
}: PublicSupportModalProps) {
    const [internalOpen, setInternalOpen] = useState(false);
    const isOpen = controlledIsOpen !== undefined ? (controlledIsOpen || internalOpen) : internalOpen;

    const handleClose = () => {
        setInternalOpen(false);
        if (controlledOnClose) {
            controlledOnClose();
        }
    };

    const handleOpen = () => {
        setInternalOpen(true);
        if (controlledOnOpen) {
            controlledOnOpen();
        }
    };

    const [form, setForm] = useState({
        name: '',
        email: '',
        phone: '',
        topic: 'General Inquiry',
        message: '',
        website_hp: '', // honeypot
    });

    const [submitting, setSubmitting] = useState(false);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);
    const [successData, setSuccessData] = useState<{
        ticket_number: string;
        token: string;
    } | null>(null);
    const [copiedLink, setCopiedLink] = useState(false);

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setErrorMsg(null);
        setSubmitting(true);

        try {
            const res = await axios.post('/api/public-inquiry', form);
            if (res.data.success) {
                setSuccessData({
                    ticket_number: res.data.ticket_number,
                    token: res.data.token,
                });
                setForm({
                    name: '',
                    email: '',
                    phone: '',
                    topic: 'General Inquiry',
                    message: '',
                    website_hp: '',
                });
            }
        } catch (err: any) {
            const msg = err.response?.data?.message || err.response?.data?.errors?.email?.[0] || 'Failed to submit inquiry. Please try again.';
            setErrorMsg(typeof msg === 'string' ? msg : String(msg));
        } finally {
            setSubmitting(false);
        }
    };

    const copyTicketLink = (token: string) => {
        const url = `${window.location.origin}/inquiry/${token}`;
        navigator.clipboard.writeText(url);
        setCopiedLink(true);
        setTimeout(() => setCopiedLink(false), 2000);
    };

    return (
        <>
            {/* Floating Contact Support Pill */}
            {showFloatingButton && (
                <button
                    onClick={handleOpen}
                    title="Send a support inquiry"
                    className="fixed bottom-6 right-6 z-40 flex items-center gap-2.5 px-4 py-3 rounded-full bg-[#050508] border border-[rgba(212,175,90,0.4)] text-[#D4AF5A] hover:text-[#000000] hover:bg-[#D4AF5A] shadow-2xl transition-all duration-200 transform hover:scale-105 group cursor-pointer"
                    style={{ backdropFilter: 'blur(16px)', boxShadow: '0 10px 30px rgba(0,0,0,0.8), 0 0 20px rgba(212,175,90,0.18)' }}
                >
                    <div className="w-6 h-6 rounded-full bg-[rgba(212,175,90,0.15)] group-hover:bg-[#000000]/15 flex items-center justify-center transition-colors">
                        <LifeBuoy className="w-4 h-4 stroke-[2.5]" />
                    </div>
                    <span className="text-xs font-black tracking-wide pr-1">Contact Support</span>
                </button>
            )}

            {/* Modal Dialog */}
            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200" style={{ fontFamily: "'Outfit', sans-serif" }}>
                    <div className="relative w-full max-w-lg bg-[#050508] border border-[rgba(212,175,90,0.28)] rounded-3xl shadow-2xl p-6 sm:p-8 max-h-[90vh] overflow-y-auto scrollbar-thin text-white">
                        {/* Close button */}
                        <button
                            onClick={handleClose}
                            className="absolute top-5 right-5 p-1.5 rounded-lg text-[#8E8B82] hover:text-white bg-[#000000] hover:bg-[#090A0F] border border-[rgba(212,175,90,0.2)] transition cursor-pointer"
                        >
                            <X className="w-4 h-4" />
                        </button>

                        {successData ? (
                            <div className="text-center py-4">
                                <div className="w-14 h-14 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mx-auto mb-4">
                                    <CheckCircle2 className="w-8 h-8" />
                                </div>
                                <h3 className="text-xl font-black text-white m-0">Inquiry Received!</h3>
                                <p className="text-xs text-[#8E8B82] mt-1.5 max-w-sm mx-auto">
                                    Our support specialists have been notified and will reply to your email address shortly.
                                </p>

                                <div className="my-5 p-4 rounded-2xl bg-[#000000] border border-[rgba(212,175,90,0.2)] text-left">
                                    <div className="flex items-center justify-between text-xs pb-2 border-b border-[rgba(212,175,90,0.1)]">
                                        <span className="text-[#8E8B82]">Ticket Reference</span>
                                        <span className="font-mono font-bold text-[#D4AF5A]">{successData.ticket_number}</span>
                                    </div>
                                    <div className="pt-3">
                                        <span className="text-[11px] text-[#8E8B82] block mb-1.5">Direct Ticket Status Link</span>
                                        <div className="flex items-center gap-2">
                                            <input
                                                type="text"
                                                readOnly
                                                value={`${window.location.origin}/inquiry/${successData.token}`}
                                                className="w-full text-xs font-mono bg-[#090A0F] border border-[rgba(212,175,90,0.15)] rounded-lg px-2.5 py-1.5 text-[#E5E3DC]"
                                            />
                                            <button
                                                onClick={() => copyTicketLink(successData.token)}
                                                className="px-3 py-1.5 rounded-lg bg-[rgba(212,175,90,0.15)] hover:bg-[rgba(212,175,90,0.25)] text-[#D4AF5A] text-xs font-semibold flex items-center gap-1 shrink-0 border border-[rgba(212,175,90,0.3)] transition cursor-pointer"
                                            >
                                                {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                                                <span>{copiedLink ? 'Copied' : 'Copy'}</span>
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center justify-center gap-3">
                                    <a
                                        href={`/inquiry/${successData.token}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#D4AF5A] hover:bg-[#F4D58D] text-black font-bold text-xs shadow-md transition cursor-pointer"
                                    >
                                        <span>View Ticket Page</span>
                                        <ExternalLink className="w-3.5 h-3.5" />
                                    </a>
                                    <button
                                        onClick={() => {
                                            setSuccessData(null);
                                            handleClose();
                                        }}
                                        className="px-4 py-2.5 rounded-xl bg-[#000000] hover:bg-[#090A0F] text-[#8E8B82] hover:text-white border border-[rgba(212,175,90,0.2)] text-xs font-semibold transition cursor-pointer"
                                    >
                                        Close
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <>
                                <div className="flex items-center gap-3 mb-5">
                                    <div className="w-11 h-11 rounded-2xl bg-[rgba(212,175,90,0.15)] border border-[rgba(212,175,90,0.3)] flex items-center justify-center text-[#D4AF5A] shrink-0">
                                        <LifeBuoy className="w-6 h-6 stroke-[2]" />
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-black text-white m-0">Contact Support</h3>
                                        <p className="text-xs text-[#8E8B82] mt-0.5">
                                            No account needed. We'll answer your inquiry directly.
                                        </p>
                                    </div>
                                </div>

                                {errorMsg && (
                                    <div className="mb-4 p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs font-semibold flex items-center gap-2">
                                        <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                                        <span>{errorMsg}</span>
                                    </div>
                                )}

                                <form onSubmit={handleSubmit} className="space-y-3.5">
                                    {/* Honeypot anti-spam field */}
                                    <input
                                        type="text"
                                        name="website_hp"
                                        value={form.website_hp}
                                        onChange={e => setForm({ ...form, website_hp: e.target.value })}
                                        tabIndex={-1}
                                        autoComplete="off"
                                        style={{ display: 'none' }}
                                    />

                                    <div>
                                        <label className="block text-xs font-semibold text-[#E5E3DC] mb-1">
                                            Your Name <span className="text-rose-400">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            required
                                            placeholder="e.g. Maria Clara Santos"
                                            value={form.name}
                                            onChange={e => setForm({ ...form, name: e.target.value })}
                                            className="w-full px-3.5 py-2.5 rounded-xl bg-[#000000] border border-[rgba(212,175,90,0.18)] focus:border-[#D4AF5A] text-white placeholder-[#8E8B82] text-xs sm:text-sm focus:outline-none focus:ring-1 focus:ring-[#D4AF5A]/40 transition"
                                        />
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                        <div>
                                            <label className="block text-xs font-semibold text-[#E5E3DC] mb-1">
                                                Email Address <span className="text-rose-400">*</span>
                                            </label>
                                            <input
                                                type="email"
                                                required
                                                placeholder="maria@example.com"
                                                value={form.email}
                                                onChange={e => setForm({ ...form, email: e.target.value })}
                                                className="w-full px-3.5 py-2.5 rounded-xl bg-[#000000] border border-[rgba(212,175,90,0.18)] focus:border-[#D4AF5A] text-white placeholder-[#8E8B82] text-xs sm:text-sm focus:outline-none focus:ring-1 focus:ring-[#D4AF5A]/40 transition"
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-xs font-semibold text-[#E5E3DC] mb-1">
                                                Contact Phone <span className="text-[#8E8B82] font-normal">(Optional)</span>
                                            </label>
                                            <input
                                                type="text"
                                                placeholder="+63 9XX XXX XXXX"
                                                value={form.phone}
                                                onChange={e => setForm({ ...form, phone: e.target.value })}
                                                className="w-full px-3.5 py-2.5 rounded-xl bg-[#000000] border border-[rgba(212,175,90,0.18)] focus:border-[#D4AF5A] text-white placeholder-[#8E8B82] text-xs sm:text-sm focus:outline-none focus:ring-1 focus:ring-[#D4AF5A]/40 transition"
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-xs font-semibold text-[#E5E3DC] mb-1">
                                            Inquiry Topic
                                        </label>
                                        <select
                                            value={form.topic}
                                            onChange={e => setForm({ ...form, topic: e.target.value })}
                                            className="w-full px-3.5 py-2.5 rounded-xl bg-[#000000] border border-[rgba(212,175,90,0.18)] focus:border-[#D4AF5A] text-white text-xs sm:text-sm focus:outline-none focus:ring-1 focus:ring-[#D4AF5A]/40 transition"
                                        >
                                            <option value="General Inquiry">General Question</option>
                                            <option value="NFC Smart Cards">NFC Smart Card Question</option>
                                            <option value="Custom Branding">Custom Card Design & Printing</option>
                                            <option value="Enterprise & Bulk">Business Enterprise / Bulk Order</option>
                                            <option value="Technical Support">Technical Support / Portfolio Help</option>
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block text-xs font-semibold text-[#E5E3DC] mb-1">
                                            Your Question / Message <span className="text-rose-400">*</span>
                                        </label>
                                        <textarea
                                            required
                                            rows={4}
                                            placeholder="Please describe how we can assist you..."
                                            value={form.message}
                                            onChange={e => setForm({ ...form, message: e.target.value })}
                                            className="w-full px-3.5 py-2.5 rounded-xl bg-[#000000] border border-[rgba(212,175,90,0.18)] focus:border-[#D4AF5A] text-white placeholder-[#8E8B82] text-xs sm:text-sm focus:outline-none focus:ring-1 focus:ring-[#D4AF5A]/40 transition resize-none"
                                        />
                                    </div>

                                    <div className="flex items-center justify-end gap-3 pt-3 border-t border-[rgba(212,175,90,0.14)]">
                                        <button
                                            type="button"
                                            onClick={handleClose}
                                            className="px-4 py-2.5 rounded-xl bg-[#000000] hover:bg-[#090A0F] text-[#8E8B82] hover:text-white border border-[rgba(212,175,90,0.2)] text-xs font-semibold transition cursor-pointer"
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            type="submit"
                                            disabled={submitting}
                                            className="px-5 py-2.5 rounded-xl bg-[#D4AF5A] hover:bg-[#F4D58D] text-black font-bold text-xs shadow-lg shadow-[#D4AF5A]/15 disabled:opacity-50 transition cursor-pointer flex items-center gap-1.5"
                                        >
                                            <Send className="w-3.5 h-3.5" />
                                            <span>{submitting ? 'Sending...' : 'Send Inquiry'}</span>
                                        </button>
                                    </div>
                                </form>
                            </>
                        )}
                    </div>
                </div>
            )}
        </>
    );
}

