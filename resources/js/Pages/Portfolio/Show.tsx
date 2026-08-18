import { Head, Link } from '@inertiajs/react';
import { Portfolio, LayoutConfig } from '@/types';
import { motion, AnimatePresence } from 'framer-motion';
import { useState, useMemo } from 'react';
import { Hammer, Target, Eye, Trophy, MapPin, Clock, Building, Mail, Phone, User, Handshake, FolderOpen, ShoppingBag } from 'lucide-react';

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
    socials?: { platform: string; url: string }[];
}

interface BusinessInfo {
    id: number;
    name: string;
    username: string;
    avatar?: string;
    cover_photo?: string;
    tagline?: string;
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
        is_sub_account?: boolean;
    };
    representative?: RepresentativeInfo | null;
    business?: BusinessInfo | null;
    team_members?: TeamMember[];
    portfolio: Portfolio | null;
    parent_portfolio?: Portfolio | null;
}

export default function PortfolioShow({ profile, representative, business, team_members, portfolio, parent_portfolio }: PortfolioShowProps) {
    const [selectedProject, setSelectedProject] = useState<any | null>(null);
    const [selectedImage, setSelectedImage]     = useState<string | null>(null);
    const [activeTag, setActiveTag]             = useState<string | null>(null);

    const isBusinessAccount = !!business || profile.is_business || profile.is_sub_account;

    const actualRepresentative = representative || {
        id: profile.id,
        name: profile.name,
        username: profile.username,
        avatar: profile.avatar,
        tagline: profile.tagline,
        email: profile.email,
    };

    const repInitials = actualRepresentative.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();

    // ── Ghost Mode / Unsubscribed check ─────────────────────────────────────
    const actualPortfolio = parent_portfolio || portfolio;

    if (!profile.has_system_access || !actualPortfolio || !actualPortfolio.template) {
        return (
            <>
                <Head title={`${profile.name}'s Portfolio — ArhiLikha`} />
                <style>{`@import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;600;700;800&display=swap'); *{font-family:'Outfit',sans-serif;} body{background:#030712;color:white;}`}</style>
                <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '24px', textAlign: 'center', background: 'radial-gradient(ellipse at 50% 30%, rgba(109,40,217,0.15) 0%, #030712 60%)' }}>
                    <div style={{ fontSize: '64px', marginBottom: '20px' }}><Hammer className="inline-block w-5 h-5 mr-1 align-text-bottom" /></div>
                    <h1 style={{ fontSize: '28px', fontWeight: 900, marginBottom: '12px' }}>Portfolio Under Construction</h1>
                    <p style={{ color: 'rgba(255,255,255,0.5)', maxWidth: '320px', marginBottom: '28px', lineHeight: 1.6 }}>
                        {profile.name} is still working on their digital portfolio. Check back soon!
                    </p>
                    <Link href={`/p/${profile.username}`} style={{ background: 'rgba(255,255,255,0.08)', color: 'white', padding: '12px 24px', borderRadius: '14px', textDecoration: 'none', fontSize: '14px', fontWeight: 700, border: '1px solid rgba(255,255,255,0.1)' }}>
                        ← Back to Profile
                    </Link>
                </div>
            </>
        );
    }

    const baseData = actualPortfolio.custom_data || {};
    const data     = baseData;

    const aboutUs        = data.about_us || '';
    const companyMission = data.company_mission || '';
    const companyVision  = data.company_vision || '';
    const highlights     = data.highlights || [];
    const projects       = data.projects || [];
    const skills         = data.skills || [];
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

    // ── Resolve layout_config ────────────────────────────────────────────────
    const defaultLc: LayoutConfig = {
        accent_color: '#7c3aed',
        bg_style: 'dark',
        font_family: 'Outfit',
        hero_layout: 'centered',
        projects_layout: 'grid',
        show_sections: ['hero', 'projects', 'skills', 'timeline', 'certs'],
    };
    const lc: LayoutConfig = Object.assign({}, defaultLc, actualPortfolio.template?.layout_config ?? {});

    const accentColor  = lc.accent_color;
    const isDark       = lc.bg_style !== 'light';
    const bgColor      = lc.bg_style === 'light'
        ? '#f9fafb'
        : lc.bg_style === 'gradient'
            ? `linear-gradient(135deg, #030712 60%, ${accentColor}22)`
            : '#030712';
    const textColor    = isDark ? 'white' : '#111';
    const mutedColor   = isDark ? 'rgba(255,255,255,0.4)' : '#666';
    const fontFamily   = lc.font_family || 'Outfit';
    const projLayout   = lc.projects_layout || 'grid';
    const showSections = lc.show_sections || ['hero','projects','skills','timeline','certs'];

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
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', justifyContent: 'center', marginBottom: '40px' }}>
                <button
                    onClick={() => setActiveTag(null)}
                    style={{ padding: '7px 18px', borderRadius: '99px', fontWeight: 700, fontSize: '12px', border: '1px solid', transition: 'all 0.2s', cursor: 'pointer', background: !activeTag ? (isDark ? '#7c3aed' : '#111') : 'transparent', color: !activeTag ? 'white' : (isDark ? 'rgba(255,255,255,0.4)' : '#888'), borderColor: !activeTag ? (isDark ? '#7c3aed' : '#111') : (isDark ? 'rgba(255,255,255,0.15)' : '#e5e7eb') }}
                >
                    All Works
                </button>
                {allTags.map(tag => (
                    <button
                        key={tag}
                        onClick={() => setActiveTag(activeTag === tag ? null : tag)}
                        style={{ padding: '7px 18px', borderRadius: '99px', fontWeight: 700, fontSize: '12px', border: '1px solid', transition: 'all 0.2s', cursor: 'pointer', background: activeTag === tag ? (isDark ? '#7c3aed' : '#111') : 'transparent', color: activeTag === tag ? 'white' : (isDark ? 'rgba(255,255,255,0.4)' : '#888'), borderColor: activeTag === tag ? (isDark ? '#7c3aed' : '#111') : (isDark ? 'rgba(255,255,255,0.15)' : '#e5e7eb') }}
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
                    style={{ padding: '28px 20px', background: isDark ? 'rgba(255,255,255,0.03)' : '#fff', borderRadius: '24px', border: `1px solid ${isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)'}`, textAlign: 'center', boxShadow: isDark ? '0 10px 30px rgba(0,0,0,0.2)' : '0 10px 30px rgba(0,0,0,0.04)' }}
                >
                    <div style={{ fontSize: 'clamp(2rem, 4vw, 3rem)', fontWeight: 900, color: accentColor, lineHeight: 1, marginBottom: '8px' }}>{h.value}</div>
                    <div style={{ fontSize: '12px', fontWeight: 800, color: mutedColor, textTransform: 'uppercase', letterSpacing: '0.08em' }}>{h.label}</div>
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
                        <div style={{ padding: 'clamp(16px, 3vw, 24px)', background: isDark ? 'rgba(124,58,237,0.08)' : '#f9fafb', borderRadius: '20px', border: `1px solid ${isDark ? 'rgba(124,58,237,0.2)' : '#e5e7eb'}` }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', fontWeight: 800, textTransform: 'uppercase', color: accentColor, marginBottom: '8px', letterSpacing: "0.05em" }}>
                                <span><Target className="inline-block w-5 h-5 mr-1 align-text-bottom" /></span> Our Mission
                            </div>
                            <div style={{ fontSize: "14px', lineHeight: 1.6, color: isDark ? 'rgba(255,255,255,0.85)' : '#333', wordBreak: 'break-word" }}>
                                {companyMission}
                            </div>
                        </div>
                    )}
                    {companyVision && (
                        <div style={{ padding: 'clamp(16px, 3vw, 24px)', background: isDark ? 'rgba(219,39,119,0.08)' : '#f9fafb', borderRadius: '20px', border: `1px solid ${isDark ? 'rgba(219,39,119,0.2)' : '#e5e7eb'}` }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', fontWeight: 800, textTransform: 'uppercase', color: isDark ? '#f472b6' : '#db2777', marginBottom: '8px', letterSpacing: "0.05em" }}>
                                <span><Eye className="inline-block w-5 h-5 mr-1 align-text-bottom" /></span> Our Vision
                            </div>
                            <div style={{ fontSize: "14px', lineHeight: 1.6, color: isDark ? 'rgba(255,255,255,0.85)' : '#333', wordBreak: 'break-word" }}>
                                {companyVision}
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    ) : null;

    // Common Sections
    const SkillsSection = () => (showSkills && skills.length > 0) ? (
        <div style={{ marginBottom: '60px', overflow: 'hidden' }}>
            <h3 style={{ fontSize: '18px', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.15em', marginBottom: '24px', color: isDark ? 'white' : '#111', display: 'flex', alignItems: 'center', gap: '12px' }}>
                <span style={{ width: '32px', height: '2px', background: `linear-gradient(90deg, ${accentColor}, transparent)` }}></span>
                {isBusinessAccount ? 'Core Services & Capabilities' : 'Core Competencies & Skills'}
            </h3>
            <style>{`
                @keyframes marquee { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }
                .marquee-container { display: flex; width: max-content; animation: marquee 25s linear infinite; gap: 16px; padding: 10px 0; }
                .marquee-container:hover { animation-play-state: paused; }
            `}</style>
            <div style={{ position: 'relative', width: '100%', overflow: 'hidden', maskImage: 'linear-gradient(to right, transparent, black 10%, black 90%, transparent)', WebkitMaskImage: 'linear-gradient(to right, transparent, black 10%, black 90%, transparent)' }}>
                <div className="marquee-container">
                    {[...skills, ...skills, ...skills, ...skills].map((skill: string, i: number) => (
                        <div
                            key={i}
                            style={{ padding: '16px 32px', background: isDark ? `${accentColor}12` : '#fff', color: isDark ? 'white' : '#111', borderRadius: '99px', fontSize: '15px', fontWeight: 800, border: `1px solid ${isDark ? `${accentColor}30` : '#e5e7eb'}`, whiteSpace: 'nowrap', textTransform: 'uppercase', letterSpacing: '0.1em' }}
                        >
                            {skill}
                        </div>
                    ))}
                </div>
            </div>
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
                                <div style={{ position: 'absolute', left: '-33px', top: '4px', width: '16px', height: '16px', borderRadius: '50%', background: isDark ? '#030712' : '#f9fafb', border: `4px solid ${accentColor}` }}></div>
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
                                <div style={{ position: 'absolute', left: '-33px', top: '4px', width: '16px', height: '16px', borderRadius: '50%', background: isDark ? '#030712' : '#f9fafb', border: `4px solid ${accentColor}99` }}></div>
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
                                    <div style={{ fontWeight: 800, fontSize: "16px', color: textColor, marginBottom: '4px" }}>{cert.name}</div>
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
        <div style={{ marginBottom: '80px' }}>
            <h3 style={{ fontSize: '18px', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.15em', marginBottom: '24px', color: isDark ? 'white' : '#111', display: 'flex', alignItems: 'center', gap: '12px' }}>
                <span style={{ width: '32px', height: '2px', background: `linear-gradient(90deg, ${accentColor}, transparent)` }}></span>
                Team Representatives
            </h3>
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
                            <div style={{ width: '64px', height: '64px', borderRadius: '50%', overflow: 'hidden', background: `linear-gradient(135deg, ${accentColor}, #db2777)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px', fontWeight: 900, color: 'white', marginBottom: '12px' }}>
                                {member.avatar ? <img src={member.avatar} alt={member.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : member.name.charAt(0)}
                            </div>
                            <div style={{ fontWeight: 800, fontSize: '15px', color: textColor, marginBottom: '2px' }}>{member.name}</div>
                            {member.job_title && <div style={{ fontSize: '12px', fontWeight: 700, color: accentColor }}>{member.job_title}</div>}
                            <div style={{ fontSize: '11px', color: mutedColor, marginTop: '6px' }}>@{member.username}</div>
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
                        <div style={{ fontSize: "11px', fontWeight: 800, textTransform: 'uppercase', color: accentColor, letterSpacing: '0.05em" }}>Address</div>
                        <div style={{ fontSize: '15px', fontWeight: 600, color: textColor }}>{business.address}</div>
                    </div>
                </div>
            )}
            {business.business_hours && (
                <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                    <div style={{ fontSize: "28px" }}><Clock className="inline-block w-5 h-5 mr-1 align-text-bottom" /></div>
                    <div>
                        <div style={{ fontSize: "11px', fontWeight: 800, textTransform: 'uppercase', color: accentColor, letterSpacing: '0.05em" }}>Business Hours</div>
                        <div style={{ fontSize: '15px', fontWeight: 600, color: textColor }}>{business.business_hours}</div>
                    </div>
                </div>
            )}
        </div>
    ) : null;

    const CTASection = () => (
        <div style={{ textAlign: 'center', padding: '80px 24px', background: isDark ? `linear-gradient(135deg, ${accentColor}08, rgba(255,255,255,0.01))` : 'linear-gradient(135deg, #f9fafb, #f3f4f6)', borderRadius: '32px', margin: '80px 0', border: `1px solid ${isDark ? `${accentColor}18` : 'rgba(0,0,0,0.05)'}` }}>
            <h2 style={{ fontSize: 'clamp(2rem, 5vw, 3.5rem)', fontWeight: 900, marginBottom: '32px', letterSpacing: '-0.02em', color: textColor }}>Ready to collaborate?</h2>
            <motion.a whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} href={business?.calendly_url || data.cta_link || `mailto:${business?.email || actualRepresentative.email || profile.email}`} style={{ display: 'inline-block', background: `linear-gradient(135deg, ${accentColor}, ${accentColor}cc)`, color: 'white', padding: '20px 40px', borderRadius: '99px', fontSize: '16px', fontWeight: 800, textDecoration: 'none', boxShadow: `0 10px 30px ${accentColor}55`, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                {data.cta_text || (isBusinessAccount ? 'Get In Touch With Us' : "Let's Work Together")}
            </motion.a>
        </div>
    );

    // ──────────────────────────────────────────────────────────────────────────
    // UPPER PORTION: Representative Profile Card
    // ──────────────────────────────────────────────────────────────────────────
    const RepresentativeUpperSection = () => (
        <div style={{ maxWidth: '1000px', margin: '0 auto 60px', padding: '0 24px' }}>
            <div style={{ background: isDark ? 'radial-gradient(ellipse at 50% 0%, rgba(124,58,237,0.15), rgba(255,255,255,0.02))' : '#fff', border: `1px solid ${isDark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.08)'}`, borderRadius: '32px', padding: '40px 32px', boxShadow: isDark ? '0 20px 50px rgba(0,0,0,0.4)' : '0 10px 40px rgba(0,0,0,0.05)', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
                
                {/* Representative Avatar */}
                <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '20px' }}>
                    <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', damping: 20, stiffness: 200 }} style={{ width: '110px', height: '110px', borderRadius: '50%', overflow: 'hidden', border: `4px solid ${accentColor}`, background: `linear-gradient(135deg, ${accentColor}, #db2777)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '38px', fontWeight: 900, color: 'white', boxShadow: `0 15px 30px ${accentColor}44` }}>
                        {actualRepresentative.avatar ? <img src={actualRepresentative.avatar} alt={actualRepresentative.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : repInitials}
                    </motion.div>
                </div>

                {/* Representative Name & Role */}
                <h1 style={{ fontSize: 'clamp(1.8rem, 4vw, 2.8rem)', fontWeight: 900, margin: '0 0 6px', color: textColor, letterSpacing: '-0.02em' }}>
                    {!isBusinessAccount && <span style={{display: 'block', fontSize: '16px', color: accentColor, textTransform: 'uppercase', letterSpacing: '0.15em', marginBottom: '8px'}}>Hi, I am</span>}
                    {actualRepresentative.name}
                </h1>
                
                {actualRepresentative.job_title && (
                    <div style={{ fontSize: '15px', fontWeight: 800, color: accentColor, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '12px' }}>
                        {actualRepresentative.job_title} {actualRepresentative.department ? `• ${actualRepresentative.department}` : ''}
                    </div>
                )}

                {/* Business Affiliation Badge */}
                {business && (
                    <div style={{ marginBottom: '20px' }}>
                        <Link href={`/p/${business.username}`} style={{ textDecoration: 'none' }}>
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: isDark ? 'rgba(255,255,255,0.08)' : '#f3f4f6', color: isDark ? 'rgba(255,255,255,0.9)' : '#374151', padding: '6px 16px', borderRadius: '99px', fontSize: '13px', fontWeight: 700, border: `1px solid ${isDark ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.1)'}` }}>
                                <span><Building className="inline-block w-5 h-5 mr-1 align-text-bottom" /></span> Representing <strong>{business.name}</strong>
                            </span>
                        </Link>
                    </div>
                )}

                {/* Representative Bio / Tagline */}
                {actualRepresentative.tagline && (
                    <p style={{ color: mutedColor, fontSize: '15px', maxWidth: '600px', margin: '0 auto 24px', lineHeight: 1.6, fontWeight: 500 }}>
                        {actualRepresentative.tagline}
                    </p>
                )}

                {/* Representative Quick Actions */}
                <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
                    {actualRepresentative.email && (
                        <a href={`mailto:${actualRepresentative.email}`} style={{ background: accentColor, color: 'white', padding: '10px 20px', borderRadius: '12px', textDecoration: 'none', fontSize: '13px', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: "6px" }}>
                            <Mail className="inline-block w-5 h-5 mr-1 align-text-bottom" /> {isBusinessAccount ? 'Contact Representative' : 'Email Me'}
                        </a>
                    )}
                    {actualRepresentative.phone && (
                        <a href={`tel:${actualRepresentative.phone}`} style={{ background: isDark ? 'rgba(255,255,255,0.08)' : '#f3f4f6', color: textColor, padding: '10px 20px', borderRadius: '12px', textDecoration: 'none', fontSize: '13px', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '6px', border: `1px solid ${isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)'}` }}>
                            <Phone className="inline-block w-5 h-5 mr-1 align-text-bottom" /> {isBusinessAccount ? 'Call Direct' : 'Call Me'}
                        </a>
                    )}
                    <Link href={`/p/${actualRepresentative.username}`} style={{ background: isDark ? 'rgba(255,255,255,0.08)' : '#f3f4f6', color: textColor, padding: '10px 20px', borderRadius: '12px', textDecoration: 'none', fontSize: '13px', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '6px', border: `1px solid ${isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)'}` }}>
                        <User className="inline-block w-5 h-5 mr-1 align-text-bottom" /> {isBusinessAccount ? 'View Card Profile' : 'View My Profile'}
                    </Link>
                </div>
            </div>
        </div>
    );

    // ──────────────────────────────────────────────────────────────────────────
    // LOWER PORTION: Business Portfolio Layout
    // ──────────────────────────────────────────────────────────────────────────
    let ProjectsLayoutComponent = (
        <div style={{ maxWidth: '100%', margin: '0 auto', overflowX: 'hidden' }}>
            <AnimatePresence mode="wait">
                <motion.div key={activeTag || 'all'} variants={containerVariants} initial="hidden" animate="show" style={{ display: 'flex', flexDirection: 'column', gap: '40px' }}>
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
                                position: 'relative', height: '80vh', minHeight: '600px', 
                                borderRadius: '32px', overflow: 'hidden', cursor: 'pointer',
                                background: isDark ? '#000' : '#fff',
                                boxShadow: isDark ? '0 30px 60px rgba(0,0,0,0.5)' : '0 30px 60px rgba(0,0,0,0.1)'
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
                                        style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                                    />
                                ) : (
                                    <motion.div layoutId={`project-image-${p.id}`} style={{ width: '100%', height: '100%', background: `linear-gradient(135deg, ${accentColor}22, rgba(219,39,119,0.1))` }} />
                                )}
                            </motion.div>
                            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.3) 50%, transparent 100%)', pointerEvents: 'none' }} />
                            <motion.div layoutId={`project-content-${p.id}`} style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', padding: '60px', zIndex: 10 }}>
                                {p.client_name && (
                                    <div style={{ color: '#34d399', fontSize: '14px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: "12px" }}>
                                        <Handshake className="inline-block w-5 h-5 mr-1 align-text-bottom" /> Client: {p.client_name}
                                    </div>
                                )}
                                <div style={{ color: accentColor, fontSize: '14px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.15em', marginBottom: '12px' }}>{p.subtitle}</div>
                                <h3 style={{ fontSize: 'clamp(2.5rem, 6vw, 4.5rem)', fontWeight: 900, color: 'white', margin: '0 0 20px', lineHeight: 1.1, letterSpacing: '-0.02em' }}>{p.title}</h3>
                                <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                                    {p.tags?.map((t: string) => (
                                        <span key={t} style={{ background: 'rgba(255,255,255,0.15)', color: 'white', fontSize: '13px', fontWeight: 700, padding: '6px 16px', borderRadius: '99px', backdropFilter: 'blur(8px)' }}>{t}</span>
                                    ))}
                                </div>
                            </motion.div>
                        </motion.div>
                    ))}
                </motion.div>
            </AnimatePresence>
        </div>
    );

    return (
        <>
            <Head title={`${profile.name}'s Portfolio — ArhiLikha`} />
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=${fontFamily}:wght@300;400;600;700;800;900&display=swap');
                * { font-family: '${fontFamily}', sans-serif; }
                body { background: ${bgColor}; color: ${textColor}; min-height: 100vh; overflow-x: hidden; }
                
                @media (max-width: 900px) {
                    .masonry-grid { column-count: 1 !important; }
                }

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
            `}</style>

            <div style={{ minHeight: '100vh', padding: '40px 0 100px' }}>
                
                {/* ── UPPER PORTION: Representative Profile ─────────────────── */}
                <RepresentativeUpperSection />

                {/* ── LOWER PORTION: Business Portfolio & Operations ────────── */}
                <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 24px' }}>
                    
                    {/* Business Operations Info */}
                    <BusinessInfoSection />

                    {/* Section Header Divider */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px', margin: '60px 0 40px' }}>
                        <div style={{ flex: 1, height: '1px', background: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)' }}></div>
                        <span style={{ fontSize: '12px', fontWeight: 900, letterSpacing: '0.15em', textTransform: 'uppercase', color: accentColor, background: isDark ? 'rgba(255,255,255,0.05)' : '#f3f4f6', padding: '8px 20px', borderRadius: '99px', border: `1px solid ${isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)'}` }}>
                            {isBusinessAccount ? <><Building className="inline-block w-5 h-5 mr-1 align-text-bottom" /> </> : <><FolderOpen className="inline-block w-5 h-5 mr-1 align-text-bottom" /> </>}{business ? `${business.name} Portfolio & Operations` : `${profile.name.split(' ')[0]}'s Portfolio & Works`}
                        </span>
                        <div style={{ flex: 1, height: '1px', background: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)' }}></div>
                    </div>

                    {/* Business Hero Statement */}
                    {data.hero_statement && (
                        <div style={{ textAlign: 'center', maxWidth: '900px', margin: '0 auto 60px' }}>
                            <h2 style={{ fontSize: 'clamp(2rem, 5vw, 3.5rem)', fontWeight: 900, lineHeight: 1.15, margin: 0, color: textColor }}>
                                {data.hero_statement}
                            </h2>
                        </div>
                    )}

                    {/* Key Business Highlights & Statistics */}
                    <HighlightsSection />

                    {/* Company About Us, Mission & Vision Write-Up */}
                    <AboutUsSection />

                    {/* Core Competencies / Services */}
                    <SkillsSection />

                    {/* Timeline & Background */}
                    <TimelineSection />

                    {/* Team Representatives Grid */}
                    <TeamRosterSection />

                    {/* Filterable Projects / Case Studies Section */}
                    {projects.length > 0 && (
                        <div style={{ marginBottom: '60px' }}>
                            <div style={{ textAlign: 'center', marginBottom: '32px' }}>
                                <h3 style={{ fontSize: '28px', fontWeight: 900, color: textColor, margin: '0 0 12px' }}>
                                    {isBusinessAccount ? 'Featured Case Studies & Commercial Portfolio' : 'Selected Case Studies & Works'}
                                </h3>
                                <TagFilterBar />
                            </div>
                            {ProjectsLayoutComponent}
                        </div>
                    )}

                    {/* CTA Section */}
                    <CTASection />
                </div>
            </div>

            {/* ── PROJECT MODAL ────────────────────────────────────────────────── */}
            <AnimatePresence>
                {selectedProject && (
                    <motion.div 
                        initial={{ opacity: 0 }} 
                        animate={{ opacity: 1 }} 
                        exit={{ opacity: 0 }} 
                        style={{ position: 'fixed', inset: 0, zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                    >
                        <motion.div style={{ position: 'absolute', inset: 0, background: isDark ? 'rgba(0,0,0,0.95)' : 'rgba(255,255,255,0.95)', backdropFilter: 'blur(24px)' }} onClick={() => setSelectedProject(null)} />
                        <motion.div
                            layoutId={`project-container-${selectedProject.id}`}
                            style={{ 
                                background: isDark ? '#0b0f1a' : '#fff', color: isDark ? 'white' : '#111', 
                                width: '100%', height: '100%', overflowY: 'auto', position: 'relative', zIndex: 10000 
                            }}
                        >
                            <button onClick={() => setSelectedProject(null)} style={{ position: 'fixed', top: '24px', right: '24px', background: 'rgba(255,255,255,0.1)', backdropFilter: 'blur(12px)', color: 'white', border: 'none', width: '50px', height: '50px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', zIndex: 10001, fontSize: '24px' }}>✕</button>

                            <div style={{ position: 'relative', height: '70vh', width: '100%' }}>
                                {selectedProject.image ? (
                                    <motion.img layoutId={`project-image-${selectedProject.id}`} src={selectedProject.image} alt={selectedProject.title} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                                ) : (
                                    <motion.div layoutId={`project-image-${selectedProject.id}`} style={{ width: '100%', height: '100%', background: `linear-gradient(135deg, ${accentColor}22, rgba(219,39,119,0.1))` }} />
                                )}
                                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.9) 0%, transparent 100%)' }} />
                                
                                <motion.div layoutId={`project-content-${selectedProject.id}`} style={{ position: 'absolute', bottom: '0', left: '0', right: '0', padding: '60px', zIndex: 10 }}>
                                    {selectedProject.client_name && (
                                        <div style={{ color: '#34d399', fontSize: '14px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: "12px" }}>
                                            <Handshake className="inline-block w-5 h-5 mr-1 align-text-bottom" /> Client: {selectedProject.client_name}
                                        </div>
                                    )}
                                    <div style={{ color: accentColor, fontSize: "14px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.15em', marginBottom: '12px" }}>{selectedProject.subtitle}</div>
                                    <h2 style={{ fontSize: 'clamp(2.5rem, 6vw, 4.5rem)', fontWeight: 900, color: 'white', margin: '0 0 20px', lineHeight: 1.1, letterSpacing: '-0.02em' }}>{selectedProject.title}</h2>
                                    <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                                        {selectedProject.tags?.map((tag: string) => (
                                            <span key={tag} style={{ background: 'rgba(255,255,255,0.15)', color: 'white', fontSize: '13px', fontWeight: 700, padding: '6px 16px', borderRadius: '99px', backdropFilter: 'blur(8px)' }}>{tag}</span>
                                        ))}
                                    </div>
                                </motion.div>
                            </div>

                            <div style={{ maxWidth: '900px', margin: '0 auto', padding: '60px 24px' }}>
                                {/* Content block */}
                                {selectedProject.challenge && (
                                    <div style={{ marginBottom: '40px' }}>
                                        <h4 style={{ fontSize: '14px', fontWeight: 800, textTransform: 'uppercase', color: accentColor, marginBottom: '16px', letterSpacing: '0.1em' }}>The Challenge</h4>
                                        <div style={{ fontSize: '18px', lineHeight: 1.8, color: isDark ? 'rgba(255,255,255,0.8)' : '#444', whiteSpace: 'pre-wrap' }}>{selectedProject.challenge}</div>
                                    </div>
                                )}
                                {selectedProject.process && (
                                    <div style={{ marginBottom: '40px' }}>
                                        <h4 style={{ fontSize: '14px', fontWeight: 800, textTransform: 'uppercase', color: accentColor, marginBottom: '16px', letterSpacing: '0.1em' }}>The Process</h4>
                                        <div style={{ fontSize: '18px', lineHeight: 1.8, color: isDark ? 'rgba(255,255,255,0.8)' : '#444', whiteSpace: 'pre-wrap' }}>{selectedProject.process}</div>
                                    </div>
                                )}
                                {selectedProject.result && (
                                    <div style={{ marginBottom: '60px', padding: '40px', background: isDark ? 'rgba(16,185,129,0.1)' : '#ecfdf5', borderRadius: '24px', border: `1px solid ${isDark ? 'rgba(16,185,129,0.2)' : '#d1fae5'}` }}>
                                        <h4 style={{ fontSize: '14px', fontWeight: 900, textTransform: 'uppercase', color: isDark ? '#34d399' : '#059669', marginBottom: '16px', letterSpacing: '0.1em' }}>The Result</h4>
                                        <div style={{ fontSize: '20px', fontWeight: 600, lineHeight: 1.6, color: isDark ? '#a7f3d0' : '#065f46', whiteSpace: 'pre-wrap' }}>{selectedProject.result}</div>
                                    </div>
                                )}
                                {!selectedProject.challenge && !selectedProject.process && !selectedProject.result && selectedProject.description && (
                                    <div style={{ fontSize: '18px', lineHeight: 1.8, color: isDark ? 'rgba(255,255,255,0.8)' : '#444', marginBottom: '40px', whiteSpace: 'pre-wrap' }}>
                                        {selectedProject.description}
                                    </div>
                                )}

                                {selectedProject.gallery_images && selectedProject.gallery_images.length > 0 && (
                                    <div style={{ marginTop: '40px', marginBottom: '60px' }}>
                                        <h4 style={{ fontSize: '14px', fontWeight: 800, textTransform: 'uppercase', color: isDark ? 'rgba(255,255,255,0.5)' : '#6b7280', marginBottom: '24px', letterSpacing: '0.1em' }}>Project Gallery</h4>
                                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '24px' }}>
                                            {selectedProject.gallery_images.map((img: string, i: number) => (
                                                <a key={i} href={img} target="_blank" rel="noopener noreferrer" style={{ display: 'block', borderRadius: '16px', overflow: 'hidden', border: isDark ? '1px solid rgba(255,255,255,0.1)' : '1px solid #eaeaea', aspectRatio: '4/3' }}>
                                                    <img src={img} alt={`Gallery ${i}`} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', transition: 'transform 0.3s' }} onMouseOver={e => e.currentTarget.style.transform = 'scale(1.05)'} onMouseOut={e => e.currentTarget.style.transform = 'scale(1)'} />
                                                </a>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', marginTop: '60px' }}>
                                    {selectedProject.link && (
                                        <a href={selectedProject.link} target="_blank" rel="noopener noreferrer" style={{ background: isDark ? `linear-gradient(135deg, ${accentColor}, #db2777)` : '#111', color: 'white', textDecoration: 'none', padding: '16px 32px', borderRadius: '99px', fontWeight: 800, fontSize: '16px', display: 'inline-flex', alignItems: 'center', gap: '8px', boxShadow: `0 10px 30px ${accentColor}55` }}>
                                            Visit Project ↗
                                        </a>
                                    )}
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

            {/* ── FLOATING DOCK NAVIGATION ──────────────────────────── */}
            <motion.div initial={{ y: 100, opacity: 0, x: '-50%' }} animate={{ y: 0, opacity: 1, x: '-50%' }} transition={{ delay: 0.5, type: 'spring', damping: 20 }} className="floating-dock">
                <button className="dock-item" onClick={() => window.location.href = `/p/${profile.username}`}>
                    <span style={{ fontSize: '18px' }}><User className="inline-block w-5 h-5 mr-1 align-text-bottom" /></span>
                </button>
                <button className="dock-item" onClick={() => window.location.href = `/p/${profile.username}?tab=store`}>
                    <span style={{ fontSize: '18px' }}><ShoppingBag className="inline-block w-5 h-5 mr-1 align-text-bottom" /></span>
                </button>
                <button className="dock-item active">
                    <span style={{ fontSize: '18px' }}><FolderOpen className="inline-block w-5 h-5 mr-1 align-text-bottom" /></span>
                    <span>Portfolio</span>
                    <motion.div layoutId="dock-indicator" className="dock-indicator" transition={{ type: 'spring', stiffness: 400, damping: 30 }} />
                </button>
            </motion.div>
        </>
    );
}
