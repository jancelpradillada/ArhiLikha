import { Head, Link, usePage } from '@inertiajs/react';
import { useState, useEffect, useRef } from 'react';
import MarketingLayout from '@/Layouts/MarketingLayout';
import { SmartphoneNfc, Users, Store, Link as LinkIcon, Mail, Smartphone, Save, CreditCard, Flame, Gift, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { LandingFeature, PricingPlan, Promotion } from '@/types';

// ── Animated counter hook ──────────────────────────────────────────────────
function useCounter(end: number, duration = 2000, trigger: boolean = false) {
    const [count, setCount] = useState(0);
    useEffect(() => {
        if (!trigger) return;
        let start = 0;
        const step = end / (duration / 16);
        const timer = setInterval(() => {
            start += step;
            if (start >= end) { setCount(end); clearInterval(timer); }
            else setCount(Math.floor(start));
        }, 16);
        return () => clearInterval(timer);
    }, [trigger, end, duration]);
    return count;
}

// ── Intersection observer hook ─────────────────────────────────────────────
function useInView(threshold = 0.1) {
    const ref = useRef<HTMLDivElement>(null);
    const [inView, setInView] = useState(false);
    useEffect(() => {
        const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setInView(true); }, { threshold });
        if (ref.current) obs.observe(ref.current);
        return () => obs.disconnect();
    }, [threshold]);
    return { ref, inView };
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

const featureTeasers = [
    { icon: <SmartphoneNfc className="inline-block w-5 h-5 mr-1 align-text-bottom text-[#7C3AED]" />, title: 'NFC Tap & Share',    desc: 'One tap — no app needed.',           gradient: 'from-[#7C3AED]/20 to-[#9B6DFF]/20 border border-[#7C3AED]/30' },
    { icon: <Users className="inline-block w-5 h-5 mr-1 align-text-bottom text-[#D4AF5A]" />, title: 'Team Management',     desc: 'Manage and scale your team accounts.', gradient: 'from-[#D4AF5A]/20 to-[#F4D58D]/20 border border-[rgba(212,175,90,0.35)]' },
    { icon: <Store className="inline-block w-5 h-5 mr-1 align-text-bottom text-[#8B5CF6]" />, title: 'Storefront',          desc: 'A premium profile for your business.',gradient: 'from-[#8B5CF6]/20 to-[#7C3AED]/20 border border-[#8B5CF6]/30' },
];

interface WelcomeProps {
    features?: LandingFeature[];
    plans?: PricingPlan[];
    promotions?: Promotion[];
    pageContent?: any;
}

