import { Head, Link, usePage } from '@inertiajs/react';
import { Promotion } from '@/types';
import MarketingLayout from '@/Layouts/MarketingLayout';
import { Flame, Gift, Lightbulb, Target, Handshake, Package, Zap } from 'lucide-react';

interface OffersProps {
    promotions: Promotion[];
    pageContent?: any;
}

const sanitizeHtml = (htmlStr: string) => {
    if (!htmlStr) return '';
    return htmlStr
        .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
        .replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, '')
        .replace(/<object\b[^<]*(?:(?!<\/object>)<[^<]*)*<\/object>/gi, '')
        .replace(/<embed\b[^<]*(?:(?!<\/embed>)<[^<]*)*<\/embed>/gi, '')
        .replace(/\bon\w+(\s*=\s*(?:'[^']*'|"[^"]*"|[^\s>]+))/gi, '')
        .replace(/javascript:/gi, '')
        .replace(/data:(?!image\/(png|jpe?g|webp|gif))/gi, '');
};

export default function Offers({ promotions, pageContent = {} }: OffersProps) {
    const { auth } = usePage<any>().props;
    const getCardLink = route("dashboard.card-orders");
    const heroTitle = sanitizeHtml(pageContent.offers_hero_title || 'Special <span className="gradient-text">Offers</span>');

    return (
        <MarketingLayout activePage="offers">
            <Head title="Special Offers — ArhiLikha Smart NFC Cards" />

            {/* ── PAGE HERO ─────────────────────────────────────────────── */}
            <section className="relative pt-28 sm:pt-40 pb-12 sm:pb-16 px-6 overflow-hidden">
                <div className="absolute top-1/3 left-1/3 w-96 h-96 bg-[#D4AF5A]/6 rounded-full blur-3xl pointer-events-none" />
                <div className="absolute bottom-0 right-1/4 w-72 h-72 bg-[#7C3AED]/5 rounded-full blur-3xl pointer-events-none" />

                <div className="max-w-3xl mx-auto text-center relative">
                    <div className="inline-flex items-center gap-2 bg-[#1B1B1F] border border-[#2A2A2F] rounded-full px-4 py-2 text-xs sm:text-sm text-[#F4D58D] mb-6 sm:mb-8 fade-up shadow-md">
                        <Flame className="inline-block w-4 h-4 mr-1 align-text-bottom text-[#D4AF5A]" /> Limited-Time Deals
                    </div>
                    <h1 className="text-4xl sm:text-5xl lg:text-7xl font-black leading-tight sm:leading-none mb-6 fade-up stagger-1 text-[#F8F7F2]" dangerouslySetInnerHTML={{ __html: heroTitle }} />
                    <p className="text-base sm:text-xl text-[#B5B1A8] leading-relaxed max-w-2xl mx-auto fade-up stagger-2">
                        {pageContent.offers_hero_desc || 'Exclusive deals, seasonal discounts, and bundles — curated for professionals who want the best at the best price.'}
                    </p>
                </div>
            </section>

            {/* ── PROMOTIONS GRID ───────────────────────────────────────── */}
            <section className="py-12 px-6 pb-28">
                <div className="max-w-7xl mx-auto">

                    {promotions.length > 0 ? (
                        <>
                            {/* Promo count badge */}
                            <div className="flex items-center justify-between mb-10">
                                <div className="flex items-center gap-3">
                                    <span className="w-2.5 h-2.5 rounded-full bg-[#34D399] animate-pulse" />
                                    <span className="text-[#B5B1A8] text-sm">
                                        <strong className="text-[#F8F7F2]">{promotions.length}</strong> active {promotions.length === 1 ? 'offer' : 'offers'} right now
                                    </span>
                                </div>
                            </div>

                            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-7">
                                {promotions.map((promo, i) => (
                                    <div
                                        key={promo.id}
                                        className={`bg-[#1B1B1F] border border-[#2A2A2F] rounded-3xl overflow-hidden card-hover stagger-${Math.min(i + 1, 6)} fade-up flex flex-col`}
                                    >
                                        {/* Promo image */}
                                        {promo.image_url ? (
                                            <div className="relative overflow-hidden h-52">
                                                <img
                                                    src={promo.image_url}
                                                    alt={promo.title}
                                                    className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                                                />
                                                {/* Gradient overlay */}
                                                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                                                <div className="absolute top-4 left-4">
                                                    <span className="bg-[#D4AF5A] text-[#0D0D0F] text-xs font-black px-3 py-1 rounded-full uppercase tracking-wide shadow-md">
                                                        <Flame className="inline-block w-4 h-4 mr-1 align-text-bottom text-[#0D0D0F]" /> Limited Offer
                                                    </span>
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="h-36 flex items-center justify-center relative overflow-hidden bg-gradient-to-br from-[#151518] to-[#222226]">
                                                <div className="text-5xl"><Gift className="inline-block w-8 h-8 text-[#D4AF5A]" /></div>
                                                <div className="absolute top-4 left-4">
                                                    <span className="bg-[#D4AF5A] text-[#0D0D0F] text-xs font-black px-3 py-1 rounded-full uppercase tracking-wide shadow-md">
                                                        <Flame className="inline-block w-4 h-4 mr-1 align-text-bottom text-[#0D0D0F]" /> Limited Offer
                                                    </span>
                                                </div>
                                            </div>
                                        )}

                                        {/* Promo content */}
                                        <div className="p-7 flex flex-col flex-1">
                                            <h2 className="font-black text-xl mb-3 leading-snug">{promo.title}</h2>
                                            {promo.description && (
                                                <p className="text-white/55 text-sm leading-relaxed mb-6 flex-1">{promo.description}</p>
                                            )}
                                            <div className="mt-auto flex items-center justify-between gap-3">
                                                {promo.call_to_action_link ? (
                                                    <a
                                                        href={promo.call_to_action_link}
                                                        className="inline-flex items-center gap-2 bg-gradient-to-r from-[#7C3AED] to-[#9333EA] hover:from-[#6D28D9] hover:to-[#7E22CE] text-white px-5 py-2.5 rounded-xl font-bold text-sm transition-all shadow-lg shadow-[#7C3AED]/35"
                                                    >
                                                        Claim Offer →
                                                    </a>
                                                ) : (
                                                    <Link
                                                        href={getCardLink}
                                                        className="inline-flex items-center gap-2 bg-gradient-to-r from-[#7C3AED] to-[#9333EA] hover:from-[#6D28D9] hover:to-[#7E22CE] text-white px-5 py-2.5 rounded-xl font-bold text-sm transition-all shadow-lg shadow-[#7C3AED]/35"
                                                    >
                                                        Get Started →
                                                    </Link>
                                                )}
                                                <span className="text-xs text-amber-400/70 font-semibold">While stocks last</span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </>
                    ) : (
                        /* ── EMPTY STATE ──────────────────────────────────── */
                        <div className="max-w-2xl mx-auto text-center py-20">
                            <div className="glass rounded-3xl p-16">
                                <div className="text-7xl mb-6"><Gift className="inline-block w-5 h-5 mr-1 align-text-bottom" /></div>
                                <h2 className="text-3xl font-black mb-4">
                                    No active offers <span className="gradient-text">right now</span>
                                </h2>
                                <p className="text-white/50 text-lg leading-relaxed mb-8">
                                    Our next promotion is just around the corner. Sign up to get notified the moment we launch a new deal — you won"t want to miss it.
                                </p>
                                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                                    <Link
                                        href={getCardLink}
                                        className="bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 text-white px-8 py-4 rounded-2xl font-bold transition-all shadow-2xl shadow-violet-500/30 hover:-translate-y-1"
                                    >
                                        Get Notified →
                                    </Link>
                                    <Link
                                        href="/pricing"
                                        className="glass hover:glass-strong text-white px-8 py-4 rounded-2xl font-semibold transition-all hover:-translate-y-1"
                                    >
                                        View Regular Pricing
                                    </Link>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </section>

            {/* ── WHY OFFERS SECTION (shown whether empty or not) ───────── */}
            <section className="py-16 px-6">
                <div className="max-w-5xl mx-auto">
                    <div className="glass rounded-3xl p-10 md:p-14">
                        <div className="grid md:grid-cols-2 gap-10 items-center">
                            <div>
                                <div className="inline-flex items-center gap-2 glass rounded-full px-4 py-2 text-sm text-amber-300 mb-6">
                                    <Lightbulb className="inline-block w-5 h-5 mr-1 align-text-bottom" /> Did you know?
                                </div>
                                <h2 className="text-3xl font-black mb-4">
                                    Members always get<br /><span className="gradient-text">first access</span>
                                </h2>
                                <p className="text-white/55 leading-relaxed mb-6">
                                    Registered ArhiLikha members are the first to hear about exclusive deals, seasonal promotions, and referral bonuses. Create a free account today to make sure you never miss out.
                                </p>
                                <Link
                                    href={getCardLink}
                                    className="inline-flex items-center gap-2 text-violet-400 hover:text-violet-300 font-semibold transition-colors"
                                >
                                    {auth.user ? 'Go to dashboard →' : 'Create free account →'}
                                </Link>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                {[
                                    { icon: <Target className="inline-block w-5 h-5 mr-1 align-text-bottom" />, label: "Seasonal discounts" },
                                    { icon: <Handshake className="inline-block w-5 h-5 mr-1 align-text-bottom" />, label: "Referral bonuses" },
                                    { icon: <Package className="inline-block w-5 h-5 mr-1 align-text-bottom" />, label: "Bundle deals" },
                                    { icon: <Zap className="inline-block w-5 h-5 mr-1 align-text-bottom" />, label: "Flash sales" },
                                ].map(item => (
                                    <div key={item.label} className="glass rounded-2xl p-5 text-center card-hover">
                                        <div className="text-3xl mb-2">{item.icon}</div>
                                        <div className="text-sm text-white/60 font-medium">{item.label}</div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </MarketingLayout>
    );
}
