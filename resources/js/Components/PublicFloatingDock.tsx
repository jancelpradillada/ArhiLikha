import React from 'react';
import { Link } from '@inertiajs/react';
import { motion } from 'framer-motion';
import { User, ShoppingBag, FolderOpen } from 'lucide-react';

export interface PublicFloatingDockProps {
    username: string;
    activeTab: 'profile' | 'store' | 'portfolio';
    showStore?: boolean;
    showPortfolio?: boolean;
    productsCount?: number;
    theme?: 'dark' | 'light';
    visible?: boolean;
    onSelectProfile?: () => void;
    onSelectStore?: () => void;
    onSelectPortfolio?: () => void;
    storeHref?: string;
}

export default function PublicFloatingDock({
    username,
    activeTab,
    showStore = false,
    showPortfolio = true,
    productsCount = 0,
    theme = 'dark',
    visible = true,
    onSelectProfile,
    onSelectStore,
    onSelectPortfolio,
    storeHref,
}: PublicFloatingDockProps) {
    const isDark = theme === 'dark';

    const baseItemClasses =
        'relative flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 rounded-full text-[13px] whitespace-nowrap cursor-pointer transition-all duration-200 select-none no-underline';

    const getItemClasses = (isActive: boolean) =>
        `${baseItemClasses} ${
            isActive
                ? isDark
                    ? 'text-[#F8F7F2] font-extrabold'
                    : 'text-[#17171A] font-extrabold'
                : isDark
                    ? 'text-[#8A867C] hover:text-[#F8F7F2] font-bold'
                    : 'text-[#6F6B63] hover:text-[#17171A] font-bold'
        }`;

    const activeIndicator = (
        <motion.div
            layoutId="public-dock-indicator"
            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            className={`absolute inset-0 rounded-full -z-10 border ${
                isDark
                    ? 'bg-gradient-to-br from-[#D4AF5A]/22 to-[#D4AF5A]/10 border-[#D4AF5A] shadow-[inset_0_1px_1px_rgba(212,175,90,0.35),0_2px_12px_rgba(212,175,90,0.25)]'
                    : 'bg-[#D4AF5A]/14 border-[#C9A227] shadow-[inset_0_1px_1px_rgba(255,255,255,0.9),0_2px_10px_rgba(212,175,90,0.22)]'
            }`}
        >
            <span className="absolute top-1.5 right-2 w-1.5 h-1.5 rounded-full bg-[#D4AF5A]" />
        </motion.div>
    );

    const profileContent = (
        <>
            <User className={`w-4 h-4 shrink-0 ${activeTab === 'profile' ? 'text-[#D4AF5A]' : ''}`} />
            <span>Profile</span>
            {activeTab === 'profile' && activeIndicator}
        </>
    );

    const storeContent = (
        <>
            <ShoppingBag className={`w-4 h-4 shrink-0 ${activeTab === 'store' ? 'text-[#D4AF5A]' : ''}`} />
            <span className="inline-flex items-center">
                Store
                {productsCount > 0 && (
                    <span
                        className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ml-1.5 border ${
                            isDark
                                ? 'bg-[#1B1B1F] text-[#D4AF5A] border-[#2A2A2F]'
                                : 'bg-[#F8F6F1] text-[#8A6D24] border-[#E5E1D8]'
                        }`}
                    >
                        {productsCount}
                    </span>
                )}
            </span>
            {activeTab === 'store' && activeIndicator}
        </>
    );

    const portfolioContent = (
        <>
            <FolderOpen className={`w-4 h-4 shrink-0 ${activeTab === 'portfolio' ? 'text-[#D4AF5A]' : ''}`} />
            <span>Portfolio</span>
            {activeTab === 'portfolio' && activeIndicator}
        </>
    );

    return (
        <motion.nav
            initial={{ y: 100, opacity: 0, x: '-50%' }}
            animate={{ y: visible ? 0 : 100, opacity: visible ? 1 : 0, x: '-50%' }}
            transition={{ duration: 0.28, ease: 'easeOut' }}
            aria-label="Public Navigation Dock"
            className={`fixed bottom-5 left-1/2 z-[100] flex items-center gap-1 p-1.5 rounded-full backdrop-blur-2xl border transition-colors ${
                isDark
                    ? 'bg-[#121216]/94 border-[#D4AF5A]/25 shadow-[0_18px_46px_rgba(0,0,0,0.65),0_0_24px_rgba(212,175,90,0.10),inset_0_1px_0_rgba(255,255,255,0.08)]'
                    : 'bg-white/95 border-[#D4AF5A]/30 shadow-[0_18px_44px_-10px_rgba(23,23,26,0.14),inset_0_1px_0_rgba(255,255,255,1)]'
            }`}
        >
            {/* 1. Profile */}
            {onSelectProfile ? (
                <button
                    type="button"
                    onClick={onSelectProfile}
                    className={getItemClasses(activeTab === 'profile')}
                    aria-current={activeTab === 'profile' ? 'page' : undefined}
                >
                    {profileContent}
                </button>
            ) : (
                <Link
                    href={`/p/${username}`}
                    className={getItemClasses(activeTab === 'profile')}
                    aria-current={activeTab === 'profile' ? 'page' : undefined}
                >
                    {profileContent}
                </Link>
            )}

            {/* 2. Store */}
            {showStore && (
                onSelectStore ? (
                    <button
                        type="button"
                        onClick={onSelectStore}
                        className={getItemClasses(activeTab === 'store')}
                        aria-current={activeTab === 'store' ? 'page' : undefined}
                    >
                        {storeContent}
                    </button>
                ) : (
                    <Link
                        href={storeHref || `/p/${username}?tab=store`}
                        className={getItemClasses(activeTab === 'store')}
                        aria-current={activeTab === 'store' ? 'page' : undefined}
                    >
                        {storeContent}
                    </Link>
                )
            )}

            {/* 3. Portfolio */}
            {showPortfolio && (
                onSelectPortfolio ? (
                    <button
                        type="button"
                        onClick={onSelectPortfolio}
                        className={getItemClasses(activeTab === 'portfolio')}
                        aria-current={activeTab === 'portfolio' ? 'page' : undefined}
                    >
                        {portfolioContent}
                    </button>
                ) : (
                    <Link
                        href={`/p/${username}/portfolio`}
                        className={getItemClasses(activeTab === 'portfolio')}
                        aria-current={activeTab === 'portfolio' ? 'page' : undefined}
                    >
                        {portfolioContent}
                    </Link>
                )
            )}
        </motion.nav>
    );
}
