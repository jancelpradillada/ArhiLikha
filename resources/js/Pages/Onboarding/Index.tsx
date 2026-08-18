import { Head, useForm, router } from '@inertiajs/react';
import { useState, useRef } from 'react';
import axios from 'axios';
import { User, Building, Heart, Landmark, Hand, Camera, Palette, CreditCard, Rocket } from 'lucide-react';

interface OnboardingProps {
    user: {
        name: string;
        email: string;
        username: string;
        account_type: string;
        profile_data: Record<string, any>;
    };
    designs: any[];
}

const PLANS = [
    {
        id: 'personal',
        name: 'Personal',
        price: '₱29',
        period: '/mo',
        tagline: 'Your digital identity, perfected.',
        icon: <User className="inline-block w-5 h-5 mr-1 align-text-bottom" />,
        color: "from-slate-600 to-slate-800",
        border: 'border-white/20',
        features: ['NFC Digital Profile', 'Social Link Hub', 'vCard Download', 'Bank QR Vault (3)', 'Custom Profile URL', 'Basic Analytics'],
    },
    {
        id: 'business',
        name: 'Business',
        price: '₱49',
        period: '/mo',
        tagline: 'Turn every tap into a lead.',
        icon: <Building className="inline-block w-5 h-5 mr-1 align-text-bottom" />,
        color: "from-violet-600 to-purple-800",
        border: 'border-violet-400/40',
        badge: 'Most Popular',
        features: ['Everything in Personal', 'Lead Capture Gatekeeper', 'Full Digital Portfolio', 'Unlimited QR Codes', 'Advanced Analytics', 'Priority Support', 'Canva Card Design'],
    },
];

const PAYMENT_METHODS = [
    { id: 'gcash', label: "GCash", icon: <Heart className="inline-block w-5 h-5 mr-1 align-text-bottom" />, desc: "Send to our GCash number" },
    { id: 'bank_transfer', label: "Bank Transfer", icon: <Landmark className="inline-block w-5 h-5 mr-1 align-text-bottom" />, desc: "BDO / BPI / UnionBank" },
];

