import { Head, Link, useForm, usePage } from '@inertiajs/react';
import axios from 'axios';
import { useState, useEffect, useRef } from 'react';
import { ShoppingCart, FileText, Package, CreditCard, Target, ShoppingBag, MapPin, Store as StoreIcon, ShieldCheck, Download, ZoomIn } from 'lucide-react';

/* ─────────────────────────────────────────────
   QR Code Lightbox & Download Modal
───────────────────────────────────────────── */
function QRLightboxModal({ qrData, onClose }: { qrData: { url: string; title: string; subtitle: string } | null; onClose: () => void }) {
    if (!qrData) return null;

    const handleDownload = async () => {
        try {
            const response = await fetch(qrData.url);
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `${qrData.title.toLowerCase().replace(/\s+/g, '_')}_qr.png`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            window.URL.revokeObjectURL(url);
        } catch (err) {
            const link = document.createElement('a');
            link.href = qrData.url;
            link.download = 'payment_qr.png';
            link.target = '_blank';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }
    };

    return (
        <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(10px)', zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
            <div onClick={e => e.stopPropagation()} style={{ background: '#0f111a', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '24px', padding: '32px', maxWidth: '420px', width: '100%', textAlign: 'center', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.7)', position: 'relative' }}>
                <button onClick={onClose} style={{ position: 'absolute', top: '16px', right: '16px', background: 'rgba(255,255,255,0.1)', border: 'none', color: 'white', width: '32px', height: '32px', borderRadius: '50%', fontSize: '16px', cursor: 'pointer' }}>✕</button>

                <h3 style={{ fontSize: '20px', fontWeight: 900, margin: '0 0 4px', color: 'white' }}>{qrData.title}</h3>
                <div style={{ color: '#10b981', fontWeight: 800, fontSize: '15px', marginBottom: '20px' }}>{qrData.subtitle}</div>

                <div style={{ background: 'white', padding: '16px', borderRadius: '20px', display: 'inline-block', marginBottom: '24px', boxShadow: '0 10px 25px rgba(0,0,0,0.5)' }}>
                    <img src={qrData.url} alt={qrData.title} style={{ maxWidth: '280px', width: '100%', height: 'auto', display: 'block', borderRadius: '12px' }} />
                </div>

                <div style={{ display: 'flex', gap: '12px' }}>
                    <button type="button" onClick={handleDownload} style={{ flex: 1, background: 'linear-gradient(135deg, #10b981, #059669)', color: 'white', border: 'none', padding: '14px', borderRadius: '12px', fontWeight: 800, fontSize: '14px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', boxShadow: '0 4px 14px rgba(16,185,129,0.3)' }}>
                        <Download className="w-4 h-4" /> Download QR Code
                    </button>
                </div>
            </div>
        </div>
    );
}

export default function Checkout({ profile, allow_cod = true }: any) {
    const [cart, setCart] = useState<any[]>([]);
    const [loaded, setLoaded] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [proofPreview, setProofPreview] = useState<string | null>(null);
    const [lightboxQr, setLightboxQr] = useState<{ url: string; title: string; subtitle: string } | null>(null);

    const { auth } = usePage<any>().props;
    const authUser = auth?.user;

    const { data, setData, post, processing, errors } = useForm({
        customer_name: authUser?.name || '',
        customer_email: authUser?.email || '',
        customer_phone: authUser?.profile_data?.phone || '',
        shipping_address: authUser?.profile_data?.address || '',
        payment_method: (allow_cod ? 'cod' : 'online') as 'online' | 'cod',
        payment_reference: '',
        payment_proof: null as File | null,
        notes: '',
        items: [] as any[],
        promo_code: '',
    });

    // Promo Code State
    const [promoCodeInput, setPromoCodeInput] = useState('');
    const [promoStatus, setPromoStatus] = useState<'none' | 'verifying' | 'valid' | 'invalid'>('none');
    const [promoMessage, setPromoMessage] = useState('');
    const [discountData, setDiscountData] = useState<{ discount_value: number, discount_type: string, calculated_discount: number } | null>(null);

    useEffect(() => {
        const saved = localStorage.getItem(`cart_${profile.username}`);
        if (saved) {
            const parsed = JSON.parse(saved);
            setCart(parsed);
            setData('items', parsed.map((i: any) => ({
                id: i.id,
                quantity: i.quantity,
                // Pass variant selection to backend (Option B)
                selected_variants: i.selected_variants && Object.keys(i.selected_variants).length > 0
                    ? i.selected_variants
                    : undefined,
            })));
        }
        setLoaded(true);
    }, [profile.username]);

    const cartTotal = cart.reduce((sum, item) => sum + (Number(item.price) * item.quantity), 0);
    const hasQuoteItem = cart.some(item => item.is_price_variable);
    const isQuoteOnlyCart = cartTotal === 0 && hasQuoteItem;

    const handleProofChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files?.[0]) {
            setData('payment_proof', e.target.files[0]);
            setProofPreview(URL.createObjectURL(e.target.files[0]));
        }
    };

    const handleVerifyPromo = async () => {
        if (!promoCodeInput.trim()) return;
        setPromoStatus('verifying');
        setPromoMessage('');
        
        try {
            const res = await axios.post(`/p/${profile.username}/store/promo/validate`, {
                code: promoCodeInput,
                cart_total: cartTotal
            });
            setPromoStatus('valid');
            setPromoMessage(res.data.message);
            setDiscountData(res.data.promotion);
            setData('promo_code', res.data.promotion.code);
        } catch (err: any) {
            setPromoStatus('invalid');
            setPromoMessage(err.response?.data?.message || 'Invalid promo code');
            setDiscountData(null);
            setData('promo_code', '');
        }
    };

    const handleClearPromo = () => {
        setPromoCodeInput('');
        setPromoStatus('none');
        setPromoMessage('');
        setDiscountData(null);
        setData('promo_code', '');
    };

    const isFormValid = (
        data.customer_name.trim().length > 0 &&
        data.customer_email.trim().length > 0 &&
        data.shipping_address.trim().length > 0 &&
        (data.payment_method !== 'online' || isQuoteOnlyCart || !!data.payment_proof || (data.payment_reference && data.payment_reference.trim().length > 0))
    );

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!isFormValid) return;
        post(`/p/${profile.username}/store/order`, {
            onSuccess: () => {
                localStorage.removeItem(`cart_${profile.username}`);
            }
        });
    };

    if (!loaded) return null;

    if (cart.length === 0) {
        return (
            <div style={{ minHeight: '100vh', background: '#080A18', color: 'white', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
                <div style={{ fontSize: '48px', marginBottom: '16px', color: '#D4AF6A' }}><ShoppingCart className="w-16 h-16" /></div>
                <h1 style={{ fontWeight: 900, fontSize: '24px', marginBottom: '8px' }}>Your store cart is empty</h1>
                <Link href={`/p/${profile.username}/store`} style={{ color: '#D4AF6A', textDecoration: 'none', fontWeight: 800 }}>← Return to {profile.name}'s Store</Link>
            </div>
        );
    }

    const inputStyle = { width: '100%', background: '#11152B', border: '1px solid #29283A', borderRadius: '12px', padding: '14px', color: 'white', fontSize: '14px', outline: 'none' };
    const labelStyle = { display: 'block', fontSize: '11px', fontWeight: 700, color: '#D4AF6A', textTransform: 'uppercase' as const, letterSpacing: '0.08em', marginBottom: '6px' };

    return (
        <>
            <Head title={`Checkout — ${profile.name}`} />
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;600;700;800;900&display=swap');
                * { font-family: 'Outfit', sans-serif; box-sizing: border-box; }
                body { background: #080A18; color: white; margin: 0; }
                .layout { max-width: 1100px; margin: 0 auto; padding: 32px 20px; display: grid; grid-template-columns: 1.3fr 1fr; gap: 32px; }
                @media (max-width: 860px) { .layout { grid-template-columns: 1fr; display: flex; flex-direction: column-reverse; } }
                
                .shopee-header-bar { background: rgba(8,10,24,0.95); border-bottom: 2px solid #D4AF6A; padding: 16px 24px; display: flex; align-items: center; justify-content: space-between; position: sticky; top: 0; zIndex: 50; backdrop-filter: blur(12px); }
                .address-card { background: #12172F; border: 1px solid #29283A; border-top: 4px solid #D4AF6A; border-radius: 20px; padding: 28px; margin-bottom: 24px; position: relative; }
                .card-box { background: #12172F; border: 1px solid #29283A; border-radius: 20px; padding: 28px; margin-bottom: 24px; }
                
                .btn-shopee-submit { background: linear-gradient(135deg, #7C3AED, #5B21B6); color: white; border: 1px solid rgba(212,175,106,0.3); padding: 18px; border-radius: 14px; font-weight: 900; font-size: 17px; width: 100%; cursor: pointer; transition: all 0.2s; box-shadow: 0 8px 24px rgba(124,58,237,0.35); }
                .btn-shopee-submit:hover:not(:disabled) { filter: brightness(1.1); transform: translateY(-2px); box-shadow: 0 12px 32px rgba(124,58,237,0.5); }
                .btn-shopee-submit:disabled { opacity: 0.6; cursor: not-allowed; }
                
                .payment-btn { flex: 1; padding: 16px; border-radius: 14px; border: 1px solid #29283A; background: #11152B; color: #B8B4A8; font-weight: 700; cursor: pointer; transition: all 0.2s; }
                .payment-btn.active { border-color: #D4AF6A; background: rgba(124,58,237,0.15); color: #FFFFFF; }
            `}</style>

            {/* Store Top Branding Header */}
            <div className="shopee-header-bar">
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{ background: 'linear-gradient(135deg, #10b981, #059669)', color: 'white', padding: '6px 12px', borderRadius: '8px', fontWeight: 900, fontSize: '14px', letterSpacing: '0.05em' }}>
                        STORE
                    </div>
                    <span style={{ fontSize: '18px', fontWeight: 800, color: 'white' }}>Checkout</span>
                </div>
                <Link href={`/p/${profile.username}/store`} style={{ color: 'rgba(255,255,255,0.5)', textDecoration: 'none', fontWeight: 600, fontSize: '13px' }}>
                    ← Back to {profile.name}'s Store
                </Link>
            </div>

            <div className="layout">
                {/* ── LEFT: CHECKOUT FORM ───────────────────────────── */}
                <form onSubmit={handleSubmit}>
                    
                    {/* Delivery Address Card */}
                    <div className="address-card">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#10b981', marginBottom: '16px' }}>
                            <MapPin className="w-5 h-5" />
                            <h2 style={{ fontSize: '16px', fontWeight: 900, margin: 0, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Delivery Address</h2>
                        </div>

                        {authUser ? (
                            <div style={{ background: 'rgba(124,58,237,0.12)', border: '1px solid rgba(124,58,237,0.25)', borderRadius: '12px', padding: '10px 14px', marginBottom: '16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '13px' }}>
                                <span style={{ color: '#c4b5fd' }}>
                                    ✓ Autofilled as <strong>{authUser.name}</strong> ({authUser.email})
                                </span>
                                <Link href="/dashboard/purchases" style={{ color: '#a78bfa', textDecoration: 'none', fontWeight: 700, fontSize: '12px' }}>
                                    My Purchases →
                                </Link>
                            </div>
                        ) : (
                            <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '12px', padding: '10px 14px', marginBottom: '16px', fontSize: '12px', color: 'rgba(255,255,255,0.6)' }}>
                                Have an account? <Link href={`/login?redirect=/p/${profile.username}/store/checkout`} style={{ color: '#10b981', fontWeight: 800, textDecoration: 'none' }}>Log in</Link> to autofill details and track in My Purchases.
                            </div>
                        )}
                        
                        <div style={{ display: 'grid', gap: '16px' }}>
                            <div>
                                <label style={labelStyle}>Recipient Name *</label>
                                <input style={inputStyle} type="text" required placeholder="Full Name" value={data.customer_name} onChange={e => setData('customer_name', e.target.value)} />
                                {errors.customer_name && <div style={{ color: '#f87171', fontSize: '12px', marginTop: '4px' }}>{errors.customer_name}</div>}
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                                <div>
                                    <label style={labelStyle}>Email Address *</label>
                                    <input style={inputStyle} type="email" required placeholder="email@example.com" value={data.customer_email} onChange={e => setData('customer_email', e.target.value)} />
                                    {errors.customer_email && <div style={{ color: '#f87171', fontSize: '12px', marginTop: '4px' }}>{errors.customer_email}</div>}
                                </div>
                                <div>
                                    <label style={labelStyle}>Phone Number</label>
                                    <input style={inputStyle} type="tel" placeholder="+63 9XX XXX XXXX" value={data.customer_phone} onChange={e => setData('customer_phone', e.target.value)} />
                                </div>
                            </div>

                            <div>
                                <label style={labelStyle}>Full Shipping Address *</label>
                                <textarea style={{ ...inputStyle, minHeight: '80px', resize: 'none' }} required placeholder="House/Unit No., Street, Barangay, City, Province, Postal Code..." value={data.shipping_address} onChange={e => setData('shipping_address', e.target.value)} />
                                {errors.shipping_address && <div style={{ color: '#f87171', fontSize: '12px', marginTop: '4px' }}>{errors.shipping_address}</div>}
                            </div>
                        </div>
                    </div>

                    {/* Seller Product Table */}
                    <div className="card-box">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px', borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: '14px' }}>
                            <StoreIcon className="w-5 h-5 text-purple-400" />
                            <span style={{ fontWeight: 800, fontSize: '15px' }}>{profile.name}</span>
                            <span style={{ background: 'rgba(124,58,237,0.15)', color: '#a78bfa', fontSize: '10px', fontWeight: 900, padding: '2px 8px', borderRadius: '4px' }}>Verified Store</span>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '20px' }}>
                            {cart.map(item => (
                                <div key={item.id} style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                                    {item.image_path ? (
                                        <img src={`/storage/${item.image_path}`} style={{ width: '60px', height: '60px', borderRadius: '10px', objectFit: 'cover', flexShrink: 0 }} />
                                    ) : (
                                        <div style={{ width: '60px', height: '60px', borderRadius: '10px', background: 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px', flexShrink: 0 }}>
                                            {item.listing_type === "service" ? <Target /> : <ShoppingBag />}
                                        </div>
                                    )}
                                    <div style={{ flex: 1 }}>
                                        <div style={{ fontWeight: 700, fontSize: "14px", marginBottom: '2px' }}>{item.name}</div>
                                        {/* Show selected variant combination */}
                                        {item.selected_variants && Object.keys(item.selected_variants).length > 0 && (
                                            <div style={{ fontSize: '11px', color: '#a78bfa', fontWeight: 700, marginBottom: '2px' }}>
                                                {Object.entries(item.selected_variants).map(([k, v]) => `${k}: ${v}`).join(' · ')}
                                            </div>
                                        )}
                                        <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)' }}>Qty: {item.quantity}</div>
                                    </div>
                                    <div style={{ textAlign: 'right' }}>
                                        <div style={{ fontWeight: 900, fontSize: '15px', color: item.is_price_variable ? '#a78bfa' : '#10b981' }}>
                                            {item.is_price_variable ? 'Quote TBD' : `₱${(Number(item.price) * item.quantity).toLocaleString()}`}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div style={{ borderTop: '1px dashed rgba(255,255,255,0.1)', paddingTop: '16px' }}>
                            <label style={labelStyle}>Message for Seller (Optional)</label>
                            <input style={inputStyle} type="text" placeholder="Please leave a message if you have special delivery requests..." value={data.notes} onChange={e => setData('notes', e.target.value)} />
                        </div>
                    </div>

                    {/* Payment Method Selector */}
                    <div className="card-box">
                        <h2 style={{ fontSize: '18px', fontWeight: 900, margin: '0 0 20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <CreditCard className="w-5 h-5 text-emerald-400" /> Payment Options
                        </h2>

                        <div style={{ display: 'flex', gap: '12px', marginBottom: '24px' }}>
                            {(allow_cod || (hasQuoteItem && cartTotal === 0)) && (
                                <button type="button" className={`payment-btn ${data.payment_method === 'cod' ? 'active' : ''}`} onClick={() => setData('payment_method', 'cod')}>
                                    {hasQuoteItem && cartTotal === 0 ? <><FileText className="inline-block w-4 h-4 mr-1 align-text-bottom" /> Request Quote</> : <><Package className="inline-block w-4 h-4 mr-1 align-text-bottom" /> Cash on Delivery</>}
                                </button>
                            )}
                            {!isQuoteOnlyCart && (
                                <button type="button" className={`payment-btn ${data.payment_method === 'online' ? 'active' : ''}`} onClick={() => setData('payment_method', 'online')}>
                                    <CreditCard className="inline-block w-4 h-4 mr-1 align-text-bottom" /> Online QR / E-Wallet
                                </button>
                            )}
                        </div>

                        {data.payment_method === 'online' && (
                            <div style={{ background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px', padding: '20px' }}>
                                {profile.payment_details?.length > 0 ? (
                                    <div style={{ marginBottom: '20px' }}>
                                        <h4 style={{ margin: '0 0 12px', fontSize: '13px', color: 'rgba(255,255,255,0.7)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Scan QR or Send to Seller Account:</h4>
                                        <div style={{ display: 'grid', gap: '12px' }}>
                                            {profile.payment_details.map((pm: any) => (
                                                <div key={pm.id} style={{ display: 'flex', gap: '16px', alignItems: 'center', background: 'rgba(255,255,255,0.03)', padding: '12px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.06)' }}>
                                                    {pm.qr_image_url && (
                                                        <div
                                                            onClick={() => setLightboxQr({ url: pm.qr_image_url, title: pm.bank_name, subtitle: pm.account_number })}
                                                            style={{ position: 'relative', cursor: 'pointer', flexShrink: 0 }}
                                                            title="Click to view & download QR"
                                                        >
                                                            <img src={pm.qr_image_url} style={{ width: '64px', height: '64px', borderRadius: '8px', objectFit: 'cover', background: 'white', border: '2px solid rgba(16,185,129,0.3)' }} />
                                                            <div style={{ position: 'absolute', bottom: '2px', right: '2px', background: 'rgba(0,0,0,0.75)', color: 'white', borderRadius: '4px', padding: '2px 4px', fontSize: '8px', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '2px' }}>
                                                                <ZoomIn className="w-2.5 h-2.5" /> Enlarge
                                                            </div>
                                                        </div>
                                                    )}
                                                    <div style={{ flex: 1 }}>
                                                        <div style={{ fontWeight: 800, fontSize: '15px' }}>{pm.bank_name}</div>
                                                        <div style={{ color: '#10b981', fontWeight: 800, fontSize: '14px' }}>{pm.account_number}</div>
                                                        <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: '12px' }}>{pm.label}</div>
                                                    </div>
                                                    {pm.qr_image_url && (
                                                        <button
                                                            type="button"
                                                            onClick={() => setLightboxQr({ url: pm.qr_image_url, title: pm.bank_name, subtitle: pm.account_number })}
                                                            style={{ background: 'rgba(16,185,129,0.15)', border: '1px solid rgba(16,185,129,0.3)', color: '#10b981', padding: '8px 12px', borderRadius: '8px', fontSize: '12px', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
                                                        >
                                                            <ZoomIn className="w-3.5 h-3.5" /> View QR
                                                        </button>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                ) : (
                                    <div style={{ color: '#fcd34d', fontSize: '13px', marginBottom: '20px', padding: '14px', background: 'rgba(251,191,36,0.1)', borderRadius: '12px' }}>
                                        Seller online payment details not set up yet. Please select COD or contact seller.
                                    </div>
                                )}

                                <div style={{ display: 'grid', gap: '16px' }}>
                                    <div>
                                        <label style={labelStyle}>Payment Reference / Transaction ID</label>
                                        <input style={inputStyle} type="text" placeholder="e.g. GCash Ref No. 100234908" value={data.payment_reference} onChange={e => setData('payment_reference', e.target.value)} />
                                    </div>
                                    <div>
                                        <label style={labelStyle}>Attach Receipt Screenshot</label>
                                        <input type="file" ref={fileInputRef} style={{ display: 'none' }} accept="image/*" onChange={handleProofChange} />
                                        <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                                            <button type="button" onClick={() => fileInputRef.current?.click()} style={{ background: 'rgba(255,255,255,0.1)', border: 'none', color: 'white', padding: '12px 20px', borderRadius: '10px', fontWeight: 700, cursor: 'pointer', fontSize: '13px' }}>
                                                Upload Screenshot
                                            </button>
                                            {proofPreview && <img src={proofPreview} style={{ width: '52px', height: '52px', borderRadius: '8px', objectFit: 'cover' }} />}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </form>

                {/* ── RIGHT: ORDER PAYMENT SUMMARY ────────────────────── */}
                <div>
                    <div style={{ position: 'sticky', top: '90px' }}>
                        <div className="card-box">
                            <h2 style={{ fontSize: '18px', fontWeight: 900, margin: '0 0 20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <ShieldCheck className="w-5 h-5 text-emerald-400" /> Order Summary
                            </h2>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '14px', marginBottom: '20px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'rgba(255,255,255,0.7)' }}>
                                    <span>Merchandise Subtotal</span>
                                    <span style={{ fontWeight: 700, color: 'white' }}>{isQuoteOnlyCart ? 'TBD' : `₱${cartTotal.toLocaleString()}`}</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'rgba(255,255,255,0.7)' }}>
                                    <span>Shipping Subtotal</span>
                                    <span style={{ fontWeight: 700, color: '#10b981' }}>FREE</span>
                                </div>
                                {discountData && (
                                    <div style={{ display: 'flex', justifyContent: 'space-between', color: '#34d399' }}>
                                        <span>Promo Discount</span>
                                        <span style={{ fontWeight: 700 }}>- ₱{discountData.calculated_discount.toLocaleString()}</span>
                                    </div>
                                )}
                                {hasQuoteItem && !isQuoteOnlyCart && (
                                    <div style={{ fontSize: '12px', color: '#c4b5fd', background: 'rgba(167,139,250,0.1)', padding: '8px 12px', borderRadius: '8px' }}>
                                        📌 Quote items evaluated separately by seller.
                                    </div>
                                )}
                            </div>

                            {/* Promo Code Input */}
                            <div style={{ marginBottom: '20px', background: 'rgba(255,255,255,0.03)', padding: '16px', borderRadius: '14px', border: '1px dashed rgba(255,255,255,0.15)' }}>
                                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', marginBottom: '8px' }}>Promo Code</label>
                                <div style={{ display: 'flex', gap: '8px' }}>
                                    <input 
                                        type="text" 
                                        placeholder="Enter code" 
                                        value={promoCodeInput} 
                                        onChange={e => { setPromoCodeInput(e.target.value); setPromoStatus('none'); setPromoMessage(''); }} 
                                        disabled={promoStatus === 'valid'}
                                        style={{ flex: 1, background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', padding: '10px 14px', color: 'white', outline: 'none', textTransform: 'uppercase' }} 
                                    />
                                    {promoStatus === 'valid' ? (
                                        <button type="button" onClick={handleClearPromo} style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', color: '#f87171', padding: '0 16px', borderRadius: '8px', fontWeight: 700, cursor: 'pointer' }}>Remove</button>
                                    ) : (
                                        <button type="button" onClick={handleVerifyPromo} disabled={!promoCodeInput || promoStatus === 'verifying'} style={{ background: 'rgba(124,58,237,0.15)', border: '1px solid rgba(124,58,237,0.3)', color: '#a78bfa', padding: '0 16px', borderRadius: '8px', fontWeight: 700, cursor: (!promoCodeInput || promoStatus === 'verifying') ? 'not-allowed' : 'pointer', opacity: (!promoCodeInput || promoStatus === 'verifying') ? 0.6 : 1 }}>Apply</button>
                                    )}
                                </div>
                                {promoMessage && (
                                    <div style={{ marginTop: '8px', fontSize: '12px', fontWeight: 600, color: promoStatus === 'valid' ? '#34d399' : '#f87171' }}>
                                        {promoMessage}
                                    </div>
                                )}
                            </div>

                            <div style={{ borderTop: '1px dashed rgba(255,255,255,0.15)', paddingTop: '20px', marginBottom: '24px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                                    <span style={{ fontWeight: 800, fontSize: '16px' }}>Total Payment:</span>
                                    <span style={{ fontWeight: 900, fontSize: '26px', color: '#10b981' }}>
                                        {isQuoteOnlyCart ? 'TBD' : `₱${Math.max(0, cartTotal - (discountData?.calculated_discount || 0)).toLocaleString()}`}
                                    </span>
                                </div>
                                <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)', textAlign: 'right', marginTop: '4px' }}>VAT Included</div>
                            </div>

                            {errors.items && (
                                <div style={{ background: 'rgba(248,113,113,0.1)', border: '1px solid rgba(248,113,113,0.3)', color: '#f87171', padding: '14px', borderRadius: '12px', marginBottom: '20px', fontSize: '13px', fontWeight: 600 }}>
                                    {errors.items}
                                </div>
                            )}

                            <button type="button" onClick={handleSubmit} disabled={processing || !isFormValid} className="btn-shopee-submit">
                                {processing ? 'Placing Order...' : (isQuoteOnlyCart ? 'Submit Quote Request' : 'Place Order')}
                            </button>
                        </div>
                    </div>
                </div>

            </div>

            <QRLightboxModal qrData={lightboxQr} onClose={() => setLightboxQr(null)} />
        </>
    );
}
