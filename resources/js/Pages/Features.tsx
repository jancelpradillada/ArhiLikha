import { Head, Link, usePage } from '@inertiajs/react';
import { LandingFeature } from '@/types';
import MarketingLayout from '@/Layouts/MarketingLayout';
import { ShoppingCart, Settings, Sparkles, File, Heart } from 'lucide-react';

interface FeaturesProps {
    features: LandingFeature[];
}

const steps = [
    {
        step: "01",
        icon: <ShoppingCart className="inline-block w-5 h-5 mr-1 align-text-bottom" />,
        title: "Order Your Card",
        desc: 'Choose your card type — Personal or Business. We design your custom NFC card in Canva to match your brand, then ship it straight to your door.',
    },
    {
        step: "02",
        icon: <Settings className="inline-block w-5 h-5 mr-1 align-text-bottom" />,
        title: "Build Your Profile",
        desc: 'Set up your digital profile in minutes. Add your photo, links, portfolio, payment QR codes, and lead form — all from one intuitive dashboard.',
    },
    {
        step: "03",
        icon: <Sparkles className="inline-block w-5 h-5 mr-1 align-text-bottom" />,
        title: "Tap & Impress",
        desc: 'Hand your card, they tap, your full digital presence loads instantly. No app, no waiting — just a premium first impression every single time.',
    },
];

