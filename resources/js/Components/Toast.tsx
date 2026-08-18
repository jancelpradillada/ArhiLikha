import { useEffect, useState } from 'react';
import { usePage } from '@inertiajs/react';
import { AnimatePresence, motion } from 'framer-motion';

export interface ToastMessage {
    id: string;
    type: 'success' | 'error' | 'info';
    message: string;
}

export default function Toast() {
    const { flash } = usePage<any>().props;
    const [toasts, setToasts] = useState<ToastMessage[]>([]);

    useEffect(() => {
        const newMessage = flash?.success || flash?.message || flash?.status;
        const newError = flash?.error;

        if (newMessage) {
            addToast('success', typeof newMessage === 'string' ? newMessage : String(newMessage));
        }
        if (newError) {
            addToast('error', typeof newError === 'string' ? newError : String(newError));
        }
    }, [flash]);

    const addToast = (type: 'success' | 'error' | 'info', message: string) => {
        const id = Math.random().toString(36).substring(2, 9);
        setToasts((prev) => [...prev.filter((t) => t.message !== message), { id, type, message }]);

        setTimeout(() => {
            removeToast(id);
        }, 5000);
    };

    const removeToast = (id: string) => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
    };

    if (toasts.length === 0) return null;

    return (
        <div className="fixed top-5 right-5 z-[9999] flex flex-col gap-3 max-w-sm w-full pointer-events-none px-4 sm:px-0">
            <AnimatePresence>
                {toasts.map((toast) => (
                    <motion.div
                        key={toast.id}
                        initial={{ opacity: 0, y: -20, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -20, scale: 0.95 }}
                        transition={{ duration: 0.25, ease: 'easeOut' }}
                        className={`pointer-events-auto relative overflow-hidden rounded-2xl p-4 shadow-2xl backdrop-blur-xl border flex items-center justify-between gap-3 text-sm font-medium ${
                            toast.type === 'success'
                                ? 'bg-emerald-950/80 border-emerald-500/30 text-emerald-200 shadow-emerald-950/50'
                                : toast.type === 'error'
                                ? 'bg-rose-950/80 border-rose-500/30 text-rose-200 shadow-rose-950/50'
                                : 'bg-violet-950/80 border-violet-500/30 text-violet-200 shadow-violet-950/50'
                        }`}
                    >
                        <div className="flex items-center gap-3 min-w-0">
                            <span
                                className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 text-base font-bold ${
                                    toast.type === 'success'
                                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                                        : toast.type === 'error'
                                        ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                                        : 'bg-violet-500/20 text-violet-400 border border-violet-500/30'
                                }`}
                            >
                                {toast.type === 'success' ? '✓' : toast.type === 'error' ? '✕' : 'ℹ'}
                            </span>
                            <span className="truncate leading-snug">{toast.message}</span>
                        </div>

                        <button
                            onClick={() => removeToast(toast.id)}
                            className="text-white/40 hover:text-white transition-colors p-1 rounded-lg hover:bg-white/10 shrink-0"
                            aria-label="Dismiss toast"
                        >
                            ✕
                        </button>

                        {/* Progress bar animation */}
                        <motion.div
                            initial={{ scaleX: 1 }}
                            animate={{ scaleX: 0 }}
                            transition={{ duration: 5, ease: 'linear' }}
                            style={{ originX: 0 }}
                            className={`absolute bottom-0 left-0 right-0 h-1 ${
                                toast.type === 'success'
                                    ? 'bg-emerald-400/60'
                                    : toast.type === 'error'
                                    ? 'bg-rose-400/60'
                                    : 'bg-violet-400/60'
                            }`}
                        />
                    </motion.div>
                ))}
            </AnimatePresence>
        </div>
    );
}
