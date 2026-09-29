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
                    background: linear-gradient(90deg, #D4AF5A 0%, #F4D58D 40%, #9B6DFF 100%);
                    -webkit-background-clip: text;
                    -webkit-text-fill-color: transparent;
                    background-clip: text;
                }
                .glass {
                    background: #1B1B1F;
                    border: 1px solid #2A2A2F;
                    box-shadow: 0 15px 40px rgba(0, 0, 0, 0.25);
                }
                .glass-strong {
                    background: #222226;
                    border: 1px solid #34343A;
                    box-shadow: 0 20px 45px rgba(0, 0, 0, 0.35);
                }
                @keyframes float {
                    0%, 100% { transform: translateY(0px); }
                    50%       { transform: translateY(-18px); }
                }
                @keyframes pulse-glow {
                    0%, 100% { box-shadow: 0 0 25px rgba(212,175,90,0.15); }
                    50%      { box-shadow: 0 0 45px rgba(212,175,90,0.25), 0 0 60px rgba(124,58,237,0.10); }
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

                .card-hover { transition: all 180ms ease; }
                .card-hover:hover {
                    transform: translateY(-2px);
                    border-color: rgba(212, 175, 90, 0.35);
                    box-shadow: 0 15px 40px rgba(0, 0, 0, 0.30);
                }

                .nfc-card {
                    background: linear-gradient(135deg, #151518 0%, #1B1B1F 100%);
                    border: 1px solid #303036;
                    border-radius: 18px;
                    padding: 28px;
                    position: relative;
                    overflow: hidden;
                    box-shadow: 0 20px 45px rgba(0, 0, 0, 0.4);
                }
                .nfc-card::before {
                    content: '';
                    position: absolute;
                    top: -50%; right: -30%;
                    width: 200px; height: 200px;
                    background: radial-gradient(circle, rgba(212, 175, 90, 0.10) 0%, transparent 70%);
                    border-radius: 50%;
                }
                .mesh-bg {
                    background-color: #0D0D0F;
                    background-image:
                        radial-gradient(circle at 80% 0%, rgba(212, 175, 90, 0.04), transparent 40%),
                        radial-gradient(circle at top center, rgba(124, 58, 237, 0.05), transparent 45%);
                }
                .compare-row:hover td { background: rgba(212,175,90,0.05); }
            `}</style>

            {/* ── NAV ──────────────────────────────────────────────────── */}
            <nav className={`fixed top-0 w-full z-50 transition-all duration-300 ${scrolled ? 'bg-[#0D0D0F]/95 backdrop-blur-xl border-b border-[#27272B] shadow-2xl' : 'bg-transparent'}`}>
                <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
                    {/* Logo */}
                    <Link href="/" className="flex items-center gap-2.5 group">
                        <div className="w-9 h-9 rounded-xl bg-[#151518] border border-[#27272B] group-hover:border-[rgba(212,175,90,0.45)] flex items-center justify-center font-black text-[#D4AF5A] text-sm shadow-md transition-all">
                            <span className="text-[#D4AF5A] group-hover:text-[#F4D58D] transition-colors">A</span>
                        </div>
                        <span className="font-extrabold text-xl tracking-tight text-[#F8F7F2]">ArhiLikha</span>
                    </Link>

                    {/* Desktop links */}
                    <div className="hidden md:flex items-center gap-8 text-sm">
                        {navLinks.map(link => (
                            <Link
                                key={link.key}
                                href={link.href}
                                className={`transition-all ${
                                    activePage === link.key
                                        ? 'text-[#F8F7F2] font-semibold relative after:absolute after:-bottom-1.5 after:left-0 after:w-full after:h-0.5 after:bg-gradient-to-r after:from-[#D4AF5A] after:to-[#F4D58D] after:rounded-full'
                                        : 'text-[#B5B1A8] hover:text-[#F4D58D]'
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
                                className="text-sm bg-[#D4AF5A] hover:bg-[#F4D58D] text-[#0D0D0F] px-5 py-2.5 rounded-xl font-bold transition-all shadow-[0_8px_25px_rgba(212,175,90,0.20)] hover:shadow-[0_12px_30px_rgba(212,175,90,0.30)] cursor-pointer"
                            >
                                Dashboard →
                            </Link>
                        ) : (
                        <>
                            <Link href={route('login')} className="text-sm text-[#B5B1A8] hover:text-[#F4D58D] transition-colors px-4 py-2 font-medium">
                                Sign in
                            </Link>
                            <Link
                                href={route('register')}
                                className="text-sm bg-[#D4AF5A] hover:bg-[#F4D58D] text-[#0D0D0F] px-5 py-2.5 rounded-xl font-bold transition-all shadow-[0_8px_25px_rgba(212,175,90,0.20)] hover:shadow-[0_12px_30px_rgba(212,175,90,0.30)] cursor-pointer"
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
                        <hr className="border-[#2A2A2F]" />
                        {auth.user ? (
                            <Link
                                href={route('dashboard')}
                                className="bg-[#D4AF5A] hover:bg-[#F4D58D] text-[#0D0D0F] px-4 py-2.5 rounded-xl font-bold text-center"
                            >
                                Dashboard →
                            </Link>
                        ) : (
                        <>
                            <Link href={route('login')} className="text-[#B5B1A8] hover:text-[#F4D58D] text-center">Sign in</Link>
                            <Link
                                href={route('register')}
                                className="bg-[#D4AF5A] hover:bg-[#F4D58D] text-[#0D0D0F] px-4 py-2.5 rounded-xl font-bold text-center"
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
            <footer className="border-t border-[#2A2A2F] py-12 px-6 bg-[#0D0D0F]">
                <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-[#151518] border border-[rgba(212,175,90,0.35)] flex items-center justify-center font-black text-xs text-[#D4AF5A]">A</div>
                        <span className="font-bold text-[#F8F7F2]">ArhiLikha</span>
                    </div>
                    <div className="flex gap-8 text-sm text-[#77746D]">
                        <a href="#" className="hover:text-[#F8F7F2] transition-colors">Privacy</a>
                        <a href="#" className="hover:text-[#F8F7F2] transition-colors">Terms</a>
                        <a href="#" className="hover:text-[#F8F7F2] transition-colors">Support</a>
                    </div>
                    <div className="text-sm text-[#77746D]">
                        <Star className="inline-block w-4 h-4 mr-1 align-text-bottom text-[#D4AF5A]" /> {new Date().getFullYear()} ArhiLikha. All rights reserved.
                    </div>
                </div>
            </footer>
        </div>
    );
}
