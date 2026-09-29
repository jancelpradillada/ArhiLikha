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
        <div className="bg-[#FFFFFF] rounded-3xl p-12 text-center border border-[#E5E1D8] max-w-lg mx-auto my-8 flex flex-col items-center shadow-[0_4px_20px_rgba(20,20,20,0.06)] relative overflow-hidden dark:bg-[#1B1B1F] dark:border-[#2A2A2F] dark:shadow-xl">
            {/* Subtle ambient lighting */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 bg-[#C9A227]/5 dark:bg-[#D4AF5A]/6 rounded-full blur-3xl pointer-events-none" />

            {/* Icon badge */}
            <div className="w-16 h-16 rounded-2xl bg-[#F8F6F1] border border-[rgba(201,162,39,0.30)] text-[#C9A227] flex items-center justify-center text-3xl mb-5 shadow-sm relative group dark:bg-[#151518] dark:border-[rgba(212,175,90,0.30)] dark:text-[#D4AF5A] dark:shadow-inner">
                <span className="transform transition-transform duration-300 group-hover:scale-110">{icon}</span>
            </div>

            <h3 className="text-xl font-bold text-[#17171A] dark:text-[#F8F7F2] mb-2 tracking-tight">{title}</h3>
            <p className="text-[#5F5D57] dark:text-[#B5B1A8] text-sm leading-relaxed mb-8 max-w-sm">{description}</p>

            {actionLabel && onAction && (
                <button
                    onClick={onAction}
                    className="bg-[#C9A227] hover:bg-[#D4AF5A] text-[#17171A] font-bold text-sm px-6 py-3 rounded-xl shadow-[0_6px_18px_rgba(201,162,39,0.18)] transition-all hover:-translate-y-0.5 active:translate-y-0 cursor-pointer dark:bg-[#D4AF5A] dark:hover:bg-[#F4D58D] dark:text-[#0D0D0F] dark:shadow-[0_8px_25px_rgba(212,175,90,0.20)]"
                >
                    {actionLabel}
                </button>
            )}

            {actionLabel && actionHref && !onAction && (
                <a
                    href={actionHref}
                    className="bg-[#C9A227] hover:bg-[#D4AF5A] text-[#17171A] font-bold text-sm px-6 py-3 rounded-xl shadow-[0_6px_18px_rgba(201,162,39,0.18)] transition-all hover:-translate-y-0.5 inline-block text-decoration-none cursor-pointer dark:bg-[#D4AF5A] dark:hover:bg-[#F4D58D] dark:text-[#0D0D0F] dark:shadow-[0_8px_25px_rgba(212,175,90,0.20)]"
                >
                    {actionLabel}
                </a>
            )}
        </div>
    );
}
