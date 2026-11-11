import { Link } from '@inertiajs/react';

interface PaginationProps {
    links: Array<{
        url: string | null;
        label: string;
        active: boolean;
    }>;
    className?: string;
}

export default function Pagination({ links, className = '' }: PaginationProps) {
    if (!links || links.length <= 3) {
        return null; // Don't render pagination if only 1 page
    }

    const cleanLabel = (label: string) => {
        if (label.includes('Previous')) return '← Prev';
        if (label.includes('Next')) return 'Next →';
        return label;
    };

    return (
        <div 
            className={`flex items-center justify-center gap-1.5 flex-wrap mt-6 py-3 ${className}`}
            style={{ fontFamily: "'Outfit', sans-serif" }}
        >
            {links.map((link, idx) => {
                const label = cleanLabel(link.label);

                if (!link.url) {
                    return (
                        <span
                            key={idx}
                            className="px-3.5 py-2 text-[13px] font-medium rounded-[10px] bg-zinc-100 dark:bg-white/[0.02] border border-zinc-200 dark:border-white/[0.04] text-zinc-400 dark:text-white/25 cursor-not-allowed select-none"
                        >
                            {label}
                        </span>
                    );
                }

                return (
                    <Link
                        key={idx}
                        href={link.url}
                        preserveScroll
                        className={`px-3.5 py-2 text-[13px] rounded-[10px] transition-all no-underline ${
                            link.active
                                ? 'font-bold bg-[#D4AF5A] text-black border border-[#D4AF5A] shadow-[0_2px_10px_rgba(212,175,90,0.35)]'
                                : 'font-medium bg-white dark:bg-white/[0.04] border border-zinc-200 dark:border-white/[0.08] text-zinc-700 dark:text-zinc-300 hover:border-[#D4AF5A]/60 hover:text-black dark:hover:text-white shadow-sm dark:shadow-none'
                        }`}
                    >
                        {label}
                    </Link>
                );
            })}
        </div>
    );
}
