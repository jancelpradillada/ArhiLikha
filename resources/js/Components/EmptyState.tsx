import React from 'react';
import { Package } from 'lucide-react';

interface EmptyStateProps {
    icon?: React.ReactNode;
    title: string;
    description: string;
    actionLabel?: string;
    onAction?: () => void;
    actionHref?: string;
}

export default function EmptyState({
    icon = <Package className="inline-block w-5 h-5 mr-1 align-text-bottom" />,
    title,
    description,
    actionLabel,
    onAction,
    actionHref,
}: EmptyStateProps) {
    return (
        <div className="glass rounded-3xl p-12 text-center border border-violet-500/15 max-w-lg mx-auto my-8 flex flex-col items-center shadow-xl backdrop-blur-xl relative overflow-hidden">
            {/* Soft background glow */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 bg-violet-600/15 rounded-full blur-3xl pointer-events-none" />

            {/* Animated icon badge */}
            <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-violet-500/20 to-purple-600/20 border border-violet-500/30 flex items-center justify-center text-4xl mb-6 shadow-inner relative group">
                <span className="transform transition-transform duration-300 group-hover:scale-110">{icon}</span>
            </div>

            <h3 className="text-xl font-bold text-white mb-2 tracking-tight">{title}</h3>
            <p className="text-white/50 text-sm leading-relaxed mb-8 max-w-sm">{description}</p>

            {actionLabel && onAction && (
                <button
                    onClick={onAction}
                    className="bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 text-white font-semibold text-sm px-6 py-3 rounded-2xl shadow-lg shadow-violet-500/25 transition-all hover:shadow-violet-500/40 hover:-translate-y-0.5 active:translate-y-0"
                >
                    {actionLabel}
                </button>
            )}

            {actionLabel && actionHref && !onAction && (
                <a
                    href={actionHref}
                    className="bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 text-white font-semibold text-sm px-6 py-3 rounded-2xl shadow-lg shadow-violet-500/25 transition-all hover:shadow-violet-500/40 hover:-translate-y-0.5 inline-block text-decoration-none"
                >
                    {actionLabel}
                </a>
            )}
        </div>
    );
}
