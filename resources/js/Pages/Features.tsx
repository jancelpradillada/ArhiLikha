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
                <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[700px] h-[350px] bg-gradient-to-b from-[#7C3AED]/20 to-transparent rounded-full blur-[100px] pointer-events-none" />

                <div className="max-w-4xl mx-auto text-center relative">
                    <div className="inline-flex items-center gap-2 bg-[#151518] border border-[#2A2A2F] rounded-full px-4 py-2 text-xs sm:text-sm text-[#D4AF5A] mb-6 sm:mb-8 fade-up shadow-lg">
                        <span className="w-2 h-2 rounded-full bg-[#34D399] animate-pulse" />
                        Everything you need to stand out
                    </div>
                    <h1 className="text-4xl sm:text-5xl lg:text-7xl font-black leading-tight sm:leading-none mb-6 fade-up stagger-1 text-[#F8F7F2]">
                        Features built for<br />
                        <span className="gradient-text">modern professionals</span>
                    </h1>
                    <p className="text-base sm:text-xl text-[#B5B1A8] leading-relaxed max-w-2xl mx-auto mb-8 sm:mb-10 fade-up stagger-2">
                        Every feature in ArhiLikha is intentionally designed to make your first impression unforgettable — and every follow-up interaction count.
                    </p>
                    <div className="flex flex-wrap justify-center gap-4 fade-up stagger-3">
                        <Link
                            href={getCardLink}
                            className="bg-[#D4AF5A] hover:bg-[#F4D58D] text-[#0D0D0F] px-8 py-4 rounded-xl font-bold text-lg transition-all shadow-[0_8px_25px_rgba(212,175,90,0.20)] hover:shadow-[0_12px_30px_rgba(212,175,90,0.30)] hover:-translate-y-1 text-center cursor-pointer"
                        >
                            Get Your Card →
                        </Link>
                        <Link
                            href="/pricing"
                            className="bg-transparent border border-[#3A3A40] hover:border-[rgba(212,175,90,0.50)] text-[#F8F7F2] hover:text-[#F4D58D] px-8 py-4 rounded-xl font-semibold text-lg transition-all hover:-translate-y-1 text-center"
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
                                    className={`bg-[#1B1B1F] border border-[#2A2A2F] rounded-3xl p-8 card-hover stagger-${Math.min(i + 1, 6)} fade-up flex flex-col`}
                                >
                                    {/* Icon */}
                                    <div
                                        className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${f.gradient || 'from-[#7C3AED]/20 to-[#5B21B6]/20 border border-[rgba(124,58,237,0.30)]'} flex items-center justify-center text-3xl mb-6 shadow-xl`}
                                        style={f.glow_color ? { boxShadow: `0 8px 24px ${f.glow_color}` } : {}}
                                    >
                                        {f.icon}
                                    </div>

                                    {/* Title + tagline */}
                                    <div className="mb-3">
                                        <h2 className="font-black text-xl mb-1 text-[#F8F7F2]">{f.title}</h2>
                                        {f.tagline && (
                                            <div className="text-xs font-semibold text-[#F4D58D] uppercase tracking-widest">{f.tagline}</div>
                                        )}
                                    </div>

                                    {/* Description */}
                                    <p className="text-[#B5B1A8] text-sm leading-relaxed mb-6 flex-1">{f.description}</p>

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
                    <div className="bg-[#101329] border border-[#282B43] rounded-3xl p-8 md:p-12 shadow-2xl">
                        <div className="text-center mb-10">
                            <h2 className="text-3xl font-black mb-3 text-[#F8F7F2]">
                                ArhiLikha vs <span className="gradient-text">Paper Cards</span>
                            </h2>
                            <p className="text-[#A5A8BA]">Why professionals are making the switch.</p>
                        </div>
                        <div className="grid md:grid-cols-2 gap-6">
                            {/* Paper card column */}
                            <div className="rounded-2xl p-6 bg-[#080A18] border border-red-500/20">
                                <div className="text-2xl mb-3"><File className="inline-block w-5 h-5 mr-1 align-text-bottom text-red-400" /></div>
                                <div className="font-bold text-lg mb-4 text-red-300">Paper Business Card</div>
                                <ul className="space-y-3 text-sm text-[#A5A8BA]">
                                    {['Gets lost or forgotten', 'Info becomes outdated', 'No analytics or tracking', 'Zero lead capture', 'One-time use only', 'Environmentally wasteful'].map(item => (
                                        <li key={item} className="flex items-center gap-2">
                                            <span className="text-red-400 font-bold">✕</span> {item}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                            {/* ArhiLikha column */}
                            <div className="rounded-2xl p-6 bg-[#12172F] border border-[#7C3AED]/40 hover:border-[#D4AF6A]/50 transition-all shadow-lg shadow-[#7C3AED]/10">
                                <div className="text-2xl mb-3"><Heart className="inline-block w-5 h-5 mr-1 align-text-bottom text-[#D4AF6A]" /></div>
                                <div className="font-bold text-lg mb-4 text-[#F8F7F2]">ArhiLikha NFC Card</div>
                                <ul className="space-y-3 text-sm text-[#F8F7F2]">
                                    {['Always on your person', 'Update anytime, instantly', 'Full analytics dashboard', 'Built-in lead capture', 'Unlimited uses forever', 'One card, zero waste'].map(item => (
                                        <li key={item} className="flex items-center gap-2">
                                            <span className="text-[#10B981] font-bold">✓</span> {item}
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
                        className="relative rounded-3xl overflow-hidden p-14 text-center border border-[#7C3AED]/40 shadow-2xl"
                        style={{ background: 'linear-gradient(135deg, #101329 0%, #12172F 50%, #211A45 100%)' }}
                    >
                        <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(circle at 30% 50%, #7C3AED 0%, transparent 60%)' }} />
                        <div className="relative">
                            <h2 className="text-4xl lg:text-5xl font-black mb-4 text-[#F8F7F2]">
                                Ready to upgrade your<br />networking game?
                            </h2>
                            <p className="text-[#A5A8BA] text-lg mb-8">
                                Join 2,800+ professionals who've left paper cards behind forever.
                            </p>
                            <div className="flex flex-wrap justify-center gap-4">
                                <Link
                                    href={getCardLink}
                                    className="inline-block bg-gradient-to-r from-[#7C3AED] to-[#9333EA] hover:from-[#6D28D9] hover:to-[#7E22CE] text-white px-10 py-4 rounded-2xl font-bold text-lg transition-all hover:-translate-y-1 shadow-2xl shadow-[#7C3AED]/40"
                                >
                                    Get Started Free →
                                </Link>
                                <Link
                                    href="/pricing"
                                    className="inline-block bg-[#101329] border border-[#282B43] hover:border-[#D4AF6A] text-[#F8F7F2] hover:bg-[#171D3A] px-8 py-4 rounded-2xl font-semibold text-lg hover:-translate-y-1 transition-all"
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
