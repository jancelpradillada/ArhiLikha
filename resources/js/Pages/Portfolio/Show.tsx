import { Head, Link } from '@inertiajs/react';
import { Portfolio, LayoutConfig } from '@/types';
import { motion, AnimatePresence } from 'framer-motion';
import { useState, useMemo, useRef, useEffect } from 'react';
import axios from 'axios';
import { Sun, Moon, Hammer, Target, Eye, Trophy, MapPin, Clock, Building, Building2, Users, Mail, Phone, User, Handshake, FolderOpen, ShoppingBag, Sparkles, FileText, ExternalLink, Calendar, TrendingUp, Quote, LayoutGrid, Rows3, ChevronDown, ChevronRight, ArrowLeft, Globe, Languages, Cpu, CreditCard, MessageCircle, BookOpen, Briefcase, Download, Send, Check, CheckCircle2, AlertCircle } from 'lucide-react';
import PublicCardPromoModal from '@/Components/PublicCardPromoModal';
import NfcTapBadge from '@/Components/NfcTapBadge';

interface RepresentativeInfo {
    id: number;
    name: string;
    username: string;
    avatar?: string;
    job_title?: string;
    department?: string;
    tagline?: string;
    bio?: string;
    email?: string;
    phone?: string;
    calendly_url?: string;
    socials?: { platform: string; url: string }[];
}

interface BusinessInfo {
    id: number;
    name: string;
    username: string;
    avatar?: string;
    cover_photo?: string;
    tagline?: string;
    industry?: string;
    bio?: string;
    address?: string;
    business_hours?: string;
    email?: string;
    phone?: string;
    website?: string;
    calendly_url?: string;
}

interface TeamMember {
    id: number;
    name: string;
    username: string;
    job_title?: string;
    avatar?: string;
}

interface PortfolioShowProps {
    profile: {
        id: number;
        name: string;
        username: string;
        email?: string;
        avatar?: string;
        phone?: string;
        tagline?: string;
        has_system_access: boolean;
        is_business?: boolean;
        is_main_business?: boolean;
        is_sub_account?: boolean;
    };
    representative?: RepresentativeInfo | null;
    business?: BusinessInfo | null;
    team_members?: TeamMember[];
    portfolio: Portfolio | null;
    parent_portfolio?: Portfolio | null;
}

