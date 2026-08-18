import { Link, usePage } from '@inertiajs/react';
import { useState, useEffect, ReactNode } from 'react';
import { Star } from 'lucide-react';

interface MarketingLayoutProps {
    children: ReactNode;
    activePage?: 'home' | 'features' | 'pricing' | 'offers';
}

export default function MarketingLayout({ children, activePage = 'home' }: MarketingLayoutProps) {
    const { auth } = usePage<any>().props;
    
    const [menuOpen, setMenuOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const handler = () => setScrolled(window.scrollY > 40);
        window.addEventListener('scroll', handler);
        return () => window.removeEventListener('scroll', handler);
    }, []);

    const navLinks = [
        { label: 'Features', href: '/features', key: 'features' },
        { label: 'Pricing',  href: '/pricing',  key: 'pricing'  },
        { label: 'Offers',   href: '/offers',   key: 'offers'   },
    ];

    return (
        <div className="mesh-bg min-h-screen text-white">
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&display=swap');
                * { font-family: 'Outfit', sans-serif; }

                .gradient-text {
                    background: linear-gradient(135deg, #a78bfa, #ec4899, #f59e0b);
                    -webkit-background-clip: text;
                    -webkit-text-fill-color: transparent;
                    background-clip: text;
                }
                .glass {
                    background: rgba(255,255,255,0.04);
                    backdrop-filter: blur(16px);
                    border: 1px solid rgba(255,255,255,0.08);
                }
                .glass-strong {
                    background: rgba(255,255,255,0.07);
                    backdrop-filter: blur(24px);
                    border: 1px solid rgba(255,255,255,0.12);
                }
                @keyframes float {
                    0%, 100% { transform: translateY(0px); }
                    50%       { transform: translateY(-18px); }
                }
                @keyframes pulse-glow {
                    0%, 100% { box-shadow: 0 0 40px rgba(139,92,246,0.3); }
                    50%      { box-shadow: 0 0 80px rgba(139,92,246,0.6), 0 0 120px rgba(236,72,153,0.2); }
                }
                .float      { animation: float 6s ease-in-out infinite; }
                .pulse-glow { animation: pulse-glow 3s ease-in-out infinite; }

                .fade-up {
                    opacity: 0;
                    transform: translateY(30px);
                    animation: fadeUp 0.7s ease forwards;
                }
                @keyframes fadeUp { to { opacity: 1; transform: translateY(0); } }

                .stagger-1 { animation-delay: 0.1s; }
                .stagger-2 { animation-delay: 0.2s; }
                .stagger-3 { animation-delay: 0.3s; }
                .stagger-4 { animation-delay: 0.4s; }
                .stagger-5 { animation-delay: 0.5s; }
                .stagger-6 { animation-delay: 0.6s; }

                .card-hover { transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1); }
                .card-hover:hover { transform: translateY(-8px) scale(1.02); }

                .nfc-card {
                    background: linear-gradient(135deg, #1e1b4b 0%, #312e81 40%, #4c1d95 100%);
                    border-radius: 16px;
                    padding: 28px;
                    position: relative;
                    overflow: hidden;
                    box-shadow: 0 25px 50px rgba(0,0,0,0.5);
                }
                .nfc-card::before {
                    content: '';
                    position: absolute;
                    top: -50%; right: -30%;
                    width: 200px; height: 200px;
                    background: radial-gradient(circle, rgba(167,139,250,0.2) 0%, transparent 70%);
                    border-radius: 50%;
                }
                .mesh-bg {
                    background-color: #030712;
                    background-image:
                        radial-gradient(ellipse at 20% 50%, rgba(109,40,217,0.15) 0%, transparent 50%),
                        radial-gradient(ellipse at 80% 20%, rgba(219,39,119,0.10) 0%, transparent 50%),
                        radial-gradient(ellipse at 50% 80%, rgba(245,158,11,0.08) 0%, transparent 50%);
                }
                .compare-row:hover td { background: rgba(139,92,246,0.06); }
            `}</style>

            {/* ── NAV ──────────────────────────────────────────────────── */}
            <nav className={`fixed top-0 w-full z-50 transition-all duration-300 ${scrolled ? 'glass-strong shadow-2xl' : 'bg-transparent'}`}>
                <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
                    {/* Logo */}
                    <Link href="/" className="flex items-center gap-2">
                        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 to-purple-700 flex items-center justify-center font-black text-sm pulse-glow">A</div>
                        <span className="font-bold text-xl tracking-tight">ArhiLikha</span>
                    </Link>

                    {/* Desktop links */}
                    <div className="hidden md:flex items-center gap-8 text-sm">
                        {navLinks.map(link => (
                            <Link
                                key={link.key}
                                href={link.href}
                                className={`transition-all ${
                                    activePage === link.key
                                        ? 'text-white font-semibold relative after:absolute after:-bottom-1 after:left-0 after:w-full after:h-0.5 after:bg-gradient-to-r after:from-violet-400 after:to-pink-400 after:rounded-full'
                                        : 'text-white/60 hover:text-white'
                                }`}
                            >
                                {link.label}
                            </Link>
                        ))}
                    </div>

                    {/* Desktop CTA */}
                    <div className="hidden md:flex items-center gap-3">
                        {auth.user ? (
                            <Link
                                href={route('dashboard')}
                                className="text-sm bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 text-white px-5 py-2.5 rounded-xl font-semibold transition-all shadow-lg shadow-violet-500/25"
                            >
                                Dashboard →
                            </Link>
                        ) : (
                        <>
                            <Link href={route('login')} className="text-sm text-white/70 hover:text-white transition-colors px-4 py-2">
                                Sign in
                            </Link>
                            <Link
                                href={route('register')}
                                className="text-sm bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 text-white px-5 py-2.5 rounded-xl font-semibold transition-all shadow-lg shadow-violet-500/25"
                            >
                                Get Started →
                            </Link>
                        </>
                        )}
                    </div>

                    {/* Hamburger */}
                    <button id="nav-hamburger" className="md:hidden p-2" onClick={() => setMenuOpen(!menuOpen)}>
                        <div className={`w-6 h-0.5 bg-white mb-1.5 transition-all ${menuOpen ? 'rotate-45 translate-y-2' : ''}`} />
                        <div className={`w-6 h-0.5 bg-white mb-1.5 transition-all ${menuOpen ? 'opacity-0' : ''}`} />
                        <div className={`w-6 h-0.5 bg-white transition-all ${menuOpen ? '-rotate-45 -translate-y-2' : ''}`} />
                    </button>
                </div>

                {/* Mobile menu */}
                {menuOpen && (
                    <div className="md:hidden glass-strong px-6 py-4 flex flex-col gap-4">
                        {navLinks.map(link => (
                            <Link
                                key={link.key}
                                href={link.href}
                                onClick={() => setMenuOpen(false)}
                                className={`transition-colors ${
                                    activePage === link.key
                                        ? 'text-white font-semibold'
                                        : 'text-white/70 hover:text-white'
                                }`}
                            >
                                {link.label}
                            </Link>
                        ))}
                        <hr className="border-white/10" />
                        {auth.user ? (
                            <Link
                                href={route('dashboard')}
                                className="bg-gradient-to-r from-violet-600 to-purple-600 text-white px-4 py-2.5 rounded-xl font-semibold text-center"
                            >
                                Dashboard →
                            </Link>
                        ) : (
                        <>
                            <Link href={route('login')} className="text-white/70 hover:text-white">Sign in</Link>
                            <Link
                                href={route('register')}
                                className="bg-gradient-to-r from-violet-600 to-purple-600 text-white px-4 py-2.5 rounded-xl font-semibold text-center"
                            >
                                Get Started →
                            </Link>
                        </>
                        )}
                    </div>
                )}
            </nav>

            {/* ── PAGE CONTENT ─────────────────────────────────────────── */}
            {children}

            {/* ── FOOTER ───────────────────────────────────────────────── */}
            <footer className="border-t border-white/5 py-12 px-6">
                <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-purple-700 flex items-center justify-center font-black text-xs">A</div>
                        <span className="font-bold">ArhiLikha</span>
                    </div>
                    <div className="flex gap-8 text-sm text-white/40">
                        <a href="#" className="hover:text-white transition-colors">Privacy</a>
                        <a href="#" className="hover:text-white transition-colors">Terms</a>
                        <a href="#" className="hover:text-white transition-colors">Support</a>
                    </div>
                    <div className="text-sm text-white/30">
                        <Star className="inline-block w-5 h-5 mr-1 align-text-bottom" /> {new Date().getFullYear()} ArhiLikha. All rights reserved.
                    </div>
                </div>
            </footer>
        </div>
    );
}
