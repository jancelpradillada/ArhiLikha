import { Head, useForm, router } from '@inertiajs/react';
import DashboardLayout from '@/Layouts/DashboardLayout';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CreditCard } from 'lucide-react';

export default function NfcDesigns({ designs }: { designs: any[] }) {
    const [isCreating, setIsCreating] = useState(false);

    const { data, setData, post, processing, reset, errors } = useForm({
        name: '',
        price: '',
        image: null as File | null,
        back_image: null as File | null,
        is_active: true
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/admin/nfc-designs', {
            onSuccess: () => {
                setIsCreating(false);
                reset();
            }
        });
    };

    return (
        <DashboardLayout title="NFC Designs">
            <Head title="Manage NFC Designs — Admin" />

            <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                    <h2 style={{ fontSize: '24px', fontWeight: 800 }}>Manage NFC Designs</h2>
                    <button 
                        onClick={() => setIsCreating(true)}
                        style={{ background: '#34d399', color: 'black', padding: '8px 16px', borderRadius: '8px', fontWeight: 700, border: 'none', cursor: 'pointer' }}
                    >
                        + Add Design
                    </button>
                </div>

                {/* Add New Design Modal */}
                <AnimatePresence>
                    {isCreating && (
                        <motion.div
                            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                            style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(8px)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}
                            onClick={() => { setIsCreating(false); reset(); }}
                        >
                            <motion.div
                                initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 20 }}
                                style={{ background: '#0f0f1a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '24px', width: '100%', maxWidth: '600px', overflow: 'hidden', boxShadow: '0 24px 60px rgba(0,0,0,0.5)' }}
                                onClick={(e) => e.stopPropagation()}
                            >
                                <div style={{ padding: '24px', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <h3 style={{ margin: 0, fontSize: '20px', fontWeight: 800 }}>Add NFC Design</h3>
                                    <button onClick={() => { setIsCreating(false); reset(); }} style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.5)', cursor: 'pointer', fontSize: '20px' }}>✕</button>
                                </div>
                                <form onSubmit={submit} style={{ padding: '24px' }}>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                                        <div>
                                            <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: 600 }}>Design Name</label>
                                            <input 
                                                type="text" required 
                                                value={data.name} onChange={e => setData('name', e.target.value)}
                                                style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(0,0,0,0.2)', color: 'white' }}
                                            />
                                            {errors.name && <div style={{ color: '#f87171', fontSize: '12px', marginTop: '4px' }}>{errors.name}</div>}
                                        </div>
                                        <div>
                                            <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: 600 }}>Price (PHP)</label>
                                            <input 
                                                type="number" required min="0" step="0.01"
                                                value={data.price} onChange={e => setData('price', e.target.value)}
                                                style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(0,0,0,0.2)', color: 'white' }}
                                            />
                                            {errors.price && <div style={{ color: '#f87171', fontSize: '12px', marginTop: '4px' }}>{errors.price}</div>}
                                        </div>
                                    </div>

                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                                        <div>
                                            <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: 600 }}>Card Image (Front)</label>
                                            <input 
                                                type="file" required accept="image/*"
                                                onChange={e => setData('image', e.target.files?.[0] || null)}
                                                style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(0,0,0,0.2)', color: 'white', fontSize: '13px' }}
                                            />
                                            {errors.image && <div style={{ color: '#f87171', fontSize: '12px', marginTop: '4px' }}>{errors.image}</div>}
                                        </div>
                                        <div>
                                            <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: 600 }}>Card Image (Back) <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: '12px' }}>(Optional)</span></label>
                                            <input 
                                                type="file" accept="image/*"
                                                onChange={e => setData('back_image', e.target.files?.[0] || null)}
                                                style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(0,0,0,0.2)', color: 'white', fontSize: '13px' }}
                                            />
                                            {errors.back_image && <div style={{ color: '#f87171', fontSize: '12px', marginTop: '4px' }}>{errors.back_image}</div>}
                                        </div>
                                    </div>

                                    <div style={{ marginBottom: '24px' }}>
                                        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                                            <input 
                                                type="checkbox" 
                                                checked={data.is_active} onChange={e => setData('is_active', e.target.checked)}
                                                style={{ width: '16px', height: '16px' }}
                                            />
                                            <span style={{ fontSize: '14px', fontWeight: 600 }}>Active (Visible to users)</span>
                                        </label>
                                    </div>

                                    <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '20px' }}>
                                        <button 
                                            type="button" onClick={() => { setIsCreating(false); reset(); }}
                                            style={{ background: 'rgba(255,255,255,0.1)', color: 'white', padding: '10px 20px', borderRadius: '8px', fontWeight: 600, border: 'none', cursor: 'pointer' }}
                                        >
                                            Cancel
                                        </button>
                                        <button 
                                            type="submit" disabled={processing}
                                            style={{ background: '#7c3aed', color: 'white', padding: '10px 20px', borderRadius: '8px', fontWeight: 700, border: 'none', cursor: 'pointer' }}
                                        >
                                            {processing ? 'Saving...' : 'Save Design'}
                                        </button>
                                    </div>
                                </form>
                            </motion.div>
                        </motion.div>
                    )}
                </AnimatePresence>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' }}>
                    {designs.map(design => (
                        <div key={design.id} style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px', overflow: 'hidden' }}>
                            <div style={{ display: 'flex', height: '160px', background: 'rgba(0,0,0,0.2)' }}>
                                <div style={{ flex: 1, position: 'relative', borderRight: '1px solid rgba(255,255,255,0.05)' }}>
                                    <div style={{ position: 'absolute', top: 6, left: 6, background: 'rgba(0,0,0,0.6)', padding: '2px 6px', borderRadius: '4px', fontSize: '10px', fontWeight: 700, color: 'rgba(255,255,255,0.6)' }}>FRONT</div>
                                    <img src={design.image_path} alt={`${design.name} Front`} style={{ width: '100%', height: '100%', objectFit: 'contain', padding: '16px' }} />
                                </div>
                                <div style={{ flex: 1, position: 'relative' }}>
                                    <div style={{ position: 'absolute', top: 6, left: 6, background: 'rgba(0,0,0,0.6)', padding: '2px 6px', borderRadius: '4px', fontSize: '10px', fontWeight: 700, color: 'rgba(255,255,255,0.6)' }}>BACK</div>
                                    {design.back_image_path ? (
                                        <img src={design.back_image_path} alt={`${design.name} Back`} style={{ width: '100%', height: '100%', objectFit: 'contain', padding: '16px' }} />
                                    ) : (
                                        <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'rgba(255,255,255,0.2)', fontSize: '12px' }}>
                                            No Back Image
                                        </div>
                                    )}
                                </div>
                            </div>
                            
                            <div style={{ padding: '20px', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                                <h3 style={{ margin: '0 0 8px', fontSize: '18px', fontWeight: 700 }}>{design.name}</h3>
                                <div style={{ color: '#34d399', fontWeight: 800, marginBottom: '12px' }}>PHP {Number(design.price).toLocaleString(undefined, {minimumFractionDigits: 2})}</div>
                                <div style={{ fontSize: '12px', color: design.is_active ? '#a78bfa' : 'rgba(255,255,255,0.4)', fontWeight: 600 }}>
                                    {design.is_active ? '● Active' : '○ Inactive'}
                                </div>
                                <button
                                    onClick={() => {
                                        if (confirm('Delete this design?')) {
                                            router.delete(`/admin/nfc-designs/${design.id}`);
                                        }
                                    }}
                                    style={{ marginTop: '16px', background: 'rgba(239,68,68,0.1)', color: '#f87171', border: 'none', padding: '8px 12px', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontWeight: 600, width: '100%', transition: 'all 0.2s' }}
                                    onMouseEnter={e => e.currentTarget.style.background = 'rgba(239,68,68,0.2)'}
                                    onMouseLeave={e => e.currentTarget.style.background = 'rgba(239,68,68,0.1)'}
                                >
                                    Delete Design
                                </button>
                            </div>
                        </div>
                    ))}
                    
                    {designs.length === 0 && (
                        <div style={{ gridColumn: '1 / -1', padding: '60px', textAlign: 'center', color: 'rgba(255,255,255,0.4)', background: 'rgba(255,255,255,0.02)', borderRadius: '24px', border: '1px dashed rgba(255,255,255,0.1)' }}>
                            <div style={{ fontSize: '32px', marginBottom: '16px', opacity: 0.5 }}><CreditCard className="inline-block w-5 h-5 mr-1 align-text-bottom" /></div>
                            No NFC designs added yet. Upload one to allow users to buy!
                        </div>
                    )}
                </div>
            </div>
        </DashboardLayout>
    );
}
