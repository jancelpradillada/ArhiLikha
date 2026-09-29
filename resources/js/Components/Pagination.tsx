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
                            style={{
                                padding: '8px 14px',
                                fontSize: '13px',
                                fontWeight: 500,
                                borderRadius: '10px',
                                background: 'rgba(255, 255, 255, 0.02)',
                                border: '1px solid rgba(255, 255, 255, 0.04)',
                                color: 'rgba(255, 255, 255, 0.25)',
                                cursor: 'not-allowed',
                                userSelect: 'none',
                            }}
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
                        style={{
                            padding: '8px 14px',
                            fontSize: '13px',
                            fontWeight: link.active ? 700 : 500,
                            borderRadius: '10px',
                            background: link.active 
                                ? 'linear-gradient(135deg, rgba(124, 58, 237, 0.35), rgba(109, 40, 217, 0.25))' 
                                : 'rgba(255, 255, 255, 0.04)',
                            border: link.active 
                                ? '1px solid rgba(167, 139, 250, 0.5)' 
                                : '1px solid rgba(255, 255, 255, 0.08)',
                            color: link.active ? '#c4b5fd' : 'rgba(255, 255, 255, 0.75)',
                            textDecoration: 'none',
                            boxShadow: link.active ? '0 0 14px rgba(124, 58, 237, 0.25)' : 'none',
                            transition: 'all 0.2s ease',
                        }}
                    >
                        {label}
                    </Link>
                );
            })}
        </div>
    );
}
