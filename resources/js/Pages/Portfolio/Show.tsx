import { Head, Link } from '@inertiajs/react';
import { Portfolio, LayoutConfig } from '@/types';
import { motion, AnimatePresence } from 'framer-motion';
import { useState, useMemo, useRef, useEffect } from 'react';
import { Hammer, Target, Eye, Trophy, MapPin, Clock, Building, Mail, Phone, User, Handshake, FolderOpen, ShoppingBag, Sparkles, FileText, ExternalLink, Calendar, TrendingUp, Quote, LayoutGrid, Rows3, ChevronDown, Globe, Languages, Cpu } from 'lucide-react';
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
    const [portfolioTab, setPortfolioTab]       = useState<'works' | 'about' | 'experience'>('works');
    const [viewMode, setViewMode]               = useState<'signature' | 'editorial' | 'grid'>(initialViewMode);
    const dataSectionRef                        = useRef<HTMLDivElement>(null);
    const portfolioTabsContainerRef             = useRef<HTMLDivElement>(null);
    const portfolioTabRefs                      = useRef<Record<string, HTMLButtonElement | null>>({});
    const tagsContainerRef                      = useRef<HTMLDivElement>(null);
    const tagRefs                               = useRef<Record<string, HTMLButtonElement | null>>({});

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
            const tabParam = urlParams.get('tab') as 'works' | 'about' | 'experience' | null;
            const hasHash = window.location.hash;

            if (tabParam && ['works', 'about', 'experience'].includes(tabParam)) {
                setPortfolioTab(tabParam);
                if (window.innerWidth < 1024) {
                    setTimeout(() => scrollToData(true), 400);
                }
            } else if (hasHash) {
                const cleanHash = hasHash.toLowerCase().replace('#', '');
                if (['projects', 'works', 'portfolio'].includes(cleanHash)) {
                    setPortfolioTab('works');
                    if (window.innerWidth < 1024) setTimeout(() => scrollToData(true), 400);
                } else if (cleanHash === 'about') {
                    setPortfolioTab('about');
                    if (window.innerWidth < 1024) setTimeout(() => scrollToData(true), 400);
                } else if (cleanHash === 'experience') {
                    setPortfolioTab('experience');
                    if (window.innerWidth < 1024) setTimeout(() => scrollToData(true), 400);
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
        }
        : (portfolio?.custom_data || parent_portfolio?.custom_data || {});

    const aboutUs        = data.about_us || '';
    const companyMission = data.company_mission || '';
    const companyVision  = data.company_vision || '';
    const highlights     = data.highlights || [];
    const projects       = data.projects || [];
    const skills         = data.skills || [];
    const skillProficiencies: Array<{ id: string; name: string; level: number; category?: string }> = data.skill_proficiencies || [];
    const languages: Array<{ id: string; language: string; fluency: string; level: number }> = data.languages || [];
    const experiences    = [...(data.experiences || [])].sort((a: any, b: any) => {
        const getYear = (str: string) => {
            if (!str) return 0;
            if (str.toLowerCase() === 'present' || str.toLowerCase() === 'current') return 9999;
            const match = str.match(/\d{4}/);
            return match ? parseInt(match[0], 10) : 0;
        };
        const yearA = Math.max(getYear(a.end_date), getYear(a.start_date));
        const yearB = Math.max(getYear(b.end_date), getYear(b.start_date));
        return yearB - yearA;
    });
    const education      = data.education || [];
    const certs          = data.certifications || [];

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

    const isDark = lc.bg_style !== 'light';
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
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '60px' }}>
            {highlights.map((h: any, i: number) => (
                <motion.div 
                    key={i} 
                    whileHover={{ y: -4 }} 
                    style={{ padding: '28px 20px', background: isDark ? 'linear-gradient(180deg, rgba(20,23,33,0.85) 0%, rgba(12,14,21,0.92) 100%)' : '#fff', borderRadius: '24px', border: `1px solid ${isDark ? 'rgba(201,162,39,0.18)' : 'rgba(0,0,0,0.08)'}`, textAlign: 'center', boxShadow: isDark ? '0 12px 35px rgba(0,0,0,0.3)' : '0 10px 30px rgba(0,0,0,0.04)' }}
                >
                    <div className="font-display" style={{ fontSize: 'clamp(2.2rem, 4vw, 3.2rem)', fontWeight: 800, color: accentColor, lineHeight: 1, marginBottom: '8px', letterSpacing: '-0.02em' }}>{h.value}</div>
                    <div style={{ fontSize: '12px', fontWeight: 800, color: mutedColor, textTransform: 'uppercase', letterSpacing: '0.1em' }}>{h.label}</div>
                </motion.div>
            ))}
        </div>
    ) : null;

    // Company About Us, Mission & Vision Section
    const AboutUsSection = () => ((aboutUs || companyMission || companyVision) && isBusinessAccount) ? (
        <div style={{ marginBottom: '60px', padding: 'clamp(20px, 4vw, 36px)', background: isDark ? 'rgba(255,255,255,0.02)' : '#fff', border: `1px solid ${isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)'}`, borderRadius: '28px', boxShadow: isDark ? '0 10px 40px rgba(0,0,0,0.3)' : '0 10px 30px rgba(0,0,0,0.03)' }}>
            <h3 style={{ fontSize: '18px', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.15em', marginBottom: '20px', color: isDark ? 'white' : '#111', display: 'flex', alignItems: 'center', gap: '12px' }}>
                <span style={{ width: '32px', height: '2px', background: `linear-gradient(90deg, ${accentColor}, transparent)` }}></span>
                About {business ? business.name : profile.name}
            </h3>

            {aboutUs && (
                <div style={{ fontSize: '16px', lineHeight: 1.8, color: isDark ? 'rgba(255,255,255,0.8)' : '#444', whiteSpace: 'pre-wrap', wordBreak: 'break-word', fontWeight: 400, marginBottom: (companyMission || companyVision) ? '28px' : '0' }}>
                    {aboutUs}
                </div>
            )}

            {(companyMission || companyVision) && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))', gap: '20px' }}>
                    {companyMission && (
                        <div style={{ padding: 'clamp(16px, 3vw, 24px)', background: isDark ? 'rgba(124,58,237,0.08)' : '#F5F3EE', borderRadius: '20px', border: `1px solid ${isDark ? 'rgba(124,58,237,0.2)' : '#e5e7eb'}` }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', fontWeight: 800, textTransform: 'uppercase', color: accentColor, marginBottom: '8px', letterSpacing: "0.05em" }}>
                                <span><Target className="inline-block w-5 h-5 mr-1 align-text-bottom" /></span> Our Mission
                            </div>
                            <div style={{ fontSize: '14px', lineHeight: 1.6, color: isDark ? 'rgba(255,255,255,0.85)' : '#333', wordBreak: 'break-word' }}>
                                {companyMission}
                            </div>
                        </div>
                    )}
                    {companyVision && (
                        <div style={{ padding: 'clamp(16px, 3vw, 24px)', background: isDark ? 'rgba(219,39,119,0.08)' : '#F5F3EE', borderRadius: '20px', border: `1px solid ${isDark ? 'rgba(219,39,119,0.2)' : '#e5e7eb'}` }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', fontWeight: 800, textTransform: 'uppercase', color: isDark ? '#f472b6' : '#db2777', marginBottom: '8px', letterSpacing: "0.05em" }}>
                                <span><Eye className="inline-block w-5 h-5 mr-1 align-text-bottom" /></span> Our Vision
                            </div>
                            <div style={{ fontSize: '14px', lineHeight: 1.6, color: isDark ? 'rgba(255,255,255,0.85)' : '#333', wordBreak: 'break-word' }}>
                                {companyVision}
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    ) : null;

    // Common Sections
    const SkillsSection = () => (showSkills && (skills.length > 0 || skillProficiencies.length > 0 || languages.length > 0)) ? (
        <div style={{ marginBottom: '60px' }}>
            <h3 style={{ fontSize: '18px', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.15em', marginBottom: '28px', color: isDark ? 'white' : '#111', display: 'flex', alignItems: 'center', gap: '12px' }}>
                <span style={{ width: '32px', height: '2px', background: `linear-gradient(90deg, ${accentColor}, transparent)` }}></span>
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
                    <h3 style={{ fontSize: '18px', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.15em', marginBottom: '32px', color: isDark ? 'white' : '#111', display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <span style={{ width: '32px', height: '2px', background: `linear-gradient(90deg, ${accentColor}, transparent)` }}></span>
                        {isBusinessAccount ? 'Company Milestones & Growth History' : 'Experience Timeline'}
                    </h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '32px', borderLeft: `2px solid ${isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)'}`, paddingLeft: '24px', marginLeft: '16px' }}>
                        {experiences.map((exp: any, i: number) => (
                            <div key={i} style={{ position: 'relative' }}>
                                <div style={{ position: 'absolute', left: '-33px', top: '4px', width: '16px', height: '16px', borderRadius: '50%', background: isDark ? '#0D0D0F' : '#F5F3EE', border: `4px solid ${accentColor}` }}></div>
                                <div style={{ fontWeight: 800, fontSize: '18px', color: textColor, marginBottom: '6px' }}>{exp.role}</div>
                                <div style={{ fontSize: '13px', fontWeight: 700, color: accentColor, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '12px' }}>{exp.company} {exp.start_date ? <><span style={{ color: mutedColor, margin: '0 6px' }}>|</span><span style={{ color: mutedColor }}>{exp.start_date} — {exp.end_date}</span></> : ''}</div>
                                {exp.description && <div style={{ fontSize: '15px', color: isDark ? 'rgba(255,255,255,0.6)' : '#555', lineHeight: 1.6 }}>{exp.description}</div>}
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Educational Background: ONLY shown for Individual Accounts */}
            {showTimeline && !isBusinessAccount && education.length > 0 && (
                <div style={{ flex: '1 1 400px' }}>
                    <h3 style={{ fontSize: '18px', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.15em', marginBottom: '32px', color: isDark ? 'white' : '#111', display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <span style={{ width: '32px', height: '2px', background: `linear-gradient(90deg, ${accentColor}99, transparent)` }}></span>
                        Educational Background
                    </h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '32px', borderLeft: `2px solid ${isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)'}`, paddingLeft: '24px', marginLeft: '16px' }}>
                        {education.map((edu: any, i: number) => (
                            <div key={i} style={{ position: 'relative' }}>
                                <div style={{ position: 'absolute', left: '-33px', top: '4px', width: '16px', height: '16px', borderRadius: '50%', background: isDark ? '#0D0D0F' : '#F5F3EE', border: `4px solid ${accentColor}99` }}></div>
                                <div style={{ fontWeight: 800, fontSize: '18px', color: textColor, marginBottom: '6px' }}>{edu.degree}</div>
                                <div style={{ fontSize: '13px', fontWeight: 700, color: `${accentColor}cc`, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '12px' }}>{edu.institution} <span style={{ color: mutedColor, margin: '0 6px' }}>|</span> <span style={{ color: mutedColor }}>{edu.start_date} — {edu.end_date}</span></div>
                                {edu.description && <div style={{ fontSize: '15px', color: isDark ? 'rgba(255,255,255,0.6)' : '#555', lineHeight: 1.6 }}>{edu.description}</div>}
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {showCerts && certs.length > 0 && (
                <div style={{ flex: '1 1 300px' }}>
                    <h3 style={{ fontSize: '18px', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.15em', marginBottom: '32px', color: isDark ? 'white' : '#111', display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <span style={{ width: '32px', height: '2px', background: `linear-gradient(90deg, ${accentColor}77, transparent)` }}></span>
                        {isBusinessAccount ? 'Accreditations, Licenses & Awards' : 'Certifications & Awards'}
                    </h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                        {certs.map((cert: any, i: number) => (
                            <motion.div 
                                key={i} 
                                whileHover={{ x: 8 }} 
                                onClick={() => cert.image ? setSelectedImage(cert.image) : null}
                                style={{ display: 'flex', gap: '20px', alignItems: 'center', background: isDark ? 'rgba(255,255,255,0.03)' : '#fff', padding: '16px', borderRadius: '16px', border: `1px solid ${isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.05)'}`, boxShadow: isDark ? 'none' : '0 10px 30px rgba(0,0,0,0.03)', cursor: cert.image ? 'pointer' : 'default' }}
                            >
                                <div style={{ width: '64px', height: '64px', background: isDark ? 'rgba(0,0,0,0.3)' : '#f3f4f6', borderRadius: '12px', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px', flexShrink: 0 }}>
                                    {cert.image ? <img src={cert.image} style={{ width: '100%', height: '100%', objectFit: "cover" }} /> : <Trophy className="inline-block w-5 h-5 mr-1 align-text-bottom" />}
                                </div>
                                <div>
                                    <div style={{ fontWeight: 800, fontSize: '16px', color: textColor, marginBottom: '4px' }}>{cert.name}</div>
                                    <div style={{ fontSize: '13px', fontWeight: 600, color: mutedColor }}>{cert.issuer} • {cert.date}</div>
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
                    padding: 'clamp(32px, 5vw, 52px) clamp(24px, 4vw, 44px)',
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
                    <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '22px', position: 'relative' }}>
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
                                    width: '120px',
                                    height: '120px',
                                    borderRadius: '28px',
                                    overflow: 'hidden',
                                    border: `2px solid ${isDark ? 'rgba(201, 162, 39, 0.45)' : 'rgba(184, 142, 24, 0.35)'}`,
                                    background: `linear-gradient(135deg, ${accentColor}, #8A6814)`,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontSize: '40px',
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

                    {actualRepresentative.job_title && (
                        <div style={{ fontSize: '15px', fontWeight: 800, color: accentColor, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '14px' }}>
                            {actualRepresentative.job_title} {actualRepresentative.department ? `• ${actualRepresentative.department}` : ''}
                        </div>
                    )}

                    {/* Tagline */}
                    {actualRepresentative.tagline && (
                        <p style={{ color: mutedColor, fontSize: '15px', maxWidth: '640px', margin: '0 auto 26px', lineHeight: 1.65, fontWeight: 400 }}>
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
                            margin: '0 auto 30px',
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
                                        ? 'linear-gradient(135deg, #C9A227 0%, #A98225 100%)'
                                        : 'linear-gradient(135deg, #B88E18 0%, #916B15 100%)',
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
                                    background: isDark ? '#18181C' : '#FFFFFF',
                                    color: textColor,
                                    padding: '11px 20px',
                                    borderRadius: '14px',
                                    textDecoration: 'none',
                                    fontSize: '13px',
                                    fontWeight: 700,
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '7px',
                                    border: `1px solid ${isDark ? 'rgba(255,255,255,0.09)' : 'rgba(0,0,0,0.09)'}`,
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
                            style={{
                                background: isDark ? '#18181C' : '#FFFFFF',
                                color: textColor,
                                padding: '11px 20px',
                                borderRadius: '14px',
                                textDecoration: 'none',
                                fontSize: '13px',
                                fontWeight: 700,
                                display: 'inline-flex',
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

                    {/* Direct Auto-Scroll Trigger to Portfolio Data (Specifically helpful on mobile screens) */}
                    <div style={{ marginTop: '24px' }}>
                        <button
                            type="button"
                            onClick={() => scrollToData(true)}
                            style={{
                                background: isDark ? 'rgba(255,255,255,0.04)' : '#f8f9fa',
                                color: isDark ? 'rgba(255,255,255,0.75)' : '#4b5563',
                                border: `1px solid ${isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)'}`,
                                padding: '8px 18px',
                                borderRadius: '999px',
                                fontSize: '12px',
                                fontWeight: 700,
                                cursor: 'pointer',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '8px',
                                transition: 'all 0.2s',
                            }}
                            onMouseEnter={e => {
                                e.currentTarget.style.borderColor = accentColor;
                                e.currentTarget.style.color = textColor;
                            }}
                            onMouseLeave={e => {
                                e.currentTarget.style.borderColor = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)';
                                e.currentTarget.style.color = isDark ? 'rgba(255,255,255,0.75)' : '#4b5563';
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
            <Head title={pageTitle} />
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,600;0,700;0,800;0,900;1,400;1,600;1,700&family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&family=${fontFamily}:wght@300;400;600;700;800;900&display=swap');
                :root {
                    --font-serif: 'Playfair Display', Georgia, serif;
                    --font-sans: '${fontFamily}', 'Plus Jakarta Sans', sans-serif;
                }
                * { font-family: var(--font-sans); }
                .font-display { font-family: var(--font-serif) !important; }
                body { background: ${isDark ? '#08080A' : '#F8F7F2'}; color: ${textColor}; min-height: 100vh; overflow-x: hidden; position: relative; }
                
                @media (max-width: 900px) {
                    .masonry-grid { column-count: 1 !important; }
                }

                /* Floating Dock Navigation — Exactly matching Public Profile */
                .floating-dock {
                    position: fixed; bottom: 20px; left: 50%; transform: translateX(-50%);
                    background: ${isDark ? 'rgba(12, 14, 22, 0.94)' : 'rgba(255, 255, 255, 0.94)'};
                    backdrop-filter: blur(28px) saturate(160%); -webkit-backdrop-filter: blur(28px) saturate(160%);
                    border: 1px solid ${isDark ? 'rgba(201, 162, 39, 0.22)' : 'rgba(0,0,0,0.08)'};
                    border-radius: 999px; padding: 6px; display: flex; gap: 4px; z-index: 100;
                    box-shadow: ${isDark ? '0 20px 50px rgba(0,0,0,0.65), 0 0 25px rgba(201,162,39,0.12), inset 0 1px 0 rgba(255,255,255,0.08)' : '0 20px 48px -10px rgba(0,0,0,0.12), inset 0 1px 0 rgba(255,255,255,1)'};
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

            {/* Ambient Background Aura Lights */}
            {isDark && (
                <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0, overflow: 'hidden' }}>
                    <div style={{ position: 'absolute', top: '-15%', left: '50%', transform: 'translateX(-50%)', width: '1100px', height: '650px', background: 'radial-gradient(ellipse at center, rgba(201, 162, 39, 0.09) 0%, rgba(139, 92, 246, 0.03) 45%, transparent 70%)', filter: 'blur(90px)' }} />
                    <div style={{ position: 'absolute', top: '35%', right: '-12%', width: '700px', height: '700px', background: 'radial-gradient(circle, rgba(201, 162, 39, 0.05) 0%, transparent 65%)', filter: 'blur(100px)' }} />
                    <div style={{ position: 'absolute', bottom: '5%', left: '-10%', width: '700px', height: '700px', background: 'radial-gradient(circle, rgba(16, 185, 129, 0.04) 0%, transparent 65%)', filter: 'blur(100px)' }} />
                </div>
            )}

            <NfcTapBadge onOpenModal={() => setPromoOpen(true)} cardholderName={isMainBusiness ? businessName : actualRepresentative.name} theme={isDark ? 'dark' : 'light'} />

            <div style={{ minHeight: '100vh', padding: '40px 0 140px', position: 'relative', zIndex: 1 }}>
                
                {/* ── UPPER PORTION: Representative Profile ─────────────────── */}
                <RepresentativeUpperSection />

                {/* ── LOWER PORTION: Business Portfolio & Operations ────────── */}
                <div id="portfolio-data-section" ref={dataSectionRef} style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 24px' }}>
                    
                    {/* Section Header Divider */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px', margin: '20px 0 32px' }}>
                        <div style={{ flex: 1, height: '1px', background: `linear-gradient(90deg, transparent, ${isDark ? 'rgba(201,162,39,0.45)' : 'rgba(184,142,24,0.3)'}, transparent)` }}></div>
                        <span style={{
                            fontSize: '11px',
                            fontWeight: 900,
                            letterSpacing: '0.16em',
                            textTransform: 'uppercase',
                            color: accentColor,
                            background: isDark ? 'rgba(201,162,39,0.08)' : '#f3f4f6',
                            padding: '7px 22px',
                            borderRadius: '99px',
                            border: `1px solid ${isDark ? 'rgba(201,162,39,0.3)' : 'rgba(184,142,24,0.2)'}`,
                            boxShadow: isDark ? '0 4px 18px rgba(0,0,0,0.3), 0 0 12px rgba(201,162,39,0.12)' : '0 2px 6px rgba(0,0,0,0.03)'
                        }}>
                            {isBusinessAccount ? <><Building className="inline-block w-3.5 h-3.5 mr-1.5 align-text-bottom" /> </> : <><FolderOpen className="inline-block w-3.5 h-3.5 mr-1.5 align-text-bottom" /> </>}{isMainBusiness ? `${businessName} Flagship Portfolio` : (isTeamMember ? `${businessName} Case Studies` : `${profile.name.split(' ')[0]}'s Portfolio`)}
                        </span>
                        <div style={{ flex: 1, height: '1px', background: `linear-gradient(90deg, transparent, ${isDark ? 'rgba(201,162,39,0.45)' : 'rgba(184,142,24,0.3)'}, transparent)` }}></div>
                    </div>

                    {/* Business Hero Statement */}
                    {data.hero_statement && (
                        <div style={{ textAlign: 'center', maxWidth: '820px', margin: '0 auto 40px', padding: '0 16px' }}>
                            <p className="font-display" style={{
                                fontSize: 'clamp(1.3rem, 2.8vw, 1.95rem)',
                                fontWeight: 600,
                                fontStyle: 'italic',
                                lineHeight: 1.45,
                                margin: 0,
                                color: isDark ? 'rgba(255, 255, 255, 0.94)' : '#1F2937',
                                letterSpacing: '-0.015em'
                            }}>
                                “{data.hero_statement}”
                            </p>
                        </div>
                    )}

                    {/* ── SEGMENTED PORTFOLIO TABS (Let the Work Lead) ── */}
                    <div 
                        ref={portfolioTabsContainerRef}
                        style={{ 
                            display: 'flex', 
                            justifyContent: 'flex-start', 
                            gap: '8px', 
                            margin: '0 auto 40px', 
                            overflowX: 'auto', 
                            padding: '6px',
                            borderRadius: '999px',
                            background: isDark ? 'rgba(255, 255, 255, 0.03)' : 'rgba(0, 0, 0, 0.03)',
                            border: `1px solid ${isDark ? 'rgba(201, 162, 39, 0.18)' : 'rgba(0, 0, 0, 0.06)'}`,
                            backdropFilter: 'blur(20px)',
                            maxWidth: 'max-content',
                            scrollbarWidth: 'none',
                            msOverflowStyle: 'none'
                        }}
                        className="no-scrollbar scroll-smooth sm:justify-center"
                    >
                        <button
                            ref={el => { portfolioTabRefs.current['works'] = el; }}
                            type="button"
                            onClick={() => handleTabSwitch('works')}
                            style={{
                                flexShrink: 0,
                                whiteSpace: 'nowrap',
                                padding: '10px 24px', borderRadius: '99px', fontSize: '13px', fontWeight: 800, cursor: 'pointer', transition: 'all 0.25s cubic-bezier(0.2, 0.8, 0.2, 1)',
                                background: portfolioTab === 'works' ? (isDark ? 'linear-gradient(135deg, #D4AF37 0%, #C9A227 60%, #9B6E16 100%)' : 'linear-gradient(135deg, #C9A227 0%, #B88E18 100%)') : 'transparent',
                                color: portfolioTab === 'works' ? '#FFFFFF' : (isDark ? 'rgba(255,255,255,0.7)' : '#374151'),
                                border: `1px solid ${portfolioTab === 'works' ? (isDark ? '#D4AF37' : '#B88E18') : 'transparent'}`,
                                boxShadow: portfolioTab === 'works' ? `0 6px 20px rgba(201,162,39,0.35), inset 0 1px 0 rgba(255,255,255,0.3)` : 'none'
                            }}
                        >
                            ✦ Selected Works ({projects.length})
                        </button>
                        <button
                            ref={el => { portfolioTabRefs.current['about'] = el; }}
                            type="button"
                            onClick={() => handleTabSwitch('about')}
                            style={{
                                flexShrink: 0,
                                whiteSpace: 'nowrap',
                                padding: '10px 24px', borderRadius: '99px', fontSize: '13px', fontWeight: 800, cursor: 'pointer', transition: 'all 0.25s cubic-bezier(0.2, 0.8, 0.2, 1)',
                                background: portfolioTab === 'about' ? (isDark ? 'linear-gradient(135deg, #D4AF37 0%, #C9A227 60%, #9B6E16 100%)' : 'linear-gradient(135deg, #C9A227 0%, #B88E18 100%)') : 'transparent',
                                color: portfolioTab === 'about' ? '#FFFFFF' : (isDark ? 'rgba(255,255,255,0.7)' : '#374151'),
                                border: `1px solid ${portfolioTab === 'about' ? (isDark ? '#D4AF37' : '#B88E18') : 'transparent'}`,
                                boxShadow: portfolioTab === 'about' ? `0 6px 20px rgba(201,162,39,0.35), inset 0 1px 0 rgba(255,255,255,0.3)` : 'none'
                            }}
                        >
                            About & Story
                        </button>
                        <button
                            ref={el => { portfolioTabRefs.current['experience'] = el; }}
                            type="button"
                            onClick={() => handleTabSwitch('experience')}
                            style={{
                                flexShrink: 0,
                                whiteSpace: 'nowrap',
                                padding: '10px 24px', borderRadius: '99px', fontSize: '13px', fontWeight: 800, cursor: 'pointer', transition: 'all 0.25s cubic-bezier(0.2, 0.8, 0.2, 1)',
                                background: portfolioTab === 'experience' ? (isDark ? 'linear-gradient(135deg, #D4AF37 0%, #C9A227 60%, #9B6E16 100%)' : 'linear-gradient(135deg, #C9A227 0%, #B88E18 100%)') : 'transparent',
                                color: portfolioTab === 'experience' ? '#FFFFFF' : (isDark ? 'rgba(255,255,255,0.7)' : '#374151'),
                                border: `1px solid ${portfolioTab === 'experience' ? (isDark ? '#D4AF37' : '#B88E18') : 'transparent'}`,
                                boxShadow: portfolioTab === 'experience' ? `0 6px 20px rgba(201,162,39,0.35), inset 0 1px 0 rgba(255,255,255,0.3)` : 'none'
                            }}
                        >
                            {isBusinessAccount ? 'Experience & Team' : 'Expertise & Experience'}
                        </button>
                    </div>

                    {/* Tab 1: Works & Projects (Default Active) */}
                    {portfolioTab === 'works' && (
                        <div>
                            {projects.length > 0 ? (
                                <div style={{ marginBottom: '60px' }}>
                                    <div style={{ textAlign: 'center', marginBottom: '24px' }}>
                                        <h3 className="font-display" style={{ fontSize: 'clamp(1.6rem, 3.5vw, 2.4rem)', fontWeight: 800, color: textColor, margin: '0 0 14px', letterSpacing: '-0.02em' }}>
                                            {isBusinessAccount ? 'Featured Commercial Projects & Portfolio' : 'Selected Works & Case Studies'}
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
                            ) : (
                                <div style={{ textAlign: 'center', padding: '60px 20px', color: mutedColor }}>
                                    No projects published yet.
                                </div>
                            )}
                        </div>
                    )}

                    {/* Tab 2: About & Story */}
                    {portfolioTab === 'about' && (
                        <div style={{ marginBottom: '60px' }}>
                            <BusinessInfoSection />
                            <HighlightsSection />
                            <AboutUsSection />
                        </div>
                    )}

                    {/* Tab 3: Experience & Team */}
                    {portfolioTab === 'experience' && (
                        <div style={{ marginBottom: '60px' }}>
                            <SkillsSection />
                            <TimelineSection />
                            <TeamRosterSection />
                        </div>
                    )}

                    {/* CTA Section */}
                    <CTASection />

                    {/* ArhiLikha Smart Card Conversion Banner */}
                    <div style={{ textAlign: 'center', margin: '50px 0 80px', padding: '44px 28px', background: isDark ? 'linear-gradient(180deg, rgba(20,23,33,0.7) 0%, rgba(12,14,21,0.95) 100%)' : '#FFFFFF', borderRadius: '32px', border: `1px solid ${isDark ? 'rgba(201,162,39,0.22)' : 'rgba(0,0,0,0.08)'}`, position: 'relative', overflow: 'hidden', boxShadow: isDark ? '0 20px 50px rgba(0,0,0,0.5), 0 0 30px rgba(201,162,39,0.1)' : '0 10px 30px rgba(0,0,0,0.04)' }}>
                        <div style={{ position: 'absolute', top: 0, left: '50%', transform: 'translateX(-50%)', width: '380px', height: '110px', background: 'radial-gradient(ellipse, rgba(201,162,39,0.25) 0%, transparent 70%)', pointerEvents: 'none' }} />
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '6px 18px', borderRadius: '99px', background: 'rgba(201,162,39,0.12)', border: '1px solid rgba(201,162,39,0.3)', color: isDark ? '#F5D061' : '#B88E18', fontSize: '12px', fontWeight: 800, marginBottom: '18px', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                            <Sparkles style={{ width: '14px', height: '14px' }} />
                            <span>Powered by ArhiLikha NFC</span>
                        </div>
                        <h3 className="font-display" style={{ fontSize: 'clamp(1.4rem, 3.2vw, 1.85rem)', fontWeight: 800, margin: '0 0 12px', color: textColor, letterSpacing: '-0.02em' }}>
                            Showcase your projects & services in one smart tap.
                        </h3>
                        <p style={{ fontSize: '15px', color: mutedColor, maxWidth: '540px', margin: '0 auto 26px', lineHeight: 1.65 }}>
                            Get your own bespoke smart card with a full digital portfolio, bank QR vault, and storefront—zero apps required for anyone.
                        </p>
                        <button
                            onClick={() => setPromoOpen(true)}
                            style={{
                                background: isDark ? 'linear-gradient(135deg, #D4AF37 0%, #C9A227 50%, #9B6E16 100%)' : 'linear-gradient(135deg, #C9A227 0%, #B88E18 100%)',
                                color: '#FFFFFF',
                                border: 'none',
                                padding: '15px 36px',
                                borderRadius: '99px',
                                fontSize: '14px',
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

            {/* ── FLOATING DOCK NAVIGATION ──────────────────────────── */}
            <motion.div initial={{ y: 100, opacity: 0, x: '-50%' }} animate={{ y: 0, opacity: 1, x: '-50%' }} transition={{ delay: 0.5, type: 'spring', damping: 20 }} className="floating-dock" role="navigation" aria-label="Portfolio Floating Dock">
                <Link href={`/p/${profile.username}`} className="dock-item" aria-label="Back to Digital Profile" title="Back to Digital Profile">
                    <User className="w-4 h-4 shrink-0" />
                    <span>Profile</span>
                </Link>
                {(profile as any).has_store && (
                    <Link href={`/p/${profile.username}?tab=store`} className="dock-item" aria-label="Store" title="Store">
                        <ShoppingBag className="w-4 h-4 shrink-0" />
                        <span>Store</span>
                    </Link>
                )}
                <div className="dock-item active" aria-current="page">
                    <FolderOpen className="w-4 h-4 shrink-0 text-[#C9A227]" />
                    <span>Portfolio</span>
                    <motion.div layoutId="dock-indicator" className="dock-indicator" transition={{ type: 'spring', stiffness: 400, damping: 30 }}>
                        <span className="absolute top-1.5 right-2 w-1.5 h-1.5 rounded-full bg-[#C9A227]" />
                    </motion.div>
                </div>
            </motion.div>
        </>
    );
}