export default function OnboardingIndex({ user, designs }: OnboardingProps) {
    const [step, setStep] = useState(1);
    const [avatarPreview, setAvatarPreview] = useState<string | null>(user.profile_data?.avatar || null);
    const [uploadingAvatar, setUploadingAvatar] = useState(false);
    const fileRef = useRef<HTMLInputElement>(null);

    const profileForm = useForm({ username: user.username || '', tagline: '' });
    
    const shippingForm = useForm({ 
        nfc_design_id: designs.length > 0 ? designs[0].id : '',
        plan_type: 'personal', 
        payment_method: 'gcash',
        payment_proof: null as File | null,
        shipping_name: user.name || '', 
        contact_number: '', 
        shipping_address: '' 
    });

    const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files?.[0]) return;
        setUploadingAvatar(true);
        const fd = new FormData();
        fd.append('avatar', e.target.files[0]);
        try {
            const res = await axios.post('/upload/avatar', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
            setAvatarPreview(res.data.url);
        } finally {
            setUploadingAvatar(false);
        }
    };

    const submitProfile = (e: React.FormEvent) => {
        e.preventDefault();
        profileForm.post('/onboarding/profile', {
            preserveScroll: true,
            onSuccess: () => setStep(2),
        });
    };

    const goStep3 = (e: React.FormEvent) => {
        e.preventDefault();
        setStep(3);
    };

    const submitShipping = (e: React.FormEvent) => {
        e.preventDefault();
        if (!shippingForm.data.payment_proof) {
            alert('Please upload your payment receipt.');
            return;
        }
        shippingForm.post('/onboarding/shipping');
    };

    const skipOnboarding = () => {
        router.post('/onboarding/skip');
    };

    const initials = user.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();

    const selectedDesign = designs.find(d => d.id == shippingForm.data.nfc_design_id);

    return (
        <>
            <Head title="Welcome to ArhiLikha — Setup Your Profile" />
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&display=swap');
                * { font-family: 'Outfit', sans-serif; box-sizing: border-box; }
                body { background: #030712; color: white; margin: 0; }
                .mesh-bg {
                    background-color: #030712;
                    background-image:
                        radial-gradient(ellipse at 20% 30%, rgba(109,40,217,0.18) 0%, transparent 55%),
                        radial-gradient(ellipse at 80% 70%, rgba(219,39,119,0.10) 0%, transparent 50%);
                    min-height: 100vh;
                }
                .glass { background: rgba(255,255,255,0.04); backdrop-filter: blur(16px); border: 1px solid rgba(255,255,255,0.08); }
                .glass-strong { background: rgba(255,255,255,0.07); backdrop-filter: blur(24px); border: 1px solid rgba(255,255,255,0.12); }
                @keyframes slideIn { from { opacity:0; transform: translateY(24px); } to { opacity:1; transform: translateY(0); } }
                .slide-in { animation: slideIn 0.4s ease forwards; }
                .step-dot { width: 10px; height: 10px; border-radius: 50%; background: rgba(255,255,255,0.15); transition: all 0.3s; }
                .step-dot.active { background: #7c3aed; box-shadow: 0 0 12px rgba(124,58,237,0.6); width: 28px; border-radius: 5px; }
                .step-dot.done { background: #059669; }
                .plan-card { border: 2px solid rgba(255,255,255,0.08); border-radius: 20px; padding: 24px; cursor: pointer; transition: all 0.25s; }
                .plan-card.selected { border-color: #7c3aed; background: rgba(124,58,237,0.12); transform: translateY(-4px); box-shadow: 0 12px 40px rgba(124,58,237,0.25); }
                .pay-btn { border: 1.5px solid rgba(255,255,255,0.1); border-radius: 14px; padding: 14px 16px; cursor: pointer; transition: all 0.2s; display: flex; align-items: center; gap: 12px; background: rgba(255,255,255,0.03); }
                .pay-btn.selected { border-color: #7c3aed; background: rgba(124,58,237,0.12); }
                .design-card { border: 2px solid rgba(255,255,255,0.08); border-radius: 16px; overflow: hidden; cursor: pointer; transition: all 0.2s; }
                .design-card.selected { border-color: #34d399; box-shadow: 0 0 0 2px #34d399, 0 8px 24px rgba(52,211,153,0.2); transform: translateY(-2px); }
                .input-field { width: 100%; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); border-radius: 12px; padding: 14px 16px; color: white; font-size: 14px; outline: none; transition: border-color 0.2s; }
                .input-field:focus { border-color: #7c3aed; }
                .input-field::placeholder { color: rgba(255,255,255,0.25); }
                .btn-primary { background: linear-gradient(135deg, #7c3aed, #6d28d9); color: white; border: none; padding: 14px 32px; border-radius: 14px; font-weight: 700; font-size: 15px; cursor: pointer; transition: all 0.2s; width: 100%; display: flex; align-items: center; justify-content: center; gap: 8px; }
                .btn-primary:hover { filter: brightness(1.15); transform: translateY(-1px); }
                .btn-primary:disabled { opacity: 0.5; cursor: not-allowed; transform: none; }
                .btn-ghost { background: rgba(255,255,255,0.05); color: rgba(255,255,255,0.5); border: 1px solid rgba(255,255,255,0.08); padding: 12px 24px; border-radius: 12px; font-size: 13px; cursor: pointer; transition: all 0.2s; }
                .btn-ghost:hover { color: white; background: rgba(255,255,255,0.1); }
            `}</style>

            <div className="mesh-bg" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', padding: '24px' }}>

                {/* Logo */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '40px' }}>
                    <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'linear-gradient(135deg, #7c3aed, #6d28d9)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: '15px' }}>A</div>
                    <span style={{ fontWeight: 800, fontSize: '18px' }}>ArhiLikha</span>
                </div>

                {/* Step dots */}
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '32px' }}>
                    {[1, 2, 3].map(s => (
                        <div key={s} className={`step-dot ${step === s ? 'active' : step > s ? 'done' : ''}`} />
                    ))}
                </div>

                {/* Card */}
                <div className="slide-in" key={step} style={{ width: '100%', maxWidth: '520px' }}>

                    {/* ── STEP 1: Profile Setup ─────────────────────────────────── */}
                    {step === 1 && (
                        <div className="glass-strong" style={{ borderRadius: '24px', padding: '36px' }}>
                            <div style={{ textAlign: 'center', marginBottom: '28px' }}>
                                <div style={{ fontSize: '32px', marginBottom: '8px' }}><Hand className="inline-block w-5 h-5 mr-1 align-text-bottom" /></div>
                                <h1 style={{ fontSize: '26px', fontWeight: 900, margin: '0 0 6px 0' }}>Welcome, {user.name.split(' ')[0]}!</h1>
                                <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '14px', margin: 0 }}>Let's set up your public profile in 30 seconds.</p>
                            </div>

                            {/* Avatar */}
                            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '28px' }}>
                                <div style={{ position: 'relative' }}>
                                    <div
                                        onClick={() => fileRef.current?.click()}
                                        style={{ width: '90px', height: '90px', borderRadius: '22px', background: 'linear-gradient(135deg, #7c3aed, #6d28d9)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: '28px', cursor: 'pointer', overflow: 'hidden', border: '3px solid rgba(124,58,237,0.4)', flexShrink: 0 }}
                                    >
                                        {avatarPreview ? (
                                            <img src={avatarPreview} alt="Avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                        ) : initials}
                                    </div>
                                    <div
                                        onClick={() => fileRef.current?.click()}
                                        style={{ position: 'absolute', bottom: '-4px', right: '-4px', width: '28px', height: '28px', borderRadius: '50%', background: '#7c3aed', border: '2px solid #030712', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', fontSize: '13px' }}
                                    >
                                        {uploadingAvatar ? '⏳' : <Camera className="inline-block w-5 h-5 mr-1 align-text-bottom" />}
                                    </div>
                                    <input type="file" ref={fileRef} className="hidden" accept="image/*" onChange={handleAvatarUpload} style={{ display: 'none' }} />
                                </div>
                            </div>

                            <form onSubmit={submitProfile} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                {/* Username */}
                                <div>
                                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'rgba(255,255,255,0.45)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '8px' }}>Your Profile URL</label>
                                    <div style={{ position: 'relative' }}>
                                        <span style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.35)', fontSize: '13px', pointerEvents: 'none' }}>arhilikha.com/p/</span>
                                        <input
                                            className="input-field"
                                            style={{ paddingLeft: '160px' }}
                                            value={profileForm.data.username}
                                            onChange={e => profileForm.setData('username', e.target.value)}
                                            placeholder="your-name"
                                        />
                                    </div>
                                    {profileForm.errors.username && <p style={{ color: '#f87171', fontSize: '12px', marginTop: '4px' }}>{profileForm.errors.username}</p>}
                                </div>

                                {/* Tagline */}
                                <div>
                                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'rgba(255,255,255,0.45)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '8px' }}>Tagline <span style={{ color: 'rgba(255,255,255,0.3)', textTransform: 'lowercase' }}>(optional)</span></label>
                                    <input
                                        className="input-field"
                                        value={profileForm.data.tagline}
                                        onChange={e => profileForm.setData('tagline', e.target.value)}
                                        placeholder="e.g. Senior Product Designer · PH"
                                    />
                                </div>

                                <button className="btn-primary" type="submit" disabled={profileForm.processing} style={{ marginTop: '8px' }}>
                                    {profileForm.processing ? 'Saving…' : 'Continue →'}
                                </button>
                            </form>

                            <div style={{ textAlign: 'center', marginTop: '16px' }}>
                                <button className="btn-ghost" onClick={skipOnboarding}>Skip setup for now</button>
                            </div>
                        </div>
                    )}

                    {/* ── STEP 2: NFC Design & Shipping ───────────────────────── */}
                    {step === 2 && (
                        <div className="glass-strong" style={{ borderRadius: '24px', padding: '36px' }}>
                            <div style={{ textAlign: 'center', marginBottom: '28px' }}>
                                <div style={{ fontSize: '32px', marginBottom: '8px' }}><Palette className="inline-block w-5 h-5 mr-1 align-text-bottom" /></div>
                                <h1 style={{ fontSize: '26px', fontWeight: 900, margin: '0 0 6px 0' }}>Choose Your Card</h1>
                                <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '14px', margin: 0 }}>Select an NFC design and tell us where to ship it.</p>
                            </div>

                            <form onSubmit={goStep3} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                                
                                {/* Design Selection */}
                                <div>
                                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'rgba(255,255,255,0.45)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '10px' }}>Available Designs</label>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                                        {designs.map(design => (
                                            <div 
                                                key={design.id} 
                                                className={`design-card ${shippingForm.data.nfc_design_id == design.id ? 'selected' : ''}`}
                                                onClick={() => shippingForm.setData('nfc_design_id', design.id)}
                                            >
                                                <img src={design.image_path} alt={design.name} style={{ width: '100%', height: '120px', objectFit: 'cover' }} />
                                                <div style={{ padding: '12px', background: 'rgba(0,0,0,0.4)' }}>
                                                    <div style={{ fontWeight: 700, fontSize: '14px', marginBottom: '4px' }}>{design.name}</div>
                                                    <div style={{ color: '#34d399', fontSize: '12px', fontWeight: 800 }}>PHP {Number(design.price).toLocaleString()}</div>
                                                </div>
                                            </div>
                                        ))}
                                        {designs.length === 0 && (
                                            <div style={{ gridColumn: '1/-1', color: 'rgba(255,255,255,0.5)', fontSize: '13px', textAlign: 'center', padding: '20px', border: '1px dashed rgba(255,255,255,0.2)', borderRadius: '12px' }}>
                                                No designs available right now. Please skip this step.
                                            </div>
                                        )}
                                    </div>
                                    {shippingForm.errors.nfc_design_id && <p style={{ color: '#f87171', fontSize: '12px', marginTop: '4px' }}>{shippingForm.errors.nfc_design_id}</p>}
                                </div>

                                {/* Shipping Info */}
                                <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '20px' }}>
                                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'rgba(255,255,255,0.45)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '12px' }}>Shipping Details</label>
                                    
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                        <input className="input-field" placeholder="Recipient Name" value={shippingForm.data.shipping_name} onChange={e => shippingForm.setData('shipping_name', e.target.value)} required />
                                        <input className="input-field" placeholder="Contact Number (+63...)" value={shippingForm.data.contact_number} onChange={e => shippingForm.setData('contact_number', e.target.value)} required />
                                        <textarea
                                            className="input-field"
                                            style={{ resize: 'none', minHeight: '80px' }}
                                            value={shippingForm.data.shipping_address}
                                            onChange={e => shippingForm.setData('shipping_address', e.target.value)}
                                            placeholder="Full Address (House No, Street, Brgy, City, Province, Zip Code)"
                                            required
                                        />
                                    </div>
                                </div>

                                <div style={{ display: 'flex', gap: '10px', marginTop: '8px' }}>
                                    <button type="button" className="btn-ghost" onClick={() => setStep(1)} style={{ flex: '0 0 auto', padding: '14px 20px' }}>← Back</button>
                                    <button className="btn-primary" type="submit" disabled={!shippingForm.data.nfc_design_id} style={{ flex: 1 }}>
                                        Continue to Payment →
                                    </button>
                                </div>
                            </form>
                        </div>
                    )}

                    {/* ── STEP 3: Plan & Payment ────────────────────────────────── */}
                    {step === 3 && (
                        <div className="glass-strong" style={{ borderRadius: '24px', padding: '36px' }}>
                            <div style={{ textAlign: 'center', marginBottom: '28px' }}>
                                <div style={{ fontSize: '32px', marginBottom: '8px' }}><CreditCard className="inline-block w-5 h-5 mr-1 align-text-bottom" /></div>
                                <h1 style={{ fontSize: '26px', fontWeight: 900, margin: '0 0 6px 0' }}>Complete Your Order</h1>
                                <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '14px', margin: 0 }}>Your physical card gives you <b>lifetime access</b> to the entire platform.</p>
                            </div>

                            <form onSubmit={submitShipping} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                                
                                {/* Plan Selection */}
                                <div>
                                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'rgba(255,255,255,0.45)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '10px' }}>Select Your Software Plan</label>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                        {PLANS.map(plan => (
                                            <div key={plan.id} className={`plan-card ${shippingForm.data.plan_type === plan.id ? 'selected' : ''}`} style={{ padding: '16px' }} onClick={() => shippingForm.setData('plan_type', plan.id as any)}>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                                        <span style={{ fontSize: '20px' }}>{plan.icon}</span>
                                                        <div style={{ fontWeight: 800, fontSize: '15px' }}>{plan.name} Plan</div>
                                                    </div>
                                                    {shippingForm.data.plan_type === plan.id && <div style={{ color: '#7c3aed', fontWeight: 800 }}>✓</div>}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Order Summary */}
                                <div style={{ background: 'rgba(255,255,255,0.02)', padding: '16px', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.06)' }}>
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

                                {/* Payment Method */}
                                <div>
                                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'rgba(255,255,255,0.45)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '10px' }}>Payment Method</label>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                        {PAYMENT_METHODS.map(pm => (
                                            <div key={pm.id} className={`pay-btn ${shippingForm.data.payment_method === pm.id ? 'selected' : ''}`} onClick={() => shippingForm.setData('payment_method', pm.id as any)}>
                                                <span style={{ fontSize: '20px' }}>{pm.icon}</span>
                                                <div>
                                                    <div style={{ fontWeight: 600, fontSize: '14px' }}>{pm.label}</div>
                                                    <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '12px' }}>{pm.desc}</div>
                                                </div>
                                                {shippingForm.data.payment_method === pm.id && <span style={{ marginLeft: 'auto', color: '#7c3aed', fontSize: '18px' }}>✓</span>}
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Upload Receipt */}
                                <div>
                                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'rgba(255,255,255,0.45)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '8px' }}>Upload Payment Receipt</label>
                                    <input 
                                        type="file" accept="image/*" required
                                        onChange={e => shippingForm.setData('payment_proof', e.target.files?.[0] || null)}
                                        className="input-field"
                                        style={{ padding: '10px', background: 'rgba(0,0,0,0.2)' }}
                                    />
                                    {shippingForm.errors.payment_proof && <p style={{ color: '#f87171', fontSize: '12px', marginTop: '4px' }}>{shippingForm.errors.payment_proof}</p>}
                                </div>

                                <div style={{ display: 'flex', gap: '10px', marginTop: '12px' }}>
                                    <button type="button" className="btn-ghost" onClick={() => setStep(2)} style={{ flex: '0 0 auto', padding: '14px 20px' }}>← Back</button>
                                    <button className="btn-primary" type="submit" disabled={shippingForm.processing} style={{ flex: 1 }}>
                                        {shippingForm.processing ? 'Placing Order...' : <>Submit Order <Rocket className="inline-block w-5 h-5 mr-1 align-text-bottom" /></>}
                                    </button>
                                </div>
                            </form>
                        </div>
                    )}
                </div>

                {/* Bottom hint */}
                <p style={{ color: 'rgba(255,255,255,0.2)', fontSize: '12px', marginTop: '24px', textAlign: 'center' }}>
                    Step {step} of 3 &nbsp;{"\u00B7"}&nbsp; ArhiLikha Secure Checkout
                </p>
            </div>
        </>
    );
}
