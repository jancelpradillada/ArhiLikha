import React, { useEffect } from 'react';
import { AlertTriangle, X, ShieldAlert } from 'lucide-react';

interface ErrorModalProps {
    isOpen: boolean;
    title?: string;
    message: string;
    details?: string[];
    onClose: () => void;
}

export default function ErrorModal({
    isOpen,
    title = 'Action Blocked',
    message,
    details = [],
    onClose,
}: ErrorModalProps) {
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape' && isOpen) {
                onClose();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-in fade-in duration-200">
            <div 
                className="relative w-full max-w-md rounded-3xl t-bg-card border border-rose-500/30 p-6 sm:p-7 shadow-2xl shadow-rose-950/40 text-left overflow-hidden scale-100 transition-all"
                role="alertdialog"
                aria-modal="true"
                aria-labelledby="error-modal-title"
                aria-describedby="error-modal-desc"
            >
                {/* Subtle top glow */}
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-rose-500 via-amber-500 to-rose-500" />
                <div className="absolute top-0 right-1/4 w-32 h-32 bg-rose-500/10 rounded-full blur-2xl pointer-events-none" />

                {/* Close 'X' Button */}
                <button
                    type="button"
                    onClick={onClose}
                    className="absolute top-5 right-5 p-1.5 rounded-xl t-bg-surface hover:t-bg-subtle border t-border t-text-muted hover:t-text-primary transition cursor-pointer"
                    aria-label="Close error modal"
                >
                    <X className="w-4 h-4" />
                </button>

                <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-400 shrink-0 shadow-sm shadow-rose-500/20">
                        <AlertTriangle className="w-6 h-6" />
                    </div>

                    <div className="min-w-0 flex-1 pt-0.5">
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-rose-500/15 border border-rose-500/30 text-rose-400 mb-1.5">
                            <ShieldAlert className="w-3 h-3" /> System Guard
                        </div>
                        <h3 id="error-modal-title" className="text-lg font-black t-text-primary tracking-tight">
                            {title}
                        </h3>
                    </div>
                </div>

                <div className="mt-4 p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-xs sm:text-sm t-text-primary leading-relaxed">
                    <p id="error-modal-desc" className="font-semibold text-rose-300 m-0">
                        {message}
                    </p>
                    {details.length > 0 && (
                        <ul className="mt-2.5 space-y-1 text-xs t-text-secondary list-disc pl-4">
                            {details.map((item, idx) => (
                                <li key={idx}>{item}</li>
                            ))}
                        </ul>
                    )}
                </div>

                <div className="mt-6 flex justify-end gap-3">
                    <button
                        type="button"
                        onClick={onClose}
                        autoFocus
                        className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-extrabold text-xs tracking-wide shadow-lg shadow-rose-600/25 transition-all cursor-pointer text-center"
                    >
                        Acknowledge & Close
                    </button>
                </div>
            </div>
        </div>
    );
}
