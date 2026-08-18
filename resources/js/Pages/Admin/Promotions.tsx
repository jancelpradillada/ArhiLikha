import { Head, useForm, router } from '@inertiajs/react';
import { useState } from 'react';
import DashboardLayout from '@/Layouts/DashboardLayout';
import { Promotion } from '@/types';
import { Gift, Trash2 } from 'lucide-react';

interface Props { promotions: Promotion[]; }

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

const blank = { title: '', description: '', image_url: '', call_to_action_link: '', is_active: true };

export default function Promotions({ promotions }: Props) {
    const [showModal, setShowModal] = useState(false);
    const [editing, setEditing] = useState<Promotion | null>(null);
    const [deleteId, setDeleteId] = useState<number | null>(null);

    const { data, setData, post, patch, processing, errors, reset, transform } = useForm(blank as any);

    const openAdd = () => { setEditing(null); reset(); setData(blank as any); setShowModal(true); };
    const openEdit = (p: Promotion) => {
        setEditing(p);
        setData({ title: p.title, description: p.description ?? '', image_url: p.image_url ?? '', call_to_action_link: p.call_to_action_link ?? '', is_active: p.is_active } as any);
        setShowModal(true);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        transform((data) => ({
            ...data,
            image_url: (data.image_url as string).trim() || null,
            call_to_action_link: (data.call_to_action_link as string).trim() || null,
            description: (data.description as string).trim() || null,
        }));
        if (editing) {
            patch(`/admin/promotions/${editing.id}`, { onSuccess: () => { setShowModal(false); setEditing(null); } });
        } else {
            post('/admin/promotions', { onSuccess: () => { setShowModal(false); reset(); } });
        }
    };

    const active = promotions.filter(p => p.is_active);
    const inactive = promotions.filter(p => !p.is_active);

    return (
        <DashboardLayout title="Promotions & Offers">
            <Head title="Promotions — Admin" />

            <div style={{ maxWidth: '960px', margin: '0 auto' }}>
                {/* Header */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '28px' }}>
                    <div>
                        <h2 style={{ fontSize: '24px', fontWeight: 800, margin: '0 0 4px' }}>Promotions & Offers</h2>
                        <p style={{ color: 'rgba(255,255,255,0.5)', margin: 0, fontSize: '14px' }}>
                            Manage special offer cards shown on the public <strong>/offers</strong> page.
                            <span style={{ marginLeft: '8px', fontSize: '11px', padding: '2px 8px', borderRadius: '99px', background: 'rgba(5,150,105,0.15)', color: '#34d399', border: '1px solid rgba(5,150,105,0.3)' }}>
                                {active.length} active
                            </span>
                        </p>
                    </div>
                    <button onClick={openAdd} style={{ background: 'linear-gradient(135deg, #7c3aed, #6d28d9)', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '12px', fontWeight: 700, cursor: 'pointer', fontSize: '14px' }}>
                        + Add Promotion
                    </button>
                </div>

                {/* Promotions list */}
                {promotions.length === 0 ? (
                    <div style={{ ...card, textAlign: 'center', padding: '48px', color: 'rgba(255,255,255,0.4)' }}>
                        <div style={{ fontSize: '48px', marginBottom: '12px' }}><Gift className="inline-block w-5 h-5 mr-1 align-text-bottom" /></div>
                        No promotions yet. Click "Add Promotion" to create the first one.
                    </div>
                ) : (
                    <>
                        {/* Active */}
                        {active.length > 0 && (
                            <>
                                <div style={{ fontSize: '11px', fontWeight: 700, color: 'rgba(255,255,255,0.3)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '10px' }}>Active</div>
                                {active.map(p => <PromotionRow key={p.id} promo={p} onEdit={openEdit} onDelete={setDeleteId} />)}
                            </>
                        )}

                        {/* Inactive */}
                        {inactive.length > 0 && (
                            <>
                                <div style={{ fontSize: '11px', fontWeight: 700, color: 'rgba(255,255,255,0.3)', letterSpacing: '0.1em', textTransform: 'uppercase', margin: '20px 0 10px' }}>Hidden</div>
                                {inactive.map(p => <PromotionRow key={p.id} promo={p} onEdit={openEdit} onDelete={setDeleteId} />)}
                            </>
                        )}
                    </>
                )}
            </div>

            {/* ── MODAL ─────────────────────────────────────────────────── */}
            {showModal && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }} onClick={() => setShowModal(false)}>
                    <div style={{ background: '#0d1030', border: '1px solid rgba(139,92,246,0.25)', borderRadius: '20px', padding: '28px', width: '100%', maxWidth: '560px' }} onClick={e => e.stopPropagation()}>
                        <h3 style={{ fontSize: '20px', fontWeight: 800, margin: '0 0 20px' }}>{editing ? 'Edit Promotion' : 'Add Promotion'}</h3>
                        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                            <div>
                                <label style={lbl}>Title *</label>
                                <input style={inp} value={data.title} onChange={e => setData('title', e.target.value)} required />
                                {errors.title && <div style={{ color: '#f87171', fontSize: '12px', marginTop: '4px' }}>{errors.title}</div>}
                            </div>
                            <div>
                                <label style={lbl}>Description</label>
                                <textarea style={{ ...inp, minHeight: '90px', resize: 'vertical' }} value={data.description} onChange={e => setData('description', e.target.value)} />
                            </div>
                            <div>
                                <label style={lbl}>Image URL</label>
                                <input style={inp} value={data.image_url} onChange={e => setData('image_url', e.target.value)} placeholder="https://…" />
                                {data.image_url && (
                                    <img src={data.image_url} alt="preview" onError={e => (e.currentTarget.style.display = 'none')} style={{ marginTop: '8px', width: '100%', maxHeight: '140px', objectFit: 'cover', borderRadius: '10px' }} />
                                )}
                            </div>
                            <div>
                                <label style={lbl}>Call-to-action Link (URL)</label>
                                <input style={inp} value={data.call_to_action_link} onChange={e => setData('call_to_action_link', e.target.value)} placeholder="https://…" />
                            </div>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', fontSize: '14px', fontWeight: 600 }}>
                                <input type="checkbox" checked={data.is_active as any} onChange={e => setData('is_active', e.target.checked as any)} style={{ width: '18px', height: '18px', accentColor: '#7c3aed' }} />
                                Active (visible on /offers page)
                            </label>
                            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '4px' }}>
                                <button type="button" onClick={() => setShowModal(false)} style={{ padding: '10px 20px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: 'white', borderRadius: '10px', cursor: 'pointer', fontWeight: 600 }}>Cancel</button>
                                <button type="submit" disabled={processing} style={{ padding: '10px 24px', background: 'linear-gradient(135deg, #7c3aed, #6d28d9)', color: 'white', border: 'none', borderRadius: '10px', cursor: 'pointer', fontWeight: 700 }}>
                                    {processing ? 'Saving…' : (editing ? 'Save Changes' : 'Create Promotion')}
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
                        <h3 style={{ fontWeight: 800, marginBottom: '8px' }}>Delete this promotion?</h3>
                        <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '14px', marginBottom: '20px' }}>It will be removed from the public offers page immediately.</p>
                        <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
                            <button onClick={() => setDeleteId(null)} style={{ padding: '10px 20px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: 'white', borderRadius: '10px', cursor: 'pointer', fontWeight: 600 }}>Cancel</button>
                            <button onClick={() => { router.delete(`/admin/promotions/${deleteId}`, { onSuccess: () => setDeleteId(null) }); }} style={{ padding: '10px 20px', background: 'rgba(239,68,68,0.8)', color: 'white', border: 'none', borderRadius: '10px', cursor: 'pointer', fontWeight: 700 }}>Delete</button>
                        </div>
                    </div>
                </div>
            )}
        </DashboardLayout>
    );
}

