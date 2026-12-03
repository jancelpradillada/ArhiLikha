import { useState } from 'react';
import { Head, usePage, router, useForm, Link } from '@inertiajs/react';
import DashboardLayout from '@/Layouts/DashboardLayout';
import { PageProps } from '@/types';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    Package, 
    CreditCard, 
    Building2, 
    User, 
    Truck, 
    Eye, 
    Edit3, 
    X, 
    Check, 
    Clock, 
    Upload, 
    Image as ImageIcon, 
    ExternalLink, 
    Lock, 
    Plus, 
    Maximize2, 
    Copy, 
    Sparkles, 
    RotateCcw, 
    ArrowRight, 
    ArrowLeft, 
    AlertCircle, 
    CheckCircle2, 
    ShieldCheck, 
    QrCode,
    SmartphoneNfc
} from 'lucide-react';

interface PaymentAccount {
    id: string;
    label: string;
    account_name: string;
    account_number: string;
    qr_image_url: string | null;
}

interface ShippingRates {
    metro_manila: number;
    provincial: number;
    free_shipping_threshold: number;
    currency_symbol?: string;
    customization_fee?: number;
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

export default function CardOrder({
    designs = [],
    orders = [],
    payment_accounts = [],
    shipping_rates = {
        metro_manila: 100,
        provincial: 180,
        free_shipping_threshold: 2000,
        currency_symbol: 'PHP',
    },
}: {
    designs?: any[];
    orders?: any[];
    payment_accounts?: PaymentAccount[];
    shipping_rates?: ShippingRates;
}) {
    const { auth } = usePage<PageProps>().props;
    const user = auth.user as any;

    // View Tabs: 'studio' (order new card) vs 'orders' (tracking history)
    const [activeTab, setActiveTab] = useState<'studio' | 'orders'>(
        orders.length > 0 && designs.length === 0 ? 'orders' : 'studio'
    );

    // Stepper State: 1 = Customization & Delivery, 2 = Payment & Verification
    const [step, setStep] = useState(1);

    // Interactive Card Preview State
    const [isFlipped, setIsFlipped] = useState(false);
    const [previewDesignModal, setPreviewDesignModal] = useState<any>(null);

    // Payment & Lightbox State
    const [expandedQr, setExpandedQr] = useState<{ url: string; label: string; name: string; number: string } | null>(null);
    const [copiedAccount, setCopiedAccount] = useState(false);
    const [orderLogoPreview, setOrderLogoPreview] = useState<string | null>(null);
    const [paymentReceiptPreview, setPaymentReceiptPreview] = useState<string | null>(null);

    // New Order Form
    const { data, setData, post, processing, errors } = useForm({
        nfc_design_id: designs.length > 0 ? designs[0].id : '',
        shipping_name: user?.name || '',
        contact_number: '',
        shipping_address: '',
        shipping_region: 'metro_manila' as 'metro_manila' | 'provincial',
        is_customized: false,
        card_name: user?.name || '',
        card_company: '',
        card_position: '',
        card_contact_number: '',
        card_email: user?.email || '',
        custom_logo: null as File | null,
        payment_method: payment_accounts.length > 0 ? payment_accounts[0].label : 'GCash',
        payment_account_id: payment_accounts.length > 0 ? payment_accounts[0].id : '',
        payment_proof: null as File | null,
    });

    // Order Detail & Edit Modal State
    const [selectedDetailOrder, setSelectedDetailOrder] = useState<any>(null);
    const [isEditing, setIsEditing] = useState(false);
    const [editSaving, setEditSaving] = useState(false);
    const [editErrors, setEditErrors] = useState<Record<string, string>>({});
    const [editForm, setEditForm] = useState({
        shipping_name: '',
        contact_number: '',
        shipping_address: '',
        shipping_region: 'metro_manila' as 'metro_manila' | 'provincial',
        card_name: '',
        card_company: '',
        card_position: '',
        card_contact_number: '',
        card_email: '',
        payment_proof: null as File | null,
        custom_logo: null as File | null,
    });
    const [paymentProofPreview, setPaymentProofPreview] = useState<string | null>(null);
    const [customLogoPreview, setCustomLogoPreview] = useState<string | null>(null);
    const [copiedTracking, setCopiedTracking] = useState(false);
    const [isAcknowledging, setIsAcknowledging] = useState(false);

    const handleAcknowledgeDelivery = (orderId: number) => {
        if (!confirm('Have you received your physical card package from the courier? This will confirm delivery and prepare your card for immediate activation.')) return;
        setIsAcknowledging(true);
        router.post(`/dashboard/card-orders/${orderId}/acknowledge`, {}, {
            preserveScroll: true,
            onSuccess: () => {
                setIsAcknowledging(false);
                setSelectedDetailOrder(null);
            },
            onError: () => {
                setIsAcknowledging(false);
            }
        });
    };

    // Active Selected Design Object
    const selectedDesign = designs.find(d => Number(d.id) === Number(data.nfc_design_id)) || designs[0] || null;
    const cardPrice = selectedDesign ? Number(selectedDesign.price) : 0;
    const customizationFee = Number(shipping_rates?.customization_fee ?? 150);
    const appliedCustomizationFee = data.is_customized ? customizationFee : 0;
    const rawShippingFee = data.shipping_region === 'metro_manila'
        ? Number(shipping_rates?.metro_manila ?? 100)
        : Number(shipping_rates?.provincial ?? 180);
    const isFreeShipping = Number(shipping_rates?.free_shipping_threshold ?? 0) > 0 && cardPrice >= Number(shipping_rates?.free_shipping_threshold ?? 0);
    const shippingFee = isFreeShipping ? 0 : rawShippingFee;
    const totalAmount = cardPrice + appliedCustomizationFee + shippingFee;
    const currency = shipping_rates?.currency_symbol || 'PHP';

    const selectedAccount = payment_accounts.find(a => a.id === data.payment_account_id) ?? payment_accounts[0] ?? null;

    // Clipboard Copy Helper
    const copyToClipboard = (text: string) => {
        navigator.clipboard?.writeText(text);
        setCopiedAccount(true);
        setTimeout(() => setCopiedAccount(false), 2000);
    };

    // Open Existing Order Details
    const openOrderModal = (order: any) => {
        setSelectedDetailOrder(order);
        setIsEditing(false);
        setEditSaving(false);
        setEditErrors({});
        setPaymentProofPreview(null);
        setCustomLogoPreview(null);
        setEditForm({
            shipping_name: order.shipping_name || '',
            contact_number: order.contact_number || '',
            shipping_address: order.shipping_address || '',
            shipping_region: (order.shipping_region || detectShippingRegion(order.shipping_address || '')) as 'metro_manila' | 'provincial',
            card_name: order.card_name || '',
            card_company: order.card_company || '',
            card_position: order.card_position || '',
            card_contact_number: order.card_contact_number || '',
            card_email: order.card_email || '',
            payment_proof: null,
            custom_logo: null,
        });
    };

    // Save Modified Order Details (Pending Status Only)
    const handleSaveEdit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedDetailOrder) return;
        setEditSaving(true);
        setEditErrors({});

        const formData = new FormData();
        formData.append('shipping_name', editForm.shipping_name);
        formData.append('contact_number', editForm.contact_number);
        formData.append('shipping_address', editForm.shipping_address);
        formData.append('shipping_region', editForm.shipping_region);
        if (editForm.card_name) formData.append('card_name', editForm.card_name);
        if (editForm.card_company) formData.append('card_company', editForm.card_company);
        if (editForm.card_position) formData.append('card_position', editForm.card_position);
        if (editForm.card_contact_number) formData.append('card_contact_number', editForm.card_contact_number);
        if (editForm.card_email) formData.append('card_email', editForm.card_email);
        if (editForm.payment_proof) formData.append('payment_proof', editForm.payment_proof);
        if (editForm.custom_logo) formData.append('custom_logo', editForm.custom_logo);

