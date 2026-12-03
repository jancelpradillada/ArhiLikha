import { Head, Link, useForm } from '@inertiajs/react';
import { useState } from 'react';
import DashboardLayout from '@/Layouts/DashboardLayout';
import { 
    CheckCircle2, 
    User, 
    Mail, 
    Briefcase, 
    QrCode, 
    Globe, 
    SmartphoneNfc, 
    ArrowRight, 
    ArrowLeft, 
    ExternalLink, 
    Sparkles,
    Save,
    Check,
    Zap,
    CreditCard,
    Truck
} from 'lucide-react';

interface CardSetupProps {
    user: any;
    card?: any;
    order?: any;
    is_delivered?: boolean;
    public_url: string;
    activation_code?: string;
}

export default function CardSetup({ user, card, order, is_delivered, public_url, activation_code }: CardSetupProps) {
    const searchParams = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
    const initialStep = searchParams ? parseInt(searchParams.get('step') || '1', 10) : 1;
    const [currentStep, setCurrentStep] = useState(initialStep >= 1 && initialStep <= 6 ? initialStep : 1);
    const [cardTapSuccess, setCardTapSuccess] = useState(false);

    const isCardActive = Boolean(card?.is_active || card?.status === 'active' || user?.nfc_active);
    const isDelivered = Boolean(
        is_delivered || 
        order?.status === 'delivered' || 
        order?.status === 'completed' || 
        Boolean(order?.delivered_at) ||
        card?.status === 'awaiting_activation' ||
        card?.status === 'delivered'
    );
    const token = card?.activation_code || card?.activation_token || activation_code;
    const activationUrl = token ? `/activate-card/${token}` : '/dashboard/card-orders';

    const { data, setData, post, processing, recentlySuccessful } = useForm({
        tagline: user.profile_data?.tagline || '',
        bio: user.profile_data?.bio || '',
        contact_number: user.profile_data?.phone || user.contact_number || '',
        website: user.profile_data?.website || '',
    });

    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();
        post('/dashboard/card-setup/save', {
            preserveScroll: true,
        });
    };

    const hasOrder = Boolean((order && order.status !== 'cancelled' && order.status !== 'failed') || card);

    const steps = [
        { id: 1, title: 'Profile Information', icon: User, desc: 'Your public name, headline, avatar, and introduction.' },
        { id: 2, title: 'Contact Information', icon: Mail, desc: 'Direct phone, email, WhatsApp, and social reach.' },
        { id: 3, title: 'Professional & Work', icon: Briefcase, desc: 'Highlight services, skillset, and showcase gallery.' },
        { id: 4, title: 'Payment & QR Vault', icon: QrCode, desc: 'GCash, Maya, and custom payment QR codes for instant transactions.' },
        { id: 5, title: 'Public Presence', icon: Globe, desc: 'Preview your live public profile and custom brand appearance.' },
        isCardActive
            ? { id: 6, title: 'Test Physical Card', icon: SmartphoneNfc, desc: 'Confirm hardware tap response on your mobile device.' }
            : isDelivered
                ? { id: 6, title: 'Card Activation', icon: Zap, desc: 'Activate your delivered physical smart card.' }
                : hasOrder
                    ? { id: 6, title: 'Card In Transit / Production', icon: Truck, desc: 'Your smart card is being manufactured or shipped.' }
                    : { id: 6, title: 'Order Card Now', icon: CreditCard, desc: 'Order your physical ArhiLikha NFC Smart Card.' },
    ];

    return (
        <DashboardLayout title="Card Onboarding & Setup">
            <Head title="NFC Card Setup — ArhiLikha" />

            <div className="max-w-4xl mx-auto space-y-8 pb-16">
                {/* Activation Banner */}
                <div className="rounded-3xl bg-gradient-to-r from-[#D4AF5A]/15 via-white to-[#D4AF5A]/10 dark:from-[#181D33] dark:via-[#12162A] dark:to-[#181D33] border border-[#D4AF5A]/40 dark:border-[#D4AF5A]/30 p-6 sm:p-8 relative overflow-hidden shadow-lg dark:shadow-2xl">
                    <div className="absolute top-0 right-0 w-80 h-80 bg-[#D4AF5A]/15 dark:bg-[#D4AF5A]/10 rounded-full blur-3xl pointer-events-none" />

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 relative z-10">
                        <div className="space-y-2">
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#D4AF5A]/20 border border-[#D4AF5A]/40 text-[#8C6D23] dark:text-[#D4AF5A] text-xs font-bold uppercase tracking-wider">
                                {isCardActive ? (
                                    <>
                                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                                        <span>Card Successfully Activated</span>
                                    </>
                                ) : isDelivered ? (
                                    <>
                                        <Zap className="w-3.5 h-3.5 text-amber-500 animate-pulse" />
                                        <span>Physical Card Delivered • Ready for Activation</span>
                                    </>
                                ) : (
                                    <>
                                        <Sparkles className="w-3.5 h-3.5 text-[#D4AF5A]" />
                                        <span>Digital Identity &amp; Card Setup</span>
                                    </>
                                )}
                            </div>
                            <h1 className="text-2xl sm:text-3xl font-black t-text-primary tracking-tight">
                                {isCardActive 
                                    ? 'Welcome to Your Digital Identity' 
                                    : isDelivered 
                                        ? 'Your Physical Card Has Arrived' 
                                        : 'Personalize Your Digital Profile'}
                            </h1>
                            <p className="text-xs sm:text-sm t-text-secondary max-w-xl leading-relaxed">
                                {isCardActive
                                    ? 'Your physical NFC card is active and operational. Complete these quick steps to customize what people see when they tap or scan your card.'
                                    : isDelivered
                                        ? 'Your ArhiLikha physical card delivery is complete! Review your details below and activate your hardware token in Step 6 to start tapping.'
                                        : 'Configure your profile details and showcase presence before your physical card package arrives.'}
                            </p>
                        </div>

                        <a
                            href={public_url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-[#D4AF5A] hover:bg-[#E8CB87] text-[#0D0D12] text-xs font-bold uppercase tracking-wider transition-all shadow-md self-start sm:self-auto shrink-0 cursor-pointer"
                        >
                            <span>Live Profile</span>
                            <ExternalLink className="w-4 h-4" />
                        </a>
                    </div>
                </div>

                {/* Stepper Strip */}
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5">
                    {steps.map((s) => {
                        const Icon = s.icon;
                        const isDone = s.id < currentStep;
                        const isCurrent = s.id === currentStep;

                        return (
                            <button
                                key={s.id}
                                type="button"
                                onClick={() => setCurrentStep(s.id)}
                                className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between h-24 ${
                                    isCurrent
                                        ? 't-card-elevated border-[#D4AF5A] shadow-md ring-2 ring-[#D4AF5A]/30'
                                        : isDone
                                        ? 't-card border-emerald-500/40 hover:border-emerald-500 shadow-xs'
                                        : 't-card border-dashed t-border hover:border-[#D4AF5A]/50 opacity-70 hover:opacity-100'
                                }`}
                            >
                                <div className="flex items-center justify-between w-full">
                                    <Icon className={`w-4 h-4 ${isCurrent ? 'text-[#D4AF5A]' : isDone ? 'text-emerald-600 dark:text-emerald-400' : 't-text-muted'}`} />
                                    {isDone && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />}
                                    <span className="text-[10px] font-mono font-bold t-text-muted">0{s.id}</span>
                                </div>
                                <span className={`text-xs font-bold truncate ${isCurrent ? 't-text-primary' : isDone ? 't-text-primary' : 't-text-muted'}`}>
                                    {s.title}
                                </span>
                            </button>
                        );
                    })}
                </div>

                {/* Step Workspace Card */}
                <div className="rounded-3xl t-card p-6 sm:p-10 shadow-xl space-y-6">
                    {/* Header */}
                    <div className="border-b t-border pb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                            <span className="text-xs font-bold text-[#8C6D23] dark:text-[#D4AF5A] uppercase tracking-wider">
                                Step 0{currentStep} of 06
                            </span>
                            <h2 className="text-xl sm:text-2xl font-black t-text-primary mt-1">
                                {steps[currentStep - 1].title}
                            </h2>
                            <p className="text-xs t-text-secondary mt-1">
                                {steps[currentStep - 1].desc}
                            </p>
                        </div>

                        {recentlySuccessful && (
                            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs font-bold">
                                <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                                <span>Changes Saved</span>
                            </div>
                        )}
                    </div>

                    {/* Step Body */}
                    <div className="py-2">
                        {currentStep === 1 && (
                            <form onSubmit={handleSave} className="space-y-5">
                                <div className="p-4 rounded-2xl t-card-inner flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="w-12 h-12 rounded-xl bg-[#D4AF5A]/20 border border-[#D4AF5A]/40 flex items-center justify-center font-bold text-lg text-[#8C6D23] dark:text-[#D4AF5A]">
                                            {user.name?.charAt(0) || 'U'}
                                        </div>
                                        <div>
                                            <div className="font-bold t-text-primary text-sm">{user.name}</div>
                                            <div className="text-xs t-text-muted font-mono">@{user.username}</div>
                                        </div>
                                    </div>
                                    <Link
                                        href="/profile#avatar"
                                        className="px-3.5 py-1.5 rounded-xl t-bg-subtle hover:t-bg-soft t-text-primary font-medium text-xs border t-border-subtle transition-all cursor-pointer"
                                    >
                                        Change Avatar
                                    </Link>
                                </div>

                                <div className="space-y-1.5">
                                    <label className="block text-xs font-bold uppercase tracking-wider t-text-secondary">
                                        Professional Title / Headline
                                    </label>
                                    <input
                                        type="text"
                                        value={data.tagline}
                                        onChange={(e) => setData('tagline', e.target.value)}
                                        placeholder="e.g. Lead Architect · Creative Director"
                                        className="w-full px-4 py-2.5 rounded-xl t-input text-xs transition"
                                    />
                                </div>

                                <div className="space-y-1.5">
                                    <label className="block text-xs font-bold uppercase tracking-wider t-text-secondary">
                                        Short Introduction Bio
                                    </label>
                                    <textarea
                                        rows={3}
                                        value={data.bio}
                                        onChange={(e) => setData('bio', e.target.value)}
                                        placeholder="Share a short summary of what you do, your achievements, or your craft..."
                                        className="w-full px-4 py-2.5 rounded-xl t-textarea text-xs transition"
                                    />
                                </div>

                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="px-5 py-2.5 rounded-xl bg-[#D4AF5A] hover:bg-[#E8CB87] text-[#0D0D12] text-xs font-bold uppercase tracking-wider transition-all shadow-md inline-flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
                                >
                                    <Save className="w-3.5 h-3.5" />
                                    <span>{processing ? 'Saving...' : 'Save Profile Details'}</span>
                                </button>
                            </form>
                        )}

                        {currentStep === 2 && (
                            <form onSubmit={handleSave} className="space-y-5">
                                <p className="text-xs t-text-secondary leading-relaxed">
                                    These details are embedded into the 1-tap contact card (vCard) downloaded whenever someone taps your physical smart card.
                                </p>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div className="space-y-1.5">
                                        <label className="block text-xs font-bold uppercase tracking-wider t-text-secondary">
                                            Mobile / WhatsApp Number
                                        </label>
                                        <input
                                            type="text"
                                            value={data.contact_number}
                                            onChange={(e) => setData('contact_number', e.target.value)}
                                            placeholder="+63 912 345 6789"
                                            className="w-full px-4 py-2.5 rounded-xl t-input text-xs transition"
                                        />
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className="block text-xs font-bold uppercase tracking-wider t-text-secondary">
                                            Website or Portfolio Link
                                        </label>
                                        <input
                                            type="text"
                                            value={data.website}
                                            onChange={(e) => setData('website', e.target.value)}
                                            placeholder="https://yourportfolio.com"
                                            className="w-full px-4 py-2.5 rounded-xl t-input text-xs transition"
                                        />
                                    </div>
                                </div>

                                <div className="flex items-center justify-between pt-2">
                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="px-5 py-2.5 rounded-xl bg-[#D4AF5A] hover:bg-[#E8CB87] text-[#0D0D12] text-xs font-bold uppercase tracking-wider transition-all shadow-md inline-flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
                                    >
                                        <Save className="w-3.5 h-3.5" />
                                        <span>{processing ? 'Saving...' : 'Save Contact Channels'}</span>
                                    </button>

                                    <Link
                                        href="/profile#socials"
                                        className="text-xs text-[#8C6D23] dark:text-[#D4AF5A] hover:underline font-semibold"
                                    >
                                        Manage Social Links (LinkedIn, Instagram) →
                                    </Link>
                                </div>
                            </form>
                        )}

                        {currentStep === 3 && (
                            <div className="space-y-4 text-xs t-text-secondary">
                                <p className="leading-relaxed">
                                    Showcase your core offerings, client portfolio pieces, case studies, and gallery on your digital landing page.
                                </p>
                                <div className="p-5 rounded-2xl t-card-inner flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                    <div>
                                        <div className="font-bold t-text-primary text-sm">Digital Portfolio &amp; Services Gallery</div>
                                        <div className="text-xs t-text-secondary mt-0.5">Publish your project visual showcase and pricing packages</div>
                                    </div>
                                    <Link
                                        href="/dashboard/portfolio"
                                        className="px-5 py-2.5 rounded-xl bg-[#D4AF5A] hover:bg-[#E8CB87] text-[#0D0D12] font-bold text-xs uppercase tracking-wider transition-all shadow-md shrink-0 inline-flex items-center gap-1.5 cursor-pointer"
                                    >
                                        <Briefcase className="w-3.5 h-3.5" />
                                        <span>Launch Portfolio Studio</span>
                                    </Link>
                                </div>
                            </div>
                        )}

                        {currentStep === 4 && (
                            <div className="space-y-4 text-xs t-text-secondary">
                                <p className="leading-relaxed">
                                    Upload GCash, Maya, or bank payment QR codes in your secure QR Vault to collect client payments or deposits directly upon tap.
                                </p>
                                <div className="p-5 rounded-2xl t-card-inner flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                    <div>
                                        <div className="font-bold t-text-primary text-sm">QR Vault &amp; Payment Gateway</div>
                                        <div className="text-xs t-text-secondary mt-0.5">GCash, Maya, and Custom Bank QR Codes</div>
                                    </div>
                                    <Link
                                        href="/dashboard/qr-vault"
                                        className="px-5 py-2.5 rounded-xl bg-[#D4AF5A] hover:bg-[#E8CB87] text-[#0D0D12] font-bold text-xs uppercase tracking-wider transition-all shadow-md shrink-0 inline-flex items-center gap-1.5 cursor-pointer"
                                    >
                                        <QrCode className="w-3.5 h-3.5" />
                                        <span>Open QR Vault</span>
                                    </Link>
                                </div>
                            </div>
                        )}

                        {currentStep === 5 && (
                            <div className="space-y-4 text-xs t-text-secondary">
                                <p className="leading-relaxed">
                                    Your public profile is live on ArhiLikha. Review how your digital card appears to visitors across smartphones and desktop browsers.
                                </p>
                                <div className="p-5 rounded-2xl t-card-inner flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                    <div>
                                        <div className="font-bold t-text-primary text-sm font-mono">{public_url}</div>
                                        <div className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold mt-0.5">Status: Live &amp; Operational</div>
                                    </div>
                                    <a
                                        href={public_url}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="px-5 py-2.5 rounded-xl bg-[#D4AF5A] hover:bg-[#E8CB87] text-[#0D0D12] font-bold text-xs uppercase tracking-wider inline-flex items-center gap-1.5 transition-all shadow-md shrink-0 cursor-pointer"
                                    >
                                        <span>Preview Profile</span>
                                        <ExternalLink className="w-3.5 h-3.5" />
                                    </a>
                                </div>
                            </div>
                        )}

                        {currentStep === 6 && (
                            isCardActive ? (
                                <div className="space-y-6 text-center py-6">
                                    <div className="relative inline-flex items-center justify-center">
                                        <div className="w-20 h-20 rounded-full bg-[#D4AF5A]/15 border border-[#D4AF5A]/40 flex items-center justify-center text-[#8C6D23] dark:text-[#D4AF5A] shadow-[0_0_30px_rgba(212,175,90,0.25)]">
                                            <SmartphoneNfc className="w-10 h-10 animate-pulse" />
                                        </div>
                                    </div>
                                    <div className="max-w-md mx-auto space-y-2">
                                        <h3 className="text-xl font-black t-text-primary">Tap Your Physical Card</h3>
                                        <p className="text-xs t-text-secondary leading-relaxed">
                                            Hold your ArhiLikha Smart Card against the back of your smartphone (near the camera module on iPhone, or center back on Android) to test instant contact sharing.
                                        </p>
                                    </div>

                                    <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                                        <button
                                            type="button"
                                            onClick={() => setCardTapSuccess(true)}
                                            className="px-5 py-3 rounded-2xl t-bg-subtle hover:t-bg-soft t-text-primary text-xs font-semibold border t-border transition-all cursor-pointer shadow-xs"
                                        >
                                            {cardTapSuccess ? '✓ Card Responded Successfully' : 'Test Tap Simulation'}
                                        </button>

                                        <Link
                                            href="/dashboard"
                                            className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-[#D4AF5A] hover:bg-[#E8CB87] text-[#0D0D12] font-black text-xs uppercase tracking-wider transition-all shadow-md cursor-pointer"
                                        >
                                            <Sparkles className="w-4 h-4" />
                                            <span>Complete &amp; Go to Dashboard</span>
                                        </Link>
                                    </div>
                                </div>
                            ) : isDelivered ? (
                                <div className="space-y-6 text-center py-6">
                                    <div className="relative inline-flex items-center justify-center">
                                        <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-amber-500/20 to-[#D4AF5A]/30 border border-[#D4AF5A]/50 flex items-center justify-center text-[#8C6D23] dark:text-[#D4AF5A] shadow-[0_0_35px_rgba(212,175,90,0.35)]">
                                            <Zap className="w-10 h-10 text-[#D4AF5A] animate-pulse" />
                                        </div>
                                    </div>
                                    <div className="max-w-md mx-auto space-y-2">
                                        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs font-bold uppercase tracking-wider">
                                            <CheckCircle2 className="w-3.5 h-3.5" />
                                            <span>Package Delivered &amp; Ready</span>
                                        </div>
                                        <h3 className="text-xl sm:text-2xl font-black t-text-primary">
                                            Activate Your Physical Card
                                        </h3>
                                        <p className="text-xs t-text-secondary leading-relaxed">
                                            Your physical smart card has arrived! Activate it now to instantly bind the physical NFC chip and encrypted QR to your live public profile.
                                        </p>
                                    </div>

                                    {(card?.card_label || order?.id) && (
                                        <div className="max-w-sm mx-auto p-4 rounded-2xl t-card-inner border t-border-subtle text-left flex items-center justify-between">
                                            <div>
                                                <span className="text-[10px] font-bold uppercase tracking-wider text-[#8C6D23] dark:text-[#D4AF5A]">Hardware Unit</span>
                                                <div className="font-bold text-xs t-text-primary mt-0.5">{card?.card_label || order?.card_name || 'ArhiLikha NFC Smart Card'}</div>
                                                {order?.id && (
                                                    <span className="text-[11px] t-text-muted">Order #{order.id}</span>
                                                )}
                                            </div>
                                            <div className="px-2.5 py-1 rounded-lg bg-[#D4AF5A]/15 border border-[#D4AF5A]/30 text-[#8C6D23] dark:text-[#D4AF5A] text-[10px] font-bold">
                                                Awaiting Activation
                                            </div>
                                        </div>
                                    )}

                                    <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                                        <Link
                                            href={activationUrl}
                                            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-2xl bg-gradient-to-r from-[#D4AF5A] to-[#F4D58D] hover:from-[#E8CB87] hover:to-[#FBE7B5] text-[#0D0D12] font-black text-xs uppercase tracking-wider transition-all shadow-lg active:scale-95 cursor-pointer"
                                        >
                                            <Zap className="w-4 h-4 fill-current" />
                                            <span>Activate Smart Card Now</span>
                                        </Link>

                                        <Link
                                            href="/dashboard"
                                            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl t-bg-subtle hover:t-bg-soft border t-border t-text-primary font-bold text-xs transition-all cursor-pointer shadow-xs"
                                        >
                                            <span>Skip to Dashboard</span>
                                        </Link>
                                    </div>

                                    <p className="text-[11px] t-text-muted max-w-xs mx-auto">
                                        Tip: You can also tap your physical card against the top of your phone right now to launch instant activation.
                                    </p>
                                </div>
                            ) : hasOrder ? (
                                <div className="space-y-6 text-center py-6">
                                    <div className="relative inline-flex items-center justify-center">
                                        <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-blue-500/20 to-[#D4AF5A]/30 border border-[#D4AF5A]/50 flex items-center justify-center text-[#8C6D23] dark:text-[#D4AF5A] shadow-[0_0_35px_rgba(212,175,90,0.35)]">
                                            <Truck className="w-10 h-10 text-[#D4AF5A] animate-pulse" />
                                        </div>
                                    </div>
                                    <div className="max-w-md mx-auto space-y-2">
                                        <h3 className="text-xl sm:text-2xl font-black t-text-primary">
                                            Card In Production / Transit
                                        </h3>
                                        <p className="text-xs t-text-secondary leading-relaxed">
                                            Your physical smart card is currently being prepared and delivered. Card activation will become available as soon as your package arrives.
                                        </p>
                                    </div>

                                    <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                                        <Link
                                            href="/dashboard/card-orders"
                                            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-2xl bg-gradient-to-r from-[#D4AF5A] to-[#F4D58D] hover:from-[#E8CB87] hover:to-[#FBE7B5] text-[#0D0D12] font-black text-xs uppercase tracking-wider transition-all shadow-lg active:scale-95 cursor-pointer"
                                        >
                                            <Truck className="w-4 h-4" />
                                            <span>Track Order Progress</span>
                                        </Link>

                                        <Link
                                            href="/dashboard"
                                            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl t-bg-subtle hover:t-bg-soft border t-border t-text-primary font-bold text-xs transition-all cursor-pointer shadow-xs"
                                        >
                                            <span>Back to Dashboard</span>
                                        </Link>
                                    </div>
                                </div>
                            ) : (
                                <div className="space-y-6 text-center py-6">
                                    <div className="relative inline-flex items-center justify-center">
                                        <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-amber-500/20 to-[#D4AF5A]/30 border border-[#D4AF5A]/50 flex items-center justify-center text-[#8C6D23] dark:text-[#D4AF5A] shadow-[0_0_35px_rgba(212,175,90,0.35)]">
                                            <CreditCard className="w-10 h-10 text-[#D4AF5A]" />
                                        </div>
                                    </div>
                                    <div className="max-w-md mx-auto space-y-2">
                                        <h3 className="text-xl sm:text-2xl font-black t-text-primary">
                                            Order Your Physical Smart Card
                                        </h3>
                                        <p className="text-xs t-text-secondary leading-relaxed">
                                            You haven't ordered your physical ArhiLikha NFC Smart Card yet. Get your custom card to begin sharing your digital identity with a single tap.
                                        </p>
                                    </div>

                                    <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                                        <Link
                                            href="/dashboard/card-orders"
                                            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-2xl bg-gradient-to-r from-[#D4AF5A] to-[#F4D58D] hover:from-[#E8CB87] hover:to-[#FBE7B5] text-[#0D0D12] font-black text-xs uppercase tracking-wider transition-all shadow-lg active:scale-95 cursor-pointer"
                                        >
                                            <CreditCard className="w-4 h-4" />
                                            <span>Order Card Now</span>
                                        </Link>

                                        <Link
                                            href="/dashboard"
                                            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl t-bg-subtle hover:t-bg-soft border t-border t-text-primary font-bold text-xs transition-all cursor-pointer shadow-xs"
                                        >
                                            <span>Back to Dashboard</span>
                                        </Link>
                                    </div>
                                </div>
                            )
                        )}
                    </div>

                    {/* Stepper Navigation Footer */}
                    <div className="border-t t-border pt-5 flex items-center justify-between">
                        <button
                            type="button"
                            disabled={currentStep === 1}
                            onClick={() => setCurrentStep(Math.max(1, currentStep - 1))}
                            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold t-text-secondary hover:t-text-primary disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
                        >
                            <ArrowLeft className="w-3.5 h-3.5" />
                            <span>Previous Step</span>
                        </button>

                        <button
                            type="button"
                            disabled={currentStep === 6}
                            onClick={() => setCurrentStep(Math.min(6, currentStep + 1))}
                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl t-bg-subtle hover:t-bg-soft t-text-primary text-xs font-bold border t-border-subtle transition-all disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
                        >
                            <span>Next Step</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
}
