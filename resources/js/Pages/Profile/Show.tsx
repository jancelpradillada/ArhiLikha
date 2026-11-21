import { Head, Link, usePage, router } from '@inertiajs/react';
import { useState, useEffect, useRef } from 'react';
import { PublicProfile, PaymentMethod, PageProps } from '@/types';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    Link as LinkIcon, MessageCircle, Camera, Globe, Code, Video, Music, Mail, Sun, Moon, 
    Building, Phone, User, UserPlus, CreditCard, Calendar, MapPin, Clock, Handshake, 
    Sprout, ShoppingBag, Target, Sparkles, FolderOpen, Smartphone, Search, Unlock, 
    Download, PartyPopper, Check, ArrowRight, ShieldCheck, ChevronRight 
} from "lucide-react";
import PublicCardPromoModal from '@/Components/PublicCardPromoModal';
import NfcTapBadge from '@/Components/NfcTapBadge';

interface ProfileShowProps {
    profile: PublicProfile;
}

const socialIcons: Record<string, React.ReactNode> = {
    facebook: (
        <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="12" fill="#1877F2" />
            <path d="M15.14 12.67l.45-2.93h-2.81v-1.9c0-.8.39-1.58 1.65-1.58h1.28V3.77s-1.16-.2-2.27-.2c-2.31 0-3.83 1.4-3.83 3.94v2.23H7.05v2.93h2.57V20c.52.08 1.05.12 1.59.12.54 0 1.07-.04 1.59-.12v-7.33h2.34z" fill="#FFFFFF" />
        </svg>
    ),
    fb: (
        <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="12" fill="#1877F2" />
            <path d="M15.14 12.67l.45-2.93h-2.81v-1.9c0-.8.39-1.58 1.65-1.58h1.28V3.77s-1.16-.2-2.27-.2c-2.31 0-3.83 1.4-3.83 3.94v2.23H7.05v2.93h2.57V20c.52.08 1.05.12 1.59.12.54 0 1.07-.04 1.59-.12v-7.33h2.34z" fill="#FFFFFF" />
        </svg>
    ),
    instagram: (
        <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none">
            <defs>
                <linearGradient id="igGradient" x1="0%" y1="100%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#f09433" />
                    <stop offset="25%" stopColor="#e6683c" />
                    <stop offset="50%" stopColor="#dc2743" />
                    <stop offset="75%" stopColor="#cc2366" />
                    <stop offset="100%" stopColor="#bc1888" />
                </linearGradient>
            </defs>
            <rect width="22" height="22" x="1" y="1" rx="6" fill="url(#igGradient)" />
            <rect width="13" height="13" x="5.5" y="5.5" rx="3.5" stroke="#FFFFFF" strokeWidth="1.8" fill="none" />
            <circle cx="12" cy="12" r="3.2" stroke="#FFFFFF" strokeWidth="1.8" fill="none" />
            <circle cx="15.8" cy="8.2" r="0.9" fill="#FFFFFF" />
        </svg>
    ),
    ig: (
        <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none">
            <defs>
                <linearGradient id="igGradient2" x1="0%" y1="100%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#f09433" />
                    <stop offset="25%" stopColor="#e6683c" />
                    <stop offset="50%" stopColor="#dc2743" />
                    <stop offset="75%" stopColor="#cc2366" />
                    <stop offset="100%" stopColor="#bc1888" />
                </linearGradient>
            </defs>
            <rect width="22" height="22" x="1" y="1" rx="6" fill="url(#igGradient2)" />
            <rect width="13" height="13" x="5.5" y="5.5" rx="3.5" stroke="#FFFFFF" strokeWidth="1.8" fill="none" />
            <circle cx="12" cy="12" r="3.2" stroke="#FFFFFF" strokeWidth="1.8" fill="none" />
            <circle cx="15.8" cy="8.2" r="0.9" fill="#FFFFFF" />
        </svg>
    ),
    linkedin: (
        <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none">
            <rect width="22" height="22" x="1" y="1" rx="5" fill="#0A66C2"/>
            <path d="M7.1 18H4.2V9.3h2.9V18zM5.65 8.1c-.95 0-1.7-.75-1.7-1.7s.75-1.7 1.7-1.7 1.7.75 1.7 1.7-.75 1.7-1.7 1.7zM18.8 18H15.9v-4.6c0-1.1 0-2.5-1.5-2.5s-1.8 1.2-1.8 2.4V18H9.7V9.3h2.8v1.3h.04c.4-.7 1.3-1.5 2.7-1.5 2.9 0 3.4 1.9 3.4 4.4V18z" fill="#FFFFFF"/>
        </svg>
    ),
    li: (
        <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none">
            <rect width="22" height="22" x="1" y="1" rx="5" fill="#0A66C2"/>
            <path d="M7.1 18H4.2V9.3h2.9V18zM5.65 8.1c-.95 0-1.7-.75-1.7-1.7s.75-1.7 1.7-1.7 1.7.75 1.7 1.7-.75 1.7-1.7 1.7zM18.8 18H15.9v-4.6c0-1.1 0-2.5-1.5-2.5s-1.8 1.2-1.8 2.4V18H9.7V9.3h2.8v1.3h.04c.4-.7 1.3-1.5 2.7-1.5 2.9 0 3.4 1.9 3.4 4.4V18z" fill="#FFFFFF"/>
        </svg>
    ),
    twitter: (
        <svg className="w-4 h-4 text-slate-900 dark:text-white shrink-0" viewBox="0 0 24 24" fill="currentColor">
            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
        </svg>
    ),
    x: (
        <svg className="w-4 h-4 text-slate-900 dark:text-white shrink-0" viewBox="0 0 24 24" fill="currentColor">
            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
        </svg>
    ),
    youtube: (
        <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none">
            <rect width="22" height="16" x="1" y="4" rx="4" fill="#FF0000"/>
            <polygon points="10,8 16,12 10,16" fill="#FFFFFF"/>
        </svg>
    ),
    yt: (
        <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none">
            <rect width="22" height="16" x="1" y="4" rx="4" fill="#FF0000"/>
            <polygon points="10,8 16,12 10,16" fill="#FFFFFF"/>
        </svg>
    ),
    tiktok: (
        <svg className="w-4 h-4 text-slate-900 dark:text-white shrink-0" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.24 1.07-.14 1.61.24 1.64 1.82 2.89 3.5 2.73 1.39-.07 2.64-.99 3.04-2.31.25-.74.28-1.54.27-2.31V.02h-.03z"/>
        </svg>
    ),
    github: (
        <svg className="w-4 h-4 text-slate-900 dark:text-white shrink-0" viewBox="0 0 24 24" fill="currentColor">
            <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"/>
        </svg>
    ),
    gh: (
        <svg className="w-4 h-4 text-slate-900 dark:text-white shrink-0" viewBox="0 0 24 24" fill="currentColor">
            <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"/>
        </svg>
    ),
    whatsapp: (
        <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="12" fill="#25D366" />
            <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.711 2.598 2.669-.699c.969.54 1.861.85 2.791.85 3.181 0 5.767-2.586 5.768-5.766 0-3.18-2.587-5.766-5.768-5.766zm9.969 5.828c0 5.523-4.477 10-10 10-1.745 0-3.385-.45-4.816-1.24l-7.184 1.88 1.916-6.996C1.127 14.215.688 12.633.688 11 .688 5.477 5.165 1 10.688 1c5.523 0 10 4.477 10 10z" fill="#FFFFFF"/>
        </svg>
    ),
    telegram: (
        <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="12" fill="#229ED9" />
            <path d="M9.88 15.32l-.38 3.53c.54 0 .78-.23 1.05-.51l2.53-2.42 5.24 3.84c.96.53 1.64.25 1.9-.89l3.44-16.14.01-.01c.3-.1.42-1.39-1.24-.77L2.4 9.17c-1.1.43-1.08 1.04-.2 1.31l5.12 1.6 11.92-7.51c.56-.37 1.08-.17.65.21l-9.66 8.71-.35 1.83z" fill="#FFFFFF"/>
        </svg>
    ),
    website: <Globe className="w-4 h-4 text-emerald-400 shrink-0" />,
    email: <Mail className="w-4 h-4 text-violet-400 shrink-0" />,
};

