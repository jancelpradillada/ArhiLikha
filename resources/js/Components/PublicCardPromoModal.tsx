import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, ShieldCheck, Zap, Globe, CreditCard, ShoppingBag, FolderOpen, ArrowRight, X, CheckCircle2 } from 'lucide-react';

interface PublicCardPromoModalProps {
    isOpen: boolean;
    onClose: () => void;
    cardholderName?: string;
    isAuthenticated?: boolean;
}

export default function PublicCardPromoModal({
    isOpen,
    onClose,
    cardholderName,
    isAuthenticated = false,
}: PublicCardPromoModalProps) {
    if (!isOpen) return null;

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
                    className="fixed inset-0 bg-black/80 backdrop-blur-md"
                />

                {/* Modal Container */}
                <motion.div
                    initial={{ opacity: 0, y: 40, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 40, scale: 0.95 }}
                    transition={{ type: 'spring', damping: 25, stiffness: 320 }}
                    onClick={(e) => e.stopPropagation()}
                    className="relative w-full max-w-lg bg-[#12172F] border border-[#29283A] rounded-t-[32px] sm:rounded-[32px] shadow-[0_25px_70px_rgba(0,0,0,0.9)] overflow-hidden z-10 text-white my-auto"
                >
                    {/* Ambient Glows */}
                    <div className="absolute top-0 right-1/4 w-64 h-64 bg-[#7C3AED]/20 rounded-full blur-3xl pointer-events-none" />
                    <div className="absolute bottom-0 left-1/4 w-64 h-64 bg-[#D4AF6A]/15 rounded-full blur-3xl pointer-events-none" />

                    {/* Close Button */}
                    <button
                        onClick={onClose}
                        className="absolute top-5 right-5 w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white/70 hover:text-white flex items-center justify-center transition-colors z-20"
                        aria-label="Close modal"
                    >
                        <X className="w-5 h-5" />
                    </button>

                    <div className="p-6 sm:p-8 max-h-[90vh] overflow-y-auto">
                        {/* Header Chip */}
                        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#7C3AED]/15 border border-[#7C3AED]/35 text-[#D4AF6A] text-xs font-bold tracking-wide mb-4">
                            <Sparkles className="w-3.5 h-3.5 text-[#D4AF6A]" />
                            <span>ArhiLikha Smart NFC Cards</span>
                        </div>

                        {/* Title & Subtitle */}
                        <h2 className="text-2xl sm:text-3xl font-black tracking-tight leading-snug mb-2">
                            Upgrade your first impression in <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-[#D4AF6A] to-[#C084FC]">one tap.</span>
                        </h2>
                        <p className="text-[#B8B4A8] text-sm leading-relaxed mb-6">
                            {cardholderName ? (
                                <>You just tapped <strong>{cardholderName}</strong>'s physical smart card. Share your contact, store, and portfolio with anyone—no app required.</>
                            ) : (
                                <>Turn a single tap into an unforgettable impression. Share your digital profile, store, and portfolio with anyone without any app download.</>
                            )}
                        </p>

                        {/* 3D Physical Card Mockup Preview */}
                        <div className="relative mb-6 group">
                            <div className="absolute -inset-1.5 bg-gradient-to-r from-[#7C3AED] via-[#D4AF6A] to-[#5B21B6] rounded-[22px] blur-md opacity-40 group-hover:opacity-60 transition duration-500" />
                            <div className="relative rounded-[20px] bg-gradient-to-br from-[#12172F] to-[#11152B] border border-[#29283A] p-5 shadow-2xl overflow-hidden">
                                {/* Holographic Sheen */}
                                <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/[0.04] to-transparent pointer-events-none" />

                                <div className="flex items-center justify-between mb-4">
                                    <div className="flex items-center gap-2">
                                        <div className="w-7 h-5 rounded-md bg-gradient-to-tr from-[#D4AF6A] to-[#F4D77D] border border-amber-300/60 shadow-inner flex items-center justify-center">
                                            <div className="w-4 h-2.5 border border-amber-800/40 rounded-[2px]" />
                                        </div>
                                        <span className="text-[11px] font-mono font-bold tracking-widest text-[#B8B4A8] uppercase">ArhiLikha NFC</span>
                                    </div>
                                    <div className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                                        <span>Active Chip</span>
                                    </div>
                                </div>

                                <div className="space-y-1 mb-4">
                                    <div className="text-lg font-black tracking-tight text-white flex items-center gap-2">
                                        <span>Your Name Here</span>
                                        <ShieldCheck className="w-4 h-4 text-[#D4AF6A]" />
                                    </div>
                                    <div className="text-xs text-[#B8B4A8] font-medium">Founder • Creator • Professional</div>
                                    <div className="text-[11px] font-mono text-[#D4AF6A]">arhilikha.com/p/yourname</div>
                                </div>

                                <div className="pt-3 border-t border-[#29283A] flex items-center justify-between text-[11px] text-[#737993]">
                                    <span>Zero App Needed</span>
                                    <span>iOS & Android Ready</span>
                                </div>
                            </div>
                        </div>

                        {/* Feature Bullets */}
                        <div className="grid grid-cols-2 gap-3 mb-6">
                            {[
                                { icon: <Zap className="w-4 h-4 text-[#D4AF6A]" />, title: 'Instant Tap & QR', desc: 'Works on all modern phones' },
                                { icon: <FolderOpen className="w-4 h-4 text-[#C084FC]" />, title: 'Digital Portfolio', desc: 'Projects & works' },
                                { icon: <ShoppingBag className="w-4 h-4 text-emerald-400" />, title: 'Integrated Store', desc: 'Sell products & services' },
                                { icon: <CreditCard className="w-4 h-4 text-[#D4AF6A]" />, title: 'Bank QR Vault', desc: 'GCash, Maya & banks' },
                            ].map((item, idx) => (
                                <div key={idx} className="bg-[#11152B]/70 border border-[#29283A] rounded-2xl p-3 flex flex-col gap-1">
                                    <div className="flex items-center gap-1.5 font-bold text-xs text-white/90">
                                        {item.icon}
                                        <span>{item.title}</span>
                                    </div>
                                    <span className="text-[11px] text-[#737993]">{item.desc}</span>
                                </div>
                            ))}
                        </div>

                        {/* Social Proof / Guarantee Banner */}
                        <div className="bg-gradient-to-r from-[#7C3AED]/20 to-[#11152B] border border-[#29283A] rounded-2xl p-3.5 mb-6 flex items-center gap-3">
                            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                            <div className="text-xs leading-snug">
                                <span className="font-bold text-white">One-time purchase, lifetime access. </span>
                                <span className="text-[#B8B4A8]">No mandatory monthly contracts to keep your card working.</span>
                            </div>
                        </div>

                        {/* CTAs */}
                        <div className="flex flex-col sm:flex-row gap-3">
                            <a
                                href="/pricing"
                                className="flex-1 inline-flex items-center justify-center gap-2 bg-gradient-to-r from-[#7C3AED] to-[#5B21B6] hover:from-[#6D28D9] hover:to-[#4C1D95] border border-[#D4AF6A]/30 text-white py-3.5 px-5 rounded-2xl font-bold text-sm shadow-[0_8px_24px_rgba(124,58,237,0.35)] transition-all transform hover:-translate-y-0.5 text-center"
                            >
                                <span>See Card Styles & Pricing</span>
                                <ArrowRight className="w-4 h-4" />
                            </a>
                            <a
                                href={orderUrl}
                                className="inline-flex items-center justify-center bg-[#11152B] hover:bg-[#171D3A] text-white/90 hover:text-white py-3.5 px-5 rounded-2xl font-semibold text-sm border border-[#29283A] transition-colors text-center"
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
