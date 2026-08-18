import { Head, usePage } from '@inertiajs/react';
import DashboardLayout from '@/Layouts/DashboardLayout';
import { PageProps } from '@/types';
import { useForm } from '@inertiajs/react';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Package, AlertTriangle, Heart, Circle, Landmark, CreditCard, Rocket } from 'lucide-react';

interface PaymentAccount {
    id: string;
    label: string;
    account_name: string;
    account_number: string;
    qr_image_url: string | null;
}

export default function CardOrder({
    designs = [],
    orders = [],
    payment_accounts = [],
}: {
    designs?: any[];
    orders?: any[];
    payment_accounts?: PaymentAccount[];
}) {
    const { auth } = usePage<PageProps>().props;
    const user = auth.user as any;
    const [step, setStep] = useState(1);
    const [previewDesign, setPreviewDesign] = useState<any>(null);

    const { data, setData, post, processing, errors } = useForm({
        nfc_design_id: designs.length > 0 ? designs[0].id : '',
        shipping_name: user?.name || '',
        contact_number: '',
        shipping_address: '',
        payment_method: payment_accounts.length > 0 ? payment_accounts[0].label : 'gcash',
        payment_account_id: payment_accounts.length > 0 ? payment_accounts[0].id : '',
        payment_proof: null as File | null,
    });

    const selectedAccount = payment_accounts.find(a => a.id === data.payment_account_id) ?? null;

    const submitShipping = (e: React.FormEvent) => {
        e.preventDefault();
        setStep(2);
    };

    const submitOrder = (e: React.FormEvent) => {
        e.preventDefault();
        if (!data.payment_proof) {
            alert('Please upload your payment receipt.');
            return;
        }
        post('/dashboard/card-orders');
    };

    const selectedDesign = designs.find(d => d.id == data.nfc_design_id);

    return (
        <DashboardLayout title="Order NFC Card">
            <Head title="Order NFC Card — ArhiLikha" />

            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;600;700;800;900&display=swap');
                * { font-family: 'Outfit', sans-serif; box-sizing: border-box; }
                .field-label { display: block; font-size: 11px; font-weight: 700; color: rgba(255,255,255,0.4); text-transform: uppercase; letter-spacing: 0.1em; margin-bottom: 8px; }
                .field-input { width: 100%; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); border-radius: 14px; padding: 14px 18px; color: white; font-size: 14px; outline: none; transition: border-color 0.2s; font-family: inherit; }
                .field-input:focus { border-color: rgba(124,58,237,0.5); background: rgba(124,58,237,0.05); }
                .field-input::placeholder { color: rgba(255,255,255,0.25); }
                .field-error { color: #f87171; font-size: 12px; margin-top: 6px; }
                .design-card { border: 2px solid rgba(255,255,255,0.08); border-radius: 16px; overflow: hidden; cursor: pointer; transition: all 0.2s; }
                .design-card.selected { border-color: #34d399; box-shadow: 0 0 0 2px #34d399, 0 8px 24px rgba(52,211,153,0.2); transform: translateY(-2px); }
                .pay-btn { border: 1.5px solid rgba(255,255,255,0.1); border-radius: 14px; padding: 14px 16px; cursor: pointer; transition: all 0.2s; display: flex; align-items: center; gap: 12px; background: rgba(255,255,255,0.03); width: 100%; text-align: left; }
                .pay-btn:hover { border-color: rgba(124,58,237,0.35); background: rgba(124,58,237,0.05); }
                .pay-btn.selected { border-color: #7c3aed; background: rgba(124,58,237,0.12); box-shadow: 0 0 0 1px rgba(124,58,237,0.3); }
                .btn-primary { background: linear-gradient(135deg, #7c3aed, #6d28d9); color: white; border: none; padding: 14px 32px; border-radius: 14px; font-weight: 700; font-size: 15px; cursor: pointer; transition: all 0.2s; width: 100%; display: flex; align-items: center; justify-content: center; gap: 8px; }
                .btn-primary:hover { filter: brightness(1.15); transform: translateY(-1px); }
                .btn-primary:disabled { opacity: 0.5; cursor: not-allowed; transform: none; }
                .btn-ghost { background: rgba(255,255,255,0.05); color: rgba(255,255,255,0.5); border: 1px solid rgba(255,255,255,0.08); padding: 12px 24px; border-radius: 12px; font-size: 13px; cursor: pointer; transition: all 0.2s; }
                .btn-ghost:hover { color: white; background: rgba(255,255,255,0.1); }
                .flip-image-inner { position: absolute; width: 100%; height: 100%; transition: transform 0.6s; transform-style: preserve-3d; }
                .design-card:hover .has-back-image .flip-image-inner { transform: rotateY(180deg); }
                .flip-image-front, .flip-image-back { position: absolute; width: 100%; height: 100%; backface-visibility: hidden; }
                .flip-image-back { transform: rotateY(180deg); }
                .flip-hint { position: absolute; top: 8px; right: 8px; background: rgba(0,0,0,0.6); padding: 4px 8px; border-radius: 6px; font-size: 10px; font-weight: 700; opacity: 0; transition: opacity 0.3s; z-index: 10; pointer-events: none; }
                .design-card:hover .flip-hint { opacity: 1; }
                @keyframes auto-flip {
                    0%, 30% { transform: rotateY(0deg); }
                    50%, 80% { transform: rotateY(180deg); }
                    100% { transform: rotateY(360deg); }
                }
                .auto-flipping { animation: auto-flip 6s infinite cubic-bezier(0.4, 0.0, 0.2, 1); }
                @keyframes fadeSlideIn { from { opacity: 0; transform: translateY(-8px); } to { opacity: 1; transform: translateY(0); } }
                .account-details-box { animation: fadeSlideIn 0.25s ease; }
            `}</style>

            {/* FULL SCREEN PREVIEW MODAL */}
            <AnimatePresence>
                {previewDesign && (
                    <motion.div
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.9)', backdropFilter: 'blur(10px)', zIndex: 9999, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '24px' }}
                        onClick={() => setPreviewDesign(null)}
                    >
                        <button
                            style={{ position: 'absolute', top: '24px', right: '24px', background: 'rgba(255,255,255,0.1)', border: 'none', color: 'white', width: '40px', height: '40px', borderRadius: '50%', fontSize: '20px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                            onClick={() => setPreviewDesign(null)}
                        >✕</button>

                        <h3 style={{ color: 'white', fontSize: '24px', fontWeight: 800, marginBottom: '8px', textAlign: 'center' }}>{previewDesign.name}</h3>
                        <p style={{ color: '#34d399', fontSize: '16px', fontWeight: 700, marginBottom: '40px' }}>PHP {Number(previewDesign.price).toLocaleString()}</p>

                        <div style={{ position: 'relative', width: '100%', maxWidth: '340px', aspectRatio: '1.586 / 1', perspective: '1200px' }}>
                            <div className={`flip-image-inner ${previewDesign.back_image_path ? 'auto-flipping' : ''}`} style={{ width: '100%', height: '100%' }}>
                                <div className="flip-image-front" style={{ borderRadius: '16px', overflow: 'hidden', boxShadow: '0 20px 40px rgba(0,0,0,0.5)' }}>
                                    <img src={previewDesign.image_path} alt={previewDesign.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                </div>
                                <div className="flip-image-back" style={{ borderRadius: '16px', overflow: 'hidden', boxShadow: '0 20px 40px rgba(0,0,0,0.5)' }}>
                                    {previewDesign.back_image_path && (
                                        <img src={previewDesign.back_image_path} alt={`${previewDesign.name} Back`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                    )}
                                </div>
                            </div>
                        </div>

                        <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '14px', marginTop: '40px', textAlign: 'center' }}>
                            {previewDesign.back_image_path ? 'Showing front and back of the card' : 'This design only has a front view'}
                        </p>

                        <button
                            className="btn-primary"
                            style={{ marginTop: '24px', maxWidth: '300px' }}
                            onClick={(e) => { e.stopPropagation(); setPreviewDesign(null); }}
                        >
                            Select this Design
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>

            <div style={{ maxWidth: '680px', margin: '0 auto' }}>

                {/* ── PAGE HEADER ──────────────────────────────────────────── */}
                <div style={{ marginBottom: '32px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '8px' }}>
                        <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: 'linear-gradient(135deg, #7c3aed, #db2777)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: "22px" }}>
                            <Package className="inline-block w-5 h-5 mr-1 align-text-bottom" />
                        </div>
                        <div>
                            <h1 style={{ fontSize: "26px", fontWeight: 900, margin: 0 }}>Order NFC Card</h1>
                            <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: '13px', margin: 0 }}>
                                Get your physical smart ID — one-time purchase, lifetime access.
                            </p>
                        </div>
                    </div>
                </div>

                {/* ── STEP 1: Design & Shipping ─────────────────────────── */}
                {step === 1 && (
                    <form onSubmit={submitShipping} style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '24px', padding: '28px' }}>

                        {/* Design Selection */}
                        <div style={{ marginBottom: '24px' }}>
                            <label className="field-label">Available Designs</label>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                                {designs.map(design => (
                                    <div
                                        key={design.id}
                                        className={`design-card ${data.nfc_design_id == design.id ? 'selected' : ''}`}
                                        onClick={() => {
                                            setData('nfc_design_id', design.id);
                                            setPreviewDesign(design);
                                        }}
                                    >
                                        <div style={{ position: 'relative', width: '100%', height: '140px', perspective: '1000px' }} className={design.back_image_path ? 'has-back-image' : ''}>
                                            <div className="flip-image-inner">
                                                <div className="flip-image-front">
                                                    {design.back_image_path && <div className="flip-hint">Hover to flip</div>}
                                                    <img src={design.image_path} alt={design.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                                </div>
                                                <div className="flip-image-back">
                                                    {design.back_image_path && (
                                                        <img src={design.back_image_path} alt={`${design.name} Back`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                        <div style={{ padding: '12px', background: 'rgba(0,0,0,0.4)' }}>
                                            <div style={{ fontWeight: 700, fontSize: '14px', marginBottom: '4px' }}>{design.name}</div>
                                            <div style={{ color: '#34d399', fontSize: '12px', fontWeight: 800 }}>PHP {Number(design.price).toLocaleString()}</div>
                                        </div>
                                    </div>
                                ))}
                                {designs.length === 0 && (
                                    <div style={{ gridColumn: '1/-1', color: 'rgba(255,255,255,0.5)', fontSize: '13px', textAlign: 'center', padding: '20px', border: '1px dashed rgba(255,255,255,0.2)', borderRadius: '12px' }}>
                                        No designs available right now. Please check back later.
                                    </div>
                                )}
                            </div>
                            {errors.nfc_design_id && <p className="field-error">{errors.nfc_design_id}</p>}
                        </div>

                        {/* Shipping Info */}
                        <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '24px' }}>
                            <label className="field-label">Shipping Details</label>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                <div>
                                    <input className="field-input" placeholder="Recipient Name" value={data.shipping_name} onChange={e => setData('shipping_name', e.target.value)} required />
                                    {errors.shipping_name && <p className="field-error">{errors.shipping_name}</p>}
                                </div>
                                <div>
                                    <input className="field-input" placeholder="Contact Number (+63...)" value={data.contact_number} onChange={e => setData('contact_number', e.target.value)} required />
                                    {errors.contact_number && <p className="field-error">{errors.contact_number}</p>}
                                </div>
                                <div>
                                    <textarea
                                        className="field-input"
                                        style={{ resize: 'none', minHeight: '80px' }}
                                        value={data.shipping_address}
                                        onChange={e => setData('shipping_address', e.target.value)}
                                        placeholder="Full Address (House No, Street, Brgy, City, Province, Zip Code)"
                                        required
                                    />
                                    {errors.shipping_address && <p className="field-error">{errors.shipping_address}</p>}
                                </div>
                            </div>
                        </div>

                        <div style={{ marginTop: '24px' }}>
                            <button className="btn-primary" type="submit" disabled={!data.nfc_design_id}>
                                Continue to Payment →
                            </button>
                        </div>
                    </form>
                )}

                {/* ── STEP 2: Payment ──────────────────────────────────────── */}
                {step === 2 && (
                    <form onSubmit={submitOrder} style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '24px', padding: '28px' }}>

                        {/* Order Summary */}
                        <div style={{ background: 'rgba(0,0,0,0.2)', padding: '16px', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.06)', marginBottom: '24px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '14px' }}>
                                <span style={{ color: 'rgba(255,255,255,0.6)' }}>NFC Card ({selectedDesign?.name})</span>
                                <span>PHP {selectedDesign ? Number(selectedDesign.price).toLocaleString() : '0.00'}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '14px' }}>
                                <span style={{ color: 'rgba(255,255,255,0.6)' }}>Lifetime System Access</span>
                                <span style={{ color: '#34d399' }}>INCLUDED</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '12px', paddingTop: '12px', borderTop: '1px dashed rgba(255,255,255,0.1)', fontSize: '18px', fontWeight: 800 }}>
                                <span>Total Due</span>
                                <span style={{ color: '#34d399' }}>PHP {selectedDesign ? Number(selectedDesign.price).toLocaleString() : '0.00'}</span>
                            </div>
                        </div>

                        {/* Payment Account Selection */}
                        <div style={{ marginBottom: '24px' }}>
                            <label className="field-label">Select Payment Account</label>

                            {payment_accounts.length === 0 ? (
                                <div style={{ padding: '16px', border: '1px dashed rgba(255,255,255,0.15)', borderRadius: '12px', color: 'rgba(255,255,255,0.4)', fontSize: '13px', textAlign: "center" }}>
                                    <AlertTriangle className="inline-block w-5 h-5 mr-1 align-text-bottom" /> No payment accounts configured. Please contact the administrator.
                                </div>
                            ) : (
                                <div style={{ display: "flex', flexDirection: 'column', gap: '8px" }}>
                                    {payment_accounts.map(account => (
                                        <button
                                            key={account.id}
                                            type="button"
                                            className={`pay-btn ${data.payment_account_id === account.id ? 'selected' : ''}`}
                                            onClick={() => {
                                                setData('payment_account_id', account.id);
                                                setData('payment_method', account.label);
                                            }}
                                        >
                                            {/* Icon */}
                                            <div style={{
                                                width: '38px', height: '38px', borderRadius: '10px', flexShrink: 0,
                                                background: data.payment_account_id === account.id
                                                    ? 'rgba(124,58,237,0.2)' : 'rgba(255,255,255,0.06)',
                                                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px',
                                            }}>
                                                {account.label.toLowerCase().includes("gcash") ? <Heart className="inline-block w-5 h-5 mr-1 align-text-bottom" />
                                                    : account.label.toLowerCase().includes("maya") ? <Heart className="inline-block w-5 h-5 mr-1 align-text-bottom" />
                                                    : account.label.toLowerCase().includes("paypal") ? <Circle className="inline-block w-5 h-5 mr-1 align-text-bottom" />
                                                    : <Landmark className="inline-block w-5 h-5 mr-1 align-text-bottom" />}
                                            </div>
                                            <div style={{ flex: 1 }}>
                                                <div style={{ fontWeight: 700, fontSize: "14px', color: 'white" }}>{account.label}</div>
                                                <div style={{ color: 'rgba(255,255,255,0.45)', fontSize: '12px', marginTop: '2px' }}>
                                                    {account.account_name} · {account.account_number}
                                                </div>
                                            </div>
                                            {data.payment_account_id === account.id && (
                                                <span style={{ color: '#7c3aed', fontSize: '18px', flexShrink: 0 }}>✓</span>
                                            )}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Selected Account Details Box */}
                        {selectedAccount && (
                            <div className="account-details-box" style={{ marginBottom: '24px', background: 'rgba(124,58,237,0.08)', border: '1px solid rgba(124,58,237,0.25)', borderRadius: '16px', padding: '20px' }}>
                                <div style={{ fontSize: '13px', fontWeight: 700, color: '#a78bfa', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                    <CreditCard className="inline-block w-5 h-5 mr-1 align-text-bottom" /> Send payment to this account
                                </div>

                                <div style={{ display: 'flex', gap: '20px', alignItems: 'flex-start' }}>
                                    {/* QR Code */}
                                    {selectedAccount.qr_image_url && (
                                        <div style={{ flexShrink: 0 }}>
                                            <img
                                                src={selectedAccount.qr_image_url}
                                                alt={`${selectedAccount.label} QR Code`}
                                                style={{ width: '120px', height: '120px', objectFit: 'contain', background: 'white', borderRadius: '12px', padding: '6px' }}
                                            />
                                            <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)', textAlign: 'center', marginTop: '6px' }}>Scan QR to pay</div>
                                        </div>
                                    )}

                                    {/* Account Info */}
                                    <div style={{ flex: 1 }}>
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                            <div>
                                                <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '2px' }}>Account Type</div>
                                                <div style={{ fontSize: '16px', fontWeight: 800, color: 'white' }}>{selectedAccount.label}</div>
                                            </div>
                                            <div>
                                                <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '2px' }}>Account Name</div>
                                                <div style={{ fontSize: '15px', fontWeight: 600, color: 'white' }}>{selectedAccount.account_name}</div>
                                            </div>
                                            <div>
                                                <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '4px' }}>Account Number</div>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                    <span style={{
                                                        fontSize: '20px', fontWeight: 900, letterSpacing: '0.05em', color: '#34d399',
                                                        background: 'rgba(52,211,153,0.1)', border: '1px solid rgba(52,211,153,0.2)',
                                                        borderRadius: '10px', padding: '8px 16px', fontFamily: 'monospace',
                                                    }}>
                                                        {selectedAccount.account_number}
                                                    </span>
                                                    <button
                                                        type="button"
                                                        onClick={() => navigator.clipboard?.writeText(selectedAccount.account_number)}
                                                        style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.6)', borderRadius: '8px', padding: '6px 12px', cursor: 'pointer', fontSize: '12px', fontWeight: 600 }}
                                                    >
                                                        Copy
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div style={{ marginTop: '14px', padding: '10px 14px', background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.2)', borderRadius: '10px', fontSize: '12px', color: '#fcd34d', lineHeight: 1.5 }}>
                                    <AlertTriangle className="inline-block w-5 h-5 mr-1 align-text-bottom" /> Send exactly <strong>PHP {selectedDesign ? Number(selectedDesign.price).toLocaleString() : '—'}</strong> and take a screenshot of the receipt before uploading below.
                                </div>
                            </div>
                        )}

                        {/* Upload Receipt */}
                        <div style={{ marginBottom: '24px' }}>
                            <label className="field-label">Upload Payment Receipt</label>
                            <input
                                type="file" accept="image/*" required
                                onChange={e => setData('payment_proof', e.target.files?.[0] || null)}
                                className="field-input"
                                style={{ padding: '10px', background: 'rgba(0,0,0,0.2)' }}
                            />
                            {errors.payment_proof && <p className="field-error">{errors.payment_proof}</p>}
                        </div>

                        <div style={{ display: 'flex', gap: '10px' }}>
                            <button type="button" className="btn-ghost" onClick={() => setStep(1)} style={{ flex: '0 0 auto', padding: '14px 20px' }}>← Back</button>
                            <button className="btn-primary" type="submit" disabled={processing || payment_accounts.length === 0} style={{ flex: 1 }}>
                                {processing ? 'Placing Order...' : <>Submit Order <Rocket className="inline-block w-5 h-5 mr-1 align-text-bottom" /></>}
                            </button>
                        </div>
                    </form>
                )}

                {/* ── ORDER HISTORY ─────────────────────────────────────────── */}
                {orders && orders.length > 0 && (
                    <div style={{ marginTop: '48px', marginBottom: '48px' }}>
                        <h2 style={{ fontSize: '20px', fontWeight: 800, marginBottom: '24px', color: 'white' }}>Your Order History</h2>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                            {orders.map(order => (
                                <div key={order.id} style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '16px', padding: '20px', display: 'flex', gap: '20px', alignItems: 'center' }}>
                                    {order.nfc_design && (
                                        <div style={{ width: '80px', height: '50px', borderRadius: '8px', overflow: 'hidden', flexShrink: 0 }}>
                                            <img src={order.nfc_design.image_path} alt={order.nfc_design.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                        </div>
                                    )}
                                    <div style={{ flex: 1 }}>
                                        <div style={{ fontSize: '15px', fontWeight: 700, color: 'white' }}>
                                            Order #{order.id.toString().padStart(4, '0')} - {order.nfc_design?.name || 'NFC Card'}
                                        </div>
                                        <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.5)', marginTop: '4px' }}>
                                            Ordered on {new Date(order.created_at).toLocaleDateString()} • {order.shipping_name}
                                        </div>
                                        {order.payment_method && (
                                            <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.35)', marginTop: '2px' }}>
                                                Paid via {order.payment_method}
                                            </div>
                                        )}
                                    </div>
                                    <div style={{ textAlign: 'right' }}>
                                        <span style={{
                                            display: 'inline-block',
                                            padding: '6px 12px',
                                            borderRadius: '8px',
                                            fontSize: '12px',
                                            fontWeight: 700,
                                            textTransform: 'uppercase',
                                            background: order.status === 'pending' ? 'rgba(245,158,11,0.1)' :
                                                        order.status === 'processing' ? 'rgba(59,130,246,0.1)' :
                                                        order.status === 'shipped' ? 'rgba(139,92,246,0.1)' :
                                                        order.status === 'delivered' ? 'rgba(16,185,129,0.1)' : 'rgba(255,255,255,0.1)',
                                            color: order.status === 'pending' ? '#fcd34d' :
                                                   order.status === 'processing' ? '#93c5fd' :
                                                   order.status === 'shipped' ? '#c4b5fd' :
                                                   order.status === 'delivered' ? '#6ee7b7' : 'white',
                                        }}>
                                            {order.status || 'pending'}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

            </div>
        </DashboardLayout>
    );
}
