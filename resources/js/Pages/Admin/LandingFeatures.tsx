import { Head, useForm, router } from '@inertiajs/react';
import { useState } from 'react';
import DashboardLayout from '@/Layouts/DashboardLayout';
import { LandingFeature } from '@/types';
import { Sparkles, Trash2 } from 'lucide-react';

interface Props {
    features: LandingFeature[];
}

const defaultGradients = [
    'from-violet-500 to-purple-600',
    'from-rose-500 to-pink-600',
    'from-amber-500 to-orange-500',
    'from-emerald-500 to-teal-500',
    'from-sky-500 to-blue-600',
    'from-indigo-500 to-violet-600',
];

const card: React.CSSProperties = {
    background: 'rgba(255,255,255,0.02)',
    border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: '16px',
    padding: '24px',
    marginBottom: '16px',
};

const inp: React.CSSProperties = {
    width: '100%', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: '10px', padding: '10px 14px', color: 'white', outline: 'none', boxSizing: 'border-box',
    fontFamily: 'inherit', fontSize: '14px',
};

const lbl: React.CSSProperties = {
    display: 'block', fontSize: '12px', fontWeight: 600, color: 'rgba(255,255,255,0.5)', marginBottom: '6px',
};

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
        glow_color: 'rgba(139,92,246,0.25)',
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
        transform((data) => ({
            ...data,
            perks: (data.perks as string[]).filter(p => p.trim() !== '')
        }));
        
        if (editing) {
            patch(`/admin/landing/features/${editing.id}`, {
                onSuccess: () => { setShowModal(false); setEditing(null); },
            });
        } else {
            post('/admin/landing/features', {
                onSuccess: () => { setShowModal(false); reset(); },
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
            <Head title="Landing Features — Admin" />

            <div style={{ maxWidth: '960px', margin: '0 auto' }}>
                {/* Header */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '28px' }}>
                    <div>
                        <h2 style={{ fontSize: '24px', fontWeight: 800, margin: '0 0 4px' }}>Landing Features</h2>
                        <p style={{ color: 'rgba(255,255,255,0.5)', margin: 0, fontSize: '14px' }}>
                            Manage the feature cards shown on the public <strong>/features</strong> page.
                        </p>
                    </div>
                    <button
                        onClick={openAdd}
                        style={{ background: 'linear-gradient(135deg, #7c3aed, #6d28d9)', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '12px', fontWeight: 700, cursor: 'pointer', fontSize: '14px' }}
                    >
                        + Add Feature
                    </button>
                </div>

                {/* Feature List */}
                {features.length === 0 ? (
                    <div style={{ ...card, textAlign: 'center', padding: '48px', color: 'rgba(255,255,255,0.4)' }}>
                        No features yet. Click "Add Feature" to create the first one.
                    </div>
                ) : (
                    features.map(f => (
                        <div key={f.id} style={{ ...card, display: 'flex', alignItems: 'flex-start', gap: '16px' }}>
                            {/* Icon preview */}
                            <div style={{ width: '52px', height: '52px', borderRadius: '14px', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '26px', background: `linear-gradient(135deg, var(--tw-gradient-stops))` }} className={`bg-gradient-to-br ${f.gradient}`}>
                                {f.icon}
                            </div>

                            <div style={{ flex: 1, minWidth: 0 }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
                                    <span style={{ fontWeight: 800, fontSize: '16px' }}>{f.title}</span>
                                    {f.tagline && <span style={{ fontSize: '12px', color: '#a78bfa', fontWeight: 600 }}>— {f.tagline}</span>}
                                    <span style={{
                                        fontSize: '10px', fontWeight: 700, padding: '2px 8px', borderRadius: '99px',
                                        background: f.is_active ? 'rgba(5,150,105,0.15)' : 'rgba(239,68,68,0.12)',
                                        color: f.is_active ? '#34d399' : '#f87171',
                                        border: `1px solid ${f.is_active ? 'rgba(5,150,105,0.3)' : 'rgba(239,68,68,0.2)'}`,
                                    }}>
                                        {f.is_active ? 'Active' : 'Hidden'}
                                    </span>
                                </div>
                                <p style={{ margin: '0 0 8px', fontSize: '13px', color: 'rgba(255,255,255,0.5)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                    {f.description}
                                </p>
                                {f.perks && f.perks.length > 0 && (
                                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                                        {f.perks.map(p => (
                                            <span key={p} style={{ fontSize: '11px', background: 'rgba(139,92,246,0.1)', border: '1px solid rgba(139,92,246,0.2)', borderRadius: '6px', padding: '2px 8px', color: '#c4b5fd' }}>✓ {p}</span>
                                        ))}
                                    </div>
                                )}
                            </div>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', flexShrink: 0 }}>
                                <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.3)', textAlign: 'center' }}>#{f.sort_order}</span>
                                <button onClick={() => openEdit(f)} style={{ padding: '6px 14px', background: 'rgba(139,92,246,0.12)', border: '1px solid rgba(139,92,246,0.3)', color: '#a78bfa', borderRadius: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: 600 }}>
                                    Edit
                                </button>
                                <button onClick={() => setDeleteId(f.id)} style={{ padding: '6px 14px', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', color: '#f87171', borderRadius: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: 600 }}>
                                    Delete
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* ── CREATE / EDIT MODAL ─────────────────────────────────── */}
            {showModal && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }} onClick={() => setShowModal(false)}>
                    <div style={{ background: '#0d1030', border: '1px solid rgba(139,92,246,0.25)', borderRadius: '20px', padding: '28px', width: '100%', maxWidth: '600px', maxHeight: '90vh', overflowY: 'auto' }} onClick={e => e.stopPropagation()}>
                        <h3 style={{ fontSize: '20px', fontWeight: 800, margin: '0 0 20px' }}>{editing ? 'Edit Feature' : 'Add Feature'}</h3>
                        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                            <div style={{ display: 'grid', gridTemplateColumns: '80px 1fr', gap: '12px' }}>
                                <div>
                                    <label style={lbl}>Icon</label>
                                    <input style={{ ...inp, textAlign: 'center', fontSize: '24px' }} value={data.icon} onChange={e => setData('icon', e.target.value)} maxLength={4} />
                                </div>
                                <div>
                                    <label style={lbl}>Title *</label>
                                    <input style={inp} value={data.title} onChange={e => setData('title', e.target.value)} required />
                                    {errors.title && <div style={{ color: '#f87171', fontSize: '12px', marginTop: '4px' }}>{errors.title}</div>}
                                </div>
                            </div>
                            <div>
                                <label style={lbl}>Tagline (short subtitle)</label>
                                <input style={inp} value={data.tagline} onChange={e => setData('tagline', e.target.value)} placeholder="e.g. Zero friction, maximum impact." />
                            </div>
                            <div>
                                <label style={lbl}>Description *</label>
                                <textarea style={{ ...inp, minHeight: '90px', resize: 'vertical' }} value={data.description} onChange={e => setData('description', e.target.value)} required />
                            </div>
                            <div>
                                <label style={lbl}>Perks (bullet points)</label>
                                {(data.perks as string[]).map((perk, idx) => (
                                    <div key={idx} style={{ display: 'flex', gap: '8px', marginBottom: '6px', alignItems: 'center' }}>
                                        <input
                                            style={{ ...inp, flex: 1 }}
                                            value={perk}
                                            onChange={e => updatePerk(idx, e.target.value)}
                                            placeholder={`Perk ${idx + 1}`}
                                        />
                                        <button
                                            type="button"
                                            onClick={() => removePerk(idx)}
                                            title="Remove perk"
                                            style={{ padding: '0', width: '34px', height: '34px', flexShrink: 0, background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.25)', color: '#f87171', borderRadius: '8px', cursor: 'pointer', fontWeight: 700, fontSize: '16px', lineHeight: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                                        >×</button>
                                    </div>
                                ))}
                                <button type="button" onClick={addPerk} style={{ fontSize: '12px', color: '#a78bfa', background: 'none', border: 'none', cursor: 'pointer', padding: 0, marginTop: '2px' }}>+ Add perk</button>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                                <div>
                                    <label style={lbl}>Gradient classes</label>
                                    <select style={inp} value={data.gradient} onChange={e => setData('gradient', e.target.value)}>
                                        {defaultGradients.map(g => <option key={g} value={g}>{g}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label style={lbl}>Sort order</label>
                                    <input style={inp} type="number" min={1} value={data.sort_order} onChange={e => setData('sort_order', parseInt(e.target.value) as any)} />
                                </div>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <input type="checkbox" id="feat-active" checked={data.is_active as any} onChange={e => setData('is_active', e.target.checked as any)} style={{ width: '18px', height: '18px', accentColor: '#7c3aed' }} />
                                <label htmlFor="feat-active" style={{ fontSize: '14px', fontWeight: 600, cursor: 'pointer' }}>Active (visible on the page)</label>
                            </div>
                            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '8px' }}>
                                <button type="button" onClick={() => setShowModal(false)} style={{ padding: '10px 20px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: 'white', borderRadius: '10px', cursor: 'pointer', fontWeight: 600 }}>Cancel</button>
                                <button type="submit" disabled={processing} style={{ padding: '10px 24px', background: 'linear-gradient(135deg, #7c3aed, #6d28d9)', color: 'white', border: 'none', borderRadius: '10px', cursor: 'pointer', fontWeight: 700 }}>
                                    {processing ? 'Saving…' : (editing ? 'Save Changes' : 'Create Feature')}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* ── DELETE CONFIRM ──────────────────────────────────────── */}
            {deleteId !== null && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center' }} onClick={() => setDeleteId(null)}>
                    <div style={{ background: '#0d1030', border: '1px solid rgba(239,68,68,0.3)', borderRadius: '16px', padding: '28px', maxWidth: '400px', textAlign: 'center' }} onClick={e => e.stopPropagation()}>
                        <div style={{ fontSize: '40px', marginBottom: '12px' }}><Trash2 className="inline-block w-5 h-5 mr-1 align-text-bottom" /></div>
                        <h3 style={{ fontWeight: 800, fontSize: '18px', marginBottom: '8px' }}>Delete this feature?</h3>
                        <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '14px', marginBottom: '20px' }}>This action cannot be undone. The card will be removed from the public page immediately.</p>
                        <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
                            <button onClick={() => setDeleteId(null)} style={{ padding: '10px 20px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: 'white', borderRadius: '10px', cursor: 'pointer', fontWeight: 600 }}>Cancel</button>
                            <button onClick={() => handleDelete(deleteId)} style={{ padding: '10px 20px', background: 'rgba(239,68,68,0.8)', color: 'white', border: 'none', borderRadius: '10px', cursor: 'pointer', fontWeight: 700 }}>Delete</button>
                        </div>
                    </div>
                </div>
            )}
        </DashboardLayout>
    );
}
