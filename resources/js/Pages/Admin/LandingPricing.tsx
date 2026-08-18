import { Head, useForm, router } from '@inertiajs/react';
import { useState } from 'react';
import DashboardLayout from '@/Layouts/DashboardLayout';
import { PricingPlan, CompareFeature } from '@/types';
import { Trash2 } from 'lucide-react';

interface Props { plans: PricingPlan[]; }

const card: React.CSSProperties = {
    background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: '16px', padding: '24px', marginBottom: '16px',
};
const inp: React.CSSProperties = {
    width: '100%', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: '10px', padding: '10px 14px', color: 'white', outline: 'none', boxSizing: 'border-box',
    fontFamily: 'inherit', fontSize: '14px',
};
const lbl: React.CSSProperties = {
    display: 'block', fontSize: '12px', fontWeight: 600, color: 'rgba(255,255,255,0.5)', marginBottom: '6px',
};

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
        tier: '', price: '₱', period: '/mo', tagline: '',
        gradient: 'from-slate-800 to-slate-900',
        border_class: 'border-slate-700',
        badge: '',
        card_features: ['', '', ''],
        compare_features: blankCompare,
        cta_label: 'Get Started',
        cta_style: 'bg-white/10 hover:bg-white/20 text-white border border-white/20',
        is_highlighted: false, is_active: true, sort_order: plans.length + 1,
    };

    const { data, setData, post, patch, processing, errors, reset, transform } = useForm(blank as any);

    const openAdd = () => { setEditing(null); reset(); setData(blank as any); setShowModal(true); };

    const openEdit = (p: PricingPlan) => {
        setEditing(p);
        setData({
            tier: p.tier, price: p.price, period: p.period, tagline: p.tagline ?? '',
            gradient: p.gradient, border_class: p.border_class, badge: p.badge ?? '',
            card_features: [...p.card_features, '', '', ''].slice(0, Math.max(p.card_features.length, 3)),
            compare_features: p.compare_features,
            cta_label: p.cta_label, cta_style: p.cta_style,
            is_highlighted: p.is_highlighted, is_active: p.is_active, sort_order: p.sort_order,
        } as any);
        setShowModal(true);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        transform((data) => ({
            ...data,
            card_features: (data.card_features as string[]).filter(f => f.trim() !== ''),
            badge: (data.badge as string).trim() || null,
        }));
        
        if (editing) {
            patch(`/admin/landing/pricing/${editing.id}`, { onSuccess: () => { setShowModal(false); setEditing(null); } });
        } else {
            post('/admin/landing/pricing', { onSuccess: () => { setShowModal(false); reset(); } });
        }
    };

    const updateCardFeature = (i: number, v: string) => {
        const arr = [...(data.card_features as string[])]; arr[i] = v; setData('card_features', arr as any);
    };
    const removeCardFeature = (i: number) => {
        const arr = [...(data.card_features as string[])]; arr.splice(i, 1); setData('card_features', arr as any);
    };
    const addCardFeature = () => setData('card_features', [...(data.card_features as string[]), ''] as any);

    const updateCompare = (i: number, field: 'name' | 'value', v: any) => {
        const arr = [...(data.compare_features as CompareFeature[])];
        arr[i] = { ...arr[i], [field]: field === 'value' ? parseCompareValue(v) : v };
        setData('compare_features', arr as any);
    };
    const addCompareRow = () => setData('compare_features', [...(data.compare_features as CompareFeature[]), { name: '', value: true }] as any);
    const removeCompareRow = (i: number) => {
        const arr = [...(data.compare_features as CompareFeature[])]; arr.splice(i, 1); setData('compare_features', arr as any);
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
            <Head title="Pricing Plans — Admin" />

            <div style={{ maxWidth: '960px', margin: '0 auto' }}>
                {/* Header */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '28px' }}>
                    <div>
                        <h2 style={{ fontSize: '24px', fontWeight: 800, margin: '0 0 4px' }}>Pricing Plans</h2>
                        <p style={{ color: 'rgba(255,255,255,0.5)', margin: 0, fontSize: '14px' }}>
                            Manage the plan cards and comparison table on the public <strong>/pricing</strong> page.
                        </p>
                    </div>
                    <button onClick={openAdd} style={{ background: 'linear-gradient(135deg, #7c3aed, #6d28d9)', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '12px', fontWeight: 700, cursor: 'pointer', fontSize: '14px' }}>
                        + Add Plan
                    </button>
                </div>

                {/* Plan list */}
                {plans.length === 0 ? (
                    <div style={{ ...card, textAlign: 'center', padding: '48px', color: 'rgba(255,255,255,0.4)' }}>No plans yet. Click "Add Plan" to create the first one.</div>
                ) : (
                    plans.map(p => (
                        <div key={p.id} style={{ ...card, display: 'flex', alignItems: 'flex-start', gap: '20px' }}>
                            {/* Color swatch */}
                            <div style={{ width: '56px', height: '56px', borderRadius: '14px', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '22px', fontWeight: 900 }} className={`bg-gradient-to-br ${p.gradient}`}>
                                {p.tier[0]}
                            </div>
                            <div style={{ flex: 1, minWidth: 0 }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px', flexWrap: 'wrap' }}>
                                    <span style={{ fontWeight: 800, fontSize: '18px' }}>{p.tier}</span>
                                    <span style={{ fontWeight: 900, fontSize: '20px', color: '#a78bfa' }}>{p.price}<span style={{ fontSize: '13px', fontWeight: 400, color: 'rgba(255,255,255,0.4)' }}>{p.period}</span></span>
                                    {p.badge && <span style={{ fontSize: '11px', fontWeight: 700, padding: '2px 10px', borderRadius: '99px', background: 'linear-gradient(135deg,#7c3aed,#be185d)', color: 'white' }}>{p.badge}</span>}
                                    <span style={{ fontSize: '10px', fontWeight: 700, padding: '2px 8px', borderRadius: '99px', background: p.is_active ? 'rgba(5,150,105,0.15)' : 'rgba(239,68,68,0.12)', color: p.is_active ? '#34d399' : '#f87171', border: `1px solid ${p.is_active ? 'rgba(5,150,105,0.3)' : 'rgba(239,68,68,0.2)'}` }}>
                                        {p.is_active ? 'Active' : 'Hidden'}
                                    </span>
                                    {p.is_highlighted && <span style={{ fontSize: '10px', fontWeight: 700, padding: '2px 8px', borderRadius: '99px', background: 'rgba(245,158,11,0.15)', color: '#fbbf24', border: '1px solid rgba(245,158,11,0.25)' }}>★ Highlighted</span>}
                                </div>
                                {p.tagline && <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.5)', marginBottom: '8px' }}>{p.tagline}</div>}
                                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                                    {p.card_features.slice(0, 4).map(f => (
                                        <span key={f} style={{ fontSize: '11px', background: 'rgba(139,92,246,0.1)', border: '1px solid rgba(139,92,246,0.2)', borderRadius: '6px', padding: '2px 8px', color: '#c4b5fd' }}>✓ {f}</span>
                                    ))}
                                    {p.card_features.length > 4 && <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.3)' }}>+{p.card_features.length - 4} more</span>}
                                </div>
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', flexShrink: 0 }}>
                                <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.3)', textAlign: 'center' }}>#{p.sort_order}</span>
                                <button onClick={() => openEdit(p)} style={{ padding: '6px 14px', background: 'rgba(139,92,246,0.12)', border: '1px solid rgba(139,92,246,0.3)', color: '#a78bfa', borderRadius: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: 600 }}>Edit</button>
                                <button onClick={() => setDeleteId(p.id)} style={{ padding: '6px 14px', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', color: '#f87171', borderRadius: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: 600 }}>Delete</button>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* ── MODAL ──────────────────────────────────────────────────── */}
            {showModal && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', zIndex: 100, display: 'flex', alignItems: 'flex-start', justifyContent: 'center', padding: '20px', overflowY: 'auto' }} onClick={() => setShowModal(false)}>
                    <div style={{ background: '#0d1030', border: '1px solid rgba(139,92,246,0.25)', borderRadius: '20px', padding: '28px', width: '100%', maxWidth: '700px', marginTop: '20px' }} onClick={e => e.stopPropagation()}>
                        <h3 style={{ fontSize: '20px', fontWeight: 800, margin: '0 0 20px' }}>{editing ? 'Edit Plan' : 'Add Plan'}</h3>
                        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                            {/* Basic info */}
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
                                <div><label style={lbl}>Tier Name *</label><input style={inp} value={data.tier} onChange={e => setData('tier', e.target.value)} required /></div>
                                <div><label style={lbl}>Price *</label><input style={inp} value={data.price} onChange={e => setData('price', e.target.value)} required placeholder="₱149" /></div>
                                <div><label style={lbl}>Period</label><input style={inp} value={data.period} onChange={e => setData('period', e.target.value)} placeholder="/mo" /></div>
                            </div>
                            <div><label style={lbl}>Tagline</label><input style={inp} value={data.tagline} onChange={e => setData('tagline', e.target.value)} /></div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                                <div><label style={lbl}>Badge (e.g. "Most Popular")</label><input style={inp} value={data.badge} onChange={e => setData('badge', e.target.value)} /></div>
                                <div><label style={lbl}>Sort order</label><input style={inp} type="number" min={1} value={data.sort_order} onChange={e => setData('sort_order', parseInt(e.target.value) as any)} /></div>
                            </div>

                            {/* Card features */}
                            <div>
                                <label style={lbl}>Card Feature Bullets *</label>
                                {(data.card_features as string[]).map((f, i) => (
                                    <div key={i} style={{ display: 'flex', gap: '8px', marginBottom: '6px', alignItems: 'center' }}>
                                        <input
                                            style={{ ...inp, flex: 1 }}
                                            value={f}
                                            onChange={e => updateCardFeature(i, e.target.value)}
                                            placeholder={`Feature ${i + 1}`}
                                        />
                                        <button
                                            type="button"
                                            onClick={() => removeCardFeature(i)}
                                            title="Remove bullet"
                                            style={{ padding: '0', width: '34px', height: '34px', flexShrink: 0, background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.25)', color: '#f87171', borderRadius: '8px', cursor: 'pointer', fontWeight: 700, fontSize: '16px', lineHeight: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                                        >×</button>
                                    </div>
                                ))}
                                <button type="button" onClick={addCardFeature} style={{ fontSize: '12px', color: '#a78bfa', background: 'none', border: 'none', cursor: 'pointer', padding: 0, marginTop: '2px' }}>+ Add bullet</button>
                            </div>

                            {/* CTA */}
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '12px' }}>
                                <div><label style={lbl}>CTA Label *</label><input style={inp} value={data.cta_label} onChange={e => setData('cta_label', e.target.value)} required /></div>
                                <div><label style={lbl}>CTA Tailwind classes</label><input style={inp} value={data.cta_style} onChange={e => setData('cta_style', e.target.value)} /></div>
                            </div>

                            {/* Comparison features */}
                            <div>
                                <label style={lbl}>Comparison Table Rows</label>
                                <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '10px', padding: '12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 180px', gap: '6px', marginBottom: '2px' }}>
                                        <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.3)', fontWeight: 700 }}>FEATURE NAME</span>
                                        <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.3)', fontWeight: 700 }}>VALUE <span style={{ fontWeight: 400, opacity: 0.7 }}>(type freely or pick suggestion)</span></span>
                                    </div>
                                    {(data.compare_features as CompareFeature[]).map((cf, i) => (
                                        <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 180px 34px', gap: '8px', alignItems: 'center' }}>
                                            <input
                                                style={{ ...inp, padding: '8px 12px' }}
                                                value={cf.name}
                                                onChange={e => updateCompare(i, 'name', e.target.value)}
                                                placeholder="Feature name"
                                            />
                                            <input
                                                list={`cval-${i}`}
                                                style={{ ...inp, padding: '8px 12px' }}
                                                value={compareValueStr(cf.value)}
                                                onChange={e => updateCompare(i, 'value', e.target.value)}
                                                placeholder="true / false / text"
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
                                                title="Remove row"
                                                style={{ padding: '0', width: '34px', height: '34px', background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.2)', color: '#f87171', borderRadius: '6px', cursor: 'pointer', fontWeight: 700, fontSize: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                                            >×</button>
                                        </div>
                                    ))}
                                    <button type="button" onClick={addCompareRow} style={{ fontSize: '12px', color: '#a78bfa', background: 'none', border: 'none', cursor: 'pointer', padding: '4px 0', textAlign: 'left' }}>+ Add row</button>
                                </div>
                            </div>

                            {/* Toggles */}
                            <div style={{ display: 'flex', gap: '20px' }}>
                                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '14px', fontWeight: 600 }}>
                                    <input type="checkbox" checked={data.is_highlighted as any} onChange={e => setData('is_highlighted', e.target.checked as any)} style={{ width: '18px', height: '18px', accentColor: '#7c3aed' }} />
                                    Highlighted (Most Popular glow)
                                </label>
                                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '14px', fontWeight: 600 }}>
                                    <input type="checkbox" checked={data.is_active as any} onChange={e => setData('is_active', e.target.checked as any)} style={{ width: '18px', height: '18px', accentColor: '#7c3aed' }} />
                                    Active (visible)
                                </label>
                            </div>

                            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '4px' }}>
                                <button type="button" onClick={() => setShowModal(false)} style={{ padding: '10px 20px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: 'white', borderRadius: '10px', cursor: 'pointer', fontWeight: 600 }}>Cancel</button>
                                <button type="submit" disabled={processing} style={{ padding: '10px 24px', background: 'linear-gradient(135deg, #7c3aed, #6d28d9)', color: 'white', border: 'none', borderRadius: '10px', cursor: 'pointer', fontWeight: 700 }}>
                                    {processing ? 'Saving…' : (editing ? 'Save Changes' : 'Create Plan')}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Delete confirm */}
            {deleteId !== null && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center' }} onClick={() => setDeleteId(null)}>
                    <div style={{ background: '#0d1030', border: '1px solid rgba(239,68,68,0.3)', borderRadius: '16px', padding: '28px', maxWidth: '400px', textAlign: 'center' }} onClick={e => e.stopPropagation()}>
                        <div style={{ fontSize: '40px', marginBottom: '12px' }}><Trash2 className="inline-block w-5 h-5 mr-1 align-text-bottom" /></div>
                        <h3 style={{ fontWeight: 800, marginBottom: '8px' }}>Delete this plan?</h3>
                        <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '14px', marginBottom: '20px' }}>This will remove it from the public pricing page immediately.</p>
                        <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
                            <button onClick={() => setDeleteId(null)} style={{ padding: '10px 20px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: 'white', borderRadius: '10px', cursor: 'pointer', fontWeight: 600 }}>Cancel</button>
                            <button onClick={() => { router.delete(`/admin/landing/pricing/${deleteId}`, { onSuccess: () => setDeleteId(null) }); }} style={{ padding: '10px 20px', background: 'rgba(239,68,68,0.8)', color: 'white', border: 'none', borderRadius: '10px', cursor: 'pointer', fontWeight: 700 }}>Delete</button>
                        </div>
                    </div>
                </div>
            )}
        </DashboardLayout>
    );
}