function PromotionRow({ promo, onEdit, onDelete }: { promo: Promotion; onEdit: (p: Promotion) => void; onDelete: (id: number) => void }) {
    return (
        <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px', padding: '20px', marginBottom: '12px', display: 'flex', alignItems: 'flex-start', gap: '16px' }}>
            {/* Thumbnail */}
            <div style={{ width: '72px', height: '56px', borderRadius: '10px', overflow: 'hidden', flexShrink: 0, background: 'rgba(139,92,246,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px' }}>
                {promo.image_url
                    ? <img src={promo.image_url} alt={promo.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={e => { (e.currentTarget as HTMLImageElement).style.display = "none"; }} />
                    : <Gift className="inline-block w-5 h-5 mr-1 align-text-bottom" />
                }
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px', flexWrap: 'wrap' }}>
                    <span style={{ fontWeight: 800 }}>{promo.title}</span>
                    <span style={{ fontSize: '10px', fontWeight: 700, padding: '2px 8px', borderRadius: '99px', background: promo.is_active ? 'rgba(5,150,105,0.15)' : 'rgba(239,68,68,0.12)', color: promo.is_active ? '#34d399' : '#f87171', border: `1px solid ${promo.is_active ? 'rgba(5,150,105,0.3)' : 'rgba(239,68,68,0.2)'}` }}>
                        {promo.is_active ? 'Active' : 'Hidden'}
                    </span>
                </div>
                {promo.description && <p style={{ margin: '0 0 4px', fontSize: '13px', color: 'rgba(255,255,255,0.5)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{promo.description}</p>}
                {promo.call_to_action_link && <a href={promo.call_to_action_link} target="_blank" rel="noopener" style={{ fontSize: '12px', color: '#a78bfa' }}>{promo.call_to_action_link}</a>}
            </div>
            <div style={{ display: 'flex', gap: '6px', flexShrink: 0 }}>
                <button onClick={() => onEdit(promo)} style={{ padding: '6px 14px', background: 'rgba(139,92,246,0.12)', border: '1px solid rgba(139,92,246,0.3)', color: '#a78bfa', borderRadius: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: 600 }}>Edit</button>
                <button onClick={() => onDelete(promo.id)} style={{ padding: '6px 14px', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', color: '#f87171', borderRadius: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: 600 }}>Delete</button>
            </div>
        </div>
    );
}
