import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, Home, RotateCcw } from 'lucide-react';

interface ErrorProps {
    status: number;
    message?: string | null;
}

const ERROR_DETAILS: Record<number, { title: string; description: string; canRetry?: boolean }> = {
    401: {
        title: 'Authentication Required',
        description: 'Please sign in to your ArhiLikha account to access this page.',
    },
    403: {
        title: 'Access Restricted',
        description: 'You do not have permission to view this resource or page.',
    },
    404: {
        title: 'Page Not Found',
        description: 'The page you are looking for does not exist or has been moved.',
    },
    419: {
        title: 'Session Expired',
        description: 'Your session timed out. Please refresh the page and try again.',
        canRetry: true,
    },
    429: {
        title: 'Too Many Requests',
        description: 'You have made too many attempts in a short time. Please wait a minute.',
        canRetry: true,
    },
    500: {
        title: 'Server Error',
        description: 'Something went wrong on our end. Please try again shortly.',
        canRetry: true,
    },
    503: {
        title: 'Under Maintenance',
        description: 'ArhiLikha is briefly offline for maintenance. We will be right back.',
        canRetry: true,
    },
};

export default function ErrorPage({ status, message }: ErrorProps) {
    const error = ERROR_DETAILS[status] || {
        title: 'Something Went Wrong',
        description: message || 'An unexpected error occurred. Please return home or retry.',
        canRetry: true,
    };

    const handleGoBack = () => {
        if (window.history.length > 1) {
            window.history.back();
        } else {
            window.location.href = '/';
        }
    };

    return (
        <div 
            className="min-h-screen bg-[#000000] text-white flex flex-col justify-between items-center p-6 selection:bg-[#D4AF5A] selection:text-black"
            style={{ fontFamily: "'Outfit', -apple-system, BlinkMacSystemFont, sans-serif" }}
        >
            <Head title={`${status} — ${error.title} | ArhiLikha`} />

            {/* Minimal Brand Header */}
            <header className="w-full max-w-2xl pt-4 sm:pt-8 flex justify-center">
                <Link href="/" className="inline-flex items-center gap-2.5 text-decoration-none group">
                    <div className="w-8 h-8 rounded-lg bg-[#090A0F] border border-[rgba(212,175,90,0.35)] flex items-center justify-center font-black text-xs text-[#D4AF5A] group-hover:border-[#D4AF5A] transition">
                        A
                    </div>
                    <span className="font-extrabold text-base text-white tracking-tight">ArhiLikha</span>
                </Link>
            </header>

            {/* Simple Centered Content */}
            <main className="w-full max-w-md text-center py-12">
                <div className="text-[#D4AF5A] font-black text-6xl sm:text-7xl font-mono tracking-tight mb-4">
                    {status}
                </div>

                <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mb-3">
                    {error.title}
                </h1>

                <p className="text-sm sm:text-base text-[#8E8B82] leading-relaxed mb-8">
                    {error.description}
                </p>

                {/* Clean Actions */}
                <div className="flex items-center justify-center gap-3 flex-wrap">
                    <Link
                        href="/"
                        className="px-5 py-2.5 rounded-xl bg-[#D4AF5A] hover:bg-[#F4D58D] text-black font-extrabold text-xs sm:text-sm transition inline-flex items-center gap-2 shadow-sm text-decoration-none"
                    >
                        <Home className="w-4 h-4" />
                        <span>Return Home</span>
                    </Link>

                    {error.canRetry ? (
                        <button
                            type="button"
                            onClick={() => window.location.reload()}
                            className="px-5 py-2.5 rounded-xl bg-[#090A0F] hover:bg-[#12131C] border border-[rgba(212,175,90,0.25)] hover:border-[#D4AF5A] text-xs sm:text-sm font-semibold text-[#E5E3DC] hover:text-white transition inline-flex items-center gap-2 cursor-pointer"
                        >
                            <RotateCcw className="w-4 h-4" />
                            <span>Retry</span>
                        </button>
                    ) : (
                        <button
                            type="button"
                            onClick={handleGoBack}
                            className="px-5 py-2.5 rounded-xl bg-[#090A0F] hover:bg-[#12131C] border border-[rgba(212,175,90,0.25)] hover:border-[#D4AF5A] text-xs sm:text-sm font-semibold text-[#E5E3DC] hover:text-white transition inline-flex items-center gap-2 cursor-pointer"
                        >
                            <ArrowLeft className="w-4 h-4" />
                            <span>Go Back</span>
                        </button>
                    )}
                </div>
            </main>

            {/* Minimal Footer */}
            <footer className="w-full max-w-2xl pb-4 sm:pb-6 text-center text-xs text-[#55534E]">
                <p className="m-0">&copy; {new Date().getFullYear()} ArhiLikha</p>
            </footer>
        </div>
    );
}
