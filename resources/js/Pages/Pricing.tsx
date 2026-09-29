import { Head, Link, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { PricingPlan, CompareFeature } from '@/types';
import MarketingLayout from '@/Layouts/MarketingLayout';
import { Lock, Package, Star, MessageCircle } from 'lucide-react';

interface PricingProps {
    plans: PricingPlan[];
    pageContent?: any;
}

interface CompareRow {
    name: string;
    values: (boolean | string)[];
}

/** Build the comparison table rows from all plan compare_features. */
function buildCompareRows(plans: PricingPlan[]): CompareRow[] {
    const featureMap = new Map<string, (boolean | string)[]>();

    plans.forEach((plan, planIndex) => {
        (plan.compare_features ?? []).forEach((cf: CompareFeature) => {
            if (!featureMap.has(cf.name)) {
                // initialise with false for every plan
                featureMap.set(cf.name, plans.map(() => false));
            }
            const row = featureMap.get(cf.name)!;
            row[planIndex] = cf.value;
        });
    });

    return Array.from(featureMap.entries()).map(([name, values]) => ({ name, values }));
}

function CellValue({ val }: { val: boolean | string }) {
    if (val === true)  return <span className="text-emerald-400 text-lg font-bold">✓</span>;
    if (val === false) return <span className="text-white/20 text-lg">—</span>;
    return <span className="text-white/80 text-sm font-medium">{val}</span>;
}

const defaultFaqs = [
    {
        q: 'Is there a long-term contract?',
        a: 'No. ArhiLikha requires no contract or subscription. It is a one-time purchase for the physical smart card, which grants you lifetime access to the digital platform.',
    },
    {
        q: 'Does the physical NFC card cost extra?',
        a: 'The physical NFC card is the product itself. When you buy a card, you get lifetime access to the system included for free!',
    },
    {
        q: 'Can I upgrade my account later?',
        a: 'Absolutely. You can purchase a Business card at any time to upgrade your account capabilities and gain access to advanced features.',
    },
    {
        q: 'What payment methods do you accept?',
        a: 'We accept GCash, Maya, bank transfer (BDO, BPI, UnionBank), and major credit/debit cards. All transactions are secured.',
    },
];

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

export default function Pricing({ plans, pageContent = {} }: PricingProps) {
    const { auth } = usePage<any>().props;
    const getCardLink = route('dashboard.card-orders');

    const [openFaq, setOpenFaq] = useState<number | null>(null);
    const heroTitle = sanitizeHtml(pageContent.pricing_hero_title || "Pick your <span class='gradient-text'>card</span>");
    const compareRows = buildCompareRows(plans);
    const displayFaqs = pageContent.pricing_faq && pageContent.pricing_faq.length > 0 ? pageContent.pricing_faq : defaultFaqs;

    return (
        <MarketingLayout activePage="pricing">
            <Head title="Pricing — ArhiLikha Smart NFC Cards" />

            {/* ── PAGE HERO ─────────────────────────────────────────────── */}
            <section className="relative pt-28 sm:pt-40 pb-12 sm:pb-16 px-6 overflow-hidden">
                <div className="absolute top-1/3 right-1/3 w-96 h-96 bg-violet-600/10 rounded-full blur-3xl pointer-events-none" />
                <div className="max-w-3xl mx-auto text-center relative">
                    <div className="inline-flex items-center gap-2 glass rounded-full px-4 py-2 text-xs sm:text-sm text-violet-300 mb-6 sm:mb-8 fade-up">
                        ✦ Simple, Transparent Pricing
                    </div>
                    <h1 className="text-4xl sm:text-5xl lg:text-7xl font-black leading-tight sm:leading-none mb-6 fade-up stagger-1" dangerouslySetInnerHTML={{ __html: heroTitle }} />
                    <p className="text-base sm:text-xl text-white/55 leading-relaxed mb-4 fade-up stagger-2">
                        {pageContent.pricing_hero_desc 
                            ?? 'Purchase your physical smart ID once and get full lifetime access to the entire ArhiLikha platform.'}
                    </p>
                    <p className="text-sm text-white/35 fade-up stagger-3">
                        {pageContent.pricing_hero_subdesc ?? 'No hidden fees. One-time purchase. Lifetime access.'}
                    </p>
                </div>
            </section>

            {/* ── PRICING CARDS ─────────────────────────────────────────── */}
            {plans.length > 0 && (
                <section className="py-12 px-6">
                    <div className="max-w-4xl mx-auto">
                        <div className="grid md:grid-cols-2 gap-8 items-stretch">
                            {plans.map((p) => (
                                <div
                                    key={p.id}
                                    className={`relative rounded-3xl p-9 bg-gradient-to-br ${p.gradient} border ${p.border_class} card-hover flex flex-col`}
                                    style={p.is_highlighted
                                        ? { boxShadow: '0 0 50px rgba(212,175,106,0.2), 0 25px 50px rgba(0,0,0,0.4)', borderColor: '#D4AF6A' }
                                        : {}
                                    }
                                >
                                    {p.badge && (
                                        <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-gradient-to-r from-[#D4AF5A] to-[#F4D58D] text-[#0D0D0F] text-xs font-extrabold px-5 py-1.5 rounded-full shadow-lg border border-[#F4D58D]/60 tracking-wide">
                                            {p.badge}
                                        </div>
                                    )}

                                    <div className="mb-2 text-[#B5B1A8] text-sm font-semibold tracking-widest uppercase">{p.tier}</div>

                                    <div className="flex items-end gap-2 mb-2">
                                        <span className="text-6xl font-black text-[#F8F7F2]">{p.price}</span>
                                        {p.period && <span className="mb-3 text-xs font-bold px-2 py-1 rounded-full bg-[#34D399]/20 text-[#34D399] border border-[#34D399]/30">{p.period.trim()}</span>}
                                    </div>

                                    {p.tagline && <div className="text-[#B5B1A8] text-sm mb-8">{p.tagline}</div>}

                                    <ul className="space-y-3 mb-10 flex-1">
                                        {(p.card_features ?? []).map((f: string) => (
                                            <li key={f} className="text-sm text-[#F8F7F2] flex items-start gap-2.5">
                                                <span className="w-5 h-5 rounded-full bg-[#34D399]/20 flex items-center justify-center text-[#34D399] text-xs flex-shrink-0 mt-0.5">✓</span>
                                                {f}
                                            </li>
                                        ))}
                                    </ul>

                                    <Link
                                        href={getCardLink}
                                        className={`block text-center py-4 rounded-xl font-bold transition-all text-base ${p.cta_style || 'bg-[#D4AF5A] hover:bg-[#F4D58D] text-[#0D0D0F] shadow-[0_8px_25px_rgba(212,175,90,0.20)]'}`}
                                    >
                                        {p.cta_label} →
                                    </Link>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {/* ── COMPARISON TABLE ──────────────────────────────────────── */}
            {plans.length > 0 && compareRows.length > 0 && (
                <section className="py-20 px-6">
                    <div className="max-w-4xl mx-auto">
                        <div className="text-center mb-12">
                            <h2 className="text-3xl font-black mb-3 text-[#F8F7F2]">
                                Full <span className="gradient-text">feature comparison</span>
                            </h2>
                            <p className="text-[#B5B1A8]">See exactly what's included in each plan.</p>
                        </div>

                        <div className="bg-[#1B1B1F] border border-[#2A2A2F] rounded-3xl overflow-hidden">
                            <table className="w-full">
                                <thead>
                                    <tr style={{ background: '#151518' }}>
                                        <th className="text-left px-6 py-4 text-[#B5B1A8] text-sm font-semibold">Feature</th>
                                        {plans.map(p => (
                                            <th key={p.id} className="text-center px-6 py-4 text-[#F8F7F2] text-sm font-bold">
                                                {p.tier}<br />
                                                <span className="text-[#F4D58D] font-black">{p.price}</span>
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {compareRows.map((row, i) => (
                                        <tr
                                            key={row.name}
                                            className="compare-row border-t border-[#2A2A2F] transition-colors"
                                            style={i % 2 !== 0 ? { background: 'rgba(255,255,255,0.015)' } : {}}
                                        >
                                            <td className="px-6 py-4 text-sm text-[#B5B1A8]">{row.name}</td>
                                            {row.values.map((val, pi) => (
                                                <td key={pi} className="px-6 py-4 text-center">
                                                    <CellValue val={val} />
                                                </td>
                                            ))}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </section>
            )}

            {/* ── FAQ ───────────────────────────────────────────────────── */}
            <section className="py-16 px-6">
                <div className="max-w-3xl mx-auto">
                    <div className="text-center mb-12">
                        <h2 className="text-3xl font-black mb-3 text-[#F8F7F2]">
                            Frequently asked <span className="gradient-text">questions</span>
                        </h2>
                    </div>
                    <div className="space-y-3">
                        {displayFaqs.map((faq: any, i: number) => (
                            <div key={i} className="bg-[#1B1B1F] border border-[#2A2A2F] rounded-2xl overflow-hidden">
                                <button
                                    id={`faq-${i}`}
                                    className="w-full text-left px-6 py-5 flex items-center justify-between gap-4 hover:bg-white/5 transition-colors cursor-pointer"
                                    onClick={() => setOpenFaq(openFaq === i ? null : i)}
                                >
                                    <span className="font-semibold text-[#F8F7F2]">{faq.q}</span>
                                    <span className={`text-[#D4AF5A] text-lg transition-transform flex-shrink-0 ${openFaq === i ? 'rotate-45' : ''}`}>+</span>
                                </button>
                                {openFaq === i && (
                                    <div className="px-6 pb-5 text-[#B5B1A8] text-sm leading-relaxed border-t border-[#2A2A2F]">
                                        <div className="pt-4">{faq.a}</div>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── TRUST STRIP ───────────────────────────────────────────── */}
            <section className="py-12 px-6">
                <div className="max-w-4xl mx-auto">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {[
                            { icon: <Lock className="inline-block w-5 h-5 mr-1 align-text-bottom" />, label: "Secure payments" },
                            { icon: <Package className="inline-block w-5 h-5 mr-1 align-text-bottom" />, label: "Card shipped fast" },
                            { icon: <Star className="inline-block w-5 h-5 mr-1 align-text-bottom" />, label: "Lifetime access" },
                            { icon: <MessageCircle className="inline-block w-5 h-5 mr-1 align-text-bottom" />, label: "Priority support" },
                        ].map(item => (
                            <div key={item.label} className="glass rounded-2xl p-5 text-center card-hover">
                                <div className="text-2xl mb-2">{item.icon}</div>
                                <div className="text-sm text-white/60 font-medium">{item.label}</div>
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
                                Ready to tap into<br />your potential?
                            </h2>
                            <p className="text-white/70 text-lg mb-8">
                                Join 2,800+ professionals. Get your NFC card in days.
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
