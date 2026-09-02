import { Head, Link, usePage } from '@inertiajs/react';
import { useState, useEffect, useRef } from 'react';
import { PublicProfile, PaymentMethod, PageProps } from '@/types';
import axios from 'axios';
import { motion, AnimatePresence, useMotionValue, useTransform, useSpring } from 'framer-motion';
import { Link as LinkIcon, MessageCircle, Camera, Globe, Code, Video, Music, Mail, Sun, Moon, Building, Phone, User, CreditCard, Calendar, MapPin, Clock, Handshake, Sprout, ShoppingBag, Target, Sparkles, FolderOpen, Smartphone, Search, Unlock, Download, PartyPopper } from "lucide-react";

interface ProfileShowProps {
    profile: PublicProfile;
}

const socialIcons: Record<string, React.ReactNode> = {
    linkedin: <LinkIcon className="inline-block w-5 h-5 mr-1 align-text-bottom" />, twitter: <MessageCircle className="inline-block w-5 h-5 mr-1 align-text-bottom" />, instagram: <Camera className="inline-block w-5 h-5 mr-1 align-text-bottom" />, facebook: <Globe className="inline-block w-5 h-5 mr-1 align-text-bottom" />,
    github: <Code className="inline-block w-5 h-5 mr-1 align-text-bottom" />, youtube: <Video className="inline-block w-5 h-5 mr-1 align-text-bottom" />, tiktok: <Music className="inline-block w-5 h-5 mr-1 align-text-bottom" />, website: <Globe className="inline-block w-5 h-5 mr-1 align-text-bottom" />, email: <Mail className="inline-block w-5 h-5 mr-1 align-text-bottom" />,
};

