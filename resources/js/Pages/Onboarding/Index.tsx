import { Head, useForm, router } from '@inertiajs/react';
import { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { User, Building, Heart, Landmark, Hand, Camera, Palette, CreditCard, Rocket, Check, ArrowRight, ArrowLeft, Truck, QrCode, Copy, Eye, X, Image as ImageIcon, Maximize2 } from 'lucide-react';

interface PaymentAccount {
    id: string;
    label: string;
    account_name: string;
    account_number: string;
    qr_image_url: string | null;
}

interface OnboardingProps {
    user: {
        name: string;
        email: string;
        username: string;
        account_type: string;
        profile_data: Record<string, any>;
    };
    designs: any[];
    shipping_rates?: {
        metro_manila: number;
        provincial: number;
        free_shipping_threshold: number;
        currency_symbol?: string;
    };
    payment_accounts?: PaymentAccount[];
}

const METRO_MANILA_KEYWORDS = [
    'metro manila', 'national capital region', 'ncr', 'bgc', 'bonifacio global city',
    'caloocan', 'las pinas', 'las piñas', 'makati', 'malabon', 'mandaluyong',
    'manila', 'marikina', 'muntinlupa', 'navotas', 'paranaque', 'parañaque',
    'pasay', 'pasig', 'pateros', 'quezon city', 'qc', 'san juan', 'taguig', 'valenzuela'
];

const PROVINCIAL_KEYWORDS = [
    'abra', 'agusan', 'aklan', 'albay', 'antique', 'apayao', 'aurora', 'bacolod', 'baguio',
    'basilan', 'bataan', 'batanes', 'batangas', 'benguet', 'biliran', 'bohol', 'boracay',
    'bukidnon', 'bulacan', 'cagayan', 'cagayan de oro', 'cdo', 'camarines', 'camiguin',
    'capiz', 'catanduanes', 'cavite', 'cebu', 'compostela', 'cotabato', 'davao', 'dinagat',
    'general santos', 'gensan', 'guimaras', 'ifugao', 'ilocos', 'iloilo', 'isabela',
    'kalinga', 'la union', 'laguna', 'lanao', 'leyte', 'lucena', 'maguindanao', 'marinduque',
    'masbate', 'mindoro', 'misamis', 'mountain province', 'negros', 'nueva ecija',
    'nueva vizcaya', 'palawan', 'pampanga', 'pangasinan', 'puerto princesa', 'quezon province',
    'quirino', 'rizal', 'romblon', 'samar', 'sarangani', 'siquijor', 'sorsogon', 'south cotabato',
    'sultan kudarat', 'sulu', 'surigao', 'tacloban', 'tarlac', 'tawi-tawi', 'zambales', 'zamboanga'
];

function detectShippingRegion(address: string): 'metro_manila' | 'provincial' {
    if (!address || !address.trim()) return 'metro_manila';
    const clean = ' ' + address.toLowerCase().replace(/[^a-z0-9\s]/gi, ' ') + ' ';

    for (const prov of PROVINCIAL_KEYWORDS) {
        const regex = new RegExp(`\\b${prov}\\b`, 'i');
        if (regex.test(clean)) {
            return 'provincial';
        }
    }

    for (const metro of METRO_MANILA_KEYWORDS) {
        const regex = new RegExp(`\\b${metro}\\b`, 'i');
        if (regex.test(clean)) {
            return 'metro_manila';
        }
    }

    return 'provincial';
}

const ACCOUNT_TYPES = [
    {
        id: 'personal',
        name: 'Personal Account',
        tagline: 'Your digital identity, perfected.',
        badge: 'For Creators & Professionals',
        icon: <User className="w-6 h-6 text-emerald-400" />,
        highlight: 'rgba(52, 211, 153, 0.15)',
        border: 'rgba(52, 211, 153, 0.4)',
        features: [
            'NFC Smart Digital Profile',
            'Dynamic Link & Social Hub',
            'One-Tap vCard Contact Save',
            'Bank & GCash QR Vault',
            'Personal Analytics & Tap Counter',
            'Custom Profile URL (arhilikha.com/p/yourname)',
        ],
    },
    {
        id: 'business',
        name: 'Business Account',
        tagline: 'Turn every physical tap into a qualified lead.',
        badge: 'Most Popular · For Companies & Sales Pros',
        icon: <Building className="w-6 h-6 text-purple-400" />,
        highlight: 'rgba(124, 58, 237, 0.18)',
        border: 'rgba(124, 58, 237, 0.5)',
        features: [
            'Everything included in Personal',
            'Lead Capture Gatekeeper & Client CRM',
            'Digital Portfolio & Project Showcase',
            'Online Store & Service Booking',
            'Executive Business Card Designs',
            'Priority Support & Team Management',
        ],
    },
];

const PAYMENT_METHODS = [
    { id: 'gcash', label: "GCash", icon: <Heart className="inline-block w-5 h-5 mr-1 align-text-bottom" />, desc: "Send via GCash App QR or Number" },
    { id: 'bank_transfer', label: "Bank Transfer", icon: <Landmark className="inline-block w-5 h-5 mr-1 align-text-bottom" />, desc: "BDO / BPI / UnionBank / Maya" },
];

export default function OnboardingIndex({ user, designs, shipping_rates, payment_accounts = [] }: OnboardingProps) {
    const [step, setStep] = useState(1);
    const [accountType, setAccountType] = useState<'personal' | 'business'>(
        user.account_type === 'business' ? 'business' : 'personal'
    );
    const [savingAccountType, setSavingAccountType] = useState(false);
    const [avatarPreview, setAvatarPreview] = useState<string | null>(user.profile_data?.avatar || null);
    const [uploadingAvatar, setUploadingAvatar] = useState(false);
    const fileRef = useRef<HTMLInputElement>(null);

    const [previewDesign, setPreviewDesign] = useState<any>(null);
    const [customLogoPreview, setCustomLogoPreview] = useState<string | null>(null);
    const [copiedAccount, setCopiedAccount] = useState(false);
    const [expandedQr, setExpandedQr] = useState<{ url: string; label: string; name: string; number: string } | null>(null);

    const profileForm = useForm({ 
        username: user.username || '', 
        tagline: user.profile_data?.tagline || '' 
    });

    const initialMatchingDesigns = designs.filter(d => (d.account_type || 'personal') === (user.account_type === 'business' ? 'business' : 'personal'));

    const shippingForm = useForm({ 
        nfc_design_id: initialMatchingDesigns.length > 0 ? initialMatchingDesigns[0].id : (designs.length > 0 ? designs[0].id : ''),
        plan_type: accountType, 
        payment_method: payment_accounts.length > 0 ? payment_accounts[0].label : 'gcash',
        payment_account_id: payment_accounts.length > 0 ? payment_accounts[0].id : '',
        payment_proof: null as File | null,
        shipping_name: user.name || '', 
        contact_number: '', 
        shipping_address: '',
        shipping_region: 'metro_manila' as 'metro_manila' | 'provincial',
        card_name: user.name || '',
        custom_logo: null as File | null,
    });

    // Synchronize shippingForm plan_type and selected design when accountType changes
    useEffect(() => {
        shippingForm.setData('plan_type', accountType);
        const matching = designs.filter(d => (d.account_type || 'personal') === accountType);
        if (matching.length > 0) {
            if (!matching.some(d => d.id == shippingForm.data.nfc_design_id)) {
                shippingForm.setData('nfc_design_id', matching[0].id);
            }
        }
    }, [accountType, designs]);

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

    const submitAccountType = (e: React.FormEvent) => {
        e.preventDefault();
        setSavingAccountType(true);
        router.post('/onboarding/account-type', { account_type: accountType }, {
            preserveScroll: true,
            onSuccess: () => {
                setSavingAccountType(false);
                setStep(2);
            },
            onError: () => setSavingAccountType(false),
        });
    };

    const submitProfile = (e: React.FormEvent) => {
        e.preventDefault();
        profileForm.post('/onboarding/profile', {
            preserveScroll: true,
            onSuccess: () => setStep(3),
        });
    };

    const goStep4 = (e: React.FormEvent) => {
        e.preventDefault();
        if (!shippingForm.data.nfc_design_id && filteredDesigns.length > 0) {
            alert('Please select an NFC card design to continue.');
            return;
        }
        setStep(4);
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
        router.post('/onboarding/skip', { account_type: accountType });
    };

    const filteredDesigns = designs.filter(d => {
        const type = d.account_type || 'personal';
        return type === accountType;
    });

    const initials = user.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
    const selectedDesign = designs.find(d => d.id == shippingForm.data.nfc_design_id);
    const onboardingCardPrice = selectedDesign ? Number(selectedDesign.price) : 0;
    const onboardingRawShipping = shippingForm.data.shipping_region === 'metro_manila'
        ? Number(shipping_rates?.metro_manila ?? 100)
        : Number(shipping_rates?.provincial ?? 180);
    const onboardingIsFreeShipping = Number(shipping_rates?.free_shipping_threshold ?? 0) > 0 && onboardingCardPrice >= Number(shipping_rates?.free_shipping_threshold ?? 0);
    const onboardingShippingFee = onboardingIsFreeShipping ? 0 : onboardingRawShipping;
    const onboardingTotalAmount = onboardingCardPrice + onboardingShippingFee;

    const handleAddressChange = (val: string) => {
        const detected = detectShippingRegion(val);
        shippingForm.setData(data => ({
            ...data,
            shipping_address: val,
            shipping_region: detected,
        }));
    };

    const handleCustomLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0] || null;
        shippingForm.setData('custom_logo', file);
        if (file) {
            const url = URL.createObjectURL(file);
            setCustomLogoPreview(url);
        } else {
            setCustomLogoPreview(null);
        }
    };

    const copyToClipboard = (text: string) => {
        navigator.clipboard?.writeText(text);
        setCopiedAccount(true);
        setTimeout(() => setCopiedAccount(false), 2000);
    };

    return (
        <>
            <Head title="Welcome to ArhiLikha — Onboarding" />
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&display=swap');
                * { font-family: 'Outfit', sans-serif; box-sizing: border-box; }
                body { background: #080A18; color: white; margin: 0; }
                .mesh-bg {
                    background-color: #080A18;
                    background-image:
                        radial-gradient(ellipse at 20% 30%, rgba(124,58,237,0.18) 0%, transparent 55%),
                        radial-gradient(ellipse at 80% 70%, rgba(212,175,106,0.10) 0%, transparent 50%);
                    min-height: 100vh;
                }
                .glass { background: #12172F; backdrop-filter: blur(16px); border: 1px solid #29283A; }
                .glass-strong { background: #11152B; backdrop-filter: blur(24px); border: 1px solid #29283A; }
                @keyframes slideIn { from { opacity:0; transform: translateY(20px); } to { opacity:1; transform: translateY(0); } }
                .slide-in { animation: slideIn 0.35s ease forwards; }
                .step-dot { width: 10px; height: 10px; border-radius: 50%; background: rgba(255,255,255,0.15); transition: all 0.3s; }
                .step-dot.active { background: #D4AF6A; box-shadow: 0 0 12px rgba(212,175,106,0.6); width: 28px; border-radius: 5px; }
                .step-dot.done { background: #10B981; }
                .account-card { border: 2px solid rgba(255,255,255,0.08); border-radius: 20px; padding: 24px; cursor: pointer; transition: all 0.25s; position: relative; }
                .account-card:hover { border-color: rgba(255,255,255,0.25); transform: translateY(-2px); }
                .account-card.selected-personal { border-color: #34d399; background: rgba(52,211,153,0.08); box-shadow: 0 12px 35px rgba(52,211,153,0.18); transform: translateY(-3px); }
                .account-card.selected-business { border-color: #a78bfa; background: rgba(124,58,237,0.14); box-shadow: 0 12px 35px rgba(124,58,237,0.25); transform: translateY(-3px); }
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
                .onboarding-outer { display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 100vh; min-height: 100dvh; padding: 24px; }
                .step-card { border-radius: 24px; padding: 32px; }
                @media (max-width: 640px) {
                    .onboarding-outer { padding: 16px 12px !important; }
                    .step-card { padding: 20px 16px !important; border-radius: 20px !important; }
                    .account-card { padding: 16px 14px !important; }
                }
            `}</style>

            <div className="mesh-bg onboarding-outer">

                {/* Logo */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '28px' }}>
                    <div style={{ width: '38px', height: '38px', borderRadius: '12px', background: 'linear-gradient(135deg, #7c3aed, #6d28d9)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: '16px' }}>A</div>
                    <span style={{ fontWeight: 800, fontSize: '20px', letterSpacing: '-0.02em' }}>ArhiLikha</span>
                </div>

                {/* Step dots */}
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '28px' }}>
                    {[1, 2, 3, 4].map(s => (
                        <div key={s} className={`step-dot ${step === s ? 'active' : step > s ? 'done' : ''}`} />
                    ))}
                </div>

                {/* Card Container */}
                <div className="slide-in" key={step} style={{ width: '100%', maxWidth: (step === 1 || step === 3 || step === 4) ? '680px' : '540px' }}>

                    {/* ── STEP 1: Account Type Selection ────────────────────────── */}
                    {step === 1 && (
                        <div className="glass-strong step-card">
                            <div style={{ textAlign: 'center', marginBottom: '28px' }}>
                                <div style={{ fontSize: '32px', marginBottom: '8px' }}>✨</div>
                                <h1 style={{ fontSize: '26px', fontWeight: 900, margin: '0 0 6px 0' }}>Choose Your Account Type</h1>
                                <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '14px', margin: 0 }}>
                                    Welcome, {user.name.split(' ')[0]}! Select how you plan to use ArhiLikha.
                                </p>
                            </div>

                            <form onSubmit={submitAccountType} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px' }}>
                                    {ACCOUNT_TYPES.map(type => {
                                        const isSelected = accountType === type.id;
                                        return (
                                            <div
                                                key={type.id}
                                                className={`account-card ${isSelected ? (type.id === 'personal' ? 'selected-personal' : 'selected-business') : ''}`}
                                                onClick={() => setAccountType(type.id as any)}
                                            >
                                                {/* Selection Badge */}
                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                        <div style={{ padding: '8px', borderRadius: '12px', background: 'rgba(255,255,255,0.06)' }}>
                                                            {type.icon}
                                                        </div>
                                                        <div>
                                                            <div style={{ fontWeight: 800, fontSize: '17px' }}>{type.name}</div>
                                                            <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)', fontWeight: 600 }}>{type.badge}</div>
                                                        </div>
                                                    </div>
                                                    <div style={{ 
                                                        width: '24px', height: '24px', borderRadius: '50%', 
                                                        border: isSelected ? 'none' : '2px solid rgba(255,255,255,0.2)',
                                                        background: isSelected ? (type.id === 'personal' ? '#10b981' : '#7c3aed') : 'transparent',
                                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                        fontSize: '13px', color: 'white', fontWeight: 900
                                                    }}>
                                                        {isSelected && <Check className="w-3.5 h-3.5" />}
                                                    </div>
                                                </div>

                                                <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.7)', margin: '0 0 16px', minHeight: '38px', lineHeight: '1.4' }}>
                                                    {type.tagline}
                                                </p>

                                                {/* Features List */}
                                                <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '14px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                                    {type.features.map((feat, idx) => (
                                                        <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: 'rgba(255,255,255,0.65)' }}>
                                                            <Check className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                                                            <span>{feat}</span>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>

                                <button className="btn-primary" type="submit" disabled={savingAccountType} style={{ marginTop: '8px' }}>
                                    {savingAccountType ? 'Saving Selection...' : (
                                        <>
                                            Continue as {accountType === 'business' ? 'Business' : 'Personal'} <ArrowRight className="w-4 h-4 ml-1" />
                                        </>
                                    )}
                                </button>
                            </form>

                            <div style={{ textAlign: 'center', marginTop: '16px' }}>
                                <button className="btn-ghost" onClick={skipOnboarding}>Skip setup for now</button>
                            </div>
                        </div>
                    )}

                    {/* ── STEP 2: Profile Setup ─────────────────────────────────── */}
                    {step === 2 && (
                        <div className="glass-strong step-card">
                            <div style={{ textAlign: 'center', marginBottom: '28px' }}>
                                <div style={{ fontSize: '32px', marginBottom: '8px' }}><Hand className="inline-block w-8 h-8 text-amber-400" /></div>
                                <h1 style={{ fontSize: '26px', fontWeight: 900, margin: '0 0 6px 0' }}>Profile Essentials</h1>
                                <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '14px', margin: 0 }}>
                                    Setting up your {accountType === 'business' ? 'Business' : 'Personal'} digital presence.
                                </p>
                            </div>

                            {/* Avatar */}
                            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '28px' }}>
                                <div style={{ position: 'relative' }}>
                                    <div
                                        onClick={() => fileRef.current?.click()}
                                        style={{ width: '90px', height: '90px', borderRadius: '22px', background: accountType === 'business' ? 'linear-gradient(135deg, #7c3aed, #4c1d95)' : 'linear-gradient(135deg, #059669, #065f46)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: '28px', cursor: 'pointer', overflow: 'hidden', border: '3px solid rgba(255,255,255,0.2)', flexShrink: 0 }}
                                    >
                                        {avatarPreview ? (
                                            <img src={avatarPreview} alt="Avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                        ) : initials}
                                    </div>
                                    <div
                                        onClick={() => fileRef.current?.click()}
                                        style={{ position: 'absolute', bottom: '-4px', right: '-4px', width: '28px', height: '28px', borderRadius: '50%', background: '#7C3AED', border: '2px solid #080A18', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', fontSize: '13px' }}
                                    >
                                        {uploadingAvatar ? '⏳' : <Camera className="w-3.5 h-3.5 text-white" />}
                                    </div>
                                    <input type="file" ref={fileRef} accept="image/*" onChange={handleAvatarUpload} style={{ display: 'none' }} />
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
                                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'rgba(255,255,255,0.45)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '8px' }}>
                                        {accountType === 'business' ? 'Company Tagline / Headline' : 'Personal Tagline'} <span style={{ color: 'rgba(255,255,255,0.3)', textTransform: 'lowercase' }}>(optional)</span>
                                    </label>
                                    <input
                                        className="input-field"
                                        value={profileForm.data.tagline}
                                        onChange={e => profileForm.setData('tagline', e.target.value)}
                                        placeholder={accountType === 'business' ? "e.g. Design Agency & Tech Consultancy" : "e.g. Senior Product Designer · Manila"}
                                    />
                                </div>

                                <div style={{ display: 'flex', gap: '10px', marginTop: '8px' }}>
                                    <button type="button" className="btn-ghost" onClick={() => setStep(1)} style={{ flex: '0 0 auto', padding: '14px 20px' }}>
                                        <ArrowLeft className="w-4 h-4 mr-1 inline" /> Back
                                    </button>
                                    <button 
                                        className="btn-primary" 
                                        type="submit" 
                                        disabled={profileForm.processing || !profileForm.data.username.trim()} 
                                        style={{ flex: 1 }}
                                    >
                                        {profileForm.processing ? 'Saving…' : 'Continue to NFC Card →'}
                                    </button>
                                </div>
                            </form>

                            <div style={{ textAlign: 'center', marginTop: '16px' }}>
                                <button className="btn-ghost" onClick={skipOnboarding}>Skip setup for now</button>
                            </div>
                        </div>
                    )}

                    {/* ── STEP 3: NFC Design & Shipping (Full Gallery, Logo Upload, Live Detection) ── */}
                    {step === 3 && (
                        <div className="glass-strong step-card">
                            <div style={{ textAlign: 'center', marginBottom: '24px' }}>
                                <div style={{ fontSize: '32px', marginBottom: '8px' }}><Palette className="inline-block w-8 h-8 text-pink-400" /></div>
                                <h1 style={{ fontSize: '26px', fontWeight: 900, margin: '0 0 6px 0' }}>Choose Your Card</h1>
                                <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '14px', margin: 0 }}>
                                    Pick an exclusive NFC card design, personalize it with your custom logo or name, and enter your delivery details.
                                </p>
                            </div>

                            {/* Account Collection Indicator Badge */}
                            <div style={{
                                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                                marginBottom: '20px', padding: '14px 18px', borderRadius: '16px',
                                background: accountType === 'business' ? 'rgba(124,58,237,0.12)' : 'rgba(52,211,153,0.10)',
                                border: accountType === 'business' ? '1px solid rgba(124,58,237,0.3)' : '1px solid rgba(52,211,153,0.25)',
                                flexWrap: 'wrap', gap: '10px'
                            }}>
                                <div>
                                    <div style={{ fontSize: '15px', fontWeight: 800, color: 'white' }}>
                                        {accountType === 'business' ? 'Business Executive Card Collection' : 'Personal Smart Card Collection'}
                                    </div>
                                    <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)', marginTop: '2px' }}>
                                        {accountType === 'business'
                                            ? 'Curated executive designs tailored for your Business Account.'
                                            : 'Curated smart designs tailored for your Personal Account.'}
                                    </div>
                                </div>
                                <span style={{
                                    display: 'inline-flex', alignItems: 'center', gap: '6px',
                                    padding: '6px 12px', borderRadius: '20px', fontSize: '11px', fontWeight: 700,
                                    background: accountType === 'business' ? 'rgba(124,58,237,0.25)' : 'rgba(52,211,153,0.2)',
                                    color: accountType === 'business' ? '#c4b5fd' : '#6ee7b7',
                                    border: accountType === 'business' ? '1px solid rgba(124,58,237,0.4)' : '1px solid rgba(52,211,153,0.3)'
                                }}>
                                    {accountType === 'business' ? <Building className="w-3.5 h-3.5 inline" /> : <User className="w-3.5 h-3.5 inline" />}
                                    {accountType === 'business' ? 'Business Exclusive' : 'Personal Exclusive'}
                                </span>
                            </div>

                            <form onSubmit={goStep4} style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
                                
                                {/* Design Selection Grid */}
                                <div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                                        <label style={{ fontSize: '12px', fontWeight: 600, color: 'rgba(255,255,255,0.45)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                                            Select Card Design
                                        </label>
                                        <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)' }}>
                                            Hover to flip · Click eye for 3D view
                                        </span>
                                    </div>

                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '14px' }}>
                                        {filteredDesigns.map(design => {
                                            const isSelected = shippingForm.data.nfc_design_id == design.id;
                                            const backImg = design.preview_back_image_url || design.back_image_path || design.image_path;
                                            return (
                                                <div 
                                                    key={design.id} 
                                                    className={`design-card ${isSelected ? 'selected' : ''}`}
                                                    onClick={() => shippingForm.setData('nfc_design_id', design.id)}
                                                    style={{ position: 'relative', background: 'rgba(0,0,0,0.3)', border: isSelected ? '2px solid #34d399' : '1px solid rgba(255,255,255,0.08)' }}
                                                >
                                                    {/* Selected Indicator Badge */}
                                                    {isSelected && (
                                                        <div style={{ position: 'absolute', top: '8px', left: '8px', background: '#34d399', color: '#080A18', borderRadius: '50%', width: '22px', height: '22px', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 10, fontWeight: 900, boxShadow: '0 2px 8px rgba(0,0,0,0.4)' }}>
                                                            <Check className="w-3.5 h-3.5" />
                                                        </div>
                                                    )}

                                                    {/* 3D Preview Button */}
                                                    <button
                                                        type="button"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            setPreviewDesign(design);
                                                        }}
                                                        title="Open 3D Preview"
                                                        style={{
                                                            position: 'absolute', top: '8px', right: '8px', background: 'rgba(0,0,0,0.7)',
                                                            border: '1px solid rgba(255,255,255,0.2)', borderRadius: '8px', padding: '5px 8px',
                                                            color: 'white', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px',
                                                            cursor: 'pointer', zIndex: 10, backdropFilter: 'blur(4px)',
                                                        }}
                                                    >
                                                        <Eye className="w-3 h-3 text-purple-300" /> 3D
                                                    </button>

                                                    {/* Card Preview Image with Hover Flip */}
                                                    <div style={{ position: 'relative', width: '100%', height: '120px', perspective: '1000px', overflow: 'hidden' }} className={backImg ? 'has-back-image' : ''}>
                                                        <div className="flip-image-inner">
                                                            <div className="flip-image-front">
                                                                <img src={design.image_path} alt={design.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                                            </div>
                                                            {backImg && (
                                                                <div className="flip-image-back">
                                                                    <img src={backImg} alt={`${design.name} Back`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                                                </div>
                                                            )}
                                                        </div>
                                                        {backImg && <span className="flip-hint">Back</span>}
                                                    </div>

                                                    {/* Card Info */}
                                                    <div style={{ padding: '10px 12px', background: 'rgba(0,0,0,0.5)' }}>
                                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                                                            <div style={{ fontWeight: 700, fontSize: '13px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{design.name}</div>
                                                            <span style={{ fontSize: '10px', padding: '2px 6px', borderRadius: '6px', background: design.account_type === 'business' ? 'rgba(124,58,237,0.25)' : 'rgba(52,211,153,0.2)', color: design.account_type === 'business' ? '#c4b5fd' : '#6ee7b7', fontWeight: 700 }}>
                                                                {design.account_type === 'business' ? 'Business' : 'Personal'}
                                                            </span>
                                                        </div>
                                                        <div style={{ color: '#34d399', fontSize: '13px', fontWeight: 800 }}>PHP {Number(design.price).toLocaleString()}</div>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                        {filteredDesigns.length === 0 && (
                                            <div style={{ gridColumn: '1/-1', color: 'rgba(255,255,255,0.5)', fontSize: '13px', textAlign: 'center', padding: '28px', border: '1px dashed rgba(255,255,255,0.2)', borderRadius: '14px' }}>
                                                <p style={{ margin: 0 }}>No {accountType} card designs are currently available.</p>
                                            </div>
                                        )}
                                    </div>
                                    {shippingForm.errors.nfc_design_id && <p style={{ color: '#f87171', fontSize: '12px', marginTop: '4px' }}>{shippingForm.errors.nfc_design_id}</p>}
                                </div>

                                {/* Custom Logo & Name Personalization */}
                                <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '20px' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
                                        <div style={{ width: '24px', height: '24px', borderRadius: '8px', background: 'rgba(124,58,237,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                            <ImageIcon className="w-3.5 h-3.5 text-purple-400" />
                                        </div>
                                        <label style={{ fontSize: '13px', fontWeight: 700, color: 'white' }}>
                                            Card Customization & Engraving
                                        </label>
                                        <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)' }}>(Optional)</span>
                                    </div>

                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '14px' }}>
                                        {/* Card Name */}
                                        <div>
                                            <label style={{ display: 'block', fontSize: '11px', fontWeight: 600, color: 'rgba(255,255,255,0.5)', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                                Name to Print on Card
                                            </label>
                                            <input
                                                className="input-field"
                                                placeholder={user.name || "e.g. Juan dela Cruz / Company Name"}
                                                value={shippingForm.data.card_name}
                                                onChange={e => shippingForm.setData('card_name', e.target.value)}
                                            />
                                        </div>

                                        {/* Custom Logo Upload */}
                                        <div>
                                            <label style={{ display: 'block', fontSize: '11px', fontWeight: 600, color: 'rgba(255,255,255,0.5)', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                                Custom Logo or Photo
                                            </label>
                                            {!customLogoPreview ? (
                                                <label style={{
                                                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                                                    padding: '12px 14px', borderRadius: '12px', border: '1px dashed rgba(255,255,255,0.2)',
                                                    background: 'rgba(255,255,255,0.03)', cursor: 'pointer', fontSize: '13px', color: 'rgba(255,255,255,0.7)',
                                                    transition: 'all 0.2s',
                                                }}>
                                                    <Camera className="w-4 h-4 text-purple-400" />
                                                    <span>Upload Logo/Photo (PNG/JPG)</span>
                                                    <input type="file" accept="image/*" onChange={handleCustomLogoChange} style={{ display: 'none' }} />
                                                </label>
                                            ) : (
                                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 12px', borderRadius: '12px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                        <img src={customLogoPreview} alt="Logo" style={{ width: '38px', height: '38px', borderRadius: '8px', objectFit: 'contain', background: '#000' }} />
                                                        <span style={{ fontSize: '12px', color: '#34d399', fontWeight: 600 }}>Custom Logo Attached</span>
                                                    </div>
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            setCustomLogoPreview(null);
                                                            shippingForm.setData('custom_logo', null);
                                                        }}
                                                        style={{ background: 'none', border: 'none', color: '#f87171', fontSize: '12px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
                                                    >
                                                        <X className="w-3.5 h-3.5" /> Remove
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* Delivery & Shipping Info with Live Auto-Detection */}
                                <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '20px' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
                                        <div style={{ width: '24px', height: '24px', borderRadius: '8px', background: 'rgba(52,211,153,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                            <Truck className="w-3.5 h-3.5 text-emerald-400" />
                                        </div>
                                        <label style={{ fontSize: '13px', fontWeight: 700, color: 'white' }}>
                                            Shipping Details & Delivery Region
                                        </label>
                                    </div>

                                    {/* Shipping Notice Banner */}
                                    <div style={{
                                        background: 'rgba(124,58,237,0.10)', border: '1px solid rgba(124,58,237,0.25)',
                                        borderRadius: '14px', padding: '14px 16px', marginBottom: '16px', display: 'flex', alignItems: 'flex-start', gap: '12px'
                                    }}>
                                        <div style={{ fontSize: '20px', lineHeight: 1 }}>🚚</div>
                                        <div style={{ fontSize: '13px', lineHeight: '1.45', color: 'rgba(255,255,255,0.85)' }}>
                                            <div style={{ fontWeight: 700, color: '#fff', marginBottom: '4px' }}>Shipping Rates Notice</div>
                                            <div>
                                                Inside Metro Manila: <strong style={{ color: '#34d399' }}>PHP {Number(shipping_rates?.metro_manila ?? 100).toLocaleString()}</strong> &nbsp;·&nbsp;
                                                Outside Metro Manila (Provincial): <strong style={{ color: '#34d399' }}>PHP {Number(shipping_rates?.provincial ?? 180).toLocaleString()}</strong>
                                            </div>
                                            <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.5)', marginTop: '4px' }}>
                                                Simply enter your complete delivery address below. Our system will automatically detect whether it is Inside or Outside Metro Manila.
                                            </div>
                                        </div>
                                    </div>
                                    
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '12px' }}>
                                            <div>
                                                <label style={{ display: 'block', fontSize: '11px', fontWeight: 600, color: 'rgba(255,255,255,0.5)', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                                    Recipient Full Name
                                                </label>
                                                <input className="input-field" placeholder="Full Name of Recipient" value={shippingForm.data.shipping_name} onChange={e => shippingForm.setData('shipping_name', e.target.value)} required />
                                            </div>
                                            <div>
                                                <label style={{ display: 'block', fontSize: '11px', fontWeight: 600, color: 'rgba(255,255,255,0.5)', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                                    Contact Number
                                                </label>
                                                <input className="input-field" placeholder="Contact Number (+63...)" value={shippingForm.data.contact_number} onChange={e => shippingForm.setData('contact_number', e.target.value)} required />
                                            </div>
                                        </div>

                                        <div>
                                            <label style={{ display: 'block', fontSize: '11px', fontWeight: 600, color: 'rgba(255,255,255,0.5)', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                                Complete Delivery Address
                                            </label>
                                            <textarea
                                                className="input-field"
                                                style={{ resize: 'none', minHeight: '80px', lineHeight: '1.4' }}
                                                value={shippingForm.data.shipping_address}
                                                onChange={e => handleAddressChange(e.target.value)}
                                                placeholder="House/Unit No., Street, Barangay, City/Municipality, Province, Postal Code"
                                                required
                                            />

                                            {/* Live Auto-Detection Badge */}
                                            {shippingForm.data.shipping_address && (
                                                <div style={{
                                                    display: 'flex', alignItems: 'center',
                                                    marginTop: '8px', padding: '10px 14px', borderRadius: '10px',
                                                    background: shippingForm.data.shipping_region === 'metro_manila' ? 'rgba(52,211,153,0.1)' : 'rgba(124,58,237,0.12)',
                                                    border: shippingForm.data.shipping_region === 'metro_manila' ? '1px solid rgba(52,211,153,0.25)' : '1px solid rgba(124,58,237,0.3)',
                                                    fontSize: '12px'
                                                }}>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                        <span style={{ fontSize: '16px' }}>{shippingForm.data.shipping_region === 'metro_manila' ? '📍' : '🚚'}</span>
                                                        <span>
                                                            Detected: <b>{shippingForm.data.shipping_region === 'metro_manila' ? 'Inside Metro Manila' : 'Outside Metro Manila (Provincial)'}</b>
                                                            &nbsp;· Shipping Fee: <b style={{ color: '#34d399' }}>PHP {onboardingShippingFee.toLocaleString()}</b>
                                                        </span>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                <div style={{ display: 'flex', gap: '10px', marginTop: '8px' }}>
                                    <button type="button" className="btn-ghost" onClick={() => setStep(2)} style={{ flex: '0 0 auto', padding: '14px 20px' }}>
                                        <ArrowLeft className="w-4 h-4 mr-1 inline" /> Back
                                    </button>
                                    <button 
                                        className="btn-primary" 
                                        type="submit" 
                                        disabled={
                                            (!shippingForm.data.nfc_design_id && filteredDesigns.length > 0) ||
                                            !shippingForm.data.shipping_name.trim() ||
                                            !shippingForm.data.contact_number.trim() ||
                                            !shippingForm.data.shipping_address.trim()
                                        } 
                                        style={{ flex: 1 }}
                                    >
                                        Continue to Payment →
                                    </button>
                                </div>
                            </form>

                            <div style={{ textAlign: 'center', marginTop: '16px' }}>
                                <button className="btn-ghost" onClick={skipOnboarding}>Skip card order for now</button>
                            </div>
                        </div>
                    )}

                    {/* ── STEP 4: Payment & Final Review (Admin QR Codes & Summary) ── */}
                    {step === 4 && (
                        <div className="glass-strong step-card">
                            <div style={{ textAlign: 'center', marginBottom: '24px' }}>
                                <div style={{ fontSize: '32px', marginBottom: '8px' }}><CreditCard className="inline-block w-8 h-8 text-emerald-400" /></div>
                                <h1 style={{ fontSize: '26px', fontWeight: 900, margin: '0 0 6px 0' }}>Complete Your Order</h1>
                                <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '14px', margin: 0 }}>
                                    Review your order summary and pay via the admin account details below.
                                </p>
                            </div>

                            <form onSubmit={submitShipping} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                                
                                {/* Order Summary Card */}
                                <div style={{ background: 'rgba(255,255,255,0.02)', padding: '20px', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.08)' }}>
                                    <div style={{ fontSize: '13px', fontWeight: 700, color: 'rgba(255,255,255,0.7)', marginBottom: '12px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                        Order Summary
                                    </div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '14px' }}>
                                        <span style={{ color: 'rgba(255,255,255,0.6)' }}>Card Design: {selectedDesign?.name || 'Custom NFC Card'}</span>
                                        <span style={{ fontWeight: 600 }}>PHP {selectedDesign ? Number(selectedDesign.price).toLocaleString() : '0.00'}</span>
                                    </div>
                                    {shippingForm.data.card_name && (
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '13px' }}>
                                            <span style={{ color: 'rgba(255,255,255,0.6)' }}>Printed Name</span>
                                            <span style={{ color: '#c4b5fd' }}>{shippingForm.data.card_name}</span>
                                        </div>
                                    )}
                                    {customLogoPreview && (
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '13px' }}>
                                            <span style={{ color: 'rgba(255,255,255,0.6)' }}>Custom Logo</span>
                                            <span style={{ color: '#34d399' }}>Attached</span>
                                        </div>
                                    )}
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '14px' }}>
                                        <span style={{ color: 'rgba(255,255,255,0.6)' }}>
                                            Shipping ({shippingForm.data.shipping_region === 'metro_manila' ? 'Inside Metro Manila' : 'Outside Metro Manila'})
                                        </span>
                                        {onboardingIsFreeShipping ? (
                                            <span style={{ color: '#34d399', fontWeight: 700 }}>FREE</span>
                                        ) : (
                                            <span style={{ fontWeight: 600 }}>PHP {onboardingShippingFee.toLocaleString()}</span>
                                        )}
                                    </div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '14px' }}>
                                        <span style={{ color: 'rgba(255,255,255,0.6)' }}>Tier: {accountType === 'business' ? 'Business Lifetime Access' : 'Personal Lifetime Access'}</span>
                                        <span style={{ color: '#34d399', fontWeight: 700 }}>INCLUDED</span>
                                    </div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '12px', paddingTop: '12px', borderTop: '1px dashed rgba(255,255,255,0.12)', fontSize: '18px', fontWeight: 800 }}>
                                        <span>Total Due</span>
                                        <span style={{ color: '#34d399' }}>PHP {onboardingTotalAmount.toLocaleString()}</span>
                                    </div>
                                </div>

                                {/* Admin Payment Accounts with QR Codes */}
                                <div>
                                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'rgba(255,255,255,0.45)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '10px' }}>
                                        Payment Instructions & Admin Accounts
                                    </label>

                                    {payment_accounts && payment_accounts.length > 0 ? (
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                            {payment_accounts.map(acc => {
                                                const isSelected = shippingForm.data.payment_account_id === acc.id || shippingForm.data.payment_method === acc.label;
                                                return (
                                                    <div
                                                        key={acc.id}
                                                        onClick={() => {
                                                            shippingForm.setData(data => ({
                                                                ...data,
                                                                payment_account_id: acc.id,
                                                                payment_method: acc.label,
                                                            }));
                                                        }}
                                                        style={{
                                                            border: isSelected ? '2px solid #7c3aed' : '1px solid rgba(255,255,255,0.1)',
                                                            background: isSelected ? 'rgba(124,58,237,0.12)' : 'rgba(255,255,255,0.03)',
                                                            borderRadius: '16px', padding: '16px', cursor: 'pointer', transition: 'all 0.2s',
                                                        }}
                                                    >
                                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '16px' }}>
                                                            <div style={{ flex: 1 }}>
                                                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                                                                    <div style={{ fontWeight: 800, fontSize: '15px' }}>{acc.label}</div>
                                                                    {isSelected && (
                                                                        <span style={{ fontSize: '11px', background: '#7c3aed', padding: '2px 8px', borderRadius: '12px', fontWeight: 700 }}>
                                                                            Selected
                                                                        </span>
                                                                    )}
                                                                </div>
                                                                <div style={{ color: 'rgba(255,255,255,0.6)', fontSize: '13px', marginBottom: '6px' }}>
                                                                    Account Name: <b>{acc.account_name}</b>
                                                                </div>
                                                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                                    <code style={{ background: 'rgba(0,0,0,0.4)', padding: '4px 8px', borderRadius: '6px', fontSize: '13px', color: '#c4b5fd' }}>
                                                                        {acc.account_number}
                                                                    </code>
                                                                    <button
                                                                        type="button"
                                                                        onClick={(e) => {
                                                                            e.stopPropagation();
                                                                            copyToClipboard(acc.account_number);
                                                                        }}
                                                                        style={{
                                                                            background: 'rgba(255,255,255,0.1)', border: 'none', borderRadius: '6px',
                                                                            padding: '4px 8px', color: 'white', fontSize: '11px', cursor: 'pointer',
                                                                            display: 'flex', alignItems: 'center', gap: '4px'
                                                                        }}
                                                                    >
                                                                        <Copy className="w-3 h-3" />
                                                                        {copiedAccount ? 'Copied!' : 'Copy'}
                                                                    </button>
                                                                </div>
                                                            </div>

                                                            {/* QR Code */}
                                                            {acc.qr_image_url && (
                                                                <div
                                                                    style={{ textAlign: 'center', flexShrink: 0, cursor: 'pointer' }}
                                                                    onClick={(e) => {
                                                                        e.stopPropagation();
                                                                        setExpandedQr({
                                                                            url: acc.qr_image_url!,
                                                                            label: acc.label,
                                                                            name: acc.account_name,
                                                                            number: acc.account_number,
                                                                        });
                                                                    }}
                                                                >
                                                                    <div
                                                                        title="Click to view full screen"
                                                                        style={{
                                                                            background: '#fff', padding: '6px', borderRadius: '10px',
                                                                            boxShadow: '0 4px 12px rgba(0,0,0,0.3)', position: 'relative',
                                                                            overflow: 'hidden', border: '1px solid rgba(255,255,255,0.2)',
                                                                        }}
                                                                    >
                                                                        <img src={acc.qr_image_url} alt={`${acc.label} QR`} style={{ width: '80px', height: '80px', objectFit: 'contain', display: 'block' }} />
                                                                        <div style={{
                                                                            position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.35)',
                                                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                                            opacity: 0, transition: 'opacity 0.2s',
                                                                        }} className="qr-hover-overlay">
                                                                            <Maximize2 className="w-5 h-5 text-white" />
                                                                        </div>
                                                                    </div>
                                                                    <div style={{ fontSize: '10px', color: '#c4b5fd', marginTop: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '3px', fontWeight: 600 }}>
                                                                        <Maximize2 className="w-2.5 h-2.5" /> Full Screen
                                                                    </div>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    ) : (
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
                                    )}
                                </div>

                                {/* Upload Receipt */}
                                <div>
                                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'rgba(255,255,255,0.45)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '8px' }}>
                                        Upload Payment Proof Receipt *
                                    </label>
                                    <input 
                                        type="file" accept="image/*" required
                                        onChange={e => shippingForm.setData('payment_proof', e.target.files?.[0] || null)}
                                        className="input-field"
                                        style={{ padding: '10px', background: 'rgba(0,0,0,0.2)' }}
                                    />
                                    {shippingForm.errors.payment_proof && <p style={{ color: '#f87171', fontSize: '12px', marginTop: '4px' }}>{shippingForm.errors.payment_proof}</p>}
                                </div>

                                <div style={{ display: 'flex', gap: '10px', marginTop: '12px' }}>
                                    <button type="button" className="btn-ghost" onClick={() => setStep(3)} style={{ flex: '0 0 auto', padding: '14px 20px' }}>
                                        <ArrowLeft className="w-4 h-4 mr-1 inline" /> Back
                                    </button>
                                    <button 
                                        className="btn-primary" 
                                        type="submit" 
                                        disabled={shippingForm.processing || !shippingForm.data.payment_proof} 
                                        style={{ flex: 1 }}
                                    >
                                        {shippingForm.processing ? 'Placing Order...' : <>Submit Order & Finish <Rocket className="w-4 h-4 ml-1 inline" /></>}
                                    </button>
                                </div>
                            </form>
                        </div>
                    )}
                </div>

                {/* ── 3D Card Interactive Preview Modal ── */}
                <AnimatePresence>
                    {previewDesign && (
                        <div
                            style={{
                                position: 'fixed', inset: 0, zIndex: 100, display: 'flex',
                                alignItems: 'center', justifyContent: 'center', padding: '20px',
                                background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(12px)',
                            }}
                            onClick={() => setPreviewDesign(null)}
                        >
                            <motion.div
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.9 }}
                                onClick={(e) => e.stopPropagation()}
                                className="glass-strong"
                                style={{
                                    width: '100%', maxWidth: '480px', borderRadius: '24px',
                                    padding: '28px', border: '1px solid rgba(255,255,255,0.15)',
                                    display: 'flex', flexDirection: 'column', alignItems: 'center'
                                }}
                            >
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', marginBottom: '20px' }}>
                                    <div>
                                        <h3 style={{ fontSize: '18px', fontWeight: 800, margin: 0 }}>{previewDesign.name}</h3>
                                        <span style={{ fontSize: '12px', color: '#34d399', fontWeight: 700 }}>PHP {Number(previewDesign.price).toLocaleString()}</span>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => setPreviewDesign(null)}
                                        style={{ background: 'rgba(255,255,255,0.1)', border: 'none', borderRadius: '50%', width: '32px', height: '32px', color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                                    >
                                        <X className="w-4 h-4" />
                                    </button>
                                </div>

                                {/* 3D Card Container */}
                                <div style={{ width: '100%', maxWidth: '360px', aspectRatio: '1.586', position: 'relative', perspective: '1200px', margin: '16px 0 24px' }}>
                                    <div className="flip-image-inner auto-flipping" style={{ borderRadius: '16px', boxShadow: '0 20px 40px rgba(0,0,0,0.5)' }}>
                                        {/* Front */}
                                        <div className="flip-image-front" style={{ borderRadius: '16px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.2)', position: 'relative' }}>
                                            <img src={previewDesign.image_path} alt={previewDesign.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                            {/* Preview custom logo if present */}
                                            {customLogoPreview && (
                                                <div style={{ position: 'absolute', top: '16px', left: '16px', maxWidth: '50px', maxHeight: '50px', zIndex: 5 }}>
                                                    <img src={customLogoPreview} alt="Logo" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                                                </div>
                                            )}
                                            {/* Preview card name */}
                                            <div style={{ position: 'absolute', bottom: '16px', left: '16px', color: 'white', fontWeight: 700, fontSize: '13px', textShadow: '0 2px 4px rgba(0,0,0,0.8)', letterSpacing: '0.05em' }}>
                                                {shippingForm.data.card_name || user.name}
                                            </div>
                                        </div>

                                        {/* Back */}
                                        <div className="flip-image-back" style={{ borderRadius: '16px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.2)', position: 'relative', background: '#111827' }}>
                                            {previewDesign.preview_back_image_url || previewDesign.back_image_path ? (
                                                <img src={previewDesign.preview_back_image_url || previewDesign.back_image_path} alt="Back" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                            ) : (
                                                <img src={previewDesign.image_path} alt="Back" style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'brightness(0.7)' }} />
                                            )}
                                        </div>
                                    </div>
                                </div>

                                <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)', textAlign: 'center', margin: '0 0 16px' }}>
                                    Simulating 3D physical card rotation.
                                </p>

                                <button
                                    type="button"
                                    className="btn-primary"
                                    onClick={() => {
                                        shippingForm.setData('nfc_design_id', previewDesign.id);
                                        setPreviewDesign(null);
                                    }}
                                >
                                    Select This Design
                                </button>
                            </motion.div>
                        </div>
                    )}
                </AnimatePresence>

                {/* ── Fullscreen QR Lightbox Modal ── */}
                <AnimatePresence>
                    {expandedQr && (
                        <div
                            style={{
                                position: 'fixed', inset: 0, zIndex: 99999, display: 'flex',
                                alignItems: 'center', justifyContent: 'center', padding: '20px',
                                background: 'rgba(0,0,0,0.9)', backdropFilter: 'blur(16px)',
                            }}
                            onClick={() => setExpandedQr(null)}
                        >
                            <motion.div
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.9 }}
                                onClick={(e) => e.stopPropagation()}
                                className="glass-strong"
                                style={{
                                    width: '100%', maxWidth: '420px', borderRadius: '24px',
                                    padding: '28px', border: '1px solid rgba(255,255,255,0.18)',
                                    display: 'flex', flexDirection: 'column', alignItems: 'center',
                                    boxShadow: '0 25px 60px rgba(0,0,0,0.7)',
                                }}
                            >
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', marginBottom: '18px' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <div style={{ width: '28px', height: '28px', borderRadius: '8px', background: 'rgba(124,58,237,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                            <QrCode className="w-4 h-4 text-purple-400" />
                                        </div>
                                        <h3 style={{ fontSize: '17px', fontWeight: 800, margin: 0 }}>{expandedQr.label} QR Code</h3>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => setExpandedQr(null)}
                                        style={{
                                            background: 'rgba(255,255,255,0.1)', border: 'none', borderRadius: '50%',
                                            width: '32px', height: '32px', color: 'white', cursor: 'pointer',
                                            display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'background 0.2s',
                                        }}
                                    >
                                        <X className="w-4 h-4" />
                                    </button>
                                </div>

                                {/* QR Code Container */}
                                <div style={{
                                    background: '#ffffff', padding: '16px', borderRadius: '20px',
                                    boxShadow: '0 10px 30px rgba(0,0,0,0.5)', width: '100%', maxWidth: '300px',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                }}>
                                    <img
                                        src={expandedQr.url}
                                        alt={`${expandedQr.label} QR Code`}
                                        style={{ width: '100%', height: 'auto', maxHeight: '300px', objectFit: 'contain', display: 'block' }}
                                    />
                                </div>

                                {/* Account Details Box */}
                                <div style={{ width: '100%', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px', padding: '14px 16px', marginTop: '18px', textAlign: 'center' }}>
                                    <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '4px' }}>
                                        Account Name: <strong style={{ color: '#fff' }}>{expandedQr.name}</strong>
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginTop: '6px' }}>
                                        <code style={{ fontSize: '15px', fontWeight: 800, color: '#34d399', background: 'rgba(52,211,153,0.1)', padding: '6px 12px', borderRadius: '8px', letterSpacing: '0.05em' }}>
                                            {expandedQr.number}
                                        </code>
                                        <button
                                            type="button"
                                            onClick={() => copyToClipboard(expandedQr.number)}
                                            style={{
                                                background: 'rgba(255,255,255,0.1)', border: 'none', borderRadius: '8px',
                                                padding: '6px 10px', color: 'white', fontSize: '12px', cursor: 'pointer',
                                                display: 'flex', alignItems: 'center', gap: '4px', fontWeight: 600,
                                            }}
                                        >
                                            <Copy className="w-3.5 h-3.5" />
                                            {copiedAccount ? 'Copied!' : 'Copy'}
                                        </button>
                                    </div>
                                </div>

                                <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.45)', textAlign: 'center', margin: '14px 0 16px' }}>
                                    Scan this QR code from your banking or e-wallet app to complete payment.
                                </p>

                                <button
                                    type="button"
                                    className="btn-primary"
                                    onClick={() => setExpandedQr(null)}
                                >
                                    Done / Close
                                </button>
                            </motion.div>
                        </div>
                    )}
                </AnimatePresence>

                {/* Bottom hint */}
                <p style={{ color: 'rgba(255,255,255,0.25)', fontSize: '12px', marginTop: '24px', textAlign: 'center' }}>
                    Step {step} of 4 &nbsp;{"\u00B7"}&nbsp; ArhiLikha Secure Onboarding
                </p>
            </div>
        </>
    );
}