export default function ProfileShow({ profile }: ProfileShowProps) {
    const { auth, platform_settings } = usePage<PageProps>().props;
    const isAuthenticated = !!auth.user;
    const isStoreEnabled = platform_settings?.store_enabled !== false;

    const [payOpen, setPayOpen]             = useState(false);
    const [leadOpen, setLeadOpen]           = useState(false);
    const [guestSaveOpen, setGuestSaveOpen] = useState(false);
    const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
    const [stickyVisible, setStickyVisible] = useState(false);
    const [promoOpen, setPromoOpen]         = useState(false);
    const [theme, setTheme] = useState<'dark' | 'light'>(() => {
        if (typeof window !== 'undefined') {
            const saved = localStorage.getItem('arhilikha-public-theme');
            if (saved === 'dark' || saved === 'light') return saved;
        }
        return 'light';
    });
    const isDark = theme === 'dark';
    const avatarRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (typeof document !== 'undefined') {
            if (theme === 'dark') {
                document.documentElement.classList.add('dark');
                document.documentElement.setAttribute('data-theme', 'dark');
            } else {
                document.documentElement.classList.remove('dark');
                document.documentElement.setAttribute('data-theme', 'light');
            }
            try {
                localStorage.setItem('arhilikha-public-theme', theme);
            } catch (e) {}
        }
    }, [theme]);

    const isBusinessAccount = profile.account_type === 'business' || !!(profile as any).parent_account;

    useEffect(() => {
        if (profile?.username && typeof (router as any).prefetch === 'function') {
            if (isStoreEnabled && isBusinessAccount) {
                (router as any).prefetch(`/p/${profile.username}/store`);
            }
            (router as any).prefetch(`/p/${profile.username}/portfolio`);
        }
    }, [profile?.username, isStoreEnabled, isBusinessAccount]);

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
    const followsYou                    = !!profile.follows_you;
    const [saveLoading, setSaveLoading] = useState(false);
    const [saveToast, setSaveToast]     = useState('');
    const [activeTab, setActiveTab]     = useState<'profile' | 'store' | 'portfolio'>('profile');
    const [selectedImage, setSelectedImage] = useState<string | null>(null);

    const profileCardRef = useRef<HTMLDivElement>(null);
    const tabContentRef  = useRef<HTMLDivElement>(null);

    const handleDockTabChange = (tab: 'profile' | 'store') => {
        setActiveTab(tab);
        if (typeof window !== 'undefined' && window.innerWidth < 1024) {
            setTimeout(() => {
                if (tab === 'store' && tabContentRef.current) {
                    const y = tabContentRef.current.getBoundingClientRect().top + window.pageYOffset - 80;
                    window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
                } else if (tab === 'profile' && profileCardRef.current) {
                    const y = profileCardRef.current.getBoundingClientRect().top + window.pageYOffset - 20;
                    window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
                }
            }, 80);
        }
    };

    useEffect(() => {
        if (typeof window === 'undefined') return;
        const urlParams = new URLSearchParams(window.location.search);
        const tabParam = urlParams.get('tab');
        const hash = window.location.hash.replace('#', '');
        const targetTab = tabParam || hash;

        if (targetTab === 'store' && isStoreEnabled && isBusinessAccount) {
            setActiveTab('store');
            if (window.innerWidth < 1024) {
                setTimeout(() => {
                    if (tabContentRef.current) {
                        const y = tabContentRef.current.getBoundingClientRect().top + window.pageYOffset - 80;
                        window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
                    }
                }, 350);
            }
        }
    }, [isStoreEnabled]);

    // Visitor Device Location Sharing
    const [showLocationBanner, setShowLocationBanner] = useState(false);
    const [locationShared, setLocationShared] = useState(false);
    const [requestingLocation, setRequestingLocation] = useState(false);

    useEffect(() => {
        if ((profile as any).can_share_location) {
            const dismissed = sessionStorage.getItem(`geo_dismiss_${profile.id}`);
            if (!dismissed) {
                const timer = setTimeout(() => setShowLocationBanner(true), 1500);
                return () => clearTimeout(timer);
            }
        }
    }, [profile.id]);

    const handleShareLocation = () => {
        if (!navigator.geolocation) {
            setShowLocationBanner(false);
            return;
        }

        setRequestingLocation(true);
        navigator.geolocation.getCurrentPosition(
            async (position) => {
                const { latitude, longitude } = position.coords;
                let locationString = '';

                try {
                    const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=10`);
                    if (res.ok) {
                        const geoData = await res.json();
                        const city = geoData.address?.city || geoData.address?.town || geoData.address?.municipality || geoData.address?.county || '';
                        const country = geoData.address?.country || '';
                        if (city && country) {
                            locationString = `${city}, ${country}`;
                        } else if (country) {
                            locationString = country;
                        }
                    }
                } catch {
                    // Fallback to coordinates
                }

                try {
                    await axios.post(`/p/${profile.username}/record-location`, {
                        location: locationString,
                        latitude,
                        longitude,
                    });
                    setLocationShared(true);
                    sessionStorage.setItem(`geo_dismiss_${profile.id}`, 'shared');
                    setTimeout(() => setShowLocationBanner(false), 2500);
                } catch {
                    setShowLocationBanner(false);
                } finally {
                    setRequestingLocation(false);
                }
            },
            () => {
                sessionStorage.setItem(`geo_dismiss_${profile.id}`, 'denied');
                setRequestingLocation(false);
                setShowLocationBanner(false);
            },
            { timeout: 8000, maximumAge: 60000 }
        );
    };

    const handleDismissLocation = () => {
        sessionStorage.setItem(`geo_dismiss_${profile.id}`, 'dismissed');
        setShowLocationBanner(false);
    };


    const pd = profile.profile_data || {};
    const privacy = pd.privacy || {};
    const canShowPhone = privacy.show_phone !== false && !!pd.phone;
    const canShowSMS = privacy.allow_direct_messaging !== false && canShowPhone;
    const canShowEmail = privacy.show_email !== false && !!(pd.email || profile.email);
    const canDownloadVCard = privacy.allow_vcard_download !== false;
    const isSearchEngineAllowed = privacy.search_engine_index !== false;
    const contactEmail = canShowEmail ? (pd.email || profile.email) : null;
    const hasMeetingConfigured = Boolean(
        (pd.google_meet_link && pd.google_meet_link.trim() !== '') ||
        (pd.calendly_url && pd.calendly_url.trim() !== '')
    );
    const initials = profile.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
    const coverPhoto = (profile as any).parent_account?.cover_photo || pd.cover_photo;

    const products = isBusinessAccount ? ((profile as any).products || []) : [];
    const allProductItems = products.filter((p: any) => p.listing_type === 'product' || !p.listing_type);
    const allServiceItems = products.filter((p: any) => p.listing_type === 'service');
    
    // Take up to 3 items total for the preview
    const featuredProducts = allProductItems.slice(0, 2);
    const featuredServices = allServiceItems.slice(0, 3 - featuredProducts.length);
    const hasStore = isStoreEnabled && isBusinessAccount && products.length > 0;

    async function handleSaveToNetwork() {
        if (!isAuthenticated) { setGuestSaveOpen(true); return; }
        if (isConnected) {
            setSaveLoading(true);
            try { await axios.delete(`/connections/${profile.id}`); setIsConnected(false); showToast('Unfollowed from network.'); }
            finally { setSaveLoading(false); }
            return;
        }
        setSaveLoading(true);
        try {
            await axios.post('/connections', { connected_user_id: profile.id });
            setIsConnected(true);
            showToast(followsYou ? '✓ Connected! You are now following each other.' : '✓ Following profile!');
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
        <div className={theme} style={{ color: isDark ? '#F8F7F2' : '#111318', background: isDark ? '#0C0D12' : '#F4F1EA', minHeight: '100vh', transition: 'background 0.5s ease, color 0.5s ease', overflowX: 'hidden', paddingBottom: '120px' }}>
            <Head title={`${profile.name} — ArhiLikha`}>
                {!isSearchEngineAllowed && <meta name="robots" content="noindex, nofollow" />}
            </Head>

            <style>{`
                :root {
                    --color-bg-primary: #0D0D0F;
                    --color-bg-secondary: #151518;
                    --color-card: #1B1B1F;
                    --color-card-hover: #222226;

                    --color-primary: #C9A227;
                    --color-primary-dark: #A98225;
                    --color-primary-light: #DFB738;

                    --color-gold: #C9A227;
                    --color-gold-light: #DFB738;
                    --color-gold-dark: #8E6F18;

                    --color-text-primary: #FFFFFF;
                    --color-text-secondary: #B5B1A8;
                    --color-text-muted: #77746D;

                    --color-border: #2A2A2F;

                    --color-success: #10B981;
                    --color-warning: #F59E0B;
                    --color-danger: #EF4444;
                }

                * { font-family: Inter, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
                h1, h2, h3, .font-heading { font-family: Inter, system-ui, -apple-system, BlinkMacSystemFont, sans-serif; }
                
                /* Luxury Sanctum Atmosphere */
                .aurora-bg {
                    position: fixed; inset: 0; z-index: 0; pointer-events: none;
                    background: ${isDark ? '#0C0D12' : '#F4F1EA'};
                    overflow: hidden; transition: background 0.6s ease;
                }
                .sanctum-glow {
                    position: absolute; top: -140px; left: 50%; transform: translateX(-50%);
                    width: 100vw; max-width: 960px; height: 680px; border-radius: 50%;
                    background: ${isDark 
                        ? 'radial-gradient(circle at 50% 25%, rgba(201, 162, 39, 0.12) 0%, rgba(12, 13, 18, 0) 70%)' 
                        : 'radial-gradient(circle at 50% 20%, rgba(201, 162, 39, 0.16) 0%, rgba(244, 241, 234, 0) 70%)'};
                    filter: blur(80px); pointer-events: none;
                }
                .sanctum-glow-secondary {
                    position: absolute; bottom: 8%; right: -5%; width: 480px; height: 480px; border-radius: 50%;
                    background: ${isDark ? 'radial-gradient(circle, rgba(201, 162, 39, 0.05) 0%, transparent 70%)' : 'radial-gradient(circle, rgba(201, 162, 39, 0.08) 0%, transparent 70%)'};
                    filter: blur(90px); pointer-events: none;
                }

                /* Luxury Deep Navy & Card Glass Tokens */
                .glass { 
                    background: ${isDark ? 'linear-gradient(135deg, rgba(21, 21, 24, 0.90) 0%, rgba(27, 27, 31, 0.92) 100%)' : 'linear-gradient(135deg, rgba(255, 255, 255, 0.96) 0%, rgba(253, 252, 249, 0.92) 100%)'}; 
                    backdrop-filter: blur(28px) saturate(160%);
                    -webkit-backdrop-filter: blur(28px) saturate(160%);
                    border: 1px solid ${isDark ? '#2A2A2F' : 'rgba(212, 175, 90, 0.25)'}; 
                    box-shadow: ${isDark 
                        ? '0 10px 30px rgba(0,0,0,0.35), inset 0 1px 0 rgba(255,255,255,0.06)' 
                        : '0 12px 32px -8px rgba(20,20,20,0.06), 0 2px 8px rgba(212,175,90,0.06), inset 0 1px 0 rgba(255,255,255,1)'}; 
                }
                
                .glass-panel { 
                    background: ${isDark ? '#151518' : 'linear-gradient(135deg, rgba(255,255,255,0.96) 0%, rgba(252, 251, 247, 0.92) 100%)'}; 
                    backdrop-filter: blur(24px) saturate(160%);
                    -webkit-backdrop-filter: blur(24px) saturate(160%);
                    border: 1px solid ${isDark ? '#2A2A2F' : 'rgba(224, 220, 210, 0.85)'}; 
                    box-shadow: ${isDark 
                        ? '0 14px 35px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.05)' 
                        : '0 16px 38px -10px rgba(20,20,20,0.06), 0 2px 8px rgba(212,175,90,0.05), inset 0 1px 0 rgba(255,255,255,1)'}; 
                }

                /* Profile Avatar Halo — Refined Champagne Gold Border + Subtle Glow */
                .avatar-ring {
                    position: absolute; inset: -4px; border-radius: 30px;
                    background: ${isDark 
                        ? 'linear-gradient(135deg, rgba(201, 162, 39, 0.35) 0%, rgba(223, 183, 56, 0.2) 50%, rgba(184, 142, 24, 0.35) 100%)' 
                        : 'linear-gradient(135deg, rgba(212, 175, 90, 0.55) 0%, rgba(244, 213, 141, 0.35) 50%, rgba(184, 142, 24, 0.55) 100%)'};
                    z-index: 0;
                    opacity: ${isDark ? '0.4' : '0.65'};
                    filter: blur(6px);
                }
                .avatar-border-badge {
                    border: 3px solid ${isDark ? 'rgba(212, 175, 90, 0.5)' : '#D4AF5A'};
                    box-shadow: ${isDark 
                        ? '0 6px 20px rgba(0, 0, 0, 0.5), 0 0 14px rgba(201, 162, 39, 0.2)' 
                        : '0 12px 32px -4px rgba(212, 175, 90, 0.35), 0 4px 12px rgba(0, 0, 0, 0.08), inset 0 0 0 2px #FFFFFF'};
                }

                /* Premium Buttons */
                .btn-primary { 
                    background: linear-gradient(135deg, #C9A227 0%, #DFB738 50%, #A98225 100%); 
                    color: #FFFFFF !important;
                    transition: all 0.3s cubic-bezier(0.2, 0.8, 0.2, 1); 
                    position: relative; overflow: hidden; 
                    box-shadow: 0 10px 24px -4px rgba(201, 162, 39, 0.35); 
                    border: 1px solid rgba(201, 162, 39, 0.3); 
                }
                .btn-primary::after { content: ''; position: absolute; inset: 0; background: linear-gradient(180deg, rgba(255,255,255,0.15), transparent); pointer-events: none; }
                .btn-primary:hover { filter: brightness(1.08); box-shadow: 0 14px 32px -4px rgba(201, 162, 39, 0.45); transform: translateY(-2px); }
                
                /* Floating Dock Navigation */
                .floating-dock {
                    position: fixed; bottom: 20px; left: 50%; transform: translateX(-50%);
                    background: ${isDark ? 'rgba(17, 21, 43, 0.92)' : 'rgba(255, 255, 255, 0.88)'};
                    backdrop-filter: blur(28px) saturate(160%); -webkit-backdrop-filter: blur(28px) saturate(160%);
                    border: 1px solid ${isDark ? '#2A2A2F' : 'rgba(212, 175, 90, 0.3)'};
                    border-radius: 999px; padding: 6px; display: flex; gap: 4px; z-index: 100;
                    box-shadow: ${isDark ? '0 16px 40px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.06)' : '0 20px 48px -10px rgba(0,0,0,0.12), inset 0 1px 0 rgba(255,255,255,1)'};
                }
                .dock-item {
                    display: flex; align-items: center; justify-content: center; gap: 8px;
                    padding: 10px 20px; border-radius: 999px; font-size: 13px; font-weight: 700;
                    color: ${isDark ? '#77746D' : 'rgba(17,19,24,0.65)'};
                    cursor: pointer; transition: all 0.25s cubic-bezier(0.2,0.8,0.2,1);
                    position: relative; background: transparent; border: none; text-decoration: none;
                }
                .dock-item:hover { color: ${isDark ? '#FFFFFF' : '#111318'}; }
                .dock-item.active { color: ${isDark ? '#FFFFFF' : '#111318'}; font-weight: 800; }
                .dock-indicator {
                    position: absolute; inset: 0; border-radius: 999px; z-index: -1;
                    background: ${isDark ? 'rgba(201, 162, 39, 0.16)' : 'rgba(212, 175, 90, 0.16)'};
                    border: 1px solid ${isDark ? '#C9A227' : '#D4AF5A'};
                    box-shadow: inset 0 1px 1px ${isDark ? 'rgba(201, 162, 39, 0.25)' : 'rgba(255,255,255,0.9)'}, 0 2px 10px ${isDark ? 'rgba(201, 162, 39, 0.25)' : 'rgba(212, 175, 90, 0.25)'};
                }

                .social-btn { 
                    background: ${isDark ? '#18181C' : 'linear-gradient(135deg, #FFFFFF 0%, #FDFCF9 100%)'}; 
                    backdrop-filter: blur(16px);
                    border: 1px solid ${isDark ? 'rgba(255,255,255,0.07)' : '#E8E4DC'}; 
                    border-radius: 20px;
                    transition: all 0.3s cubic-bezier(0.2, 0.8, 0.2, 1); 
                    display: flex; align-items: center; justify-content: space-between; position: relative; overflow: hidden; 
                    color: ${isDark ? '#FFFFFF' : '#111318'};
                    box-shadow: ${isDark 
                        ? '0 4px 16px rgba(0,0,0,0.35), inset 0 1px 0 rgba(255,255,255,0.07)' 
                        : '0 4px 16px rgba(20,20,20,0.04), inset 0 1px 0 rgba(255,255,255,1)'};
                }
                .social-btn::before {
                    content: ''; position: absolute; left: 0; top: 0; bottom: 0; width: 3.5px;
                    background: ${isDark ? '#D4AF5A' : '#C99E32'};
                    opacity: 0; transition: opacity 0.25s ease;
                }
                .social-btn:hover { 
                    background: ${isDark ? '#222228' : '#FFFFFF'}; 
                    border-color: ${isDark ? 'rgba(212, 175, 90, 0.45)' : '#D4AF5A'}; 
                    transform: translateY(-2px); 
                    box-shadow: ${isDark 
                        ? '0 10px 24px rgba(0,0,0,0.45), 0 0 16px rgba(212,175,90,0.12), inset 0 1px 0 rgba(255,255,255,0.12)' 
                        : '0 10px 24px -4px rgba(212, 175, 90, 0.2), 0 4px 12px rgba(20,20,20,0.05), inset 0 1px 0 rgba(255,255,255,1)'}; 
                }
                .social-btn:hover::before {
                    opacity: 1;
                }

                .quick-btn { 
                    width: 50px; height: 50px; border-radius: 18px; 
                    background: ${isDark ? '#18181C' : 'linear-gradient(135deg, #FFFFFF 0%, #FDFCF9 100%)'}; 
                    backdrop-filter: blur(20px);
                    border: 1px solid ${isDark ? 'rgba(255,255,255,0.08)' : '#E5E1D8'}; 
                    display: flex; align-items: center; justify-content: center; transition: all 0.3s cubic-bezier(0.2, 0.8, 0.2, 1); 
                    box-shadow: ${isDark 
                        ? '0 6px 20px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.07)' 
                        : '0 6px 18px rgba(20,20,20,0.05), inset 0 1px 0 rgba(255,255,255,1)'}; 
                    color: ${isDark ? '#FFFFFF' : '#111318'};
                }
                .quick-btn:hover { 
                    transform: translateY(-3px) scale(1.04); 
                    border-color: ${isDark ? 'rgba(212, 175, 90, 0.5)' : '#D4AF5A'}; 
                    box-shadow: ${isDark 
                        ? '0 10px 24px rgba(0,0,0,0.4), 0 0 12px rgba(212,175,90,0.15)' 
                        : '0 10px 24px rgba(212, 175, 90, 0.22), inset 0 1px 0 rgba(255,255,255,1)'}; 
                }

                /* Cards */
                .product-card { background: ${isDark ? '#1B1B1F' : 'white'}; border: 1px solid ${isDark ? '#2A2A2F' : 'rgba(0,0,0,0.06)'}; border-radius: 20px; overflow: hidden; transition: all 0.3s cubic-bezier(0.2, 0.8, 0.2, 1); }
                .product-card:hover { transform: translateY(-4px); border-color: ${isDark ? '#D4AF5A' : 'rgba(5, 150, 105, 0.25)'}; box-shadow: 0 16px 35px rgba(0,0,0,0.35); }
                .service-card { background: ${isDark ? '#1B1B1F' : 'white'}; border: 1px solid ${isDark ? '#2A2A2F' : 'rgba(124,58,237,0.2)'}; border-radius: 20px; overflow: hidden; transition: all 0.3s cubic-bezier(0.2, 0.8, 0.2, 1); }
                .service-card:hover { transform: translateY(-4px); border-color: #D4AF5A; box-shadow: 0 16px 35px rgba(124, 58, 237, 0.2); }
                .store-section-label { font-size: 11px; font-weight: 800; letter-spacing: 0.1em; text-transform: uppercase; padding: 6px 14px; border-radius: 999px; margin-bottom: 16px; display: inline-flex; align-items: center; gap: 6px; box-shadow: 0 4px 12px rgba(0,0,0,0.1); }

                /* Sticky Header */
                .sticky-header { position: fixed; top: 0; left: 0; right: 0; z-index: 80; background: ${isDark ? 'rgba(8,10,24,0.92)' : 'rgba(255,255,255,0.92)'}; backdrop-filter: blur(28px); border-bottom: 1px solid ${isDark ? '#2A2A2F' : 'rgba(0,0,0,0.06)'}; transition: all 0.3s; }
                
                /* Modals */
                .modal-overlay { position: fixed; inset: 0; background: rgba(8,10,24,0.85); backdrop-filter: blur(14px); z-index: 100; display: flex; align-items: flex-end; justify-content: center; overscroll-behavior: contain; }
                @media (min-width: 640px) { .modal-overlay { align-items: center; } }
                .modal-sheet { 
                    background: ${isDark ? '#0D0D0F' : '#FCFBF8'}; 
                    color: ${isDark ? '#FFFFFF' : '#111318'}; 
                    border: 1px solid ${isDark ? '#2A2A2F' : 'rgba(212, 175, 90, 0.3)'}; 
                    box-shadow: 0 -20px 50px rgba(0,0,0,0.4); 
                    border-radius: 32px 32px 0 0; 
                    width: 100%; 
                    max-width: 480px; 
                    padding: 24px 20px calc(24px + env(safe-area-inset-bottom, 0px)) 20px; 
                    max-height: 90vh; 
                    max-height: 90dvh; 
                    overflow-y: auto; 
                    -webkit-overflow-scrolling: touch; 
                }
                @media (min-width: 640px) { 
                    .modal-sheet { 
                        border-radius: 36px; 
                        box-shadow: 0 24px 70px rgba(0,0,0,0.5); 
                        padding: 32px; 
                    } 
                }
            `}</style>
            
            <div className="aurora-bg">
                <div className="sanctum-glow" />
                <div className="sanctum-glow-secondary" />
            </div>

            {/* Location Sharing Banner for Visitors */}
            <AnimatePresence>
                {showLocationBanner && (
                    <motion.div
                        initial={{ opacity: 0, y: -20, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -20, scale: 0.95 }}
                        transition={{ type: 'spring', stiffness: 350, damping: 25 }}
                        style={{
                            position: 'fixed',
                            top: '16px',
                            left: '16px',
                            right: '16px',
                            margin: '0 auto',
                            maxWidth: '460px',
                            zIndex: 99,
                            background: isDark ? 'rgba(17, 21, 43, 0.95)' : 'rgba(255, 255, 255, 0.95)',
                            backdropFilter: 'blur(20px)',
                            WebkitBackdropFilter: 'blur(20px)',
                            border: isDark ? '1px solid #2A2A2F' : '1px solid rgba(124, 58, 237, 0.3)',
                            borderRadius: '18px',
                            padding: '12px 16px',
                            boxShadow: '0 20px 40px rgba(0, 0, 0, 0.35)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: '12px',
                        }}
                    >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                            <div style={{
                                width: '36px',
                                height: '36px',
                                borderRadius: '10px',
                                background: '#1B1B1F',
                                border: '1px solid #2A2A2F',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                flexShrink: 0,
                                color: '#D4AF5A'
                            }}>
                                <MapPin className="w-4 h-4 m-auto" />
                            </div>
                            <div style={{ minWidth: 0 }}>
                                <div style={{ fontSize: '13px', fontWeight: 800, color: isDark ? '#FFFFFF' : '#0D0D0F' }}>
                                    {locationShared ? '✓ Location Recorded!' : 'Share Connection Location'}
                                </div>
                                <div style={{ fontSize: '11px', color: isDark ? '#B5B1A8' : '#77746D', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                    {locationShared
                                        ? `Pin shared on ${profile.name}'s card analytics.`
                                        : `Let ${profile.name} know where you tapped this card.`}
                                </div>
                            </div>
                        </div>

                        {!locationShared && (
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
                                <button
                                    type="button"
                                    onClick={handleShareLocation}
                                    disabled={requestingLocation}
                                    style={{
                                        background: 'linear-gradient(135deg, #D4AF5A, #A98225)',
                                        color: '#FFFFFF',
                                        border: '1px solid rgba(212, 175, 90, 0.3)',
                                        padding: '7px 14px',
                                        borderRadius: '10px',
                                        fontSize: '12px',
                                        fontWeight: 700,
                                        cursor: requestingLocation ? 'wait' : 'pointer',
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '4px',
                                    }}
                                >
                                    {requestingLocation ? 'Locating...' : 'Share'}
                                </button>
                                <button
                                    type="button"
                                    onClick={handleDismissLocation}
                                    style={{
                                        background: 'transparent',
                                        border: 'none',
                                        color: isDark ? '#77746D' : '#B5B1A8',
                                        cursor: 'pointer',
                                        padding: '6px',
                                        fontSize: '14px',
                                    }}
                                    title="Dismiss"
                                >
                                    ✕
                                </button>
                            </div>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Floating Top NFC Tap Badge */}
            <NfcTapBadge onOpenModal={() => setPromoOpen(true)} cardholderName={profile.name} theme={theme} />

            {/* Theme Toggle & PWA Button */}
            <div style={{ position: 'absolute', top: '16px', left: '16px', zIndex: 50, display: 'flex', gap: '12px' }}>
                <button onClick={() => setTheme(isDark ? 'light' : 'dark')} className="glass" style={{ width: '40px', height: '40px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', border: '1px solid #2A2A2F', color: isDark ? '#D4AF5A' : '#0D0D0F', fontSize: '18px' }}>
                    {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
                </button>
                {deferredPrompt && !isAuthenticated && (
                    <button onClick={installPWA} className="glass" style={{ background: 'rgba(16,185,129,0.1)', color: '#10b981', border: '1px solid rgba(16,185,129,0.25)', padding: '0 16px', borderRadius: '99px', fontSize: '12px', fontWeight: 700, cursor: 'pointer' }}>
                        ↓ Install App
                    </button>
                )}
            </div>

            {/* ── STICKY MINI HEADER ────────────────────────────────────── */}
            <AnimatePresence>
                {stickyVisible && (
                    <motion.div initial={{ y: '-100%', opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: '-100%', opacity: 0 }} transition={{ type: 'spring', stiffness: 400, damping: 30 }} className="sticky-header">
                        <div style={{ maxWidth: '480px', margin: '0 auto', padding: '10px 16px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: '#151518', border: '1.5px solid #D4AF5A', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: '13px', flexShrink: 0, overflow: 'hidden', boxShadow: '0 0 10px rgba(212,175,90,0.2)' }}>
                                {pd.avatar ? <img src={pd.avatar} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <span style={{ margin: 'auto', color: '#D4AF5A'}}>{initials}</span>}
                            </div>
                            <div style={{ flex: 1, minWidth: 0 }}>
                                <div style={{ fontWeight: 800, fontSize: '14px', color: '#FFFFFF', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{profile.name}</div>
                                {pd.tagline && <div style={{ color: '#D4AF5A', fontSize: '11px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{pd.tagline}</div>}
                            </div>
                            <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={handleSaveToNetwork} disabled={saveLoading} style={{ background: isConnected ? 'rgba(16,185,129,0.15)' : '#151518', border: isConnected ? '1px solid rgba(16,185,129,0.3)' : '1px solid #2A2A2F', color: isConnected ? '#10B981' : '#FFFFFF', padding: '7px 14px', borderRadius: '99px', fontSize: '12px', fontWeight: 700, cursor: 'pointer', flexShrink: 0 }}>
                                {saveLoading ? '…' : isConnected ? '✓ Following' : followsYou ? '+ Follow Back' : '+ Follow'}
                            </motion.button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            <div id="profile-card-top" ref={profileCardRef} style={{ position: 'relative', zIndex: 10 }}>
                {/* ── HEADER BAND ───────────────────────────────────────── */}
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8 }} className="h-64 sm:h-72 md:h-80 relative overflow-hidden">
                    {coverPhoto ? (
                        <div className="absolute inset-0 cursor-pointer group" onClick={() => setSelectedImage(coverPhoto || null)}>
                            <img src={coverPhoto} alt="Cover" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                        </div>
                    ) : (
                        <div className="absolute inset-0 bg-gradient-to-br from-[#0D0D0F] via-[#151518] to-[#1B1B1F] overflow-hidden">
                            {/* Subtle Ambient Flares */}
                            <div className="absolute top-0 right-1/4 w-80 h-80 bg-[#D4AF5A]/15 rounded-full blur-3xl pointer-events-none" />
                            <div className="absolute bottom-0 left-1/4 w-72 h-72 bg-[#D4AF5A]/08 rounded-full blur-3xl pointer-events-none" />
                        </div>
                    )}
                    {/* Seamless gradient fade into card body */}
                    <div className={`absolute inset-0 pointer-events-none ${isDark ? 'bg-gradient-to-t from-[#0C0D12] via-transparent to-black/40' : 'bg-gradient-to-t from-[#F4F1EA] via-[#F4F1EA]/35 to-black/25'}`} />
                    
                    {/* Active Chip Badge - desktop only, never overlaps avatar on mobile */}
                    <div className="absolute bottom-4 right-6 pointer-events-none z-10 hidden sm:flex items-center gap-2">
                        <div className={`flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-full border backdrop-blur-md shadow-sm ${isDark ? 'text-[#10B981] bg-[#10B981]/10 border-[#10B981]/30' : 'text-emerald-700 bg-emerald-500/15 border-emerald-500/35'}`}>
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                            <span>Active Chip</span>
                        </div>
                    </div>
                    
                    {isAuthenticated && (
                        <Link 
                            href="/dashboard/network" 
                            className={`absolute top-4 right-4 text-xs px-4 py-2 rounded-full transition-all flex items-center gap-2 font-semibold z-10 shadow-md backdrop-blur-md border ${
                                isDark 
                                    ? 'bg-[#151518]/90 text-white/90 hover:text-white border-[#2A2A2F] hover:border-[#D4AF5A]/50 shadow-black/40' 
                                    : 'bg-white/95 text-[#17171A] hover:text-black border-[#E5E1D8] hover:border-[#C9A227] shadow-stone-300/40'
                            }`}
                        >
                            <Globe className={`w-3.5 h-3.5 ${isDark ? 'text-[#D4AF5A]' : 'text-[#A98225]'}`} />
                            <span className={isDark ? 'text-white/90' : 'text-[#17171A]'}>My Network</span>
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
                    className="max-w-md mx-auto px-5 -mt-24 pb-24 relative z-10"
                >
                    <div>

                        {/* Avatar & Identity Lockup */}
                        <motion.div 
                            variants={popIn} ref={avatarRef} 
                            className="mb-5"
                        >
                            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 sm:gap-6 mb-3 text-center sm:text-left">
                                <div className="relative shrink-0 mt-3 sm:mt-6">
                                    <div className="avatar-ring" />
                                    {pd.avatar ? (
                                        <img 
                                            src={pd.avatar} 
                                            alt={profile.name} 
                                            className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl object-cover avatar-border-badge cursor-pointer relative z-10 bg-[#0D0D0F]" 
                                            onClick={() => setSelectedImage(pd.avatar || null)}
                                        />
                                    ) : (
                                        <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl bg-gradient-to-tr from-[#151518] via-[#222226] to-[rgba(212, 175, 90, 0.16)] flex items-center justify-center text-3xl sm:text-4xl font-black avatar-border-badge relative z-10 text-white font-heading">
                                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-[#F4D77D] to-[#D4AF5A]">{initials}</span>
                                        </div>
                                    )}
                                    {profile.account_type === 'business' && (
                                        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.4, type: 'spring' }} className={`absolute -bottom-1.5 -right-1.5 text-[10px] font-black px-2.5 py-0.5 rounded-full shadow-lg z-20 tracking-wider flex items-center gap-1 border ${isDark ? 'bg-[#151518] text-[#D4AF5A] border-[#D4AF5A]/40' : 'bg-gradient-to-r from-[#D4AF5A] to-[#F4D77D] text-[#0D0D0F] border-white shadow-md'}`}>
                                            <Building className="w-2.5 h-2.5" />
                                            <span>BIZ</span>
                                        </motion.div>
                                    )}
                                </div>
                                
                                {/* Name & Tagline Lockup */}
                                <div className="flex flex-col sm:mt-20 items-center sm:items-start">
                                    <motion.h1 variants={fadeUp} className={`text-2xl sm:text-3xl font-serif font-bold ${isDark ? 'text-white' : 'text-[#111318]'} tracking-tight leading-tight mb-1 flex items-center justify-center sm:justify-start gap-2`}>
                                        <span className="font-serif">{profile.name}</span>
                                        {profile.account_type === "business" && (
                                            <span className="text-[#D4AF5A] shrink-0" title="Verified Business Profile">
                                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 text-[#D4AF5A] drop-shadow-sm"><path fillRule="evenodd" d="M8.603 3.799A4.49 4.49 0 0112 2.25c1.357 0 2.573.6 3.397 1.549a4.49 4.49 0 013.498 1.307 4.491 4.491 0 011.307 3.497A4.49 4.49 0 0121.75 12a4.49 4.49 0 01-1.549 3.397 4.491 4.491 0 01-1.307 3.497 4.491 4.491 0 01-3.497 1.307A4.49 4.49 0 0112 21.75a4.49 4.49 0 01-3.397-1.549 4.49 4.49 0 01-3.498-1.306 4.491 4.491 0 01-1.307-3.498A4.49 4.49 0 012.25 12c0-1.357.6-2.573 1.549-3.397a4.49 4.49 0 011.307-3.497 4.49 4.49 0 013.497-1.307zm7.007 6.387a.75.75 0 10-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 00-1.06 1.06l2.25 2.25a.75.75 0 001.14-.094l3.75-5.25z" clipRule="evenodd" /></svg>
                                            </span>
                                        )}
                                    </motion.h1>
                                    
                                    {pd.tagline && (
                                        <motion.p variants={fadeUp} className={`font-semibold text-center sm:text-left text-sm leading-snug ${isDark ? 'text-[#D4AF5A]' : 'text-[#966E12]'}`}>{pd.tagline}</motion.p>
                                    )}

                                    {pd.industry && (
                                        <motion.div variants={fadeUp} className="inline-flex items-center gap-1.5 px-3 py-0.5 mt-1.5 rounded-full text-xs font-bold tracking-wide uppercase bg-[#151518] text-[#B5B1A8] border border-[#2A2A2F] shadow-sm">
                                            <Building className="w-3 h-3 text-[#D4AF5A]" />
                                            <span>{pd.industry}</span>
                                        </motion.div>
                                    )}

                                    {((profile as any).followers_count !== undefined && (profile as any).followers_count > 0) && (
                                        <motion.div 
                                            variants={fadeUp} 
                                            className={`inline-flex items-center justify-center sm:justify-start gap-1.5 px-3 py-1 rounded-full text-xs font-semibold mt-2 border ${
                                                isDark 
                                                    ? 'bg-[#151518]/80 text-[#B5B1A8] border-[#2A2A2F]' 
                                                    : 'bg-white/90 text-[#5F5D57] border-[#E5E1D8] shadow-sm'
                                            }`}
                                        >
                                            <Handshake className={`w-3.5 h-3.5 ${isDark ? 'text-[#D4AF5A]' : 'text-[#A98225]'}`} />
                                            <span>{(profile as any).followers_count} {(profile as any).followers_count === 1 ? 'Connection' : 'Connections'}</span>
                                        </motion.div>
                                    )}
                                </div>
                            </div>

                            {(profile as any).parent_account && (
                                <motion.a variants={fadeUp} href={`/p/${(profile as any).parent_account.username}`} className="mb-3 inline-flex items-center gap-3 bg-[#151518] border border-[#2A2A2F] hover:border-[#D4AF5A]/50 hover:bg-[#222226] px-4 py-2.5 rounded-2xl transition-all group shadow-sm">
                                    <span className="w-7 h-7 rounded-xl bg-[#0D0D0F] border border-[#2A2A2F] flex items-center justify-center overflow-hidden shadow-inner group-hover:scale-105 transition-transform text-[#D4AF5A]">
                                        {(profile as any).parent_account.avatar ? <img src={(profile as any).parent_account.avatar} className="w-full h-full object-cover" /> : <Building className="w-3.5 h-3.5" />}
                                    </span>
                                    <div className="text-left leading-tight">
                                        <div className="text-[10px] font-bold text-[#77746D] uppercase tracking-wider">Representing</div>
                                        <div className="text-sm font-semibold text-[#FFFFFF] group-hover:text-[#F4D77D] transition-colors">{(profile as any).parent_account.name}</div>
                                    </div>
                                    <span className="text-[#77746D] group-hover:text-[#D4AF5A] transition-colors ml-1 font-bold">›</span>
                                </motion.a>
                            )}
                            
                            {pd.bio && (
                                <motion.div 
                                    variants={fadeUp} 
                                    className={`rounded-2xl p-4 sm:p-5 mt-2 text-center relative overflow-hidden transition-all ${
                                        isDark 
                                            ? 'bg-[#151518]/90 border border-[#2A2A2F] shadow-lg shadow-black/20' 
                                            : 'bg-white/95 border border-[#E5E1D8] shadow-md shadow-stone-200/50'
                                    }`}
                                >
                                    <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#D4AF5A]/60 to-transparent" /><p className={`text-sm font-medium leading-relaxed tracking-normal ${isDark ? 'text-[#B5B1A8]' : 'text-[#2B2925]'}`}>{pd.bio}</p>
                                </motion.div>
                            )}

                            {/* Quick contact icons */}
                            {(canShowPhone || canShowEmail) && (
                                <motion.div variants={fadeUp} className="flex gap-3 mt-4 justify-center">
                                    {canShowPhone && (
                                        <motion.a whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.95 }} href={`tel:${pd.phone}`} className="quick-btn" title="Call">
                                            <Phone className="w-4 h-4 text-[#C9A227]" />
                                        </motion.a>
                                    )}
                                    {canShowSMS && pd.phone && (
                                        <motion.a whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.95 }} href={`sms:${pd.phone.replace(/[^0-9+]/g, '')}`} className="quick-btn" title="Text / SMS">
                                            <MessageCircle className="w-4 h-4 text-[#C9A227]" />
                                        </motion.a>
                                    )}
                                    {canShowEmail && contactEmail && (
                                        <motion.a whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.95 }} href={`mailto:${contactEmail}`} className="quick-btn" title="Email">
                                            <Mail className="w-4 h-4 text-[#C9A227]" />
                                        </motion.a>
                                    )}
                                </motion.div>
                            )}
                        </motion.div>

                        {/* ── PRIMARY ACTIONS HIERARCHY ──────────────────────────── */}
                        <motion.div variants={fadeUp} className="flex gap-3 mb-3 flex-wrap">
                            {/* Save Contact: Premium Gold Gradient with Dark Obsidian Text */}
                            {canDownloadVCard && (
                                <motion.a 
                                    whileHover={{ scale: 1.02 }} 
                                    whileTap={{ scale: 0.98 }} 
                                    href={`/p/${profile.username}/vcard`} 
                                    download
                                    onClick={() => {
                                        setTimeout(() => {
                                            showToast('✓ Contact saved! Impressed? Tap here to get your own card →');
                                        }, 800);
                                    }}
                                    className="flex-1 min-w-[150px] min-h-[48px] relative group overflow-hidden py-3.5 px-4 rounded-xl font-bold text-sm text-[#0D0D0F] shadow-[0_10px_25px_-5px_rgba(212,175,90,0.38),_inset_0_1px_0_rgba(255,255,255,0.6)] border border-[#F4D77D]/80 transition-all flex items-center justify-center gap-2 border border-[#F4D77D]/60 text-center bg-gradient-to-r from-[#D4AF5A] to-[#F4D77D] hover:brightness-105 active:scale-[0.98]"
                                >
                                    <span className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/25 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-out pointer-events-none" />
                                    <Download className="w-4 h-4 text-[#0D0D0F] shrink-0" />
                                    <span className="tracking-tight font-extrabold text-[#0D0D0F]">Save Contact</span>
                                </motion.a>
                            )}

                            {/* Connect: Dark Deep Navy Secondary Button with Champagne Gold hover */}
                            <motion.button 
                                whileHover={{ scale: 1.02 }} 
                                whileTap={{ scale: 0.98 }} 
                                onClick={handleSaveToNetwork} 
                                disabled={saveLoading}
                                className={`${canDownloadVCard ? 'flex-1 min-w-[150px]' : 'w-full'} min-h-[48px] py-3.5 px-4 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 text-center shadow-md ${
                                    isConnected 
                                        ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30' 
                                        : isDark
                                            ? 'bg-[#151518] text-white hover:bg-[#222226] border border-[#2A2A2F] hover:border-[#D4AF5A] active:scale-[0.98]'
                                            : 'bg-white/95 backdrop-blur-xl text-[#111317] hover:bg-[#FDFCF9] border border-[#E0DCD3] hover:border-[#D4AF5A] shadow-[0_6px_20px_rgba(0,0,0,0.04),_inset_0_1px_0_#FFF] active:scale-[0.98]'
                                }`}
                            >
                                {saveLoading ? (
                                    <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                                ) : isConnected ? (
                                    <>
                                        <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                                        <span>Following</span>
                                    </>
                                ) : followsYou ? (
                                    <>
                                        <UserPlus className={`w-4 h-4 shrink-0 ${isDark ? 'text-[#D4AF5A]' : 'text-[#A98225]'}`} />
                                        <span>Follow Back</span>
                                    </>
                                ) : (
                                    <>
                                        <UserPlus className={`w-4 h-4 shrink-0 ${isDark ? 'text-[#D4AF5A]' : 'text-[#A98225]'}`} />
                                        <span>Connect</span>
                                    </>
                                )}
                            </motion.button>
                        </motion.div>

                        {/* Secondary Actions Row: Pay / Send Money */}
                        {profile.payment_details.length > 0 && (
                            <motion.div variants={fadeUp} className="mb-3">
                                <motion.button 
                                    whileHover={{ scale: 1.01, y: -1 }} 
                                    whileTap={{ scale: 0.98 }} 
                                    onClick={() => setPayOpen(true)} 
                                    className={`w-full min-h-[46px] py-3 px-4 rounded-xl font-semibold text-sm transition-all flex items-center justify-center gap-2.5 shadow-sm group ${
                                        isDark 
                                            ? 'bg-[#151518] border border-[#2A2A2F] text-white hover:border-[#D4AF5A]/60 hover:bg-[#222226]' 
                                            : 'bg-white/95 backdrop-blur-xl border border-[#E2DED5] text-[#17171A] hover:border-[#D4AF5A] hover:bg-[#FDFCF9] shadow-[0_4px_16px_rgba(20,20,20,0.03),_inset_0_1px_0_#FFF]'
                                    }`}
                                >
                                    <div className="w-6 h-6 rounded-lg bg-[#D4AF5A]/15 text-[#D4AF5A] flex items-center justify-center border border-[#D4AF5A]/30 group-hover:scale-105 transition-transform">
                                        <CreditCard className="w-3.5 h-3.5" />
                                    </div>
                                    <span className={`font-medium ${isDark ? 'text-white' : 'text-[#111318]'}`}>Pay / Send Money</span>
                                </motion.button>
                            </motion.div>
                        )}

                        {/* ── PRIMARY CTA: SCHEDULE A MEETING ───────────────────── */}
                        {profile.has_system_access && hasMeetingConfigured && profile.username && (
                            <motion.div variants={fadeUp} className="mb-5">
                                <motion.a
                                    whileHover={{ scale: 1.01, y: -1 }}
                                    whileTap={{ scale: 0.98 }}
                                    href={pd.calendly_url && pd.calendly_url.startsWith('http') && !pd.calendly_url.includes('/meet/') ? pd.calendly_url : `/meet/${profile.username}`}
                                    className={`w-full min-h-[48px] py-3.5 px-4 rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-2.5 group ${isDark ? 'shadow-[0_8px_24px_rgba(212,175,90,0.25)] border border-[#D4AF5A]/50 bg-gradient-to-r from-[#D4AF5A] to-[#F4D77D] text-[#0D0D0F] hover:brightness-105' : 'bg-[#121316] hover:bg-black text-white border border-[#D4AF5A]/40 shadow-[0_10px_25px_rgba(18,19,22,0.18),_inset_0_1px_0_rgba(255,255,255,0.1)]'}`}
                                >
                                    <div className={`w-6 h-6 rounded-lg flex items-center justify-center group-hover:scale-105 transition-transform ${isDark ? 'bg-black/10 text-[#0D0D0F]' : 'bg-[#D4AF5A]/20 text-[#F4D77D]'}`}>
                                        <Calendar className={`w-3.5 h-3.5 ${isDark ? 'text-[#0D0D0F]' : 'text-[#F4D77D]'}`} />
                                    </div>
                                    <span className={`tracking-tight font-extrabold ${isDark ? 'text-[#0D0D0F]' : 'text-white'}`}>Schedule a Meeting</span>
                                </motion.a>
                            </motion.div>
                        )}
                    </div>



                    {/* ── TAB CONTENT ───────────────────────────────────────── */}
                    <div id="profile-tabs-content" ref={tabContentRef} className="scroll-mt-20">
                    <AnimatePresence mode="wait">
                        <motion.div key={activeTab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.2 }} className="pointer-events-auto">
                            
                            {activeTab === "profile" && (
                                <div className="space-y-6">
                                    {/* Business Location & Hours */}
                                    {(pd.address || pd.business_hours) && (
                                        <div className="glass-panel rounded-3xl p-6 relative overflow-hidden border border-[#2A2A2F]">
                                            <div className="flex items-center gap-2 mb-4">
                                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-[#151518] text-[#D4AF5A] border border-[#2A2A2F]">
                                                    <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] animate-pulse" /> Location & Hours
                                                </span>
                                            </div>
                                            <div className="space-y-4">
                                                {pd.address && (
                                                    <div className="flex items-start gap-3.5">
                                                        <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 bg-[#1B1B1F] text-[#D4AF5A] border border-[#2A2A2F] shadow-sm">
                                                            <MapPin className="w-4 h-4" />
                                                        </div>
                                                        <div className="min-w-0 flex-1">
                                                            <div className="text-xs text-[#77746D] font-bold uppercase tracking-wider mb-0.5">Address</div>
                                                            <div className={`text-sm font-medium leading-relaxed ${isDark ? 'text-white' : 'text-[#111318]'}`}>{pd.address}</div>
                                                        </div>
                                                    </div>
                                                )}
                                                {pd.business_hours && (
                                                    <div className="flex items-start gap-3.5">
                                                        <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 bg-[#1B1B1F] text-[#D4AF5A] border border-[#2A2A2F] shadow-sm">
                                                            <Clock className="w-4 h-4" />
                                                        </div>
                                                        <div className="min-w-0 flex-1">
                                                            <div className="text-xs text-[#77746D] font-bold uppercase tracking-wider mb-0.5">Operating Hours</div>
                                                            <div className={`text-sm font-medium leading-relaxed ${isDark ? 'text-white' : 'text-[#111318]'}`}>{pd.business_hours}</div>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    )}

                                    {/* Lead Capture (Business only) */}
                                    {profile.account_type === "business" && (
                                        <div className="glass-panel rounded-3xl p-6 text-center relative overflow-hidden group border border-[#2A2A2F] shadow-lg">
                                            <div className="relative z-10">
                                                <div className="inline-flex w-11 h-11 rounded-xl items-center justify-center bg-[#1B1B1F] text-[#D4AF5A] border border-[#2A2A2F] mb-3 shadow-sm">
                                                    <Handshake className="w-5 h-5" />
                                                </div>
                                                <h3 className={`font-bold text-lg mb-1.5 tracking-tight font-heading ${isDark ? 'text-white' : 'text-[#111318]'}`}>
                                                    { (profile as any).parent_account 
                                                        ? `Connect with ${(profile as any).parent_account.name}` 
                                                        : `Connect with ${profile.name.split(' ')[0]}` 
                                                    }
                                                </h3>
                                                <p className={`text-sm leading-relaxed max-w-sm mx-auto mb-5 ${isDark ? 'text-[#B5B1A8]' : 'text-[#5F5D57]'}`}>
                                                    { (profile as any).parent_account 
                                                        ? `Leave your contact details for ${(profile as any).parent_account.name} via ${profile.name.split(' ')[0]} to start collaborating.`
                                                        : "Leave your contact details and our team will get in touch directly."
                                                    }
                                                </p>
                                                <motion.button 
                                                    whileHover={{ scale: 1.02 }} 
                                                    whileTap={{ scale: 0.98 }} 
                                                    onClick={() => setLeadOpen(true)} 
                                                    className="w-full bg-gradient-to-r from-[#D4AF5A] to-[#F4D77D] hover:brightness-105 text-[#0D0D0F] font-bold py-3.5 px-6 rounded-xl text-sm transition-all shadow-[0_8px_24px_rgba(212,175,90,0.25)] flex items-center justify-center gap-2 cursor-pointer border border-[#D4AF5A]/40"
                                                >
                                                    <span>Send Your Contact Details</span>
                                                    <ArrowRight className="w-4 h-4" />
                                                </motion.button>
                                            </div>
                                        </div>
                                    )}

                                    {/* Social & Website Links — Bento 2-Column Deep Navy Grid */}
                                    {(pd.website || (pd.socials && pd.socials.length > 0)) && (
                                        <div>
                                            <div className="flex items-center justify-between mb-3 px-1">
                                                <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-[0.18em] border ${
                                                    isDark 
                                                        ? 'bg-[#151518] text-[#D4AF5A] border-[#2A2A2F]' 
                                                        : 'bg-white text-[#966E12] border-[#E5E1D8] shadow-sm'
                                                }`}>
                                                    Links & Networks
                                                </span>
                                                <span className="text-[11px] font-semibold text-[#77746D]">
                                                    {(pd.socials?.length || 0) + (pd.website ? 1 : 0)} connected
                                                </span>
                                            </div>

                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                                {pd.website && (
                                                    <motion.a 
                                                        whileHover={{ scale: 1.02, y: -2 }} 
                                                        whileTap={{ scale: 0.98 }} 
                                                        href={pd.website.startsWith('http') ? pd.website : `https://${pd.website}`} 
                                                        target="_blank" 
                                                        rel="noopener noreferrer" 
                                                        className="social-btn group flex items-center justify-between px-4 py-3.5 rounded-[20px] font-semibold text-[14px]"
                                                    >
                                                        <div className="flex items-center gap-3 min-w-0">
                                                            <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border shadow-inner group-hover:scale-110 transition-transform ${
                                                                isDark ? 'bg-[#151518] text-[#D4AF5A] border-[#2A2A2F]' : 'bg-[#F5F3EE] text-[#A98225] border-[#E5E1D8]'
                                                            }`}>
                                                                <Globe className="w-4 h-4" />
                                                            </div>
                                                            <div className="min-w-0">
                                                                <div className={`font-bold truncate text-[14px] transition-colors ${isDark ? 'text-white group-hover:text-[#F4D77D]' : 'text-[#17171A] group-hover:text-[#A98225]'}`}>Official Website</div>
                                                            </div>
                                                        </div>
                                                        <ChevronRight className="w-4 h-4 text-[#77746D] group-hover:text-[#D4AF5A] group-hover:translate-x-1 transition-all shrink-0 ml-2" />
                                                    </motion.a>
                                                )}

                                                {pd.socials && pd.socials.map((s: any, i: number) => {
                                                    const pKey = (s.platform || '').toLowerCase().trim();
                                                    const icon = socialIcons[pKey] || <LinkIcon className="w-4 h-4" />;
                                                    const platformLabels: Record<string, string> = {
                                                        facebook: 'Facebook',
                                                        fb: 'Facebook',
                                                        instagram: 'Instagram',
                                                        ig: 'Instagram',
                                                        linkedin: 'LinkedIn',
                                                        li: 'LinkedIn',
                                                        twitter: 'Twitter / X',
                                                        x: 'X (Twitter)',
                                                        youtube: 'YouTube',
                                                        yt: 'YouTube',
                                                        tiktok: 'TikTok',
                                                        github: 'GitHub',
                                                        gh: 'GitHub',
                                                        whatsapp: 'WhatsApp',
                                                        telegram: 'Telegram',
                                                    };
                                                    const platformStyles: Record<string, { bg: string; text: string; border: string }> = {
                                                        facebook:  { bg: isDark ? 'bg-[#151518]' : 'bg-[#F0F5FF]', text: isDark ? 'text-blue-400' : 'text-blue-600', border: isDark ? 'border-[#2A2A2F]' : 'border-blue-200/60' },
                                                        fb:        { bg: isDark ? 'bg-[#151518]' : 'bg-[#F0F5FF]', text: isDark ? 'text-blue-400' : 'text-blue-600', border: isDark ? 'border-[#2A2A2F]' : 'border-blue-200/60' },
                                                        instagram: { bg: isDark ? 'bg-[#151518]' : 'bg-[#FDF2F8]', text: isDark ? 'text-fuchsia-400' : 'text-fuchsia-600', border: isDark ? 'border-[#2A2A2F]' : 'border-fuchsia-200/60' },
                                                        ig:        { bg: isDark ? 'bg-[#151518]' : 'bg-[#FDF2F8]', text: isDark ? 'text-fuchsia-400' : 'text-fuchsia-600', border: isDark ? 'border-[#2A2A2F]' : 'border-fuchsia-200/60' },
                                                        linkedin:  { bg: isDark ? 'bg-[#151518]' : 'bg-[#F0F9FF]', text: isDark ? 'text-sky-400' : 'text-sky-600', border: isDark ? 'border-[#2A2A2F]' : 'border-sky-200/60' },
                                                        li:        { bg: isDark ? 'bg-[#151518]' : 'bg-[#F0F9FF]', text: isDark ? 'text-sky-400' : 'text-sky-600', border: isDark ? 'border-[#2A2A2F]' : 'border-sky-200/60' },
                                                        twitter:   { bg: isDark ? 'bg-[#151518]' : 'bg-[#F5F3EE]', text: isDark ? 'text-[#B5B1A8]' : 'text-[#17171A]', border: isDark ? 'border-[#2A2A2F]' : 'border-[#E5E1D8]' },
                                                        x:         { bg: isDark ? 'bg-[#151518]' : 'bg-[#F5F3EE]', text: isDark ? 'text-[#B5B1A8]' : 'text-[#17171A]', border: isDark ? 'border-[#2A2A2F]' : 'border-[#E5E1D8]' },
                                                        youtube:   { bg: isDark ? 'bg-[#151518]' : 'bg-[#FEF2F2]', text: isDark ? 'text-red-400' : 'text-red-600', border: isDark ? 'border-[#2A2A2F]' : 'border-red-200/60' },
                                                        yt:        { bg: isDark ? 'bg-[#151518]' : 'bg-[#FEF2F2]', text: isDark ? 'text-red-400' : 'text-red-600', border: isDark ? 'border-[#2A2A2F]' : 'border-red-200/60' },
                                                        tiktok:    { bg: isDark ? 'bg-[#151518]' : 'bg-[#F0FDFA]', text: isDark ? 'text-cyan-300' : 'text-teal-700', border: isDark ? 'border-[#2A2A2F]' : 'border-teal-200/60' },
                                                        github:    { bg: isDark ? 'bg-[#151518]' : 'bg-[#FAF5FF]', text: isDark ? 'text-purple-300' : 'text-purple-700', border: isDark ? 'border-[#2A2A2F]' : 'border-purple-200/60' },
                                                        gh:        { bg: isDark ? 'bg-[#151518]' : 'bg-[#FAF5FF]', text: isDark ? 'text-purple-300' : 'text-purple-700', border: isDark ? 'border-[#2A2A2F]' : 'border-purple-200/60' },
                                                        whatsapp:  { bg: isDark ? 'bg-[#151518]' : 'bg-[#ECFDF5]', text: isDark ? 'text-emerald-400' : 'text-emerald-600', border: isDark ? 'border-[#2A2A2F]' : 'border-emerald-200/60' },
                                                        telegram:  { bg: isDark ? 'bg-[#151518]' : 'bg-[#F0F9FF]', text: isDark ? 'text-sky-400' : 'text-sky-600', border: isDark ? 'border-[#2A2A2F]' : 'border-sky-200/60' },
                                                    };
                                                    const currentStyle = platformStyles[pKey] || { 
                                                        bg: isDark ? 'bg-[#151518]' : 'bg-[#F5F3EE]', 
                                                        text: isDark ? 'text-[#D4AF5A]' : 'text-[#A98225]', 
                                                        border: isDark ? 'border-[#2A2A2F]' : 'border-[#E5E1D8]' 
                                                    };
                                                    const label = platformLabels[pKey] || s.platform;

                                                    return (
                                                        <motion.a 
                                                            whileHover={{ scale: 1.02, y: -2 }} 
                                                            whileTap={{ scale: 0.98 }} 
                                                            key={i} 
                                                            href={s.url} 
                                                            target="_blank" 
                                                            rel="noopener noreferrer" 
                                                            className="social-btn group flex items-center justify-between px-4 py-3.5 rounded-[20px] font-semibold text-[14px]"
                                                        >
                                                            <div className="flex items-center gap-3 min-w-0">
                                                                <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${currentStyle.bg} ${currentStyle.text} border ${currentStyle.border} shadow-inner group-hover:scale-110 transition-transform`}>
                                                                    {icon}
                                                                </div>
                                                                <div className="min-w-0">
                                                                    <div className={`font-bold truncate text-[14px] transition-colors ${isDark ? 'text-white group-hover:text-[#F4D77D]' : 'text-[#17171A] group-hover:text-[#A98225]'}`}>
                                                                        {label}
                                                                    </div>
                                                                </div>
                                                            </div>
                                                            <ChevronRight className="w-4 h-4 text-[#77746D] group-hover:text-[#D4AF5A] group-hover:translate-x-1 transition-all shrink-0 ml-2" />
                                                        </motion.a>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    )}

                                    {(!pd.socials?.length && !pd.email && !pd.phone && !pd.website && !profile.payment_details?.length) && (
                                        <div className="text-center py-12 glass rounded-[26px] border border-dashed border-[#2A2A2F]">
                                            <div className="w-14 h-14 rounded-2xl mx-auto mb-3 flex items-center justify-center bg-[#151518] text-[#D4AF5A] border border-[#2A2A2F]">
                                                <Sprout className="w-7 h-7" />
                                            </div>
                                            <div className="text-white font-bold text-[15px]">Profile is being curated</div>
                                            <div className="text-[#77746D] text-[13px] mt-1">Check back soon for updated contacts and media.</div>
                                        </div>
                                    )}
                                </div>
                            )}

                            {isStoreEnabled && isBusinessAccount && activeTab === "store" && (
                                <div className="space-y-8">
                                    {!hasStore ? (
                                        <div className="text-center py-16 glass rounded-[28px] border border-dashed border-[#2A2A2F]">
                                            <div className="w-16 h-16 rounded-2xl mx-auto mb-4 flex items-center justify-center bg-[#151518] text-[#D4AF5A] border border-[#2A2A2F]">
                                                <ShoppingBag className="w-8 h-8" />
                                            </div>
                                            <h4 className="text-white font-bold text-base">Store Catalog Empty</h4>
                                            <p className="text-[#77746D] text-[13px] mt-1 max-w-xs mx-auto">No listings published yet. Check back soon!</p>
                                        </div>
                                    ) : (
                                        <>
                                            {/* Products Preview */}
                                            {featuredProducts.length > 0 && (
                                                <div>
                                                    <div className="flex items-center justify-between mb-4 px-1">
                                                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-[0.18em] bg-[#151518] text-[#D4AF5A] border border-[#2A2A2F]">
                                                            <ShoppingBag className="w-3.5 h-3.5" /> Featured Products
                                                        </span>
                                                        <Link href={`/p/${profile.username}/store`} className="text-[12px] font-bold text-[#D4AF5A] hover:text-[#F4D77D] flex items-center gap-1 transition-colors">
                                                            See all <ChevronRight className="w-3.5 h-3.5" />
                                                        </Link>
                                                    </div>
                                                    <div className="flex flex-col gap-4">
                                                        {featuredProducts.map((product: any) => (
                                                            <Link href={`/p/${profile.username}/store`} key={product.id} className="block no-underline group">
                                                                <motion.div whileHover={{ y: -3 }} className="glass-panel rounded-[24px] overflow-hidden border border-[#2A2A2F] group-hover:border-[#D4AF5A]/50 transition-all shadow-sm group-hover:shadow-[0_12px_30px_rgba(212,175,90,0.12)]">
                                                                    {product.image_path && (
                                                                        <div className="h-48 overflow-hidden relative bg-[#0D0D0F]">
                                                                            <img src={`/storage/${product.image_path}`} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                                                                            <div className="absolute inset-0 bg-gradient-to-t from-[#0D0D0F]/80 via-transparent to-transparent opacity-70" />
                                                                            <div className="absolute top-3 right-3 bg-[#151518]/90 backdrop-blur-md text-[#F4D77D] border border-[#D4AF5A]/40 px-3 py-1.5 rounded-xl font-black text-[13px] shadow-lg">
                                                                                {product.is_price_variable ? "Custom Quote" : `₱${Number(product.price).toLocaleString()}`}
                                                                            </div>
                                                                        </div>
                                                                    )}
                                                                    <div className="p-5">
                                                                        <div className="flex justify-between items-start gap-3 mb-2">
                                                                            <h3 className="font-extrabold text-[16px] text-white leading-tight group-hover:text-[#F4D77D] transition-colors">
                                                                                {product.name}
                                                                            </h3>
                                                                            {!product.image_path && (
                                                                                <div className="bg-[#151518] text-[#F4D77D] border border-[#D4AF5A]/30 px-2.5 py-1 rounded-xl font-black text-[13px] whitespace-nowrap shadow-sm">
                                                                                    {product.is_price_variable ? "Custom Quote" : `₱${Number(product.price).toLocaleString()}`}
                                                                                </div>
                                                                            )}
                                                                        </div>
                                                                        {product.description && (
                                                                            <p className="text-[#B5B1A8] text-[13px] leading-relaxed line-clamp-2">{product.description}</p>
                                                                        )}
                                                                        <div className="mt-3.5 pt-3 border-t border-[#2A2A2F] flex items-center justify-between text-[12px] font-semibold text-[#77746D]">
                                                                            <span>Physical Card Catalog</span>
                                                                            <span className="text-[#D4AF5A] group-hover:translate-x-1 transition-transform flex items-center gap-1 font-bold">
                                                                                View in Store <ArrowRight className="w-3.5 h-3.5" />
                                                                            </span>
                                                                        </div>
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
                                                    <div className="flex items-center justify-between mb-4 px-1">
                                                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-[0.18em] bg-[#151518] text-[#D4AF5A] border border-[#2A2A2F]">
                                                            <Target className="w-3.5 h-3.5" /> Featured Services
                                                        </span>
                                                        <Link href={`/p/${profile.username}/store`} className="text-[12px] font-bold text-[#D4AF5A] hover:text-[#F4D77D] flex items-center gap-1 transition-colors">
                                                            See all <ChevronRight className="w-3.5 h-3.5" />
                                                        </Link>
                                                    </div>
                                                    <div className="flex flex-col gap-4">
                                                        {featuredServices.map((product: any) => (
                                                            <Link href={`/p/${profile.username}/store`} key={product.id} className="block no-underline group">
                                                                <motion.div whileHover={{ y: -3 }} className="glass-panel rounded-[24px] overflow-hidden border border-[#2A2A2F] group-hover:border-[#D4AF5A]/60 transition-all shadow-sm group-hover:shadow-[0_12px_30px_rgba(124,58,237,0.15)]">
                                                                    {product.image_path && (
                                                                        <div className="h-44 overflow-hidden relative bg-[#0D0D0F]">
                                                                            <img src={`/storage/${product.image_path}`} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                                                                            <div className="absolute inset-0 bg-gradient-to-t from-[#0D0D0F]/80 via-transparent to-transparent opacity-70" />
                                                                            <div className="absolute top-3 right-3 bg-[#151518]/90 backdrop-blur-md text-[#F4D77D] border border-[#D4AF5A]/40 px-3 py-1.5 rounded-xl font-black text-[13px] shadow-lg">
                                                                                {product.is_price_variable ? (
                                                                                    "Custom Quote"
                                                                                ) : (
                                                                                    `₱${Number(product.price).toLocaleString()}`
                                                                                )}
                                                                            </div>
                                                                        </div>
                                                                    )}
                                                                    <div className="p-5">
                                                                        <div className="flex justify-between items-start gap-3 mb-2">
                                                                            <h3 className="font-extrabold text-[16px] text-white leading-tight group-hover:text-[#F4D77D] transition-colors">
                                                                                {product.name}
                                                                            </h3>
                                                                            {!product.image_path && (
                                                                                <div className="bg-[#151518] text-[#F4D77D] border border-[#D4AF5A]/30 px-2.5 py-1 rounded-xl font-black text-[13px] text-right shadow-sm whitespace-nowrap">
                                                                                    {product.is_price_variable ? (
                                                                                        "Custom Quote"
                                                                                    ) : (
                                                                                        `₱${Number(product.price).toLocaleString()}`
                                                                                    )}
                                                                                </div>
                                                                            )}
                                                                        </div>
                                                                        {product.service_delivery && (
                                                                            <div className="flex items-center gap-1.5 text-[11px] text-[#B5B1A8] font-bold mb-2.5 bg-[#151518] border border-[#2A2A2F] inline-flex px-2.5 py-1 rounded-lg">
                                                                                <Clock className="w-3.5 h-3.5 text-[#D4AF5A]" /> Est. {product.service_delivery}
                                                                            </div>
                                                                        )}
                                                                        {product.description && (
                                                                            <p className="text-[#B5B1A8] text-[13px] leading-relaxed line-clamp-2">{product.description}</p>
                                                                        )}
                                                                        <div className="mt-3.5 pt-3 border-t border-[#2A2A2F] flex items-center justify-between text-[12px] font-semibold text-[#77746D]">
                                                                            <span>Service Inquiry</span>
                                                                            <span className="text-[#D4AF5A] group-hover:translate-x-1 transition-transform flex items-center gap-1 font-bold">
                                                                                Book / Inquire <ArrowRight className="w-3.5 h-3.5" />
                                                                            </span>
                                                                        </div>
                                                                    </div>
                                                                </motion.div>
                                                            </Link>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}
                                            
                                            {products.length > 0 && (profile as any).nfc_active && (
                                                <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className="mt-8">
                                                    <Link 
                                                        href={`/p/${profile.username}/store`} 
                                                        className="w-full text-center bg-gradient-to-r from-[#D4AF5A] via-[#8B5CF6] to-[#9333EA] hover:brightness-110 text-white font-bold py-4 px-6 rounded-2xl transition-all text-[15px] border border-[#D4AF5A]/35 shadow-[0_8px_24px_rgba(124,58,237,0.35)] flex items-center justify-center gap-2 cursor-pointer no-underline"
                                                    >
                                                        <ShoppingBag className="w-5 h-5" />
                                                        <span>View Full Store Catalog ({products.length})</span>
                                                        <ArrowRight className="w-4 h-4 ml-1" />
                                                    </Link>
                                                </motion.div>
                                            )}
                                        </>
                                    )}
                                </div>
                            )}
                        </motion.div>
                    </AnimatePresence>
                    </div>

                    <div className="mt-14 mb-8 flex flex-col items-center gap-4 pointer-events-auto">
                        {/* Guarantee Trust Banner matching modal */}
                        <div className={`w-full max-w-sm border rounded-2xl p-3.5 flex items-center gap-3 text-left shadow-lg ${isDark ? 'bg-[#151518] border-[#2A2A2F]' : 'bg-[#FFFFFF] border-[#E5E1D8]'}`}>
                            <div className="w-6 h-6 rounded-full bg-[#10B981]/15 text-[#10B981] border border-[#10B981]/30 flex items-center justify-center shrink-0">
                                <Check className="w-3.5 h-3.5" />
                            </div>
                            <div className="text-xs leading-snug">
                                <span className={`font-bold ${isDark ? 'text-white' : 'text-[#111318]'}`}>One-time purchase, lifetime access. </span>
                                <span className={isDark ? 'text-[#B5B1A8]' : 'text-[#5F5D57]'}>No mandatory monthly contracts to keep your card working.</span>
                            </div>
                        </div>

                        {/* Primary CTA matching modal */}
                        <motion.button 
                            whileHover={{ scale: 1.02, y: -1 }} 
                            whileTap={{ scale: 0.98 }}
                            onClick={() => setPromoOpen(true)}
                            className="w-full max-w-sm py-4 px-6 rounded-2xl font-black text-sm text-[#0D0D0F] bg-gradient-to-r from-[#D4AF5A] to-[#F4D77D] hover:brightness-105 shadow-[0_10px_28px_rgba(212,175,90,0.25)] transition-all flex items-center justify-center gap-2 cursor-pointer border border-[#D4AF5A]/40"
                        >
                            <Sparkles className="w-4 h-4 text-[#0D0D0F]" />
                            <span>Get Your Own Card</span>
                            <ArrowRight className="w-4 h-4 ml-0.5" />
                        </motion.button>

                        <button 
                            onClick={() => setPromoOpen(true)}
                            className="inline-flex items-center gap-2 text-[#77746D] text-xs font-semibold tracking-wider hover:text-[#D4AF5A] transition-colors cursor-pointer"
                        >
                            <Sparkles className="w-3 h-3 text-[#D4AF5A]" />
                            <span>Powered by ArhiLikha NFC • iOS & Android Ready</span>
                        </button>
                    </div>
                </motion.div>
            </div>

            {/* ── FLOATING DOCK NAVIGATION ──────────────────────────── */}
            <motion.div initial={{ y: 100, opacity: 0, x: '-50%' }} animate={{ y: 0, opacity: 1, x: '-50%' }} transition={{ delay: 0.5, type: "spring", damping: 20 }} className="floating-dock">
                <button className={`dock-item ${activeTab === 'profile' ? 'active' : ''}`} onClick={() => handleDockTabChange('profile')}>
                    <User className="w-4 h-4 shrink-0" />
                    <span>Profile</span>
                    {activeTab === 'profile' && (
                        <motion.div layoutId="dock-indicator" className="dock-indicator" transition={{ type: 'spring', stiffness: 400, damping: 30 }}>
                            <span className="absolute top-1.5 right-2 w-1.5 h-1.5 rounded-full bg-[#C9A227]" />
                        </motion.div>
                    )}
                </button>
                {isStoreEnabled && isBusinessAccount && (profile as any).nfc_active && (
                    <button className={`dock-item ${activeTab === 'store' ? 'active' : ''}`} onClick={() => handleDockTabChange('store')}>
                        <ShoppingBag className="w-4 h-4 shrink-0" />
                        <span>Store {hasStore && <span className="bg-[#1B1B1F] text-[#C9A227] border border-[#2A2A2F] text-[10px] px-1.5 py-0.5 rounded-full ml-1">{products.length}</span>}</span>
                        {activeTab === 'store' && (
                            <motion.div layoutId="dock-indicator" className="dock-indicator" transition={{ type: 'spring', stiffness: 400, damping: 30 }}>
                                <span className="absolute top-1.5 right-2 w-1.5 h-1.5 rounded-full bg-[#C9A227]" />
                            </motion.div>
                        )}
                    </button>
                )}
                {(profile as any).nfc_active && (
                    <Link href={`/p/${profile.username}/portfolio`} className={`dock-item ${activeTab === 'portfolio' ? 'active' : ''}`}>
                        <FolderOpen className="w-4 h-4 shrink-0" />
                        <span>Portfolio</span>
                        {activeTab === 'portfolio' && (
                            <motion.div layoutId="dock-indicator" className="dock-indicator" transition={{ type: 'spring', stiffness: 400, damping: 30 }}>
                                <span className="absolute top-1.5 right-2 w-1.5 h-1.5 rounded-full bg-[#C9A227]" />
                            </motion.div>
                        )}
                    </Link>
                )}
            </motion.div>

            {/* ── TOAST ─────────────────────────────────────────────────── */}
            <AnimatePresence>
                {saveToast && (
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }} className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50">
                        <div
                            onClick={() => {
                                if (saveToast.includes('card')) {
                                    setPromoOpen(true);
                                    setSaveToast('');
                                }
                            }}
                            className={`glass text-white text-[14px] font-bold px-6 py-3.5 rounded-full shadow-2xl whitespace-nowrap flex items-center gap-2 border-[#2A2A2F] ${saveToast.includes('card') ? 'cursor-pointer hover:border-[#D4AF5A]/60 bg-[#1B1B1F]' : ''}`}
                        >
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
                            <button onClick={() => setGuestSaveOpen(false)} className="absolute top-6 right-6 w-8 h-8 rounded-full bg-[#151518] border border-[#2A2A2F] flex items-center justify-center text-sm text-[#77746D] hover:text-white transition-all">✕</button>
                            <div className="w-20 h-20 rounded-[24px] bg-gradient-to-br from-[#D4AF5A] to-[#A98225] border border-[#D4AF5A]/30 flex items-center justify-center text-4xl mx-auto mb-6 shadow-[0_12px_40px_rgba(124,58,237,0.3)]"><Globe className="w-8 h-8 text-[#F4D77D]" /></div>
                            <h2 className={`text-[24px] font-black mb-2 ${isDark ? 'text-white' : 'text-[#111318]'}`}>Save Profiles Forever</h2>
                            <p className={`text-[14px] leading-relaxed mb-8 max-w-xs mx-auto ${isDark ? 'text-[#B5B1A8]' : 'text-[#5F5D57]'}`}>Create a free ArhiLikha account to build your personal digital address book.</p>
                            <div className={`glass rounded-[24px] p-5 mb-8 text-left space-y-4 border ${isDark ? 'border-[#2A2A2F]' : 'border-[#E8E4DC]'}`}>
                                {[{ icon: <Smartphone className="w-5 h-5 text-[#D4AF5A]" />, text: "Save unlimited NFC profiles" }, { icon: <Search className="w-5 h-5 text-[#D4AF5A]" />, text: "Browse your network anytime" }, { icon: <Unlock className="w-5 h-5 text-[#D4AF5A]" />, text: "100% free to connect and save" }].map(({ icon, text }) => (
                                    <div key={text} className={`flex items-center gap-4 text-[14px] font-semibold ${isDark ? 'text-white' : 'text-[#17171A]'}`}><span className={`w-10 h-10 flex items-center justify-center rounded-xl border ${isDark ? 'bg-[#151518] border-[#2A2A2F]' : 'bg-[#FAF8F5] border-[#E5E1D8]'}`}>{icon}</span><span>{text}</span></div>
                                ))}
                            </div>
                            <div className="space-y-3">
                                <Link href={`/register?connect=${profile.id}&redirect=/p/${profile.username}`} className="block w-full btn-primary py-4 rounded-2xl font-bold text-white text-[15px]">Create Free Account →</Link>
                                <Link href={`/login?connect=${profile.id}&redirect=/p/${profile.username}`} className={`block w-full py-4 rounded-2xl text-[15px] font-bold border transition-all ${isDark ? 'bg-[#151518] border-[#2A2A2F] text-[#B5B1A8] hover:text-white hover:bg-[#222226]' : 'bg-white border-[#E0DCD3] text-[#5F5D57] hover:text-[#17171A] hover:bg-stone-50'}`}>I already have an account</Link>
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
                                <h2 className={`text-[22px] font-black flex items-center gap-2 ${isDark ? 'text-white' : 'text-[#111318]'}`}><CreditCard className={`w-5 h-5 ${isDark ? 'text-[#D4AF5A]' : 'text-[#966E12]'}`} /> Pay / Transfer</h2>
                                <button onClick={() => { setPayOpen(false); setSelectedQr(null); }} className="w-8 h-8 rounded-full bg-[#151518] border border-[#2A2A2F] flex items-center justify-center text-sm text-[#77746D] hover:text-white transition-all">✕</button>
                            </div>
                            <p className={`text-[14px] mb-6 font-medium ${isDark ? 'text-[#B5B1A8]' : 'text-[#5F5D57]'}`}>Select a payment method to view the QR code.</p>
                            <div className="space-y-3 mb-6">
                                {profile.payment_details.map(pm => (
                                    <button key={pm.id} onClick={() => setSelectedQr(selectedQr?.id === pm.id ? null : pm)}
                                        className={`w-full flex items-center gap-4 p-4 rounded-[20px] text-left transition-all border ${selectedQr?.id === pm.id ? 'bg-[#D4AF5A]/15 border-[#D4AF5A] shadow-md' : isDark ? 'bg-[#1B1B1F] border-[#2A2A2F] hover:bg-[#222226] hover:border-[#D4AF5A]/40' : 'bg-white border-[#E5E1D8] hover:border-[#D4AF5A] hover:bg-stone-50 shadow-sm'}`}>
                                        <div className="w-12 h-12 rounded-2xl bg-[#151518] border border-[#D4AF5A]/30 text-[#D4AF5A] flex items-center justify-center text-xl font-bold flex-shrink-0 shadow-inner">{pm.bank_name?.[0] || <CreditCard className="w-5 h-5 text-[#D4AF5A]" />}</div>
                                        <div className="flex-1 min-w-0">
                                            <div className={`font-bold text-[15px] ${isDark ? 'text-white' : 'text-[#111318]'}`}>{pm.label}</div><div className={`text-[13px] font-medium ${isDark ? 'text-[#B5B1A8]' : 'text-[#5F5D57]'}`}>{pm.bank_name}{pm.account_number ? ` · ${pm.account_number}` : ''}</div>
                                        </div>
                                        <div className={`text-[#D4AF5A] text-sm transition-transform duration-300 ${selectedQr?.id === pm.id ? 'rotate-90' : ''}`}>▶</div>
                                    </button>
                                ))}
                            </div>
                            <AnimatePresence>
                                {selectedQr?.qr_image_url && (
                                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                                        <div className="text-center bg-white rounded-[24px] p-6 mb-4 shadow-xl mt-4">
                                            <img src={selectedQr.qr_image_url} alt={`${selectedQr.label} QR`} className="w-full max-w-[280px] h-auto mx-auto object-contain rounded-xl shadow-sm" />
                                            <p className="text-gray-900 text-[16px] mt-4 font-black">{selectedQr.bank_name}</p>
                                            {selectedQr.account_number && <p className="text-gray-600 text-[14px] font-bold">{selectedQr.account_number}</p>}
                                            <a 
                                                href={selectedQr.qr_image_url} 
                                                download={`${selectedQr.bank_name}-QR.png`}
                                                target="_blank" 
                                                rel="noopener noreferrer" 
                                                className="mt-4 inline-flex items-center justify-center gap-2 bg-[#151518] text-[#D4AF5A] hover:bg-[#222226] border border-[#D4AF5A]/40 px-5 py-2.5 rounded-full font-bold text-[14px] transition-all"
                                            >
                                                <Download className="w-4 h-4 text-[#D4AF5A]" /> Download QR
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
                                <h2 className={`text-[22px] font-black flex items-center gap-2 ${isDark ? 'text-white' : 'text-[#111318]'}`}><Handshake className={`w-5 h-5 ${isDark ? 'text-[#D4AF5A]' : 'text-[#966E12]'}`} /> Share Contact</h2>
                                <button onClick={() => setLeadOpen(false)} className="w-8 h-8 rounded-full bg-[#151518] border border-[#2A2A2F] flex items-center justify-center text-sm text-[#77746D] hover:text-white transition-all">✕</button>
                            </div>
                            {leadSuccess ? (
                                <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-10">
                                    <div className="text-6xl mb-5 text-[#F4D77D]"><PartyPopper className="w-14 h-14 mx-auto text-[#D4AF5A]" /></div>
                                    <h3 className={`text-[24px] font-black mb-2 ${isDark ? 'text-white' : 'text-[#111318]'}`}>Contact Sent!</h3><p className={`text-[15px] ${isDark ? 'text-[#B5B1A8]' : 'text-[#5F5D57]'}`}>{profile.name.split(' ')[0]} will be in touch soon.</p>
                                    <button onClick={() => setLeadOpen(false)} className="mt-8 btn-primary w-full py-4 rounded-2xl text-[15px] font-bold text-white shadow-lg">Done</button>
                                </motion.div>
                            ) : (
                                <form onSubmit={submitLead} className="space-y-4">
                                    {[{ label: 'Full Name *', type: 'text', key: 'lead_name', placeholder: 'Your full name', required: true }, { label: 'Email Address *', type: 'email', key: 'lead_email', placeholder: 'your@email.com', required: true }, { label: 'Phone Number', type: 'tel', key: 'lead_phone', placeholder: '+63 9xx xxx xxxx', required: false }].map(f => (
                                        <div key={f.key}>
                                            <label className={`text-[11px] font-bold uppercase tracking-widest block mb-1.5 ${isDark ? 'text-[#B5B1A8]' : 'text-[#5F5D57]'}`}>{f.label}</label><input type={f.type} required={f.required} placeholder={f.placeholder} value={(leadForm as any)[f.key]} onChange={e => setLeadForm({ ...leadForm, [f.key]: e.target.value })} className={`w-full rounded-2xl px-4 py-3.5 text-[15px] font-medium focus:outline-none transition-colors border shadow-inner ${isDark ? 'bg-[#1B1B1F] border-[#2A2A2F] text-white placeholder-[#77746D] focus:border-[#D4AF5A] focus:bg-[#222226]' : 'bg-white border-[#E0DCD3] text-[#111318] placeholder-stone-400 focus:border-[#D4AF5A] focus:bg-white'}`} />
                                        </div>
                                    ))}
                                    <div>
                                        <label className={`text-[11px] font-bold uppercase tracking-widest block mb-1.5 ${isDark ? 'text-[#B5B1A8]' : 'text-[#5F5D57]'}`}>{ "Message" }</label><textarea rows={3} placeholder="Hi, I'd love to connect..." value={leadForm.message} onChange={e => setLeadForm({ ...leadForm, message: e.target.value })} className={`w-full rounded-2xl px-4 py-3.5 text-[15px] font-medium focus:outline-none transition-colors resize-none border shadow-inner ${isDark ? 'bg-[#1B1B1F] border-[#2A2A2F] text-white placeholder-[#77746D] focus:border-[#D4AF5A] focus:bg-[#222226]' : 'bg-white border-[#E0DCD3] text-[#111318] placeholder-stone-400 focus:border-[#D4AF5A] focus:bg-white'}`} />
                                    </div>
                                    {leadError && <p className="text-rose-400 text-sm font-semibold">{leadError}</p>}
                                    <button type="submit" disabled={leadLoading} className="w-full btn-primary py-4 mt-2 rounded-2xl font-bold text-[15px] text-white disabled:opacity-50 flex items-center justify-center gap-2 shadow-lg">
                                        {leadLoading ? <><span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Sending…</> : 'Send Contact →'}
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
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-[#0D0D0F]/95 z-[9999] flex items-center justify-center p-4 backdrop-blur-md" onClick={() => setSelectedImage(null)}>
                        <button className="absolute top-6 right-6 text-white bg-[#151518] border border-[#2A2A2F] hover:bg-[#222226] rounded-full w-12 h-12 flex items-center justify-center text-xl transition-all" onClick={() => setSelectedImage(null)}>✕</button>
                        <motion.img initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} transition={{ type: 'spring', damping: 25, stiffness: 300 }} src={selectedImage} className="max-w-full max-h-full object-contain rounded-2xl shadow-2xl border border-[#2A2A2F]" onClick={(e) => e.stopPropagation()} />
                    </motion.div>
                )}
            </AnimatePresence>
            {/* ── CARD PROMO MODAL ────────────────────────────────────── */}
            <PublicCardPromoModal
                isOpen={promoOpen}
                onClose={() => setPromoOpen(false)}
                cardholderName={profile.name}
                isAuthenticated={isAuthenticated}
            />
            </div>
    );
}
