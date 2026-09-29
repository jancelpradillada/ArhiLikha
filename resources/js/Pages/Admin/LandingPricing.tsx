import { Head, useForm, router } from '@inertiajs/react';
import { useState } from 'react';
import DashboardLayout from '@/Layouts/DashboardLayout';
import { PricingPlan, CompareFeature } from '@/types';
import { CreditCard, Plus, Trash2, Edit3, Check, Star, Sparkles, AlertTriangle } from 'lucide-react';

interface Props {
    plans: PricingPlan[];
}

const blankCompare: CompareFeature[] = [
    { name: 'NFC-enabled profile', value: true },
    { name: 'Social link hub', value: 'Unlimited' },
    { name: 'vCard download', value: true },
    { name: 'Custom username', value: true },
    { name: 'Bank QR Vault', value: true },
    { name: 'Basic analytics', value: true },
];

export default function LandingPricing({ plans }: Props) {
    const [showModal, setShowModal] = useState(false);
    const [editing, setEditing] = useState<PricingPlan | null>(null);
    const [deleteId, setDeleteId] = useState<number | null>(null);

    const blank = {
        tier: '',
        price: '₱',
        period: '/mo',
        tagline: '',
        gradient: 'from-[#1B1B1F] to-[#151518]',
        border_class: 'border-zinc-700/50',
        badge: '',
        card_features: ['', '', ''],
        compare_features: blankCompare,
        cta_label: 'Get Started',
        cta_style: 'bg-[#D4AF5A] hover:bg-[#F4D58D] text-[#0D0D0F] font-bold',
        is_highlighted: false,
        is_active: true,
        sort_order: plans.length + 1,
    };

    const { data, setData, post, patch, processing, errors, reset, transform } = useForm(blank as any);

    const openAdd = () => {
        setEditing(null);
        reset();
        setData(blank as any);
        setShowModal(true);
    };

    const openEdit = (p: PricingPlan) => {
        setEditing(p);
        setData({
            tier: p.tier,
            price: p.price,
            period: p.period,
            tagline: p.tagline ?? '',
            gradient: p.gradient,
            border_class: p.border_class,
            badge: p.badge ?? '',
            card_features: [...p.card_features, '', '', ''].slice(0, Math.max(p.card_features.length, 3)),
            compare_features: p.compare_features,
            cta_label: p.cta_label,
            cta_style: p.cta_style,
            is_highlighted: p.is_highlighted,
            is_active: p.is_active,
            sort_order: p.sort_order,
        } as any);
        setShowModal(true);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        transform((d) => ({
            ...d,
            card_features: (d.card_features as string[]).filter(f => f.trim() !== ''),
            badge: (d.badge as string).trim() || null,
        }));

        if (editing) {
            patch(`/admin/landing/pricing/${editing.id}`, {
                onSuccess: () => {
                    setShowModal(false);
                    setEditing(null);
                }
            });
        } else {
            post('/admin/landing/pricing', {
                onSuccess: () => {
                    setShowModal(false);
                    reset();
                }
            });
        }
    };

    const updateCardFeature = (i: number, v: string) => {
        const arr = [...(data.card_features as string[])];
        arr[i] = v;
        setData('card_features', arr as any);
    };

    const removeCardFeature = (i: number) => {
        const arr = [...(data.card_features as string[])];
        arr.splice(i, 1);
        setData('card_features', arr as any);
    };

    const addCardFeature = () => {
        setData('card_features', [...(data.card_features as string[]), ''] as any);
    };

    const updateCompare = (i: number, field: 'name' | 'value', v: any) => {
        const arr = [...(data.compare_features as CompareFeature[])];
        arr[i] = { ...arr[i], [field]: field === 'value' ? parseCompareValue(v) : v };
        setData('compare_features', arr as any);
    };

    const addCompareRow = () => {
        setData('compare_features', [...(data.compare_features as CompareFeature[]), { name: '', value: true }] as any);
    };

    const removeCompareRow = (i: number) => {
        const arr = [...(data.compare_features as CompareFeature[])];
        arr.splice(i, 1);
        setData('compare_features', arr as any);
    };

    const parseCompareValue = (v: string) => {
        if (v === 'true') return true;
        if (v === 'false') return false;
        return v;
    };

    const compareValueStr = (v: boolean | string) => {
        if (v === true) return 'true';
        if (v === false) return 'false';
        return v;
    };

    return (
        <DashboardLayout title="Pricing Plans">
            <Head title="Pricing Plans — Super Admin" />

            <div className="max-w-5xl mx-auto space-y-6 pb-20">
                {/* ── HERO BANNER ────────────────────────────────────────── */}
                <div className="relative overflow-hidden rounded-3xl t-bg-card border t-border p-6 sm:p-8 shadow-xl">
                    <div className="absolute top-0 right-1/4 w-80 h-80 bg-[#D4AF5A]/8 rounded-full blur-3xl pointer-events-none" />
                    <div className="absolute bottom-0 left-1/4 w-80 h-80 bg-[#7C3AED]/8 rounded-full blur-3xl pointer-events-none" />

                    <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                            <div className="flex flex-wrap items-center gap-2 mb-3">
                                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#D4AF5A]/10 border border-[#D4AF5A]/25 text-[#D4AF5A] text-xs font-bold tracking-wider uppercase">
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                                    <span>Commercial Tier Architecture</span>
                                </div>
                                <span className="text-xs font-medium t-text-muted">
                                    {plans.length} Tiers Configured
                                </span>
                            </div>

                            <h1 className="text-2xl sm:text-3xl font-black t-text-primary tracking-tight flex items-center gap-3">
                                <span>Public Pricing Plans</span>
                                <CreditCard className="w-6 h-6 text-[#D4AF5A]" />
                            </h1>

                            <p className="t-text-secondary text-sm mt-1 max-w-2xl leading-relaxed">
                                Manage commercial tier cards, pricing rates, feature checkmarks, and the matrix displayed on <strong>/pricing</strong>.
                            </p>
                        </div>

                        <div className="shrink-0">
                            <button
                                type="button"
                                onClick={openAdd}
                                className="px-5 py-2.5 rounded-xl bg-[#D4AF5A] hover:bg-[#F4D58D] text-[#0D0D0F] font-bold text-xs shadow-md shadow-[#D4AF5A]/15 transition-all flex items-center gap-2 cursor-pointer"
                            >
                                <Plus className="w-4 h-4 stroke-[3]" />
                                <span>Add Plan</span>
                            </button>
                        </div>
                    </div>
                </div>

                {/* ── PLANS LIST ─────────────────────────────────────────── */}
                {plans.length === 0 ? (
                    <div className="rounded-3xl t-bg-card border t-border p-12 text-center shadow-xl">
                        <CreditCard className="w-12 h-12 mx-auto text-zinc-600 mb-3" />
                        <h3 className="text-base font-bold t-text-primary">No pricing plans yet</h3>
                        <p className="text-xs t-text-muted mt-1 max-w-sm mx-auto">
                            Click "+ Add Plan" above to create subscription tiers for personal and business users.
                        </p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {plans.map(p => (
                            <div
                                key={p.id}
                                className={`p-6 rounded-3xl t-bg-card border transition-all shadow-md flex flex-col md:flex-row items-start gap-5 ${
                                    p.is_highlighted ? 'border-[#D4AF5A]/50 ring-1 ring-[#D4AF5A]/30' : 't-border hover:border-zinc-500/30'
                                }`}
                            >
                                {/* Tier Initial Badge */}
                                <div className="w-14 h-14 rounded-2xl shrink-0 t-bg-surface border t-border flex items-center justify-center text-xl font-black text-[#D4AF5A] shadow-inner">
                                    {p.tier[0]}
                                </div>

                                {/* Body */}
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2.5 mb-1.5 flex-wrap">
                                        <h3 className="font-extrabold text-lg t-text-primary">{p.tier}</h3>
                                        <span className="font-black text-xl text-[#D4AF5A] font-mono">
                                            {p.price}
                                            <span className="text-xs font-normal t-text-muted">{p.period}</span>
                                        </span>
                                        {p.badge && (
                                            <span className="text-[10px] font-black px-2.5 py-0.5 rounded-full bg-[#D4AF5A] text-[#0D0D0F] shadow-sm">
                                                {p.badge}
                                            </span>
                                        )}
                                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                            p.is_active
                                                ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                                                : 'bg-rose-500/15 text-rose-400 border border-rose-500/30'
                                        }`}>
                                            {p.is_active ? 'Active' : 'Hidden'}
                                        </span>
                                        {p.is_highlighted && (
                                            <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-400 border border-amber-500/30">
                                                <Star className="w-3 h-3 fill-amber-400" />
                                                <span>Highlighted</span>
                                            </span>
                                        )}
                                    </div>

                                    {p.tagline && (
                                        <p className="text-xs t-text-secondary mb-3 leading-relaxed">
                                            {p.tagline}
                                        </p>
                                    )}

                                    {/* Features preview */}
                                    <div className="flex gap-1.5 flex-wrap">
                                        {p.card_features.slice(0, 4).map(f => (
                                            <span
                                                key={f}
                                                className="inline-flex items-center gap-1 text-xs t-bg-surface border t-border rounded-lg px-2.5 py-1 t-text-secondary"
                                            >
                                                <Check className="w-3 h-3 text-[#D4AF5A]" />
                                                <span>{f}</span>
                                            </span>
                                        ))}
                                        {p.card_features.length > 4 && (
                                            <span className="text-xs t-text-muted self-center ml-1">
                                                +{p.card_features.length - 4} more
                                            </span>
                                        )}
                                    </div>
                                </div>

                                {/* Controls */}
                                <div className="flex md:flex-col items-center justify-between md:justify-center gap-2 shrink-0 w-full md:w-auto pt-3 md:pt-0 border-t md:border-t-0 t-border">
                                    <span className="text-[11px] font-mono t-text-muted">
                                        Order #{p.sort_order}
                                    </span>
                                    <div className="flex items-center gap-2">
                                        <button
                                            type="button"
                                            onClick={() => openEdit(p)}
                                            className="px-3 py-1.5 rounded-xl t-bg-surface hover:t-bg-subtle border t-border t-text-primary text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
                                        >
                                            <Edit3 className="w-3.5 h-3.5 text-[#D4AF5A]" />
                                            <span>Edit</span>
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setDeleteId(p.id)}
                                            className="px-3 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
                                        >
                                            <Trash2 className="w-3.5 h-3.5" />
                                            <span>Delete</span>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* ── MODAL: CREATE / EDIT PRICING PLAN ──────────────────── */}
            {showModal && (
                <div
                    className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-start justify-center p-4 overflow-y-auto"
                    onClick={() => setShowModal(false)}
                >
                    <div
                        className="t-bg-card border t-border rounded-3xl p-6 sm:p-8 max-w-2xl w-full shadow-2xl space-y-6 my-8"
                        onClick={e => e.stopPropagation()}
                    >
                        <div className="border-b t-border pb-4 flex items-center justify-between">
                            <h3 className="text-lg font-bold t-text-primary flex items-center gap-2">
                                <CreditCard className="w-5 h-5 text-[#D4AF5A]" />
                                <span>{editing ? `Edit Plan: ${editing.tier}` : 'Create Pricing Tier'}</span>
                            </h3>
                            <button
                                type="button"
                                onClick={() => setShowModal(false)}
                                className="t-text-muted hover:t-text-primary text-sm font-bold p-1 cursor-pointer"
                            >
                                ✕
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-5">
                            {/* Basic Info */}
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                <div className="space-y-1">
                                    <label className="text-xs font-semibold t-text-secondary block">Tier Name *</label>
                                    <input
                                        type="text"
                                        value={data.tier}
                                        onChange={e => setData('tier', e.target.value)}
                                        required
                                        placeholder="e.g. Pro, Architect"
                                        className="w-full t-bg-surface border t-border focus:border-[#D4AF5A] rounded-xl px-3.5 py-2 text-xs t-text-primary font-bold focus:outline-none"
                                    />
                                </div>

                                <div className="space-y-1">
                                    <label className="text-xs font-semibold t-text-secondary block">Price String *</label>
                                    <input
                                        type="text"
                                        value={data.price}
                                        onChange={e => setData('price', e.target.value)}
                                        required
                                        placeholder="₱149 or Free"
                                        className="w-full t-bg-surface border t-border focus:border-[#D4AF5A] rounded-xl px-3.5 py-2 text-xs t-text-primary font-mono font-bold focus:outline-none"
                                    />
                                </div>

                                <div className="space-y-1">
                                    <label className="text-xs font-semibold t-text-secondary block">Billing Period</label>
                                    <input
                                        type="text"
                                        value={data.period}
                                        onChange={e => setData('period', e.target.value)}
                                        placeholder="/mo, /yr, or lifetime"
                                        className="w-full t-bg-surface border t-border focus:border-[#D4AF5A] rounded-xl px-3.5 py-2 text-xs t-text-primary font-mono focus:outline-none"
                                    />
                                </div>
                            </div>

                            <div className="space-y-1">
                                <label className="text-xs font-semibold t-text-secondary block">Tagline</label>
                                <input
                                    type="text"
                                    value={data.tagline}
                                    onChange={e => setData('tagline', e.target.value)}
                                    placeholder="Ideal for professional architects and firms scaling their client base"
                                    className="w-full t-bg-surface border t-border focus:border-[#D4AF5A] rounded-xl px-3.5 py-2 text-xs t-text-primary focus:outline-none"
                                />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div className="space-y-1">
                                    <label className="text-xs font-semibold t-text-secondary block">Promotional Badge</label>
                                    <input
                                        type="text"
                                        value={data.badge}
                                        onChange={e => setData('badge', e.target.value)}
                                        placeholder="e.g. Most Popular, Best Value"
                                        className="w-full t-bg-surface border t-border focus:border-[#D4AF5A] rounded-xl px-3.5 py-2 text-xs t-text-primary focus:outline-none"
                                    />
                                </div>

                                <div className="space-y-1">
                                    <label className="text-xs font-semibold t-text-secondary block">Sort Order</label>
                                    <input
                                        type="number"
                                        min={1}
                                        value={data.sort_order}
                                        onChange={e => setData('sort_order', parseInt(e.target.value) as any)}
                                        className="w-full t-bg-surface border t-border focus:border-[#D4AF5A] rounded-xl px-3.5 py-2 text-xs t-text-primary font-mono font-bold focus:outline-none"
                                    />
                                </div>
                            </div>

                            {/* Card Feature Bullets */}
                            <div className="space-y-2">
                                <label className="text-xs font-semibold t-text-secondary block">
                                    Card Feature Bullets
                                </label>
                                <div className="space-y-2">
                                    {(data.card_features as string[]).map((f, i) => (
                                        <div key={i} className="flex gap-2 items-center">
                                            <input
                                                type="text"
                                                value={f}
                                                onChange={e => updateCardFeature(i, e.target.value)}
                                                placeholder={`Feature bullet #${i + 1}`}
                                                className="flex-1 t-bg-surface border t-border focus:border-[#D4AF5A] rounded-xl px-3.5 py-2 text-xs t-text-primary focus:outline-none"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => removeCardFeature(i)}
                                                className="w-9 h-9 shrink-0 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 flex items-center justify-center font-bold text-sm cursor-pointer"
                                            >
                                                ✕
                                            </button>
                                        </div>
                                    ))}
                                </div>
                                <button
                                    type="button"
                                    onClick={addCardFeature}
                                    className="text-xs text-[#D4AF5A] hover:underline font-bold inline-flex items-center gap-1 cursor-pointer pt-1"
                                >
                                    <Plus className="w-3.5 h-3.5 stroke-[3]" />
                                    <span>Add Feature Bullet</span>
                                </button>
                            </div>

                            {/* Call To Action Button Config */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div className="space-y-1">
                                    <label className="text-xs font-semibold t-text-secondary block">CTA Button Label *</label>
                                    <input
                                        type="text"
                                        value={data.cta_label}
                                        onChange={e => setData('cta_label', e.target.value)}
                                        required
                                        placeholder="Get Started Now"
                                        className="w-full t-bg-surface border t-border focus:border-[#D4AF5A] rounded-xl px-3.5 py-2 text-xs t-text-primary focus:outline-none"
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-xs font-semibold t-text-secondary block">CTA Button Style Classes</label>
                                    <input
                                        type="text"
                                        value={data.cta_style}
                                        onChange={e => setData('cta_style', e.target.value)}
                                        placeholder="bg-[#D4AF5A] hover:bg-[#F4D58D] text-[#0D0D0F] font-bold"
                                        className="w-full t-bg-surface border t-border focus:border-[#D4AF5A] rounded-xl px-3.5 py-2 text-xs t-text-primary font-mono focus:outline-none text-[11px]"
                                    />
                                </div>
                            </div>

                            {/* Comparison Table Rows */}
                            <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                    <label className="text-xs font-semibold t-text-secondary block">
                                        Feature Comparison Rows (Pricing Matrix)
                                    </label>
                                    <button
                                        type="button"
                                        onClick={addCompareRow}
                                        className="text-xs text-[#D4AF5A] hover:underline font-bold inline-flex items-center gap-1 cursor-pointer"
                                    >
                                        <Plus className="w-3.5 h-3.5 stroke-[3]" />
                                        <span>Add Comparison Row</span>
                                    </button>
                                </div>

                                <div className="p-3.5 rounded-2xl t-bg-surface border t-border space-y-2">
                                    {(data.compare_features as CompareFeature[]).map((cf, i) => (
                                        <div key={i} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                                            <input
                                                type="text"
                                                value={cf.name}
                                                onChange={e => updateCompare(i, 'name', e.target.value)}
                                                placeholder="Feature name"
                                                className="sm:col-span-7 t-bg-card border t-border focus:border-[#D4AF5A] rounded-xl px-3 py-1.5 text-xs t-text-primary focus:outline-none"
                                            />
                                            <input
                                                list={`cval-${i}`}
                                                type="text"
                                                value={compareValueStr(cf.value)}
                                                onChange={e => updateCompare(i, 'value', e.target.value)}
                                                placeholder="true / false / custom text"
                                                className="sm:col-span-4 t-bg-card border t-border focus:border-[#D4AF5A] rounded-xl px-3 py-1.5 text-xs t-text-primary font-mono focus:outline-none"
                                            />
                                            <datalist id={`cval-${i}`}>
                                                <option value="true" />
                                                <option value="false" />
                                                <option value="Unlimited" />
                                                <option value="Up to 3" />
                                                <option value="Basic" />
                                                <option value="Advanced" />
                                                <option value="Coming Soon" />
                                            </datalist>
                                            <button
                                                type="button"
                                                onClick={() => removeCompareRow(i)}
                                                className="sm:col-span-1 w-full h-8 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 flex items-center justify-center font-bold text-xs cursor-pointer"
                                            >
                                                ✕
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Toggles */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                                <div className="p-3.5 rounded-2xl t-bg-surface border t-border flex items-center justify-between">
                                    <div>
                                        <div className="text-xs font-bold t-text-primary">Highlighted Plan</div>
                                        <div className="text-[11px] t-text-muted">Adds Champagne Gold spotlight glow</div>
                                    </div>
                                    <label className="relative inline-flex items-center cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={data.is_highlighted as any}
                                            onChange={e => setData('is_highlighted', e.target.checked as any)}
                                            className="sr-only peer"
                                        />
                                        <div className="w-11 h-6 bg-zinc-700/60 dark:bg-zinc-700/60 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#D4AF5A]" />
                                    </label>
                                </div>

                                <div className="p-3.5 rounded-2xl t-bg-surface border t-border flex items-center justify-between">
                                    <div>
                                        <div className="text-xs font-bold t-text-primary">Plan Active</div>
                                        <div className="text-[11px] t-text-muted">Display on the live /pricing portal</div>
                                    </div>
                                    <label className="relative inline-flex items-center cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={data.is_active as any}
                                            onChange={e => setData('is_active', e.target.checked as any)}
                                            className="sr-only peer"
                                        />
                                        <div className="w-11 h-6 bg-zinc-700/60 dark:bg-zinc-700/60 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#D4AF5A]" />
                                    </label>
                                </div>
                            </div>

                            <div className="pt-4 border-t t-border flex items-center justify-end gap-3">
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="px-4 py-2 rounded-xl t-bg-surface hover:t-bg-subtle border t-border t-text-primary text-xs font-semibold cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="px-5 py-2 rounded-xl bg-[#D4AF5A] hover:bg-[#F4D58D] text-[#0D0D0F] font-bold text-xs shadow-md shadow-[#D4AF5A]/15 cursor-pointer disabled:opacity-50"
                                >
                                    {processing ? 'Saving...' : (editing ? 'Save Changes' : 'Create Pricing Tier')}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* ── MODAL: DELETE CONFIRMATION ──────────────────────────── */}
            {deleteId !== null && (
                <div
                    className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4"
                    onClick={() => setDeleteId(null)}
                >
                    <div
                        className="t-bg-card border border-rose-500/30 rounded-3xl p-6 sm:p-8 max-w-sm w-full text-center shadow-2xl space-y-4"
                        onClick={e => e.stopPropagation()}
                    >
                        <div className="w-12 h-12 rounded-2xl bg-rose-500/10 border border-rose-500/25 text-rose-400 mx-auto flex items-center justify-center">
                            <Trash2 className="w-6 h-6" />
                        </div>
                        <div>
                            <h3 className="text-base font-bold t-text-primary">Delete Pricing Plan?</h3>
                            <p className="text-xs t-text-muted mt-1 leading-relaxed">
                                This will permanently remove the plan from the live pricing directory and comparison table.
                            </p>
                        </div>
                        <div className="flex items-center justify-center gap-3 pt-2">
                            <button
                                type="button"
                                onClick={() => setDeleteId(null)}
                                className="px-4 py-2 rounded-xl t-bg-surface hover:t-bg-subtle border t-border t-text-primary text-xs font-semibold cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    router.delete(`/admin/landing/pricing/${deleteId}`, {
                                        onSuccess: () => setDeleteId(null)
                                    });
                                }}
                                className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs shadow-md cursor-pointer"
                            >
                                Confirm Delete
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </DashboardLayout>
    );
}