export default function Features({ features }: FeaturesProps) {
    const { auth } = usePage<any>().props;
    const getCardLink = route('dashboard.card-orders');

    return (
        <MarketingLayout activePage="features">
            <Head title="Features — ArhiLikha Smart NFC Cards" />

            {/* ── PAGE HERO ─────────────────────────────────────────────── */}
            <section className="relative pt-28 sm:pt-40 pb-20 sm:pb-24 px-6 overflow-hidden">
                <div className="absolute top-1/3 left-1/4 w-96 h-96 bg-violet-600/15 rounded-full blur-3xl pointer-events-none" />
                <div className="absolute bottom-0 right-1/4 w-72 h-72 bg-pink-600/10 rounded-full blur-3xl pointer-events-none" />

                <div className="max-w-4xl mx-auto text-center relative">
                    <div className="inline-flex items-center gap-2 glass rounded-full px-4 py-2 text-xs sm:text-sm text-violet-300 mb-6 sm:mb-8 fade-up">
                        <span className="w-2 h-2 rounded-full bg-violet-400 animate-pulse" />
                        Everything you need to stand out
                    </div>
                    <h1 className="text-4xl sm:text-5xl lg:text-7xl font-black leading-tight sm:leading-none mb-6 fade-up stagger-1">
                        Features built for<br />
                        <span className="gradient-text">modern professionals</span>
                    </h1>
                    <p className="text-base sm:text-xl text-white/55 leading-relaxed max-w-2xl mx-auto mb-8 sm:mb-10 fade-up stagger-2">
                        Every feature in ArhiLikha is intentionally designed to make your first impression unforgettable — and every follow-up interaction count.
                    </p>
                    <div className="flex flex-wrap justify-center gap-4 fade-up stagger-3">
                        <Link
                            href={getCardLink}
                            className="bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 text-white px-8 py-4 rounded-2xl font-bold text-lg transition-all shadow-2xl shadow-violet-500/30 hover:shadow-violet-500/50 hover:-translate-y-1"
                        >
                            Get Your Card →
                        </Link>
                        <Link
                            href="/pricing"
                            className="glass hover:glass-strong text-white px-8 py-4 rounded-2xl font-semibold text-lg transition-all hover:-translate-y-1"
                        >
                            View Pricing
                        </Link>
                    </div>
                </div>
            </section>

            {/* ── FEATURES GRID ─────────────────────────────────────────── */}
            {features.length > 0 && (
                <section className="py-20 px-6">
                    <div className="max-w-7xl mx-auto">
                        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-7">
                            {features.map((f, i) => (
                                <div
                                    key={f.id}
                                    className={`glass rounded-3xl p-8 card-hover stagger-${Math.min(i + 1, 6)} fade-up flex flex-col`}
                                    style={{ boxShadow: '0 0 0 1px rgba(255,255,255,0.06), inset 0 1px 0 rgba(255,255,255,0.08)' }}
                                >
                                    {/* Icon */}
                                    <div
                                        className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${f.gradient} flex items-center justify-center text-3xl mb-6 shadow-xl`}
                                        style={f.glow_color ? { boxShadow: `0 8px 24px ${f.glow_color}` } : {}}
                                    >
                                        {f.icon}
                                    </div>

                                    {/* Title + tagline */}
                                    <div className="mb-3">
                                        <h2 className="font-black text-xl mb-1">{f.title}</h2>
                                        {f.tagline && (
                                            <div className="text-xs font-semibold text-violet-400 uppercase tracking-widest">{f.tagline}</div>
                                        )}
                                    </div>

                                    {/* Description */}
                                    <p className="text-white/55 text-sm leading-relaxed mb-6 flex-1">{f.description}</p>

                                    {/* Perks */}
                                    {f.perks && f.perks.length > 0 && (
                                        <ul className="space-y-2">
                                            {f.perks.map(perk => (
                                                <li key={perk} className="flex items-center gap-2 text-xs text-white/70">
                                                    <span className="w-4 h-4 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400 text-xs flex-shrink-0">✓</span>
                                                    {perk}
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {/* ── VS PAPER CARDS ────────────────────────────────────────── */}
            <section className="py-16 px-6">
                <div className="max-w-3xl mx-auto">
                    <div className="glass rounded-3xl p-8 md:p-12">
                        <div className="text-center mb-10">
                            <h2 className="text-3xl font-black mb-3">
                                ArhiLikha vs <span className="gradient-text">Paper Cards</span>
                            </h2>
                            <p className="text-white/50">Why professionals are making the switch.</p>
                        </div>
                        <div className="grid md:grid-cols-2 gap-6">
                            {/* Paper card column */}
                            <div className="rounded-2xl p-6" style={{ background: 'rgba(239,68,68,0.06)', border: "1px solid rgba(239,68,68,0.15)" }}>
                                <div className="text-2xl mb-3"><File className="inline-block w-5 h-5 mr-1 align-text-bottom" /></div>
                                <div className="font-bold text-lg mb-4 text-red-300">Paper Business Card</div>
                                <ul className="space-y-3 text-sm text-white/60">
                                    {["Gets lost or forgotten', 'Info becomes outdated', 'No analytics or tracking', 'Zero lead capture', 'One-time use only', 'Environmentally wasteful"].map(item => (
                                        <li key={item} className="flex items-center gap-2">
                                            <span className="text-red-400/80">✕</span> {item}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                            {/* ArhiLikha column */}
                            <div className="rounded-2xl p-6" style={{ background: 'rgba(139,92,246,0.08)', border: "1px solid rgba(139,92,246,0.2)" }}>
                                <div className="text-2xl mb-3"><Heart className="inline-block w-5 h-5 mr-1 align-text-bottom" /></div>
                                <div className="font-bold text-lg mb-4 text-violet-300">ArhiLikha NFC Card</div>
                                <ul className="space-y-3 text-sm text-white/80">
                                    {["Always on your person', 'Update anytime, instantly', 'Full analytics dashboard', 'Built-in lead capture', 'Unlimited uses forever', 'One card, zero waste"].map(item => (
                                        <li key={item} className="flex items-center gap-2">
                                            <span className="text-emerald-400">✓</span> {item}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ── HOW IT WORKS ──────────────────────────────────────────── */}
            <section className="py-24 px-6">
                <div className="max-w-5xl mx-auto">
                    <div className="text-center mb-16">
                        <div className="inline-flex items-center gap-2 glass rounded-full px-4 py-2 text-sm text-violet-300 mb-6">
                            ✦ Simple Setup
                        </div>
                        <h2 className="text-4xl lg:text-5xl font-black mb-4">
                            Live in under <span className="gradient-text">5 minutes</span>
                        </h2>
                        <p className="text-white/50 text-lg">Three steps from zero to pro.</p>
                    </div>

                    <div className="grid md:grid-cols-3 gap-8">
                        {steps.map(({ step, icon, title, desc }) => (
                            <div key={step} className="relative glass rounded-3xl p-8 card-hover">
                                <div className="text-8xl font-black text-white/[0.04] absolute top-4 right-5 select-none leading-none">{step}</div>
                                <div className="text-4xl mb-4">{icon}</div>
                                <div className="text-violet-400 font-mono text-sm font-bold mb-3">{step}</div>
                                <h3 className="font-black text-xl mb-3">{title}</h3>
                                <p className="text-white/50 text-sm leading-relaxed">{desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── CTA BANNER ────────────────────────────────────────────── */}
            <section className="py-20 px-6">
                <div className="max-w-4xl mx-auto">
                    <div
                        className="relative rounded-3xl overflow-hidden p-14 text-center"
                        style={{ background: 'linear-gradient(135deg, #4c1d95, #7c3aed, #be185d)' }}
                    >
                        <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(circle at 30% 50%, white 0%, transparent 60%)' }} />
                        <div className="relative">
                            <h2 className="text-4xl lg:text-5xl font-black mb-4">
                                Ready to upgrade your<br />networking game?
                            </h2>
                            <p className="text-white/70 text-lg mb-8">
                                Join 2,800+ professionals who've left paper cards behind forever.
                            </p>
                            <div className="flex flex-wrap justify-center gap-4">
                                <Link
                                    href={getCardLink}
                                    className="inline-block bg-white text-violet-700 px-10 py-4 rounded-2xl font-black text-lg hover:bg-violet-50 transition-all hover:-translate-y-1 shadow-2xl"
                                >
                                    Get Started Free →
                                </Link>
                                <Link
                                    href="/pricing"
                                    className="inline-block glass text-white px-8 py-4 rounded-2xl font-semibold text-lg hover:-translate-y-1 transition-all"
                                >
                                    View Pricing
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </MarketingLayout>
    );
}