export default function ProfileShow({ profile }: ProfileShowProps) {
    const { auth } = usePage<PageProps>().props;
    const isAuthenticated = !!auth.user;

    const [payOpen, setPayOpen]             = useState(false);
    const [leadOpen, setLeadOpen]           = useState(false);
    const [guestSaveOpen, setGuestSaveOpen] = useState(false);
    const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
    const [stickyVisible, setStickyVisible] = useState(false);
    const [theme, setTheme] = useState<'dark' | 'light'>('dark');
    const isDark = theme === 'dark';
    const avatarRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleBeforeInstallPrompt = (e: any) => { e.preventDefault(); setDeferredPrompt(e); };
        window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
        return () => window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    }, []);

    useEffect(() => {
        const observer = new IntersectionObserver(
            ([entry]) => setStickyVisible(!entry.isIntersecting),
            { threshold: 0, rootMargin: '-80px 0px 0px 0px' }
        );
        if (avatarRef.current) observer.observe(avatarRef.current);
        return () => observer.disconnect();
    }, []);

    const installPWA = async () => {
        if (!deferredPrompt) return;
        deferredPrompt.prompt();
        const { outcome } = await deferredPrompt.userChoice;
        if (outcome === 'accepted') setDeferredPrompt(null);
    };

    const [selectedQr, setSelectedQr]  = useState<PaymentMethod | null>(null);
    const [leadForm, setLeadForm]       = useState({ lead_name: '', lead_email: '', lead_phone: '', message: '' });
    const [leadSuccess, setLeadSuccess] = useState(false);
    const [leadLoading, setLeadLoading] = useState(false);
    const [leadError, setLeadError]     = useState('');
    const [isConnected, setIsConnected] = useState(profile.is_connected);
    const [saveLoading, setSaveLoading] = useState(false);
    const [saveToast, setSaveToast]     = useState('');
    const [activeTab, setActiveTab]     = useState<'profile' | 'store' | 'portfolio'>('profile');
    const [selectedImage, setSelectedImage] = useState<string | null>(null);

    // 3D Tilt Logic
    const x = useMotionValue(0);
    const y = useMotionValue(0);
    const mouseXSpring = useSpring(x, { stiffness: 300, damping: 30 });
    const mouseYSpring = useSpring(y, { stiffness: 300, damping: 30 });
    const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["7deg", "-7deg"]);
    const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ["-7deg", "7deg"]);

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;
        x.set(mouseX / rect.width - 0.5);
        y.set(mouseY / rect.height - 0.5);
    };
    const handleMouseLeave = () => { x.set(0); y.set(0); };

    const pd       = profile.profile_data;
    const initials = profile.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
    const coverPhoto = (profile as any).parent_account?.cover_photo || pd.cover_photo;

    const products = (profile as any).products || [];
    const allProductItems = products.filter((p: any) => p.listing_type === 'product' || !p.listing_type);
    const allServiceItems = products.filter((p: any) => p.listing_type === 'service');
    
    // Take up to 3 items total for the preview
    const featuredProducts = allProductItems.slice(0, 2);
    const featuredServices = allServiceItems.slice(0, 3 - featuredProducts.length);
    const hasStore = products.length > 0;

    async function handleSaveToNetwork() {
        if (!isAuthenticated) { setGuestSaveOpen(true); return; }
        if (isConnected) {
            setSaveLoading(true);
            try { await axios.delete(`/connections/${profile.id}`); setIsConnected(false); showToast('Removed from your network.'); }
            finally { setSaveLoading(false); }
            return;
        }
        setSaveLoading(true);
        try {
            await axios.post('/connections', { connected_user_id: profile.id });
            setIsConnected(true); showToast('✓ Saved to your network!');
        } catch (err: any) { showToast(err?.response?.data?.message || 'Could not save. Try again.'); }
        finally { setSaveLoading(false); }
    }

    function showToast(msg: string) { setSaveToast(msg); setTimeout(() => setSaveToast(''), 3000); }

    async function submitLead(e: React.FormEvent) {
        e.preventDefault(); setLeadLoading(true); setLeadError('');
        try { await axios.post('/leads', { ...leadForm, business_user_id: profile.id }); setLeadSuccess(true); }
        catch (err: any) { setLeadError(err?.response?.data?.message || 'Something went wrong.'); }
        finally { setLeadLoading(false); }
    }

    // Animation Variants
    const fadeUp: any = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 300, damping: 24 } } };
    const stagger: any = { visible: { transition: { staggerChildren: 0.08 } } };
    const popIn: any = { hidden: { opacity: 0, scale: 0.9 }, visible: { opacity: 1, scale: 1, transition: { type: 'spring', stiffness: 400, damping: 25 } } };

    return (
        <div className={theme} style={{ color: isDark ? 'white' : '#0f172a', background: isDark ? '#030712' : '#f8fafc', minHeight: '100vh', transition: 'background 0.5s ease, color 0.5s ease', overflowX: 'hidden', paddingBottom: '80px' }}>
            <Head title={`${profile.name} — ArhiLikha`} />

            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&display=swap');
                * { font-family: 'Outfit', sans-serif; }
                
                /* Aurora Background */
                .aurora-bg {
                    position: fixed; inset: 0; z-index: 0; pointer-events: none;
                    background: ${isDark ? '#030712' : '#f8fafc'};
                    overflow: hidden; transition: background 0.5s;
                }
                .aurora-bg::before, .aurora-bg::after {
                    content: ''; position: absolute; width: 60vw; height: 60vw;
                    border-radius: 50%; filter: blur(80px); opacity: ${isDark ? 0.15 : 0.4};
                    animation: floatBg 20s infinite alternate ease-in-out;
                }
                .aurora-bg::before { background: #7c3aed; top: -10%; left: -10%; }
                .aurora-bg::after { background: #db2777; bottom: -10%; right: -10%; animation-delay: -10s; }
                @keyframes floatBg { 0% { transform: translate(0, 0) scale(1); } 100% { transform: translate(10%, 10%) scale(1.2); } }

                /* Glassmorphism */
                .glass { 
                    background: ${isDark ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.7)'}; 
                    backdrop-filter: blur(24px); 
                    border: 1px solid ${isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.05)'}; 
                    box-shadow: ${isDark ? '0 8px 32px rgba(0,0,0,0.2)' : '0 8px 32px rgba(0,0,0,0.05)'}; 
                }
                
                .glass-panel { 
                    background: ${isDark ? 'rgba(15,23,42,0.4)' : 'rgba(255,255,255,0.8)'}; 
                    backdrop-filter: blur(16px); 
                    border: 1px solid ${isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)'}; 
                    box-shadow: ${isDark ? 'none' : '0 4px 20px rgba(0,0,0,0.04)'};
                }

                /* Avatar Glow */
                .avatar-ring {
                    position: absolute; inset: -2px; border-radius: 24px;
                    background: linear-gradient(135deg, #7c3aed, #db2777, #7c3aed);
                    background-size: 300% 300%; z-index: -1;
                    animation: gradientShift 6s ease infinite; opacity: 0.8;
                }
                @keyframes gradientShift { 0% {background-position: 0% 50%} 50% {background-position: 100% 50%} 100% {background-position: 0% 50%} }

                /* Premium Buttons */
                .btn-primary { 
                    background: linear-gradient(135deg, #7c3aed, #6d28d9); 
                    color: white !important;
                    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); 
                    position: relative; overflow: hidden; 
                    box-shadow: 0 8px 24px rgba(124,58,237,0.3); 
                    border: 1px solid rgba(255,255,255,0.1); 
                }
                .btn-primary::after { content: ''; position: absolute; inset: 0; background: linear-gradient(180deg, rgba(255,255,255,0.2), transparent); pointer-events: none; }
                .btn-primary:hover { filter: brightness(1.15); box-shadow: 0 12px 32px rgba(124,58,237,0.5); transform: translateY(-2px); }
                
                /* Floating Dock Navigation */
                .floating-dock {
                    position: fixed; bottom: 24px; left: 50%; transform: translateX(-50%);
                    background: ${isDark ? 'rgba(15,23,42,0.85)' : 'rgba(255,255,255,0.9)'};
                    backdrop-filter: blur(24px); -webkit-backdrop-filter: blur(24px);
                    border: 1px solid ${isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)'};
                    border-radius: 99px; padding: 6px; display: flex; gap: 4px; z-index: 100;
                    box-shadow: ${isDark ? '0 20px 40px rgba(0,0,0,0.5)' : '0 10px 40px rgba(0,0,0,0.1)'};
                }
                .dock-item {
                    display: flex; align-items: center; justify-content: center; gap: 8px;
                    padding: 10px 20px; border-radius: 99px; font-size: 13px; font-weight: 700;
                    color: ${isDark ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.5)'};
                    cursor: pointer; transition: all 0.3s cubic-bezier(0.4,0,0.2,1);
                    position: relative; background: transparent; border: none;
                }
                .dock-item:hover { color: ${isDark ? 'white' : 'black'}; }
                .dock-item.active { color: ${isDark ? 'white' : 'black'}; }
                .dock-indicator {
                    position: absolute; inset: 0; border-radius: 99px; z-index: -1;
                    background: ${isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)'};
                    box-shadow: inset 0 1px 1px ${isDark ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,1)'};
                }

                .social-btn { 
                    background: ${isDark ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.02)'}; 
                    border: 1px solid ${isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)'}; 
                    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); 
                    display: flex; align-items: center; justify-content: space-between; position: relative; overflow: hidden; 
                    color: ${isDark ? 'white' : 'black'};
                }
                .social-btn:hover { 
                    background: ${isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)'}; 
                    border-color: ${isDark ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.1)'}; 
                    transform: translateY(-2px); box-shadow: 0 8px 24px rgba(0,0,0,0.1); 
                }

                .quick-btn { 
                    width: 48px; height: 48px; border-radius: 16px; 
                    background: ${isDark ? 'rgba(255,255,255,0.03)' : 'white'}; 
                    border: 1px solid ${isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.05)'}; 
                    display: flex; align-items: center; justify-content: center; font-size: 20px; transition: all 0.3s; 
                    box-shadow: 0 4px 12px rgba(0,0,0,0.05); 
                    color: ${isDark ? 'white' : 'black'};
                }
                .quick-btn:hover { transform: translateY(-4px); border-color: ${isDark ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.1)'}; box-shadow: 0 12px 24px rgba(0,0,0,0.1); }

                /* Cards */
                .product-card { background: ${isDark ? 'rgba(255,255,255,0.02)' : 'white'}; border: 1px solid ${isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)'}; border-radius: 20px; overflow: hidden; transition: all 0.3s; }
                .product-card:hover { transform: translateY(-4px); border-color: ${isDark ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.1)'}; box-shadow: 0 20px 40px rgba(0,0,0,0.1); }
                .service-card { background: ${isDark ? 'linear-gradient(135deg, rgba(124,58,237,0.04), rgba(109,40,217,0.02))' : 'white'}; border: 1px solid ${isDark ? 'rgba(124,58,237,0.15)' : 'rgba(124,58,237,0.2)'}; border-radius: 20px; overflow: hidden; transition: all 0.3s; }
                .service-card:hover { transform: translateY(-4px); border-color: rgba(124,58,237,0.3); box-shadow: 0 20px 40px rgba(124,58,237,0.15); }
                .store-section-label { font-size: 11px; font-weight: 800; letter-spacing: 0.1em; text-transform: uppercase; padding: 6px 12px; border-radius: 99px; margin-bottom: 16px; display: inline-flex; align-items: center; gap: 6px; box-shadow: 0 4px 12px rgba(0,0,0,0.1); }

                /* Sticky Header */
                .sticky-header { position: fixed; top: 0; left: 0; right: 0; z-index: 80; background: ${isDark ? 'rgba(3,7,18,0.75)' : 'rgba(255,255,255,0.85)'}; backdrop-filter: blur(24px); border-bottom: 1px solid ${isDark ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.05)'}; transition: all 0.3s; }
                
                /* Modals */
                .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.7); backdrop-filter: blur(12px); z-index: 100; display: flex; align-items: flex-end; justify-content: center; }
                @media (min-width: 640px) { .modal-overlay { align-items: center; } }
                .modal-sheet { background: ${isDark ? '#0b0f1a' : 'white'}; color: ${isDark ? 'white' : 'black'}; border: 1px solid ${isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)'}; box-shadow: 0 -20px 40px rgba(0,0,0,0.2); border-radius: 32px 32px 0 0; width: 100%; max-width: 480px; padding: 32px; max-height: 90vh; overflow-y: auto; }
                @media (min-width: 640px) { .modal-sheet { border-radius: 32px; box-shadow: 0 20px 60px rgba(0,0,0,0.2); } }
            `}</style>
            
            <div className="aurora-bg" />

            {/* Theme Toggle & PWA Button */}
            <div style={{ position: 'absolute', top: '16px', left: '16px', zIndex: 50, display: 'flex', gap: '12px' }}>
                <button onClick={() => setTheme(isDark ? 'light' : 'dark')} className="glass" style={{ width: '40px', height: '40px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', border: 'none', color: isDark ? 'white' : 'black', fontSize: '18px' }}>
                    {isDark ? <Sun className="inline-block w-5 h-5 mr-1 align-text-bottom" /> : <Moon className="inline-block w-5 h-5 mr-1 align-text-bottom" />}
                </button>
                {deferredPrompt && !isAuthenticated && (
                    <button onClick={installPWA} className="glass" style={{ background: 'rgba(16,185,129,0.1)', color: '#10b981', border: '1px solid rgba(16,185,129,0.2)', padding: '0 16px', borderRadius: '99px', fontSize: '12px', fontWeight: 700, cursor: 'pointer' }}>
                        ↓ Install App
                    </button>
                )}
            </div>

            {/* ── STICKY MINI HEADER ────────────────────────────────────── */}
            <AnimatePresence>
                {stickyVisible && (
                    <motion.div initial={{ y: '-100%', opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: '-100%', opacity: 0 }} transition={{ type: 'spring', stiffness: 400, damping: 30 }} className="sticky-header">
                        <div style={{ maxWidth: '480px', margin: '0 auto', padding: '10px 16px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'linear-gradient(135deg, #7c3aed, #db2777)', display: 'flex', alignItems: 'center', justifyItems: 'center', fontWeight: 900, fontSize: '13px', flexShrink: 0, overflow: 'hidden', border: '1px solid rgba(255,255,255,0.2)' }}>
                                {pd.avatar ? <img src={pd.avatar} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <span style={{ margin: 'auto'}}>{initials}</span>}
                            </div>
                            <div style={{ flex: 1, minWidth: 0 }}>
                                <div style={{ fontWeight: 800, fontSize: '14px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{profile.name}</div>
                                {pd.tagline && <div style={{ color: '#a78bfa', fontSize: '11px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{pd.tagline}</div>}
                            </div>
                            <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={handleSaveToNetwork} disabled={saveLoading} style={{ background: isConnected ? 'rgba(5,150,105,0.15)' : 'rgba(255,255,255,0.1)', border: isConnected ? '1px solid rgba(5,150,105,0.3)' : '1px solid rgba(255,255,255,0.15)', color: isConnected ? '#34d399' : 'white', padding: '7px 14px', borderRadius: '99px', fontSize: '12px', fontWeight: 700, cursor: 'pointer', flexShrink: 0 }}>
                                {saveLoading ? '…' : isConnected ? '✓ Connected' : '+ Connect'}
                            </motion.button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            <div style={{ position: 'relative', zIndex: 10 }}>
                {/* ── HEADER BAND ───────────────────────────────────────── */}
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1 }} className="h-64 md:h-72 relative overflow-hidden" style={{ background: coverPhoto ? 'transparent' : "linear-gradient(135deg, #0f172a, #312e81, #4c1d95)" }}>
                    {coverPhoto && (
                        <div className="absolute inset-0 cursor-pointer" onClick={() => setSelectedImage(coverPhoto || null)}>
                            <img src={coverPhoto} alt="Cover" className="w-full h-full object-cover" />
                        </div>
                    )}
                    {/* Light fade for seamless blend */}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#f8fafc] dark:from-[#030712] to-transparent pointer-events-none" />
                    
                    <div className="absolute bottom-4 right-6 text-xs text-slate-900/20 dark:text-white/20 font-mono tracking-widest pointer-events-none z-10">ARHILIKHA</div>
                    
                    {isAuthenticated && (
                        <Link href="/dashboard/network" className="absolute top-4 right-4 glass text-xs text-slate-900/80 dark:text-white/80 hover:text-slate-900 dark:hover:text-white px-4 py-2 rounded-full transition-all flex items-center gap-2 font-semibold z-10">
                            <span><Globe className="inline-block w-5 h-5 mr-1 align-text-bottom" /></span> My Network
                        </Link>
                    )}
                    {deferredPrompt && !isAuthenticated && (
                        <button onClick={installPWA} className="absolute top-4 left-4 glass bg-emerald-500/20 border-emerald-500/30 text-emerald-400 text-xs hover:bg-emerald-500/30 px-4 py-2 rounded-full transition-all flex items-center gap-2 font-bold shadow-lg shadow-emerald-500/10 z-10">
                            ↓ Install App
                        </button>
                    )}
                </motion.div>

                {/* ── PROFILE CARD ──────────────────────────────────────── */}
                <motion.div 
                    variants={stagger} initial="hidden" animate="visible" 
                    className="max-w-md mx-auto px-5 -mt-24 pb-24 relative z-10 pointer-events-none"
                    style={{ perspective: 1000 }}
                >
                    <motion.div
                        onMouseMove={handleMouseMove}
                        onMouseLeave={handleMouseLeave}
                        style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
                        className="pointer-events-none"
                    >

                        {/* Avatar */}
                        <motion.div 
                            variants={popIn} ref={avatarRef} 
                            className="mb-6 pointer-events-none"
                            style={{ transform: 'translateZ(30px)' }}
                        >
                            {/* Avatar & Name Row — Globe-style: avatar overlaps cover, name sits beside it below the cover line */}
                            <div className="flex flex-row items-start gap-5 mb-4">
                                <div className="relative shrink-0 mt-8 pointer-events-auto">
                                    <div className="avatar-ring" />
                                    {pd.avatar ? (
                                        <img 
                                            src={pd.avatar} 
                                            alt={profile.name} 
                                            className="w-28 h-28 rounded-[24px] object-cover border-2 border-slate-900/20 dark:border-white/20 shadow-2xl cursor-pointer relative z-10 bg-[#030712]" 
                                            onClick={() => setSelectedImage(pd.avatar || null)}
                                        />
                                    ) : (
                                        <div className="w-28 h-28 rounded-[24px] bg-gradient-to-br from-violet-500 to-fuchsia-600 flex items-center justify-center text-4xl font-black border-2 border-slate-900/20 dark:border-white/20 shadow-2xl relative z-10">
                                            {initials}
                                        </div>
                                    )}
                                    {profile.account_type === 'business' && (
                                        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.5, type: 'spring' }} className="absolute -bottom-2 -right-2 bg-gradient-to-r from-amber-500 to-orange-500 text-slate-900 dark:text-white text-[10px] font-extrabold px-2.5 py-1 rounded-full shadow-lg border border-slate-900/20 dark:border-white/20 z-20 tracking-wider">
                                            BIZ
                                        </motion.div>
                                    )}
                                </div>
                                
                                {/* Name pushed below the cover photo line (cover overlap = 96px = -mt-24) */}
                                <div className="flex flex-col mt-24 pointer-events-auto">
                                    <motion.h1 variants={fadeUp} className="text-[24px] md:text-[28px] font-black text-left flex items-center justify-start gap-2 text-transparent bg-clip-text bg-gradient-to-r from-amber-500 to-orange-500 tracking-tight leading-none mb-1">
                                        {profile.name}
                                        {profile.account_type === "business" && (
                                            <span className="text-blue-500 text-xl" title="Verified Business">
                                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5"><path fillRule="evenodd" d="M8.603 3.799A4.49 4.49 0 0112 2.25c1.357 0 2.573.6 3.397 1.549a4.49 4.49 0 013.498 1.307 4.491 4.491 0 011.307 3.497A4.49 4.49 0 0121.75 12a4.49 4.49 0 01-1.549 3.397 4.491 4.491 0 01-1.307 3.497 4.491 4.491 0 01-3.497 1.307A4.49 4.49 0 0112 21.75a4.49 4.49 0 01-3.397-1.549 4.49 4.49 0 01-3.498-1.306 4.491 4.491 0 01-1.307-3.498A4.49 4.49 0 012.25 12c0-1.357.6-2.573 1.549-3.397a4.49 4.49 0 011.307-3.497 4.49 4.49 0 013.497-1.307zm7.007 6.387a.75.75 0 10-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 00-1.06 1.06l2.25 2.25a.75.75 0 001.14-.094l3.75-5.25z" clipRule="evenodd" /></svg>
                                            </span>
                                        )}
                                    </motion.h1>
                                    {pd.tagline && <motion.p variants={fadeUp} className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-fuchsia-400 font-bold text-left text-[14px]">{pd.tagline}</motion.p>}
                                </div>
                            </div>

                            {(profile as any).parent_account && (
                                <motion.a variants={fadeUp} href={`/p/${(profile as any).parent_account.username}`} className="mb-3 inline-flex items-center gap-3 bg-slate-900/5 dark:bg-white/5 border border-slate-900/10 dark:border-white/10 hover:border-slate-900/20 dark:hover:border-white/20 hover:bg-slate-900/10 dark:hover:bg-white/10 px-4 py-2 rounded-2xl transition-all group pointer-events-auto">
                                    <span className="w-6 h-6 rounded-full bg-slate-900/10 dark:bg-white/10 flex items-center justify-center overflow-hidden shadow-inner group-hover:scale-110 transition-transform">
                                        {(profile as any).parent_account.avatar ? <img src={(profile as any).parent_account.avatar} className="w-full h-full object-cover" /> : <Building className="inline-block w-5 h-5 mr-1 align-text-bottom" />}
                                    </span>
                                    <div className="text-left leading-tight">
                                        <div className="text-[10px] font-bold text-slate-900/80 dark:text-white/40 uppercase tracking-wider">Representing</div>
                                        <div className="text-[14px] font-semibold text-slate-900/90 dark:text-white/90 group-hover:text-slate-900 dark:hover:text-white transition-colors">{(profile as any).parent_account.name}</div>
                                    </div>
                                    <span className="text-slate-900/20 dark:text-white/20 group-hover:text-slate-900/80 dark:hover:text-slate-900 dark:hover:text-white/40 transition-colors ml-1">›</span>
                                </motion.a>
                            )}
                            
                            {pd.bio && <motion.p variants={fadeUp} className="italic text-slate-900/90 dark:text-white/90 text-[14px] font-medium text-center mt-3 w-full max-w-full leading-relaxed tracking-wide antialiased pointer-events-auto">{pd.bio}</motion.p>}

                            {/* Quick contact icons */}
                            <motion.div variants={fadeUp} className="flex gap-4 mt-5 justify-center pointer-events-auto">
                                {pd.phone && <motion.a whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} href={`tel:${pd.phone}`} className="quick-btn shadow-lg" title="Call"><Phone className="inline-block w-5 h-5 mr-1 align-text-bottom" /></motion.a>}
                                {pd.phone && <motion.a whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} href={`sms:${pd.phone}`} className="quick-btn shadow-lg" title="Text"><MessageCircle className="inline-block w-5 h-5 mr-1 align-text-bottom" /></motion.a>}
                                {pd.email && <motion.a whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} href={`mailto:${pd.email}`} className="quick-btn shadow-lg" title="Email"><Mail className="inline-block w-5 h-5 mr-1 align-text-bottom" /></motion.a>}
                            </motion.div>
                    </motion.div>

                    {/* ── PRIMARY ACTIONS ───────────────────────────────────── */}
                    <motion.div variants={fadeUp} className="flex gap-3 mb-4 pointer-events-auto">
                        <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={handleSaveToNetwork} disabled={saveLoading}
                            className={`flex-1 flex items-center justify-center gap-2 py-4 rounded-2xl font-bold text-[15px] disabled:opacity-60 transition-all ${isConnected ? "btn-connected" : "bg-white text-gray-900 shadow-[0_8px_24px_rgba(255,255,255,0.2)]"}`}>
                            {saveLoading ? <span className="w-5 h-5 border-2 border-gray-900/30 border-t-gray-900 rounded-full animate-spin" /> : isConnected ? <><span>✓</span> In Network</> : <><span><User className="inline-block w-5 h-5 mr-1 align-text-bottom" /></span> Save to Contacts</>}
                        </motion.button>
                    </motion.div>

                    {/* Secondary row */}
                    {profile.payment_details.length > 0 && (
                        <motion.div variants={fadeUp} className="flex gap-3 mb-6 pointer-events-auto">
                            <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={() => setPayOpen(true)} className="flex-1 flex items-center justify-center gap-2 py-3.5 rounded-2xl font-bold text-[14px] glass hover:bg-slate-900/10 dark:hover:bg-white/10 transition-all">
                                <CreditCard className="inline-block w-5 h-5 mr-1 align-text-bottom" /> Pay / Transfer
                            </motion.button>
                        </motion.div>
                    )}

                    {/* ── BOOKING LINK ──────────────────────────────────────── */}
                    {pd.calendly_url && (
                        <motion.div variants={fadeUp} className="pointer-events-auto">
                            <motion.a whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} href={pd.calendly_url} target="_blank" rel="noopener noreferrer" className="block w-full text-slate-900 dark:text-white font-bold py-4 rounded-2xl text-center mb-6 btn-primary text-[15px]">
                                <Calendar className="inline-block w-5 h-5 mr-1 align-text-bottom" /> Book a Meeting
                            </motion.a>
                        </motion.div>
                    )}
                    </motion.div>



                    {/* ── TAB CONTENT ───────────────────────────────────────── */}
                    <AnimatePresence mode="wait">
                        <motion.div key={activeTab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.2 }} className="pointer-events-auto">
                            
                            {activeTab === "profile" && (
                                <div className="space-y-6">
                                    {/* Business Location & Hours */}
                                    {(pd.address || pd.business_hours) && (
                                        <div className="glass-panel rounded-[24px] p-6">
                                            <div className="inline-block bg-slate-900/10 dark:bg-white/10 text-slate-900/80 dark:text-white/80 text-[11px] font-extrabold uppercase tracking-[0.15em] px-3 py-1.5 rounded-lg mb-4 shadow-sm">Info</div>
                                            <div className="space-y-4">
                                                {pd.address && (
                                                    <div className="flex items-start gap-4">
                                                        <div className="text-xl bg-slate-900/5 dark:bg-white/5 w-10 h-10 flex items-center justify-center rounded-xl flex-shrink-0"><MapPin className="inline-block w-5 h-5 mr-1 align-text-bottom" /></div>
                                                        <div>
                                                            <div className="text-[12px] text-slate-900/70 dark:text-white/50 font-bold uppercase tracking-wider mb-0.5">Address</div>
                                                            <div className="text-[14px] text-slate-900/90 dark:text-white/90 font-medium leading-tight">{pd.address}</div>
                                                        </div>
                                                    </div>
                                                )}
                                                {pd.business_hours && (
                                                    <div className="flex items-start gap-4">
                                                        <div className="text-xl bg-slate-900/5 dark:bg-white/5 w-10 h-10 flex items-center justify-center rounded-xl flex-shrink-0"><Clock className="inline-block w-5 h-5 mr-1 align-text-bottom" /></div>
                                                        <div>
                                                            <div className="text-[12px] text-slate-900/70 dark:text-white/50 font-bold uppercase tracking-wider mb-0.5">Hours</div>
                                                            <div className="text-[14px] text-slate-900/90 dark:text-white/90 font-medium leading-tight">{pd.business_hours}</div>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    )}

                                     {/* Lead Capture (Business only) */}
                                    {profile.account_type === "business" && (
                                        <div className="glass-panel rounded-[24px] p-6 text-center relative overflow-hidden group">
                                            <div className="absolute inset-0 bg-gradient-to-br from-amber-500/10 to-orange-500/10 opacity-50 group-hover:opacity-100 transition-opacity" />
                                            <div className="text-3xl mb-3 relative z-10"><Handshake className="inline-block w-5 h-5 mr-1 align-text-bottom" /></div>
                                            <h3 className="font-bold mb-1.5 text-lg relative z-10">
                                                { (profile as any).parent_account 
                                                    ? `Connect with ${(profile as any).parent_account.name}` 
                                                    : `Connect with ${profile.name.split(' ')[0]}` 
                                                }
                                            </h3>
                                            <p className="text-slate-900/70 dark:text-white/50 text-[13px] mb-5 relative z-10">
                                                { (profile as any).parent_account 
                                                    ? `Leave your details for ${(profile as any).parent_account.name} via ${profile.name.split(' ')[0]}.`
                                                    : "Leave your details and they'll reach out to you."
                                                }
                                            </p>
                                            <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={() => setLeadOpen(true)} className="w-full bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-900 dark:text-white py-3.5 rounded-xl font-bold text-[14px] transition-all shadow-[0_8px_24px_rgba(245,158,11,0.25)] relative z-10">
                                                Send Your Contact →
                                            </motion.button>
                                        </div>
                                    )}

                                    {/* Social Links */}
                                    {pd.socials && pd.socials.length > 0 && (
                                        <div>
                                            <div className="inline-block bg-slate-900/10 dark:bg-white/10 text-slate-900/80 dark:text-white/80 text-[11px] font-extrabold uppercase tracking-[0.15em] px-3 py-1.5 rounded-lg mb-4 shadow-sm">Links</div>
                                            <div className="flex flex-col gap-3">
                                                {pd.socials.map((s: any, i: number) => (
                                                    <motion.a whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} key={i} href={s.url} target="_blank" rel="noopener noreferrer" className="social-btn px-5 py-4 rounded-[20px] font-semibold text-[15px]">
                                                        <div className="flex items-center gap-3">
                                                            <span className="text-[22px] bg-slate-900/5 dark:bg-white/5 w-10 h-10 rounded-xl flex items-center justify-center border border-slate-900/5 dark:border-white/5 shadow-inner">{socialIcons[s.platform.toLowerCase()] || <LinkIcon className="inline-block w-5 h-5 mr-1 align-text-bottom" />}</span>
                                                            <span className="capitalize text-slate-900/90 dark:text-white/90">{s.platform}</span>
                                                        </div>
                                                        <span className="text-slate-900/20 dark:text-white/20 font-bold text-lg">›</span>
                                                    </motion.a>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {(!pd.socials?.length && !pd.email && !pd.phone && !pd.website) && (
                                        <div className="text-center py-12 glass rounded-[24px]">
                                            <div className="text-4xl mb-3"><Sprout className="inline-block w-5 h-5 mr-1 align-text-bottom" /></div>
                                            <div className="text-slate-900/80 dark:text-white/40 text-[15px] font-medium">This profile is still being set up.</div>
                                        </div>
                                    )}
                                </div>
                            )}

                            {activeTab === "store" && (
                                <div className="space-y-8">
                                    {!hasStore ? (
                                        <div className="text-center py-12 glass rounded-[24px]">
                                            <div className="text-5xl mb-4"><ShoppingBag className="inline-block w-5 h-5 mr-1 align-text-bottom" /></div>
                                            <p className="text-slate-900/80 dark:text-white/40 text-[15px] font-medium">No listings yet. Check back soon!</p>
                                        </div>
                                    ) : (
                                        <>
                                            {/* Products Preview */}
                                            {featuredProducts.length > 0 && (
                                                <div>
                                                    <div className="mb-4">
                                                        <span className="store-section-label" style={{ background: 'rgba(5,150,105,0.15)', color: '#34d399', border: '1px solid rgba(5,150,105,0.3)' }}>
                                                            <ShoppingBag className="inline-block w-5 h-5 mr-1 align-text-bottom" /> Featured Products
                                                        </span>
                                                    </div>
                                                    <div className="flex flex-col gap-4">
                                                        {featuredProducts.map((product: any) => (
                                                            <Link href={`/p/${profile.username}/store`} key={product.id} className="block no-underline">
                                                                <motion.div whileHover={{ y: -4 }} className="product-card group relative cursor-pointer">
                                                                    <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                                                                    {product.image_path && (
                                                                        <div className="h-48 overflow-hidden relative">
                                                                            <img src={`/storage/${product.image_path}`} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                                                                            <div className="absolute inset-0 bg-gradient-to-t from-[#030712] via-transparent to-transparent opacity-80" />
                                                                        </div>
                                                                    )}
                                                                    <div className="p-5 relative z-10">
                                                                        <div className="flex justify-between items-start gap-3 mb-2">
                                                                            <h3 className="font-bold text-[17px] leading-tight group-hover:text-emerald-300 transition-colors">{product.name}</h3>
                                                                            <div className="bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 px-3 py-1.5 rounded-xl font-black text-[14px] whitespace-nowrap shadow-sm">
                                                                                {product.is_price_variable ? "Custom Quote" : `₱${Number(product.price).toLocaleString()}`}
                                                                            </div>
                                                                        </div>
                                                                        {product.description && <p className="text-slate-900/70 dark:text-white/50 text-[13px] leading-relaxed">{product.description}</p>}
                                                                    </div>
                                                                </motion.div>
                                                            </Link>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}

                                            {/* Services Preview */}
                                            {featuredServices.length > 0 && (
                                                <div>
                                                    <div className="mb-4">
                                                        <span className="store-section-label" style={{ background: 'rgba(124,58,237,0.15)', color: '#a78bfa', border: '1px solid rgba(124,58,237,0.3)' }}>
                                                            <Target className="inline-block w-5 h-5 mr-1 align-text-bottom" /> Featured Services
                                                        </span>
                                                    </div>
                                                    <div className="flex flex-col gap-4">
                                                        {featuredServices.map((product: any) => (
                                                            <Link href={`/p/${profile.username}/store`} key={product.id} className="block no-underline">
                                                                <motion.div whileHover={{ y: -4 }} className="service-card group relative cursor-pointer">
                                                                    <div className="absolute inset-0 bg-gradient-to-br from-violet-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                                                                    {product.image_path && (
                                                                        <div className="h-40 overflow-hidden relative">
                                                                            <img src={`/storage/${product.image_path}`} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                                                                            <div className="absolute inset-0 bg-gradient-to-t from-[#030712] via-transparent to-transparent opacity-80" />
                                                                        </div>
                                                                    )}
                                                                    <div className="p-5 relative z-10">
                                                                        <div className="flex justify-between items-start gap-3 mb-2">
                                                                            <h3 className="font-bold text-[17px] leading-tight group-hover:text-violet-300 transition-colors">{product.name}</h3>
                                                                            <div className="bg-violet-500/15 text-violet-400 border border-violet-500/30 px-3 py-1.5 rounded-xl font-black text-[14px] text-right shadow-sm">
                                                                                {product.is_price_variable ? (
                                                                                    "Custom Quote"
                                                                                ) : (
                                                                                    <>
                                                                                        <div className="text-[9px] font-bold opacity-70 uppercase tracking-wider mb-0.5">Starting at</div>
                                                                                        {"₱"}{Number(product.price).toLocaleString()}
                                                                                    </>
                                                                                )}
                                                                            </div>
                                                                        </div>
                                                                        {product.service_delivery && (
                                                                            <div className="flex items-center gap-1.5 text-[12px] text-violet-400 font-bold mb-2 bg-violet-500/10 inline-flex px-2.5 py-1 rounded-lg">
                                                                                <span>⏱</span> {product.service_delivery}
                                                                            </div>
                                                                        )}
                                                                        {product.description && <p className="text-slate-900/70 dark:text-white/50 text-[13px] leading-relaxed">{product.description}</p>}
                                                                    </div>
                                                                </motion.div>
                                                            </Link>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}
                                            
                                            {products.length > 0 && (profile as any).nfc_active && (
                                                <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className="mt-8">
                                                    <Link href={`/p/${profile.username}/store`} className="block w-full text-center bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-900 dark:text-white font-bold py-4 rounded-2xl transition-all text-[15px] shadow-[0_8px_24px_rgba(245,158,11,0.25)]">
                                                        View Full Store ({products.length}) →
                                                    </Link>
                                                </motion.div>
                                            )}
                                        </>
                                    )}
                                </div>
                            )}
                        </motion.div>
                    </AnimatePresence>

                    <div className="mt-14 flex flex-col items-center gap-6 pointer-events-auto">
                        <motion.button 
                            whileHover={{ scale: 1.05 }} 
                            whileTap={{ scale: 0.95 }}
                            onClick={() => window.location.href = isAuthenticated ? '/dashboard/card-orders' : "/register?redirect=/dashboard/card-orders"}
                            className="bg-gradient-to-r from-violet-500 to-fuchsia-600 text-white font-bold px-8 py-3.5 rounded-full text-[15px] shadow-[0_10px_30px_rgba(124,58,237,0.3)] hover:shadow-[0_10px_40px_rgba(124,58,237,0.5)] transition-all border border-white/10"
                        >
                            <Sparkles className="inline-block w-5 h-5 mr-1 align-text-bottom" /> Get Your Own Card
                        </motion.button>

                        <a href="/" className="inline-block bg-slate-900/5 dark:bg-white/5 px-4 py-2 rounded-full text-slate-900/30 dark:text-white/30 text-[11px] font-bold uppercase tracking-widest hover:text-slate-900/80 dark:hover:text-slate-900 dark:hover:text-white/60 hover:bg-slate-900/10 dark:hover:bg-white/10 transition-colors">Powered by ArhiLikha</a>
                    </div>
                </motion.div>
            </div>

            {/* ── FLOATING DOCK NAVIGATION ──────────────────────────── */}
            <motion.div initial={{ y: 100, opacity: 0, x: '-50%' }} animate={{ y: 0, opacity: 1, x: '-50%' }} transition={{ delay: 0.5, type: "spring", damping: 20 }} className="floating-dock">
                <button className={`dock-item ${activeTab === 'profile' ? 'active' : ''}`} onClick={() => setActiveTab('profile')}>
                    <span style={{ fontSize: '18px' }}><User className="inline-block w-5 h-5 mr-1 align-text-bottom" /></span>
                    {activeTab === 'profile' && <span>Profile</span>}
                    {activeTab === 'profile' && <motion.div layoutId="dock-indicator" className="dock-indicator" transition={{ type: 'spring', stiffness: 400, damping: 30 }} />}
                </button>
                {(profile as any).nfc_active && (
                    <button className={`dock-item ${activeTab === 'store' ? 'active' : ''}`} onClick={() => setActiveTab('store')}>
                        <span style={{ fontSize: '18px' }}><ShoppingBag className="inline-block w-5 h-5 mr-1 align-text-bottom" /></span>
                        {activeTab === 'store' && <span>Store {hasStore && <span className="bg-slate-900/20 dark:bg-white/20 text-[10px] px-1.5 py-0.5 rounded-full ml-1">{products.length}</span>}</span>}
                        {activeTab === 'store' && <motion.div layoutId="dock-indicator" className="dock-indicator" transition={{ type: 'spring', stiffness: 400, damping: 30 }} />}
                    </button>
                )}
                {(profile as any).nfc_active && (
                    <button className={`dock-item ${activeTab === 'portfolio' ? 'active' : ''}`} onClick={() => window.location.href = `/p/${profile.username}/portfolio`}>
                        <span style={{ fontSize: '18px' }}><FolderOpen className="inline-block w-5 h-5 mr-1 align-text-bottom" /></span>
                        {activeTab === 'portfolio' && <span>Portfolio</span>}
                        {activeTab === 'portfolio' && <motion.div layoutId="dock-indicator" className="dock-indicator" transition={{ type: 'spring', stiffness: 400, damping: 30 }} />}
                    </button>
                )}
            </motion.div>

            {/* ── TOAST ─────────────────────────────────────────────────── */}
            <AnimatePresence>
                {saveToast && (
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }} className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50">
                        <div className="glass text-slate-900 dark:text-white text-[14px] font-bold px-6 py-3.5 rounded-full shadow-2xl whitespace-nowrap flex items-center gap-2 border-slate-900/20 dark:border-white/20">
                            {saveToast}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* ── GUEST SAVE MODAL ──────────────────────────────────────── */}
            <AnimatePresence>
                {guestSaveOpen && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="modal-overlay" onClick={() => setGuestSaveOpen(false)}>
                        <motion.div initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: "spring", damping: 25, stiffness: 300 }} className="modal-sheet text-center" onClick={e => e.stopPropagation()}>
                            <button onClick={() => setGuestSaveOpen(false)} className="absolute top-6 right-6 w-8 h-8 rounded-full bg-slate-900/10 dark:bg-white/10 flex items-center justify-center text-sm hover:bg-slate-900/20 dark:hover:bg-white/20 transition-all">✕</button>
                            <div className="w-20 h-20 rounded-[24px] bg-gradient-to-br from-violet-500 to-purple-700 flex items-center justify-center text-4xl mx-auto mb-6 shadow-[0_12px_40px_rgba(124,58,237,0.3)]"><Globe className="inline-block w-5 h-5 mr-1 align-text-bottom" /></div>
                            <h2 className="text-[24px] font-black mb-2 text-slate-900 dark:text-white">Save Profiles Forever</h2>
                            <p className="text-slate-900/70 dark:text-white/50 text-[14px] leading-relaxed mb-8 max-w-xs mx-auto">Create a free ArhiLikha account to build your personal digital address book.</p>
                            <div className="glass rounded-[24px] p-5 mb-8 text-left space-y-4">
                                {[{ icon: <Smartphone className="inline-block w-5 h-5 mr-1 align-text-bottom" />, text: "Save unlimited NFC profiles" }, { icon: <Search className="inline-block w-5 h-5 mr-1 align-text-bottom" />, text: "Browse your network anytime" }, { icon: <Unlock className="inline-block w-5 h-5 mr-1 align-text-bottom" />, text: "100% free to connect and save" }].map(({ icon, text }) => (
                                    <div key={text} className="flex items-center gap-4 text-[14px] font-semibold text-slate-900/80 dark:text-white/80"><span className="text-xl bg-slate-900/5 dark:bg-white/5 w-10 h-10 flex items-center justify-center rounded-xl">{icon}</span><span>{text}</span></div>
                                ))}
                            </div>
                            <div className="space-y-3">
                                <Link href={`/register?redirect=/p/${profile.username}`} className="block w-full btn-primary py-4 rounded-2xl font-bold text-slate-900 dark:text-white text-[15px]">Create Free Account →</Link>
                                <Link href={`/login?redirect=/p/${profile.username}`} className="block w-full bg-slate-900/5 dark:bg-white/5 py-4 rounded-2xl text-slate-900/70 dark:text-white/70 hover:text-slate-900 dark:hover:text-white hover:bg-slate-900/10 dark:hover:bg-white/10 text-[15px] font-bold transition-all">I already have an account</Link>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* ── PAY MODAL ─────────────────────────────────────────────── */}
            <AnimatePresence>
                {payOpen && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="modal-overlay" onClick={() => { setPayOpen(false); setSelectedQr(null); }}>
                        <motion.div initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: "spring", damping: 25, stiffness: 300 }} className="modal-sheet" onClick={e => e.stopPropagation()}>
                            <div className="flex items-center justify-between mb-6">
                                <h2 className="text-[22px] font-black"><CreditCard className="inline-block w-5 h-5 mr-1 align-text-bottom" /> Pay / Transfer</h2>
                                <button onClick={() => { setPayOpen(false); setSelectedQr(null); }} className="w-8 h-8 rounded-full bg-slate-900/10 dark:bg-white/10 flex items-center justify-center text-sm hover:bg-slate-900/20 dark:hover:bg-white/20 transition-all">✕</button>
                            </div>
                            <p className="text-slate-900/70 dark:text-white/50 text-[14px] mb-6 font-medium">Select a payment method to view the QR code.</p>
                            <div className="space-y-3 mb-6">
                                {profile.payment_details.map(pm => (
                                    <button key={pm.id} onClick={() => setSelectedQr(selectedQr?.id === pm.id ? null : pm)}
                                        className={`w-full flex items-center gap-4 p-4 rounded-[20px] text-left transition-all border ${selectedQr?.id === pm.id ? 'bg-violet-500/15 border-violet-500/40 shadow-lg' : 'bg-slate-900/5 dark:bg-white/5 border-slate-900/10 dark:border-white/10 hover:bg-slate-900/10 dark:hover:bg-white/10'}`}>
                                        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-violet-500 to-fuchsia-600 flex items-center justify-center text-xl font-bold flex-shrink-0 shadow-inner">{pm.bank_name?.[0] || <CreditCard className="inline-block w-5 h-5 mr-1 align-text-bottom" />}</div>
                                        <div className="flex-1 min-w-0">
                                            <div className="font-bold text-[15px] text-slate-900 dark:text-white">{pm.label}</div>
                                            <div className="text-slate-900/70 dark:text-white/50 text-[13px] font-medium">{pm.bank_name}{pm.account_number ? ` · ${pm.account_number}` : ''}</div>
                                        </div>
                                        <div className={`text-violet-400 text-sm transition-transform duration-300 ${selectedQr?.id === pm.id ? 'rotate-90' : ''}`}>▶</div>
                                    </button>
                                ))}
                            </div>
                            <AnimatePresence>
                                {selectedQr?.qr_image_url && (
                                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                                        <div className="text-center bg-white rounded-[24px] p-6 mb-4 shadow-xl mt-4">
                                            <img src={selectedQr.qr_image_url} alt={`${selectedQr.label} QR`} className="w-full max-w-[280px] h-auto mx-auto object-contain rounded-xl shadow-sm" />
                                            <p className="text-gray-800 text-[16px] mt-4 font-black">{selectedQr.bank_name}</p>
                                            {selectedQr.account_number && <p className="text-gray-500 text-[14px] font-bold">{selectedQr.account_number}</p>}
                                            <a 
                                                href={selectedQr.qr_image_url} 
                                                download={`${selectedQr.bank_name}-QR.png`}
                                                target="_blank" 
                                                rel="noopener noreferrer" 
                                                className="mt-4 inline-flex items-center justify-center gap-2 bg-violet-50 text-violet-600 hover:bg-violet-100 border border-violet-100 px-5 py-2.5 rounded-full font-bold text-[14px] transition-all"
                                            >
                                                <span><Download className="inline-block w-5 h-5 mr-1 align-text-bottom" /></span> Download QR
                                            </a>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* ── LEAD MODAL ────────────────────────────────────────────── */}
            <AnimatePresence>
                {leadOpen && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="modal-overlay" onClick={() => setLeadOpen(false)}>
                        <motion.div initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ type: "spring", damping: 25, stiffness: 300 }} className="modal-sheet" onClick={e => e.stopPropagation()}>
                            <div className="flex items-center justify-between mb-6">
                                <h2 className="text-[22px] font-black"><Handshake className="inline-block w-5 h-5 mr-1 align-text-bottom" /> Share Contact</h2>
                                <button onClick={() => setLeadOpen(false)} className="w-8 h-8 rounded-full bg-slate-900/10 dark:bg-white/10 flex items-center justify-center text-sm hover:bg-slate-900/20 dark:hover:bg-white/20 transition-all">✕</button>
                            </div>
                            {leadSuccess ? (
                                <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-10">
                                    <div className="text-6xl mb-5"><PartyPopper className="inline-block w-5 h-5 mr-1 align-text-bottom" /></div>
                                    <h3 className="text-[24px] font-black mb-2">Contact Sent!</h3>
                                    <p className="text-slate-900/70 dark:text-white/50 text-[15px]">{profile.name.split(' ')[0]} will be in touch soon.</p>
                                    <button onClick={() => setLeadOpen(false)} className="mt-8 btn-primary w-full py-4 rounded-2xl text-[15px] font-bold text-slate-900 dark:text-white shadow-lg">Done</button>
                                </motion.div>
                            ) : (
                                <form onSubmit={submitLead} className="space-y-4">
                                    {[{ label: 'Full Name *', type: 'text', key: 'lead_name', placeholder: 'Your full name', required: true }, { label: 'Email Address *', type: 'email', key: 'lead_email', placeholder: 'your@email.com', required: true }, { label: 'Phone Number', type: 'tel', key: 'lead_phone', placeholder: '+63 9xx xxx xxxx', required: false }].map(f => (
                                        <div key={f.key}>
                                            <label className="text-[11px] text-slate-900/80 dark:text-white/40 font-bold uppercase tracking-widest block mb-1.5">{f.label}</label>
                                            <input type={f.type} required={f.required} placeholder={f.placeholder} value={(leadForm as any)[f.key]} onChange={e => setLeadForm({ ...leadForm, [f.key]: e.target.value })} className="w-full bg-slate-900/5 dark:bg-white/5 border border-slate-900/10 dark:border-white/10 rounded-2xl px-4 py-3.5 text-[15px] font-medium focus:outline-none focus:border-violet-500 focus:bg-white/10 text-slate-900 dark:text-white placeholder-white/20 transition-colors shadow-inner" />
                                        </div>
                                    ))}
                                    <div>
                                        <label className="text-[11px] text-slate-900/80 dark:text-white/40 font-bold uppercase tracking-widest block mb-1.5">Message</label>
                                        <textarea rows={3} placeholder="Hi, I'd love to connect..." value={leadForm.message} onChange={e => setLeadForm({ ...leadForm, message: e.target.value })} className="w-full bg-slate-900/5 dark:bg-white/5 border border-slate-900/10 dark:border-white/10 rounded-2xl px-4 py-3.5 text-[15px] font-medium focus:outline-none focus:border-violet-500 focus:bg-white/10 text-slate-900 dark:text-white placeholder-white/20 transition-colors resize-none shadow-inner" />
                                    </div>
                                    {leadError && <p className="text-rose-400 text-sm font-semibold">{leadError}</p>}
                                    <button type="submit" disabled={leadLoading} className="w-full btn-primary py-4 mt-2 rounded-2xl font-bold text-[15px] text-slate-900 dark:text-white disabled:opacity-50 flex items-center justify-center gap-2 shadow-lg">
                                        {leadLoading ? <><span className="w-5 h-5 border-2 border-slate-900/30 dark:border-white/30 border-t-white rounded-full animate-spin" /> Sending…</> : 'Send Contact →'}
                                    </button>
                                </form>
                            )}
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
            
            {/* ── FULL SCREEN IMAGE VIEWER ─────────────────────────── */}
            <AnimatePresence>
                {selectedImage && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/95 z-[9999] flex items-center justify-center p-4 backdrop-blur-sm" onClick={() => setSelectedImage(null)}>
                        <button className="absolute top-6 right-6 text-slate-900 dark:text-white bg-slate-900/10 dark:bg-white/10 hover:bg-slate-900/20 dark:hover:bg-white/20 rounded-full w-12 h-12 flex items-center justify-center text-xl transition-all" onClick={() => setSelectedImage(null)}>✕</button>
                        <motion.img initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} transition={{ type: 'spring', damping: 25, stiffness: 300 }} src={selectedImage} className="max-w-full max-h-full object-contain rounded-2xl shadow-2xl" onClick={(e) => e.stopPropagation()} />
                    </motion.div>
                )}
            </AnimatePresence>
            </div>
    );
}