        router.post(`/dashboard/card-orders/${selectedDetailOrder.id}/update`, formData, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                setEditSaving(false);
                setIsEditing(false);
                setSelectedDetailOrder((prev: any) => ({
                    ...prev,
                    shipping_name: editForm.shipping_name,
                    contact_number: editForm.contact_number,
                    shipping_address: editForm.shipping_address,
                    shipping_region: editForm.shipping_region,
                    card_name: editForm.card_name || prev.card_name,
                    card_company: editForm.card_company || prev.card_company,
                    card_position: editForm.card_position || prev.card_position,
                    card_contact_number: editForm.card_contact_number || prev.card_contact_number,
                    card_email: editForm.card_email || prev.card_email,
                    custom_logo_path: customLogoPreview || prev.custom_logo_path,
                    payment_proof_path: paymentProofPreview || prev.payment_proof_path,
                }));
            },
            onError: (errs) => {
                setEditSaving(false);
                setEditErrors(errs);
            }
        });
    };

    // Proceed from Step 1 to Step 2
    const handleContinueToPayment = (e: React.FormEvent) => {
        e.preventDefault();
        if (!data.nfc_design_id || !data.shipping_name.trim() || !data.contact_number.trim() || !data.shipping_address.trim()) {
            return;
        }
        setStep(2);
        if (typeof window !== 'undefined') {
            setTimeout(() => {
                const wizardEl = document.getElementById('order-wizard-container');
                if (wizardEl) {
                    wizardEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
            }, 80);
        }
    };

    // Submit Final Order
    const handleSubmitOrder = (e: React.FormEvent) => {
        e.preventDefault();
        if (!data.payment_proof) {
            alert('Please upload a screenshot or photo of your payment receipt.');
            return;
        }
        post('/dashboard/card-orders', {
            forceFormData: true,
            onSuccess: () => {
                setStep(1);
                setOrderLogoPreview(null);
                setPaymentReceiptPreview(null);
                setActiveTab('orders');
            }
        });
    };

    return (
        <DashboardLayout title="Order NFC Card">
            <Head title="Order NFC Smart Card — ArhiLikha" />

            <div className="max-w-7xl mx-auto space-y-6 pb-16">

                {/* ── HERO BANNER & NAVIGATION ───────────────────────────── */}
                <div className="relative overflow-hidden rounded-3xl t-bg-surface border t-border p-6 sm:p-8 shadow-2xl">
                    <div className="absolute top-0 right-1/4 w-80 h-80 bg-[#D4AF5A]/10 rounded-full blur-3xl pointer-events-none" />
                    <div className="absolute bottom-0 left-1/4 w-80 h-80 bg-[#D4AF5A]/5 rounded-full blur-3xl pointer-events-none" />

                    <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                        {/* Title & Collection Tag */}
                        <div>
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#D4AF5A]/15 border border-[#D4AF5A]/30 t-text-gold-label text-xs font-bold tracking-wider uppercase mb-3">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                                <span>Physical Smart Hardware Vault</span>
                            </div>

                            <h1 className="text-2xl sm:text-3xl font-black t-text-primary tracking-tight flex items-center gap-3">
                                <span>Order NFC Smart Card</span>
                                <CreditCard className="w-6 h-6 text-[#D4AF5A]" />
                            </h1>

                            <p className="t-text-secondary text-sm mt-1 max-w-2xl leading-relaxed">
                                High-durability contactless physical cards powered by embedded NTAG216 chipsets. One-time acquisition with seamless lifetime profile synchronization.
                            </p>

                            <div className="flex flex-wrap items-center gap-2 mt-4">
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl t-bg-subtle border t-border-faint text-xs font-semibold t-text-on-dark-soft">
                                    {user?.account_type === 'business' ? (
                                        <>
                                            <Building2 className="w-3.5 h-3.5 text-[#D4AF5A]" />
                                            <span>Business Executive Collection</span>
                                        </>
                                    ) : (
                                        <>
                                            <User className="w-3.5 h-3.5 text-emerald-400" />
                                            <span>Personal Smart Collection</span>
                                        </>
                                    )}
                                </span>

                                {isFreeShipping && (
                                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-xs font-bold text-emerald-300">
                                        <Truck className="w-3.5 h-3.5" />
                                        <span>Free Delivery Qualified</span>
                                    </span>
                                )}
                            </div>
                        </div>

                        {/* Segmented Tab Switcher */}
                        <div className="flex items-center gap-1.5 p-1.5 rounded-2xl t-bg-overlay border t-border backdrop-blur-md self-start lg:self-center">
                            <button
                                type="button"
                                onClick={() => setActiveTab('studio')}
                                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                                    activeTab === 'studio'
                                        ? 'bg-[#D4AF5A] text-[#0D0D0F] shadow-lg shadow-[#D4AF5A]/20'
                                        : 't-text-secondary hover:t-text-primary hover:bg-white/5'
                                }`}
                            >
                                <Sparkles className="w-4 h-4" />
                                <span>Card Studio &amp; Order</span>
                            </button>

                            <button
                                type="button"
                                onClick={() => setActiveTab('orders')}
                                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                                    activeTab === 'orders'
                                        ? 'bg-[#D4AF5A] text-[#0D0D0F] shadow-lg shadow-[#D4AF5A]/20'
                                        : 't-text-secondary hover:t-text-primary hover:bg-white/5'
                                }`}
                            >
                                <Package className="w-4 h-4" />
                                <span>Order History &amp; Tracking</span>
                                {orders.length > 0 && (
                                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                                        activeTab === 'orders' ? 't-bg-canvas t-text-gold-label' : 't-bg-subtle text-white'
                                    }`}>
                                        {orders.length}
                                    </span>
                                )}
                            </button>
                        </div>
                    </div>
                </div>

                {/* ── TAB 1: CARD STUDIO & ORDERING EXPERIENCE ───────────── */}
                {activeTab === 'studio' && (
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

                        {/* LEFT COLUMN: INTERACTIVE 3D CARD SHOWCASE (lg:col-span-5) */}
                        <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-6">
                            <div className="rounded-3xl t-bg-card border t-border p-6 shadow-2xl relative overflow-hidden">
                                <div className="flex items-center justify-between gap-4 mb-4">
                                    <div>
                                        <span className="text-[11px] font-bold text-[#D4AF5A] uppercase tracking-wider block">
                                            Interactive Hardware Preview
                                        </span>
                                        <h3 className="text-lg font-black t-text-primary">
                                            {selectedDesign?.name || 'Smart NFC Card'}
                                        </h3>
                                    </div>

                                    {selectedDesign?.back_image_path && (
                                        <button
                                            type="button"
                                            onClick={() => setIsFlipped(!isFlipped)}
                                            className="px-3 py-1.5 rounded-xl t-bg-subtle hover:t-bg-soft border t-border t-text-on-dark-soft hover:t-text-primary text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-sm"
                                        >
                                            <RotateCcw className="w-3.5 h-3.5 text-[#D4AF5A]" />
                                            <span>{isFlipped ? 'Show Front' : 'Flip to Back'}</span>
                                        </button>
                                    )}
                                </div>

                                {/* 3D CARD PERSPECTIVE CONTAINER */}
                                <div className="w-full max-w-[380px] mx-auto py-3 [perspective:1200px]">
                                    <motion.div
                                        animate={{ rotateY: isFlipped ? 180 : 0 }}
                                        transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
                                        className="relative w-full aspect-[1.586/1] rounded-2xl shadow-2xl [transform-style:preserve-3d] cursor-pointer"
                                        onClick={() => selectedDesign?.back_image_path && setIsFlipped(!isFlipped)}
                                    >
                                        {/* FRONT FACE */}
                                        <div className="absolute inset-0 w-full h-full rounded-2xl overflow-hidden border t-border-subtle shadow-2xl [backface-visibility:hidden] t-bg-surface flex flex-col justify-between p-5 select-none">
                                            {selectedDesign?.image_path ? (
                                                <img 
                                                    src={selectedDesign.image_path} 
                                                    alt={selectedDesign.name} 
                                                    className="absolute inset-0 w-full h-full object-cover pointer-events-none"
                                                />
                                            ) : (
                                                <div className="absolute inset-0 bg-gradient-to-br from-[#1B1B1F] to-[#0D0D0F]" />
                                            )}

                                            {/* Front Gloss Sheen Overlay */}
                                            <div className="absolute inset-0 bg-gradient-to-tr from-white/10 via-transparent to-black/30 pointer-events-none" />

                                            {/* Edition Indicator Badge (Clean mockup without overlaying customer details) */}
                                            {data.is_customized ? (
                                                <div className="relative z-10 self-end mt-auto pointer-events-none">
                                                    <div className="text-[9px] font-mono font-bold px-2.5 py-1 rounded-full bg-black/60 border border-[#D4AF5A]/35 text-[#F4D58D] uppercase tracking-widest backdrop-blur-xs shadow-md">
                                                        ✨ Custom Engraved
                                                    </div>
                                                </div>
                                            ) : (
                                                <div className="relative z-10 self-end mt-auto pointer-events-none">
                                                    <div className="text-[9px] font-mono font-bold px-2 py-0.5 rounded-full bg-black/50 border border-white/15 text-white/80 uppercase tracking-widest backdrop-blur-xs">
                                                        Standard Generic Card
                                                    </div>
                                                </div>
                                            )}
                                        </div>

                                        {/* BACK FACE */}
                                        <div className="absolute inset-0 w-full h-full rounded-2xl overflow-hidden border t-border-subtle shadow-2xl [transform:rotateY(180deg)] [backface-visibility:hidden] t-bg-surface flex flex-col justify-between p-5 select-none">
                                            {selectedDesign?.back_image_path ? (
                                                <img 
                                                    src={selectedDesign.back_image_path} 
                                                    alt={`${selectedDesign.name} Back`} 
                                                    className="absolute inset-0 w-full h-full object-cover pointer-events-none"
                                                />
                                            ) : (
                                                <div className="absolute inset-0 bg-gradient-to-br from-[#0D0D0F] via-[#151518] to-[#1B1B1F]" />
                                            )}

                                            {/* Magnetic Stripe simulation - only shown on default blank/single-sided cards */}
                                            {!selectedDesign?.back_image_path && (
                                                <>
                                                    <div className="absolute top-6 left-0 right-0 h-9 bg-black/90 border-y t-border-faint" />

                                                    <div className="relative z-10 mt-16 flex items-center justify-between">
                                                        <div className="p-1.5 rounded-lg bg-white/90 shadow-md">
                                                            <QrCode className="w-8 h-8 text-black" />
                                                        </div>
                                                        <div className="text-right">
                                                            <div className="text-[9px] uppercase tracking-wider t-text-on-dark-muted font-mono">Serial Protocol</div>
                                                            <div className="text-xs font-mono font-bold t-text-gold-label">NTAG216-PRO</div>
                                                        </div>
                                                    </div>

                                                    <div className="relative z-10 text-[9px] t-text-on-dark-muted tracking-wider font-mono">
                                                        ArhiLikha Contactless Ecosystem • Tap to Exchange
                                                    </div>
                                                </>
                                            )}
                                        </div>
                                    </motion.div>
                                </div>

                                <div className="mt-3 flex items-center justify-between text-xs t-text-secondary px-1">
                                    <span>
                                        {selectedDesign?.back_image_path 
                                            ? 'Click card or button to inspect reverse face' 
                                            : 'Official single-sided hardware design'}
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() => setPreviewDesignModal(selectedDesign)}
                                        className="text-[#D4AF5A] hover:t-text-gold-label font-bold flex items-center gap-1 cursor-pointer transition-colors"
                                    >
                                        <Maximize2 className="w-3.5 h-3.5" />
                                        <span>Full Screen</span>
                                    </button>
                                </div>

                                {/* Design Selector Grid */}
                                <div className="mt-6 pt-5 border-t t-border space-y-3">
                                    <div className="flex items-center justify-between">
                                        <label className="text-xs font-extrabold t-text-primary uppercase tracking-wider block">
                                            Available Card Finishes
                                        </label>
                                        <span className="text-xs font-bold text-[#D4AF5A] font-mono">
                                            {currency} {cardPrice.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                        </span>
                                    </div>

                                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                                        {designs.map((design) => {
                                            const isSelected = Number(data.nfc_design_id) === Number(design.id);
                                            return (
                                                <div
                                                    key={design.id}
                                                    onClick={() => {
                                                        setData('nfc_design_id', design.id);
                                                        setIsFlipped(false);
                                                        if (typeof window !== 'undefined' && window.innerWidth < 1024) {
                                                            setTimeout(() => {
                                                                const formEl = document.getElementById('card-customization-section');
                                                                if (formEl) {
                                                                    formEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
                                                                }
                                                            }, 80);
                                                        }
                                                    }}
                                                    className={`group relative rounded-2xl overflow-hidden border p-2 cursor-pointer transition-all ${
                                                        isSelected
                                                            ? 'border-[#D4AF5A] bg-[#D4AF5A]/10 ring-2 ring-[#D4AF5A]/40 shadow-lg shadow-[#D4AF5A]/20 scale-[1.02]'
                                                            : 't-border bg-white/[0.02] hover:border-[#D4AF5A]/30 hover:bg-white/[0.05]'
                                                    }`}
                                                >
                                                    <div className="aspect-[1.586/1] rounded-xl overflow-hidden t-bg-overlay relative">
                                                        <img 
                                                            src={design.image_path} 
                                                            alt={design.name} 
                                                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                                        />
                                                        {isSelected && (
                                                            <div className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-[#D4AF5A] text-[#0D0D0F] flex items-center justify-center shadow-md">
                                                                <Check className="w-3 h-3 stroke-[3]" />
                                                            </div>
                                                        )}
                                                    </div>
                                                    <div className="mt-2 text-center">
                                                        <div className="text-xs font-bold t-text-primary truncate">{design.name}</div>
                                                        <div className="text-[11px] font-bold text-[#D4AF5A] font-mono">
                                                            {currency} {Number(design.price).toLocaleString()}
                                                        </div>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* RIGHT COLUMN: 2-STEP ORDERING WIZARD (lg:col-span-7) */}
                        <div id="order-wizard-container" className="lg:col-span-7 space-y-6 scroll-mt-20">

                            {/* Stepper Progress Bar */}
                            <div className="p-4 rounded-2xl t-bg-card border t-border flex items-center justify-between gap-4">
                                <div className="flex items-center gap-3">
                                    <div className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold text-xs ${
                                        step === 1 ? 'bg-[#D4AF5A] text-[#0D0D0F] shadow-md shadow-[#D4AF5A]/30' : 'bg-emerald-500/20 text-emerald-400'
                                    }`}>
                                        {step > 1 ? <Check className="w-4 h-4 stroke-[3]" /> : '1'}
                                    </div>
                                    <div>
                                        <div className="text-xs font-bold t-text-primary">Customization &amp; Delivery</div>
                                        <div className="text-[11px] t-text-secondary">Personalize engraving and destination</div>
                                    </div>
                                </div>

                                <div className="hidden sm:block h-[1px] flex-1 bg-[#2A2A2F] mx-2" />

                                <div className="flex items-center gap-3">
                                    <div className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold text-xs ${
                                        step === 2 ? 'bg-[#D4AF5A] text-[#0D0D0F] shadow-md shadow-[#D4AF5A]/30' : 't-bg-soft t-text-on-dark-muted'
                                    }`}>
                                        2
                                    </div>
                                    <div>
                                        <div className={`text-xs font-bold ${step === 2 ? 'text-white' : 't-text-on-dark-muted'}`}>
                                            Payment &amp; Verification
                                        </div>
                                        <div className="text-[11px] t-text-on-dark-muted">Secure checkout and receipt</div>
                                    </div>
                                </div>
                            </div>

                            {/* ── STEP 1: CUSTOMIZATION & SHIPPING FORM ──────────────── */}
                            {step === 1 && (
                                <form id="card-customization-section" onSubmit={handleContinueToPayment} className="rounded-3xl t-bg-card border t-border p-6 sm:p-8 shadow-2xl space-y-6 scroll-mt-20">
                                    <div className="border-b t-border pb-4">
                                        <h3 className="text-lg font-extrabold t-text-primary flex items-center gap-2">
                                            <Edit3 className="w-5 h-5 text-[#D4AF5A]" />
                                            <span>Card Customization &amp; Engraving</span>
                                        </h3>
                                        <p className="text-xs t-text-secondary mt-1">
                                            Choose between a standard generic smart card or custom engraved hardware.
                                        </p>
                                    </div>

                                    {/* ── CARD EDITION SELECTOR: GENERIC VS CUSTOMIZED ── */}
                                    <div className="space-y-3">
                                        <label className="text-xs font-bold uppercase tracking-wider t-text-primary block">
                                            Card Edition Option
                                        </label>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                                            {/* Standard Generic Card */}
                                            <div
                                                onClick={() => {
                                                    setData('is_customized', false);
                                                    setData('custom_logo', null);
                                                    setOrderLogoPreview(null);
                                                }}
                                                className={`p-4 rounded-2xl border transition-all cursor-pointer relative flex flex-col justify-between ${
                                                    !data.is_customized
                                                        ? 'border-[#D4AF5A] bg-[#D4AF5A]/10 shadow-lg shadow-[#D4AF5A]/10 ring-1 ring-[#D4AF5A]'
                                                        : 'border-white/10 t-bg-surface hover:border-white/20'
                                                }`}
                                            >
                                                <div>
                                                    <div className="flex items-center justify-between mb-2">
                                                        <span className="text-xs font-black t-text-primary flex items-center gap-1.5">
                                                            <CreditCard className="w-4 h-4 text-[#D4AF5A]" />
                                                            <span>Standard Generic Card</span>
                                                        </span>
                                                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400">
                                                            Included (₱0)
                                                        </span>
                                                    </div>
                                                    <p className="text-xs t-text-secondary leading-relaxed">
                                                        Clean minimalist ArhiLikha card programmed with your unique digital profile QR code and NFC chip at the back. No custom name, logo, or contact info on the front.
                                                    </p>
                                                </div>
                                                <div className="mt-3 pt-2.5 border-t border-white/5 flex items-center gap-1.5 text-[11px] font-semibold text-[#D4AF5A]">
                                                    {!data.is_customized ? <CheckCircle2 className="w-3.5 h-3.5" /> : <div className="w-3.5 h-3.5 rounded-full border border-white/20" />}
                                                    <span>Selected Edition</span>
                                                </div>
                                            </div>

                                            {/* Custom Engraved Card */}
                                            <div
                                                onClick={() => setData('is_customized', true)}
                                                className={`p-4 rounded-2xl border transition-all cursor-pointer relative flex flex-col justify-between ${
                                                    data.is_customized
                                                        ? 'border-[#D4AF5A] bg-[#D4AF5A]/10 shadow-lg shadow-[#D4AF5A]/10 ring-1 ring-[#D4AF5A]'
                                                        : 'border-white/10 t-bg-surface hover:border-white/20'
                                                }`}
                                            >
                                                <div>
                                                    <div className="flex items-center justify-between mb-2">
                                                        <span className="text-xs font-black t-text-primary flex items-center gap-1.5">
                                                            <Sparkles className="w-4 h-4 text-[#D4AF5A]" />
                                                            <span>Custom Engraved</span>
                                                        </span>
                                                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#D4AF5A]/20 border border-[#D4AF5A]/40 text-[#D4AF5A] font-mono">
                                                            +{currency} {customizationFee.toLocaleString()}
                                                        </span>
                                                    </div>
                                                    <p className="text-xs t-text-secondary leading-relaxed">
                                                        Custom engraved with your personalized name, company, position, contact info, and logo on the card front along with the back QR code & NFC chip.
                                                    </p>
                                                </div>
                                                <div className="mt-3 pt-2.5 border-t border-white/5 flex items-center gap-1.5 text-[11px] font-semibold text-[#D4AF5A]">
                                                    {data.is_customized ? <CheckCircle2 className="w-3.5 h-3.5" /> : <div className="w-3.5 h-3.5 rounded-full border border-white/20" />}
                                                    <span>Selected Edition</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Customization Inputs (Only when Custom Engraved is chosen) */}
                                    {data.is_customized ? (
                                        <div className="space-y-5 p-5 rounded-2xl bg-white/[0.02] border t-border">
                                            <div className="text-xs font-bold uppercase tracking-wider text-[#D4AF5A] flex items-center gap-1.5 border-b border-white/10 pb-2.5">
                                                <Sparkles className="w-4 h-4" />
                                                <span>Custom Engraving Credentials</span>
                                            </div>

                                            {/* Name & Company in 2-Col */}
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                <div className="space-y-1.5">
                                                    <label className="text-xs font-semibold t-text-on-dark-soft block">
                                                        Name to Print on Card <span className="t-text-on-dark-muted font-normal">(Cardholder Name)</span>
                                                    </label>
                                                    <input
                                                        type="text"
                                                        value={data.card_name}
                                                        onChange={e => setData('card_name', e.target.value)}
                                                        placeholder={user?.name || "e.g. Juan dela Cruz"}
                                                        className="w-full t-bg-surface border t-border focus:border-[#D4AF5A] rounded-2xl px-4 py-2.5 text-sm t-text-primary focus:outline-none focus:ring-1 focus:ring-[#D4AF5A] transition-all font-medium placeholder:t-text-muted"
                                                    />
                                                    {errors.card_name && <p className="text-xs text-rose-400 mt-1">{errors.card_name}</p>}
                                                </div>

                                                <div className="space-y-1.5">
                                                    <label className="text-xs font-semibold t-text-on-dark-soft block">
                                                        Company / Organization <span className="t-text-on-dark-muted font-normal">(Optional)</span>
                                                    </label>
                                                    <input
                                                        type="text"
                                                        value={data.card_company}
                                                        onChange={e => setData('card_company', e.target.value)}
                                                        placeholder="e.g. ArhiLikha Studios / Southville"
                                                        className="w-full t-bg-surface border t-border focus:border-[#D4AF5A] rounded-2xl px-4 py-2.5 text-sm t-text-primary focus:outline-none focus:ring-1 focus:ring-[#D4AF5A] transition-all font-medium placeholder:t-text-muted"
                                                    />
                                                    {errors.card_company && <p className="text-xs text-rose-400 mt-1">{errors.card_company}</p>}
                                                </div>
                                            </div>

                                            {/* Position & Contact Number in 2-Col */}
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                <div className="space-y-1.5">
                                                    <label className="text-xs font-semibold t-text-on-dark-soft block">
                                                        Position / Job Title <span className="t-text-on-dark-muted font-normal">(Optional)</span>
                                                    </label>
                                                    <input
                                                        type="text"
                                                        value={data.card_position}
                                                        onChange={e => setData('card_position', e.target.value)}
                                                        placeholder="e.g. Lead Architect / Managing Director"
                                                        className="w-full t-bg-surface border t-border focus:border-[#D4AF5A] rounded-2xl px-4 py-2.5 text-sm t-text-primary focus:outline-none focus:ring-1 focus:ring-[#D4AF5A] transition-all font-medium placeholder:t-text-muted"
                                                    />
                                                    {errors.card_position && <p className="text-xs text-rose-400 mt-1">{errors.card_position}</p>}
                                                </div>

                                                <div className="space-y-1.5">
                                                    <label className="text-xs font-semibold t-text-on-dark-soft block">
                                                        Contact Phone Number <span className="t-text-on-dark-muted font-normal">(To print on card)</span>
                                                    </label>
                                                    <input
                                                        type="text"
                                                        value={data.card_contact_number}
                                                        onChange={e => setData('card_contact_number', e.target.value)}
                                                        placeholder="e.g. +63 912 345 6789"
                                                        className="w-full t-bg-surface border t-border focus:border-[#D4AF5A] rounded-2xl px-4 py-2.5 text-sm t-text-primary focus:outline-none focus:ring-1 focus:ring-[#D4AF5A] transition-all font-medium placeholder:t-text-muted"
                                                    />
                                                    {errors.card_contact_number && <p className="text-xs text-rose-400 mt-1">{errors.card_contact_number}</p>}
                                                </div>
                                            </div>

                                            {/* Contact Email to Engrave */}
                                            <div className="space-y-1.5">
                                                <label className="text-xs font-semibold t-text-on-dark-soft block">
                                                    Contact Email Address <span className="t-text-on-dark-muted font-normal">(To print on card)</span>
                                                </label>
                                                <input
                                                    type="email"
                                                    value={data.card_email}
                                                    onChange={e => setData('card_email', e.target.value)}
                                                    placeholder={user?.email || "e.g. contact@domain.com"}
                                                    className="w-full t-bg-surface border t-border focus:border-[#D4AF5A] rounded-2xl px-4 py-2.5 text-sm t-text-primary focus:outline-none focus:ring-1 focus:ring-[#D4AF5A] transition-all font-medium placeholder:t-text-muted"
                                                />
                                                {errors.card_email && <p className="text-xs text-rose-400 mt-1">{errors.card_email}</p>}
                                            </div>

                                            {/* Custom Logo Upload */}
                                            <div className="space-y-2 pt-1 border-t border-white/5">
                                                <label className="text-xs font-semibold t-text-on-dark-soft block">
                                                    Custom Brand Logo or Portrait <span className="t-text-on-dark-muted font-normal">(Optional)</span>
                                                </label>

                                                {!orderLogoPreview ? (
                                                    <label className="flex flex-col items-center justify-center gap-2 p-6 rounded-2xl border-2 border-dashed t-border hover:border-[#D4AF5A]/50 bg-white/[0.02] hover:bg-[#D4AF5A]/5 transition-all cursor-pointer group">
                                                        <div className="w-10 h-10 rounded-xl bg-[#D4AF5A]/10 border border-[#D4AF5A]/20 text-[#D4AF5A] flex items-center justify-center group-hover:scale-110 transition-transform">
                                                            <Upload className="w-5 h-5" />
                                                        </div>
                                                        <div className="text-xs font-semibold t-text-on-dark-soft text-center">
                                                            Click to upload custom logo file
                                                        </div>
                                                        <div className="text-[11px] t-text-secondary text-center">
                                                            PNG, JPG or SVG up to 5MB (High-res transparent PNG recommended)
                                                        </div>
                                                        <input
                                                            type="file"
                                                            accept="image/*"
                                                            className="hidden"
                                                            onChange={e => {
                                                                const file = e.target.files?.[0] || null;
                                                                setData('custom_logo', file);
                                                                setOrderLogoPreview(file ? URL.createObjectURL(file) : null);
                                                            }}
                                                        />
                                                    </label>
                                                ) : (
                                                    <div className="flex items-center gap-4 p-4 rounded-2xl t-bg-surface border t-border">
                                                        <div className="w-14 h-14 rounded-xl overflow-hidden bg-black/60 border t-border p-1 shrink-0 flex items-center justify-center">
                                                            <img src={orderLogoPreview} alt="Selected Logo" className="w-full h-full object-contain" />
                                                        </div>
                                                        <div className="flex-1 min-w-0">
                                                            <div className="text-xs font-bold t-text-primary truncate">Logo attached for production</div>
                                                            <div className="text-[11px] text-emerald-400 flex items-center gap-1 font-semibold mt-0.5">
                                                                <CheckCircle2 className="w-3.5 h-3.5" /> Ready for hardware placement
                                                            </div>
                                                        </div>
                                                        <button
                                                            type="button"
                                                            onClick={() => {
                                                                setData('custom_logo', null);
                                                                setOrderLogoPreview(null);
                                                            }}
                                                            className="px-3 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-300 text-xs font-bold transition-all cursor-pointer"
                                                        >
                                                            Remove
                                                        </button>
                                                    </div>
                                                )}
                                                {errors.custom_logo && <p className="text-xs text-rose-400 mt-1">{errors.custom_logo}</p>}
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 flex items-center gap-3">
                                            <div className="w-9 h-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-[#D4AF5A] shrink-0">
                                                <CreditCard className="w-5 h-5" />
                                            </div>
                                            <div className="text-xs t-text-secondary leading-relaxed">
                                                <strong className="t-text-primary">Standard Generic Card selected:</strong> We will produce a pristine ArhiLikha branded card with your personalized QR code and NFC tag programmed on the back. To add your custom name, company, position, contact info, or logo on the front, select <button type="button" onClick={() => setData('is_customized', true)} className="text-[#D4AF5A] underline font-bold cursor-pointer">Custom Engraved</button> above.
                                            </div>
                                        </div>
                                    )}

                                    {/* Shipping Recipient Details */}
                                    <div className="border-t t-border pt-6 space-y-4">
                                        <h3 className="text-lg font-extrabold t-text-primary flex items-center gap-2">
                                            <Truck className="w-5 h-5 text-[#D4AF5A]" />
                                            <span>Delivery &amp; Recipient Details</span>
                                        </h3>

                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                            <div className="space-y-1.5">
                                                <label className="text-xs font-semibold t-text-on-dark-soft block">
                                                    Recipient Full Name *
                                                </label>
                                                <input
                                                    type="text"
                                                    value={data.shipping_name}
                                                    onChange={e => setData('shipping_name', e.target.value)}
                                                    required
                                                    placeholder="Full legal recipient name"
                                                    className="w-full t-bg-surface border t-border focus:border-[#D4AF5A] rounded-2xl px-4 py-2.5 text-sm t-text-primary focus:outline-none focus:ring-1 focus:ring-[#D4AF5A] transition-all font-medium placeholder:t-text-muted"
                                                />
                                                {errors.shipping_name && <p className="text-xs text-rose-400 mt-1">{errors.shipping_name}</p>}
                                            </div>

                                            <div className="space-y-1.5">
                                                <label className="text-xs font-semibold t-text-on-dark-soft block">
                                                    Contact Phone Number *
                                                </label>
                                                <input
                                                    type="text"
                                                    value={data.contact_number}
                                                    onChange={e => setData('contact_number', e.target.value)}
                                                    required
                                                    placeholder="+63 912 345 6789"
                                                    className="w-full t-bg-surface border t-border focus:border-[#D4AF5A] rounded-2xl px-4 py-2.5 text-sm t-text-primary focus:outline-none focus:ring-1 focus:ring-[#D4AF5A] transition-all font-medium placeholder:t-text-muted"
                                                />
                                                {errors.contact_number && <p className="text-xs text-rose-400 mt-1">{errors.contact_number}</p>}
                                            </div>
                                        </div>

                                        {/* Delivery Address with Intelligent Auto-Detection */}
                                        <div className="space-y-2">
                                            <div className="flex items-center justify-between">
                                                <label className="text-xs font-semibold t-text-on-dark-soft block">
                                                    Delivery Address *
                                                </label>
                                                <span className="text-[11px] t-text-gold-label font-semibold">
                                                    ⚡ Region Auto-Detected
                                                </span>
                                            </div>

                                            <textarea
                                                rows={3}
                                                value={data.shipping_address}
                                                onChange={e => {
                                                    const addr = e.target.value;
                                                    const detected = detectShippingRegion(addr);
                                                    setData(prev => ({
                                                        ...prev,
                                                        shipping_address: addr,
                                                        shipping_region: detected
                                                    }));
                                                }}
                                                required
                                                placeholder="Unit/House No., Street, Barangay, City/Municipality, Province, Postal Code..."
                                                className="w-full t-bg-surface border t-border focus:border-[#D4AF5A] rounded-2xl px-4 py-3 text-sm t-text-primary focus:outline-none focus:ring-1 focus:ring-[#D4AF5A] transition-all resize-none font-medium placeholder:t-text-muted"
                                            />
                                            {errors.shipping_address && <p className="text-xs text-rose-400 mt-1">{errors.shipping_address}</p>}

                                            {/* Live Detected Region Status Card */}
                                            {data.shipping_address.trim().length > 3 ? (
                                                <div className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 ${
                                                    data.shipping_region === 'metro_manila'
                                                        ? 'bg-[#D4AF5A]/10 border-[#D4AF5A]/30 t-text-gold-label'
                                                        : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                                                }`}>
                                                    <div className="flex items-center gap-2.5">
                                                        {data.shipping_region === 'metro_manila' ? (
                                                            <Building2 className="w-4 h-4 shrink-0 text-[#D4AF5A]" />
                                                        ) : (
                                                            <Truck className="w-4 h-4 shrink-0 text-emerald-400" />
                                                        )}
                                                        <div className="text-xs">
                                                            <span>Auto-detected: </span>
                                                            <strong className="t-text-primary">
                                                                {data.shipping_region === 'metro_manila' ? 'Metro Manila Delivery' : 'Outside Metro Manila (Provincial)'}
                                                            </strong>
                                                        </div>
                                                    </div>

                                                    <div className="text-xs font-bold font-mono">
                                                        {isFreeShipping ? (
                                                            <span className="text-emerald-400 bg-emerald-500/20 px-2 py-0.5 rounded-md">FREE</span>
                                                        ) : (
                                                            <span>{currency} {shippingFee.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                                                        )}
                                                    </div>
                                                </div>
                                            ) : (
                                                <div className="text-[11px] t-text-secondary flex items-center gap-1.5">
                                                    <span>💡 Enter your city/province to compute official courier shipping rate.</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Submit Step 1 */}
                                    <div className="pt-4 border-t t-border flex items-center justify-end">
                                        <button
                                            type="submit"
                                            disabled={!data.nfc_design_id || !data.shipping_name.trim() || !data.contact_number.trim() || !data.shipping_address.trim()}
                                            className="px-6 py-3 rounded-2xl bg-[#D4AF5A] hover:bg-[#F4D58D] disabled:opacity-50 text-[#0D0D0F] font-bold text-sm shadow-xl shadow-[#D4AF5A]/20 transition-all flex items-center gap-2 cursor-pointer"
                                        >
                                            <span>Continue to Payment &amp; Summary</span>
                                            <ArrowRight className="w-4 h-4" />
                                        </button>
                                    </div>
                                </form>
                            )}

                            {/* ── STEP 2: PAYMENT & VERIFICATION FORM ────────────────── */}
                            {step === 2 && (
                                <form onSubmit={handleSubmitOrder} className="rounded-3xl t-bg-card border t-border p-6 sm:p-8 shadow-2xl space-y-6">
                                    <div className="border-b t-border pb-4 flex items-center justify-between">
                                        <div>
                                            <h3 className="text-lg font-extrabold t-text-primary flex items-center gap-2">
                                                <ShieldCheck className="w-5 h-5 text-emerald-400" />
                                                <span>Order Summary &amp; Payment</span>
                                            </h3>
                                            <p className="text-xs t-text-secondary mt-1">
                                                Review your itemized invoice, transfer payment, and attach receipt.
                                            </p>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => setStep(1)}
                                            className="text-xs font-bold t-text-secondary hover:t-text-primary flex items-center gap-1 cursor-pointer transition-colors"
                                        >
                                            <ArrowLeft className="w-3.5 h-3.5" />
                                            <span>Edit Shipping</span>
                                        </button>
                                    </div>

                                    {/* Financial Breakdown Bento */}
                                    <div className="p-5 rounded-2xl t-bg-surface border t-border space-y-3">
                                        <div className="flex items-center justify-between text-xs t-text-on-dark-soft">
                                            <span>NFC Smart Card ({selectedDesign?.name})</span>
                                            <span className="font-mono t-text-primary font-semibold">
                                                {currency} {cardPrice.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                            </span>
                                        </div>

                                        <div className="flex items-center justify-between text-xs t-text-on-dark-soft">
                                            <span>Card Edition</span>
                                            <span className="font-mono font-semibold">
                                                {data.is_customized ? (
                                                    <span className="text-[#D4AF5A]">Custom Engraved (+{currency} {customizationFee.toLocaleString(undefined, { minimumFractionDigits: 2 })})</span>
                                                ) : (
                                                    <span className="text-emerald-400">Standard Generic (₱0)</span>
                                                )}
                                            </span>
                                        </div>

                                        <div className="flex items-center justify-between text-xs t-text-on-dark-soft">
                                            <span>
                                                Courier Delivery ({data.shipping_region === 'metro_manila' ? 'Metro Manila' : 'Provincial'})
                                            </span>
                                            <span className="font-mono font-semibold">
                                                {isFreeShipping ? (
                                                    <span className="text-emerald-400">FREE</span>
                                                ) : (
                                                    <span className="t-text-primary">{currency} {shippingFee.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                                                )}
                                            </span>
                                        </div>

                                        <div className="flex items-center justify-between text-xs t-text-on-dark-soft">
                                            <span>Cloud Synchronization &amp; Digital Card Vault</span>
                                            <span className="text-emerald-400 font-semibold">INCLUDED</span>
                                        </div>

                                        <div className="pt-3 border-t t-border flex items-center justify-between text-base font-extrabold t-text-primary">
                                            <span>Total Amount Due</span>
                                            <span className="t-text-gold-label text-lg font-mono">
                                                {currency} {totalAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Payment Account Selection */}
                                    <div className="space-y-3">
                                        <label className="text-xs font-extrabold t-text-primary uppercase tracking-wider block">
                                            Select Destination Payment Account
                                        </label>

                                        {payment_accounts.length === 0 ? (
                                            <div className="p-4 rounded-2xl border border-dashed border-amber-500/30 bg-amber-500/10 text-amber-300 text-xs">
                                                No payment accounts currently configured. Please contact the administrator.
                                            </div>
                                        ) : (
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                                {payment_accounts.map(acc => {
                                                    const isAccSelected = data.payment_account_id === acc.id;
                                                    return (
                                                        <div
                                                            key={acc.id}
                                                            onClick={() => {
                                                                setData('payment_account_id', acc.id);
                                                                setData('payment_method', acc.label);
                                                            }}
                                                            className={`p-4 rounded-2xl border cursor-pointer transition-all flex items-start gap-3.5 ${
                                                                isAccSelected
                                                                    ? 'bg-[#D4AF5A]/15 border-[#D4AF5A] ring-1 ring-[#D4AF5A] shadow-md shadow-[#D4AF5A]/20'
                                                                    : 't-bg-surface t-border hover:border-[#D4AF5A]/30 hover:bg-white/[0.04]'
                                                            }`}
                                                        >
                                                            <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-xs shrink-0 ${
                                                                isAccSelected ? 'bg-[#D4AF5A] text-[#0D0D0F]' : 't-bg-soft t-text-on-dark-soft'
                                                            }`}>
                                                                <CreditCard className="w-4 h-4" />
                                                            </div>
                                                            <div className="flex-1 min-w-0">
                                                                <div className="text-xs font-extrabold t-text-primary truncate">{acc.label}</div>
                                                                <div className="text-[11px] t-text-on-dark-muted truncate mt-0.5">{acc.account_name}</div>
                                                                <div className="text-xs font-mono font-bold text-[#D4AF5A] mt-1">{acc.account_number}</div>
                                                            </div>
                                                            {isAccSelected && (
                                                                <div className="w-4 h-4 rounded-full bg-[#D4AF5A] text-[#0D0D0F] flex items-center justify-center shrink-0">
                                                                    <Check className="w-2.5 h-2.5 stroke-[3]" />
                                                                </div>
                                                            )}
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        )}
                                    </div>

                                    {/* Active Account Details Strip */}
                                    {selectedAccount && (
                                        <div className="p-5 rounded-2xl t-bg-surface border border-[#D4AF5A]/30 space-y-4">
                                            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5">
                                                {/* QR Code Container */}
                                                {selectedAccount.qr_image_url && (
                                                    <div className="shrink-0 text-center">
                                                        <div 
                                                            onClick={() => setExpandedQr({
                                                                url: selectedAccount.qr_image_url!,
                                                                label: selectedAccount.label,
                                                                name: selectedAccount.account_name,
                                                                number: selectedAccount.account_number
                                                            })}
                                                            className="relative group cursor-pointer rounded-2xl overflow-hidden bg-white p-2 shadow-lg inline-block hover:scale-105 transition-transform"
                                                        >
                                                            <img 
                                                                src={selectedAccount.qr_image_url} 
                                                                alt={`${selectedAccount.label} QR`}
                                                                className="w-28 h-28 object-contain"
                                                            />
                                                            <div className="absolute inset-0 t-bg-overlay opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-2xl">
                                                                <Maximize2 className="w-5 h-5 t-text-primary" />
                                                            </div>
                                                        </div>
                                                        <div className="text-[10px] t-text-gold-label font-semibold mt-1">
                                                            Click to enlarge QR
                                                        </div>
                                                    </div>
                                                )}

                                                {/* Bank / Wallet Instructions */}
                                                <div className="flex-1 space-y-2 text-center sm:text-left">
                                                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#D4AF5A]">
                                                        Official Receiving Account
                                                    </div>
                                                    <div className="text-base font-black t-text-primary">
                                                        {selectedAccount.label}
                                                    </div>
                                                    <div className="text-xs t-text-on-dark-soft">
                                                        Account Name: <strong className="t-text-primary">{selectedAccount.account_name}</strong>
                                                    </div>

                                                    <div className="flex flex-wrap items-center gap-2 pt-1 justify-center sm:justify-start">
                                                        <span className="font-mono text-[#D4AF5A] font-bold px-3 py-1.5 rounded-xl t-bg-overlay border t-border text-sm">
                                                            {selectedAccount.account_number}
                                                        </span>
                                                        <button
                                                            type="button"
                                                            onClick={() => copyToClipboard(selectedAccount.account_number)}
                                                            className="px-3 py-1.5 rounded-xl t-bg-soft hover:t-bg-soft t-text-primary text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                                                        >
                                                            {copiedAccount ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                                                            <span>{copiedAccount ? 'Copied!' : 'Copy'}</span>
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-300 flex items-start gap-2">
                                                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                                                <span>
                                                    Please send exactly <strong className="t-text-primary font-mono">{currency} {totalAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</strong> to ensure instant automated verification.
                                                </span>
                                            </div>
                                        </div>
                                    )}

                                    {/* Payment Receipt Upload Dropzone */}
                                    <div className="space-y-2">
                                        <label className="text-xs font-semibold t-text-on-dark-soft block">
                                            Upload Transfer Receipt / Proof of Payment *
                                        </label>

                                        {!paymentReceiptPreview ? (
                                            <label className="flex flex-col items-center justify-center gap-2 p-6 rounded-2xl border-2 border-dashed t-border hover:border-[#D4AF5A]/50 bg-white/[0.02] hover:bg-[#D4AF5A]/5 transition-all cursor-pointer group">
                                                <div className="w-10 h-10 rounded-xl bg-[#D4AF5A]/10 border border-[#D4AF5A]/20 text-[#D4AF5A] flex items-center justify-center group-hover:scale-110 transition-transform">
                                                    <Upload className="w-5 h-5" />
                                                </div>
                                                <div className="text-xs font-semibold t-text-on-dark-soft text-center">
                                                    Click to upload transfer screenshot or receipt
                                                </div>
                                                <div className="text-[11px] t-text-secondary text-center">
                                                    PNG, JPG, or WEBP up to 5MB
                                                </div>
                                                <input
                                                    type="file"
                                                    accept="image/*"
                                                    required
                                                    className="hidden"
                                                    onChange={e => {
                                                        const file = e.target.files?.[0] || null;
                                                        setData('payment_proof', file);
                                                        setPaymentReceiptPreview(file ? URL.createObjectURL(file) : null);
                                                    }}
                                                />
                                            </label>
                                        ) : (
                                            <div className="flex items-center gap-4 p-4 rounded-2xl t-bg-surface border t-border">
                                                <div className="w-14 h-14 rounded-xl overflow-hidden bg-black/60 border t-border p-1 shrink-0 flex items-center justify-center">
                                                    <img src={paymentReceiptPreview} alt="Receipt Preview" className="w-full h-full object-cover" />
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <div className="text-xs font-bold t-text-primary truncate">Payment proof attached</div>
                                                    <div className="text-[11px] text-emerald-400 flex items-center gap-1 font-semibold mt-0.5">
                                                        <CheckCircle2 className="w-3.5 h-3.5" /> Screenshot ready for verification
                                                    </div>
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setData('payment_proof', null);
                                                        setPaymentReceiptPreview(null);
                                                    }}
                                                    className="px-3 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-300 text-xs font-bold transition-all cursor-pointer"
                                                >
                                                    Replace
                                                </button>
                                            </div>
                                        )}
                                        {errors.payment_proof && <p className="text-xs text-rose-400 mt-1">{errors.payment_proof}</p>}
                                    </div>

                                    {/* Action Buttons */}
                                    <div className="pt-4 border-t t-border flex items-center justify-between gap-4">
                                        <button
                                            type="button"
                                            onClick={() => setStep(1)}
                                            className="px-5 py-2.5 rounded-xl border t-border t-text-secondary hover:t-text-primary hover:t-bg-subtle text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                                        >
                                            <ArrowLeft className="w-3.5 h-3.5" />
                                            <span>Back to Details</span>
                                        </button>

                                        <button
                                            type="submit"
                                            disabled={processing || payment_accounts.length === 0 || !data.payment_proof}
                                            className="px-6 py-3 rounded-2xl bg-[#D4AF5A] hover:bg-[#F4D58D] disabled:opacity-50 text-[#0D0D0F] font-bold text-sm shadow-xl shadow-[#D4AF5A]/20 transition-all flex items-center gap-2 cursor-pointer"
                                        >
                                            <Package className="w-4 h-4" />
                                            <span>{processing ? 'Submitting Order...' : 'Confirm & Place Card Order'}</span>
                                        </button>
                                    </div>
                                </form>
                            )}

                        </div>
                    </div>
                )}

                {/* ── TAB 2: ORDER HISTORY & TRACKING HUB ────────────────── */}
                {activeTab === 'orders' && (
                    <div className="space-y-6">
                        {orders && orders.length > 0 ? (
                            <div className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <h3 className="text-lg font-black t-text-primary">Your Card Order Ledger</h3>
                                        <p className="text-xs t-text-secondary mt-0.5">
                                            Track fulfillment milestones, physical production photos, and shipping telemetry.
                                        </p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setActiveTab('studio');
                                            setStep(1);
                                        }}
                                        className="px-4 py-2 rounded-xl bg-[#D4AF5A] hover:bg-[#F4D58D] text-[#0D0D0F] text-xs font-bold transition-all flex items-center gap-1.5 shadow-md shadow-[#D4AF5A]/20 cursor-pointer"
                                    >
                                        <Plus className="w-4 h-4" />
                                        <span>Order Another NFC Card</span>
                                    </button>
                                </div>

                                <div className="grid grid-cols-1 gap-4">
                                    {orders.map(order => {
                                        const isPending = order.status === 'pending';
                                        const isShipped = order.status === 'shipped';
                                        const isDelivered = order.status === 'completed' || order.status === 'delivered';

                                        return (
                                            <div
                                                key={order.id}
                                                onClick={() => openOrderModal(order)}
                                                className="group rounded-3xl t-bg-card border t-border hover:border-[#D4AF5A]/40 p-5 sm:p-6 shadow-xl hover:shadow-2xl hover:shadow-[#D4AF5A]/10 transition-all cursor-pointer flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5"
                                            >
                                                <div className="flex items-center gap-4 min-w-0">
                                                    {/* Card Hardware Thumbnail */}
                                                    <div className="w-20 h-13 rounded-xl overflow-hidden bg-black/60 border t-border shrink-0 relative shadow-md">
                                                        <img
                                                            src={order.physical_card_photo_path ? (order.physical_card_photo_path.startsWith('/') || order.physical_card_photo_path.startsWith('http') ? order.physical_card_photo_path : `/storage/${order.physical_card_photo_path}`) : order.nfc_design?.image_path}
                                                            alt={order.nfc_design?.name || 'NFC Card'}
                                                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                                        />
                                                    </div>

                                                    <div className="min-w-0">
                                                        <div className="flex flex-wrap items-center gap-2">
                                                            <span className="text-sm font-extrabold t-text-primary truncate">
                                                                Order #{order.id.toString().padStart(4, '0')} — {order.nfc_design?.name || 'NFC Smart Card'}
                                                            </span>
                                                            {order.is_customized ? (
                                                                <span className="px-2 py-0.5 rounded-md bg-[#D4AF5A]/15 border border-[#D4AF5A]/30 t-text-gold-label text-[10px] font-mono font-bold">
                                                                    Custom: {order.card_name || 'Personalized'}
                                                                </span>
                                                            ) : (
                                                                <span className="px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-[10px] font-mono t-text-secondary">
                                                                    Generic Card
                                                                </span>
                                                            )}
                                                        </div>

                                                        <div className="flex flex-wrap items-center gap-3 text-xs t-text-secondary mt-1.5">
                                                            <span>Placed on {new Date(order.created_at).toLocaleDateString()}</span>
                                                            <span>•</span>
                                                            <span>{order.shipping_name}</span>
                                                            <span>•</span>
                                                            <span className="capitalize">{order.shipping_region === 'metro_manila' ? 'Metro Manila' : 'Provincial'}</span>
                                                        </div>

                                                        {order.custom_logo_path && (
                                                            <div className="mt-1 text-[11px] text-[#D4AF5A] font-semibold flex items-center gap-1">
                                                                <ImageIcon className="w-3 h-3" /> Custom Brand Logo Attached
                                                            </div>
                                                        )}

                                                        {order.tracking_number && (
                                                            <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs">
                                                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#D4AF5A]/15 border border-[#D4AF5A]/30 text-[#D4AF5A] text-[10px] font-bold">
                                                                    <Truck className="w-3 h-3" />
                                                                    {order.courier_name || 'Courier'}
                                                                </span>
                                                                <span className="font-mono text-[11px] t-text-secondary">
                                                                    Waybill: <strong className="text-white">{order.tracking_number}</strong>
                                                                </span>
                                                                {order.acknowledged_at ? (
                                                                    <span className="inline-flex items-center gap-1 text-[10px] text-emerald-400 font-semibold">
                                                                        <CheckCircle2 className="w-3 h-3" /> Confirmed Received
                                                                    </span>
                                                                ) : order.status === 'shipped' ? (
                                                                    <span className="inline-flex items-center gap-1 text-[10px] text-blue-400 font-semibold">
                                                                        <Clock className="w-3 h-3" /> In Transit
                                                                    </span>
                                                                ) : null}
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>

                                                <div className="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto gap-3 shrink-0 pt-3 sm:pt-0 border-t sm:border-0 t-border-faint">
                                                    <span className={`px-3 py-1 rounded-xl text-[11px] font-extrabold uppercase tracking-wider border ${
                                                        isPending 
                                                            ? 'bg-amber-500/15 border-amber-500/30 text-amber-300' 
                                                            : isShipped 
                                                            ? 'bg-[#7C3AED]/15 border-[#7C3AED]/30 text-[#C4B5FD]'
                                                            : isDelivered 
                                                            ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                                                            : 'bg-blue-500/15 border-blue-500/30 text-blue-300'
                                                    }`}>
                                                        {order.status || 'Pending'}
                                                    </span>

                                                    <div className="text-right">
                                                        <div className="text-xs font-bold t-text-primary font-mono">
                                                            {currency} {Number(order.amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                                        </div>
                                                        <div className="text-[11px] text-[#D4AF5A] font-bold group-hover:t-text-gold-label transition-colors flex items-center gap-1 justify-end mt-0.5">
                                                            <Eye className="w-3.5 h-3.5" /> View Details →
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        ) : (
                            <div className="rounded-3xl t-bg-card border border-dashed t-border p-12 text-center space-y-4 shadow-xl">
                                <div className="w-14 h-14 rounded-2xl bg-[#D4AF5A]/10 border border-[#D4AF5A]/20 text-[#D4AF5A] flex items-center justify-center mx-auto">
                                    <Package className="w-7 h-7" />
                                </div>
                                <div className="max-w-md mx-auto">
                                    <h3 className="text-lg font-black t-text-primary">No Physical Card Orders Yet</h3>
                                    <p className="text-xs t-text-secondary mt-1 leading-relaxed">
                                        Acquire your physical contactless smart card ID. Once ordered, tracking telemetry and production status will appear here in real time.
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setActiveTab('studio');
                                        setStep(1);
                                    }}
                                    className="px-6 py-2.5 rounded-xl bg-[#D4AF5A] hover:bg-[#F4D58D] text-[#0D0D0F] text-xs font-bold shadow-lg shadow-[#D4AF5A]/20 transition-all inline-flex items-center gap-2 cursor-pointer"
                                >
                                    <Sparkles className="w-4 h-4" />
                                    <span>Enter Card Studio</span>
                                </button>
                            </div>
                        )}
                    </div>
                )}

            </div>

            {/* ── FULL SCREEN DESIGN INSPECTION MODAL ────────────────────── */}
            <AnimatePresence>
                {previewDesignModal && (
                    <div 
                        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-xl"
                        onClick={() => setPreviewDesignModal(null)}
                    >
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            onClick={e => e.stopPropagation()}
                            className="relative w-full max-w-lg overflow-hidden rounded-3xl t-bg-card border t-border p-6 sm:p-8 shadow-2xl text-center"
                        >
                            <button
                                type="button"
                                onClick={() => setPreviewDesignModal(null)}
                                className="absolute top-4 right-4 w-8 h-8 rounded-xl t-bg-subtle hover:t-bg-soft t-text-on-dark-soft hover:t-text-primary flex items-center justify-center transition-colors cursor-pointer"
                            >
                                <X className="w-4 h-4" />
                            </button>

                            <h3 className="text-xl font-black t-text-primary">{previewDesignModal.name}</h3>
                            <div className="text-sm font-bold text-[#D4AF5A] font-mono mt-1">
                                {currency} {Number(previewDesignModal.price).toLocaleString()}
                            </div>

                            <div className="my-6 aspect-[1.586/1] rounded-2xl overflow-hidden shadow-2xl border t-border t-bg-overlay mx-auto max-w-[360px]">
                                <img 
                                    src={previewDesignModal.image_path} 
                                    alt={previewDesignModal.name} 
                                    className="w-full h-full object-cover"
                                />
                            </div>

                            <div className="flex items-center justify-center gap-3">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setData('nfc_design_id', previewDesignModal.id);
                                        setPreviewDesignModal(null);
                                    }}
                                    className="px-6 py-2.5 rounded-xl bg-[#D4AF5A] hover:bg-[#F4D58D] text-[#0D0D0F] text-xs font-bold shadow-lg shadow-[#D4AF5A]/20 transition-all cursor-pointer"
                                >
                                    Select this Design
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setPreviewDesignModal(null)}
                                    className="px-4 py-2.5 rounded-xl border t-border t-text-secondary hover:t-text-primary hover:t-bg-subtle text-xs font-bold transition-all cursor-pointer"
                                >
                                    Close
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* ── ORDER DETAILS & EDIT MODAL ─────────────────────────────── */}
            <AnimatePresence>
                {selectedDetailOrder && (
                    <div 
                        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto"
                        onClick={() => setSelectedDetailOrder(null)}
                    >
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 15 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 15 }}
                            transition={{ duration: 0.2 }}
                            onClick={e => e.stopPropagation()}
                            className="relative w-full max-w-xl overflow-hidden rounded-3xl t-bg-card border t-border p-6 sm:p-7 shadow-2xl my-8"
                        >
                            {/* Modal Header */}
                            <div className="flex items-start justify-between gap-4 pb-4 border-b t-border mb-6">
                                <div>
                                    <div className="flex items-center gap-3">
                                        <h3 className="text-lg font-black t-text-primary">
                                            Order #{selectedDetailOrder.id.toString().padStart(4, '0')}
                                        </h3>
                                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider border ${
                                            selectedDetailOrder.status === 'pending'
                                                ? 'bg-amber-500/15 border-amber-500/30 text-amber-300'
                                                : selectedDetailOrder.status === 'shipped'
                                                ? 'bg-[#7C3AED]/15 border-[#7C3AED]/30 text-[#C4B5FD]'
                                                : selectedDetailOrder.status === 'completed' || selectedDetailOrder.status === 'delivered'
                                                ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                                                : 'bg-blue-500/15 border-blue-500/30 text-blue-300'
                                        }`}>
                                            {selectedDetailOrder.status}
                                        </span>
                                    </div>
                                    <div className="text-xs t-text-secondary mt-1">
                                        Submitted on {new Date(selectedDetailOrder.created_at).toLocaleString()}
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => setSelectedDetailOrder(null)}
                                    className="w-8 h-8 rounded-xl t-bg-subtle hover:t-bg-soft t-text-on-dark-soft hover:t-text-primary flex items-center justify-center transition-colors cursor-pointer"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            </div>

                            {/* READ ONLY VIEW */}
                            {!isEditing ? (
                                <div className="space-y-5">
                                    {/* Pending Status Alert with Edit Button */}
                                    {selectedDetailOrder.status === 'pending' ? (
                                        <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/25 flex items-center justify-between gap-3">
                                            <div className="flex items-center gap-2.5">
                                                <Clock className="w-4 h-4 text-amber-400 shrink-0" />
                                                <span className="text-xs text-amber-300">
                                                    Order is awaiting verification. You can edit delivery details.
                                                </span>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => setIsEditing(true)}
                                                className="px-3 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 cursor-pointer"
                                            >
                                                <Edit3 className="w-3.5 h-3.5" />
                                                <span>Edit</span>
                                            </button>
                                        </div>
                                    ) : (
                                        <div className="p-3.5 rounded-2xl t-bg-subtle border t-border flex items-center gap-2.5 text-xs t-text-on-dark-soft">
                                            <Lock className="w-4 h-4 shrink-0" />
                                            <span>This order is currently in production or shipped; details are locked.</span>
                                        </div>
                                    )}

                                    {/* Admin Fulfillment Notes Callout */}
                                    {selectedDetailOrder.admin_notes && (
                                        <div className="p-3.5 rounded-2xl bg-[#D4AF5A]/10 border border-[#D4AF5A]/30 text-xs space-y-1">
                                            <div className="flex items-center gap-2 font-bold text-[#D4AF5A]">
                                                <AlertCircle className="w-4 h-4 shrink-0" />
                                                <span>Note from Fulfillment Team</span>
                                            </div>
                                            <p className="t-text-primary leading-relaxed pl-6 whitespace-pre-wrap">
                                                {selectedDetailOrder.admin_notes}
                                            </p>
                                        </div>
                                    )}

                                    {/* Physical Card / Design Preview */}
                                    <div className="p-4 rounded-2xl t-bg-surface border t-border flex items-center gap-4">
                                        <div className="w-20 h-13 rounded-xl overflow-hidden bg-black/60 border t-border shrink-0">
                                            <img
                                                src={selectedDetailOrder.physical_card_photo_path ? (selectedDetailOrder.physical_card_photo_path.startsWith('/') || selectedDetailOrder.physical_card_photo_path.startsWith('http') ? selectedDetailOrder.physical_card_photo_path : `/storage/${selectedDetailOrder.physical_card_photo_path}`) : selectedDetailOrder.nfc_design?.image_path}
                                                alt="NFC Card"
                                                className="w-full h-full object-cover"
                                            />
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <div className="text-[11px] font-bold text-[#D4AF5A] uppercase tracking-wider">Card Hardware</div>
                                            <div className="text-sm font-extrabold t-text-primary truncate">
                                                {selectedDetailOrder.nfc_design?.name || 'Smart NFC Card'}
                                            </div>
                                            {selectedDetailOrder.is_customized ? (
                                                <div className="mt-1 space-y-0.5 text-xs font-mono">
                                                    {selectedDetailOrder.card_name && (
                                                        <div className="t-text-on-dark-soft">
                                                            Name: <strong className="t-text-primary">{selectedDetailOrder.card_name}</strong>
                                                        </div>
                                                    )}
                                                    {selectedDetailOrder.card_company && (
                                                        <div className="t-text-on-dark-soft">
                                                            Company: <strong className="t-text-primary">{selectedDetailOrder.card_company}</strong>
                                                        </div>
                                                    )}
                                                    {selectedDetailOrder.card_position && (
                                                        <div className="t-text-on-dark-soft">
                                                            Position: <strong className="t-text-primary">{selectedDetailOrder.card_position}</strong>
                                                        </div>
                                                    )}
                                                    {selectedDetailOrder.card_contact_number && (
                                                        <div className="t-text-on-dark-soft">
                                                            Phone: <strong className="t-text-primary">{selectedDetailOrder.card_contact_number}</strong>
                                                        </div>
                                                    )}
                                                    {selectedDetailOrder.card_email && (
                                                        <div className="t-text-on-dark-soft">
                                                            Email: <strong className="t-text-primary">{selectedDetailOrder.card_email}</strong>
                                                        </div>
                                                    )}
                                                </div>
                                            ) : (
                                                <div className="text-[11px] t-text-muted mt-0.5">
                                                    Standard Generic Edition (No Front Engraving)
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Shipping Details */}
                                    <div className="p-4 rounded-2xl t-bg-surface border t-border space-y-2 text-xs">
                                        <div className="text-[11px] font-bold t-text-on-dark-muted uppercase tracking-wider">
                                            Delivery Recipient &amp; Address
                                        </div>
                                        <div className="grid grid-cols-2 gap-2 t-text-primary">
                                            <div>
                                                <span className="t-text-on-dark-muted block text-[11px]">Recipient</span>
                                                <span className="font-semibold">{selectedDetailOrder.shipping_name}</span>
                                            </div>
                                            <div>
                                                <span className="t-text-on-dark-muted block text-[11px]">Contact Phone</span>
                                                <span className="font-semibold">{selectedDetailOrder.contact_number}</span>
                                            </div>
                                        </div>
                                        <div className="pt-2 t-text-on-dark-soft">
                                            <span className="t-text-on-dark-muted block text-[11px]">Destination</span>
                                            <div className="mt-0.5 leading-relaxed">{selectedDetailOrder.shipping_address}</div>
                                        </div>
                                    </div>

                                    {/* Cost & Verification Attachments */}
                                    <div className="p-4 rounded-2xl t-bg-surface border t-border space-y-2 text-xs">
                                        <div className="text-[11px] font-bold t-text-on-dark-muted uppercase tracking-wider">
                                            Payment &amp; Billing
                                        </div>
                                        <div className="flex items-center justify-between t-text-on-dark-soft">
                                            <span>Payment Method</span>
                                            <span className="t-text-primary font-semibold">{selectedDetailOrder.payment_method}</span>
                                        </div>
                                        <div className="flex items-center justify-between t-text-on-dark-soft">
                                            <span>Card Edition</span>
                                            <span className="font-semibold">
                                                {selectedDetailOrder.is_customized ? (
                                                    <span className="text-[#D4AF5A]">Custom Engraved (+{currency} {Number(selectedDetailOrder.customization_fee || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })})</span>
                                                ) : (
                                                    <span className="text-emerald-400">Standard Generic (₱0)</span>
                                                )}
                                            </span>
                                        </div>
                                        <div className="flex items-center justify-between t-text-on-dark-soft">
                                            <span>Shipping Fee</span>
                                            <span className="font-mono t-text-primary">
                                                {currency} {Number(selectedDetailOrder.shipping_fee || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                            </span>
                                        </div>
                                        <div className="pt-2 border-t t-border flex items-center justify-between font-bold t-text-primary text-sm">
                                            <span>Total Paid</span>
                                            <span className="t-text-gold-label font-mono">
                                                {currency} {Number(selectedDetailOrder.amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                            </span>
                                        </div>

                                        {selectedDetailOrder.payment_proof_path && (
                                            <div className="pt-2">
                                                <a
                                                    href={selectedDetailOrder.payment_proof_path.startsWith('/') || selectedDetailOrder.payment_proof_path.startsWith('http') ? selectedDetailOrder.payment_proof_path : `/storage/${selectedDetailOrder.payment_proof_path}`}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#D4AF5A] hover:t-text-gold-label transition-colors"
                                                >
                                                    <ExternalLink className="w-3.5 h-3.5" />
                                                    <span>View Uploaded Payment Receipt ↗</span>
                                                </a>
                                            </div>
                                        )}
                                    </div>

                                    {/* Courier Shipment Tracking & Delivery Acknowledgment */}
                                    {selectedDetailOrder.tracking_number && (
                                        <div className="p-4 rounded-2xl bg-[#0D0D15] border border-[#D4AF5A]/30 space-y-3">
                                            <div className="flex items-center justify-between">
                                                <span className="text-[11px] font-bold text-[#D4AF5A] uppercase tracking-wider flex items-center gap-1.5">
                                                    <Truck className="w-3.5 h-3.5 text-[#D4AF5A]" />
                                                    <span>Courier Shipment Tracking</span>
                                                </span>
                                                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#D4AF5A]/15 border border-[#D4AF5A]/30 text-[#D4AF5A]">
                                                    {selectedDetailOrder.courier_name || 'Courier'}
                                                </span>
                                            </div>

                                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-xl bg-white/[0.03] border t-border">
                                                <div>
                                                    <span className="text-[10px] t-text-muted block font-semibold uppercase tracking-wider">
                                                        Waybill / Tracking Number
                                                    </span>
                                                    <span className="font-mono text-sm font-bold text-white tracking-wide">
                                                        {selectedDetailOrder.tracking_number}
                                                    </span>
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        navigator.clipboard.writeText(selectedDetailOrder.tracking_number);
                                                        setCopiedTracking(true);
                                                        setTimeout(() => setCopiedTracking(false), 2000);
                                                    }}
                                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.08] hover:bg-white/[0.12] text-xs font-semibold t-text-primary transition shrink-0 cursor-pointer"
                                                >
                                                    {copiedTracking ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-[#D4AF5A]" />}
                                                    <span>{copiedTracking ? 'Copied' : 'Copy Tracking #'}</span>
                                                </button>
                                            </div>

                                            {/* Delivery Receipt Acknowledgment */}
                                            {selectedDetailOrder.acknowledged_at ? (
                                                <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/25 flex items-center gap-2 text-xs text-emerald-300 font-semibold">
                                                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                                                    <span>You confirmed delivery receipt on {new Date(selectedDetailOrder.acknowledged_at).toLocaleDateString()}.</span>
                                                </div>
                                            ) : selectedDetailOrder.status === 'shipped' ? (
                                                <div className="pt-1 space-y-1.5">
                                                    <button
                                                        type="button"
                                                        onClick={() => handleAcknowledgeDelivery(selectedDetailOrder.id)}
                                                        disabled={isAcknowledging}
                                                        className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-black text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg transition active:scale-[0.98] cursor-pointer"
                                                    >
                                                        <CheckCircle2 className="w-4 h-4" />
                                                        <span>{isAcknowledging ? 'Confirming Receipt...' : 'I Have Received My Package (Confirm Delivery)'}</span>
                                                    </button>
                                                    <p className="text-[10px] t-text-muted text-center">
                                                        Click once the courier hands you the physical package to prepare your card for instant activation.
                                                    </p>
                                                </div>
                                            ) : null}
                                        </div>
                                    )}

                                    {/* Order Lifecycle & Activation Stepper */}
                                    <div className="p-4 rounded-2xl bg-[#0D0D15] border border-[#D4AF5A]/30 space-y-3.5">
                                        <div className="flex items-center justify-between">
                                            <span className="text-[11px] font-bold text-[#D4AF5A] uppercase tracking-wider">
                                                Order &amp; Activation Lifecycle
                                            </span>
                                            <span className="text-xs font-mono font-bold text-white">
                                                {selectedDetailOrder.nfc_card?.status === 'active' ? (
                                                    <span className="text-emerald-400">✓ Card Active</span>
                                                ) : selectedDetailOrder.status === 'shipped' ? (
                                                    <span className="text-[#C4B5FD]">In Transit</span>
                                                ) : (
                                                    <span className="text-amber-400">Awaiting Activation</span>
                                                )}
                                            </span>
                                        </div>

                                        {/* Stepper items */}
                                        <div className="space-y-2 text-xs">
                                            <div className="flex items-center gap-2 text-emerald-400">
                                                <CheckCircle2 className="w-4 h-4 shrink-0" />
                                                <span>Order Confirmed</span>
                                            </div>
                                            <div className={`flex items-center gap-2 ${selectedDetailOrder.payment_status === 'paid' ? 'text-emerald-400' : 'text-white/40'}`}>
                                                <CheckCircle2 className="w-4 h-4 shrink-0" />
                                                <span>Payment Received {selectedDetailOrder.payment_status === 'paid' ? '✓' : '(Pending)'}</span>
                                            </div>
                                            <div className={`flex items-center gap-2 ${selectedDetailOrder.nfc_card || selectedDetailOrder.status === 'processing' || selectedDetailOrder.status === 'shipped' || selectedDetailOrder.status === 'completed' ? 'text-emerald-400' : 'text-white/40'}`}>
                                                <CheckCircle2 className="w-4 h-4 shrink-0" />
                                                <span>Card Provisioned &amp; Prepared</span>
                                            </div>
                                            <div className={`flex items-center gap-2 ${selectedDetailOrder.status === 'shipped' || selectedDetailOrder.status === 'completed' ? 'text-emerald-400' : 'text-white/40'}`}>
                                                <CheckCircle2 className="w-4 h-4 shrink-0" />
                                                <span>Shipped {selectedDetailOrder.tracking_number ? `(${selectedDetailOrder.tracking_number})` : ''}</span>
                                            </div>
                                            <div className={`flex items-center gap-2 ${selectedDetailOrder.delivered_at || selectedDetailOrder.status === 'completed' ? 'text-emerald-400' : 'text-white/40'}`}>
                                                <CheckCircle2 className="w-4 h-4 shrink-0" />
                                                <span>Delivered</span>
                                            </div>
                                            <div className={`flex items-center gap-2 ${selectedDetailOrder.nfc_card?.status === 'active' ? 'text-emerald-400 font-bold' : 'text-[#D4AF5A]'}`}>
                                                {selectedDetailOrder.nfc_card?.status === 'active' ? (
                                                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                                                ) : (
                                                    <Sparkles className="w-4 h-4 shrink-0 animate-pulse" />
                                                )}
                                                <span>{selectedDetailOrder.nfc_card?.status === 'active' ? 'Card Activated & Connected' : 'Customer Self-Activation'}</span>
                                            </div>
                                        </div>

                                        {/* Self-Activation Action */}
                                        {selectedDetailOrder.nfc_card?.status !== 'active' && (
                                            <div className="pt-2 border-t border-white/[0.08]">
                                                <Link
                                                    href={(selectedDetailOrder.nfc_card?.activation_token || selectedDetailOrder.nfc_card?.activation_code) ? `/activate-card/${selectedDetailOrder.nfc_card.activation_token || selectedDetailOrder.nfc_card.activation_code}` : '/dashboard/card-orders'}
                                                    className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-[#D4AF5A] to-[#E8CB87] text-[#0D0D12] text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg transition-transform active:scale-[0.98]"
                                                >
                                                    <SmartphoneNfc className="w-4 h-4" />
                                                    <span>Activate My Card</span>
                                                </Link>
                                            </div>
                                        )}
                                    </div>

                                    <div className="flex justify-end pt-2">
                                        <button
                                            type="button"
                                            onClick={() => setSelectedDetailOrder(null)}
                                            className="px-5 py-2 rounded-xl t-bg-subtle hover:t-bg-soft t-text-primary text-xs font-bold transition-all cursor-pointer"
                                        >
                                            Close
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                /* EDIT FORM VIEW (PENDING ORDERS ONLY) */
                                <form onSubmit={handleSaveEdit} className="space-y-4">
                                    {editErrors.error && (
                                        <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-300">
                                            {editErrors.error}
                                        </div>
                                    )}

                                    <div className="space-y-1">
                                        <label className="text-xs font-semibold t-text-on-dark-soft block">Recipient Full Name</label>
                                        <input
                                            type="text"
                                            value={editForm.shipping_name}
                                            onChange={e => setEditForm({ ...editForm, shipping_name: e.target.value })}
                                            required
                                            className="w-full t-bg-surface border t-border focus:border-[#D4AF5A] rounded-xl px-3.5 py-2 text-xs t-text-primary focus:outline-none focus:ring-1 focus:ring-[#D4AF5A]"
                                        />
                                    </div>

                                    <div className="space-y-1">
                                        <label className="text-xs font-semibold t-text-on-dark-soft block">Contact Phone Number</label>
                                        <input
                                            type="text"
                                            value={editForm.contact_number}
                                            onChange={e => setEditForm({ ...editForm, contact_number: e.target.value })}
                                            required
                                            className="w-full t-bg-surface border t-border focus:border-[#D4AF5A] rounded-xl px-3.5 py-2 text-xs t-text-primary focus:outline-none focus:ring-1 focus:ring-[#D4AF5A]"
                                        />
                                    </div>

                                    <div className="space-y-1">
                                        <label className="text-xs font-semibold t-text-on-dark-soft block">Engraved Name on Card</label>
                                        <input
                                            type="text"
                                            value={editForm.card_name}
                                            onChange={e => setEditForm({ ...editForm, card_name: e.target.value })}
                                            className="w-full t-bg-surface border t-border focus:border-[#D4AF5A] rounded-xl px-3.5 py-2 text-xs t-text-primary focus:outline-none focus:ring-1 focus:ring-[#D4AF5A]"
                                        />
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                        <div className="space-y-1">
                                            <label className="text-xs font-semibold t-text-on-dark-soft block">Company Name</label>
                                            <input
                                                type="text"
                                                value={editForm.card_company}
                                                onChange={e => setEditForm({ ...editForm, card_company: e.target.value })}
                                                className="w-full t-bg-surface border t-border focus:border-[#D4AF5A] rounded-xl px-3.5 py-2 text-xs t-text-primary focus:outline-none focus:ring-1 focus:ring-[#D4AF5A]"
                                            />
                                        </div>

                                        <div className="space-y-1">
                                            <label className="text-xs font-semibold t-text-on-dark-soft block">Position / Title</label>
                                            <input
                                                type="text"
                                                value={editForm.card_position}
                                                onChange={e => setEditForm({ ...editForm, card_position: e.target.value })}
                                                className="w-full t-bg-surface border t-border focus:border-[#D4AF5A] rounded-xl px-3.5 py-2 text-xs t-text-primary focus:outline-none focus:ring-1 focus:ring-[#D4AF5A]"
                                            />
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                        <div className="space-y-1">
                                            <label className="text-xs font-semibold t-text-on-dark-soft block">Card Contact Phone</label>
                                            <input
                                                type="text"
                                                value={editForm.card_contact_number}
                                                onChange={e => setEditForm({ ...editForm, card_contact_number: e.target.value })}
                                                className="w-full t-bg-surface border t-border focus:border-[#D4AF5A] rounded-xl px-3.5 py-2 text-xs t-text-primary focus:outline-none focus:ring-1 focus:ring-[#D4AF5A]"
                                            />
                                        </div>

                                        <div className="space-y-1">
                                            <label className="text-xs font-semibold t-text-on-dark-soft block">Card Contact Email</label>
                                            <input
                                                type="email"
                                                value={editForm.card_email}
                                                onChange={e => setEditForm({ ...editForm, card_email: e.target.value })}
                                                className="w-full t-bg-surface border t-border focus:border-[#D4AF5A] rounded-xl px-3.5 py-2 text-xs t-text-primary focus:outline-none focus:ring-1 focus:ring-[#D4AF5A]"
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-1">
                                        <label className="text-xs font-semibold t-text-on-dark-soft block">Delivery Address</label>
                                        <textarea
                                            rows={2}
                                            value={editForm.shipping_address}
                                            onChange={e => {
                                                const addr = e.target.value;
                                                const detected = detectShippingRegion(addr);
                                                setEditForm({
                                                    ...editForm,
                                                    shipping_address: addr,
                                                    shipping_region: detected
                                                });
                                            }}
                                            required
                                            className="w-full t-bg-surface border t-border focus:border-[#D4AF5A] rounded-xl px-3.5 py-2 text-xs t-text-primary focus:outline-none focus:ring-1 focus:ring-[#D4AF5A] resize-none"
                                        />
                                    </div>

                                    <div className="flex items-center justify-end gap-3 pt-3 border-t t-border">
                                        <button
                                            type="button"
                                            onClick={() => setIsEditing(false)}
                                            className="px-4 py-2 rounded-xl border t-border t-text-secondary hover:t-text-primary hover:t-bg-subtle text-xs font-bold transition-all cursor-pointer"
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            type="submit"
                                            disabled={editSaving}
                                            className="px-5 py-2 rounded-xl bg-[#D4AF5A] hover:bg-[#F4D58D] text-[#0D0D0F] text-xs font-bold shadow-lg shadow-[#D4AF5A]/20 transition-all cursor-pointer"
                                        >
                                            {editSaving ? 'Saving...' : 'Save Changes'}
                                        </button>
                                    </div>
                                </form>
                            )}
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* ── EXPANDED QR LIGHTBOX MODAL ────────────────────────────── */}
            <AnimatePresence>
                {expandedQr && (
                    <div 
                        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-xl"
                        onClick={() => setExpandedQr(null)}
                    >
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            onClick={e => e.stopPropagation()}
                            className="relative w-full max-w-sm rounded-3xl t-bg-card border t-border p-6 shadow-2xl text-center"
                        >
                            <button
                                type="button"
                                onClick={() => setExpandedQr(null)}
                                className="absolute top-4 right-4 w-8 h-8 rounded-xl t-bg-subtle hover:t-bg-soft t-text-on-dark-soft hover:t-text-primary flex items-center justify-center transition-colors cursor-pointer"
                            >
                                <X className="w-4 h-4" />
                            </button>

                            <div className="text-xs font-bold text-[#D4AF5A] uppercase tracking-wider">
                                {expandedQr.label}
                            </div>
                            <h3 className="text-lg font-black t-text-primary mt-1">Scan QR Code to Pay</h3>
                            <div className="text-xs t-text-secondary mt-0.5">{expandedQr.name}</div>

                            <div className="my-5 p-3 rounded-2xl bg-white inline-block shadow-2xl">
                                <img 
                                    src={expandedQr.url} 
                                    alt="QR Code" 
                                    className="w-56 h-56 object-contain"
                                />
                            </div>

                            <div className="p-3 rounded-2xl t-bg-surface border t-border flex items-center justify-between gap-2 text-left">
                                <div className="min-w-0">
                                    <div className="text-[10px] t-text-on-dark-muted uppercase font-bold tracking-wider">Account Number</div>
                                    <div className="text-sm font-mono font-black text-[#D4AF5A] truncate">
                                        {expandedQr.number}
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => copyToClipboard(expandedQr.number)}
                                    className="px-3 py-1.5 rounded-xl bg-[#D4AF5A]/20 hover:bg-[#D4AF5A]/30 t-text-gold-label text-xs font-bold transition-all flex items-center gap-1 shrink-0 cursor-pointer"
                                >
                                    {copiedAccount ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                                    <span>{copiedAccount ? 'Copied' : 'Copy'}</span>
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

        </DashboardLayout>
    );
}
