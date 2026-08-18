import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';
import { SmartphoneNfc, Zap, Globe, BarChart, Rocket, Lock, CheckCircle, XCircle } from 'lucide-react';

interface ActivateCardProps {
    code: string;
    status: 'ready' | 'invalid' | 'already_activated';
    card_label?: string;
    is_auth?: boolean;
}

export default function ActivateCard({ code, status, card_label, is_auth }: ActivateCardProps) {
    const [activating, setActivating] = useState(false);

    const handleActivate = () => {
        if (!is_auth) {
            // Store code and redirect to login
            window.location.href = `/login?activate=${code}`;
            return;
        }
        setActivating(true);
        router.post(`/activate/${code}`, {}, {
            onFinish: () => setActivating(false),
        });
    };

    return (
        <>
            <Head title="Activate Your ArhiLikha Card" />
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&display=swap');
                * { font-family: 'Outfit', sans-serif; box-sizing: border-box; }
                body { background: #030712; color: white; margin: 0; }
                .mesh-bg {
                    background-color: #030712;
                    background-image:
                        radial-gradient(ellipse at 25% 30%, rgba(109,40,217,0.2) 0%, transparent 55%),
                        radial-gradient(ellipse at 75% 70%, rgba(5,150,105,0.12) 0%, transparent 50%);
                    min-height: 100vh;
                    display: flex; align-items: center; justify-content: center; padding: 24px;
                }
                .card { background: rgba(255,255,255,0.05); backdrop-filter: blur(24px); border: 1px solid rgba(255,255,255,0.1); border-radius: 28px; padding: 48px 40px; max-width: 420px; width: 100%; text-align: center; }
                @keyframes pulse-ring {
                    0% { transform: scale(0.9); opacity: 1; }
                    70% { transform: scale(1.6); opacity: 0; }
                    100% { transform: scale(0.9); opacity: 0; }
                }
                .nfc-pulse { position: relative; display: inline-flex; align-items: center; justify-content: center; }
                .nfc-pulse::before {
                    content: '';
                    position: absolute;
                    inset: -12px;
                    border-radius: 50%;
                    border: 2px solid rgba(124,58,237,0.5);
                    animation: pulse-ring 2s ease-out infinite;
                }
                .btn { display: block; width: 100%; padding: 16px; border-radius: 16px; font-size: 16px; font-weight: 700; cursor: pointer; border: none; transition: all 0.2s; }
                .btn-primary { background: linear-gradient(135deg, #7c3aed, #6d28d9); color: white; }
                .btn-primary:hover { filter: brightness(1.15); transform: translateY(-2px); }
                .btn-primary:disabled { opacity: 0.5; transform: none; cursor: not-allowed; }
                .btn-ghost { background: rgba(255,255,255,0.07); color: rgba(255,255,255,0.6); border: 1px solid rgba(255,255,255,0.1); margin-top: 12px; }
                .btn-ghost:hover { color: white; background: rgba(255,255,255,0.12); }
                .feature-row { display: flex; align-items: center; gap: 12px; background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.07); border-radius: 12px; padding: 12px 16px; margin-bottom: 8px; text-align: left; }
            `}</style>

            <div className="mesh-bg">
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0' }}>

                    {/* Logo */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '32px' }}>
                        <div style={{ width: '34px', height: '34px', borderRadius: '10px', background: 'linear-gradient(135deg, #7c3aed, #6d28d9)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: '14px' }}>A</div>
                        <span style={{ fontWeight: 800, fontSize: '17px' }}>ArhiLikha</span>
                    </div>

                    <div className="card">

                        {/* ── VALID CARD: READY TO ACTIVATE ────────────────────── */}
                        {status === 'ready' && (
                            <>
                                <div className="nfc-pulse" style={{ marginBottom: '24px' }}>
                                    <div style={{ width: '88px', height: '88px', borderRadius: '50%', background: 'linear-gradient(135deg, #7c3aed, #6d28d9)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '38px', boxShadow: '0 20px 60px rgba(124,58,237,0.4)' }}>
                                        <SmartphoneNfc className="inline-block w-5 h-5 mr-1 align-text-bottom" />
                                    </div>
                                </div>

                                <h1 style={{ fontSize: '26px', fontWeight: 900, margin: '0 0 8px 0' }}>
                                    {card_label ? card_label : 'Activate Your Card'}
                                </h1>
                                <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '14px', marginBottom: '28px', lineHeight: 1.6 }}>
                                    {is_auth
                                        ? 'Tap the button below to link this NFC card to your ArhiLikha account and go live instantly.'
                                        : 'Sign in to your ArhiLikha account to link this card to your profile and activate it.'}
                                </p>

                                <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '16px', padding: '16px', marginBottom: '28px' }}>
                                    <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.3)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '6px' }}>Activation Code</div>
                                    <div style={{ fontFamily: 'monospace', fontSize: '18px', fontWeight: 700, color: '#a78bfa', letterSpacing: '0.1em' }}>{code}</div>
                                </div>

                                {/* What you get */}
                                <div style={{ marginBottom: "28px" }}>
                                    {[
                                        { icon: <Zap className="inline-block w-5 h-5 mr-1 align-text-bottom" />, text: "Instantly go live — your profile activates immediately" },
                                        { icon: <Globe className="inline-block w-5 h-5 mr-1 align-text-bottom" />, text: "Share your digital presence with any tap or scan" },
                                        { icon: <BarChart className="inline-block w-5 h-5 mr-1 align-text-bottom" />, text: "Start tracking views and leads from day one" },
                                    ].map(({ icon, text }) => (
                                        <div key={text} className="feature-row">
                                            <span style={{ fontSize: '20px', flexShrink: 0 }}>{icon}</span>
                                            <span style={{ fontSize: '13px', color: 'rgba(255,255,255,0.7)' }}>{text}</span>
                                        </div>
                                    ))}
                                </div>

                                <button className="btn btn-primary" onClick={handleActivate} disabled={activating}>
                                    {activating ? (
                                        <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                                            <span style={{ width: '18px', height: '18px', border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%', display: 'inline-block', animation: "spin 0.8s linear infinite" }} />
                                            Activating…
                                        </span>
                                    ) : is_auth ? <><Rocket className="inline-block w-5 h-5 mr-1 align-text-bottom" /> Activate My Card Now</> : <><Lock className="inline-block w-5 h-5 mr-1 align-text-bottom" /> Sign In to Activate</>}
                                </button>

                                {!is_auth && (
                                    <Link href={`/register?activate=${code}`} className="btn btn-ghost" style={{ display: 'block', marginTop: '12px', padding: '14px', borderRadius: '14px', textDecoration: 'none', color: 'rgba(255,255,255,0.5)', fontSize: '14px', fontWeight: 600, border: '1px solid rgba(255,255,255,0.08)', background: 'rgba(255,255,255,0.05)' }}>
                                        No account? Create one free →
                                    </Link>
                                )}
                            </>
                        )}

                        {/* ── ALREADY ACTIVATED ────────────────────────────────── */}
                        {status === 'already_activated' && (
                            <>
                                <div style={{ fontSize: '64px', marginBottom: '20px' }}><CheckCircle className="inline-block w-5 h-5 mr-1 align-text-bottom" /></div>
                                <h1 style={{ fontSize: '24px', fontWeight: 900, margin: '0 0 10px 0' }}>Card Already Active</h1>
                                <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '14px', marginBottom: '28px', lineHeight: 1.6 }}>
                                    This NFC card has already been linked to an account. If you think this is an error, please contact support.
                                </p>
                                <Link href="/" style={{ display: 'block', padding: '14px', borderRadius: '14px', textDecoration: 'none', background: 'linear-gradient(135deg, #7c3aed, #6d28d9)', color: 'white', fontWeight: 700, fontSize: '15px' }}>
                                    Go to ArhiLikha →
                                </Link>
                            </>
                        )}

                        {/* ── INVALID CODE ─────────────────────────────────────── */}
                        {status === 'invalid' && (
                            <>
                                <div style={{ fontSize: '64px', marginBottom: '20px' }}><XCircle className="inline-block w-5 h-5 mr-1 align-text-bottom" /></div>
                                <h1 style={{ fontSize: '24px', fontWeight: 900, margin: '0 0 10px 0' }}>Invalid Code</h1>
                                <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '14px', marginBottom: '28px', lineHeight: 1.6 }}>
                                    We couldn't find an NFC card with the code <span style={{ fontFamily: 'monospace', color: '#f87171' }}>{code}</span>. Please check the code on your card packaging and try again.
                                </p>
                                <Link href="/" style={{ display: 'block', padding: '14px', borderRadius: '14px', textDecoration: 'none', background: 'rgba(255,255,255,0.07)', color: 'rgba(255,255,255,0.7)', fontWeight: 700, fontSize: '15px', border: '1px solid rgba(255,255,255,0.1)' }}>
                                    ← Back to ArhiLikha
                                </Link>
                            </>
                        )}

                    </div>

                    <p style={{ color: 'rgba(255,255,255,0.2)', fontSize: '12px', marginTop: '20px', textAlign: 'center' }}>
                        ArhiLikha · Smart NFC Business Cards
                    </p>
                </div>
            </div>

            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </>
    );
}
