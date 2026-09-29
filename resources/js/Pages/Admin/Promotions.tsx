import { Head, useForm, router } from '@inertiajs/react';
import { useState } from 'react';
import DashboardLayout from '@/Layouts/DashboardLayout';
import { Promotion } from '@/types';
import { Gift, Plus, Trash2, Edit3, ExternalLink, Sparkles, AlertTriangle, Eye, EyeOff } from 'lucide-react';

interface Props {
    promotions: Promotion[];
}

const blank = {
    title: '',
    description: '',
    image_url: '',
    call_to_action_link: '',
    is_active: true
};

export default function Promotions({ promotions }: Props) {
    const [showModal, setShowModal] = useState(false);
    const [editing, setEditing] = useState<Promotion | null>(null);
    const [deleteId, setDeleteId] = useState<number | null>(null);

    const { data, setData, post, patch, processing, errors, reset, transform } = useForm(blank as any);

    const openAdd = () => {
        setEditing(null);
        reset();
        setData(blank as any);
        setShowModal(true);
    };

    const openEdit = (p: Promotion) => {
        setEditing(p);
        setData({
            title: p.title,
            description: p.description ?? '',
            image_url: p.image_url ?? '',
            call_to_action_link: p.call_to_action_link ?? '',
            is_active: p.is_active
        } as any);
        setShowModal(true);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        transform((d) => ({
            ...d,
            image_url: (d.image_url as string).trim() || null,
            call_to_action_link: (d.call_to_action_link as string).trim() || null,
            description: (d.description as string).trim() || null,
        }));
        if (editing) {
            patch(`/admin/promotions/${editing.id}`, {
                onSuccess: () => {
                    setShowModal(false);
                    setEditing(null);
                }
            });
        } else {
            post('/admin/promotions', {
                onSuccess: () => {
                    setShowModal(false);
                    reset();
                }
            });
        }
    };

    const active = promotions.filter(p => p.is_active);
    const inactive = promotions.filter(p => !p.is_active);

    return (
        <DashboardLayout title="Promotions & Offers">
            <Head title="Promotions & Offers — Super Admin" />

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
                                    <span>Campaigns &amp; Special Offers</span>
                                </div>
                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                                    {active.length} active
                                </span>
                            </div>

                            <h1 className="text-2xl sm:text-3xl font-black t-text-primary tracking-tight flex items-center gap-3">
                                <span>Promotions Management</span>
                                <Gift className="w-6 h-6 text-[#D4AF5A]" />
                            </h1>

                            <p className="t-text-secondary text-sm mt-1 max-w-2xl leading-relaxed">
                                Curate promotional campaign cards and deals published on the public <strong>/offers</strong> portal.
                            </p>
                        </div>

                        <div className="shrink-0">
                            <button
                                type="button"
                                onClick={openAdd}
                                className="px-5 py-2.5 rounded-xl bg-[#D4AF5A] hover:bg-[#F4D58D] text-[#0D0D0F] font-bold text-xs shadow-md shadow-[#D4AF5A]/15 transition-all flex items-center gap-2 cursor-pointer"
                            >
                                <Plus className="w-4 h-4 stroke-[3]" />
                                <span>Add Promotion</span>
                            </button>
                        </div>
                    </div>
                </div>

                {/* ── PROMOTIONS LIST ────────────────────────────────────── */}
                {promotions.length === 0 ? (
                    <div className="rounded-3xl t-bg-card border t-border p-12 text-center shadow-xl">
                        <Gift className="w-12 h-12 mx-auto text-zinc-600 mb-3" />
                        <h3 className="text-base font-bold t-text-primary">No active promotions</h3>
                        <p className="text-xs t-text-muted mt-1 max-w-sm mx-auto">
                            No special offers or promo campaigns have been created yet. Click "+ Add Promotion" above to launch one.
                        </p>
                    </div>
                ) : (
                    <div className="space-y-6">
                        {/* Active Campaigns */}
                        {active.length > 0 && (
                            <div className="space-y-3">
                                <div className="text-xs font-bold uppercase tracking-wider text-[#D4AF5A] flex items-center gap-2 px-1">
                                    <Eye className="w-3.5 h-3.5" />
                                    <span>Active Campaigns ({active.length})</span>
                                </div>
                                <div className="space-y-3">
                                    {active.map(p => (
                                        <PromotionCard key={p.id} promo={p} onEdit={openEdit} onDelete={setDeleteId} />
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Inactive Campaigns */}
                        {inactive.length > 0 && (
                            <div className="space-y-3 pt-2">
                                <div className="text-xs font-bold uppercase tracking-wider t-text-muted flex items-center gap-2 px-1">
                                    <EyeOff className="w-3.5 h-3.5" />
                                    <span>Hidden / Inactive ({inactive.length})</span>
                                </div>
                                <div className="space-y-3">
                                    {inactive.map(p => (
                                        <PromotionCard key={p.id} promo={p} onEdit={openEdit} onDelete={setDeleteId} />
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* ── MODAL: CREATE / EDIT PROMOTION ──────────────────────── */}
            {showModal && (
                <div
                    className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto"
                    onClick={() => setShowModal(false)}
                >
                    <div
                        className="t-bg-card border t-border rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl space-y-5 my-8"
                        onClick={e => e.stopPropagation()}
                    >
                        <div className="border-b t-border pb-4 flex items-center justify-between">
                            <h3 className="text-lg font-bold t-text-primary flex items-center gap-2">
                                <Gift className="w-5 h-5 text-[#D4AF5A]" />
                                <span>{editing ? 'Edit Promotion' : 'Create New Promotion'}</span>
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
                            <div className="space-y-1.5">
                                <label className="text-xs font-semibold t-text-secondary block">Campaign Title *</label>
                                <input
                                    type="text"
                                    value={data.title}
                                    onChange={e => setData('title', e.target.value)}
                                    required
                                    placeholder="e.g. Free Shipping on Bulk NFC Cards"
                                    className="w-full t-bg-surface border t-border focus:border-[#D4AF5A] rounded-2xl px-4 py-2.5 text-sm t-text-primary focus:outline-none focus:ring-1 focus:ring-[#D4AF5A]"
                                />
                                {errors.title && <p className="text-xs text-rose-400 mt-1">{errors.title}</p>}
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-xs font-semibold t-text-secondary block">Description</label>
                                <textarea
                                    rows={3}
                                    value={data.description}
                                    onChange={e => setData('description', e.target.value)}
                                    placeholder="Brief explanation of the offer terms or qualification rules..."
                                    className="w-full t-bg-surface border t-border focus:border-[#D4AF5A] rounded-2xl px-4 py-2.5 text-sm t-text-primary focus:outline-none focus:ring-1 focus:ring-[#D4AF5A] resize-none"
                                />
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-xs font-semibold t-text-secondary block">Banner Image URL</label>
                                <input
                                    type="url"
                                    value={data.image_url}
                                    onChange={e => setData('image_url', e.target.value)}
                                    placeholder="https://..."
                                    className="w-full t-bg-surface border t-border focus:border-[#D4AF5A] rounded-2xl px-4 py-2.5 text-sm t-text-primary focus:outline-none focus:ring-1 focus:ring-[#D4AF5A] font-mono text-xs"
                                />
                                {data.image_url && (
                                    <div className="mt-2 rounded-xl overflow-hidden border t-border max-h-36 bg-black/20">
                                        <img
                                            src={data.image_url}
                                            alt="Preview"
                                            onError={e => (e.currentTarget.style.display = 'none')}
                                            className="w-full h-36 object-cover"
                                        />
                                    </div>
                                )}
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-xs font-semibold t-text-secondary block">Call-to-Action Link (URL)</label>
                                <input
                                    type="text"
                                    value={data.call_to_action_link}
                                    onChange={e => setData('call_to_action_link', e.target.value)}
                                    placeholder="https://... or /card-orders"
                                    className="w-full t-bg-surface border t-border focus:border-[#D4AF5A] rounded-2xl px-4 py-2.5 text-sm t-text-primary focus:outline-none focus:ring-1 focus:ring-[#D4AF5A] font-mono text-xs"
                                />
                            </div>

                            {/* Active Toggle */}
                            <div className="p-3.5 rounded-2xl t-bg-surface border t-border flex items-center justify-between">
                                <div>
                                    <div className="text-xs font-bold t-text-primary">Campaign Status</div>
                                    <div className="text-[11px] t-text-muted">Display prominently on the public /offers directory</div>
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
                                    {processing ? 'Saving...' : (editing ? 'Save Changes' : 'Publish Promotion')}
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
                            <h3 className="text-base font-bold t-text-primary">Delete Promotion?</h3>
                            <p className="text-xs t-text-muted mt-1 leading-relaxed">
                                This campaign will be immediately unpublished from the public offers page.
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
                                    router.delete(`/admin/promotions/${deleteId}`, {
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

function PromotionCard({
    promo,
    onEdit,
    onDelete
}: {
    promo: Promotion;
    onEdit: (p: Promotion) => void;
    onDelete: (id: number) => void;
}) {
    return (
        <div className="p-5 rounded-2xl t-bg-card border t-border shadow-sm flex flex-col sm:flex-row items-start gap-4 transition-all hover:border-[#D4AF5A]/30">
            {/* Thumbnail */}
            <div className="w-20 h-16 rounded-xl overflow-hidden shrink-0 t-bg-surface border t-border flex items-center justify-center text-[#D4AF5A]">
                {promo.image_url ? (
                    <img
                        src={promo.image_url}
                        alt={promo.title}
                        className="w-full h-full object-cover"
                        onError={e => { (e.currentTarget as HTMLImageElement).style.display = "none"; }}
                    />
                ) : (
                    <Gift className="w-6 h-6" />
                )}
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2.5 mb-1 flex-wrap">
                    <h4 className="font-bold text-sm t-text-primary">{promo.title}</h4>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        promo.is_active
                            ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                            : 'bg-rose-500/15 text-rose-400 border border-rose-500/30'
                    }`}>
                        {promo.is_active ? 'Active' : 'Hidden'}
                    </span>
                </div>

                {promo.description && (
                    <p className="text-xs t-text-secondary line-clamp-2 mb-1.5">
                        {promo.description}
                    </p>
                )}

                {promo.call_to_action_link && (
                    <a
                        href={promo.call_to_action_link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-[#D4AF5A] hover:underline flex items-center gap-1 font-mono"
                    >
                        <span>{promo.call_to_action_link}</span>
                        <ExternalLink className="w-3 h-3" />
                    </a>
                )}
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                <button
                    type="button"
                    onClick={() => onEdit(promo)}
                    className="px-3 py-1.5 rounded-xl t-bg-surface hover:t-bg-subtle border t-border t-text-primary text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
                >
                    <Edit3 className="w-3.5 h-3.5 text-[#D4AF5A]" />
                    <span>Edit</span>
                </button>
                <button
                    type="button"
                    onClick={() => onDelete(promo.id)}
                    className="px-3 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
                >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                </button>
            </div>
        </div>
    );
}
