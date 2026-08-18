import { Head, Link, usePage } from '@inertiajs/react';
import { useState, useEffect, useRef } from 'react';
import MarketingLayout from '@/Layouts/MarketingLayout';
import { SmartphoneNfc, Users, Store, Link as LinkIcon, Mail, Smartphone, Save, CreditCard, Flame } from 'lucide-react';
import { motion } from 'framer-motion';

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

const featureTeasers = [
    { icon: <SmartphoneNfc className="inline-block w-5 h-5 mr-1 align-text-bottom" />, title: 'NFC Tap & Share',    desc: 'One tap — no app needed.',           gradient: 'from-violet-500 to-purple-600' },
    { icon: <Users className="inline-block w-5 h-5 mr-1 align-text-bottom" />, title: 'Team Management',     desc: 'Manage and scale your team accounts.', gradient: 'from-rose-500 to-pink-600' },
    { icon: <Store className="inline-block w-5 h-5 mr-1 align-text-bottom" />, title: 'Storefront',          desc: 'A premium profile for your business.',gradient: 'from-indigo-500 to-violet-600' },
];

export default function Welcome({ promotions, pageContent = {} }: { promotions: any[], pageContent?: any }) {
    const { ref: statsRef, inView: statsVisible } = useInView(0.3);
    const cards = useCounter(2800,  2200, statsVisible);
    const scans = useCounter(120000, 2200, statsVisible);
    const leads = useCounter(45000,  2200, statsVisible);
    
    const { auth } = usePage<any>().props;
    const getCardLink = route("dashboard.card-orders");

    return (
        <MarketingLayout activePage="home">
            <Head title="ArhiLikha — Smart NFC Business Cards" />

            {/* ── HERO ────────────────────────────────────────────────── */}
            <section className="relative min-h-screen flex items-center pt-28 sm:pt-36 pb-20 sm:pb-32 overflow-hidden">
                {/* Decorative blobs */}
                <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-violet-600/20 rounded-full blur-3xl pointer-events-none" />
                <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-pink-600/15 rounded-full blur-3xl pointer-events-none" />

                <div className="max-w-7xl mx-auto px-6 grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
                    {/* Left: copy */}
                    <div>
                        <div className="inline-flex items-center gap-2 glass rounded-full px-4 py-2 text-xs sm:text-sm text-violet-300 mb-6 sm:mb-8 fade-up">
                            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                            NFC · Digital Identity · Lead Management
                        </div>
                        <h1 className="text-4xl sm:text-5xl lg:text-7xl font-black leading-tight sm:leading-none mb-6 fade-up stagger-1">
                            Your identity,<br />
                            <span className="gradient-text">one tap away.</span>
                        </h1>
                        <p className="text-base sm:text-lg text-white/60 leading-relaxed mb-8 sm:mb-10 max-w-lg fade-up stagger-2">
                            ArhiLikha turns a physical NFC card into a living digital profile — complete with portfolio, lead capture, bank QR vault, and real-time analytics.
                        </p>
                        <div className="flex flex-col sm:flex-row flex-wrap gap-4 fade-up stagger-3">
                            <Link
                                href={getCardLink}
                                className="bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 text-white px-8 py-4 rounded-2xl font-bold text-base sm:text-lg transition-all shadow-2xl shadow-violet-500/30 hover:shadow-violet-500/50 hover:-translate-y-1 text-center"
                            >
                                Get Your Card →
                            </Link>
                            <Link
                                href="/features"
                                className="glass hover:glass-strong text-white px-8 py-4 rounded-2xl font-semibold text-base sm:text-lg transition-all hover:-translate-y-1 text-center"
                            >
                                See How It Works
                            </Link>
                        </div>
                        <div ref={statsRef} className="mt-10 sm:mt-12 grid grid-cols-3 gap-2 sm:gap-6 items-center fade-up stagger-4 max-w-lg">
                            <div className="text-center sm:text-left">
                                <div className="text-xl sm:text-3xl font-black text-white">{cards.toLocaleString()}+</div>
                                <div className="text-xs sm:text-sm text-white/50 mt-0.5">Active Cards</div>
                            </div>
                            <div className="text-center sm:text-left border-x border-white/10 px-2 sm:px-4">
                                <div className="text-xl sm:text-3xl font-black text-white">{Math.floor(scans / 1000)}K+</div>
                                <div className="text-xs sm:text-sm text-white/50 mt-0.5">Profile Scans</div>
                            </div>
                            <div className="text-center sm:text-left">
                                <div className="text-xl sm:text-3xl font-black text-white">{Math.floor(leads / 1000)}K+</div>
                                <div className="text-xs sm:text-sm text-white/50 mt-0.5">Leads Captured</div>
                            </div>
                        </div>
                    </div>

                    {/* Right: NFC card mockup */}
                    <div className="flex justify-center lg:justify-end fade-up stagger-2 w-full">
                        <div className="relative float w-full max-w-sm flex justify-center">
                            <div className="absolute -inset-8 bg-gradient-to-r from-violet-600/30 to-pink-600/20 rounded-3xl blur-2xl" />
                            <div className="nfc-card w-full max-w-sm sm:w-80 pulse-glow relative">
                                <div className="flex items-center justify-between mb-6">
                                    <div className="text-xs text-white/40 font-mono tracking-widest">ARHILIKHA</div>
                                    <div className="flex gap-1">
                                        <div className="w-2 h-2 rounded-full bg-violet-400/60" />
                                        <div className="w-2 h-2 rounded-full bg-pink-400/60" />
                                        <div className="w-2 h-2 rounded-full bg-amber-400/60" />
                                    </div>
                                </div>
                                <div className="flex items-center gap-4 mb-6">
                                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-400 to-purple-600 flex items-center justify-center text-2xl font-black">J</div>
                                    <div>
                                        <div className="font-bold text-xl">Juan dela Cruz</div>
                                        <div className="text-white/50 text-sm">Product Designer</div>
                                        <div className="text-violet-400 text-xs mt-0.5">arhilikha.com/p/juan</div>
                                    </div>
                                </div>
                                <div className="grid grid-cols-3 gap-2 mb-4">
                                    {[<><LinkIcon className="inline-block w-5 h-5 mr-1 align-text-bottom" /> Website</>, <><Mail className="inline-block w-5 h-5 mr-1 align-text-bottom" /> Email</>, <><Smartphone className="inline-block w-5 h-5 mr-1 align-text-bottom" /> Phone</>].map((item, i) => (
                                        <div key={i} className="bg-white/5 rounded-xl p-2 text-center text-xs text-white/60">{item}</div>
                                    ))}
                                </div>
                                <div className="flex gap-2">
                                    <div className="flex-1 bg-violet-500/20 border border-violet-500/30 rounded-xl py-2 text-center text-xs text-violet-300 font-semibold"><Save className="inline-block w-5 h-5 mr-1 align-text-bottom" /> Save Contact</div>
                                    <div className="flex-1 bg-pink-500/20 border border-pink-500/30 rounded-xl py-2 text-center text-xs text-pink-300 font-semibold"><CreditCard className="inline-block w-5 h-5 mr-1 align-text-bottom" /> Pay</div>
                                </div>
                                <div className="mt-4 flex items-center justify-between text-xs text-white/20">
                                    <span>NFC • ACTIVE</span>
                                    <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-emerald-400" /> Online</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ── ANIMATED STATS ──────────────────────────────────────── */}
            <section ref={statsRef} className="py-16 border-y border-white/5">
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
                            <div className="text-white/50 text-sm">{label}</div>
                        </div>
                    ))}
                </div>
            </section>

            {/* ── FEATURE TEASER ──────────────────────────────────────── */}
            <section className="py-28 px-6">
                <div className="max-w-7xl mx-auto">
                    <div className="text-center mb-16">
                        <div className="inline-flex items-center gap-2 glass rounded-full px-4 py-2 text-sm text-violet-300 mb-6">
                            ✦ Packed with features
                        </div>
                        <h2 className="text-4xl lg:text-5xl font-black mb-5">
                            Built for the modern<br /><span className="gradient-text">professional</span>
                        </h2>
                        <p className="text-white/50 max-w-xl mx-auto text-lg">
                            Every feature is designed to make your first impression unforgettable — and every interaction count.
                        </p>
                    </div>

                    {/* 3 teaser cards */}
                    <div className="grid md:grid-cols-3 gap-6 mb-12">
                        {featureTeasers.map((f, i) => (
                            <div key={f.title} className={`glass rounded-2xl p-7 card-hover stagger-${i + 1} fade-up`}>
                                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${f.gradient} flex items-center justify-center text-2xl mb-5 shadow-lg`}>
                                    {f.icon}
                                </div>
                                <h3 className="font-bold text-lg mb-2">{f.title}</h3>
                                <p className="text-white/50 text-sm leading-relaxed">{f.desc}</p>
                            </div>
                        ))}
                    </div>

                    {/* See all link */}
                    <div className="text-center">
                        <Link
                            href="/features"
                            className="inline-flex items-center gap-2 glass hover:glass-strong text-white px-8 py-4 rounded-2xl font-semibold text-lg transition-all hover:-translate-y-1"
                        >
                            See all 6 features →
                        </Link>
                    </div>
                </div>
            </section>

            {/* ── PRICING TEASER ──────────────────────────────────────── */}
            <section className="py-20 px-6 border-t border-white/5">
                <div className="max-w-4xl mx-auto text-center">
                    <div className="inline-flex items-center gap-2 glass rounded-full px-4 py-2 text-sm text-violet-300 mb-6">
                        ✦ Simple Pricing
                    </div>
                    <h2 className="text-4xl lg:text-5xl font-black mb-4">
                        <span className="gradient-text">One-Time Purchase.</span>
                    </h2>
                    <p className="text-white/50 text-lg mb-10">
                        Buy your smart card once and get lifetime system access. No hidden fees. No monthly subscriptions.
                    </p>
                    <div className="flex flex-wrap justify-center gap-4">
                        <Link
                            href="/pricing"
                            className="bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 text-white px-8 py-4 rounded-2xl font-bold text-lg transition-all shadow-2xl shadow-violet-500/30 hover:-translate-y-1"
                        >
                            Compare Plans →
                        </Link>
                        <Link
                            href="/offers"
                            className="glass hover:glass-strong text-white px-8 py-4 rounded-2xl font-semibold text-lg transition-all hover:-translate-y-1"
                        >
                            <Flame className="inline-block w-5 h-5 mr-1 align-text-bottom" /> See Current Offers
                        </Link>
                    </div>
                </div>
            </section>

            {/* ── CTA BANNER ──────────────────────────────────────────── */}
            <section className="py-24 px-6">
                <div className="max-w-4xl mx-auto">
                    <div
                        className="relative rounded-3xl overflow-hidden p-12 text-center"
                        style={{ background: "linear-gradient(135deg, #4c1d95, #7c3aed, #be185d)" }}
                    >
                        <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(circle at 30% 50%, white 0%, transparent 60%)' }} />
                        <div className="relative">
                            <h2 className="text-4xl lg:text-5xl font-black mb-4">
                                Ready to tap into<br />your potential?
                            </h2>
                            <p className="text-white/70 text-lg mb-8">
                                Purchase your physical smart ID once and get full lifetime access to the entire ArhiLikha system for FREE.
                            </p>
                            <Link
                                href={getCardLink}
                                className="inline-block bg-white text-violet-700 px-10 py-4 rounded-2xl font-black text-lg hover:bg-violet-50 transition-all hover:-translate-y-1 shadow-2xl"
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
