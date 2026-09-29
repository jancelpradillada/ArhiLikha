import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, X } from 'lucide-react';

interface NfcTapBadgeProps {
    onOpenModal: () => void;
    cardholderName?: string;
    theme?: 'dark' | 'light';
}

export default function NfcTapBadge({ onOpenModal, cardholderName, theme = 'dark' }: NfcTapBadgeProps) {
    const [dismissed, setDismissed] = useState(false);

    if (dismissed) return null;

    const isDark = theme === 'dark';

    return (
        <AnimatePresence>
            <motion.div
                initial={{ y: -30, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -30, opacity: 0 }}
                transition={{ type: 'spring', damping: 20, stiffness: 260, delay: 0.2 }}
                className="fixed top-3 inset-x-0 mx-auto z-[60] w-max max-w-[92vw] pointer-events-auto"
            >
                <div
                    className={`flex items-center gap-2.5 pl-3.5 pr-2 py-1.5 rounded-full backdrop-blur-2xl border transition-all shadow-xl ${
                        isDark
                            ? 'bg-[#151518]/95 border-[#2A2A2F] text-[#F8F7F2] shadow-black/60 shadow-[0_8px_24px_rgba(0,0,0,0.5)]'
                            : 'bg-white/95 border-[#E5E1D8] text-[#17171A] shadow-stone-300/40 shadow-[0_8px_24px_rgba(0,0,0,0.06)]'
                    }`}
                >
                    {/* Animated NFC Signal Dot */}
                    <div className="flex items-center gap-1.5">
                        <span className="relative flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                        </span>
                        <span className="text-[11px] sm:text-xs font-bold tracking-tight whitespace-nowrap">
                            Tapped via <span className={`font-black text-transparent bg-clip-text ${isDark ? 'bg-gradient-to-r from-[#F8F7F2] via-[#F4D58D] to-[#D4AF5A]' : 'bg-gradient-to-r from-[#A98225] via-[#C9A227] to-[#8E7440]'}`}>ArhiLikha NFC</span>
                        </span>
                    </div>

                    {/* Action Button */}
                    <button
                        onClick={onOpenModal}
                        className="flex items-center gap-1 bg-gradient-to-r from-[#D4AF5A] to-[#F4D77D] hover:brightness-105 border border-[#D4AF5A]/40 text-[#0D0D0F] font-black text-[10px] sm:text-[11px] px-3 py-1 rounded-full shadow-md shadow-[#D4AF5A]/20 hover:scale-105 active:scale-95 transition-all ml-1 cursor-pointer"
                    >
                        <Sparkles className="w-3 h-3 text-[#0D0D0F]" />
                        <span>Get Yours</span>
                    </button>

                    {/* Dismiss Button */}
                    <button
                        onClick={() => setDismissed(true)}
                        className={`p-0.5 rounded-full transition-colors cursor-pointer ${isDark ? 'text-white/40 hover:text-white/80' : 'text-stone-400 hover:text-stone-700'}`}
                        title="Dismiss"
                        aria-label="Dismiss banner"
                    >
                        <X className="w-3.5 h-3.5" />
                    </button>
                </div>
            </motion.div>
        </AnimatePresence>
    );
}
