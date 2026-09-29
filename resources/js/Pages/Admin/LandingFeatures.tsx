import { Head, useForm, router } from '@inertiajs/react';
import { useState } from 'react';
import DashboardLayout from '@/Layouts/DashboardLayout';
import { LandingFeature } from '@/types';
import { Sparkles, Plus, Trash2, Edit3, Check, Layers, AlertTriangle } from 'lucide-react';

interface Props {
    features: LandingFeature[];
}

const defaultGradients = [
    'from-amber-500/20 to-[#D4AF5A]/30 text-[#D4AF5A]',
    'from-violet-500/20 to-purple-600/30 text-violet-400',
    'from-emerald-500/20 to-teal-500/30 text-emerald-400',
    'from-sky-500/20 to-blue-600/30 text-sky-400',
    'from-rose-500/20 to-pink-600/30 text-rose-400',
    'from-indigo-500/20 to-violet-600/30 text-indigo-400',
];

export default function LandingFeatures({ features }: Props) {
    const [showModal, setShowModal] = useState(false);
    const [editing, setEditing] = useState<LandingFeature | null>(null);
    const [deleteId, setDeleteId] = useState<number | null>(null);

    const blankForm = {
        icon: '✨',
        title: '',
        tagline: '',
        description: '',
        perks: ['', '', ''],
        gradient: defaultGradients[0],
        glow_color: 'rgba(212,175,90,0.25)',
        sort_order: features.length + 1,
        is_active: true,
    };

    const { data, setData, post, patch, processing, errors, reset, transform } = useForm(blankForm);

    const openAdd = () => {
        setEditing(null);
        reset();
        setData(blankForm as any);
        setShowModal(true);
    };

    const openEdit = (f: LandingFeature) => {
        setEditing(f);
        setData({
            icon: f.icon,
            title: f.title,
            tagline: f.tagline ?? '',
            description: f.description,
            perks: f.perks && f.perks.length > 0 ? [...f.perks, '', '', ''].slice(0, Math.max(f.perks.length, 3)) : ['', '', ''],
            gradient: f.gradient,
            glow_color: f.glow_color ?? '',
            sort_order: f.sort_order,
            is_active: f.is_active,
        } as any);
        setShowModal(true);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        transform((d) => ({
            ...d,
            perks: (d.perks as string[]).filter(p => p.trim() !== '')
        }));

        if (editing) {
            patch(`/admin/landing/features/${editing.id}`, {
                onSuccess: () => {
                    setShowModal(false);
                    setEditing(null);
                },
            });
        } else {
            post('/admin/landing/features', {
                onSuccess: () => {
                    setShowModal(false);
                    reset();
                },
            });
        }
    };

    const handleDelete = (id: number) => {
        router.delete(`/admin/landing/features/${id}`, {
            onSuccess: () => setDeleteId(null),
        });
    };

    const updatePerk = (idx: number, val: string) => {
        const perks = [...(data.perks as string[])];
        perks[idx] = val;
        setData('perks', perks as any);
    };

    const removePerk = (idx: number) => {
        const perks = [...(data.perks as string[])];
        perks.splice(idx, 1);
        setData('perks', perks as any);
    };

    const addPerk = () => setData('perks', [...(data.perks as string[]), ''] as any);

    return (
        <DashboardLayout title="Landing Features">
            <Head title="Landing Features — Super Admin" />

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
                                    <span>Product Capabilities &amp; Highlights</span>
                                </div>
                                <span className="text-xs font-medium t-text-muted">
                                    {features.length} Feature Pillars
                                </span>
                            </div>

                            <h1 className="text-2xl sm:text-3xl font-black t-text-primary tracking-tight flex items-center gap-3">
                                <span>Landing Feature Showcase</span>
                                <Sparkles className="w-6 h-6 text-[#D4AF5A]" />
                            </h1>

                            <p className="t-text-secondary text-sm mt-1 max-w-2xl leading-relaxed">
                                Author feature value propositions, icon graphics, and bullet perks shown on the public <strong>/features</strong> directory.
                            </p>
                        </div>

                        <div className="shrink-0">
                            <button
                                type="button"
                                onClick={openAdd}
                                className="px-5 py-2.5 rounded-xl bg-[#D4AF5A] hover:bg-[#F4D58D] text-[#0D0D0F] font-bold text-xs shadow-md shadow-[#D4AF5A]/15 transition-all flex items-center gap-2 cursor-pointer"
                            >
                                <Plus className="w-4 h-4 stroke-[3]" />
                                <span>Add Feature</span>
                            </button>
                        </div>
                    </div>
                </div>

                {/* ── FEATURES LIST ──────────────────────────────────────── */}
                {features.length === 0 ? (
                    <div className="rounded-3xl t-bg-card border t-border p-12 text-center shadow-xl">
                        <Sparkles className="w-12 h-12 mx-auto text-zinc-600 mb-3" />
                        <h3 className="text-base font-bold t-text-primary">No feature pillars defined</h3>
                        <p className="text-xs t-text-muted mt-1 max-w-sm mx-auto">
                            Click "+ Add Feature" above to configure capability cards on the marketing features page.
                        </p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {features.map(f => (
                            <div
                                key={f.id}
                                className="p-5 sm:p-6 rounded-3xl t-bg-card border t-border shadow-md flex flex-col md:flex-row items-start gap-4 transition-all hover:border-[#D4AF5A]/30"
                            >
                                {/* Icon box */}
                                <div className={`w-14 h-14 rounded-2xl shrink-0 flex items-center justify-center text-2xl border t-border bg-gradient-to-br ${f.gradient}`}>
                                    {f.icon}
                                </div>

                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2.5 mb-1 flex-wrap">
                                        <h3 className="font-extrabold text-base t-text-primary">{f.title}</h3>
                                        {f.tagline && (
                                            <span className="text-xs font-semibold text-[#D4AF5A]">
                                                — {f.tagline}
                                            </span>
                                        )}
                                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                            f.is_active
                                                ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                                                : 'bg-rose-500/15 text-rose-400 border border-rose-500/30'
                                        }`}>
                                            {f.is_active ? 'Active' : 'Hidden'}
                                        </span>
                                    </div>

                                    <p className="text-xs t-text-secondary mb-2.5 line-clamp-2 leading-relaxed">
                                        {f.description}
                                    </p>

                                    {f.perks && f.perks.length > 0 && (
                                        <div className="flex gap-1.5 flex-wrap">
                                            {f.perks.map(p => (
                                                <span
                                                    key={p}
                                                    className="inline-flex items-center gap-1 text-xs t-bg-surface border t-border rounded-lg px-2.5 py-1 t-text-secondary"
                                                >
                                                    <Check className="w-3 h-3 text-[#D4AF5A]" />
                                                    <span>{p}</span>
                                                </span>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                <div className="flex md:flex-col items-center justify-between md:justify-center gap-2 shrink-0 w-full md:w-auto pt-3 md:pt-0 border-t md:border-t-0 t-border">
                                    <span className="text-[11px] font-mono t-text-muted">
                                        Order #{f.sort_order}
                                    </span>
                                    <div className="flex items-center gap-2">
                                        <button
                                            type="button"
                                            onClick={() => openEdit(f)}
                                            className="px-3 py-1.5 rounded-xl t-bg-surface hover:t-bg-subtle border t-border t-text-primary text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
                                        >
                                            <Edit3 className="w-3.5 h-3.5 text-[#D4AF5A]" />
                                            <span>Edit</span>
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setDeleteId(f.id)}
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

            {/* ── MODAL: CREATE / EDIT FEATURE ────────────────────────── */}
            {showModal && (
                <div
                    className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto"
                    onClick={() => setShowModal(false)}
                >
                    <div
                        className="t-bg-card border t-border rounded-3xl p-6 sm:p-8 max-w-xl w-full shadow-2xl space-y-5 my-8"
                        onClick={e => e.stopPropagation()}
                    >
                        <div className="border-b t-border pb-4 flex items-center justify-between">
                            <h3 className="text-lg font-bold t-text-primary flex items-center gap-2">
                                <Sparkles className="w-5 h-5 text-[#D4AF5A]" />
                                <span>{editing ? 'Edit Feature Pillar' : 'Add Feature Pillar'}</span>
                            </h3>
                            <button
                                type="button"
                                onClick={() => setShowModal(false)}
                                className="t-text-muted hover:t-text-primary text-sm font-bold p-1 cursor-pointer"
                            >
                                ✕
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                                <div className="space-y-1">
                                    <label className="text-xs font-semibold t-text-secondary block">Icon (Emoji) *</label>
                                    <input
                                        type="text"
                                        value={data.icon}
                                        onChange={e => setData('icon', e.target.value)}
                                        maxLength={4}
                                        className="w-full text-center text-xl t-bg-surface border t-border focus:border-[#D4AF5A] rounded-xl px-3 py-2 text-sm t-text-primary focus:outline-none"
                                    />
                                </div>
                                <div className="sm:col-span-3 space-y-1">
                                    <label className="text-xs font-semibold t-text-secondary block">Feature Title *</label>
                                    <input
                                        type="text"
                                        value={data.title}
                                        onChange={e => setData('title', e.target.value)}
                                        required
                                        placeholder="e.g. Instant Tap-to-Share"
                                        className="w-full t-bg-surface border t-border focus:border-[#D4AF5A] rounded-xl px-3.5 py-2 text-xs t-text-primary font-bold focus:outline-none"
                                    />
                                    {errors.title && <p className="text-xs text-rose-400 mt-1">{errors.title}</p>}
                                </div>
                            </div>

                            <div className="space-y-1">
                                <label className="text-xs font-semibold t-text-secondary block">Tagline Subtitle</label>
                                <input
                                    type="text"
                                    value={data.tagline}
                                    onChange={e => setData('tagline', e.target.value)}
                                    placeholder="e.g. Zero friction, maximum impact."
                                    className="w-full t-bg-surface border t-border focus:border-[#D4AF5A] rounded-xl px-3.5 py-2 text-xs t-text-primary focus:outline-none"
                                />
                            </div>

                            <div className="space-y-1">
                                <label className="text-xs font-semibold t-text-secondary block">Description *</label>
                                <textarea
                                    rows={3}
                                    value={data.description}
                                    onChange={e => setData('description', e.target.value)}
                                    required
                                    placeholder="Explain how this feature empowers architectural professionals..."
                                    className="w-full t-bg-surface border t-border focus:border-[#D4AF5A] rounded-xl px-3.5 py-2 text-xs t-text-primary focus:outline-none resize-none"
                                />
                            </div>

                            {/* Perks bullets */}
                            <div className="space-y-2">
                                <label className="text-xs font-semibold t-text-secondary block">
                                    Feature Benefit Perks (Checklist)
                                </label>
                                <div className="space-y-2">
                                    {(data.perks as string[]).map((perk, idx) => (
                                        <div key={idx} className="flex gap-2 items-center">
                                            <input
                                                type="text"
                                                value={perk}
                                                onChange={e => updatePerk(idx, e.target.value)}
                                                placeholder={`Benefit perk #${idx + 1}`}
                                                className="flex-1 t-bg-surface border t-border focus:border-[#D4AF5A] rounded-xl px-3.5 py-2 text-xs t-text-primary focus:outline-none"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => removePerk(idx)}
                                                className="w-8 h-8 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 flex items-center justify-center font-bold text-xs cursor-pointer"
                                            >
                                                ✕
                                            </button>
                                        </div>
                                    ))}
                                </div>
                                <button
                                    type="button"
                                    onClick={addPerk}
                                    className="text-xs text-[#D4AF5A] hover:underline font-bold inline-flex items-center gap-1 cursor-pointer pt-1"
                                >
                                    <Plus className="w-3.5 h-3.5 stroke-[3]" />
                                    <span>Add Benefit Perk</span>
                                </button>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div className="space-y-1">
                                    <label className="text-xs font-semibold t-text-secondary block">Color Accent Palette</label>
                                    <select
                                        value={data.gradient}
                                        onChange={e => setData('gradient', e.target.value)}
                                        className="w-full t-bg-surface border t-border focus:border-[#D4AF5A] rounded-xl px-3 py-2 text-xs t-text-primary focus:outline-none font-medium cursor-pointer"
                                    >
                                        {defaultGradients.map(g => (
                                            <option key={g} value={g}>{g.split(' ')[0]}</option>
                                        ))}
                                    </select>
                                </div>

                                <div className="space-y-1">
                                    <label className="text-xs font-semibold t-text-secondary block">Sort Order</label>
                                    <input
                                        type="number"
                                        min={1}
                                        value={data.sort_order}
                                        onChange={e => setData('sort_order', parseInt(e.target.value) as any)}
                                        className="w-full t-bg-surface border t-border focus:border-[#D4AF5A] rounded-xl px-3 py-2 text-xs t-text-primary font-mono font-bold focus:outline-none"
                                    />
                                </div>
                            </div>

                            {/* Active Toggle */}
                            <div className="p-3.5 rounded-2xl t-bg-surface border t-border flex items-center justify-between">
                                <div>
                                    <div className="text-xs font-bold t-text-primary">Feature Status</div>
                                    <div className="text-[11px] t-text-muted">Display on the live marketing portal</div>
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

                            <div className="pt-3 border-t t-border flex items-center justify-end gap-3">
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
                                    {processing ? 'Saving...' : (editing ? 'Save Changes' : 'Create Feature')}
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
                            <h3 className="text-base font-bold t-text-primary">Delete Feature?</h3>
                            <p className="text-xs t-text-muted mt-1 leading-relaxed">
                                This will remove the card from the public marketing features page immediately.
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
                                onClick={() => handleDelete(deleteId)}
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
