import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, ShieldCheck, Zap, CreditCard, ShoppingBag, FolderOpen, ArrowRight, X, CheckCircle2 } from 'lucide-react';

interface PublicCardPromoModalProps {
    isOpen: boolean;
    onClose: () => void;
    cardholderName?: string;
    isAuthenticated?: boolean;
    theme?: 'dark' | 'light';
}

export default function PublicCardPromoModal({
    isOpen,
    onClose,
    cardholderName,
    isAuthenticated = false,
    theme,
}: PublicCardPromoModalProps) {
    if (!isOpen) return null;

    const resolvedTheme: 'dark' | 'light' =
        theme ??
        (typeof document !== 'undefined' && document.documentElement.classList.contains('dark')
            ? 'dark'
            : 'light');
    const isDark = resolvedTheme === 'dark';

    const orderUrl = isAuthenticated ? '/dashboard/card-orders' : '/register?redirect=/dashboard/card-orders';

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-[200] flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-y-auto">
                {/* Backdrop */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.25 }}
                    onClick={onClose}
                    className={`fixed inset-0 backdrop-blur-md ${isDark ? 'bg-black/80' : 'bg-black/45'}`}
                />

                {/* Modal Container */}
                <motion.div
                    initial={{ opacity: 0, y: 40, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 40, scale: 0.95 }}
                    transition={{ type: 'spring', damping: 25, stiffness: 320 }}
                    onClick={(e) => e.stopPropagation()}
                    className={`relative w-full max-w-lg rounded-t-[32px] sm:rounded-[32px] border overflow-hidden z-10 my-auto transition-colors ${
                        isDark
                            ? 'bg-[#121214] border-[#2A2A2F] text-[#F8F7F2] shadow-[0_25px_70px_rgba(0,0,0,0.88)]'
                            : 'bg-[#FFFFFF] border-[#E5E1D8] text-[#17171A] shadow-[0_25px_65px_rgba(23,23,26,0.18)]'
                    }`}
                >
                    {/* Ambient Champagne Gold Glows */}
                    <div
                        className={`absolute top-0 right-1/4 w-64 h-64 rounded-full blur-3xl pointer-events-none ${
                            isDark ? 'bg-[#D4AF5A]/15' : 'bg-[#D4AF5A]/20'
                        }`}
                    />
                    <div
                        className={`absolute bottom-0 left-1/4 w-64 h-64 rounded-full blur-3xl pointer-events-none ${
                            isDark ? 'bg-[#C9A66B]/10' : 'bg-[#F4D58D]/25'
                        }`}
                    />

                    {/* Close Button */}
                    <button
                        onClick={onClose}
                        className={`absolute top-5 right-5 w-9 h-9 rounded-full border flex items-center justify-center transition-colors z-20 cursor-pointer ${
                            isDark
                                ? 'bg-white/10 hover:bg-white/15 border-white/10 text-[#B8B4A8] hover:text-white'
                                : 'bg-[#F8F6F1] hover:bg-[#EFECE4] border-[#E5E1D8] text-[#6F6B63] hover:text-[#17171A]'
                        }`}
                        aria-label="Close modal"
                    >
                        <X className="w-5 h-5" />
                    </button>

                    <div className="relative p-6 sm:p-8 max-h-[90vh] overflow-y-auto">
                        {/* Header Chip */}
                        <div
                            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-bold tracking-wide mb-4 ${
                                isDark
                                    ? 'bg-[#D4AF5A]/15 border-[#D4AF5A]/35 text-[#F4D58D]'
                                    : 'bg-[#D4AF5A]/12 border-[#D4AF5A]/35 text-[#8A6D24]'
                            }`}
                        >
                            <Sparkles className={`w-3.5 h-3.5 ${isDark ? 'text-[#D4AF5A]' : 'text-[#A98225]'}`} />
                            <span>ArhiLikha Smart NFC Cards</span>
                        </div>

                        {/* Title & Subtitle */}
                        <h2
                            className={`text-2xl sm:text-3xl font-black tracking-tight leading-snug mb-2 ${
                                isDark ? 'text-[#F8F7F2]' : 'text-[#17171A]'
                            }`}
                        >
                            Upgrade your first impression in{' '}
                            <span
                                className={`text-transparent bg-clip-text bg-gradient-to-r ${
                                    isDark
                                        ? 'from-[#F8F7F2] via-[#F4D58D] to-[#D4AF5A]'
                                        : 'from-[#8A6D24] via-[#C9A227] to-[#A98225]'
                                }`}
                            >
                                one tap.
                            </span>
                        </h2>
                        <p className={`text-sm leading-relaxed mb-6 ${isDark ? 'text-[#B8B4A8]' : 'text-[#4F4C46]'}`}>
                            {cardholderName ? (
                                <>
                                    You just tapped{' '}
                                    <strong className={isDark ? 'text-[#F8F7F2]' : 'text-[#17171A]'}>
                                        {cardholderName}
                                    </strong>
                                    &apos;s physical smart card. Share your contact, store, and portfolio with anyone—no app required.
                                </>
                            ) : (
                                <>
                                    Turn a single tap into an unforgettable impression. Share your digital profile, store, and portfolio with anyone without any app download.
                                </>
                            )}
                        </p>

                        {/* 3D Physical Card Mockup Preview (Matte Black & Champagne Gold Hardware) */}
                        <div className="relative mb-6 group">
                            <div
                                className={`absolute -inset-1.5 bg-gradient-to-r from-[#D4AF5A] via-[#F4D58D] to-[#9C7A43] rounded-[22px] blur-md transition duration-500 ${
                                    isDark ? 'opacity-30 group-hover:opacity-50' : 'opacity-25 group-hover:opacity-40'
                                }`}
                            />
                            <div className="relative rounded-[20px] bg-gradient-to-br from-[#1A1A1E] via-[#121215] to-[#0A0A0C] border border-[#D4AF5A]/30 p-5 shadow-2xl overflow-hidden">
                                {/* Metallic Sheen */}
                                <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-[#F4D58D]/[0.06] to-transparent pointer-events-none" />

                                <div className="relative flex items-center justify-between mb-4">
                                    <div className="flex items-center gap-2">
                                        <div className="w-7 h-5 rounded-md bg-gradient-to-tr from-[#C9A66B] via-[#D4AF5A] to-[#F4D58D] border border-amber-200/60 shadow-inner flex items-center justify-center">
                                            <div className="w-4 h-2.5 border border-amber-900/40 rounded-[2px]" />
                                        </div>
                                        <span className="text-[11px] font-mono font-bold tracking-widest text-[#C8C3B8] uppercase">
                                            ArhiLikha NFC
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/25">
                                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                                        <span>Active Chip</span>
                                    </div>
                                </div>

                                <div className="relative space-y-1 mb-4">
                                    <div className="text-lg font-black tracking-tight text-[#F8F7F2] flex items-center gap-2">
                                        <span>Your Name Here</span>
                                        <ShieldCheck className="w-4 h-4 text-[#D4AF5A]" />
                                    </div>
                                    <div className="text-xs text-[#B8B4A8] font-medium">
                                        Founder • Creator • Professional
                                    </div>
                                    <div className="text-[11px] font-mono text-[#D4AF5A]">
                                        arhilikha.com/p/yourname
                                    </div>
                                </div>

                                <div className="relative pt-3 border-t border-white/10 flex items-center justify-between text-[11px] text-[#8A867C]">
                                    <span>Zero App Needed</span>
                                    <span>iOS &amp; Android Ready</span>
                                </div>
                            </div>
                        </div>

                        {/* Feature Bullets */}
                        <div className="grid grid-cols-2 gap-3 mb-6">
                            {[
                                {
                                    icon: <Zap className={`w-4 h-4 ${isDark ? 'text-[#D4AF5A]' : 'text-[#A98225]'}`} />,
                                    title: 'Instant Tap & QR',
                                    desc: 'Works on all modern phones',
                                },
                                {
                                    icon: <FolderOpen className={`w-4 h-4 ${isDark ? 'text-[#F4D58D]' : 'text-[#8A6D24]'}`} />,
                                    title: 'Digital Portfolio',
                                    desc: 'Projects & works',
                                },
                                {
                                    icon: <ShoppingBag className={`w-4 h-4 ${isDark ? 'text-emerald-400' : 'text-emerald-600'}`} />,
                                    title: 'Integrated Store',
                                    desc: 'Sell products & services',
                                },
                                {
                                    icon: <CreditCard className={`w-4 h-4 ${isDark ? 'text-[#D4AF5A]' : 'text-[#A98225]'}`} />,
                                    title: 'Bank QR Vault',
                                    desc: 'GCash, Maya & banks',
                                },
                            ].map((item, idx) => (
                                <div
                                    key={idx}
                                    className={`border rounded-2xl p-3 flex flex-col gap-1 transition-colors ${
                                        isDark
                                            ? 'bg-[#18181B] border-[#2A2A2F]'
                                            : 'bg-[#F8F6F1] border-[#E5E1D8]'
                                    }`}
                                >
                                    <div
                                        className={`flex items-center gap-1.5 font-bold text-xs ${
                                            isDark ? 'text-[#F8F7F2]' : 'text-[#17171A]'
                                        }`}
                                    >
                                        {item.icon}
                                        <span>{item.title}</span>
                                    </div>
                                    <span className={`text-[11px] ${isDark ? 'text-[#8A867C]' : 'text-[#6F6B63]'}`}>
                                        {item.desc}
                                    </span>
                                </div>
                            ))}
                        </div>

                        {/* Social Proof / Guarantee Banner */}
                        <div
                            className={`rounded-2xl p-3.5 mb-6 flex items-center gap-3 border ${
                                isDark
                                    ? 'bg-gradient-to-r from-[#D4AF5A]/12 to-[#18181B] border-[#D4AF5A]/25'
                                    : 'bg-gradient-to-r from-[#D4AF5A]/12 to-[#F8F6F1] border-[#D4AF5A]/30'
                            }`}
                        >
                            <CheckCircle2
                                className={`w-5 h-5 shrink-0 ${isDark ? 'text-emerald-400' : 'text-emerald-600'}`}
                            />
                            <div className="text-xs leading-snug">
                                <span className={`font-bold ${isDark ? 'text-[#F8F7F2]' : 'text-[#17171A]'}`}>
                                    One-time purchase, lifetime access.{' '}
                                </span>
                                <span className={isDark ? 'text-[#B8B4A8]' : 'text-[#4F4C46]'}>
                                    No mandatory monthly contracts to keep your card working.
                                </span>
                            </div>
                        </div>

                        {/* CTAs */}
                        <div className="flex flex-col sm:flex-row gap-3">
                            <a
                                href="/pricing"
                                className="flex-1 inline-flex items-center justify-center gap-2 bg-gradient-to-r from-[#D4AF5A] to-[#F4D58D] hover:brightness-105 border border-[#D4AF5A]/50 text-[#0D0D0F] py-3.5 px-5 rounded-2xl font-black text-sm shadow-[0_8px_24px_rgba(212,175,90,0.28)] transition-all transform hover:-translate-y-0.5 text-center"
                            >
                                <span>See Card Styles &amp; Pricing</span>
                                <ArrowRight className="w-4 h-4" />
                            </a>
                            <a
                                href={orderUrl}
                                className={`inline-flex items-center justify-center py-3.5 px-5 rounded-2xl font-bold text-sm border transition-colors text-center ${
                                    isDark
                                        ? 'bg-[#18181B] hover:bg-[#222226] text-[#F8F7F2] border-[#2A2A2F] hover:border-[#D4AF5A]/45'
                                        : 'bg-[#F8F6F1] hover:bg-[#EFECE4] text-[#17171A] border-[#DDD9D0] hover:border-[#D4AF5A]/60'
                                }`}
                            >
                                Order Now
                            </a>
                        </div>
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
}