export default function Welcome({ features = [], plans = [], promotions = [], pageContent = {} }: WelcomeProps) {
    const { ref: statsRef, inView: statsVisible } = useInView(0.3);
    const cards = useCounter(2800,  2200, statsVisible);
    const scans = useCounter(120000, 2200, statsVisible);
    const leads = useCounter(45000,  2200, statsVisible);
    
    const { auth } = usePage<any>().props;
    const getCardLink = route("dashboard.card-orders");

    const heroBadge = pageContent.landing_hero_badge || 'NFC · Digital Identity · Lead Management';
    const heroTitle = sanitizeHtml(pageContent.landing_hero_title || 'Your identity,<br /><span class="gradient-text">one tap away.</span>');
    const heroDesc  = pageContent.landing_hero_desc || 'ArhiLikha turns a physical NFC card into a living digital profile — complete with portfolio, lead capture, bank QR vault, and real-time analytics.';
    const pricingHeroTitle = sanitizeHtml(pageContent.pricing_hero_title || '<span class="gradient-text">One-Time Purchase.</span>');
    const pricingHeroDesc  = pageContent.pricing_hero_desc || 'Buy your smart card once and get lifetime system access. No hidden fees. No monthly subscriptions.';

    const displayFeatures = features.length > 0 ? features.slice(0, 3) : featureTeasers;

    return (
        <MarketingLayout activePage="home">
            <Head title="ArhiLikha — Smart NFC Business Cards" />

            {/* ── HERO ────────────────────────────────────────────────── */}
            <section className="relative min-h-screen flex items-center pt-28 sm:pt-36 pb-20 sm:pb-32 overflow-hidden">
                {/* Decorative subtle ambient glows */}
                <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#7C3AED]/10 rounded-full blur-3xl pointer-events-none" />
                <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-[#D4AF5A]/05 rounded-full blur-3xl pointer-events-none" />

                <div className="max-w-7xl mx-auto px-6 grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
                    {/* Left: copy */}
                    <div>
                        <div className="inline-flex items-center gap-2 bg-[#151518] border border-[#2A2A2F] rounded-full px-4 py-2 text-xs sm:text-sm text-[#D4AF5A] mb-6 sm:mb-8 fade-up shadow-md">
                            <span className="w-2 h-2 rounded-full bg-[#34D399] animate-pulse" />
                            {heroBadge}
                        </div>
                        <h1 className="text-4xl sm:text-5xl lg:text-7xl font-black leading-tight sm:leading-none mb-6 fade-up stagger-1 text-[#F8F7F2]" dangerouslySetInnerHTML={{ __html: heroTitle }} />
                        <p className="text-base sm:text-lg text-[#B5B1A8] leading-relaxed mb-8 sm:mb-10 max-w-lg fade-up stagger-2">
                            {heroDesc}
                        </p>
                        <div className="flex flex-col sm:flex-row flex-wrap gap-4 fade-up stagger-3">
                            <Link
                                href={getCardLink}
                                className="bg-[#D4AF5A] hover:bg-[#F4D58D] text-[#0D0D0F] px-8 py-4 rounded-xl font-bold text-base sm:text-lg transition-all shadow-[0_8px_25px_rgba(212,175,90,0.20)] hover:shadow-[0_12px_30px_rgba(212,175,90,0.30)] hover:-translate-y-1 text-center cursor-pointer"
                            >
                                Get Your Card →
                            </Link>
                            <Link
                                href="/features"
                                className="bg-transparent border border-[#3A3A40] hover:border-[rgba(212,175,90,0.50)] text-[#F8F7F2] hover:text-[#F4D58D] px-8 py-4 rounded-xl font-semibold text-base sm:text-lg transition-all hover:-translate-y-1 text-center"
                            >
                                See How It Works
                            </Link>
                        </div>
                        <div ref={statsRef} className="mt-10 sm:mt-12 grid grid-cols-3 gap-2 sm:gap-6 items-center fade-up stagger-4 max-w-lg">
                            <div className="text-center sm:text-left">
                                <div className="text-xl sm:text-3xl font-black text-[#F4D58D]">{cards.toLocaleString()}+</div>
                                <div className="text-xs sm:text-sm text-[#B5B1A8] mt-0.5">Active Cards</div>
                            </div>
                            <div className="text-center sm:text-left border-x border-[#2A2A2F] px-2 sm:px-4">
                                <div className="text-xl sm:text-3xl font-black text-[#F4D58D]">{Math.floor(scans / 1000)}K+</div>
                                <div className="text-xs sm:text-sm text-[#B5B1A8] mt-0.5">Profile Scans</div>
                            </div>
                            <div className="text-center sm:text-left">
                                <div className="text-xl sm:text-3xl font-black text-[#F4D58D]">{Math.floor(leads / 1000)}K+</div>
                                <div className="text-xs sm:text-sm text-[#B5B1A8] mt-0.5">Leads Captured</div>
                            </div>
                        </div>
                    </div>

                    {/* Right: NFC card mockup */}
                    <div className="flex justify-center lg:justify-end fade-up stagger-2 w-full">
                        <div className="relative float w-full max-w-sm flex justify-center">
                            <div className="absolute -inset-8 bg-gradient-to-r from-[#D4AF5A]/10 to-[#7C3AED]/10 rounded-3xl blur-2xl" />
                            <div className="nfc-card w-full max-w-sm sm:w-80 pulse-glow relative bg-[#151518] border border-[#303036] hover:border-[rgba(212,175,90,0.45)] transition-all rounded-2xl p-6 shadow-2xl">
                                <div className="flex items-center justify-between mb-6">
                                    <div className="text-xs text-[#D4AF5A] font-mono tracking-widest font-bold">ARHILIKHA</div>
                                    <div className="flex gap-1.5">
                                        <div className="w-2 h-2 rounded-full bg-[#7C3AED]" />
                                        <div className="w-2 h-2 rounded-full bg-[#9B6DFF]" />
                                        <div className="w-2 h-2 rounded-full bg-[#D4AF5A]" />
                                    </div>
                                </div>
                                <div className="flex items-center gap-4 mb-6">
                                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#7C3AED] to-[#5B21B6] border border-[rgba(212,175,90,0.35)] flex items-center justify-center text-2xl font-black text-white shadow-md">J</div>
                                    <div>
                                        <div className="font-bold text-xl text-[#F8F7F2]">Juan dela Cruz</div>
                                        <div className="text-[#B5B1A8] text-sm">Product Designer</div>
                                        <div className="text-[#D4AF5A] text-xs mt-0.5 font-medium">arhilikha.com/p/juan</div>
                                    </div>
                                </div>
                                <div className="grid grid-cols-3 gap-2 mb-4">
                                    {[<><LinkIcon className="inline-block w-4 h-4 mr-1 align-text-bottom text-[#D4AF5A]" /> Website</>, <><Mail className="inline-block w-4 h-4 mr-1 align-text-bottom text-[#7C3AED]" /> Email</>, <><Smartphone className="inline-block w-4 h-4 mr-1 align-text-bottom text-[#34D399]" /> Phone</>].map((item, i) => (
                                        <div key={i} className="bg-[#1B1B1F] border border-[#2A2A2F] rounded-xl p-2 text-center text-xs text-[#B5B1A8]">{item}</div>
                                    ))}
                                </div>
                                <div className="flex gap-2">
                                    <div className="flex-1 bg-gradient-to-r from-[#D4AF5A] to-[#F4D58D] text-[#0D0D0F] font-bold rounded-xl py-2 text-center text-xs shadow-md"><Save className="inline-block w-4 h-4 mr-1 align-text-bottom" /> Save Contact</div>
                                    <div className="flex-1 bg-[#222226] border border-[#303036] text-[#F8F7F2] font-semibold rounded-xl py-2 text-center text-xs"><CreditCard className="inline-block w-4 h-4 mr-1 align-text-bottom text-[#D4AF5A]" /> Pay</div>
                                </div>
                                <div className="mt-4 flex items-center justify-between text-xs text-[#77746D]">
                                    <span className="font-mono tracking-wider">NFC • ACTIVE</span>
                                    <span className="flex items-center gap-1.5 text-[#34D399] font-semibold"><span className="w-1.5 h-1.5 rounded-full bg-[#34D399] animate-pulse" /> Online</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ── ANIMATED STATS ──────────────────────────────────────── */}
            <section ref={statsRef} className="py-16 border-y border-[#2A2A2F]">
                <div className="max-w-5xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
                    {[
                        { value: cards,  suffix: '+', label: 'Active NFC Cards' },
                        { value: scans,  suffix: '+', label: 'Profile Scans' },
                        { value: leads,  suffix: '+', label: "Leads Captured" },
                    ].map(({ value, suffix, label }) => (
                        <div key={label}>
                            <div className="text-5xl font-black gradient-text mb-2">
                                {value.toLocaleString()}{suffix}
                            </div>
                            <div className="text-[#A9A9BA] text-sm">{label}</div>
                        </div>
                    ))}
                </div>
            </section>

            {/* ── FEATURE TEASER ──────────────────────────────────────── */}
            <section className="py-28 px-6">
                <div className="max-w-7xl mx-auto">
                    <div className="text-center mb-16">
                        <div className="inline-flex items-center gap-2 bg-[#101329] border border-[#272B48] rounded-full px-4 py-2 text-sm text-[#D4AF5A] mb-6">
                            ✦ Packed with features
                        </div>
                        <h2 className="text-4xl lg:text-5xl font-black mb-5 text-[#F8F7F2]">
                            Built for the modern<br /><span className="gradient-text">professional</span>
                        </h2>
                        <p className="text-[#A9A9BA] max-w-xl mx-auto text-lg">
                            Every feature is designed to make your first impression unforgettable — and every interaction count.
                        </p>
                    </div>

                    {/* Dynamic feature cards */}
                    <div className="grid md:grid-cols-3 gap-6 mb-12">
                        {displayFeatures.map((f: any, i) => (
                            <div key={f.id || f.title} className={`bg-[#1B1B1F] rounded-2xl p-7 card-hover stagger-${i + 1} fade-up flex flex-col justify-between border border-[#2A2A2F]`}>
                                <div>
                                    <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${f.gradient || 'from-[#7C3AED]/20 to-[#5B21B6]/20 border border-[rgba(124,58,237,0.30)]'} flex items-center justify-center text-2xl mb-5 shadow-lg`}>
                                        {f.icon}
                                    </div>
                                    <h3 className="font-bold text-lg mb-2 text-[#F8F7F2]">{f.title}</h3>
                                    <p className="text-[#B5B1A8] text-sm leading-relaxed mb-4">{f.desc || f.description}</p>
                                </div>
                                {f.perks && f.perks.length > 0 && (
                                    <div className="flex flex-wrap gap-1.5 mt-auto pt-2">
                                        {f.perks.slice(0, 2).map((perk: string) => (
                                            <span key={perk} className="text-[11px] font-semibold text-[#F4D58D] bg-[#151518] border border-[rgba(212,175,90,0.35)] px-2 py-0.5 rounded-md">
                                                ✓ {perk}
                                            </span>
                                        ))}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>

                    {/* See all link */}
                    <div className="text-center">
                        <Link
                            href="/features"
                            className="inline-flex items-center gap-2 bg-transparent border border-[#3A3A40] hover:border-[rgba(212,175,90,0.50)] text-[#F8F7F2] hover:text-[#F4D58D] px-8 py-4 rounded-xl font-semibold text-lg transition-all hover:-translate-y-1"
                        >
                            See all {features.length > 0 ? features.length : 7} features →
                        </Link>
                    </div>
                </div>
            </section>

            {/* ── PRICING TEASER ──────────────────────────────────────── */}
            <section className="py-20 px-6 border-t border-[#2A2A2F]">
                <div className="max-w-4xl mx-auto text-center">
                    <div className="inline-flex items-center gap-2 bg-[#151518] border border-[#2A2A2F] rounded-full px-4 py-2 text-sm text-[#D4AF5A] mb-6">
                        ✦ Simple Pricing
                    </div>
                    <h2 className="text-4xl lg:text-5xl font-black mb-4 text-[#F8F7F2]" dangerouslySetInnerHTML={{ __html: pricingHeroTitle }} />
                    <p className="text-[#B5B1A8] text-lg mb-8 max-w-xl mx-auto">
                        {pricingHeroDesc}
                    </p>

                    {/* Dynamic plan preview cards if plans exist */}
                    {plans.length > 0 && (
                        <div className="grid sm:grid-cols-2 gap-4 max-w-lg mx-auto mb-10 text-left">
                            {plans.map((p) => (
                                <div key={p.id} className={`bg-[#1B1B1F] rounded-2xl p-5 border ${p.is_highlighted ? 'border-[#D4AF5A] shadow-[0_0_25px_rgba(212,175,90,0.25)]' : 'border-[#2A2A2F]'}`}>
                                    <div className="flex items-center justify-between mb-2">
                                        <span className="font-bold text-[#F8F7F2] text-base">{p.tier}</span>
                                        {p.badge && (
                                            <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-gradient-to-r from-[#D4AF5A] to-[#F4D58D] text-[#0D0D0F]">
                                                {p.badge}
                                            </span>
                                        )}
                                    </div>
                                    <div className="text-2xl font-black text-[#F8F7F2] mb-1">
                                        {p.price} <span className="text-xs text-[#B5B1A8] font-normal">{p.period}</span>
                                    </div>
                                    {p.tagline && <p className="text-xs text-[#B5B1A8] line-clamp-1">{p.tagline}</p>}
                                </div>
                            ))}
                        </div>
                    )}

                    <div className="flex flex-wrap justify-center gap-4">
                        <Link
                            href="/pricing"
                            className="bg-[#D4AF5A] hover:bg-[#F4D58D] text-[#0D0D0F] px-8 py-4 rounded-xl font-bold text-lg transition-all shadow-[0_8px_25px_rgba(212,175,90,0.20)] hover:shadow-[0_12px_30px_rgba(212,175,90,0.30)] hover:-translate-y-1 cursor-pointer"
                        >
                            Compare Plans →
                        </Link>
                        <Link
                            href="/offers"
                            className="bg-transparent border border-[#3A3A40] hover:border-[rgba(212,175,90,0.50)] text-[#F8F7F2] hover:text-[#F4D58D] px-8 py-4 rounded-xl font-semibold text-lg transition-all hover:-translate-y-1"
                        >
                            <Flame className="inline-block w-5 h-5 mr-1 align-text-bottom text-[#D4AF5A]" /> See Current Offers
                        </Link>
                    </div>
                </div>
            </section>

            {/* ── ACTIVE OFFERS & PROMOTIONS ─────────────────────────── */}
            {promotions.length > 0 && (
                <section className="py-20 px-6 border-t border-[#2A2A2F] relative overflow-hidden">
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-[#D4AF5A]/5 rounded-full blur-3xl pointer-events-none" />
                    <div className="max-w-7xl mx-auto relative">
                        <div className="text-center mb-12">
                            <div className="inline-flex items-center gap-2 bg-[#1B1B1F] border border-[#2A2A2F] rounded-full px-4 py-2 text-sm text-[#F4D58D] mb-4">
                                <Flame className="w-4 h-4 text-[#D4AF5A]" /> Limited-Time Deals
                            </div>
                            <h2 className="text-3xl lg:text-4xl font-black mb-3 text-[#F8F7F2]">
                                Special <span className="gradient-text">Offers</span>
                            </h2>
                            <p className="text-[#B5B1A8] max-w-xl mx-auto text-base">
                                Don't miss out on exclusive seasonal discounts and bundled deals for your smart card.
                            </p>
                        </div>

                        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {promotions.slice(0, 3).map((promo) => (
                                <div key={promo.id} className="bg-[#1B1B1F] rounded-2xl overflow-hidden card-hover flex flex-col border border-[#2A2A2F] hover:border-[rgba(212,175,90,0.35)] transition-all">
                                    {promo.image_url ? (
                                        <div className="h-44 w-full overflow-hidden relative">
                                            <img src={promo.image_url} alt={promo.title} className="w-full h-full object-cover transition-transform duration-500 hover:scale-105" />
                                            <div className="absolute top-3 left-3 bg-[#D4AF5A] text-[#0D0D0F] text-xs font-black px-2.5 py-1 rounded-full uppercase tracking-wider flex items-center gap-1 shadow-md">
                                                <Flame className="w-3 h-3" /> Offer
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="h-32 flex items-center justify-center bg-gradient-to-br from-[#151518] to-[#222226] relative">
                                            <Gift className="w-10 h-10 text-[#D4AF5A]" />
                                            <div className="absolute top-3 left-3 bg-[#D4AF5A] text-[#0D0D0F] text-xs font-black px-2.5 py-1 rounded-full uppercase tracking-wider flex items-center gap-1 shadow-md">
                                                <Flame className="w-3 h-3" /> Offer
                                            </div>
                                        </div>
                                    )}
                                    <div className="p-6 flex-1 flex flex-col justify-between">
                                        <div>
                                            <h3 className="font-bold text-lg mb-2 text-[#F8F7F2]">{promo.title}</h3>
                                            {promo.description && <p className="text-[#B5B1A8] text-sm line-clamp-2 mb-4">{promo.description}</p>}
                                        </div>
                                        {promo.call_to_action_link && (
                                            <Link href={promo.call_to_action_link} className="inline-flex items-center gap-1.5 text-xs font-bold text-[#D4AF5A] hover:text-[#F4D58D] mt-2">
                                                Claim Offer <ArrowRight className="w-3.5 h-3.5" />
                                            </Link>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>

                        {promotions.length > 3 && (
                            <div className="text-center mt-8">
                                <Link href="/offers" className="inline-flex items-center gap-2 text-sm font-bold text-[#D4AF5A] hover:text-[#F4D58D]">
                                    View all {promotions.length} offers →
                                </Link>
                            </div>
                        )}
                    </div>
                </section>
            )}

            {/* ── CTA BANNER ──────────────────────────────────────────── */}
            <section className="py-24 px-6">
                <div className="max-w-4xl mx-auto">
                    <div
                        className="relative rounded-3xl overflow-hidden p-12 text-center border border-[#2A2A2F] shadow-2xl bg-gradient-to-br from-[#151518] via-[#1B1B1F] to-[#151518]"
                    >
                        <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle at 30% 50%, rgba(212,175,90,0.15) 0%, transparent 60%)' }} />
                        <div className="relative">
                            <h2 className="text-4xl lg:text-5xl font-black mb-4 text-[#F8F7F2]">
                                Ready to tap into<br />your potential?
                            </h2>
                            <p className="text-[#B5B1A8] text-lg mb-8">
                                Purchase your physical smart ID once and get full lifetime access to the entire ArhiLikha system for FREE.
                            </p>
                            <Link
                                href={getCardLink}
                                className="inline-block bg-[#D4AF5A] hover:bg-[#F4D58D] text-[#0D0D0F] px-10 py-4 rounded-xl font-bold text-lg transition-all hover:-translate-y-1 shadow-[0_8px_25px_rgba(212,175,90,0.20)] hover:shadow-[0_12px_30px_rgba(212,175,90,0.30)] cursor-pointer"
                            >
                                Order Your Card Today →
                            </Link>
                        </div>
                    </div>
                </div>
            </section>
        </MarketingLayout>
    );
}
