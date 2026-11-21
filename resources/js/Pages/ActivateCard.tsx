import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';
import { 
    SmartphoneNfc, 
    QrCode, 
    ShieldCheck, 
    Sparkles, 
    CheckCircle2, 
    AlertTriangle, 
    XCircle, 
    Lock, 
    ArrowRight, 
    ExternalLink,
    HelpCircle
} from 'lucide-react';

interface ActivateCardProps {
    token: string;
    status: 'ready' | 'sign_in_required' | 'wrong_account' | 'already_activated' | 'invalid' | 'revoked' | 'suspended' | 'lost_replaced';
    card_label?: string;
    account_type?: string;
    masked_card_uid?: string;
    order_reference?: string;
    user_name?: string;
    is_auth?: boolean;
    is_owner?: boolean;
    username?: string;
    errors?: Record<string, string>;
}

export default function ActivateCard({
    token,
    status,
    card_label = 'ArhiLikha Smart Card',
    account_type = 'personal',
    masked_card_uid = '•••• 4821',
    order_reference,
    user_name,
    is_auth = false,
    is_owner = false,
    username,
    errors = {},
}: ActivateCardProps) {
    const [activating, setActivating] = useState(false);
    const [showQrFallback, setShowQrFallback] = useState(false);
    const [privacyConsent, setPrivacyConsent] = useState(false);

    const handleActivate = () => {
        if (!is_auth) {
            window.location.href = `/login?activate=${encodeURIComponent(token)}`;
            return;
        }

        if (activating) return;
        setActivating(true);

        router.post(`/activate-card/${encodeURIComponent(token)}/activate`, {
            method: showQrFallback ? 'qr' : 'nfc',
        }, {
            preserveScroll: true,
            onError: () => setActivating(false),
            onFinish: () => setActivating(false),
        });
    };

    return (
        <div className="min-h-screen bg-[#080A12] text-white flex flex-col items-center justify-between p-4 sm:p-6 md:p-8 selection:bg-[#D4AF5A]/30 selection:text-[#F4D58D]">
            <Head title="ArhiLikha — NFC Card Activation" />

            {/* Header Brand */}
            <header className="w-full max-w-md flex items-center justify-between pt-2 pb-6">
                <Link href="/" className="flex items-center gap-2.5 group transition-transform active:scale-95">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#D4AF5A] to-[#8A6D3B] flex items-center justify-center font-black text-xs text-[#0D0D12] shadow-[0_0_15px_rgba(212,175,90,0.3)]">
                        A
                    </div>
                    <span className="font-extrabold tracking-tight text-base sm:text-lg text-white group-hover:text-[#D4AF5A] transition-colors">
                        ArhiLikha
                    </span>
                </Link>
                <div className="flex items-center gap-1.5 text-xs text-[#A1A1AA] bg-white/[0.04] border border-white/[0.08] px-3 py-1.5 rounded-full backdrop-blur-md">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#D4AF5A]" />
                    <span className="font-medium tracking-wide">Secure Hardware Link</span>
                </div>
            </header>

            {/* Main Stage */}
            <main className="w-full max-w-md my-auto">
                <div className="relative rounded-3xl bg-[#0F1322]/80 backdrop-blur-2xl border border-white/[0.08] shadow-[0_24px_60px_-15px_rgba(0,0,0,0.8)] p-6 sm:p-8 text-center overflow-hidden">
                    {/* Ambient subtle gold radial glow */}
                    <div className="absolute -top-24 -left-24 w-48 h-48 bg-[#D4AF5A]/10 rounded-full blur-3xl pointer-events-none" />
                    <div className="absolute -bottom-24 -right-24 w-48 h-48 bg-[#D4AF5A]/10 rounded-full blur-3xl pointer-events-none" />

                    {/* ========================================================= */}
                    {/* CASE 1: READY FOR ACTIVATION                              */}
                    {/* ========================================================= */}
                    {status === 'ready' && (
                        <div className="space-y-6">
                            {/* Animated NFC Signal Visual */}
                            <div className="relative inline-flex items-center justify-center my-2">
                                <div className="absolute inset-0 rounded-full bg-[#D4AF5A]/20 animate-ping opacity-60 scale-125" />
                                <div className="relative w-20 h-20 rounded-full bg-gradient-to-b from-[#1C233C] to-[#0F1322] border border-[#D4AF5A]/40 flex items-center justify-center text-[#D4AF5A] shadow-[0_0_30px_rgba(212,175,90,0.25)]">
                                    <SmartphoneNfc className="w-9 h-9" />
                                </div>
                            </div>

                            <div>
                                <span className="inline-block text-[11px] font-bold uppercase tracking-widest text-[#D4AF5A] mb-1">
                                    Physical Card Verified
                                </span>
                                <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
                                    Your Smart Card is Ready
                                </h1>
                                <p className="text-xs sm:text-sm text-[#A1A1AA] mt-2 leading-relaxed">
                                    This NFC card was provisioned and prepared for your ArhiLikha account. Activate it now to instantly bind it to your digital identity.
                                </p>
                            </div>

                            {/* Card Details Pill */}
                            <div className="rounded-2xl bg-white/[0.03] border border-white/[0.06] p-4 text-left space-y-2.5 text-xs">
                                <div className="flex justify-between items-center text-[#A1A1AA]">
                                    <span>Card Designation</span>
                                    <span className="font-semibold text-white">{card_label}</span>
                                </div>
                                <div className="flex justify-between items-center text-[#A1A1AA]">
                                    <span>Account Tier</span>
                                    <span className={`font-bold px-2 py-0.5 rounded-full text-[10px] uppercase tracking-wider border ${
                                        account_type === 'business'
                                            ? 'bg-[#D4AF5A]/20 border-[#D4AF5A]/40 text-[#D4AF5A]'
                                            : 'bg-white/10 border-white/20 text-white/90'
                                    }`}>
                                        {account_type === 'business' ? '★ Business Edition' : 'Personal Edition'}
                                    </span>
                                </div>
                                <div className="flex justify-between items-center text-[#A1A1AA]">
                                    <span>Card Number</span>
                                    <span className="font-mono font-medium text-[#D4AF5A]">{masked_card_uid}</span>
                                </div>
                                {order_reference && (
                                    <div className="flex justify-between items-center text-[#A1A1AA]">
                                        <span>Order Reference</span>
                                        <span className="font-mono text-white/90">{order_reference}</span>
                                    </div>
                                )}
                                {user_name && (
                                    <div className="flex justify-between items-center border-t border-white/[0.06] pt-2 text-[#A1A1AA]">
                                        <span>Owner Account</span>
                                        <span className="font-semibold text-white">{user_name}</span>
                                    </div>
                                )}
                            </div>

                            {errors.token && (
                                <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs text-left">
                                    {errors.token}
                                </div>
                            )}

                            {/* Data Privacy & Contact Sharing Disclosure */}
                            <div className="rounded-2xl bg-[#D4AF5A]/10 border border-[#D4AF5A]/30 p-3.5 text-left space-y-2">
                                <div className="flex items-center gap-2 text-xs font-bold text-[#D4AF5A]">
                                    <ShieldCheck className="w-4 h-4 shrink-0" />
                                    <span>Contact Exposure &amp; Privacy Notice</span>
                                </div>
                                <p className="text-[11px] text-white/70 leading-relaxed">
                                    Tapping this physical smart card will direct nearby devices to your public card profile. Your phone number and email will be accessible to recipients unless you hide them in Dashboard &gt; Settings &gt; Data &amp; Privacy.
                                </p>
                                <div className="flex items-start gap-2 pt-1 border-t border-white/10">
                                    <input
                                        id="activate_privacy_consent"
                                        type="checkbox"
                                        checked={privacyConsent}
                                        onChange={(e) => setPrivacyConsent(e.target.checked)}
                                        className="mt-0.5 rounded border-white/20 bg-white/5 text-[#D4AF5A] focus:ring-[#D4AF5A]/40 cursor-pointer"
                                    />
                                    <label htmlFor="activate_privacy_consent" className="text-[11px] text-white/80 cursor-pointer select-none">
                                        I understand and consent to broadcasting my designated contact channels on NFC tap.
                                    </label>
                                </div>
                            </div>

                            {/* Primary Activation CTA */}
                            <button
                                type="button"
                                onClick={handleActivate}
                                disabled={activating || !privacyConsent}
                                className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-[#D4AF5A] via-[#E8CB87] to-[#D4AF5A] text-[#0D0D12] font-black text-sm tracking-wide uppercase transition-all duration-200 hover:brightness-110 active:scale-[0.98] shadow-[0_8px_25px_rgba(212,175,90,0.3)] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer"
                            >
                                {activating ? (
                                    <>
                                        <div className="w-4 h-4 border-2 border-[#0D0D12] border-t-transparent rounded-full animate-spin" />
                                        <span>Activating Secure Link...</span>
                                    </>
                                ) : (
                                    <>
                                        <Sparkles className="w-4 h-4" />
                                        <span>Activate My Card</span>
                                    </>
                                )}
                            </button>

                            {/* QR Alternative Accordion */}
                            <div className="pt-2">
                                <button
                                    type="button"
                                    onClick={() => setShowQrFallback(!showQrFallback)}
                                    className="text-xs text-[#A1A1AA] hover:text-[#D4AF5A] transition-colors inline-flex items-center gap-1.5"
                                >
                                    <QrCode className="w-3.5 h-3.5" />
                                    <span>{showQrFallback ? 'Hide QR instructions' : 'Did you scan via physical QR code?'}</span>
                                </button>
                                {showQrFallback && (
                                    <p className="mt-2 text-[11px] text-[#71717A] leading-relaxed">
                                        NFC and QR point to the same secure endpoint. If your phone cannot read NFC hardware tags, scanning the printed QR code on your card sleeve provides the exact same verification.
                                    </p>
                                )}
                            </div>
                        </div>
                    )}

                    {/* ========================================================= */}
                    {/* CASE 2: SIGN IN REQUIRED                                 */}
                    {/* ========================================================= */}
                    {status === 'sign_in_required' && (
                        <div className="space-y-6">
                            <div className="w-16 h-16 mx-auto rounded-full bg-[#1C233C] border border-[#D4AF5A]/30 flex items-center justify-center text-[#D4AF5A]">
                                <Lock className="w-7 h-7" />
                            </div>

                            <div>
                                {account_type === 'business' ? (
                                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#D4AF5A]/15 border border-[#D4AF5A]/30 text-[#D4AF5A] text-[11px] font-bold uppercase tracking-wider mb-2">
                                        <Sparkles className="w-3.5 h-3.5" />
                                        <span>Business Smart Card</span>
                                    </div>
                                ) : (
                                    <span className="inline-block text-[11px] font-bold uppercase tracking-widest text-[#D4AF5A] mb-1">
                                        Welcome to ArhiLikha
                                    </span>
                                )}
                                <h1 className="text-2xl font-black text-white">
                                    Sign In to Activate Your Card
                                </h1>
                                <p className="text-xs sm:text-sm text-[#A1A1AA] mt-2 leading-relaxed">
                                    To protect your identity and card ownership, please authenticate with the ArhiLikha account used to order this card.
                                </p>
                            </div>

                            <div className="space-y-3 pt-2">
                                <Link
                                    href={`/login?activate=${encodeURIComponent(token)}`}
                                    className="w-full py-3.5 px-6 rounded-2xl bg-[#D4AF5A] text-[#0D0D12] font-bold text-sm tracking-wide block transition-all hover:bg-[#E8CB87] shadow-[0_6px_20px_rgba(212,175,90,0.25)]"
                                >
                                    Sign In to Activate
                                </Link>
                                <Link
                                    href={`/register?activate=${encodeURIComponent(token)}`}
                                    className="w-full py-3.5 px-6 rounded-2xl bg-white/[0.04] border border-white/[0.08] text-white font-semibold text-sm tracking-wide block transition-all hover:bg-white/[0.08]"
                                >
                                    Create New Account
                                </Link>
                            </div>
                        </div>
                    )}

                    {/* ========================================================= */}
                    {/* CASE 3: WRONG ACCOUNT (NO LEAKED PRIVATE DATA)            */}
                    {/* ========================================================= */}
                    {status === 'wrong_account' && (
                        <div className="space-y-6">
                            <div className="w-16 h-16 mx-auto rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
                                <AlertTriangle className="w-7 h-7" />
                            </div>

                            <div>
                                <h1 className="text-2xl font-black text-white">
                                    Card Not Available
                                </h1>
                                <p className="text-xs sm:text-sm text-[#A1A1AA] mt-2 leading-relaxed">
                                    This Smart Card is not associated with your current signed-in account. Please ensure you are logged into the exact account that ordered this card.
                                </p>
                            </div>

                            <div className="p-3.5 rounded-2xl bg-white/[0.02] border border-white/[0.06] text-xs text-[#71717A]">
                                For your security and privacy, details regarding other account orders are never disclosed.
                            </div>

                            <div className="space-y-2.5 pt-2">
                                <Link
                                    href={`/login?activate=${encodeURIComponent(token)}`}
                                    className="w-full py-3.5 px-6 rounded-2xl bg-white/[0.06] border border-white/[0.1] text-white font-bold text-xs tracking-wide block hover:bg-white/[0.1]"
                                >
                                    Switch Account
                                </Link>
                                <Link
                                    href="/dashboard"
                                    className="w-full py-3 px-6 rounded-2xl text-[#A1A1AA] font-medium text-xs block hover:text-white"
                                >
                                    Go to My Dashboard
                                </Link>
                            </div>
                        </div>
                    )}

                    {/* ========================================================= */}
                    {/* CASE 4: ALREADY ACTIVATED                                */}
                    {/* ========================================================= */}
                    {status === 'already_activated' && (
                        <div className="space-y-6">
                            <div className="w-16 h-16 mx-auto rounded-full bg-[#D4AF5A]/15 border border-[#D4AF5A]/40 flex items-center justify-center text-[#D4AF5A] shadow-[0_0_20px_rgba(212,175,90,0.2)]">
                                <CheckCircle2 className="w-8 h-8" />
                            </div>

                            <div>
                                <span className="inline-block text-[11px] font-bold uppercase tracking-widest text-[#D4AF5A] mb-1">
                                    Live & Active
                                </span>
                                <h1 className="text-2xl font-black text-white">
                                    Card Already Active
                                </h1>
                                <p className="text-xs sm:text-sm text-[#A1A1AA] mt-2 leading-relaxed">
                                    This ArhiLikha Smart Card has already been activated and securely linked to a digital identity.
                                </p>
                            </div>

                            <div className="space-y-2.5 pt-2">
                                {is_owner ? (
                                    <>
                                        <Link
                                            href="/dashboard"
                                            className="w-full py-3.5 px-6 rounded-2xl bg-[#D4AF5A] text-[#0D0D12] font-black text-xs uppercase tracking-wider block hover:bg-[#E8CB87]"
                                        >
                                            Go to My Dashboard
                                        </Link>
                                        {username && (
                                            <a
                                                href={`/p/${username}`}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="w-full py-3 px-6 rounded-2xl bg-white/[0.04] border border-white/[0.08] text-white font-semibold text-xs block hover:bg-white/[0.08] inline-flex items-center justify-center gap-1.5"
                                            >
                                                <span>View Public Profile</span>
                                                <ExternalLink className="w-3.5 h-3.5" />
                                            </a>
                                        )}
                                    </>
                                ) : username ? (
                                    <a
                                        href={`/p/${username}`}
                                        className="w-full py-3.5 px-6 rounded-2xl bg-[#D4AF5A] text-[#0D0D12] font-black text-xs uppercase tracking-wider block hover:bg-[#E8CB87]"
                                    >
                                        View Digital Profile
                                    </a>
                                ) : (
                                    <Link
                                        href="/login"
                                        className="w-full py-3.5 px-6 rounded-2xl bg-[#D4AF5A] text-[#0D0D12] font-bold text-xs uppercase tracking-wider block hover:bg-[#E8CB87]"
                                    >
                                        Sign In to ArhiLikha
                                    </Link>
                                )}
                            </div>
                        </div>
                    )}

                    {/* ========================================================= */}
                    {/* CASE 5: INVALID ACTIVATION LINK                           */}
                    {/* ========================================================= */}
                    {status === 'invalid' && (
                        <div className="space-y-6">
                            <div className="w-16 h-16 mx-auto rounded-full bg-red-500/10 border border-red-500/30 flex items-center justify-center text-red-400">
                                <XCircle className="w-7 h-7" />
                            </div>

                            <div>
                                <h1 className="text-2xl font-black text-white">
                                    Invalid Activation Link
                                </h1>
                                <p className="text-xs sm:text-sm text-[#A1A1AA] mt-2 leading-relaxed">
                                    This activation link is invalid, corrupted, or has expired. Please verify your card tag or contact ArhiLikha concierge support.
                                </p>
                            </div>

                            <Link
                                href="/"
                                className="w-full py-3.5 px-6 rounded-2xl bg-white/[0.05] border border-white/[0.08] text-white font-bold text-xs uppercase tracking-wider block hover:bg-white/[0.09]"
                            >
                                Back to Homepage
                            </Link>
                        </div>
                    )}

                    {/* ========================================================= */}
                    {/* CASE 6: REVOKED OR CANCELLED                             */}
                    {/* ========================================================= */}
                    {status === 'revoked' && (
                        <div className="space-y-6">
                            <div className="w-16 h-16 mx-auto rounded-full bg-red-500/10 border border-red-500/30 flex items-center justify-center text-red-400">
                                <XCircle className="w-7 h-7" />
                            </div>

                            <div>
                                <h1 className="text-2xl font-black text-white">
                                    Card Unavailable
                                </h1>
                                <p className="text-xs sm:text-sm text-[#A1A1AA] mt-2 leading-relaxed">
                                    This card has been deactivated or revoked by system administration. Please contact support if you require a replacement.
                                </p>
                            </div>

                            <Link
                                href="/"
                                className="w-full py-3.5 px-6 rounded-2xl bg-white/[0.05] border border-white/[0.08] text-white font-bold text-xs uppercase tracking-wider block hover:bg-white/[0.09]"
                            >
                                Back to Homepage
                            </Link>
                        </div>
                    )}

                    {/* ========================================================= */}
                    {/* CASE 7: LOST OR REPLACED                                 */}
                    {/* ========================================================= */}
                    {status === 'lost_replaced' && (
                        <div className="space-y-6">
                            <div className="w-16 h-16 mx-auto rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
                                <AlertTriangle className="w-7 h-7" />
                            </div>

                            <div>
                                <h1 className="text-2xl font-black text-white">
                                    Card No Longer Active
                                </h1>
                                <p className="text-xs sm:text-sm text-[#A1A1AA] mt-2 leading-relaxed">
                                    This physical card was marked as replaced or lost. A new physical card has been issued to the owner.
                                </p>
                            </div>

                            <Link
                                href="/"
                                className="w-full py-3.5 px-6 rounded-2xl bg-white/[0.05] border border-white/[0.08] text-white font-bold text-xs uppercase tracking-wider block hover:bg-white/[0.09]"
                            >
                                Return to ArhiLikha
                            </Link>
                        </div>
                    )}
                </div>
            </main>

            {/* Footer */}
            <footer className="w-full max-w-md pt-6 pb-2 text-center text-xs text-[#52525B]">
                <p>ArhiLikha · Smart NFC Digital Identity Platform</p>
            </footer>
        </div>
    );
}