export default function PortfolioShow({ profile, representative, business, team_members, portfolio, parent_portfolio }: PortfolioShowProps) {
    const actualPortfolio = parent_portfolio || portfolio;
    const initialViewMode = (actualPortfolio?.custom_data?.layout_type as 'signature' | 'editorial' | 'grid') || 'grid';

    const [selectedProject, setSelectedProject] = useState<any | null>(null);
    const [selectedImage, setSelectedImage]     = useState<string | null>(null);
    const [activeTag, setActiveTag]             = useState<string | null>(null);
    const [promoOpen, setPromoOpen]             = useState(false);
    const [portfolioTab, setPortfolioTab]       = useState<'works' | 'about' | 'experience'>('about');
    const [activeSubpage, setActiveSubpage]     = useState<'hub' | 'about' | 'experience' | 'projects' | 'contact'>('hub');
    const [viewMode, setViewMode]               = useState<'signature' | 'editorial' | 'grid'>(initialViewMode);
    const [leadForm, setLeadForm]               = useState({ lead_name: '', lead_email: '', lead_phone: '', message: '' });
    const [leadSuccess, setLeadSuccess]         = useState(false);
    const [leadLoading, setLeadLoading]         = useState(false);
    const [leadError, setLeadError]             = useState('');
    const dataSectionRef                        = useRef<HTMLDivElement>(null);

    const navigateToSubpage = (subpage: 'hub' | 'about' | 'experience' | 'projects' | 'contact') => {
        setActiveSubpage(subpage);
        if (subpage === 'projects') setPortfolioTab('works');
        else if (subpage === 'about') setPortfolioTab('about');
        else if (subpage === 'experience') setPortfolioTab('experience');
        if (typeof window !== 'undefined') {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    };
    const portfolioTabsContainerRef             = useRef<HTMLDivElement>(null);
    const portfolioTabRefs                      = useRef<Record<string, HTMLButtonElement | null>>({});
    const tagsContainerRef                      = useRef<HTMLDivElement>(null);
    const tagRefs                               = useRef<Record<string, HTMLButtonElement | null>>({});

    // Smart Scroll-Aware Floating Dock state
    const [dockVisible, setDockVisible]         = useState(true);
    const lastScrollY                           = useRef(0);

    useEffect(() => {
        const handleScroll = () => {
            const currentY = window.scrollY;
            if (currentY > 160) {
                if (currentY > lastScrollY.current + 8) {
                    setDockVisible(false); // hide on downward scroll
                } else if (currentY < lastScrollY.current - 8) {
                    setDockVisible(true); // reveal on upward scroll
                }
            } else {
                setDockVisible(true);
            }
            lastScrollY.current = currentY;
        };
        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const scrollPortfolioTabToCenter = (tabKey: string) => {
        const tabEl = portfolioTabRefs.current[tabKey];
        const container = portfolioTabsContainerRef.current;
        if (tabEl && container) {
            const scrollLeft = tabEl.offsetLeft - (container.clientWidth / 2) + (tabEl.clientWidth / 2);
            container.scrollTo({ left: Math.max(0, scrollLeft), behavior: 'smooth' });
        }
    };

    const scrollTagToCenter = (tagKey: string) => {
        const tagEl = tagRefs.current[tagKey];
        const container = tagsContainerRef.current;
        if (tagEl && container) {
            const scrollLeft = tagEl.offsetLeft - (container.clientWidth / 2) + (tagEl.clientWidth / 2);
            container.scrollTo({ left: Math.max(0, scrollLeft), behavior: 'smooth' });
        }
    };

    useEffect(() => {
        scrollPortfolioTabToCenter(portfolioTab);
    }, [portfolioTab]);

    useEffect(() => {
        scrollTagToCenter(activeTag || '__all__');
    }, [activeTag]);

    const scrollToData = (smooth = true) => {
        if (dataSectionRef.current) {
            const offset = 80;
            const bodyRect = document.body.getBoundingClientRect().top;
            const elementRect = dataSectionRef.current.getBoundingClientRect().top;
            const elementPosition = elementRect - bodyRect;
            const offsetPosition = elementPosition - offset;

            window.scrollTo({
                top: Math.max(0, offsetPosition),
                behavior: smooth ? 'smooth' : 'auto'
            });
        }
    };

    const handleTabSwitch = (tab: 'works' | 'about' | 'experience') => {
        setPortfolioTab(tab);
        setTimeout(() => scrollPortfolioTabToCenter(tab), 50);
        if (typeof window !== 'undefined' && window.innerWidth < 1024) {
            setTimeout(() => scrollToData(true), 60);
        }
    };

    const handleViewModeSwitch = (mode: 'signature' | 'editorial' | 'grid') => {
        setViewMode(mode);
        if (typeof window !== 'undefined' && window.innerWidth < 1024) {
            setTimeout(() => scrollToData(true), 60);
        }
    };

    useEffect(() => {
        if (typeof window !== 'undefined') {
            const urlParams = new URLSearchParams(window.location.search);
            const tabParam = urlParams.get('tab');
            const subpageParam = urlParams.get('subpage');
            const hasHash = window.location.hash;

            if (subpageParam && ['hub', 'about', 'experience', 'projects', 'works', 'contact'].includes(subpageParam)) {
                setActiveSubpage(subpageParam === 'works' ? 'projects' : (subpageParam as any));
            } else if (tabParam && ['works', 'about', 'experience', 'contact'].includes(tabParam)) {
                setActiveSubpage(tabParam === 'works' ? 'projects' : (tabParam as any));
                setPortfolioTab(tabParam === 'contact' ? 'about' : tabParam as any);
            } else if (hasHash) {
                const cleanHash = hasHash.toLowerCase().replace('#', '');
                if (['projects', 'works', 'portfolio'].includes(cleanHash)) {
                    setActiveSubpage('projects');
                    setPortfolioTab('works');
                } else if (cleanHash === 'about') {
                    setActiveSubpage('about');
                    setPortfolioTab('about');
                } else if (['experience', 'skills', 'timeline'].includes(cleanHash)) {
                    setActiveSubpage('experience');
                    setPortfolioTab('experience');
                } else if (['contact', 'inquire'].includes(cleanHash)) {
                    setActiveSubpage('contact');
                }
            }
        }
    }, []);

    const availabilityMap: Record<string, { label: string; dotColor: string; bg: string; border: string }> = {
        available_freelance: { label: 'Available for Projects & Freelance', dotColor: '#10b981', bg: 'rgba(16,185,129,0.12)', border: 'rgba(16,185,129,0.3)' },
        available_fulltime: { label: 'Open to Full-Time Roles', dotColor: '#10b981', bg: 'rgba(16,185,129,0.12)', border: 'rgba(16,185,129,0.3)' },
        open_advisory: { label: 'Open for Consulting & Advisory', dotColor: '#3b82f6', bg: 'rgba(59,130,246,0.12)', border: 'rgba(59,130,246,0.3)' },
        booked: { label: 'Booked / Limited Availability', dotColor: '#f59e0b', bg: 'rgba(245,158,11,0.12)', border: 'rgba(245,158,11,0.3)' },
    };

    const isMainBusiness    = !!profile.is_main_business || (!!profile.is_business && !profile.is_sub_account);
    const isTeamMember      = !!profile.is_sub_account && !!business;
    const isBusinessAccount = isMainBusiness || isTeamMember;

    const actualRepresentative = representative || {
        id: profile.id,
        name: profile.name,
        username: profile.username,
        avatar: profile.avatar,
        tagline: profile.tagline,
        email: profile.email,
        job_title: undefined,
        department: undefined,
        bio: undefined,
        phone: undefined,
    };

    const repInitials = actualRepresentative.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
    const businessName = business ? business.name : profile.name;
    const businessInitials = businessName.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
    const displayName = isMainBusiness
        ? (business?.name || profile.name)
        : (actualRepresentative.name || businessName);
    const displayRole = isMainBusiness
        ? (business?.industry || 'Commercial Enterprise & Design Studio')
        : (actualRepresentative.job_title || business?.industry || (isBusinessAccount ? 'Commercial Specialist' : 'Professional Portfolio'));

    // ── Ghost Mode / Unsubscribed check ─────────────────────────────────────
    if (!profile.has_system_access || !actualPortfolio) {
        return (
            <>
                <Head title={`${profile.name}'s Portfolio — ArhiLikha`} />
                <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center bg-[#0D0D0F] relative overflow-hidden">
                    <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full bg-[#C9A227]/12 blur-3xl pointer-events-none" />
                    <div className="relative z-10 max-w-md w-full bg-[#1B1B1F]/90 backdrop-blur-2xl border border-[#2A2A2F] rounded-3xl p-8 md:p-10 shadow-2xl">
                        <div className="w-16 h-16 rounded-2xl bg-[#C9A227]/15 border border-[#C9A227]/25 flex items-center justify-center text-[#C9A227] mx-auto mb-5 shadow-inner">
                            <Hammer className="w-8 h-8" />
                        </div>
                        <h1 className="text-2xl font-black text-white mb-3 tracking-tight">Portfolio Under Construction</h1>
                        <p className="text-white/60 text-xs md:text-sm leading-relaxed mb-6">
                            {profile.name} is currently curating their signature projects and case studies. Check back soon or visit their digital profile!
                        </p>
                        <Link 
                            href={`/p/${profile.username}`} 
                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#C9A227] hover:bg-[#B88E18] text-[#FFFFFF] font-bold text-xs transition-all shadow-lg shadow-[#C9A227]/25"
                        >
                            <span>← Back to Profile Card</span>
                        </Link>
                    </div>
                </div>
            </>
        );
    }

    const parentData = parent_portfolio?.custom_data || {};
    const ownData    = portfolio?.custom_data || {};

    const data = isTeamMember
        ? {
            ...parentData,
            availability_status: ownData.availability_status || parentData.availability_status,
            cta_text: ownData.cta_text || `Inquire With ${actualRepresentative.name.split(' ')[0]}`,
            cta_link: ownData.cta_link || actualRepresentative.calendly_url || `mailto:${actualRepresentative.email || business?.email || profile.email}`,
            projects: (ownData.projects && ownData.projects.length > 0) ? ownData.projects : (parentData.projects || []),
            highlights: (parentData.highlights && parentData.highlights.length > 0) ? parentData.highlights : (ownData.highlights || []),
            about_us: parentData.about_us || ownData.about_us,
            company_mission: parentData.company_mission || ownData.company_mission,
            company_vision: parentData.company_vision || ownData.company_vision,
            skills: (parentData.skills && parentData.skills.length > 0) ? parentData.skills : (ownData.skills || []),
            skill_proficiencies: (parentData.skill_proficiencies && parentData.skill_proficiencies.length > 0) ? parentData.skill_proficiencies : (ownData.skill_proficiencies || []),
            languages: (parentData.languages && parentData.languages.length > 0) ? parentData.languages : (ownData.languages || []),
            experiences: (parentData.experiences && parentData.experiences.length > 0) ? parentData.experiences : (ownData.experiences || []),
            certifications: (parentData.certifications && parentData.certifications.length > 0) ? parentData.certifications : (ownData.certifications || []),
            education: (ownData.education && ownData.education.length > 0) ? ownData.education : (parentData.education || []),
        }
        : (portfolio?.custom_data || parent_portfolio?.custom_data || {});

    const aboutUs        = data.about_us || actualRepresentative.bio || business?.bio || '';
    const companyMission = data.company_mission || '';
    const companyVision  = data.company_vision || '';
    const heroStatement  = data.hero_statement || actualRepresentative.tagline || profile.tagline || '';
    const highlights     = data.highlights || [];
    const projects       = data.projects || [];
    const skills         = data.skills || [];

    const targetUserId = actualRepresentative.id || profile.id;

    async function handleLeadSubmit(e: React.FormEvent) {
        e.preventDefault();
        setLeadLoading(true);
        setLeadError('');
        try {
            await axios.post('/leads', {
                ...leadForm,
                business_user_id: targetUserId,
            });
            setLeadSuccess(true);
            setLeadForm({ lead_name: '', lead_email: '', lead_phone: '', message: '' });
        } catch (err: any) {
            setLeadError(err?.response?.data?.message || 'Something went wrong while submitting. Please try again.');
        } finally {
            setLeadLoading(false);
        }
    }

    const privacy = (profile as any)?.profile_data?.privacy || (business as any)?.privacy || {};
    const canShowPhone = privacy.show_phone !== false;
    const canShowEmail = privacy.show_email !== false;
    const canDownloadVCard = privacy.allow_vcard_download !== false;
    const isSearchEngineAllowed = privacy.search_engine_index !== false;

    const cleanPhone = canShowPhone ? (actualRepresentative.phone || business?.phone || '').replace(/[^0-9+]/g, '') : '';
    const contactEmail = canShowEmail ? (actualRepresentative.email || profile.email || business?.email || '') : '';
    const calendlyUrl = actualRepresentative.calendly_url || business?.calendly_url || data.cta_link || '';
    const officeAddress = business?.address || '';
    const operatingHours = business?.business_hours || '';
    const websiteUrl = business?.website || '';

    useEffect(() => {
        if (portfolioTab === 'works' && (!projects || projects.length === 0)) {
            setPortfolioTab('about');
        }
    }, [projects, portfolioTab]);
    const skillProficiencies: Array<{ id: string; name: string; level: number; category?: string }> = data.skill_proficiencies || [];
    const languages: Array<{ id: string; language: string; fluency: string; level: number }> = data.languages || [];
    const sortByLatestDate = <T extends { start_date?: string; end_date?: string; date?: string; year?: string }>(items: T[]): T[] => {
        const parseScore = (item: T) => {
            const raw = `${item.end_date || ''} ${item.start_date || ''} ${item.year || ''} ${item.date || ''}`.toLowerCase();
            if (raw.includes('present') || raw.includes('current') || raw.includes('now')) {
                return 99999999;
            }
            const ymMatch = raw.match(/(\d{4})[-/.](\d{1,2})/);
            if (ymMatch) {
                return parseInt(ymMatch[1], 10) * 100 + parseInt(ymMatch[2], 10);
            }
            const matches = raw.match(/\d{4}/g);
            if (matches && matches.length > 0) {
                return Math.max(...matches.map(m => parseInt(m, 10))) * 100;
            }
            return 0;
        };
        return [...items].sort((a, b) => parseScore(b) - parseScore(a));
    };

    const experiences    = sortByLatestDate(data.experiences || []);
    const education      = sortByLatestDate(data.education || []);
    const certs          = sortByLatestDate(data.certifications || []);

    // ── Resolve layout_config & theme alignment ──────────────────────────────
    const defaultLc: LayoutConfig = {
        accent_color: '#C9A227',
        bg_style: 'dark',
        font_family: 'Outfit',
        hero_layout: 'centered',
        projects_layout: 'grid',
        show_sections: ['hero', 'projects', 'skills', 'timeline', 'certs'],
    };
    const lc: LayoutConfig = Object.assign({}, defaultLc, actualPortfolio?.template?.layout_config ?? {});

    // Sync theme with shared localStorage ('arhilikha-public-theme')
    const [theme, setTheme] = useState<'dark' | 'light'>(() => {
        if (typeof window !== 'undefined') {
            const saved = localStorage.getItem('arhilikha-public-theme');
            if (saved === 'dark' || saved === 'light') return saved;
        }
        return 'light'; // Default to light mode matching public profile
    });

    const isDark = theme === 'dark';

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
    const rawAccent = lc.accent_color;
    const isViolet = rawAccent && ['#8b5cf6', '#7c3aed', '#6d28d9', '#a855f7', '#9333ea'].includes(rawAccent.toLowerCase());
    const accentColor = isViolet || !rawAccent ? (isDark ? '#C9A227' : '#B88E18') : rawAccent;
    const bgColor = lc.bg_style === 'light'
        ? '#F8F7F2'
        : lc.bg_style === 'gradient'
            ? `radial-gradient(ellipse at 50% 0%, rgba(201,162,39,0.12) 0%, #0D0D0F 75%)`
            : '#0D0D0F';
    const textColor = isDark ? '#ffffff' : '#1B1B1F';
    const mutedColor = isDark ? 'rgba(255,255,255,0.6)' : '#4B5563';
    const fontFamily = lc.font_family || 'Outfit';
    const projLayout = lc.projects_layout || 'grid';
    const showSections = lc.show_sections || ['hero','projects','skills','timeline','certs'];

    const templateSlug = actualPortfolio?.template?.slug || 'creative-masonry';
    const templateStyle = (actualPortfolio?.template?.layout_config as any)?.style ||
        (templateSlug.includes('corporate') ? 'corporate' : (templateSlug.includes('minimalist') ? 'minimalist' : 'masonry'));

    const showSkills   = showSections.includes('skills');
    const showTimeline = showSections.includes('timeline');
    const showCerts    = showSections.includes('certs');

    const allTags = useMemo(() => {
        const tags = new Set<string>();
        projects.forEach((p: any) => p.tags?.forEach((t: string) => tags.add(t)));
        return Array.from(tags);
    }, [projects]);

    const filteredProjects = useMemo(() => {
        if (!activeTag) return projects;
        return projects.filter((p: any) => p.tags?.includes(activeTag));
    }, [projects, activeTag]);

    const containerVariants = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.08 } } };
    const itemVariants: import('framer-motion').Variants = { hidden: { opacity: 0, y: 30 }, show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 100, damping: 20 } } };
    const modalVariants: import('framer-motion').Variants = { hidden: { opacity: 0, scale: 0.95, y: 20 }, visible: { opacity: 1, scale: 1, y: 0, transition: { type: 'spring', damping: 25, stiffness: 300 } }, exit: { opacity: 0, scale: 0.95, y: 20, transition: { duration: 0.2 } } };

    const TagFilterBar = () => (
        allTags.length > 1 ? (
            <div 
                ref={tagsContainerRef}
                style={{ 
                    display: 'flex', 
                    flexWrap: 'nowrap', 
                    overflowX: 'auto', 
                    gap: '8px', 
                    justifyContent: 'flex-start', 
                    marginBottom: '40px',
                    padding: '4px 8px 12px',
                    scrollbarWidth: 'none',
                    msOverflowStyle: 'none'
                }}
                className="no-scrollbar scroll-smooth sm:justify-center"
            >
                <button
                    ref={el => { tagRefs.current['__all__'] = el; }}
                    onClick={() => {
                        setActiveTag(null);
                        setTimeout(() => scrollTagToCenter('__all__'), 50);
                        if (typeof window !== 'undefined' && window.innerWidth < 1024) setTimeout(() => scrollToData(true), 60);
                    }}
                    style={{
                        flexShrink: 0,
                        whiteSpace: 'nowrap',
                        padding: '8px 20px',
                        borderRadius: '99px',
                        fontWeight: 700,
                        fontSize: '12px',
                        letterSpacing: '0.02em',
                        border: '1px solid',
                        transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                        cursor: 'pointer',
                        background: !activeTag ? (isDark ? accentColor : '#0f172a') : (isDark ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.03)'),
                        color: !activeTag ? '#ffffff' : (isDark ? 'rgba(255,255,255,0.6)' : '#64748b'),
                        borderColor: !activeTag ? (isDark ? accentColor : '#0f172a') : (isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)'),
                        boxShadow: !activeTag ? `0 4px 16px ${accentColor}33` : 'none'
                    }}
                >
                    All Works
                </button>
                {allTags.map(tag => (
                    <button
                        key={tag}
                        ref={el => { tagRefs.current[tag] = el; }}
                        onClick={() => {
                            const newTag = activeTag === tag ? null : tag;
                            setActiveTag(newTag);
                            setTimeout(() => scrollTagToCenter(newTag || '__all__'), 50);
                            if (typeof window !== 'undefined' && window.innerWidth < 1024) setTimeout(() => scrollToData(true), 60);
                        }}
                        style={{
                            flexShrink: 0,
                            whiteSpace: 'nowrap',
                            padding: '8px 20px',
                            borderRadius: '99px',
                            fontWeight: 700,
                            fontSize: '12px',
                            letterSpacing: '0.02em',
                            border: '1px solid',
                            transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                            cursor: 'pointer',
                            background: activeTag === tag ? (isDark ? accentColor : '#0f172a') : (isDark ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.03)'),
                            color: activeTag === tag ? '#ffffff' : (isDark ? 'rgba(255,255,255,0.6)' : '#64748b'),
                            borderColor: activeTag === tag ? (isDark ? accentColor : '#0f172a') : (isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)'),
                            boxShadow: activeTag === tag ? `0 4px 16px ${accentColor}33` : 'none'
                        }}
                    >
                        {tag}
                    </button>
                ))}
            </div>
        ) : null
    );

    // Business Highlights / Key Stats Section
    const HighlightsSection = () => (highlights.length > 0) ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px', marginBottom: '40px' }}>
            {highlights.map((h: any, i: number) => (
                <motion.div 
                    key={i} 
                    whileHover={{ y: -3 }} 
                    style={{ padding: '24px 20px', background: isDark ? 'linear-gradient(180deg, rgba(20,23,33,0.85) 0%, rgba(12,14,21,0.92) 100%)' : '#FFFFFF', borderRadius: '22px', border: `1px solid ${isDark ? 'rgba(201,162,39,0.2)' : 'rgba(184,142,24,0.16)'}`, textAlign: 'center', boxShadow: isDark ? '0 12px 30px rgba(0,0,0,0.3)' : '0 8px 24px rgba(184,142,24,0.06)' }}
                >
                    <div className="font-display" style={{ fontSize: 'clamp(2rem, 3.5vw, 2.8rem)', fontWeight: 800, color: accentColor, lineHeight: 1, marginBottom: '8px', letterSpacing: '-0.02em' }}>{h.value}</div>
                    <div style={{ fontSize: '11px', fontWeight: 800, color: mutedColor, textTransform: 'uppercase', letterSpacing: '0.08em' }}>{h.label}</div>
                </motion.div>
            ))}
        </div>
    ) : null;

    // Haute-Couture Editorial Biography & Story Section
    const AboutUsSection = () => {
        const narrative = aboutUs || heroStatement;
        return (
            <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                style={{
                    marginBottom: '50px',
                    padding: 'clamp(24px, 4vw, 44px)',
                    background: isDark ? 'linear-gradient(180deg, rgba(20,23,33,0.85) 0%, rgba(12,14,21,0.92) 100%)' : '#FFFFFF',
                    border: `1px solid ${isDark ? 'rgba(201,162,39,0.25)' : 'rgba(184,142,24,0.18)'}`,
                    borderRadius: '32px',
                    boxShadow: isDark ? '0 20px 50px rgba(0,0,0,0.4), 0 0 30px rgba(201,162,39,0.06)' : '0 14px 40px rgba(184,142,24,0.08)',
                    position: 'relative',
                    overflow: 'hidden',
                }}
            >
                {/* Decorative gold ambient accent */}
                <div style={{
                    position: 'absolute',
                    top: '-60px',
                    right: '-60px',
                    width: '180px',
                    height: '180px',
                    borderRadius: '50%',
                    background: `radial-gradient(circle, ${accentColor}18 0%, transparent 70%)`,
                    pointerEvents: 'none',
                }} />

                {/* Section Header */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' }}>
                    <div>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '4px 12px', borderRadius: '99px', background: isDark ? 'rgba(201,162,39,0.14)' : 'rgba(184,142,24,0.1)', color: isDark ? '#F5D061' : '#946F10', fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '8px' }}>
                            <Sparkles style={{ width: '12px', height: '12px' }} />
                            <span>{isBusinessAccount ? 'Studio Legacy & Vision' : 'Biography & Story'}</span>
                        </div>
                        <h3 className="font-display" style={{
                            fontSize: 'clamp(1.5rem, 3vw, 2.2rem)',
                            fontWeight: 800,
                            color: textColor,
                            letterSpacing: '-0.02em',
                            margin: 0,
                        }}>
                            {isBusinessAccount ? `About ${businessName}` : `About ${displayName}`}
                        </h3>
                    </div>
                    {displayRole && (
                        <div style={{
                            fontSize: '12px',
                            fontWeight: 700,
                            color: mutedColor,
                            padding: '6px 14px',
                            borderRadius: '99px',
                            background: isDark ? 'rgba(255,255,255,0.05)' : '#F5EFE6',
                            border: `1px solid ${isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)'}`,
                        }}>
                            {displayRole}
                        </div>
                    )}
                </div>

                {/* Narrative Text */}
                {narrative ? (
                    <div style={{
                        fontSize: 'clamp(15px, 2.1vw, 17px)',
                        lineHeight: 1.85,
                        color: isDark ? 'rgba(255,255,255,0.88)' : '#2D2D32',
                        whiteSpace: 'pre-wrap',
                        wordBreak: 'break-word',
                        fontWeight: 400,
                        marginBottom: (companyMission || companyVision) ? '32px' : '0',
                        position: 'relative',
                        paddingLeft: '16px',
                        borderLeft: `2.5px solid ${accentColor}`,
                    }}>
                        {narrative}
                    </div>
                ) : (
                    <div style={{
                        padding: '36px 20px',
                        textAlign: 'center',
                        color: mutedColor,
                        fontSize: '14px',
                        lineHeight: 1.6,
                        background: isDark ? 'rgba(255,255,255,0.02)' : '#FAF8F5',
                        borderRadius: '20px',
                        border: `1px dashed ${isDark ? 'rgba(201,162,39,0.25)' : 'rgba(184,142,24,0.2)'}`,
                    }}>
                        <Sparkles style={{ width: '24px', height: '24px', margin: '0 auto 10px', color: accentColor }} />
                        <div style={{ fontWeight: 700, color: textColor, marginBottom: '4px' }}>Story in Curation</div>
                        <p style={{ margin: 0, maxWidth: '420px', marginInline: 'auto' }}>
                            {displayName} is currently curating their official biography and design statement. Reach out directly or explore their credentials below.
                        </p>
                    </div>
                )}

                {/* Mission & Vision / Philosophy Cards */}
                {(companyMission || companyVision) && (
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))',
                        gap: '18px',
                        marginTop: '28px',
                    }}>
                        {companyMission && (
                            <div style={{
                                padding: 'clamp(20px, 3vw, 26px)',
                                background: isDark ? 'rgba(201,162,39,0.06)' : '#FAF7F0',
                                borderRadius: '22px',
                                border: `1px solid ${isDark ? 'rgba(201,162,39,0.22)' : 'rgba(184,142,24,0.2)'}`,
                            }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', fontWeight: 800, textTransform: 'uppercase', color: isDark ? '#F5D061' : '#946F10', marginBottom: '10px', letterSpacing: "0.06em" }}>
                                    <Target style={{ width: '16px', height: '16px', color: accentColor }} />
                                    <span>{isBusinessAccount ? 'Our Mission' : 'Creative Philosophy & Mission'}</span>
                                </div>
                                <div style={{ fontSize: '14px', lineHeight: 1.7, color: isDark ? 'rgba(255,255,255,0.85)' : '#333339', wordBreak: 'break-word' }}>
                                    {companyMission}
                                </div>
                            </div>
                        )}
                        {companyVision && (
                            <div style={{
                                padding: 'clamp(20px, 3vw, 26px)',
                                background: isDark ? 'rgba(201,162,39,0.06)' : '#FAF7F0',
                                borderRadius: '22px',
                                border: `1px solid ${isDark ? 'rgba(201,162,39,0.22)' : 'rgba(184,142,24,0.2)'}`,
                            }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', fontWeight: 800, textTransform: 'uppercase', color: isDark ? '#F5D061' : '#946F10', marginBottom: '10px', letterSpacing: "0.06em" }}>
                                    <Eye style={{ width: '16px', height: '16px', color: accentColor }} />
                                    <span>{isBusinessAccount ? 'Our Vision' : 'Career Vision & Aspirations'}</span>
                                </div>
                                <div style={{ fontSize: '14px', lineHeight: 1.7, color: isDark ? 'rgba(255,255,255,0.85)' : '#333339', wordBreak: 'break-word' }}>
                                    {companyVision}
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </motion.div>
        );
    };

    // Common Sections
    const SkillsSection = () => (showSkills && (skills.length > 0 || skillProficiencies.length > 0 || languages.length > 0)) ? (
        <div style={{ marginBottom: '60px' }}>
            <h3 className="font-display" style={{ fontSize: 'clamp(1.4rem, 2.8vw, 1.9rem)', fontWeight: 700, color: textColor, letterSpacing: '-0.015em', marginBottom: '28px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                <span style={{ width: '28px', height: '2px', background: `linear-gradient(90deg, ${accentColor}, transparent)` }}></span>
                {isBusinessAccount ? 'Specialized Capabilities & Technical Stack' : 'Core Disciplines & Technical Proficiency'}
            </h3>

            {/* ── Visual Graph: Technical Stack & Software Proficiency ──── */}
            {skillProficiencies.length > 0 && (
                <div style={{ marginBottom: '44px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '18px', flexWrap: 'wrap', gap: '8px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', color: isDark ? '#F5D061' : '#B88E18' }}>
                            <Cpu style={{ width: '16px', height: '16px', color: accentColor }} />
                            <span>{isBusinessAccount ? 'Software & Tool Stack' : 'Software Mastery & Technical Depth'}</span>
                        </div>
                        <span style={{ fontSize: '11px', fontWeight: 700, color: mutedColor, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                            {skillProficiencies.length} Disciplines Calibrated
                        </span>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 340px), 1fr))', gap: '14px' }}>
                        {skillProficiencies.map((item, idx) => {
                            const level = Math.min(100, Math.max(0, item.level || 0));
                            const getTierBadge = (lvl: number) => {
                                if (lvl >= 90) return { label: 'Master', color: '#10B981', bg: 'rgba(16,185,129,0.12)' };
                                if (lvl >= 75) return { label: 'Advanced', color: '#D4AF37', bg: 'rgba(212,175,55,0.12)' };
                                if (lvl >= 60) return { label: 'Proficient', color: '#60A5FA', bg: 'rgba(96,165,250,0.12)' };
                                return { label: 'Working Knowledge', color: '#A1A1AA', bg: 'rgba(161,161,170,0.12)' };
                            };
                            const tier = getTierBadge(level);

                            return (
                                <div
                                    key={item.id || idx}
                                    style={{
                                        padding: '16px 20px',
                                        borderRadius: '20px',
                                        background: isDark ? 'linear-gradient(180deg, rgba(20,23,33,0.85) 0%, rgba(12,14,21,0.92) 100%)' : '#FFFFFF',
                                        border: `1px solid ${isDark ? 'rgba(201,162,39,0.2)' : 'rgba(0,0,0,0.08)'}`,
                                        boxShadow: isDark ? '0 8px 24px rgba(0,0,0,0.25)' : '0 4px 16px rgba(0,0,0,0.04)',
                                    }}
                                >
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px', gap: '8px' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                                            <span style={{ fontSize: '14px', fontWeight: 800, color: textColor, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                                {item.name}
                                            </span>
                                            {item.category && (
                                                <span style={{ fontSize: '10px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em', padding: '2px 8px', borderRadius: '99px', background: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.05)', color: mutedColor }}>
                                                    {item.category}
                                                </span>
                                            )}
                                        </div>

                                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
                                            <span style={{ fontSize: '10px', fontWeight: 800, padding: '2px 8px', borderRadius: '99px', color: tier.color, background: tier.bg, border: `1px solid ${tier.color}33`, letterSpacing: '0.04em' }}>
                                                {tier.label}
                                            </span>
                                            <span style={{ fontSize: '12px', fontWeight: 900, color: accentColor, fontFamily: 'monospace' }}>
                                                {level}%
                                            </span>
                                        </div>
                                    </div>

                                    {/* Progress track */}
                                    <div style={{ width: '100%', height: '8px', borderRadius: '99px', background: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)', overflow: 'hidden', position: 'relative' }}>
                                        <motion.div
                                            initial={{ width: 0 }}
                                            whileInView={{ width: `${level}%` }}
                                            viewport={{ once: true }}
                                            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                                            style={{
                                                height: '100%',
                                                borderRadius: '99px',
                                                background: 'linear-gradient(90deg, #D4AF37 0%, #F59E0B 50%, #10B981 100%)',
                                                boxShadow: '0 0 12px rgba(212,175,90,0.45)',
                                            }}
                                        />
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* ── Visual Graph: Language Expertise & Fluency ────────────── */}
            {languages.length > 0 && (
                <div style={{ marginBottom: '44px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '18px', flexWrap: 'wrap', gap: '8px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', color: isDark ? '#F5D061' : '#B88E18' }}>
                            <Globe style={{ width: '16px', height: '16px', color: accentColor }} />
                            <span>Language Expertise & Fluency</span>
                        </div>
                        <span style={{ fontSize: '11px', fontWeight: 700, color: mutedColor, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                            Multilingual Capability
                        </span>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 260px), 1fr))', gap: '14px' }}>
                        {languages.map((item, idx) => {
                            const level = Math.min(100, Math.max(0, item.level || 0));
                            const pips = Math.max(1, Math.round((level / 100) * 5));
                            const getFluencyBadge = (fluency: string) => {
                                switch (fluency) {
                                    case 'native': return { label: 'Native / Bilingual', color: '#10B981' };
                                    case 'fluent': return { label: 'Full Professional', color: '#D4AF37' };
                                    case 'conversational': return { label: 'Conversational', color: '#60A5FA' };
                                    case 'basic': return { label: 'Elementary', color: '#A1A1AA' };
                                    default: return { label: fluency, color: '#D4AF37' };
                                }
                            };
                            const badge = getFluencyBadge(item.fluency);

                            return (
                                <div
                                    key={item.id || idx}
                                    style={{
                                        padding: '16px 20px',
                                        borderRadius: '20px',
                                        background: isDark ? 'linear-gradient(180deg, rgba(20,23,33,0.85) 0%, rgba(12,14,21,0.92) 100%)' : '#FFFFFF',
                                        border: `1px solid ${isDark ? 'rgba(201,162,39,0.2)' : 'rgba(0,0,0,0.08)'}`,
                                        boxShadow: isDark ? '0 8px 24px rgba(0,0,0,0.25)' : '0 4px 16px rgba(0,0,0,0.04)',
                                    }}
                                >
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                            <div style={{ width: '34px', height: '34px', borderRadius: '10px', background: 'rgba(201,162,39,0.12)', border: '1px solid rgba(201,162,39,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: accentColor }}>
                                                <Languages style={{ width: '16px', height: '16px' }} />
                                            </div>
                                            <div>
                                                <div style={{ fontSize: '15px', fontWeight: 800, color: textColor }}>{item.language}</div>
                                                <div style={{ fontSize: '11px', fontWeight: 700, color: badge.color }}>{badge.label}</div>
                                            </div>
                                        </div>
                                        <span style={{ fontSize: '12px', fontWeight: 900, color: accentColor, fontFamily: 'monospace' }}>
                                            {level}%
                                        </span>
                                    </div>

                                    {/* Segmented pip indicator */}
                                    <div style={{ display: 'flex', gap: '5px', marginTop: '14px' }}>
                                        {[1, 2, 3, 4, 5].map(step => (
                                            <div
                                                key={step}
                                                style={{
                                                    flex: 1,
                                                    height: '6px',
                                                    borderRadius: '99px',
                                                    background: step <= pips 
                                                        ? 'linear-gradient(90deg, #D4AF37, #10B981)' 
                                                        : (isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)'),
                                                    boxShadow: step <= pips ? '0 0 8px rgba(212,175,90,0.3)' : 'none',
                                                    transition: 'all 0.3s'
                                                }}
                                            />
                                        ))}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* ── Core Competencies Marquee Pill Ticker ──────────────────── */}
            {skills.length > 0 && (
                <div style={{ overflow: 'hidden' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', color: isDark ? '#F5D061' : '#B88E18' }}>
                            <Sparkles style={{ width: '14px', height: '14px', color: accentColor }} />
                            <span>{isBusinessAccount ? 'Core Services & Capabilities' : 'Core Competencies & Focus Areas'}</span>
                        </div>
                    </div>
                    <style>{`
                        @keyframes marquee { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }
                        .marquee-container { display: flex; width: max-content; animation: marquee 25s linear infinite; gap: 14px; padding: 6px 0; }
                        .marquee-container:hover { animation-play-state: paused; }
                    `}</style>
                    <div style={{ position: 'relative', width: '100%', overflow: 'hidden', maskImage: 'linear-gradient(to right, transparent, black 10%, black 90%, transparent)', WebkitMaskImage: 'linear-gradient(to right, transparent, black 10%, black 90%, transparent)' }}>
                        <div className="marquee-container">
                            {[...skills, ...skills, ...skills, ...skills].map((skill: string, i: number) => (
                                <div
                                    key={i}
                                    style={{ padding: '12px 26px', background: isDark ? `${accentColor}12` : '#fff', color: isDark ? 'white' : '#111', borderRadius: '99px', fontSize: '13px', fontWeight: 800, border: `1px solid ${isDark ? `${accentColor}30` : '#e5e7eb'}`, whiteSpace: 'nowrap', textTransform: 'uppercase', letterSpacing: '0.08em' }}
                                >
                                    {skill}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    ) : null;

    const TimelineSection = () => (showTimeline || showCerts) && (experiences.length > 0 || (!isBusinessAccount && education.length > 0) || certs.length > 0) ? (
        <div style={{ marginBottom: '80px', display: 'flex', flexWrap: 'wrap', gap: '40px' }}>
            {showTimeline && experiences.length > 0 && (
                <div style={{ flex: '1 1 400px' }}>
                    <h3 className="font-display" style={{ fontSize: 'clamp(1.4rem, 2.8vw, 1.9rem)', fontWeight: 700, color: textColor, letterSpacing: '-0.015em', marginBottom: '32px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <span style={{ width: '28px', height: '2px', background: `linear-gradient(90deg, ${accentColor}, transparent)` }}></span>
                        {isBusinessAccount ? 'Company Milestones & Growth History' : 'Experience Timeline'}
                    </h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', borderLeft: `2px solid ${isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)'}`, paddingLeft: '24px', marginLeft: '16px' }}>
                        {experiences.map((exp: any, i: number) => {
                            const rawDate = `${exp.end_date || ''} ${exp.start_date || ''}`.toLowerCase();
                            const isCurrent = rawDate.includes('present') || rawDate.includes('current') || rawDate.includes('now') || (parseInt(rawDate.match(/\d{4}/)?.[0] || '0', 10) >= 2026);
                            return (
                                <div key={i} style={{ position: 'relative' }}>
                                    <div style={{
                                        position: 'absolute',
                                        left: '-33px',
                                        top: '18px',
                                        width: '16px',
                                        height: '16px',
                                        borderRadius: '50%',
                                        background: isDark ? '#0D0D0F' : '#FAF8F5',
                                        border: `4px solid ${isCurrent ? '#10B981' : accentColor}`,
                                        boxShadow: isCurrent ? '0 0 12px rgba(16,185,129,0.5)' : `0 0 8px ${accentColor}40`,
                                        zIndex: 2
                                    }}></div>

                                    <div style={{
                                        padding: '18px 22px',
                                        borderRadius: '20px',
                                        background: isDark ? 'linear-gradient(180deg, rgba(20,23,33,0.85) 0%, rgba(12,14,21,0.92) 100%)' : '#FFFFFF',
                                        border: `1px solid ${isDark ? (isCurrent ? 'rgba(16,185,129,0.3)' : 'rgba(201,162,39,0.22)') : (isCurrent ? 'rgba(16,185,129,0.35)' : 'rgba(0,0,0,0.08)')}`,
                                        boxShadow: isDark ? '0 8px 24px rgba(0,0,0,0.25)' : '0 4px 16px rgba(0,0,0,0.04)',
                                    }}>
                                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px', marginBottom: '6px' }}>
                                            <div style={{ fontWeight: 700, fontSize: '17px', color: textColor, letterSpacing: '-0.01em' }}>{exp.role}</div>
                                            {isCurrent && (
                                                <span style={{
                                                    fontSize: '10px',
                                                    fontWeight: 800,
                                                    letterSpacing: '0.06em',
                                                    textTransform: 'uppercase',
                                                    padding: '3px 10px',
                                                    borderRadius: '99px',
                                                    background: 'rgba(16,185,129,0.14)',
                                                    border: '1px solid rgba(16,185,129,0.3)',
                                                    color: '#10B981',
                                                    display: 'inline-flex',
                                                    alignItems: 'center',
                                                    gap: '4px'
                                                }}>
                                                    <span style={{ width: '5px', height: '5px', borderRadius: '50%', background: '#10B981' }} /> Active Role
                                                </span>
                                            )}
                                        </div>
                                        <div style={{ fontSize: '12px', fontWeight: 700, color: accentColor, letterSpacing: '0.04em', marginBottom: exp.description ? '10px' : '0' }}>
                                            <span style={{ textTransform: 'uppercase' }}>{exp.company}</span>
                                            {exp.start_date ? <><span style={{ color: mutedColor, margin: '0 8px' }}>•</span><span style={{ color: isDark ? 'rgba(255,255,255,0.7)' : '#6B7280' }}>{exp.start_date} — {exp.end_date}</span></> : ''}
                                        </div>
                                        {exp.description && <div style={{ fontSize: '14px', color: isDark ? 'rgba(255,255,255,0.65)' : '#4B5563', lineHeight: 1.6 }}>{exp.description}</div>}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* Educational Background: ONLY shown for Individual Accounts */}
            {showTimeline && !isBusinessAccount && education.length > 0 && (
                <div style={{ flex: '1 1 400px' }}>
                    <h3 className="font-display" style={{ fontSize: 'clamp(1.4rem, 2.8vw, 1.9rem)', fontWeight: 700, color: textColor, letterSpacing: '-0.015em', marginBottom: '32px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <span style={{ width: '28px', height: '2px', background: `linear-gradient(90deg, ${accentColor}99, transparent)` }}></span>
                        Educational Background
                    </h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', borderLeft: `2px solid ${isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)'}`, paddingLeft: '24px', marginLeft: '16px' }}>
                        {education.map((edu: any, i: number) => {
                            const rawDate = `${edu.end_date || ''} ${edu.start_date || ''}`.toLowerCase();
                            const isCurrent = rawDate.includes('present') || rawDate.includes('current') || rawDate.includes('now') || (parseInt(rawDate.match(/\d{4}/)?.[0] || '0', 10) >= 2026);
                            return (
                                <div key={i} style={{ position: 'relative' }}>
                                    <div style={{
                                        position: 'absolute',
                                        left: '-33px',
                                        top: '18px',
                                        width: '16px',
                                        height: '16px',
                                        borderRadius: '50%',
                                        background: isDark ? '#0D0D0F' : '#FAF8F5',
                                        border: `4px solid ${isCurrent ? '#10B981' : accentColor}`,
                                        boxShadow: isCurrent ? '0 0 12px rgba(16,185,129,0.5)' : `0 0 8px ${accentColor}40`,
                                        zIndex: 2
                                    }}></div>

                                    <div style={{
                                        padding: '18px 22px',
                                        borderRadius: '20px',
                                        background: isDark ? 'linear-gradient(180deg, rgba(20,23,33,0.85) 0%, rgba(12,14,21,0.92) 100%)' : '#FFFFFF',
                                        border: `1px solid ${isDark ? (isCurrent ? 'rgba(16,185,129,0.3)' : 'rgba(201,162,39,0.22)') : (isCurrent ? 'rgba(16,185,129,0.35)' : 'rgba(0,0,0,0.08)')}`,
                                        boxShadow: isDark ? '0 8px 24px rgba(0,0,0,0.25)' : '0 4px 16px rgba(0,0,0,0.04)',
                                    }}>
                                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px', marginBottom: '6px' }}>
                                            <div style={{ fontWeight: 700, fontSize: '17px', color: textColor, letterSpacing: '-0.01em' }}>{edu.degree}</div>
                                            {isCurrent && (
                                                <span style={{
                                                    fontSize: '10px',
                                                    fontWeight: 800,
                                                    letterSpacing: '0.06em',
                                                    textTransform: 'uppercase',
                                                    padding: '3px 10px',
                                                    borderRadius: '99px',
                                                    background: 'rgba(16,185,129,0.14)',
                                                    border: '1px solid rgba(16,185,129,0.3)',
                                                    color: '#10B981',
                                                    display: 'inline-flex',
                                                    alignItems: 'center',
                                                    gap: '4px'
                                                }}>
                                                    <span style={{ width: '5px', height: '5px', borderRadius: '50%', background: '#10B981' }} /> In Progress / Active
                                                </span>
                                            )}
                                        </div>
                                        <div style={{ fontSize: '12px', fontWeight: 700, color: `${accentColor}`, letterSpacing: '0.04em', marginBottom: edu.description ? '10px' : '0' }}>
                                            <span style={{ textTransform: 'uppercase' }}>{edu.institution}</span>
                                            <span style={{ color: mutedColor, margin: '0 8px' }}>•</span>
                                            <span style={{ color: isDark ? 'rgba(255,255,255,0.7)' : '#6B7280' }}>{edu.start_date} — {edu.end_date}</span>
                                        </div>
                                        {edu.description && <div style={{ fontSize: '14px', color: isDark ? 'rgba(255,255,255,0.65)' : '#4B5563', lineHeight: 1.6 }}>{edu.description}</div>}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {showCerts && certs.length > 0 && (
                <div style={{ flex: '1 1 300px' }}>
                    <h3 className="font-display" style={{ fontSize: 'clamp(1.4rem, 2.8vw, 1.9rem)', fontWeight: 700, color: textColor, letterSpacing: '-0.015em', marginBottom: '32px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <span style={{ width: '28px', height: '2px', background: `linear-gradient(90deg, ${accentColor}77, transparent)` }}></span>
                        {isBusinessAccount ? 'Accreditations, Licenses & Awards' : 'Certifications & Awards'}
                    </h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                        {certs.map((cert: any, i: number) => (
                            <motion.div 
                                key={i} 
                                whileHover={{ x: 6 }} 
                                onClick={() => cert.image ? setSelectedImage(cert.image) : null}
                                style={{ display: 'flex', gap: '18px', alignItems: 'center', background: isDark ? 'linear-gradient(180deg, rgba(20,23,33,0.85) 0%, rgba(12,14,21,0.92) 100%)' : '#fff', padding: '16px 20px', borderRadius: '20px', border: `1px solid ${isDark ? 'rgba(201,162,39,0.2)' : 'rgba(0,0,0,0.06)'}`, boxShadow: isDark ? '0 8px 24px rgba(0,0,0,0.25)' : '0 6px 20px rgba(0,0,0,0.04)', cursor: cert.image ? 'pointer' : 'default' }}
                            >
                                <div style={{ width: '56px', height: '56px', background: isDark ? 'rgba(0,0,0,0.3)' : '#f3f4f6', borderRadius: '14px', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '22px', flexShrink: 0, border: `1px solid ${isDark ? 'rgba(201,162,39,0.2)' : 'rgba(0,0,0,0.05)'}` }}>
                                    {cert.image ? <img src={cert.image} style={{ width: '100%', height: '100%', objectFit: "cover" }} /> : <Trophy className="inline-block w-5 h-5 text-[#C9A227]" />}
                                </div>
                                <div>
                                    <div style={{ fontWeight: 700, fontSize: '15px', color: textColor, marginBottom: '3px' }}>{cert.name}</div>
                                    <div style={{ fontSize: '12px', fontWeight: 600, color: mutedColor }}>{cert.issuer} • {cert.date}</div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    ) : null;

    // Team Roster Section
    const TeamRosterSection = () => (team_members && team_members.length > 0) ? (
        <div id="team-roster" style={{ marginBottom: '80px', scrollMarginTop: '100px' }}>
            <h3 style={{ fontSize: '18px', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.15em', marginBottom: '8px', color: isDark ? 'white' : '#111', display: 'flex', alignItems: 'center', gap: '12px' }}>
                <span style={{ width: '32px', height: '2px', background: `linear-gradient(90deg, ${accentColor}, transparent)` }}></span>
                {isMainBusiness ? 'Our Leadership & Team Specialists' : `Specialists & Representatives at ${business?.name || 'Our Firm'}`}
            </h3>
            <p style={{ color: mutedColor, fontSize: '14px', marginBottom: '24px' }}>
                {isMainBusiness
                    ? `Meet our verified architects, engineers, and project leads driving design excellence at ${business?.name || profile.name}.`
                    : `Our multi-disciplinary team driving signature projects at ${business?.name || 'our firm'}.`}
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '16px' }}>
                {team_members.map((member) => (
                    <Link
                        key={member.username}
                        href={`/p/${member.username}/portfolio`}
                        style={{ textDecoration: 'none' }}
                    >
                        <motion.div
                            whileHover={{ y: -4, borderColor: accentColor }}
                            style={{ padding: '20px', background: isDark ? 'rgba(255,255,255,0.03)' : '#fff', border: `1px solid ${isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)'}`, borderRadius: '20px', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', transition: 'all 0.2s' }}
                        >
                            <div style={{ width: '64px', height: '64px', borderRadius: '20px', overflow: 'hidden', background: member.avatar ? 'transparent' : 'linear-gradient(135deg, #C9A227, #8A6814)', border: '1px solid rgba(201,162,39,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px', fontWeight: 900, color: 'white', marginBottom: '12px' }}>
                                {member.avatar ? <img src={member.avatar} alt={member.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : member.name.charAt(0)}
                            </div>
                            <div style={{ fontWeight: 800, fontSize: '15px', color: textColor, marginBottom: '2px' }}>{member.name}</div>
                            {member.job_title && <div style={{ fontSize: '12px', fontWeight: 700, color: accentColor }}>{member.job_title}</div>}
                            <div style={{ fontSize: '11px', color: mutedColor, marginTop: '6px' }}>@{member.username}</div>
                            <div style={{ marginTop: '10px', fontSize: '11px', fontWeight: 700, color: accentColor }}>View Representative Card →</div>
                        </motion.div>
                    </Link>
                ))}
            </div>
        </div>
    ) : null;

    // Business Info (Hours & Address)
    const BusinessInfoSection = () => (business && (business.address || business.business_hours)) ? (
        <div style={{ marginBottom: '60px', padding: '32px', background: isDark ? 'rgba(255,255,255,0.02)' : '#fff', border: `1px solid ${isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)'}`, borderRadius: '24px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '24px' }}>
            {business.address && (
                <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                    <div style={{ fontSize: "28px" }}><MapPin className="inline-block w-5 h-5 mr-1 align-text-bottom" /></div>
                    <div>
                        <div style={{ fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', color: accentColor, letterSpacing: '0.05em' }}>Address</div>
                        <div style={{ fontSize: '15px', fontWeight: 600, color: textColor }}>{business.address}</div>
                    </div>
                </div>
            )}
            {business.business_hours && (
                <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                    <div style={{ fontSize: "28px" }}><Clock className="inline-block w-5 h-5 mr-1 align-text-bottom" /></div>
                    <div>
                        <div style={{ fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', color: accentColor, letterSpacing: '0.05em' }}>Business Hours</div>
                        <div style={{ fontSize: '15px', fontWeight: 600, color: textColor }}>{business.business_hours}</div>
                    </div>
                </div>
            )}
        </div>
    ) : null;

    const CTASection = () => (
        <div style={{ textAlign: 'center', padding: '80px 24px', background: isDark ? `linear-gradient(135deg, ${accentColor}08, rgba(255,255,255,0.01))` : 'linear-gradient(135deg, #F5F3EE, #f3f4f6)', borderRadius: '24px', margin: '80px 0', border: `1px solid ${isDark ? `${accentColor}18` : 'rgba(0,0,0,0.05)'}` }}>
            <motion.a whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} href={business?.calendly_url || data.cta_link || `mailto:${business?.email || actualRepresentative.email || profile.email}`} style={{ display: 'inline-block', background: `linear-gradient(135deg, ${accentColor}, ${accentColor}cc)`, color: 'white', padding: '20px 40px', borderRadius: '99px', fontSize: '16px', fontWeight: 800, textDecoration: 'none', boxShadow: `0 10px 30px ${accentColor}33`, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                {data.cta_text || (isBusinessAccount ? 'Get In Touch With Us' : "Let's Work Together")}
            </motion.a>
        </div>
    );

    // ──────────────────────────────────────────────────────────────────────────
    // HAUTE-COUTURE EDITORIAL HUB (Matching user's reference)
    // ──────────────────────────────────────────────────────────────────────────
    const LuxuryHubView = () => {
        const cleanTagline = isMainBusiness
            ? (business?.tagline || data.hero_statement || profile.tagline)
            : (actualRepresentative.tagline || profile.tagline || data.hero_statement);
        const rawPhone = isMainBusiness
            ? (business?.phone || profile.phone)
            : (actualRepresentative.phone || business?.phone || profile.phone);
        const cleanPhone = (rawPhone || '').replace(/[^0-9]/g, '');
        const contactEmail = isMainBusiness
            ? (business?.email || profile.email)
            : (actualRepresentative.email || profile.email || business?.email || '');
        const avatarUrl = isMainBusiness
            ? (business?.avatar || profile.avatar)
            : (actualRepresentative.avatar || business?.avatar || profile.avatar);
        const displayName = isMainBusiness
            ? (business?.name || profile.name)
            : (actualRepresentative.name || businessName);
        const displayRole = isMainBusiness
            ? (business?.industry || 'Commercial Enterprise & Design Studio')
            : (actualRepresentative.job_title || business?.industry || (isBusinessAccount ? 'Commercial Specialist' : 'Professional Portfolio'));
        const monogramText = isMainBusiness ? businessInitials : (repInitials || (displayName || 'AL')
            .split(' ')
            .filter(Boolean)
            .slice(0, 2)
            .map((n: string) => n[0])
            .join('')
            .toUpperCase());

        return (
            <motion.div
                key="luxury-hub"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -14 }}
                transition={{ duration: 0.35, ease: 'easeOut' }}
                style={{
                    maxWidth: '440px',
                    margin: '0 auto',
                    padding: '8px 16px 200px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    position: 'relative',
                }}
            >
                {/* ── Top Bar: Theme Switcher ── */}
                <div style={{
                    width: '100%',
                    display: 'flex',
                    justifyContent: 'flex-end',
                    marginBottom: '10px',
                }}>
                    <button
                        type="button"
                        onClick={() => setTheme(isDark ? 'light' : 'dark')}
                        aria-label="Toggle Theme"
                        style={{
                            width: '36px',
                            height: '36px',
                            borderRadius: '50%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            background: isDark ? 'rgba(255,255,255,0.08)' : '#FFFFFF',
                            border: `1px solid ${isDark ? 'rgba(201,162,39,0.3)' : 'rgba(184,142,24,0.24)'}`,
                            color: isDark ? '#F5D061' : '#946F10',
                            boxShadow: isDark ? '0 4px 14px rgba(0,0,0,0.4)' : '0 2px 8px rgba(184,142,24,0.1)',
                            cursor: 'pointer',
                            transition: 'all 0.2s',
                        }}
                    >
                        {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                    </button>
                </div>

                {/* ── SPLIT-HERO HEADER: Portrait (Left) + Monogram & Details (Right) ── */}
                <div style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'stretch',
                    gap: '14px',
                    marginBottom: '26px',
                }}>
                    {/* Left Column: Portrait */}
                    {avatarUrl ? (
                        <div style={{
                            width: '42%',
                            minWidth: '125px',
                            position: 'relative',
                            borderRadius: '26px',
                            overflow: 'hidden',
                            border: `1.5px solid ${isDark ? 'rgba(201,162,39,0.35)' : 'rgba(184,142,24,0.3)'}`,
                            boxShadow: isDark
                                ? '0 16px 36px rgba(0,0,0,0.6), 0 0 20px rgba(201,162,39,0.1)'
                                : '0 12px 28px rgba(184,142,24,0.14), 0 4px 10px rgba(0,0,0,0.04)',
                            background: isDark ? '#14141A' : '#F5EFE6',
                            display: 'flex',
                        }}>
                            <img
                                src={avatarUrl}
                                alt={displayName}
                                style={{
                                    width: '100%',
                                    height: '100%',
                                    minHeight: '210px',
                                    objectFit: 'cover',
                                }}
                            />
                            {/* Subtle luxury edge vignette */}
                            <div style={{
                                position: 'absolute',
                                inset: 0,
                                background: isDark
                                    ? 'linear-gradient(to top, rgba(14,14,18,0.45) 0%, transparent 60%)'
                                    : 'linear-gradient(to top, rgba(248,245,240,0.2) 0%, transparent 60%)',
                                pointerEvents: 'none',
                            }} />
                        </div>
                    ) : (
                        <div style={{
                            width: '42%',
                            minWidth: '125px',
                            borderRadius: '26px',
                            border: `1.5px solid ${isDark ? 'rgba(201,162,39,0.35)' : 'rgba(184,142,24,0.3)'}`,
                            background: isDark ? 'rgba(201,162,39,0.08)' : '#F5EFE6',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: accentColor,
                        }}>
                            {isBusinessAccount ? (
                                <Building2 className="w-12 h-12 opacity-50" />
                            ) : (
                                <User className="w-12 h-12 opacity-50" />
                            )}
                        </div>
                    )}

                    {/* Right Column: Monogram, Identity, Quote, Quick Pips */}
                    <div style={{
                        flex: 1,
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'center',
                        alignItems: 'center',
                        textAlign: 'center',
                        padding: '2px 0',
                    }}>
                        {/* Oval Monogram Crest */}
                        <div style={{
                            width: '48px',
                            height: '64px',
                            borderRadius: '999px',
                            border: `1.5px solid ${isDark ? 'rgba(201,162,39,0.45)' : 'rgba(184,142,24,0.4)'}`,
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'center',
                            marginBottom: '10px',
                            background: isDark
                                ? 'radial-gradient(ellipse at 50% 30%, rgba(201,162,39,0.2) 0%, rgba(18,18,24,0.85) 100%)'
                                : 'radial-gradient(ellipse at 50% 30%, #FFFFFF 0%, #F5EFE6 100%)',
                            boxShadow: isDark
                                ? '0 6px 18px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.1)'
                                : '0 6px 16px rgba(184,142,24,0.12), inset 0 1px 0 #FFFFFF',
                        }}>
                            <span className="font-display" style={{
                                fontSize: '19px',
                                fontWeight: 700,
                                letterSpacing: '-0.02em',
                                background: isDark
                                    ? 'linear-gradient(135deg, #F5D061 0%, #D4AF37 50%, #9B6E16 100%)'
                                    : 'linear-gradient(135deg, #B88E18 0%, #946F10 100%)',
                                WebkitBackgroundClip: 'text',
                                WebkitTextFillColor: 'transparent',
                            }}>
                                {monogramText}
                            </span>
                        </div>

                        {/* Subtitle / Role Tag */}
                        <div style={{
                            fontSize: '9.5px',
                            fontWeight: 800,
                            letterSpacing: '0.18em',
                            textTransform: 'uppercase',
                            color: isDark ? '#E5C058' : '#946F10',
                            marginBottom: '4px',
                            lineHeight: 1.3,
                        }}>
                            {displayRole}
                        </div>

                        {/* Name in Playfair Display serif */}
                        <h1 className="font-display" style={{
                            fontSize: 'clamp(1.15rem, 3.8vw, 1.45rem)',
                            fontWeight: 700,
                            letterSpacing: '-0.02em',
                            lineHeight: 1.18,
                            color: textColor,
                            margin: '0 0 6px',
                        }}>
                            {displayName}
                        </h1>

                        {/* Delicate Star Divider */}
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            width: '110px',
                            margin: '0 auto 8px',
                            justifyContent: 'center',
                        }}>
                            <div style={{ flex: 1, height: '1px', background: `linear-gradient(90deg, transparent, ${isDark ? 'rgba(201,162,39,0.4)' : 'rgba(184,142,24,0.35)'})` }} />
                            <span style={{ fontSize: '9px', color: accentColor }}>✦</span>
                            <div style={{ flex: 1, height: '1px', background: `linear-gradient(90deg, ${isDark ? 'rgba(201,162,39,0.4)' : 'rgba(184,142,24,0.35)'}, transparent)` }} />
                        </div>

                        {/* Tagline / Statement */}
                        {cleanTagline && (
                            <p style={{
                                fontSize: '11px',
                                fontStyle: 'italic',
                                color: mutedColor,
                                lineHeight: 1.45,
                                margin: '0 0 10px',
                            }}>
                                “{cleanTagline}”
                            </p>
                        )}

                        {/* Quick Contact Icon Pips */}
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '7px',
                            flexWrap: 'wrap',
                        }}>
                            {contactEmail && (
                                <a
                                    href={`mailto:${contactEmail}`}
                                    title={`Send Email (${contactEmail})`}
                                    aria-label="Email"
                                    style={{
                                        width: '32px',
                                        height: '32px',
                                        borderRadius: '50%',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        background: isDark ? 'rgba(201,162,39,0.1)' : '#FFFFFF',
                                        border: `1px solid ${isDark ? 'rgba(201,162,39,0.28)' : 'rgba(184,142,24,0.22)'}`,
                                        color: isDark ? '#F5D061' : '#946F10',
                                        boxShadow: isDark ? '0 3px 8px rgba(0,0,0,0.3)' : '0 2px 6px rgba(184,142,24,0.08)',
                                    }}
                                >
                                    <Mail className="w-3.5 h-3.5" />
                                </a>
                            )}
                            {cleanPhone && (
                                <a
                                    href={`sms:${cleanPhone}`}
                                    title="Send Message / SMS"
                                    aria-label="Message"
                                    style={{
                                        width: '32px',
                                        height: '32px',
                                        borderRadius: '50%',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        background: isDark ? 'rgba(201,162,39,0.1)' : '#FFFFFF',
                                        border: `1px solid ${isDark ? 'rgba(201,162,39,0.28)' : 'rgba(184,142,24,0.22)'}`,
                                        color: isDark ? '#F5D061' : '#946F10',
                                        boxShadow: isDark ? '0 3px 8px rgba(0,0,0,0.3)' : '0 2px 6px rgba(184,142,24,0.08)',
                                    }}
                                >
                                    <MessageCircle className="w-3.5 h-3.5" />
                                </a>
                            )}
                            {cleanPhone && (
                                <a
                                    href={`tel:${cleanPhone}`}
                                    title={isBusinessAccount ? "Call Corporate Office" : "Call Representative"}
                                    aria-label="Phone"
                                    style={{
                                        width: '32px',
                                        height: '32px',
                                        borderRadius: '50%',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        background: isDark ? 'rgba(201,162,39,0.1)' : '#FFFFFF',
                                        border: `1px solid ${isDark ? 'rgba(201,162,39,0.28)' : 'rgba(184,142,24,0.22)'}`,
                                        color: isDark ? '#F5D061' : '#946F10',
                                        boxShadow: isDark ? '0 3px 8px rgba(0,0,0,0.3)' : '0 2px 6px rgba(184,142,24,0.08)',
                                    }}
                                >
                                    <Phone className="w-3.5 h-3.5" />
                                </a>
                            )}
                            <Link
                                href={`/p/${profile.username}`}
                                title={isBusinessAccount ? "Digital Corporate Profile" : "Digital Profile Card"}
                                aria-label={isBusinessAccount ? "Digital Corporate Profile" : "Digital Profile Card"}
                                style={{
                                    width: '32px',
                                    height: '32px',
                                    borderRadius: '50%',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    background: isDark ? 'rgba(201,162,39,0.1)' : '#FFFFFF',
                                    border: `1px solid ${isDark ? 'rgba(201,162,39,0.28)' : 'rgba(184,142,24,0.22)'}`,
                                    color: isDark ? '#F5D061' : '#946F10',
                                    boxShadow: isDark ? '0 3px 8px rgba(0,0,0,0.3)' : '0 2px 6px rgba(184,142,24,0.08)',
                                }}
                            >
                                {isBusinessAccount ? <Building2 className="w-3.5 h-3.5" /> : <User className="w-3.5 h-3.5" />}
                            </Link>
                        </div>
                    </div>
                </div>

                {/* ── STACKED LUXURY ACTION BUTTONS ── */}
                <div style={{
                    width: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '12px',
                    marginBottom: '36px',
                }}>
                    {/* Card 1: About & Story */}
                    <button
                        type="button"
                        onClick={() => navigateToSubpage('about')}
                        style={{
                            width: '100%',
                            padding: '16px 18px',
                            borderRadius: '24px',
                            background: isDark
                                ? 'linear-gradient(135deg, rgba(26,26,34,0.95) 0%, rgba(18,18,24,0.98) 100%)'
                                : 'linear-gradient(135deg, #FFFFFF 0%, #FAF8F5 100%)',
                            border: `1px solid ${isDark ? 'rgba(201,162,39,0.26)' : 'rgba(184,142,24,0.24)'}`,
                            boxShadow: isDark
                                ? '0 10px 28px rgba(0,0,0,0.5), 0 0 16px rgba(201,162,39,0.06)'
                                : '0 10px 25px -4px rgba(180, 150, 110, 0.16), 0 2px 6px rgba(0,0,0,0.03)',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '14px',
                            cursor: 'pointer',
                            textAlign: 'left',
                            transition: 'all 0.25s cubic-bezier(0.2, 0.8, 0.2, 1)',
                        }}
                        onMouseEnter={e => {
                            e.currentTarget.style.transform = 'translateY(-2px) scale(1.01)';
                            e.currentTarget.style.borderColor = accentColor;
                        }}
                        onMouseLeave={e => {
                            e.currentTarget.style.transform = 'translateY(0) scale(1)';
                            e.currentTarget.style.borderColor = isDark ? 'rgba(201,162,39,0.26)' : 'rgba(184,142,24,0.24)';
                        }}
                    >
                        <div style={{
                            width: '46px',
                            height: '46px',
                            borderRadius: '50%',
                            flexShrink: 0,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            background: isDark ? 'rgba(201,162,39,0.14)' : '#F5EFE6',
                            border: `1px solid ${isDark ? 'rgba(201,162,39,0.32)' : 'rgba(184,142,24,0.25)'}`,
                            color: accentColor,
                        }}>
                            {isBusinessAccount ? <Building2 className="w-5 h-5" /> : <BookOpen className="w-5 h-5" />}
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{
                                fontSize: '13px',
                                fontWeight: 800,
                                letterSpacing: '0.08em',
                                textTransform: 'uppercase',
                                color: textColor,
                                marginBottom: '3px',
                            }}>
                                {isBusinessAccount ? 'Corporate Narrative & Legacy' : 'About & Story'}
                            </div>
                            <div style={{
                                fontSize: '11px',
                                color: mutedColor,
                                lineHeight: 1.45,
                            }}>
                                {isBusinessAccount ? 'Company heritage, mission, executive leadership, and vision.' : 'Background, core vision, and professional philosophy.'}
                            </div>
                        </div>
                        <div style={{
                            width: '32px',
                            height: '32px',
                            borderRadius: '50%',
                            flexShrink: 0,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            background: isDark ? 'rgba(255,255,255,0.06)' : '#FAF8F5',
                            border: `1px solid ${isDark ? 'rgba(201,162,39,0.2)' : 'rgba(184,142,24,0.18)'}`,
                            color: accentColor,
                        }}>
                            <ChevronRight className="w-4 h-4" />
                        </div>
                    </button>

                    {/* Card 2: Expertise & Experience */}
                    <button
                        type="button"
                        onClick={() => navigateToSubpage('experience')}
                        style={{
                            width: '100%',
                            padding: '16px 18px',
                            borderRadius: '24px',
                            background: isDark
                                ? 'linear-gradient(135deg, rgba(26,26,34,0.95) 0%, rgba(18,18,24,0.98) 100%)'
                                : 'linear-gradient(135deg, #FFFFFF 0%, #FAF8F5 100%)',
                            border: `1px solid ${isDark ? 'rgba(201,162,39,0.26)' : 'rgba(184,142,24,0.24)'}`,
                            boxShadow: isDark
                                ? '0 10px 28px rgba(0,0,0,0.5), 0 0 16px rgba(201,162,39,0.06)'
                                : '0 10px 25px -4px rgba(180, 150, 110, 0.16), 0 2px 6px rgba(0,0,0,0.03)',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '14px',
                            cursor: 'pointer',
                            textAlign: 'left',
                            transition: 'all 0.25s cubic-bezier(0.2, 0.8, 0.2, 1)',
                        }}
                        onMouseEnter={e => {
                            e.currentTarget.style.transform = 'translateY(-2px) scale(1.01)';
                            e.currentTarget.style.borderColor = accentColor;
                        }}
                        onMouseLeave={e => {
                            e.currentTarget.style.transform = 'translateY(0) scale(1)';
                            e.currentTarget.style.borderColor = isDark ? 'rgba(201,162,39,0.26)' : 'rgba(184,142,24,0.24)';
                        }}
                    >
                        <div style={{
                            width: '46px',
                            height: '46px',
                            borderRadius: '50%',
                            flexShrink: 0,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            background: isDark ? 'rgba(201,162,39,0.14)' : '#F5EFE6',
                            border: `1px solid ${isDark ? 'rgba(201,162,39,0.32)' : 'rgba(184,142,24,0.25)'}`,
                            color: accentColor,
                        }}>
                            <Briefcase className="w-5 h-5" />
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{
                                fontSize: '13px',
                                fontWeight: 800,
                                letterSpacing: '0.08em',
                                textTransform: 'uppercase',
                                color: textColor,
                                marginBottom: '3px',
                            }}>
                                {isBusinessAccount ? 'Capabilities, Accreditations & Team' : 'Expertise & Experience'}
                            </div>
                            <div style={{
                                fontSize: '11px',
                                color: mutedColor,
                                lineHeight: 1.45,
                            }}>
                                {isBusinessAccount ? 'Commercial disciplines, certifications, licenses, and verified team specialists.' : 'Technical proficiency, career timeline, and education.'}
                            </div>
                        </div>
                        <div style={{
                            width: '32px',
                            height: '32px',
                            borderRadius: '50%',
                            flexShrink: 0,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            background: isDark ? 'rgba(255,255,255,0.06)' : '#FAF8F5',
                            border: `1px solid ${isDark ? 'rgba(201,162,39,0.2)' : 'rgba(184,142,24,0.18)'}`,
                            color: accentColor,
                        }}>
                            <ChevronRight className="w-4 h-4" />
                        </div>
                    </button>

                    {/* Card 3: Project/s & Case Studies (if projects exist) */}
                    {projects && projects.length > 0 && (
                        <button
                            type="button"
                            onClick={() => navigateToSubpage('projects')}
                            style={{
                                width: '100%',
                                padding: '16px 18px',
                                borderRadius: '24px',
                                background: isDark
                                    ? 'linear-gradient(135deg, rgba(26,26,34,0.95) 0%, rgba(18,18,24,0.98) 100%)'
                                    : 'linear-gradient(135deg, #FFFFFF 0%, #FAF8F5 100%)',
                                border: `1px solid ${isDark ? 'rgba(201,162,39,0.26)' : 'rgba(184,142,24,0.24)'}`,
                                boxShadow: isDark
                                    ? '0 10px 28px rgba(0,0,0,0.5), 0 0 16px rgba(201,162,39,0.06)'
                                    : '0 10px 25px -4px rgba(180, 150, 110, 0.16), 0 2px 6px rgba(0,0,0,0.03)',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '14px',
                                cursor: 'pointer',
                                textAlign: 'left',
                                transition: 'all 0.25s cubic-bezier(0.2, 0.8, 0.2, 1)',
                            }}
                            onMouseEnter={e => {
                                e.currentTarget.style.transform = 'translateY(-2px) scale(1.01)';
                                e.currentTarget.style.borderColor = accentColor;
                            }}
                            onMouseLeave={e => {
                                e.currentTarget.style.transform = 'translateY(0) scale(1)';
                                e.currentTarget.style.borderColor = isDark ? 'rgba(201,162,39,0.26)' : 'rgba(184,142,24,0.24)';
                            }}
                        >
                            <div style={{
                                width: '46px',
                                height: '46px',
                                borderRadius: '50%',
                                flexShrink: 0,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                background: isDark ? 'rgba(201,162,39,0.14)' : '#F5EFE6',
                                border: `1px solid ${isDark ? 'rgba(201,162,39,0.32)' : 'rgba(184,142,24,0.25)'}`,
                                color: accentColor,
                            }}>
                                <FolderOpen className="w-5 h-5" />
                            </div>
                            <div style={{ flex: 1, minWidth: 0 }}>
                                <div style={{
                                    fontSize: '13px',
                                    fontWeight: 800,
                                    letterSpacing: '0.08em',
                                    textTransform: 'uppercase',
                                    color: textColor,
                                    marginBottom: '3px',
                                }}>
                                    {isBusinessAccount ? `Commercial Projects (${projects.length})` : `Project/s (${projects.length})`}
                                </div>
                                <div style={{
                                    fontSize: '11px',
                                    color: mutedColor,
                                    lineHeight: 1.45,
                                }}>
                                    {isBusinessAccount ? 'Signature client deliverables, visual case studies & project briefs.' : 'Signature case studies, visual gallery & deliverables.'}
                                </div>
                            </div>
                            <div style={{
                                width: '32px',
                                height: '32px',
                                borderRadius: '50%',
                                flexShrink: 0,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                background: isDark ? 'rgba(255,255,255,0.06)' : '#FAF8F5',
                                border: `1px solid ${isDark ? 'rgba(201,162,39,0.2)' : 'rgba(184,142,24,0.18)'}`,
                                color: accentColor,
                            }}>
                                <ChevronRight className="w-4 h-4" />
                            </div>
                        </button>
                    )}

                    {/* Card 4: Digital Profile Card */}
                    <Link
                        href={`/p/${profile.username}`}
                        style={{
                            width: '100%',
                            padding: '16px 18px',
                            borderRadius: '24px',
                            background: isDark
                                ? 'linear-gradient(135deg, rgba(26,26,34,0.95) 0%, rgba(18,18,24,0.98) 100%)'
                                : 'linear-gradient(135deg, #FFFFFF 0%, #FAF8F5 100%)',
                            border: `1px solid ${isDark ? 'rgba(201,162,39,0.26)' : 'rgba(184,142,24,0.24)'}`,
                            boxShadow: isDark
                                ? '0 10px 28px rgba(0,0,0,0.5), 0 0 16px rgba(201,162,39,0.06)'
                                : '0 10px 25px -4px rgba(180, 150, 110, 0.16), 0 2px 6px rgba(0,0,0,0.03)',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '14px',
                            textDecoration: 'none',
                            transition: 'all 0.25s cubic-bezier(0.2, 0.8, 0.2, 1)',
                        }}
                        onMouseEnter={e => {
                            e.currentTarget.style.transform = 'translateY(-2px) scale(1.01)';
                            e.currentTarget.style.borderColor = accentColor;
                        }}
                        onMouseLeave={e => {
                            e.currentTarget.style.transform = 'translateY(0) scale(1)';
                            e.currentTarget.style.borderColor = isDark ? 'rgba(201,162,39,0.26)' : 'rgba(184,142,24,0.24)';
                        }}
                    >
                        <div style={{
                            width: '46px',
                            height: '46px',
                            borderRadius: '50%',
                            flexShrink: 0,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            background: isDark ? 'rgba(201,162,39,0.14)' : '#F5EFE6',
                            border: `1px solid ${isDark ? 'rgba(201,162,39,0.32)' : 'rgba(184,142,24,0.25)'}`,
                            color: accentColor,
                        }}>
                            <CreditCard className="w-5 h-5" />
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{
                                fontSize: '13px',
                                fontWeight: 800,
                                letterSpacing: '0.08em',
                                textTransform: 'uppercase',
                                color: textColor,
                                marginBottom: '3px',
                            }}>
                                {isBusinessAccount ? 'Digital Corporate Profile' : 'Digital Card Profile'}
                            </div>
                            <div style={{
                                fontSize: '11px',
                                color: mutedColor,
                                lineHeight: 1.45,
                            }}>
                                {isBusinessAccount ? 'Commercial NFC smart card, corporate QR vault & business reach.' : 'Interactive NFC smart card, QR vault & direct contact.'}
                            </div>
                        </div>
                        <div style={{
                            width: '32px',
                            height: '32px',
                            borderRadius: '50%',
                            flexShrink: 0,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            background: isDark ? 'rgba(255,255,255,0.06)' : '#FAF8F5',
                            border: `1px solid ${isDark ? 'rgba(201,162,39,0.2)' : 'rgba(184,142,24,0.18)'}`,
                            color: accentColor,
                        }}>
                            <ChevronRight className="w-4 h-4" />
                        </div>
                    </Link>

                    {/* Card 5: Inquire & Connect */}
                    <button
                        type="button"
                        onClick={() => navigateToSubpage('contact')}
                        style={{
                            width: '100%',
                            padding: '16px 18px',
                            borderRadius: '24px',
                            background: isDark
                                ? 'linear-gradient(135deg, rgba(26,26,34,0.95) 0%, rgba(18,18,24,0.98) 100%)'
                                : 'linear-gradient(135deg, #FFFFFF 0%, #FAF8F5 100%)',
                            border: `1px solid ${isDark ? 'rgba(201,162,39,0.26)' : 'rgba(184,142,24,0.24)'}`,
                            boxShadow: isDark
                                ? '0 10px 28px rgba(0,0,0,0.5), 0 0 16px rgba(201,162,39,0.06)'
                                : '0 10px 25px -4px rgba(180, 150, 110, 0.16), 0 2px 6px rgba(0,0,0,0.03)',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '14px',
                            cursor: 'pointer',
                            textAlign: 'left',
                            transition: 'all 0.25s cubic-bezier(0.2, 0.8, 0.2, 1)',
                        }}
                        onMouseEnter={e => {
                            e.currentTarget.style.transform = 'translateY(-2px) scale(1.01)';
                            e.currentTarget.style.borderColor = accentColor;
                        }}
                        onMouseLeave={e => {
                            e.currentTarget.style.transform = 'translateY(0) scale(1)';
                            e.currentTarget.style.borderColor = isDark ? 'rgba(201,162,39,0.26)' : 'rgba(184,142,24,0.24)';
                        }}
                    >
                        <div style={{
                            width: '46px',
                            height: '46px',
                            borderRadius: '50%',
                            flexShrink: 0,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            background: isDark ? 'rgba(201,162,39,0.14)' : '#F5EFE6',
                            border: `1px solid ${isDark ? 'rgba(201,162,39,0.32)' : 'rgba(184,142,24,0.25)'}`,
                            color: accentColor,
                        }}>
                            <Calendar className="w-5 h-5" />
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{
                                fontSize: '13px',
                                fontWeight: 800,
                                letterSpacing: '0.08em',
                                textTransform: 'uppercase',
                                color: textColor,
                                marginBottom: '3px',
                            }}>
                                {isBusinessAccount ? 'Commercial Inquiries & Booking' : 'Inquire & Connect'}
                            </div>
                            <div style={{
                                fontSize: '11px',
                                color: mutedColor,
                                lineHeight: 1.45,
                            }}>
                                {isBusinessAccount ? 'Request formal quotation, submit project brief, or book studio consultation.' : 'Schedule appointment, request quote, or send a direct message.'}
                            </div>
                        </div>
                        <div style={{
                            width: '32px',
                            height: '32px',
                            borderRadius: '50%',
                            flexShrink: 0,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            background: isDark ? 'rgba(255,255,255,0.06)' : '#FAF8F5',
                            border: `1px solid ${isDark ? 'rgba(201,162,39,0.2)' : 'rgba(184,142,24,0.18)'}`,
                            color: accentColor,
                        }}>
                            <ChevronRight className="w-4 h-4" />
                        </div>
                    </button>
                </div>

                {/* ── Footer ── */}
                <div style={{
                    width: '100%',
                    textAlign: 'center',
                    paddingTop: '20px',
                    borderTop: `1px solid ${isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)'}`,
                }}>
                    <div style={{
                        fontSize: '11px',
                        fontWeight: 800,
                        letterSpacing: '0.2em',
                        textTransform: 'uppercase',
                        color: isDark ? 'rgba(255,255,255,0.5)' : '#6B7280',
                        marginBottom: '12px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '8px',
                    }}>
                        <span>✦</span> CONNECT <span>✦</span>
                    </div>

                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '12px',
                        marginBottom: '16px',
                    }}>
                        {contactEmail && (
                            <a href={`mailto:${contactEmail}`} style={{ color: mutedColor }} title={`Email (${contactEmail})`}><Mail className="w-4 h-4" /></a>
                        )}
                        {cleanPhone && (
                            <a href={`sms:${cleanPhone}`} style={{ color: mutedColor }} title="Send Message / SMS"><MessageCircle className="w-4 h-4" /></a>
                        )}
                        <Link href={`/p/${profile.username}`} style={{ color: mutedColor }} title="Digital Profile"><User className="w-4 h-4" /></Link>
                        {business?.website && (
                            <a href={business.website} target="_blank" rel="noopener noreferrer" style={{ color: mutedColor }} title="Website"><Globe className="w-4 h-4" /></a>
                        )}
                    </div>

                    <p style={{
                        fontSize: '10px',
                        color: isDark ? 'rgba(255,255,255,0.35)' : '#9CA3AF',
                        margin: 0,
                        letterSpacing: '0.02em',
                    }}>
                        © {new Date().getFullYear()} {displayName}. All rights reserved.
                    </p>
                </div>
            </motion.div>
        );
    };

    // ──────────────────────────────────────────────────────────────────────────
    // UPPER PORTION: Representative / Business Hero Card (Luminescent Hero Aura)
    // ──────────────────────────────────────────────────────────────────────────
    const RepresentativeUpperSection = () => {
        if (isMainBusiness) {
            // ─────────────────────────────────────────────────────────────
            // 🏛️ MAIN BUSINESS ACCOUNT HERO: Focus 100% on the Business Entity
            // ─────────────────────────────────────────────────────────────
            const firmAvatar = business?.avatar || profile.avatar;
            const firmName = business?.name || profile.name;
            const firmTagline = business?.tagline || profile.tagline || data.tagline;
            const firmBio = business?.bio || data.about_us;

            return (
                <div style={{ maxWidth: '1100px', margin: '0 auto 60px', padding: '0 24px', position: 'relative' }}>
                    {/* Ambient Background Aura */}
                    <div style={{
                        position: 'absolute',
                        top: '-40px',
                        left: '50%',
                        transform: 'translateX(-50%)',
                        width: 'min(90vw, 850px)',
                        height: '380px',
                        background: `radial-gradient(ellipse at center, ${accentColor}20 0%, rgba(139,92,246,0.05) 50%, transparent 75%)`,
                        filter: 'blur(70px)',
                        zIndex: 0,
                        pointerEvents: 'none'
                    }} />

                    <div style={{
                        position: 'relative',
                        zIndex: 1,
                        background: isDark
                            ? 'linear-gradient(180deg, rgba(15,23,42,0.85) 0%, rgba(9,13,34,0.92) 100%)'
                            : '#fff',
                        backdropFilter: 'blur(30px)',
                        WebkitBackdropFilter: 'blur(30px)',
                        border: `1px solid ${isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)'}`,
                        borderRadius: '24px',
                        padding: 'clamp(32px, 5vw, 56px) clamp(24px, 4vw, 48px)',
                        boxShadow: isDark
                            ? `0 20px 50px -15px rgba(0,0,0,0.6), 0 0 40px -15px rgba(139,92,246,0.12)`
                            : '0 20px 50px -10px rgba(0,0,0,0.06)',
                        textAlign: 'center',
                        overflow: 'hidden'
                    }}>
                        {/* Top Accent Line */}
                        <div style={{
                            position: 'absolute',
                            top: 0,
                            left: '15%',
                            right: '15%',
                            height: '2px',
                            background: `linear-gradient(90deg, transparent, ${accentColor}, transparent)`,
                        }} />

                        {/* Enterprise Badge */}
                        <div style={{ marginBottom: '20px' }}>
                            <span style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '8px',
                                padding: '6px 18px',
                                borderRadius: '99px',
                                fontSize: '11px',
                                fontWeight: 800,
                                textTransform: 'uppercase',
                                letterSpacing: '0.12em',
                                background: `linear-gradient(135deg, ${accentColor}22, rgba(255,255,255,0.04))`,
                                border: `1px solid ${accentColor}44`,
                                color: isDark ? '#e9d5ff' : accentColor,
                            }}>
                                <Building style={{ width: '13px', height: '13px' }} />
                                Verified Enterprise Studio ✦ Official Flagship Portfolio
                            </span>
                        </div>

                        {/* Business Logo with Smart Halo */}
                        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '24px', position: 'relative' }}>
                            <div style={{ position: 'relative' }}>
                                <motion.div
                                    initial={{ scale: 0.8, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    transition={{ type: 'spring', damping: 20, stiffness: 200 }}
                                    style={{
                                        width: '128px',
                                        height: '128px',
                                        borderRadius: '24px',
                                        overflow: 'hidden',
                                        border: `3px solid ${accentColor}`,
                                        background: `linear-gradient(135deg, ${accentColor}, #8A6814)`,
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        fontSize: '44px',
                                        fontWeight: 900,
                                        color: 'white',
                                        boxShadow: `0 16px 40px ${accentColor}33`,
                                        position: 'relative',
                                        zIndex: 2
                                    }}
                                >
                                    {firmAvatar ? (
                                        <img src={firmAvatar} alt={firmName} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                    ) : businessInitials}
                                </motion.div>

                                <div style={{
                                    position: 'absolute',
                                    bottom: '-4px',
                                    right: '-4px',
                                    width: '34px',
                                    height: '34px',
                                    borderRadius: '50%',
                                    background: '#10b981',
                                    border: `3px solid ${isDark ? '#0b0f1a' : '#fff'}`,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    color: 'white',
                                    boxShadow: '0 4px 12px rgba(16,185,129,0.4)',
                                    zIndex: 3,
                                }} title="Verified ArhiLikha Enterprise Credentials">
                                    <Sparkles style={{ width: '16px', height: '16px' }} />
                                </div>
                            </div>
                        </div>

                        {/* Availability Pill */}
                        {data.availability_status && availabilityMap[data.availability_status] && (
                            <div style={{ marginBottom: '18px' }}>
                                <span style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '8px',
                                    padding: '6px 18px',
                                    borderRadius: '99px',
                                    fontSize: '12px',
                                    fontWeight: 800,
                                    background: availabilityMap[data.availability_status].bg,
                                    border: `1px solid ${availabilityMap[data.availability_status].border}`,
                                    color: isDark ? '#fff' : '#111',
                                    letterSpacing: '0.04em',
                                    boxShadow: '0 4px 15px rgba(0,0,0,0.1)'
                                }}>
                                    <span style={{
                                        width: '8px',
                                        height: '8px',
                                        borderRadius: '50%',
                                        background: availabilityMap[data.availability_status].dotColor,
                                        boxShadow: `0 0 10px ${availabilityMap[data.availability_status].dotColor}`
                                    }} />
                                    {availabilityMap[data.availability_status].label}
                                </span>
                            </div>
                        )}

                        {/* Business Name */}
                        <h1 className="font-display" style={{
                            fontSize: 'clamp(2.4rem, 5.5vw, 4rem)',
                            fontWeight: 800,
                            margin: '0 0 10px',
                            color: textColor,
                            letterSpacing: '-0.025em',
                            lineHeight: 1.15
                        }}>
                            {firmName}
                        </h1>

                        {/* Business Tagline */}
                        {firmTagline && (
                            <div style={{ fontSize: '18px', fontWeight: 700, color: accentColor, marginBottom: '20px', letterSpacing: '-0.01em' }}>
                                {firmTagline}
                            </div>
                        )}

                        {/* Business Bio / Description */}
                        {firmBio && (
                            <p style={{ color: mutedColor, fontSize: '16px', maxWidth: '720px', margin: '0 auto 28px', lineHeight: 1.7, fontWeight: 400 }}>
                                {firmBio}
                            </p>
                        )}

                        {/* Highlights Counter in Hero */}
                        {highlights && highlights.length > 0 && (
                            <div style={{
                                display: 'grid',
                                gridTemplateColumns: `repeat(auto-fit, minmax(140px, 1fr))`,
                                gap: '16px',
                                maxWidth: '820px',
                                margin: '0 auto 36px',
                                padding: '18px 24px',
                                borderRadius: '22px',
                                background: isDark ? 'linear-gradient(180deg, rgba(20,23,33,0.7) 0%, rgba(12,14,21,0.85) 100%)' : '#f8fafc',
                                border: `1px solid ${isDark ? 'rgba(201,162,39,0.18)' : '#e2e8f0'}`,
                                backdropFilter: 'blur(12px)'
                            }}>
                                {highlights.map((h: any, i: number) => (
                                    <div key={i} style={{ textAlign: 'center' }}>
                                        <div className="font-display" style={{ fontSize: 'clamp(1.7rem, 3.2vw, 2.4rem)', fontWeight: 800, color: accentColor, lineHeight: 1.1, letterSpacing: '-0.02em' }}>
                                            {h.value}
                                        </div>
                                        <div style={{ fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em', color: mutedColor, marginTop: '4px' }}>
                                            {h.label}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* Quick Corporate Action Buttons */}
                        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
                            {(business?.email || profile.email) && (
                                <a
                                    href={`mailto:${business?.email || profile.email}`}
                                    style={{
                                        background: isDark ? 'linear-gradient(135deg, #C9A227, #9B6E16)' : 'linear-gradient(135deg, #B88E18, #8A5F12)',
                                        color: 'white',
                                        padding: '13px 28px',
                                        borderRadius: '12px',
                                        textDecoration: 'none',
                                        fontSize: '13px',
                                        fontWeight: 800,
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '8px',
                                        boxShadow: `0 8px 24px ${accentColor}44`,
                                        transition: 'all 0.2s',
                                    }}
                                >
                                    <Mail className="inline-block w-4 h-4 mr-1 align-text-bottom" /> Contact Head Office
                                </a>
                            )}
                            {(business?.phone || actualRepresentative.phone) && (
                                <a
                                    href={`tel:${business?.phone || actualRepresentative.phone}`}
                                    style={{
                                        background: isDark ? 'rgba(255,255,255,0.08)' : '#f3f4f6',
                                        color: textColor,
                                        padding: '13px 24px',
                                        borderRadius: '12px',
                                        textDecoration: 'none',
                                        fontSize: '13px',
                                        fontWeight: 700,
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '8px',
                                        border: `1px solid ${isDark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.1)'}`
                                    }}
                                >
                                    <Phone className="inline-block w-4 h-4 mr-1 align-text-bottom" /> Call Office
                                </a>
                            )}
                            {business?.calendly_url && (
                                <a
                                    href={business.calendly_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    style={{
                                        background: 'linear-gradient(135deg, #10b981, #059669)',
                                        color: 'white',
                                        padding: '13px 26px',
                                        borderRadius: '12px',
                                        textDecoration: 'none',
                                        fontSize: '13px',
                                        fontWeight: 800,
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '8px',
                                        boxShadow: '0 8px 24px rgba(16,185,129,0.3)',
                                    }}
                                >
                                    <Calendar className="inline-block w-4 h-4 mr-1 align-text-bottom" /> Schedule Consultation
                                </a>
                            )}
                            {team_members && team_members.length > 0 && (
                                <a
                                    href="#team-roster"
                                    style={{
                                        background: isDark ? 'rgba(255,255,255,0.05)' : '#fff',
                                        color: isDark ? 'rgba(255,255,255,0.8)' : '#4b5563',
                                        padding: '13px 22px',
                                        borderRadius: '12px',
                                        textDecoration: 'none',
                                        fontSize: '13px',
                                        fontWeight: 700,
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '8px',
                                        border: `1px solid ${isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)'}`
                                    }}
                                >
                                    <User className="inline-block w-4 h-4 mr-1 align-text-bottom" /> Meet Our Team ({team_members.length})
                                </a>
                            )}
                        </div>
                    </div>
                </div>
            );
        }

        if (isTeamMember && business) {
            // ─────────────────────────────────────────────────────────────
            // 💼 TEAM MEMBER SUB-ACCOUNT HERO: Dual Credibility Architecture
            // Focus on the Business + Touch of that Representative
            // ─────────────────────────────────────────────────────────────
            const repName = actualRepresentative.name;
            const repFirst = repName.split(' ')[0];
            const repRole = actualRepresentative.job_title || 'Design & Project Representative';
            const repDept = actualRepresentative.department;
            const repBio = actualRepresentative.bio || actualRepresentative.tagline ||
                `Official representative for ${business.name}. Guiding our clients through signature design, technical execution, and project realization.`;

            return (
                <div style={{ maxWidth: '1100px', margin: '0 auto 60px', padding: '0 24px', position: 'relative' }}>
                    {/* Ambient Background Aura */}
                    <div style={{
                        position: 'absolute',
                        top: '-40px',
                        left: '50%',
                        transform: 'translateX(-50%)',
                        width: 'min(90vw, 850px)',
                        height: '380px',
                        background: `radial-gradient(ellipse at center, ${accentColor}20 0%, rgba(139,92,246,0.05) 50%, transparent 75%)`,
                        filter: 'blur(70px)',
                        zIndex: 0,
                        pointerEvents: 'none'
                    }} />

                    <div style={{
                        position: 'relative',
                        zIndex: 1,
                        background: isDark
                            ? 'linear-gradient(180deg, rgba(15,23,42,0.85) 0%, rgba(9,13,34,0.92) 100%)'
                            : '#fff',
                        backdropFilter: 'blur(30px)',
                        WebkitBackdropFilter: 'blur(30px)',
                        border: `1px solid ${isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)'}`,
                        borderRadius: '24px',
                        padding: 'clamp(32px, 5vw, 56px) clamp(24px, 4vw, 48px)',
                        boxShadow: isDark
                            ? `0 20px 50px -15px rgba(0,0,0,0.6), 0 0 40px -15px rgba(139,92,246,0.12)`
                            : '0 20px 50px -10px rgba(0,0,0,0.06)',
                        textAlign: 'center',
                        overflow: 'hidden'
                    }}>
                        {/* Top Accent Line */}
                        <div style={{
                            position: 'absolute',
                            top: 0,
                            left: '15%',
                            right: '15%',
                            height: '2px',
                            background: `linear-gradient(90deg, transparent, ${accentColor}, transparent)`,
                        }} />

                        {/* Top Enterprise Affiliation Ribbon (Links to Parent Business) */}
                        <div style={{ marginBottom: '22px' }}>
                            <Link
                                href={`/p/${business.username}/portfolio`}
                                style={{
                                    textDecoration: 'none',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '10px',
                                    padding: '8px 20px',
                                    borderRadius: '99px',
                                    background: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)',
                                    border: `1px solid ${isDark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.08)'}`,
                                    transition: 'all 0.2s ease',
                                    boxShadow: '0 4px 15px rgba(0,0,0,0.08)'
                                }}
                            >
                                {business.avatar && (
                                    <img
                                        src={business.avatar}
                                        alt={business.name}
                                        style={{ width: '22px', height: '22px', borderRadius: '50%', objectFit: 'cover' }}
                                    />
                                )}
                                <span style={{ fontSize: '13px', fontWeight: 700, color: isDark ? 'rgba(255,255,255,0.9)' : '#1f2937' }}>
                                    Official Representative of <strong>{business.name}</strong>
                                </span>
                                <span style={{
                                    fontSize: '10px',
                                    fontWeight: 800,
                                    padding: '2px 8px',
                                    borderRadius: '99px',
                                    background: 'rgba(16,185,129,0.15)',
                                    color: '#10b981',
                                    border: '1px solid rgba(16,185,129,0.3)',
                                    textTransform: 'uppercase',
                                    letterSpacing: '0.06em'
                                }}>
                                    ✦ Verified Firm
                                </span>
                            </Link>
                        </div>

                        {/* Representative Headshot with Smart NFC Halo */}
                        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '22px', position: 'relative' }}>
                            <div style={{ position: 'relative' }}>
                                <motion.div
                                    initial={{ scale: 0.8, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    transition={{ type: 'spring', damping: 20, stiffness: 200 }}
                                    style={{
                                        width: '120px',
                                        height: '120px',
                                        borderRadius: '50%',
                                        overflow: 'hidden',
                                        border: `3px solid ${accentColor}`,
                                        background: `linear-gradient(135deg, ${accentColor}, #8A6814)`,
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        fontSize: '40px',
                                        fontWeight: 900,
                                        color: 'white',
                                        boxShadow: `0 16px 40px ${accentColor}33`,
                                        position: 'relative',
                                        zIndex: 2
                                    }}
                                >
                                    {actualRepresentative.avatar ? (
                                        <img src={actualRepresentative.avatar} alt={repName} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                    ) : repInitials}
                                </motion.div>

                                <div style={{
                                    position: 'absolute',
                                    bottom: '2px',
                                    right: '2px',
                                    width: '32px',
                                    height: '32px',
                                    borderRadius: '50%',
                                    background: '#10b981',
                                    border: `3px solid ${isDark ? '#0b0f1a' : '#fff'}`,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    color: 'white',
                                    boxShadow: '0 4px 12px rgba(16,185,129,0.4)',
                                    zIndex: 3,
                                }} title={`Verified ArhiLikha NFC Smart Representative for ${business.name}`}>
                                    <Sparkles style={{ width: '15px', height: '15px' }} />
                                </div>
                            </div>
                        </div>

                        {/* Availability Status */}
                        {data.availability_status && availabilityMap[data.availability_status] && (
                            <div style={{ marginBottom: '16px' }}>
                                <span style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '8px',
                                    padding: '6px 18px',
                                    borderRadius: '99px',
                                    fontSize: '12px',
                                    fontWeight: 800,
                                    background: availabilityMap[data.availability_status].bg,
                                    border: `1px solid ${availabilityMap[data.availability_status].border}`,
                                    color: isDark ? '#fff' : '#111',
                                    letterSpacing: '0.04em',
                                    boxShadow: '0 4px 15px rgba(0,0,0,0.1)'
                                }}>
                                    <span style={{
                                        width: '8px',
                                        height: '8px',
                                        borderRadius: '50%',
                                        background: availabilityMap[data.availability_status].dotColor,
                                        boxShadow: `0 0 10px ${availabilityMap[data.availability_status].dotColor}`
                                    }} />
                                    {availabilityMap[data.availability_status].label}
                                </span>
                            </div>
                        )}

                        {/* Representative Name */}
                        <h1 className="font-display" style={{
                            fontSize: 'clamp(2.2rem, 5vw, 3.8rem)',
                            fontWeight: 800,
                            margin: '0 0 6px',
                            color: textColor,
                            letterSpacing: '-0.025em',
                            lineHeight: 1.15
                        }}>
                            {repName}
                        </h1>

                        {/* Role & Department at Business */}
                        <div style={{ fontSize: '16px', fontWeight: 800, color: accentColor, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '16px' }}>
                            {repRole} {repDept ? `• ${repDept}` : ''}
                        </div>

                        {/* Representative Personal Message / Bio */}
                        {repBio && (
                            <p style={{ color: mutedColor, fontSize: '16px', maxWidth: '660px', margin: '0 auto 28px', lineHeight: 1.7, fontWeight: 400 }}>
                                {repBio}
                            </p>
                        )}

                        {/* Institutional Credibility Callout Banner */}
                        <div style={{
                            maxWidth: '760px',
                            margin: '0 auto 32px',
                            padding: '16px 20px',
                            borderRadius: '20px',
                            background: isDark ? 'linear-gradient(135deg, rgba(201,162,39,0.08) 0%, rgba(20,23,33,0.8) 100%)' : 'rgba(124,58,237,0.04)',
                            border: `1px solid ${isDark ? 'rgba(201,162,39,0.25)' : 'rgba(124,58,237,0.15)'}`,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            flexWrap: 'wrap',
                            gap: '14px',
                            textAlign: 'left'
                        }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <div style={{ width: '38px', height: '38px', borderRadius: '10px', background: `${accentColor}22`, color: accentColor, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                    <Building className="w-5 h-5" />
                                </div>
                                <div>
                                    <div style={{ fontSize: '12px', fontWeight: 800, color: textColor, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                                        Corporate Backing & Standards
                                    </div>
                                    <div style={{ fontSize: '12px', color: mutedColor, marginTop: '2px' }}>
                                        Representing <strong>{business.name}</strong> with full firm backing, insurance, and quality guarantees.
                                    </div>
                                </div>
                            </div>
                            <Link
                                href={`/p/${business.username}/portfolio`}
                                style={{
                                    fontSize: '12px',
                                    fontWeight: 800,
                                    color: accentColor,
                                    textDecoration: 'none',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '4px',
                                    whiteSpace: 'nowrap'
                                }}
                            >
                                View Full Firm HQ ↗
                            </Link>
                        </div>

                        {/* Executive Highlights Bar (Firm stats that empower this representative) */}
                        {highlights && highlights.length > 0 && (
                            <div style={{
                                display: 'grid',
                                gridTemplateColumns: `repeat(auto-fit, minmax(140px, 1fr))`,
                                gap: '16px',
                                maxWidth: '780px',
                                margin: '0 auto 32px',
                                padding: '16px 20px',
                                borderRadius: '20px',
                                background: isDark ? 'linear-gradient(180deg, rgba(20,23,33,0.7) 0%, rgba(12,14,21,0.85) 100%)' : '#f8fafc',
                                border: `1px solid ${isDark ? 'rgba(201,162,39,0.18)' : '#e2e8f0'}`,
                                backdropFilter: 'blur(12px)'
                            }}>
                                {highlights.map((h: any, i: number) => (
                                    <div key={i} style={{ textAlign: 'center' }}>
                                        <div className="font-display" style={{ fontSize: 'clamp(1.6rem, 3vw, 2.3rem)', fontWeight: 800, color: accentColor, lineHeight: 1.1, letterSpacing: '-0.02em' }}>
                                            {h.value}
                                        </div>
                                        <div style={{ fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', color: mutedColor, marginTop: '4px' }}>
                                            {h.label}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* Direct Representative Action Buttons */}
                        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
                            {(actualRepresentative.email || profile.email) && (
                                <a
                                    href={`mailto:${actualRepresentative.email || profile.email}`}
                                    style={{
                                        background: isDark ? 'linear-gradient(135deg, #C9A227, #9B6E16)' : 'linear-gradient(135deg, #B88E18, #8A5F12)',
                                        color: 'white',
                                        padding: '12px 26px',
                                        borderRadius: '12px',
                                        textDecoration: 'none',
                                        fontSize: '13px',
                                        fontWeight: 800,
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '8px',
                                        boxShadow: `0 8px 24px ${accentColor}44`,
                                        transition: 'all 0.2s',
                                    }}
                                >
                                    <Mail className="inline-block w-4 h-4 mr-1 align-text-bottom" /> Email {repFirst} Directly
                                </a>
                            )}
                            {actualRepresentative.phone && (
                                <a
                                    href={`tel:${actualRepresentative.phone}`}
                                    style={{
                                        background: isDark ? 'rgba(255,255,255,0.08)' : '#f3f4f6',
                                        color: textColor,
                                        padding: '12px 22px',
                                        borderRadius: '12px',
                                        textDecoration: 'none',
                                        fontSize: '13px',
                                        fontWeight: 700,
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '8px',
                                        border: `1px solid ${isDark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.1)'}`
                                    }}
                                >
                                    <Phone className="inline-block w-4 h-4 mr-1 align-text-bottom" /> Call {repFirst}'s Direct Line
                                </a>
                            )}
                            {(actualRepresentative.calendly_url || business.calendly_url) && (
                                <a
                                    href={actualRepresentative.calendly_url || business.calendly_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    style={{
                                        background: 'linear-gradient(135deg, #10b981, #059669)',
                                        color: 'white',
                                        padding: '12px 24px',
                                        borderRadius: '12px',
                                        textDecoration: 'none',
                                        fontSize: '13px',
                                        fontWeight: 800,
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '8px',
                                        boxShadow: '0 8px 24px rgba(16,185,129,0.3)',
                                    }}
                                >
                                    <Calendar className="inline-block w-4 h-4 mr-1 align-text-bottom" /> Book Discovery Call
                                </a>
                            )}
                            <Link
                                href={`/p/${business.username}`}
                                style={{
                                    background: isDark ? 'rgba(255,255,255,0.05)' : '#fff',
                                    color: isDark ? 'rgba(255,255,255,0.8)' : '#4b5563',
                                    padding: '12px 20px',
                                    borderRadius: '12px',
                                    textDecoration: 'none',
                                    fontSize: '13px',
                                    fontWeight: 700,
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '8px',
                                    border: `1px solid ${isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)'}`
                                }}
                            >
                                <Building className="inline-block w-4 h-4 mr-1 align-text-bottom" /> Company Card ↗
                            </Link>
                        </div>
                    </div>
                </div>
            );
        }

        // ─────────────────────────────────────────────────────────────
        // 👤 INDIVIDUAL / FREELANCER ACCOUNT HERO
        // ─────────────────────────────────────────────────────────────
        return (
            <div style={{ maxWidth: '1100px', margin: '0 auto 50px', padding: '0 24px', position: 'relative' }}>
                {/* Ambient Background Aura */}
                <div style={{
                    position: 'absolute',
                    top: '-40px',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    width: 'min(90vw, 750px)',
                    height: '350px',
                    background: `radial-gradient(ellipse at center, ${isDark ? 'rgba(201, 162, 39, 0.14)' : 'rgba(184, 142, 24, 0.16)'} 0%, transparent 70%)`,
                    filter: 'blur(70px)',
                    zIndex: 0,
                    pointerEvents: 'none'
                }} />

                <div style={{
                    position: 'relative',
                    zIndex: 1,
                    background: isDark
                        ? 'linear-gradient(135deg, rgba(21, 21, 24, 0.90) 0%, rgba(27, 27, 31, 0.92) 100%)'
                        : 'linear-gradient(135deg, rgba(255, 255, 255, 0.98) 0%, rgba(250, 249, 245, 0.95) 100%)',
                    backdropFilter: 'blur(28px)',
                    WebkitBackdropFilter: 'blur(28px)',
                    border: `1px solid ${isDark ? '#2A2A2F' : 'rgba(0, 0, 0, 0.07)'}`,
                    borderRadius: '28px',
                    padding: 'clamp(24px, 4vw, 44px) clamp(18px, 3.5vw, 36px)',
                    boxShadow: isDark
                        ? '0 14px 40px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.06)'
                        : '0 14px 36px -10px rgba(20,20,20,0.06), inset 0 1px 0 rgba(255,255,255,1)',
                    textAlign: 'center',
                    overflow: 'hidden'
                }}>
                    {/* Top Accent Line */}
                    <div style={{
                        position: 'absolute',
                        top: 0,
                        left: '20%',
                        right: '20%',
                        height: '2px',
                        background: `linear-gradient(90deg, transparent, ${accentColor}, transparent)`,
                    }} />

                    {/* Avatar with Smart Squircle Halo */}
                    <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '16px', position: 'relative' }}>
                        <div style={{ position: 'relative' }}>
                            <div style={{
                                position: 'absolute',
                                inset: '-3px',
                                borderRadius: '30px',
                                background: `linear-gradient(135deg, ${accentColor}40, rgba(201,162,39,0.15), ${accentColor}40)`,
                                filter: 'blur(6px)',
                                opacity: isDark ? 0.45 : 0.25,
                                pointerEvents: 'none'
                            }} />
                            <motion.div
                                initial={{ scale: 0.8, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                transition={{ type: 'spring', damping: 20, stiffness: 200 }}
                                style={{
                                    width: 'clamp(96px, 12vw, 116px)',
                                    height: 'clamp(96px, 12vw, 116px)',
                                    borderRadius: '26px',
                                    overflow: 'hidden',
                                    border: `2px solid ${isDark ? 'rgba(201, 162, 39, 0.45)' : 'rgba(184, 142, 24, 0.35)'}`,
                                    background: `linear-gradient(135deg, ${accentColor}, #8A6814)`,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontSize: '38px',
                                    fontWeight: 900,
                                    color: 'white',
                                    boxShadow: isDark
                                        ? `0 12px 32px rgba(0,0,0,0.5), 0 0 16px rgba(201, 162, 39, 0.18)`
                                        : `0 12px 28px rgba(0,0,0,0.08), 0 0 14px rgba(184, 142, 24, 0.12)`,
                                    position: 'relative',
                                    zIndex: 2
                                }}
                            >
                                {actualRepresentative.avatar ? (
                                    <img src={actualRepresentative.avatar} alt={actualRepresentative.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                ) : repInitials}
                            </motion.div>

                            <div style={{
                                position: 'absolute',
                                bottom: '-2px',
                                right: '-2px',
                                width: '32px',
                                height: '32px',
                                borderRadius: '12px',
                                background: '#10b981',
                                border: `3px solid ${isDark ? '#151518' : '#fff'}`,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                color: 'white',
                                boxShadow: '0 4px 12px rgba(16,185,129,0.35)',
                                zIndex: 3,
                            }} title="Verified ArhiLikha NFC Smart Portfolio">
                                <Sparkles style={{ width: '15px', height: '15px' }} />
                            </div>
                        </div>
                    </div>

                    {/* Availability Status */}
                    {data.availability_status && availabilityMap[data.availability_status] && (
                        <div style={{ marginBottom: '18px' }}>
                            <span style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '8px',
                                padding: '6px 18px',
                                borderRadius: '99px',
                                fontSize: '12px',
                                fontWeight: 800,
                                background: availabilityMap[data.availability_status].bg,
                                border: `1px solid ${availabilityMap[data.availability_status].border}`,
                                color: isDark ? '#fff' : '#111',
                                letterSpacing: '0.04em',
                                boxShadow: '0 4px 15px rgba(0,0,0,0.1)'
                            }}>
                                <span style={{
                                    width: '8px',
                                    height: '8px',
                                    borderRadius: '50%',
                                    background: availabilityMap[data.availability_status].dotColor,
                                    boxShadow: `0 0 10px ${availabilityMap[data.availability_status].dotColor}`
                                }} />
                                {availabilityMap[data.availability_status].label}
                            </span>
                        </div>
                    )}

                    {/* Kicker Pill Badge */}
                    <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '12px' }}>
                        <span style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px',
                            padding: '5px 14px',
                            borderRadius: '999px',
                            background: isDark ? 'rgba(201, 162, 39, 0.12)' : 'rgba(184, 142, 24, 0.10)',
                            border: `1px solid ${isDark ? 'rgba(201, 162, 39, 0.28)' : 'rgba(184, 142, 24, 0.22)'}`,
                            color: accentColor,
                            fontSize: '11px',
                            fontWeight: 800,
                            textTransform: 'uppercase',
                            letterSpacing: '0.12em'
                        }}>
                            ✦ Featured Portfolio
                        </span>
                    </div>

                    {/* Name */}
                    <h1 className="font-display" style={{
                        fontSize: 'clamp(2.1rem, 5vw, 3.6rem)',
                        fontWeight: 800,
                        margin: '0 0 8px',
                        color: textColor,
                        letterSpacing: '-0.025em',
                        lineHeight: 1.15
                    }}>
                        {actualRepresentative.name}
                    </h1>

                    {/* Job Title & Organization */}
                    {actualRepresentative.job_title && (
                        <div style={{ marginBottom: '14px' }}>
                            <div style={{
                                fontSize: '15px',
                                fontWeight: 800,
                                color: accentColor,
                                letterSpacing: '0.04em',
                                textTransform: 'uppercase'
                            }}>
                                {actualRepresentative.job_title}
                            </div>
                            {actualRepresentative.department && (
                                <div style={{
                                    fontSize: '12px',
                                    fontWeight: 600,
                                    color: isDark ? 'rgba(255, 255, 255, 0.65)' : '#64748b',
                                    letterSpacing: '0.05em',
                                    textTransform: 'uppercase',
                                    marginTop: '3px'
                                }}>
                                    {actualRepresentative.department}
                                </div>
                            )}
                        </div>
                    )}

                    {/* Tagline */}
                    {actualRepresentative.tagline && (
                        <p style={{ color: mutedColor, fontSize: '15px', maxWidth: '640px', margin: '0 auto 24px', lineHeight: 1.6, fontWeight: 400 }}>
                            {actualRepresentative.tagline}
                        </p>
                    )}

                    {/* Highlights Counter */}
                    {highlights && highlights.length > 0 && (
                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: `repeat(auto-fit, minmax(140px, 1fr))`,
                            gap: '16px',
                            maxWidth: '780px',
                            margin: '0 auto 28px',
                            padding: '16px 20px',
                            borderRadius: '20px',
                            background: isDark ? 'linear-gradient(180deg, rgba(20,23,33,0.7) 0%, rgba(12,14,21,0.85) 100%)' : '#f8fafc',
                            border: `1px solid ${isDark ? 'rgba(201,162,39,0.18)' : '#e2e8f0'}`,
                            backdropFilter: 'blur(12px)'
                        }}>
                            {highlights.map((h: any, i: number) => (
                                <div key={i} style={{ textAlign: 'center' }}>
                                    <div className="font-display" style={{ fontSize: 'clamp(1.6rem, 3vw, 2.3rem)', fontWeight: 800, color: accentColor, lineHeight: 1.1, letterSpacing: '-0.02em' }}>
                                        {h.value}
                                    </div>
                                    <div style={{ fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', color: mutedColor, marginTop: '4px' }}>
                                        {h.label}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Quick Action Buttons */}
                    <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap', alignItems: 'center' }}>
                        {actualRepresentative.email && (
                            <a
                                href={`mailto:${actualRepresentative.email}`}
                                style={{
                                    background: isDark
                                        ? 'linear-gradient(135deg, #D4AF37 0%, #C9A227 60%, #9B6E16 100%)'
                                        : 'linear-gradient(135deg, #C9A227 0%, #B88E18 100%)',
                                    color: '#FFFFFF',
                                    padding: '11px 22px',
                                    borderRadius: '14px',
                                    textDecoration: 'none',
                                    fontSize: '13px',
                                    fontWeight: 800,
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '7px',
                                    boxShadow: isDark ? '0 6px 20px rgba(201,162,39,0.28)' : '0 6px 18px rgba(184,142,24,0.22)',
                                    transition: 'all 0.2s cubic-bezier(0.2, 0.8, 0.2, 1)',
                                }}
                            >
                                <Mail className="w-4 h-4" /> Get In Touch
                            </a>
                        )}
                        {actualRepresentative.phone && (
                            <a
                                href={`tel:${actualRepresentative.phone}`}
                                style={{
                                    background: isDark ? 'rgba(255,255,255,0.06)' : '#FFFFFF',
                                    color: textColor,
                                    padding: '11px 18px',
                                    borderRadius: '14px',
                                    textDecoration: 'none',
                                    fontSize: '13px',
                                    fontWeight: 700,
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '7px',
                                    border: `1px solid ${isDark ? 'rgba(201,162,39,0.3)' : 'rgba(0,0,0,0.1)'}`,
                                    boxShadow: isDark ? '0 4px 14px rgba(0,0,0,0.25)' : '0 2px 8px rgba(0,0,0,0.05)',
                                    transition: 'all 0.2s',
                                }}
                            >
                                <Phone className="w-4 h-4 text-[#C9A227]" /> Call Me
                            </a>
                        )}
                        {data.resume_url && (
                            <a
                                href={data.resume_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                download
                                style={{
                                    background: 'linear-gradient(135deg, #10b981, #059669)',
                                    color: '#FFFFFF',
                                    padding: '11px 22px',
                                    borderRadius: '14px',
                                    textDecoration: 'none',
                                    fontSize: '13px',
                                    fontWeight: 800,
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '7px',
                                    boxShadow: '0 6px 20px rgba(16,185,129,0.25)',
                                    transition: 'all 0.2s',
                                }}
                            >
                                <FileText className="w-4 h-4" /> Resume (PDF) ↗
                            </a>
                        )}
                        <Link
                            href={`/p/${actualRepresentative.username}`}
                            className="hidden sm:inline-flex"
                            style={{
                                background: isDark ? 'rgba(255,255,255,0.06)' : '#FFFFFF',
                                color: textColor,
                                padding: '11px 20px',
                                borderRadius: '14px',
                                textDecoration: 'none',
                                fontSize: '13px',
                                fontWeight: 700,
                                alignItems: 'center',
                                gap: '7px',
                                border: `1px solid ${isDark ? 'rgba(255,255,255,0.09)' : 'rgba(0,0,0,0.09)'}`,
                                boxShadow: isDark ? '0 4px 14px rgba(0,0,0,0.25)' : '0 2px 8px rgba(0,0,0,0.05)',
                                transition: 'all 0.2s',
                            }}
                        >
                            <User className="w-4 h-4" /> Digital Card Profile
                        </Link>
                    </div>

                    {/* Direct Auto-Scroll Trigger to Portfolio Data */}
                    <div style={{ marginTop: '20px' }}>
                        <button
                            type="button"
                            onClick={() => scrollToData(true)}
                            style={{
                                background: isDark ? 'rgba(201,162,39,0.08)' : '#f8f9fa',
                                color: isDark ? 'rgba(201,162,39,0.9)' : '#926A14',
                                border: `1px solid ${isDark ? 'rgba(201,162,39,0.22)' : 'rgba(184,142,24,0.2)'}`,
                                padding: '7px 18px',
                                borderRadius: '999px',
                                fontSize: '11px',
                                fontWeight: 800,
                                letterSpacing: '0.04em',
                                cursor: 'pointer',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '6px',
                                transition: 'all 0.2s',
                            }}
                            onMouseEnter={e => {
                                e.currentTarget.style.borderColor = accentColor;
                                e.currentTarget.style.background = isDark ? 'rgba(201,162,39,0.16)' : '#f3f4f6';
                            }}
                            onMouseLeave={e => {
                                e.currentTarget.style.borderColor = isDark ? 'rgba(201,162,39,0.22)' : 'rgba(184,142,24,0.2)';
                                e.currentTarget.style.background = isDark ? 'rgba(201,162,39,0.08)' : '#f8f9fa';
                            }}
                        >
                            <span>Explore Portfolio Details & Case Studies</span>
                            <ChevronDown className="w-3.5 h-3.5 animate-bounce" style={{ color: accentColor }} />
                        </button>
                    </div>
                </div>
            </div>
        );
    };

    // ──────────────────────────────────────────────────────────────────────────
    // LOWER PORTION: Portfolio Layout (Signature Template, Editorial, and Grid)
    // ──────────────────────────────────────────────────────────────────────────
    let ProjectsLayoutComponent = (
        <div style={{ maxWidth: '100%', margin: '0 auto', overflowX: 'hidden' }}>
            <AnimatePresence mode="wait">
                {viewMode === 'signature' ? (
                    <motion.div key={`signature-${templateStyle}-${activeTag || 'all'}`} variants={containerVariants} initial="hidden" animate="show">
                        {/* ── 1. MASONRY TEMPLATE STYLE (Creative Masonry) ── */}
                        {templateStyle === 'masonry' && (
                            <div style={{
                                columnCount: 'auto',
                                columnWidth: '340px',
                                columnGap: '28px',
                            }}>
                                {filteredProjects.map((p: any, idx: number) => {
                                    const isTall = idx % 2 === 0;
                                    return (
                                        <motion.div
                                            key={p.id}
                                            layoutId={`project-container-${p.id}`}
                                            onClick={() => setSelectedProject(p)}
                                            whileHover={{ y: -8 }}
                                            initial={{ opacity: 0, y: 30 }}
                                            whileInView={{ opacity: 1, y: 0 }}
                                            viewport={{ once: true }}
                                            transition={{ duration: 0.4 }}
                                            style={{
                                                breakInside: 'avoid',
                                                marginBottom: '28px',
                                                borderRadius: '26px',
                                                overflow: 'hidden',
                                                cursor: 'pointer',
                                                position: 'relative',
                                                background: isDark
                                                    ? 'linear-gradient(180deg, rgba(20, 23, 33, 0.95) 0%, rgba(12, 14, 21, 0.98) 100%)'
                                                    : '#fff',
                                                border: `1px solid ${isDark ? 'rgba(201, 162, 39, 0.18)' : 'rgba(0,0,0,0.08)'}`,
                                                boxShadow: isDark
                                                    ? '0 16px 45px rgba(0,0,0,0.5)'
                                                    : '0 10px 30px rgba(0,0,0,0.05)',
                                                transition: 'border-color 0.3s ease, box-shadow 0.3s ease',
                                            }}
                                            onMouseEnter={(e) => {
                                                e.currentTarget.style.borderColor = `${accentColor}`;
                                                e.currentTarget.style.boxShadow = isDark
                                                    ? `0 24px 50px -10px rgba(0,0,0,0.7), 0 0 30px ${accentColor}28`
                                                    : `0 20px 45px -10px rgba(0,0,0,0.1), 0 0 25px ${accentColor}22`;
                                            }}
                                            onMouseLeave={(e) => {
                                                e.currentTarget.style.borderColor = isDark ? 'rgba(201, 162, 39, 0.18)' : 'rgba(0,0,0,0.08)';
                                                e.currentTarget.style.boxShadow = isDark ? '0 16px 45px rgba(0,0,0,0.5)' : '0 10px 30px rgba(0,0,0,0.05)';
                                            }}
                                        >
                                            {/* Watermark Index Number */}
                                            <span className="font-display" style={{
                                                position: 'absolute',
                                                top: '16px',
                                                right: '20px',
                                                fontSize: '36px',
                                                fontWeight: 700,
                                                fontStyle: 'italic',
                                                color: isDark ? 'rgba(201, 162, 39, 0.22)' : 'rgba(0,0,0,0.06)',
                                                zIndex: 3,
                                                userSelect: 'none',
                                                letterSpacing: '-0.02em',
                                            }}>
                                                {String(idx + 1).padStart(2, '0')}
                                            </span>

                                            <div style={{ height: isTall ? '320px' : '230px', position: 'relative', overflow: 'hidden', background: isDark ? '#0a0f1d' : '#f3f4f6' }}>
                                                {p.image ? (
                                                    <motion.img
                                                        layoutId={`project-image-${p.id}`}
                                                        src={p.image}
                                                        alt={p.title}
                                                        whileHover={{ scale: 1.06 }}
                                                        transition={{ duration: 0.6, ease: 'easeOut' }}
                                                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                                    />
                                                ) : (
                                                    <div style={{ width: '100%', height: '100%', background: `linear-gradient(135deg, ${accentColor}22, rgba(219,39,119,0.1))`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                        <FolderOpen style={{ width: '48px', height: '48px', opacity: 0.25 }} />
                                                    </div>
                                                )}

                                                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.65) 0%, transparent 60%)', pointerEvents: 'none' }} />

                                                {/* Floating Metric Pill */}
                                                {p.metric && (
                                                    <span style={{
                                                        position: 'absolute',
                                                        bottom: '12px',
                                                        left: '12px',
                                                        background: 'rgba(16,185,129,0.92)',
                                                        backdropFilter: 'blur(8px)',
                                                        color: 'white',
                                                        padding: '4px 12px',
                                                        borderRadius: '99px',
                                                        fontSize: '11px',
                                                        fontWeight: 800,
                                                        display: 'inline-flex',
                                                        alignItems: 'center',
                                                        gap: '4px',
                                                        boxShadow: '0 4px 12px rgba(16,185,129,0.35)',
                                                        zIndex: 2,
                                                    }}>
                                                        <TrendingUp style={{ width: '12px', height: '12px' }} /> {p.metric}
                                                    </span>
                                                )}

                                                {p.year && (
                                                    <span style={{
                                                        position: 'absolute',
                                                        bottom: '12px',
                                                        right: '12px',
                                                        background: 'rgba(0,0,0,0.7)',
                                                        backdropFilter: 'blur(8px)',
                                                        color: 'rgba(255,255,255,0.9)',
                                                        padding: '3px 10px',
                                                        borderRadius: '99px',
                                                        fontSize: '11px',
                                                        fontWeight: 700,
                                                        zIndex: 2,
                                                    }}>
                                                        {p.year}
                                                    </span>
                                                )}
                                            </div>

                                            <div style={{ padding: '22px 24px 24px' }}>
                                                {p.client_name && (
                                                    <div style={{ color: '#10b981', fontSize: '12px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '5px' }}>
                                                        <Handshake style={{ width: '13px', height: '13px' }} /> {p.client_name}
                                                    </div>
                                                )}
                                                <div style={{ color: accentColor, fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.12em', marginBottom: '6px' }}>
                                                    {p.subtitle || 'Case Study'}
                                                </div>
                                                <h4 className="font-display" style={{ fontSize: '20px', fontWeight: 800, color: textColor, margin: '0 0 10px', lineHeight: 1.3, letterSpacing: '-0.015em' }}>
                                                    {p.title}
                                                </h4>
                                                {p.challenge && (
                                                    <p style={{ fontSize: '13px', color: mutedColor, margin: '0 0 14px', lineHeight: 1.55, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                                                        {p.challenge}
                                                    </p>
                                                )}
                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '12px' }}>
                                                    {p.tags && p.tags.length > 0 && (
                                                        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                                                            {p.tags.slice(0, 3).map((t: string) => (
                                                                <span key={t} style={{ background: isDark ? 'rgba(255,255,255,0.06)' : '#f3f4f6', color: isDark ? 'rgba(255,255,255,0.75)' : '#4b5563', fontSize: '11px', fontWeight: 700, padding: '3px 10px', borderRadius: '99px', border: `1px solid ${isDark ? 'rgba(255,255,255,0.08)' : 'transparent'}` }}>
                                                                    {t}
                                                                </span>
                                                            ))}
                                                        </div>
                                                    )}
                                                    <span style={{ fontSize: '12px', fontWeight: 800, color: accentColor, display: 'inline-flex', alignItems: 'center', gap: '4px', whiteSpace: 'nowrap', marginLeft: 'auto' }}>
                                                        Explore →
                                                    </span>
                                                </div>
                                            </div>
                                        </motion.div>
                                    );
                                })}
                            </div>
                        )}

                        {/* ── 2. CORPORATE CASE STUDY STYLE ── */}
                        {templateStyle === 'corporate' && (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
                                {filteredProjects.map((p: any, idx: number) => (
                                    <motion.div
                                        key={p.id}
                                        layoutId={`project-container-${p.id}`}
                                        onClick={() => setSelectedProject(p)}
                                        whileHover={{ y: -6 }}
                                        initial={{ opacity: 0, y: 30 }}
                                        whileInView={{ opacity: 1, y: 0 }}
                                        viewport={{ once: true }}
                                        transition={{ duration: 0.4 }}
                                        style={{
                                            display: 'grid',
                                            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 340px), 1fr))',
                                            borderRadius: '28px',
                                            overflow: 'hidden',
                                            cursor: 'pointer',
                                            background: isDark
                                                ? 'linear-gradient(135deg, rgba(20, 23, 33, 0.95) 0%, rgba(12, 14, 21, 0.98) 100%)'
                                                : '#fff',
                                            border: `1px solid ${isDark ? 'rgba(201, 162, 39, 0.18)' : 'rgba(0,0,0,0.08)'}`,
                                            boxShadow: isDark ? '0 20px 50px rgba(0,0,0,0.45)' : '0 12px 36px rgba(0,0,0,0.05)',
                                            transition: 'border-color 0.3s ease, box-shadow 0.3s ease',
                                        }}
                                        onMouseEnter={(e) => {
                                            e.currentTarget.style.borderColor = `${accentColor}`;
                                            e.currentTarget.style.boxShadow = isDark
                                                ? `0 24px 60px -10px rgba(0,0,0,0.7), 0 0 35px ${accentColor}28`
                                                : `0 20px 50px -10px rgba(0,0,0,0.1), 0 0 25px ${accentColor}18`;
                                        }}
                                        onMouseLeave={(e) => {
                                            e.currentTarget.style.borderColor = isDark ? 'rgba(201, 162, 39, 0.18)' : 'rgba(0,0,0,0.08)';
                                            e.currentTarget.style.boxShadow = isDark ? '0 20px 50px rgba(0,0,0,0.45)' : '0 12px 36px rgba(0,0,0,0.05)';
                                        }}
                                    >
                                        {/* Left: Media & Metric */}
                                        <div style={{ position: 'relative', minHeight: '280px', overflow: 'hidden', background: isDark ? '#0b0f1a' : '#f3f4f6' }}>
                                            {p.image ? (
                                                <motion.img
                                                    layoutId={`project-image-${p.id}`}
                                                    src={p.image}
                                                    alt={p.title}
                                                    whileHover={{ scale: 1.05 }}
                                                    transition={{ duration: 0.6 }}
                                                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                                />
                                            ) : (
                                                <div style={{ width: '100%', height: '100%', background: `linear-gradient(135deg, ${accentColor}22, rgba(219,39,119,0.1))`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                    <Building style={{ width: '56px', height: '56px', opacity: 0.25 }} />
                                                </div>
                                            )}

                                            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.7) 0%, transparent 60%)', pointerEvents: 'none' }} />

                                            {p.metric && (
                                                <div style={{
                                                    position: 'absolute',
                                                    top: '18px',
                                                    left: '18px',
                                                    background: 'rgba(16,185,129,0.92)',
                                                    backdropFilter: 'blur(10px)',
                                                    color: 'white',
                                                    padding: '6px 14px',
                                                    borderRadius: '99px',
                                                    fontSize: '12px',
                                                    fontWeight: 800,
                                                    display: 'inline-flex',
                                                    alignItems: 'center',
                                                    gap: '6px',
                                                    boxShadow: '0 6px 16px rgba(16,185,129,0.3)',
                                                }}>
                                                    <TrendingUp style={{ width: '13px', height: '13px' }} /> {p.metric}
                                                </div>
                                            )}

                                            {p.year && (
                                                <span style={{
                                                    position: 'absolute',
                                                    bottom: '16px',
                                                    left: '18px',
                                                    background: 'rgba(0,0,0,0.65)',
                                                    backdropFilter: 'blur(8px)',
                                                    color: 'rgba(255,255,255,0.9)',
                                                    padding: '4px 12px',
                                                    borderRadius: '99px',
                                                    fontSize: '11px',
                                                    fontWeight: 700,
                                                }}>
                                                    {p.year}
                                                </span>
                                            )}
                                        </div>

                                        {/* Right: Executive Case Study Content */}
                                        <div style={{ padding: 'clamp(24px, 4vw, 36px)', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '10px' }}>
                                                {p.client_name && (
                                                    <span style={{ color: '#10b981', fontSize: '12px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                                                        <Handshake style={{ width: '13px', height: '13px' }} /> Client: {p.client_name}
                                                    </span>
                                                )}
                                                <span style={{ color: accentColor, fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.12em' }}>
                                                    {p.subtitle || 'Commercial Showcase'}
                                                </span>
                                            </div>

                                            <h4 className="font-display" style={{ fontSize: 'clamp(1.5rem, 3vw, 2.1rem)', fontWeight: 800, color: textColor, margin: '0 0 14px', lineHeight: 1.25, letterSpacing: '-0.02em' }}>
                                                {p.title}
                                            </h4>

                                            {p.challenge && (
                                                <div style={{ fontSize: '14px', color: mutedColor, lineHeight: 1.6, marginBottom: '18px', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                                                    <strong style={{ color: isDark ? 'rgba(255,255,255,0.85)' : '#333' }}>Challenge: </strong>
                                                    {p.challenge}
                                                </div>
                                            )}

                                            {p.tags && p.tags.length > 0 && (
                                                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '22px' }}>
                                                    {p.tags.map((t: string) => (
                                                        <span key={t} style={{ background: isDark ? 'rgba(255,255,255,0.06)' : '#f3f4f6', color: isDark ? 'rgba(255,255,255,0.75)' : '#4b5563', fontSize: '11px', fontWeight: 700, padding: '4px 12px', borderRadius: '99px', border: `1px solid ${isDark ? 'rgba(255,255,255,0.08)' : 'transparent'}` }}>
                                                            {t}
                                                        </span>
                                                    ))}
                                                </div>
                                            )}

                                            <div style={{ marginTop: 'auto', display: 'flex', alignItems: 'center', gap: '12px' }}>
                                                <span style={{
                                                    display: 'inline-flex',
                                                    alignItems: 'center',
                                                    gap: '6px',
                                                    color: accentColor,
                                                    fontWeight: 800,
                                                    fontSize: '13px',
                                                    letterSpacing: '0.04em',
                                                    textTransform: 'uppercase',
                                                }}>
                                                    Read Full Case Study <ExternalLink style={{ width: '13px', height: '13px' }} />
                                                </span>
                                            </div>
                                        </div>
                                    </motion.div>
                                ))}
                            </div>
                        )}

                        {/* ── 3. MINIMALIST SLIDE STYLE ── */}
                        {templateStyle === 'minimalist' && (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '48px' }}>
                                {filteredProjects.map((p: any, idx: number) => (
                                    <motion.div
                                        key={p.id}
                                        layoutId={`project-container-${p.id}`}
                                        onClick={() => setSelectedProject(p)}
                                        whileHover={{ y: -6 }}
                                        initial={{ opacity: 0, y: 30 }}
                                        whileInView={{ opacity: 1, y: 0 }}
                                        viewport={{ once: true }}
                                        transition={{ duration: 0.4 }}
                                        style={{
                                            borderRadius: '32px',
                                            overflow: 'hidden',
                                            cursor: 'pointer',
                                            background: isDark ? '#050811' : '#fff',
                                            border: `1px solid ${isDark ? 'rgba(201, 162, 39, 0.18)' : 'rgba(0,0,0,0.06)'}`,
                                            boxShadow: isDark ? '0 24px 60px rgba(0,0,0,0.5)' : '0 16px 40px rgba(0,0,0,0.06)',
                                        }}
                                    >
                                        <div style={{ height: 'clamp(280px, 45vh, 480px)', position: 'relative', overflow: 'hidden' }}>
                                            {p.image ? (
                                                <motion.img
                                                    layoutId={`project-image-${p.id}`}
                                                    src={p.image}
                                                    alt={p.title}
                                                    whileHover={{ scale: 1.04 }}
                                                    transition={{ duration: 0.7 }}
                                                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                                />
                                            ) : (
                                                <div style={{ width: '100%', height: '100%', background: `linear-gradient(135deg, ${accentColor}22, rgba(219,39,119,0.1))` }} />
                                            )}
                                            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.85) 0%, transparent 60%)', pointerEvents: 'none' }} />

                                            <div style={{ position: 'absolute', bottom: '24px', left: '24px', right: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '12px' }}>
                                                <div>
                                                    {p.client_name && (
                                                        <div style={{ color: '#34d399', fontSize: '13px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '4px' }}>
                                                            {p.client_name}
                                                        </div>
                                                    )}
                                                    <h3 className="font-display" style={{ fontSize: 'clamp(1.7rem, 3.8vw, 2.6rem)', fontWeight: 800, color: 'white', margin: 0, letterSpacing: '-0.02em' }}>
                                                        {p.title}
                                                    </h3>
                                                </div>
                                                {p.metric && (
                                                    <span style={{ background: 'rgba(16,185,129,0.9)', backdropFilter: 'blur(8px)', color: 'white', fontSize: '12px', fontWeight: 800, padding: '5px 14px', borderRadius: '99px', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                                                        <TrendingUp style={{ width: '12px', height: '12px' }} /> {p.metric}
                                                    </span>
                                                )}
                                            </div>
                                        </div>

                                        <div style={{ padding: '24px 32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
                                            <div style={{ color: mutedColor, fontSize: '14px', fontWeight: 500 }}>
                                                {p.subtitle || 'Featured Work'} {p.year ? `• ${p.year}` : ''}
                                            </div>
                                            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                                                {p.tags?.map((t: string) => (
                                                    <span key={t} style={{ background: isDark ? 'rgba(255,255,255,0.06)' : '#f3f4f6', color: isDark ? 'rgba(255,255,255,0.7)' : '#4b5563', fontSize: '12px', fontWeight: 700, padding: '4px 12px', borderRadius: '99px' }}>
                                                        {t}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    </motion.div>
                                ))}
                            </div>
                        )}
                    </motion.div>
                ) : viewMode === 'editorial' ? (
                    <motion.div key={`editorial-${activeTag || 'all'}`} variants={containerVariants} initial="hidden" animate="show" style={{ display: 'flex', flexDirection: 'column', gap: '40px' }}>
                        {filteredProjects.map((p: any) => (
                            <motion.div
                                key={p.id}
                                layoutId={`project-container-${p.id}`}
                                onClick={() => setSelectedProject(p)}
                                initial={{ opacity: 0, y: 50 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true, margin: "-100px" }}
                                transition={{ duration: 0.6, type: 'spring' }}
                                style={{ 
                                    position: 'relative', height: 'clamp(400px, 60vh, 700px)', minHeight: '360px', 
                                    borderRadius: '28px', overflow: 'hidden', cursor: 'pointer',
                                    background: isDark ? '#06070a' : '#fff',
                                    border: `1px solid ${isDark ? 'rgba(201,162,39,0.22)' : 'rgba(0,0,0,0.08)'}`,
                                    boxShadow: isDark ? '0 30px 60px rgba(0,0,0,0.6), 0 0 30px rgba(201,162,39,0.1)' : '0 30px 60px rgba(0,0,0,0.1)'
                                }}
                            >
                                <motion.div 
                                    style={{ position: 'absolute', inset: 0 }}
                                    whileHover={{ scale: 1.05 }}
                                    transition={{ duration: 0.8, ease: 'easeOut' }}
                                >
                                    {p.image ? (
                                        <motion.img
                                            layoutId={`project-image-${p.id}`}
                                            src={p.image}
                                            alt={p.title}
                                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                        />
                                    ) : (
                                        <motion.div layoutId={`project-image-${p.id}`} style={{ width: '100%', height: '100%', background: `linear-gradient(135deg, ${accentColor}22, rgba(219,39,119,0.1))` }} />
                                    )}
                                </motion.div>
                                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(7,8,12,0.96) 0%, rgba(7,8,12,0.45) 50%, transparent 100%)', pointerEvents: 'none' }} />
                                <motion.div layoutId={`project-content-${p.id}`} style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', padding: 'clamp(24px, 5vw, 56px)', zIndex: 10 }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '10px' }}>
                                        {p.client_name && (
                                            <div style={{ color: '#34d399', fontSize: '13px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                                                <Handshake className="inline-block w-4 h-4 mr-1 align-text-bottom" /> Client: {p.client_name}
                                            </div>
                                        )}
                                        {p.year && (
                                            <span style={{ background: 'rgba(255,255,255,0.18)', backdropFilter: 'blur(8px)', color: 'white', fontSize: '12px', fontWeight: 800, padding: '3px 12px', borderRadius: '99px', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                                                <Calendar style={{ width: '11px', height: '11px' }} /> {p.year}
                                            </span>
                                        )}
                                        {p.metric && (
                                            <span style={{ background: 'rgba(16,185,129,0.9)', backdropFilter: 'blur(8px)', color: 'white', fontSize: '12px', fontWeight: 800, padding: '3px 12px', borderRadius: '99px', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                                                <TrendingUp style={{ width: '12px', height: '12px' }} /> {p.metric}
                                            </span>
                                        )}
                                    </div>
                                    <div style={{ color: accentColor, fontSize: '13px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.14em', marginBottom: '8px' }}>{p.subtitle}</div>
                                    <h3 className="font-display" style={{ fontSize: 'clamp(1.8rem, 4.5vw, 3.2rem)', fontWeight: 800, color: 'white', margin: '0 0 16px', lineHeight: 1.15, letterSpacing: '-0.02em' }}>{p.title}</h3>
                                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                                        {p.tags?.map((t: string) => (
                                            <span key={t} style={{ background: 'rgba(255,255,255,0.15)', color: 'white', fontSize: '13px', fontWeight: 700, padding: '6px 16px', borderRadius: '99px', backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.2)' }}>{t}</span>
                                        ))}
                                    </div>
                                </motion.div>
                            </motion.div>
                        ))}
                    </motion.div>
                ) : (
                    <motion.div key={`grid-${activeTag || 'all'}`} variants={containerVariants} initial="hidden" animate="show" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '26px' }}>
                        {filteredProjects.map((p: any) => (
                            <motion.div
                                key={p.id}
                                layoutId={`project-container-${p.id}`}
                                onClick={() => setSelectedProject(p)}
                                whileHover={{ y: -6 }}
                                initial={{ opacity: 0, y: 30 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.3 }}
                                style={{
                                    borderRadius: '26px', overflow: 'hidden', cursor: 'pointer',
                                    background: isDark ? 'linear-gradient(180deg, rgba(20, 23, 33, 0.95) 0%, rgba(12, 14, 21, 0.98) 100%)' : '#fff',
                                    border: `1px solid ${isDark ? 'rgba(201, 162, 39, 0.18)' : 'rgba(0,0,0,0.08)'}`,
                                    boxShadow: isDark ? '0 14px 36px rgba(0,0,0,0.45)' : '0 10px 24px rgba(0,0,0,0.05)',
                                    display: 'flex', flexDirection: 'column',
                                    transition: 'border-color 0.25s, box-shadow 0.25s',
                                }}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.borderColor = accentColor;
                                    e.currentTarget.style.boxShadow = isDark ? `0 20px 45px rgba(0,0,0,0.6), 0 0 25px ${accentColor}25` : '0 15px 30px rgba(0,0,0,0.1)';
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.borderColor = isDark ? 'rgba(201, 162, 39, 0.18)' : 'rgba(0,0,0,0.08)';
                                    e.currentTarget.style.boxShadow = isDark ? '0 14px 36px rgba(0,0,0,0.45)' : '0 10px 24px rgba(0,0,0,0.05)';
                                }}
                            >
                                <div style={{ height: '220px', position: 'relative', overflow: 'hidden', background: isDark ? '#0a0f1d' : '#f3f4f6' }}>
                                    {p.image ? (
                                        <motion.img layoutId={`project-image-${p.id}`} src={p.image} alt={p.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                    ) : (
                                        <div style={{ width: '100%', height: '100%', background: `linear-gradient(135deg, ${accentColor}22, rgba(219,39,119,0.1))`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                            <FolderOpen style={{ width: '44px', height: '44px', opacity: 0.3 }} />
                                        </div>
                                    )}
                                    {p.year && (
                                        <span style={{ position: 'absolute', top: '12px', right: '12px', background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)', color: 'white', padding: '4px 10px', borderRadius: '99px', fontSize: '11px', fontWeight: 800 }}>
                                            {p.year}
                                        </span>
                                    )}
                                    {p.metric && (
                                        <span style={{ position: 'absolute', bottom: '12px', left: '12px', background: 'rgba(16,185,129,0.92)', backdropFilter: 'blur(8px)', color: 'white', padding: '4px 12px', borderRadius: '99px', fontSize: '11px', fontWeight: 800, display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                                            <TrendingUp style={{ width: '12px', height: '12px' }} /> {p.metric}
                                        </span>
                                    )}
                                </div>
                                <div style={{ padding: '22px', display: 'flex', flexDirection: 'column', flex: 1 }}>
                                    {p.client_name && (
                                        <div style={{ color: '#10b981', fontSize: '12px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '4px' }}>
                                            Client: {p.client_name}
                                        </div>
                                    )}
                                    <div style={{ color: accentColor, fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '6px' }}>
                                        {p.subtitle || 'Project'}
                                    </div>
                                    <h4 className="font-display" style={{ fontSize: '19px', fontWeight: 800, color: textColor, margin: '0 0 10px', lineHeight: 1.3, letterSpacing: '-0.015em' }}>
                                        {p.title}
                                    </h4>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto', paddingTop: '12px' }}>
                                        {p.tags && p.tags.length > 0 && (
                                            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                                                {p.tags.slice(0, 2).map((t: string) => (
                                                    <span key={t} style={{ background: isDark ? 'rgba(255,255,255,0.08)' : '#f3f4f6', color: isDark ? 'rgba(255,255,255,0.7)' : '#4b5563', fontSize: '11px', fontWeight: 700, padding: '3px 10px', borderRadius: '99px' }}>
                                                        {t}
                                                    </span>
                                                ))}
                                            </div>
                                        )}
                                        <span style={{ fontSize: '12px', fontWeight: 800, color: accentColor, marginLeft: 'auto' }}>
                                            View →
                                        </span>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );

    const pageTitle = isMainBusiness
        ? `${businessName}'s Official Portfolio — ArhiLikha`
        : (isTeamMember 
            ? `${actualRepresentative.name} (${actualRepresentative.job_title || 'Representative'}) — ${businessName} Portfolio` 
            : `${profile.name}'s Portfolio — ArhiLikha`);

    return (
        <>
            <Head title={pageTitle}>
                {!isSearchEngineAllowed && <meta name="robots" content="noindex, nofollow" />}
            </Head>
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,600;0,700;0,800;0,900;1,400;1,600;1,700&family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&family=${fontFamily}:wght@300;400;600;700;800;900&display=swap');
                :root {
                    --font-serif: 'Playfair Display', Georgia, serif;
                    --font-sans: 'Plus Jakarta Sans', '${fontFamily}', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                }
                * { font-family: var(--font-sans); }
                .font-display { font-family: var(--font-serif) !important; }
                body { background: ${isDark ? '#0C0D12' : '#F4F1EA'}; color: ${textColor}; min-height: 100vh; overflow-x: hidden; position: relative; }
                
                @media (max-width: 900px) {
                    .masonry-grid { column-count: 1 !important; }
                }

                /* Floating Dock Navigation — Exactly matching Public Profile */
                .floating-dock {
                    position: fixed; bottom: 20px; left: 50%; transform: translateX(-50%);
                    background: ${isDark ? 'rgba(18, 20, 28, 0.94)' : 'rgba(255, 255, 255, 0.95)'};
                    backdrop-filter: blur(28px) saturate(160%); -webkit-backdrop-filter: blur(28px) saturate(160%);
                    border: 1px solid ${isDark ? 'rgba(201, 162, 39, 0.25)' : 'rgba(184, 142, 24, 0.18)'};
                    border-radius: 999px; padding: 6px; display: flex; gap: 4px; z-index: 100;
                    box-shadow: ${isDark ? '0 20px 50px rgba(0,0,0,0.65), 0 0 25px rgba(201,162,39,0.12), inset 0 1px 0 rgba(255,255,255,0.08)' : '0 20px 48px -10px rgba(45,35,20,0.12), inset 0 1px 0 rgba(255,255,255,1)'};
                }
                .dock-item {
                    display: flex; align-items: center; justify-content: center; gap: 8px;
                    padding: 10px 20px; border-radius: 999px; font-size: 13px; font-weight: 700;
                    color: ${isDark ? '#8A8A93' : 'rgba(15,23,42,0.6)'};
                    cursor: pointer; transition: all 0.25s cubic-bezier(0.2,0.8,0.2,1);
                    position: relative; background: transparent; border: none; text-decoration: none;
                    white-space: nowrap;
                }
                .dock-item:hover { color: ${isDark ? '#FFFFFF' : '#0D0D0F'}; }
                .dock-item.active { color: ${isDark ? '#FFFFFF' : '#17171A'}; }
                .dock-indicator {
                    position: absolute; inset: 0; border-radius: 999px; z-index: -1;
                    background: ${isDark ? 'linear-gradient(135deg, rgba(201, 162, 39, 0.22), rgba(201, 162, 39, 0.08))' : 'rgba(184, 142, 24, 0.12)'};
                    border: 1px solid ${isDark ? '#C9A227' : '#B88E18'};
                    box-shadow: inset 0 1px 1px ${isDark ? 'rgba(201, 162, 39, 0.35)' : 'rgba(255,255,255,0.8)'}, 0 2px 14px ${isDark ? 'rgba(201, 162, 39, 0.35)' : 'rgba(184, 142, 24, 0.2)'};
                }
            `}</style>

            {/* Ambient Architectural Aura (Static Luxury Vignette — Calm & Professional) */}
            <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0, overflow: 'hidden' }}>
                {isDark ? (
                    <>
                        <div style={{ position: 'absolute', top: '-15%', left: '50%', transform: 'translateX(-50%)', width: '1000px', height: '600px', background: 'radial-gradient(ellipse at center, rgba(201, 162, 39, 0.08) 0%, rgba(139, 92, 246, 0.02) 40%, transparent 70%)', filter: 'blur(100px)' }} />
                        <div style={{ position: 'absolute', bottom: '0%', left: '50%', transform: 'translateX(-50%)', width: '800px', height: '400px', background: 'radial-gradient(ellipse at center, rgba(201, 162, 39, 0.04) 0%, transparent 65%)', filter: 'blur(100px)' }} />
                    </>
                ) : (
                    <>
                        <div style={{ position: 'absolute', top: '-20%', left: '50%', transform: 'translateX(-50%)', width: '900px', height: '550px', background: 'radial-gradient(ellipse at center, rgba(201, 162, 39, 0.07) 0%, rgba(245, 235, 220, 0.4) 40%, transparent 70%)', filter: 'blur(80px)' }} />
                        <div style={{ position: 'absolute', bottom: '-10%', right: '-10%', width: '600px', height: '500px', background: 'radial-gradient(circle, rgba(201, 162, 39, 0.03) 0%, transparent 60%)', filter: 'blur(90px)' }} />
                    </>
                )}
            </div>


            <NfcTapBadge onOpenModal={() => setPromoOpen(true)} cardholderName={isMainBusiness ? businessName : actualRepresentative.name} theme={theme} />

            <div style={{ minHeight: '100vh', padding: activeSubpage === 'hub' ? '20px 0 120px' : '24px 0 160px', position: 'relative', zIndex: 1 }}>
                <AnimatePresence mode="wait">
                    {activeSubpage === 'hub' ? (
                        <LuxuryHubView key="luxury-hub" />
                    ) : (
                        <motion.div
                            key={`subpage-${activeSubpage}`}
                            initial={{ opacity: 0, y: 14 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -14 }}
                            transition={{ duration: 0.3, ease: 'easeOut' }}
                        >
                            {/* ── STICKY SUBPAGE NAVIGATION HEADER ── */}
                            <div style={{
                                position: 'sticky',
                                top: '14px',
                                zIndex: 50,
                                maxWidth: '480px',
                                margin: '0 auto 28px',
                                padding: '0 16px',
                            }}>
                                <div style={{
                                    display: 'grid',
                                    gridTemplateColumns: 'auto 1fr auto',
                                    alignItems: 'center',
                                    padding: '7px 12px',
                                    borderRadius: '999px',
                                    background: isDark ? 'rgba(18, 20, 28, 0.90)' : 'rgba(255, 255, 255, 0.92)',
                                    backdropFilter: 'blur(20px)',
                                    WebkitBackdropFilter: 'blur(20px)',
                                    border: `1px solid ${isDark ? 'rgba(201, 162, 39, 0.3)' : 'rgba(184, 142, 24, 0.22)'}`,
                                    boxShadow: isDark
                                        ? '0 12px 32px rgba(0,0,0,0.5), 0 0 16px rgba(201,162,39,0.08)'
                                        : '0 6px 20px rgba(184,142,24,0.08), 0 2px 6px rgba(0,0,0,0.04)',
                                    gap: '10px',
                                }}>
                                    {/* Left: Overview Pill Button */}
                                    <button
                                        type="button"
                                        onClick={() => navigateToSubpage('hub')}
                                        style={{
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            gap: '6px',
                                            padding: '7px 14px',
                                            borderRadius: '999px',
                                            fontSize: '12px',
                                            fontWeight: 800,
                                            cursor: 'pointer',
                                            background: isDark ? 'rgba(201,162,39,0.12)' : '#F5EFE6',
                                            border: `1px solid ${isDark ? 'rgba(201,162,39,0.32)' : 'rgba(184,142,24,0.25)'}`,
                                            color: isDark ? '#F5D061' : '#946F10',
                                            transition: 'all 0.2s',
                                            flexShrink: 0,
                                        }}
                                        onMouseEnter={e => e.currentTarget.style.transform = 'translateX(-2px)'}
                                        onMouseLeave={e => e.currentTarget.style.transform = 'translateX(0)'}
                                    >
                                        <ArrowLeft className="w-3.5 h-3.5" />
                                        <span>Overview</span>
                                    </button>

                                    {/* Center: Current Subpage Name (Organized & Centered) */}
                                    <div className="font-display" style={{
                                        fontSize: 'clamp(13px, 3.2vw, 15px)',
                                        fontWeight: 800,
                                        color: textColor,
                                        letterSpacing: '-0.01em',
                                        textAlign: 'center',
                                        whiteSpace: 'nowrap',
                                        overflow: 'hidden',
                                        textOverflow: 'ellipsis',
                                        padding: '0 4px',
                                    }}>
                                        {activeSubpage === 'about' && (isBusinessAccount ? 'Corporate Narrative & Legacy' : 'About & Story')}
                                        {activeSubpage === 'experience' && (isBusinessAccount ? 'Capabilities, Accreditations & Team' : 'Expertise & Experience')}
                                        {activeSubpage === 'projects' && (isBusinessAccount ? 'Commercial Projects & Portfolio' : 'Project/s')}
                                        {activeSubpage === 'contact' && (isBusinessAccount ? 'Commercial Inquiries & Booking' : 'Inquire & Connect')}
                                    </div>

                                    {/* Right: Theme Switcher Toggle */}
                                    <button
                                        type="button"
                                        onClick={() => setTheme(isDark ? 'light' : 'dark')}
                                        aria-label="Toggle Theme"
                                        style={{
                                            width: '34px',
                                            height: '34px',
                                            borderRadius: '50%',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            background: isDark ? 'rgba(255,255,255,0.08)' : '#FFFFFF',
                                            border: `1px solid ${isDark ? 'rgba(201,162,39,0.3)' : 'rgba(184,142,24,0.22)'}`,
                                            color: isDark ? '#F5D061' : '#946F10',
                                            boxShadow: isDark ? '0 4px 12px rgba(0,0,0,0.3)' : '0 2px 8px rgba(184,142,24,0.1)',
                                            cursor: 'pointer',
                                            transition: 'all 0.2s',
                                            flexShrink: 0,
                                            justifySelf: 'end',
                                        }}
                                        onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.06)'}
                                        onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
                                    >
                                        {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
                                    </button>
                                </div>
                            </div>


                            {/* ── SUBPAGE CONTENT SECTION ── */}
                            <div id="portfolio-data-section" ref={dataSectionRef} style={{ maxWidth: '1100px', margin: '0 auto', padding: '0 24px' }}>
                                {activeSubpage === 'about' && (
                                    <div style={{ marginBottom: '60px' }}>
                                        <HighlightsSection />
                                        <AboutUsSection />
                                        <BusinessInfoSection />
                                    </div>
                                )}

                                {activeSubpage === 'experience' && (
                                    <div style={{ marginBottom: '60px' }}>
                                        <SkillsSection />
                                        <TimelineSection />
                                        <TeamRosterSection />
                                        {(!showSkills || (skills.length === 0 && skillProficiencies.length === 0 && languages.length === 0)) &&
                                         (!showTimeline && !showCerts) &&
                                         (!team_members || team_members.length === 0) && (
                                            <div style={{
                                                padding: '48px 24px',
                                                textAlign: 'center',
                                                color: mutedColor,
                                                background: isDark ? 'linear-gradient(180deg, rgba(20,23,33,0.85) 0%, rgba(12,14,21,0.92) 100%)' : '#FFFFFF',
                                                borderRadius: '24px',
                                                border: `1px dashed ${isDark ? 'rgba(201,162,39,0.25)' : 'rgba(184,142,24,0.2)'}`,
                                                maxWidth: '540px',
                                                margin: '0 auto',
                                            }}>
                                                <Briefcase style={{ width: '28px', height: '28px', margin: '0 auto 12px', color: accentColor }} />
                                                <div style={{ fontSize: '16px', fontWeight: 700, color: textColor, marginBottom: '6px' }}>Experience & Expertise in Curation</div>
                                                <p style={{ fontSize: '13px', margin: 0, lineHeight: 1.6 }}>
                                                    Detailed technical proficiency, career milestones, and credentials will appear here once published.
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                )}

                                {activeSubpage === 'projects' && (
                                    <div>
                                        <div style={{ marginBottom: '60px' }}>
                                            <div style={{ textAlign: 'center', marginBottom: '24px' }}>
                                                <h3 className="font-display" style={{ fontSize: 'clamp(1.6rem, 3.5vw, 2.4rem)', fontWeight: 800, color: textColor, margin: '0 0 14px', letterSpacing: '-0.02em' }}>
                                                    {isBusinessAccount ? 'Featured Commercial Projects & Portfolio' : 'Project/s & Case Studies'}
                                                </h3>
                                                <TagFilterBar />
                                            </div>

                                            {/* View Mode Switcher: Signature Template vs Editorial Cards vs Compact Grid */}
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px', flexWrap: 'wrap', gap: '14px' }}>
                                                <div style={{ fontSize: '13px', fontWeight: 700, color: mutedColor, letterSpacing: '0.02em' }}>
                                                    Showing <span style={{ color: accentColor, fontWeight: 800 }}>{filteredProjects.length}</span> {filteredProjects.length === 1 ? 'project' : 'projects'}
                                                    {activeTag ? ` in "${activeTag}"` : ''}
                                                </div>
                                                <div style={{
                                                    display: 'inline-flex',
                                                    padding: '4px',
                                                    borderRadius: '14px',
                                                    background: isDark ? 'rgba(15, 18, 26, 0.85)' : '#FFFFFF',
                                                    border: `1px solid ${isDark ? 'rgba(201,162,39,0.22)' : 'rgba(0,0,0,0.08)'}`,
                                                    boxShadow: isDark ? '0 8px 24px rgba(0,0,0,0.4)' : '0 4px 14px rgba(0,0,0,0.04)',
                                                    backdropFilter: 'blur(16px)'
                                                }}>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleViewModeSwitch('signature')}
                                                        style={{
                                                            display: 'inline-flex', alignItems: 'center', gap: '6px',
                                                            padding: '7px 16px', borderRadius: '10px', fontSize: '12px', fontWeight: 800,
                                                            border: 'none', cursor: 'pointer', transition: 'all 0.2s',
                                                            background: viewMode === 'signature' ? (isDark ? 'linear-gradient(135deg, rgba(201,162,39,0.25), rgba(201,162,39,0.1))' : '#0f172a') : 'transparent',
                                                            color: viewMode === 'signature' ? (isDark ? '#F5D061' : '#FFFFFF') : mutedColor,
                                                            boxShadow: viewMode === 'signature' ? (isDark ? '0 2px 10px rgba(201,162,39,0.2)' : '0 2px 8px rgba(0,0,0,0.15)') : 'none',
                                                        }}
                                                    >
                                                        <Sparkles style={{ width: '13px', height: '13px', color: '#f59e0b' }} /> Signature
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleViewModeSwitch('editorial')}
                                                        style={{
                                                            display: 'inline-flex', alignItems: 'center', gap: '6px',
                                                            padding: '7px 16px', borderRadius: '10px', fontSize: '12px', fontWeight: 800,
                                                            border: 'none', cursor: 'pointer', transition: 'all 0.2s',
                                                            background: viewMode === 'editorial' ? (isDark ? 'linear-gradient(135deg, rgba(201,162,39,0.25), rgba(201,162,39,0.1))' : '#0f172a') : 'transparent',
                                                            color: viewMode === 'editorial' ? (isDark ? '#F5D061' : '#FFFFFF') : mutedColor,
                                                            boxShadow: viewMode === 'editorial' ? (isDark ? '0 2px 10px rgba(201,162,39,0.2)' : '0 2px 8px rgba(0,0,0,0.15)') : 'none',
                                                        }}
                                                    >
                                                        <Rows3 style={{ width: '14px', height: '14px' }} /> Editorial
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleViewModeSwitch('grid')}
                                                        style={{
                                                            display: 'inline-flex', alignItems: 'center', gap: '6px',
                                                            padding: '7px 16px', borderRadius: '10px', fontSize: '12px', fontWeight: 800,
                                                            border: 'none', cursor: 'pointer', transition: 'all 0.2s',
                                                            background: viewMode === 'grid' ? (isDark ? 'linear-gradient(135deg, rgba(201,162,39,0.25), rgba(201,162,39,0.1))' : '#0f172a') : 'transparent',
                                                            color: viewMode === 'grid' ? (isDark ? '#F5D061' : '#FFFFFF') : mutedColor,
                                                            boxShadow: viewMode === 'grid' ? (isDark ? '0 2px 10px rgba(201,162,39,0.2)' : '0 2px 8px rgba(0,0,0,0.15)') : 'none',
                                                        }}
                                                    >
                                                        <LayoutGrid style={{ width: '14px', height: '14px' }} /> Grid
                                                    </button>
                                                </div>
                                            </div>

                                            {ProjectsLayoutComponent}
                                        </div>
                                    </div>
                                )}

                                {activeSubpage === 'contact' && (
                                    <div style={{ marginBottom: '80px' }}>
                                        {/* Subpage Header Intro */}
                                        <div style={{ textAlign: 'center', margin: '10px 0 40px' }}>
                                            <div style={{
                                                display: 'inline-flex',
                                                alignItems: 'center',
                                                gap: '8px',
                                                padding: '6px 18px',
                                                borderRadius: '999px',
                                                background: isDark ? 'rgba(201,162,39,0.12)' : 'rgba(201,162,39,0.15)',
                                                border: `1px solid ${isDark ? 'rgba(201,162,39,0.3)' : 'rgba(201,162,39,0.4)'}`,
                                                color: isDark ? '#F5D061' : '#966E12',
                                                fontSize: '11px',
                                                fontWeight: 800,
                                                letterSpacing: '0.12em',
                                                textTransform: 'uppercase',
                                                marginBottom: '14px',
                                            }}>
                                                <span>✦</span>
                                                <span>Direct Inquiries & Collaboration</span>
                                                <span>✦</span>
                                            </div>

                                            <h2 className="font-display font-serif" style={{
                                                fontSize: 'clamp(1.75rem, 4vw, 2.5rem)',
                                                fontWeight: 800,
                                                letterSpacing: '-0.02em',
                                                margin: '0 0 12px',
                                                color: textColor,
                                            }}>
                                                Start a Conversation
                                            </h2>
                                            <p style={{
                                                fontSize: '15px',
                                                color: mutedColor,
                                                maxWidth: '560px',
                                                margin: '0 auto',
                                                lineHeight: 1.6,
                                            }}>
                                                Whether you have a signature project, design commission, partnership inquiry, or consultation request, choose your preferred channel below.
                                            </p>
                                        </div>

                                        {/* ── SECTION 1: DIRECT COMMUNICATION GRID (Action Cards) ── */}
                                        <div style={{
                                            display: 'grid',
                                            gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                                            gap: '16px',
                                            marginBottom: '36px',
                                        }}>
                                            {/* Card 1: Direct Phone Call */}
                                            {cleanPhone && (
                                                <a
                                                    href={`tel:${cleanPhone}`}
                                                    style={{
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        gap: '14px',
                                                        padding: '18px 20px',
                                                        borderRadius: '20px',
                                                        background: isDark ? 'linear-gradient(135deg, rgba(21, 21, 24, 0.90) 0%, rgba(27, 27, 31, 0.92) 100%)' : '#FFFFFF',
                                                        border: `1px solid ${isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)'}`,
                                                        textDecoration: 'none',
                                                        boxShadow: isDark ? '0 10px 25px rgba(0,0,0,0.3)' : '0 6px 20px rgba(0,0,0,0.04)',
                                                        transition: 'all 0.25s cubic-bezier(0.2, 0.8, 0.2, 1)',
                                                    }}
                                                    onMouseEnter={e => {
                                                        e.currentTarget.style.transform = 'translateY(-3px)';
                                                        e.currentTarget.style.borderColor = '#C9A227';
                                                    }}
                                                    onMouseLeave={e => {
                                                        e.currentTarget.style.transform = 'translateY(0)';
                                                        e.currentTarget.style.borderColor = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)';
                                                    }}
                                                >
                                                    <div style={{
                                                        width: '46px',
                                                        height: '46px',
                                                        borderRadius: '14px',
                                                        background: isDark ? 'rgba(201,162,39,0.14)' : '#F5EED9',
                                                        border: '1px solid rgba(201,162,39,0.3)',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        flexShrink: 0,
                                                        color: isDark ? '#F5D061' : '#966E12',
                                                    }}>
                                                        <Phone style={{ width: '20px', height: '20px' }} />
                                                    </div>
                                                    <div style={{ minWidth: 0, flex: 1 }}>
                                                        <div style={{ fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', color: isDark ? '#D4AF5A' : '#966E12' }}>Direct Call</div>
                                                        <div style={{ fontSize: '14px', fontWeight: 700, color: textColor, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                                            {actualRepresentative.phone || business?.phone || 'Call Phone'}
                                                        </div>
                                                    </div>
                                                    <ChevronRight style={{ width: '16px', height: '16px', color: mutedColor }} />
                                                </a>
                                            )}

                                            {/* Card 2: Direct SMS / Message */}
                                            {cleanPhone && (
                                                <a
                                                    href={`sms:${cleanPhone}`}
                                                    style={{
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        gap: '14px',
                                                        padding: '18px 20px',
                                                        borderRadius: '20px',
                                                        background: isDark ? 'linear-gradient(135deg, rgba(21, 21, 24, 0.90) 0%, rgba(27, 27, 31, 0.92) 100%)' : '#FFFFFF',
                                                        border: `1px solid ${isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)'}`,
                                                        textDecoration: 'none',
                                                        boxShadow: isDark ? '0 10px 25px rgba(0,0,0,0.3)' : '0 6px 20px rgba(0,0,0,0.04)',
                                                        transition: 'all 0.25s cubic-bezier(0.2, 0.8, 0.2, 1)',
                                                    }}
                                                    onMouseEnter={e => {
                                                        e.currentTarget.style.transform = 'translateY(-3px)';
                                                        e.currentTarget.style.borderColor = '#C9A227';
                                                    }}
                                                    onMouseLeave={e => {
                                                        e.currentTarget.style.transform = 'translateY(0)';
                                                        e.currentTarget.style.borderColor = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)';
                                                    }}
                                                >
                                                    <div style={{
                                                        width: '46px',
                                                        height: '46px',
                                                        borderRadius: '14px',
                                                        background: isDark ? 'rgba(201,162,39,0.14)' : '#F5EED9',
                                                        border: '1px solid rgba(201,162,39,0.3)',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        flexShrink: 0,
                                                        color: isDark ? '#F5D061' : '#966E12',
                                                    }}>
                                                        <MessageCircle style={{ width: '20px', height: '20px' }} />
                                                    </div>
                                                    <div style={{ minWidth: 0, flex: 1 }}>
                                                        <div style={{ fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', color: isDark ? '#D4AF5A' : '#966E12' }}>Direct Message</div>
                                                        <div style={{ fontSize: '14px', fontWeight: 700, color: textColor }}>Send SMS Text</div>
                                                    </div>
                                                    <ChevronRight style={{ width: '16px', height: '16px', color: mutedColor }} />
                                                </a>
                                            )}

                                            {/* Card 3: Email Consultation */}
                                            {contactEmail && (
                                                <a
                                                    href={`mailto:${contactEmail}`}
                                                    style={{
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        gap: '14px',
                                                        padding: '18px 20px',
                                                        borderRadius: '20px',
                                                        background: isDark ? 'linear-gradient(135deg, rgba(21, 21, 24, 0.90) 0%, rgba(27, 27, 31, 0.92) 100%)' : '#FFFFFF',
                                                        border: `1px solid ${isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)'}`,
                                                        textDecoration: 'none',
                                                        boxShadow: isDark ? '0 10px 25px rgba(0,0,0,0.3)' : '0 6px 20px rgba(0,0,0,0.04)',
                                                        transition: 'all 0.25s cubic-bezier(0.2, 0.8, 0.2, 1)',
                                                    }}
                                                    onMouseEnter={e => {
                                                        e.currentTarget.style.transform = 'translateY(-3px)';
                                                        e.currentTarget.style.borderColor = '#C9A227';
                                                    }}
                                                    onMouseLeave={e => {
                                                        e.currentTarget.style.transform = 'translateY(0)';
                                                        e.currentTarget.style.borderColor = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)';
                                                    }}
                                                >
                                                    <div style={{
                                                        width: '46px',
                                                        height: '46px',
                                                        borderRadius: '14px',
                                                        background: isDark ? 'rgba(201,162,39,0.14)' : '#F5EED9',
                                                        border: '1px solid rgba(201,162,39,0.3)',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        flexShrink: 0,
                                                        color: isDark ? '#F5D061' : '#966E12',
                                                    }}>
                                                        <Mail style={{ width: '20px', height: '20px' }} />
                                                    </div>
                                                    <div style={{ minWidth: 0, flex: 1 }}>
                                                        <div style={{ fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', color: isDark ? '#D4AF5A' : '#966E12' }}>Official Email</div>
                                                        <div style={{ fontSize: '14px', fontWeight: 700, color: textColor, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                                            {contactEmail}
                                                        </div>
                                                    </div>
                                                    <ChevronRight style={{ width: '16px', height: '16px', color: mutedColor }} />
                                                </a>
                                            )}

                                            {/* Card 4: Schedule Meeting (if configured) */}
                                            {calendlyUrl && (
                                                <a
                                                    href={calendlyUrl}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    style={{
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        gap: '14px',
                                                        padding: '18px 20px',
                                                        borderRadius: '20px',
                                                        background: isDark ? 'linear-gradient(135deg, rgba(21, 21, 24, 0.90) 0%, rgba(27, 27, 31, 0.92) 100%)' : '#FFFFFF',
                                                        border: `1px solid ${isDark ? 'rgba(201,162,39,0.35)' : 'rgba(201,162,39,0.4)'}`,
                                                        textDecoration: 'none',
                                                        boxShadow: isDark ? '0 10px 25px rgba(201,162,39,0.15)' : '0 6px 20px rgba(201,162,39,0.1)',
                                                        transition: 'all 0.25s cubic-bezier(0.2, 0.8, 0.2, 1)',
                                                    }}
                                                    onMouseEnter={e => {
                                                        e.currentTarget.style.transform = 'translateY(-3px)';
                                                        e.currentTarget.style.borderColor = '#DFB738';
                                                    }}
                                                    onMouseLeave={e => {
                                                        e.currentTarget.style.transform = 'translateY(0)';
                                                        e.currentTarget.style.borderColor = isDark ? 'rgba(201,162,39,0.35)' : 'rgba(201,162,39,0.4)';
                                                    }}
                                                >
                                                    <div style={{
                                                        width: '46px',
                                                        height: '46px',
                                                        borderRadius: '14px',
                                                        background: 'linear-gradient(135deg, #C9A227 0%, #DFB738 100%)',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        flexShrink: 0,
                                                        color: '#FFFFFF',
                                                        boxShadow: '0 4px 12px rgba(201,162,39,0.3)',
                                                    }}>
                                                        <Calendar style={{ width: '20px', height: '20px' }} />
                                                    </div>
                                                    <div style={{ minWidth: 0, flex: 1 }}>
                                                        <div style={{ fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', color: isDark ? '#F5D061' : '#966E12' }}>Book Meeting</div>
                                                        <div style={{ fontSize: '14px', fontWeight: 700, color: textColor }}>Schedule a Call</div>
                                                    </div>
                                                    <ChevronRight style={{ width: '16px', height: '16px', color: mutedColor }} />
                                                </a>
                                            )}

                                            {/* Card 5: Save Contact Card (vCard) */}
                                            {profile.username && canDownloadVCard && (
                                                <a
                                                    href={`/p/${profile.username}/vcard`}
                                                    download
                                                    style={{
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        gap: '14px',
                                                        padding: '18px 20px',
                                                        borderRadius: '20px',
                                                        background: isDark ? 'linear-gradient(135deg, rgba(21, 21, 24, 0.90) 0%, rgba(27, 27, 31, 0.92) 100%)' : '#FFFFFF',
                                                        border: `1px solid ${isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)'}`,
                                                        textDecoration: 'none',
                                                        boxShadow: isDark ? '0 10px 25px rgba(0,0,0,0.3)' : '0 6px 20px rgba(0,0,0,0.04)',
                                                        transition: 'all 0.25s cubic-bezier(0.2, 0.8, 0.2, 1)',
                                                    }}
                                                    onMouseEnter={e => {
                                                        e.currentTarget.style.transform = 'translateY(-3px)';
                                                        e.currentTarget.style.borderColor = '#C9A227';
                                                    }}
                                                    onMouseLeave={e => {
                                                        e.currentTarget.style.transform = 'translateY(0)';
                                                        e.currentTarget.style.borderColor = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)';
                                                    }}
                                                >
                                                    <div style={{
                                                        width: '46px',
                                                        height: '46px',
                                                        borderRadius: '14px',
                                                        background: isDark ? 'rgba(201,162,39,0.14)' : '#F5EED9',
                                                        border: '1px solid rgba(201,162,39,0.3)',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        flexShrink: 0,
                                                        color: isDark ? '#F5D061' : '#966E12',
                                                    }}>
                                                        <Download style={{ width: '20px', height: '20px' }} />
                                                    </div>
                                                    <div style={{ minWidth: 0, flex: 1 }}>
                                                        <div style={{ fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', color: isDark ? '#D4AF5A' : '#966E12' }}>Address Book</div>
                                                        <div style={{ fontSize: '14px', fontWeight: 700, color: textColor }}>Save Contact Card</div>
                                                    </div>
                                                    <ChevronRight style={{ width: '16px', height: '16px', color: mutedColor }} />
                                                </a>
                                            )}
                                        </div>

                                        {/* ── SECTION 2: INTERACTIVE INQUIRY & QUOTE FORM ── */}
                                        <div style={{
                                            padding: '36px 28px',
                                            borderRadius: '28px',
                                            background: isDark ? 'linear-gradient(135deg, rgba(21, 21, 24, 0.90) 0%, rgba(27, 27, 31, 0.92) 100%)' : '#FFFFFF',
                                            border: `1px solid ${isDark ? 'rgba(201,162,39,0.25)' : 'rgba(201,162,39,0.35)'}`,
                                            boxShadow: isDark ? '0 20px 50px rgba(0,0,0,0.4), 0 0 24px rgba(201,162,39,0.08)' : '0 12px 35px rgba(20,20,20,0.06)',
                                            position: 'relative',
                                            overflow: 'hidden',
                                            marginBottom: '40px',
                                        }}>
                                            <div style={{
                                                position: 'absolute',
                                                top: 0,
                                                left: '50%',
                                                transform: 'translateX(-50%)',
                                                width: '420px',
                                                height: '140px',
                                                background: 'radial-gradient(ellipse, rgba(201,162,39,0.18) 0%, transparent 70%)',
                                                pointerEvents: 'none',
                                            }} />

                                            <div style={{ position: 'relative', zIndex: 1, maxWidth: '640px', margin: '0 auto' }}>
                                                <div style={{ textAlign: 'center', marginBottom: '28px' }}>
                                                    <h3 className="font-display font-serif" style={{ fontSize: '22px', fontWeight: 800, margin: '0 0 8px', color: textColor }}>
                                                        Send a Direct Project Brief
                                                    </h3>
                                                    <p style={{ fontSize: '13px', color: mutedColor, margin: 0, lineHeight: 1.5 }}>
                                                        Leave your details and project outline. Inquiries are delivered directly to {displayName}'s dashboard.
                                                    </p>
                                                </div>

                                                {leadSuccess ? (
                                                    <div style={{
                                                        padding: '32px 24px',
                                                        borderRadius: '20px',
                                                        background: isDark ? 'rgba(16,185,129,0.12)' : '#ECFDF5',
                                                        border: '1px solid rgba(16,185,129,0.3)',
                                                        textAlign: 'center',
                                                    }}>
                                                        <div style={{
                                                            width: '48px',
                                                            height: '48px',
                                                            borderRadius: '50%',
                                                            background: 'rgba(16,185,129,0.2)',
                                                            color: '#10B981',
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            justifyContent: 'center',
                                                            margin: '0 auto 14px',
                                                        }}>
                                                            <CheckCircle2 style={{ width: '28px', height: '28px' }} />
                                                        </div>
                                                        <h4 style={{ fontSize: '18px', fontWeight: 800, color: isDark ? '#FFFFFF' : '#065F46', margin: '0 0 8px' }}>
                                                            Inquiry Sent Successfully!
                                                        </h4>
                                                        <p style={{ fontSize: '13px', color: isDark ? '#A7F3D0' : '#047857', margin: '0 0 20px', lineHeight: 1.5 }}>
                                                            Thank you for getting in touch. {displayName} has received your contact brief and will follow up shortly.
                                                        </p>
                                                        <button
                                                            type="button"
                                                            onClick={() => setLeadSuccess(false)}
                                                            style={{
                                                                background: isDark ? 'rgba(255,255,255,0.1)' : '#FFFFFF',
                                                                color: textColor,
                                                                border: `1px solid ${isDark ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.15)'}`,
                                                                padding: '9px 22px',
                                                                borderRadius: '99px',
                                                                fontSize: '12px',
                                                                fontWeight: 700,
                                                                cursor: 'pointer',
                                                            }}
                                                        >
                                                            Send Another Message
                                                        </button>
                                                    </div>
                                                ) : (
                                                    <form onSubmit={handleLeadSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                                        {leadError && (
                                                            <div style={{
                                                                padding: '12px 16px',
                                                                borderRadius: '14px',
                                                                background: 'rgba(239,68,68,0.12)',
                                                                border: '1px solid rgba(239,68,68,0.3)',
                                                                color: '#EF4444',
                                                                fontSize: '13px',
                                                                fontWeight: 600,
                                                                display: 'flex',
                                                                alignItems: 'center',
                                                                gap: '8px',
                                                            }}>
                                                                <AlertCircle style={{ width: '16px', height: '16px', flexShrink: 0 }} />
                                                                <span>{leadError}</span>
                                                            </div>
                                                        )}

                                                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '14px' }}>
                                                            <div>
                                                                <label style={{ display: 'block', fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', color: isDark ? '#B5B1A8' : '#5F5D57', marginBottom: '6px' }}>
                                                                    Your Name <span style={{ color: '#D4AF5A' }}>*</span>
                                                                </label>
                                                                <input
                                                                    type="text"
                                                                    required
                                                                    value={leadForm.lead_name}
                                                                    onChange={e => setLeadForm({ ...leadForm, lead_name: e.target.value })}
                                                                    placeholder="e.g. Maria Santos"
                                                                    style={{
                                                                        width: '100%',
                                                                        padding: '12px 16px',
                                                                        borderRadius: '14px',
                                                                        background: isDark ? '#151518' : '#F9F8F5',
                                                                        border: `1px solid ${isDark ? '#2A2A2F' : '#E5E1D8'}`,
                                                                        color: textColor,
                                                                        fontSize: '13px',
                                                                        outline: 'none',
                                                                        boxSizing: 'border-box',
                                                                        transition: 'border 0.2s',
                                                                    }}
                                                                    onFocus={e => e.currentTarget.style.borderColor = '#C9A227'}
                                                                    onBlur={e => e.currentTarget.style.borderColor = isDark ? '#2A2A2F' : '#E5E1D8'}
                                                                />
                                                            </div>

                                                            <div>
                                                                <label style={{ display: 'block', fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', color: isDark ? '#B5B1A8' : '#5F5D57', marginBottom: '6px' }}>
                                                                    Your Email <span style={{ color: '#D4AF5A' }}>*</span>
                                                                </label>
                                                                <input
                                                                    type="email"
                                                                    required
                                                                    value={leadForm.lead_email}
                                                                    onChange={e => setLeadForm({ ...leadForm, lead_email: e.target.value })}
                                                                    placeholder="e.g. maria@example.com"
                                                                    style={{
                                                                        width: '100%',
                                                                        padding: '12px 16px',
                                                                        borderRadius: '14px',
                                                                        background: isDark ? '#151518' : '#F9F8F5',
                                                                        border: `1px solid ${isDark ? '#2A2A2F' : '#E5E1D8'}`,
                                                                        color: textColor,
                                                                        fontSize: '13px',
                                                                        outline: 'none',
                                                                        boxSizing: 'border-box',
                                                                        transition: 'border 0.2s',
                                                                    }}
                                                                    onFocus={e => e.currentTarget.style.borderColor = '#C9A227'}
                                                                    onBlur={e => e.currentTarget.style.borderColor = isDark ? '#2A2A2F' : '#E5E1D8'}
                                                                />
                                                            </div>
                                                        </div>

                                                        <div>
                                                            <label style={{ display: 'block', fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', color: isDark ? '#B5B1A8' : '#5F5D57', marginBottom: '6px' }}>
                                                                Phone Number (Optional)
                                                            </label>
                                                            <input
                                                                type="tel"
                                                                value={leadForm.lead_phone}
                                                                onChange={e => setLeadForm({ ...leadForm, lead_phone: e.target.value })}
                                                                placeholder="e.g. +63 917 123 4567"
                                                                style={{
                                                                    width: '100%',
                                                                    padding: '12px 16px',
                                                                    borderRadius: '14px',
                                                                    background: isDark ? '#151518' : '#F9F8F5',
                                                                    border: `1px solid ${isDark ? '#2A2A2F' : '#E5E1D8'}`,
                                                                    color: textColor,
                                                                    fontSize: '13px',
                                                                    outline: 'none',
                                                                    boxSizing: 'border-box',
                                                                    transition: 'border 0.2s',
                                                                }}
                                                                onFocus={e => e.currentTarget.style.borderColor = '#C9A227'}
                                                                onBlur={e => e.currentTarget.style.borderColor = isDark ? '#2A2A2F' : '#E5E1D8'}
                                                            />
                                                        </div>

                                                        <div>
                                                            <label style={{ display: 'block', fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', color: isDark ? '#B5B1A8' : '#5F5D57', marginBottom: '6px' }}>
                                                                Project Brief or Message <span style={{ color: '#D4AF5A' }}>*</span>
                                                            </label>
                                                            <textarea
                                                                required
                                                                rows={4}
                                                                value={leadForm.message}
                                                                onChange={e => setLeadForm({ ...leadForm, message: e.target.value })}
                                                                placeholder="Tell us about your project timeline, requirements, or inquiry..."
                                                                style={{
                                                                    width: '100%',
                                                                    padding: '12px 16px',
                                                                    borderRadius: '14px',
                                                                    background: isDark ? '#151518' : '#F9F8F5',
                                                                    border: `1px solid ${isDark ? '#2A2A2F' : '#E5E1D8'}`,
                                                                    color: textColor,
                                                                    fontSize: '13px',
                                                                    outline: 'none',
                                                                    boxSizing: 'border-box',
                                                                    fontFamily: 'inherit',
                                                                    lineHeight: 1.5,
                                                                    resize: 'vertical',
                                                                    transition: 'border 0.2s',
                                                                }}
                                                                onFocus={e => e.currentTarget.style.borderColor = '#C9A227'}
                                                                onBlur={e => e.currentTarget.style.borderColor = isDark ? '#2A2A2F' : '#E5E1D8'}
                                                            />
                                                        </div>

                                                        <button
                                                            type="submit"
                                                            disabled={leadLoading}
                                                            style={{
                                                                background: 'linear-gradient(135deg, #C9A227 0%, #DFB738 50%, #A98225 100%)',
                                                                color: '#FFFFFF',
                                                                border: 'none',
                                                                padding: '15px 32px',
                                                                borderRadius: '16px',
                                                                fontSize: '14px',
                                                                fontWeight: 800,
                                                                letterSpacing: '0.04em',
                                                                cursor: leadLoading ? 'wait' : 'pointer',
                                                                boxShadow: '0 10px 24px -4px rgba(201, 162, 39, 0.4)',
                                                                display: 'flex',
                                                                alignItems: 'center',
                                                                justifyContent: 'center',
                                                                gap: '8px',
                                                                transition: 'transform 0.2s',
                                                                marginTop: '6px',
                                                                opacity: leadLoading ? 0.7 : 1,
                                                            }}
                                                            onMouseEnter={e => { if (!leadLoading) e.currentTarget.style.transform = 'translateY(-2px)'; }}
                                                            onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; }}
                                                        >
                                                            {leadLoading ? (
                                                                <>
                                                                    <span style={{ display: 'inline-block', width: '16px', height: '16px', border: '2px solid #FFFFFF', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
                                                                    <span>Sending Inquiry...</span>
                                                                </>
                                                            ) : (
                                                                <>
                                                                    <span>Send Inquiry Brief</span>
                                                                    <Send style={{ width: '15px', height: '15px' }} />
                                                                </>
                                                            )}
                                                        </button>
                                                    </form>
                                                )}
                                            </div>
                                        </div>

                                        {/* ── SECTION 3: LOCATION & OPERATING HOURS (if available) ── */}
                                        {(officeAddress || operatingHours) && (
                                            <div style={{
                                                padding: '24px',
                                                borderRadius: '24px',
                                                background: isDark ? 'linear-gradient(135deg, rgba(21, 21, 24, 0.90) 0%, rgba(27, 27, 31, 0.92) 100%)' : '#FFFFFF',
                                                border: `1px solid ${isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)'}`,
                                                boxShadow: isDark ? '0 10px 25px rgba(0,0,0,0.3)' : '0 6px 20px rgba(0,0,0,0.04)',
                                                display: 'grid',
                                                gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
                                                gap: '20px',
                                                marginBottom: '40px',
                                            }}>
                                                {officeAddress && (
                                                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px' }}>
                                                        <div style={{ width: '42px', height: '42px', borderRadius: '12px', background: isDark ? 'rgba(201,162,39,0.12)' : '#F5EED9', border: '1px solid rgba(201,162,39,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: isDark ? '#F5D061' : '#966E12' }}>
                                                            <MapPin style={{ width: '18px', height: '18px' }} />
                                                        </div>
                                                        <div>
                                                            <div style={{ fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', color: isDark ? '#D4AF5A' : '#966E12', marginBottom: '4px' }}>Studio Location</div>
                                                            <div style={{ fontSize: '14px', fontWeight: 600, color: textColor, lineHeight: 1.5 }}>{officeAddress}</div>
                                                        </div>
                                                    </div>
                                                )}
                                                {operatingHours && (
                                                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px' }}>
                                                        <div style={{ width: '42px', height: '42px', borderRadius: '12px', background: isDark ? 'rgba(201,162,39,0.12)' : '#F5EED9', border: '1px solid rgba(201,162,39,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: isDark ? '#F5D061' : '#966E12' }}>
                                                            <Clock style={{ width: '18px', height: '18px' }} />
                                                        </div>
                                                        <div>
                                                            <div style={{ fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', color: isDark ? '#D4AF5A' : '#966E12', marginBottom: '4px' }}>Consultation Hours</div>
                                                            <div style={{ fontSize: '14px', fontWeight: 600, color: textColor, lineHeight: 1.5 }}>{operatingHours}</div>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        )}

                                        {/* ── SECTION 4: SMART CARD BRAND BANNER ── */}
                                        <div style={{ textAlign: 'center', margin: '40px 0 60px', padding: '40px 24px', background: isDark ? 'linear-gradient(180deg, rgba(20,23,33,0.7) 0%, rgba(12,14,21,0.95) 100%)' : '#FFFFFF', borderRadius: '28px', border: `1px solid ${isDark ? 'rgba(201,162,39,0.22)' : 'rgba(0,0,0,0.08)'}`, position: 'relative', overflow: 'hidden', boxShadow: isDark ? '0 20px 50px rgba(0,0,0,0.5), 0 0 30px rgba(201,162,39,0.1)' : '0 10px 30px rgba(0,0,0,0.04)' }}>
                                            <div style={{ position: 'absolute', top: 0, left: '50%', transform: 'translateX(-50%)', width: '380px', height: '110px', background: 'radial-gradient(ellipse, rgba(201,162,39,0.25) 0%, transparent 70%)', pointerEvents: 'none' }} />
                                            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '6px 18px', borderRadius: '99px', background: 'rgba(201,162,39,0.12)', border: '1px solid rgba(201,162,39,0.3)', color: isDark ? '#F5D061' : '#B88E18', fontSize: '12px', fontWeight: 800, marginBottom: '16px', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                                                <Sparkles style={{ width: '14px', height: '14px' }} />
                                                <span>Powered by ArhiLikha NFC</span>
                                            </div>
                                            <h3 className="font-display font-serif" style={{ fontSize: 'clamp(1.3rem, 3vw, 1.7rem)', fontWeight: 800, margin: '0 0 10px', color: textColor, letterSpacing: '-0.02em' }}>
                                                Showcase your projects & services in one smart tap.
                                            </h3>
                                            <p style={{ fontSize: '14px', color: mutedColor, maxWidth: '520px', margin: '0 auto 24px', lineHeight: 1.6 }}>
                                                Get your own bespoke smart card with a full digital portfolio, bank QR vault, and storefront—zero apps required for anyone.
                                            </p>
                                            <button
                                                onClick={() => setPromoOpen(true)}
                                                style={{
                                                    background: isDark ? 'linear-gradient(135deg, #D4AF37 0%, #C9A227 50%, #9B6E16 100%)' : 'linear-gradient(135deg, #C9A227 0%, #B88E18 100%)',
                                                    color: '#FFFFFF',
                                                    border: 'none',
                                                    padding: '14px 34px',
                                                    borderRadius: '99px',
                                                    fontSize: '13px',
                                                    fontWeight: 800,
                                                    cursor: 'pointer',
                                                    boxShadow: isDark ? '0 10px 30px rgba(201,162,39,0.35)' : '0 8px 20px rgba(184,142,24,0.25)',
                                                    transition: 'transform 0.2s',
                                                    display: 'inline-flex',
                                                    alignItems: 'center',
                                                    gap: '8px'
                                                }}
                                                onMouseOver={e => e.currentTarget.style.transform = 'translateY(-2px)'}
                                                onMouseOut={e => e.currentTarget.style.transform = 'translateY(0)'}
                                            >
                                                <Sparkles style={{ width: '16px', height: '16px' }} />
                                                <span>Explore ArhiLikha Smart Cards</span>
                                            </button>
                                        </div>
                                    </div>
                                )}

                                {/* Bottom Return to Overview Button */}
                                <div style={{ textAlign: 'center', margin: '40px 0 60px' }}>
                                    <button
                                        type="button"
                                        onClick={() => navigateToSubpage('hub')}
                                        style={{
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            gap: '8px',
                                            padding: '12px 28px',
                                            borderRadius: '999px',
                                            fontSize: '13px',
                                            fontWeight: 800,
                                            cursor: 'pointer',
                                            border: `1px solid ${isDark ? 'rgba(201,162,39,0.35)' : 'rgba(184,142,24,0.3)'}`,
                                            background: isDark ? 'rgba(20,23,33,0.85)' : '#FFFFFF',
                                            color: isDark ? '#F5D061' : '#946F10',
                                            boxShadow: isDark ? '0 8px 24px rgba(0,0,0,0.35)' : '0 4px 16px rgba(184,142,24,0.08)',
                                            transition: 'all 0.2s',
                                        }}
                                        onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-2px)'}
                                        onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
                                    >
                                        <ArrowLeft className="w-4 h-4" />
                                        <span>Back to Overview</span>
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* ── PROJECT CASE STUDY MODAL (Magazine-Grade Experience) ─────────── */}
            <AnimatePresence>
                {selectedProject && (
                    <motion.div 
                        initial={{ opacity: 0 }} 
                        animate={{ opacity: 1 }} 
                        exit={{ opacity: 0 }} 
                        style={{ position: 'fixed', inset: 0, zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                    >
                        <motion.div
                            style={{ position: 'absolute', inset: 0, background: isDark ? 'rgba(0,0,0,0.95)' : 'rgba(15,23,42,0.85)', backdropFilter: 'blur(28px)' }}
                            onClick={() => setSelectedProject(null)}
                        />
                        <motion.div
                            layoutId={`project-container-${selectedProject.id}`}
                            style={{ 
                                background: isDark ? '#080d18' : '#fff',
                                color: isDark ? 'white' : '#111', 
                                width: '100%',
                                height: '100%',
                                overflowY: 'auto',
                                position: 'relative',
                                zIndex: 10000,
                                scrollBehavior: 'smooth',
                            }}
                        >
                            {/* Floating Close Button */}
                            <button
                                onClick={() => setSelectedProject(null)}
                                style={{
                                    position: 'fixed',
                                    top: '24px',
                                    right: '24px',
                                    background: 'rgba(0,0,0,0.7)',
                                    backdropFilter: 'blur(16px)',
                                    WebkitBackdropFilter: 'blur(16px)',
                                    color: 'white',
                                    border: '1px solid rgba(255,255,255,0.2)',
                                    width: '48px',
                                    height: '48px',
                                    borderRadius: '50%',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    cursor: 'pointer',
                                    zIndex: 10001,
                                    fontSize: '20px',
                                    boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
                                    transition: 'transform 0.2s, background 0.2s',
                                }}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.transform = 'scale(1.08)';
                                    e.currentTarget.style.background = 'rgba(0,0,0,0.9)';
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.transform = 'scale(1)';
                                    e.currentTarget.style.background = 'rgba(0,0,0,0.7)';
                                }}
                                title="Close Case Study"
                            >
                                ✕
                            </button>

                            {/* Hero Cover Banner */}
                            <div style={{ position: 'relative', minHeight: 'clamp(360px, 60vh, 640px)', width: '100%', background: isDark ? '#0D0D0F' : '#f3f4f6', display: 'flex', alignItems: 'flex-end', overflow: 'hidden' }}>
                                {selectedProject.image ? (
                                    <motion.img
                                        layoutId={`project-image-${selectedProject.id}`}
                                        src={selectedProject.image}
                                        alt={selectedProject.title}
                                        style={{ width: '100%', height: '100%', objectFit: 'cover', position: 'absolute', inset: 0 }}
                                    />
                                ) : (
                                    <motion.div layoutId={`project-image-${selectedProject.id}`} style={{ width: '100%', height: '100%', background: `radial-gradient(ellipse at 50% 30%, ${accentColor}44 0%, #0D0D0F 70%)`, position: 'absolute', inset: 0 }} />
                                )}

                                {/* Cinematic Vignette Overlay */}
                                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(8,13,24,1) 0%, rgba(8,13,24,0.6) 45%, rgba(8,13,24,0.2) 100%)', pointerEvents: 'none' }} />

                                {/* Hero Content Box */}
                                <motion.div
                                    layoutId={`project-content-${selectedProject.id}`}
                                    style={{
                                        position: 'relative',
                                        zIndex: 10,
                                        width: '100%',
                                        maxWidth: '1000px',
                                        margin: '0 auto',
                                        padding: 'clamp(28px, 5vw, 64px) 24px',
                                    }}
                                >
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '14px' }}>
                                        {selectedProject.client_name && (
                                            <div style={{ color: '#34d399', fontSize: '13px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em', display: 'inline-flex', alignItems: 'center', gap: '6px', background: 'rgba(16,185,129,0.15)', padding: '4px 14px', borderRadius: '99px', border: '1px solid rgba(16,185,129,0.3)', backdropFilter: 'blur(8px)' }}>
                                                <Handshake className="inline-block w-3.5 h-3.5" /> Client: {selectedProject.client_name}
                                            </div>
                                        )}
                                        {selectedProject.year && (
                                            <div style={{ color: 'rgba(255,255,255,0.9)', fontSize: '13px', fontWeight: 700, background: 'rgba(255,255,255,0.15)', padding: '4px 14px', borderRadius: '99px', backdropFilter: 'blur(8px)', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                                                <Calendar style={{ width: '12px', height: '12px' }} /> {selectedProject.year}
                                            </div>
                                        )}
                                        {selectedProject.metric && (
                                            <div style={{ color: '#6ee7b7', fontSize: '13px', fontWeight: 800, background: 'rgba(16,185,129,0.25)', border: '1px solid rgba(16,185,129,0.45)', padding: '4px 14px', borderRadius: '99px', backdropFilter: 'blur(8px)', display: 'inline-flex', alignItems: 'center', gap: '6px', boxShadow: '0 4px 16px rgba(16,185,129,0.25)' }}>
                                                <TrendingUp style={{ width: '13px', height: '13px' }} /> {selectedProject.metric}
                                            </div>
                                        )}
                                    </div>

                                    {selectedProject.subtitle && (
                                        <div style={{ color: accentColor, fontSize: '13px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.16em', marginBottom: '10px' }}>
                                            ✦ {selectedProject.subtitle}
                                        </div>
                                    )}

                                    <h1 className="font-display" style={{ fontSize: 'clamp(2.4rem, 5.5vw, 4.2rem)', fontWeight: 800, color: 'white', margin: '0 0 20px', lineHeight: 1.1, letterSpacing: '-0.02em' }}>
                                        {selectedProject.title}
                                    </h1>

                                    {selectedProject.tags && selectedProject.tags.length > 0 && (
                                        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                                            {selectedProject.tags.map((tag: string) => (
                                                <span key={tag} style={{ background: 'rgba(255,255,255,0.12)', color: 'white', fontSize: '12px', fontWeight: 700, padding: '5px 16px', borderRadius: '99px', backdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,0.2)' }}>
                                                    {tag}
                                                </span>
                                            ))}
                                        </div>
                                    )}
                                </motion.div>
                            </div>

                            {/* Case Study Body Container */}
                            <div style={{ maxWidth: '960px', margin: '0 auto', padding: 'clamp(32px, 5vw, 64px) 24px 120px' }}>
                                
                                {/* ── Narrative Trilogy ── */}
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '44px' }}>
                                    
                                    {/* 01 / The Challenge */}
                                    {selectedProject.challenge && (
                                        <div style={{
                                            padding: '36px clamp(22px, 4vw, 40px)',
                                            background: isDark ? 'linear-gradient(180deg, rgba(20, 23, 33, 0.85) 0%, rgba(13, 16, 23, 0.9) 100%)' : '#f8fafc',
                                            borderRadius: '26px',
                                            border: `1px solid ${isDark ? 'rgba(201, 162, 39, 0.16)' : 'rgba(0,0,0,0.06)'}`,
                                            boxShadow: isDark ? '0 12px 36px rgba(0,0,0,0.4)' : 'none',
                                        }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '18px' }}>
                                                <span className="font-display" style={{ fontSize: '15px', fontWeight: 800, fontStyle: 'italic', color: accentColor, background: `${accentColor}18`, padding: '4px 12px', borderRadius: '8px', border: `1px solid ${accentColor}33` }}>
                                                    01
                                                </span>
                                                <h3 style={{ fontSize: '15px', fontWeight: 900, textTransform: 'uppercase', color: textColor, margin: 0, letterSpacing: '0.1em' }}>
                                                    The Challenge & Objectives
                                                </h3>
                                            </div>
                                            <div style={{ fontSize: '16px', lineHeight: 1.8, color: isDark ? 'rgba(255,255,255,0.88)' : '#374151', whiteSpace: 'pre-wrap', fontWeight: 400 }}>
                                                {selectedProject.challenge}
                                            </div>
                                        </div>
                                    )}

                                    {/* 02 / The Strategic Process */}
                                    {selectedProject.process && (
                                        <div style={{
                                            padding: '36px clamp(22px, 4vw, 40px)',
                                            background: isDark ? 'linear-gradient(180deg, rgba(20, 23, 33, 0.85) 0%, rgba(13, 16, 23, 0.9) 100%)' : '#f8fafc',
                                            borderRadius: '26px',
                                            border: `1px solid ${isDark ? 'rgba(201, 162, 39, 0.16)' : 'rgba(0,0,0,0.06)'}`,
                                            boxShadow: isDark ? '0 12px 36px rgba(0,0,0,0.4)' : 'none',
                                        }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '18px' }}>
                                                <span className="font-display" style={{ fontSize: '15px', fontWeight: 800, fontStyle: 'italic', color: accentColor, background: `${accentColor}18`, padding: '4px 12px', borderRadius: '8px', border: `1px solid ${accentColor}33` }}>
                                                    02
                                                </span>
                                                <h3 style={{ fontSize: '15px', fontWeight: 900, textTransform: 'uppercase', color: textColor, margin: 0, letterSpacing: '0.1em' }}>
                                                    Strategy & Execution Process
                                                </h3>
                                            </div>
                                            <div style={{ fontSize: '16px', lineHeight: 1.8, color: isDark ? 'rgba(255,255,255,0.88)' : '#374151', whiteSpace: 'pre-wrap', fontWeight: 400 }}>
                                                {selectedProject.process}
                                            </div>
                                        </div>
                                    )}

                                    {/* 03 / Measurable Outcome & Result (Glowing Emerald Callout) */}
                                    {selectedProject.result && (
                                        <div style={{
                                            padding: '38px clamp(24px, 4vw, 44px)',
                                            background: isDark ? 'radial-gradient(ellipse at 0% 0%, rgba(16,185,129,0.18) 0%, rgba(10,20,16,0.92) 100%)' : '#ecfdf5',
                                            borderRadius: '26px',
                                            border: `1px solid ${isDark ? 'rgba(16,185,129,0.35)' : '#d1fae5'}`,
                                            boxShadow: isDark ? '0 16px 45px rgba(16,185,129,0.12)' : 'none',
                                        }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '18px' }}>
                                                <span className="font-display" style={{ fontSize: '15px', fontWeight: 800, fontStyle: 'italic', color: '#10b981', background: 'rgba(16,185,129,0.2)', padding: '4px 12px', borderRadius: '8px', border: '1px solid rgba(16,185,129,0.35)' }}>
                                                    03
                                                </span>
                                                <h3 style={{ fontSize: '15px', fontWeight: 900, textTransform: 'uppercase', color: isDark ? '#34d399' : '#065f46', margin: 0, letterSpacing: '0.1em' }}>
                                                    The Measurable Result & Impact
                                                </h3>
                                            </div>
                                            <div style={{ fontSize: '18px', fontWeight: 600, lineHeight: 1.7, color: isDark ? '#a7f3d0' : '#047857', whiteSpace: 'pre-wrap' }}>
                                                {selectedProject.result}
                                            </div>
                                        </div>
                                    )}

                                    {/* Generic Description fallback if trilogy fields not set */}
                                    {!selectedProject.challenge && !selectedProject.process && !selectedProject.result && selectedProject.description && (
                                        <div style={{ fontSize: '17px', lineHeight: 1.8, color: isDark ? 'rgba(255,255,255,0.85)' : '#374151', whiteSpace: 'pre-wrap' }}>
                                            {selectedProject.description}
                                        </div>
                                    )}
                                </div>

                                {/* Client Testimonial / Endorsement */}
                                {selectedProject.testimonial_quote && (
                                    <div style={{
                                        margin: '56px 0',
                                        padding: 'clamp(32px, 4.5vw, 44px)',
                                        background: isDark ? 'linear-gradient(135deg, rgba(201,162,39,0.08) 0%, rgba(15,18,26,0.9) 100%)' : '#f8fafc',
                                        borderRadius: '28px',
                                        border: `1px solid ${isDark ? 'rgba(201,162,39,0.28)' : '#e2e8f0'}`,
                                        position: 'relative',
                                        boxShadow: isDark ? '0 20px 50px rgba(0,0,0,0.45)' : '0 6px 24px rgba(0,0,0,0.04)'
                                    }}>
                                        <div style={{ display: 'flex', gap: '22px' }}>
                                            <Quote style={{ width: '44px', height: '44px', color: accentColor, flexShrink: 0, opacity: 0.9 }} />
                                            <div>
                                                <blockquote className="font-display" style={{ margin: 0, fontSize: 'clamp(1.15rem, 2.8vw, 1.45rem)', fontStyle: 'italic', fontWeight: 600, lineHeight: 1.6, color: isDark ? '#FFFFFF' : '#1e293b' }}>
                                                    "{selectedProject.testimonial_quote}"
                                                </blockquote>
                                                {selectedProject.testimonial_author && (
                                                    <div style={{ marginTop: '18px', fontSize: '13px', fontWeight: 800, color: accentColor, textTransform: 'uppercase', letterSpacing: '0.12em' }}>
                                                        — {selectedProject.testimonial_author}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* Interactive Project Gallery (Click to Lightbox) */}
                                {selectedProject.gallery_images && selectedProject.gallery_images.length > 0 && (
                                    <div style={{ marginTop: '56px', marginBottom: '60px' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '22px' }}>
                                            <h4 style={{ fontSize: '15px', fontWeight: 900, textTransform: 'uppercase', color: isDark ? 'rgba(255,255,255,0.7)' : '#374151', margin: 0, letterSpacing: '0.08em' }}>
                                                Project Imagery & Blueprints ({selectedProject.gallery_images.length})
                                            </h4>
                                            <span style={{ fontSize: '12px', color: mutedColor }}>
                                                Click any photo to view full size
                                            </span>
                                        </div>
                                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' }}>
                                            {selectedProject.gallery_images.map((img: string, i: number) => (
                                                <div
                                                    key={i}
                                                    onClick={() => setSelectedImage(img)}
                                                    style={{
                                                        borderRadius: '20px',
                                                        overflow: 'hidden',
                                                        border: isDark ? '1px solid rgba(201,162,39,0.2)' : '1px solid rgba(0,0,0,0.08)',
                                                        aspectRatio: '16/10',
                                                        cursor: 'zoom-in',
                                                        position: 'relative',
                                                        background: isDark ? '#0b0f1a' : '#f3f4f6',
                                                    }}
                                                >
                                                    <img
                                                        src={img}
                                                        alt={`Gallery item ${i + 1}`}
                                                        style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.4s ease' }}
                                                        onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
                                                        onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
                                                    />
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Action Buttons */}
                                <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', marginTop: '64px', alignItems: 'center' }}>
                                    {selectedProject.link && (
                                        <a
                                            href={selectedProject.link}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            style={{
                                                background: isDark ? 'linear-gradient(135deg, #D4AF37 0%, #C9A227 50%, #9B6E16 100%)' : '#111',
                                                color: 'white',
                                                textDecoration: 'none',
                                                padding: '16px 36px',
                                                borderRadius: '99px',
                                                fontWeight: 800,
                                                fontSize: '15px',
                                                display: 'inline-flex',
                                                alignItems: 'center',
                                                gap: '10px',
                                                boxShadow: `0 10px 30px ${accentColor}44`,
                                                transition: 'transform 0.2s',
                                            }}
                                            onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
                                            onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                                        >
                                            <ExternalLink style={{ width: '16px', height: '16px' }} /> Visit Live Project ↗
                                        </a>
                                    )}

                                    {/* Request Quote / Inquire for Similar Work CTA */}
                                    <a
                                        href={business?.calendly_url || `/p/${profile.username}?tab=store` || `mailto:${actualRepresentative.email || profile.email}?subject=${encodeURIComponent(`Project Inquiry: ${selectedProject.title}`)}`}
                                        style={{
                                            background: isDark ? 'rgba(255,255,255,0.06)' : '#f3f4f6',
                                            color: textColor,
                                            textDecoration: 'none',
                                            padding: '16px 34px',
                                            borderRadius: '99px',
                                            fontWeight: 800,
                                            fontSize: '15px',
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            gap: '10px',
                                            border: `1px solid ${isDark ? 'rgba(201,162,39,0.3)' : 'rgba(0,0,0,0.12)'}`,
                                            backdropFilter: 'blur(10px)',
                                            transition: 'transform 0.2s, border-color 0.2s',
                                        }}
                                        onMouseEnter={(e) => {
                                            e.currentTarget.style.transform = 'translateY(-2px)';
                                            e.currentTarget.style.borderColor = accentColor;
                                        }}
                                        onMouseLeave={(e) => {
                                            e.currentTarget.style.transform = 'translateY(0)';
                                            e.currentTarget.style.borderColor = isDark ? 'rgba(201,162,39,0.3)' : 'rgba(0,0,0,0.12)';
                                        }}
                                    >
                                        <Sparkles style={{ width: '16px', height: '16px', color: '#f59e0b' }} /> Inquire About This Work →
                                    </a>
                                </div>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* ── FULL SCREEN IMAGE LIGHTBOX ───────────────────────────────────── */}
            <AnimatePresence>
                {selectedImage && (
                    <div style={{ position: 'fixed', inset: 0, zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px' }}>
                        <motion.div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.9)', backdropFilter: 'blur(8px)' }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSelectedImage(null)} />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ duration: 0.2 }}
                            style={{ position: 'relative', zIndex: 201, maxWidth: '1200px', width: '100%', maxHeight: '90vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                            onClick={() => setSelectedImage(null)}
                        >
                            <button onClick={() => setSelectedImage(null)} style={{ position: 'absolute', top: '-40px', right: '0', background: 'transparent', color: 'white', border: 'none', fontSize: '24px', cursor: 'pointer', opacity: 0.7 }}>✕</button>
                            <img src={selectedImage} alt="Fullscreen" style={{ maxWidth: '100%', maxHeight: '90vh', objectFit: 'contain', borderRadius: '12px', boxShadow: '0 20px 60px rgba(0,0,0,0.5)' }} />
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* ── CARD PROMO MODAL ────────────────────────────────────── */}
            <PublicCardPromoModal
                isOpen={promoOpen}
                onClose={() => setPromoOpen(false)}
                cardholderName={actualRepresentative.name}
            />

            {/* ── FLOATING DOCK NAVIGATION (Smart Scroll Responsive) ─────────── */}
            <motion.div
                initial={{ y: 100, opacity: 0, x: '-50%' }}
                animate={{ y: dockVisible ? 0 : 100, opacity: dockVisible ? 1 : 0, x: '-50%' }}
                transition={{ duration: 0.28, ease: 'easeOut' }}
                className="floating-dock"
                role="navigation"
                aria-label="Portfolio Floating Dock"
            >
                <Link href={`/p/${profile.username}`} className="dock-item" aria-label={isBusinessAccount ? "Back to Corporate Profile" : "Back to Digital Profile"} title={isBusinessAccount ? "Back to Corporate Profile" : "Back to Digital Profile"}>
                    {isBusinessAccount ? <Building2 className="w-4 h-4 shrink-0" /> : <User className="w-4 h-4 shrink-0" />}
                    <span>{isBusinessAccount ? 'Corporate' : 'Profile'}</span>
                </Link>
                {(profile as any).has_store && (
                    <Link href={`/p/${profile.username}?tab=store`} className="dock-item" aria-label="Store" title="Store">
                        <ShoppingBag className="w-4 h-4 shrink-0" />
                        <span>Store</span>
                    </Link>
                )}
                <button
                    type="button"
                    onClick={() => navigateToSubpage('hub')}
                    className="dock-item active"
                    aria-current="page"
                >
                    <FolderOpen className="w-4 h-4 shrink-0 text-[#C9A227]" />
                    <span>Portfolio</span>
                    <motion.div layoutId="dock-indicator" className="dock-indicator" transition={{ type: 'spring', stiffness: 400, damping: 30 }}>
                        <span className="absolute top-1.5 right-2 w-1.5 h-1.5 rounded-full bg-[#C9A227]" />
                    </motion.div>
                </button>
            </motion.div>
        </>
    );
}
