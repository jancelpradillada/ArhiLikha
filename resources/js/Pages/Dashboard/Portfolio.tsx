import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import { v4 as uuidv4 } from 'uuid';
import DashboardLayout from '@/Layouts/DashboardLayout';
import FileUpload from '@/Components/FileUpload';
import { Portfolio, PortfolioTemplate, PageProps, LayoutConfig } from '@/types';
import axios from 'axios';
import {
    FolderOpen,
    Sparkles,
    Save,
    Target,
    Eye,
    BarChart,
    Landmark,
    Briefcase,
    GraduationCap,
    Trophy,
    ExternalLink,
    Copy,
    Check,
    CheckCircle2,
    AlertTriangle,
    Plus,
    Trash2,
    Edit3,
    Smartphone,
    Laptop,
    X,
    ChevronRight,
    Layers,
    Palette,
    Award,
    Building2,
    Calendar,
    Globe,
    FileText,
    ArrowUpRight,
    ArrowLeft,
    BookOpen,
    LayoutGrid,
    Rows3,
    User
} from 'lucide-react';

interface PortfolioDashboardProps {
    portfolio: Portfolio | null;
    templates: PortfolioTemplate[];
}

export interface ProjectData {
    id: string;
    title: string;
    subtitle: string;
    client_name?: string;
    challenge: string;
    process: string;
    result: string;
    image: string;
    gallery_images: string[];
    link: string;
    tags: string[];
}

export interface ExperienceData {
    id: string;
    role: string;
    company: string;
    start_date: string;
    end_date: string;
    description: string;
}

export interface EducationData {
    id: string;
    degree: string;
    institution: string;
    start_date: string;
    end_date: string;
    description: string;
}

export interface CertificationData {
    id: string;
    name: string;
    issuer: string;
    date: string;
    link: string;
    image: string;
}

export interface HighlightData {
    id: string;
    label: string;
    value: string;
}

export interface SkillProficiencyData {
    id: string;
    name: string;
    level: number; // 0 - 100
    category?: string;
}

export interface LanguageProficiencyData {
    id: string;
    language: string;
    fluency: 'native' | 'fluent' | 'conversational' | 'basic';
    level: number; // 0 - 100
}

const defaultConfig: LayoutConfig = {
    accent_color: '#7c3aed',
    bg_style: 'dark',
    font_family: 'Outfit',
    hero_layout: 'centered',
    projects_layout: 'grid',
    show_sections: ['hero', 'projects', 'skills', 'timeline', 'certs'],
};

// Smart reverse-chronological date sorter (Latest on top)
const sortByLatestDate = <T extends { start_date?: string; end_date?: string; date?: string; year?: string }>(items: T[]): T[] => {
    const parseScore = (item: T) => {
        const raw = `${item.end_date || ''} ${item.start_date || ''} ${item.year || ''} ${item.date || ''}`.toLowerCase();
        if (raw.includes('present') || raw.includes('current') || raw.includes('now')) {
            return 999999;
        }
        const matches = raw.match(/\d{4}/g);
        if (matches && matches.length > 0) {
            return Math.max(...matches.map(m => parseInt(m, 10)));
        }
        return 0;
    };
    return [...items].sort((a, b) => parseScore(b) - parseScore(a));
};

export default function PortfolioDashboard({ portfolio, templates }: PortfolioDashboardProps) {
    const { auth } = usePage<PageProps>().props;
    const user = auth.user as any;
    const isBusiness = user?.account_type === 'business' || user?.is_business;

    const [activeTab, setActiveTab] = useState<'templates' | 'hero' | 'projects' | 'skills' | 'timeline'>('hero');
    const [mobileSubpage, setMobileSubpage] = useState<'hub' | 'hero' | 'skills' | 'timeline' | 'projects' | 'templates'>('hub');
    const [selectedTemplateId, setSelectedTemplateId] = useState<number | null>(portfolio?.template_id || null);

    const initialData = portfolio?.custom_data || {};
    const [selectedLayoutType, setSelectedLayoutType] = useState<'grid' | 'signature' | 'editorial'>(
        initialData.layout_type || 'grid'
    );

    const [heroStatement, setHeroStatement] = useState<string>(initialData.hero_statement || '');
    const [aboutUs, setAboutUs] = useState<string>(initialData.about_us || '');
    const [companyMission, setCompanyMission] = useState<string>(initialData.company_mission || '');
    const [companyVision, setCompanyVision] = useState<string>(initialData.company_vision || '');
    const [ctaText, setCtaText] = useState<string>(initialData.cta_text || '');
    const [ctaLink, setCtaLink] = useState<string>(initialData.cta_link || '');

    const [highlights, setHighlights] = useState<HighlightData[]>(
        Array.isArray(initialData.highlights) ? initialData.highlights : []
    );

    const [projects, setProjects] = useState<ProjectData[]>(Array.isArray(initialData.projects) ? initialData.projects.map((p: any) => ({
        ...p,
        challenge: p.challenge || p.description || '',
        process: p.process || '',
        result: p.result || '',
        gallery_images: p.gallery_images || []
    })) : []);

    const [skillsInput, setSkillsInput] = useState<string>(Array.isArray(initialData.skills) ? initialData.skills.join(', ') : '');
    const [skillProficiencies, setSkillProficiencies] = useState<SkillProficiencyData[]>(
        Array.isArray(initialData.skill_proficiencies) ? initialData.skill_proficiencies : []
    );
    const [languages, setLanguages] = useState<LanguageProficiencyData[]>(
        Array.isArray(initialData.languages) ? initialData.languages : []
    );

    const [experiences, setExperiences] = useState<ExperienceData[]>(
        Array.isArray(initialData.experiences) ? sortByLatestDate(initialData.experiences) : []
    );
    const [education, setEducation] = useState<EducationData[]>(
        Array.isArray(initialData.education) ? sortByLatestDate(initialData.education) : []
    );
    const [certifications, setCertifications] = useState<CertificationData[]>(
        Array.isArray(initialData.certifications) ? sortByLatestDate(initialData.certifications) : []
    );

    const [saving, setSaving] = useState(false);
    const [saved, setSaved] = useState(false);
    const [saveSuccessMessage, setSaveSuccessMessage] = useState('Your digital portfolio has been saved successfully and is immediately updated on your public profile!');
    const [error, setError] = useState('');
    const [copiedLink, setCopiedLink] = useState(false);
    const [showFloatingDock, setShowFloatingDock] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            if (typeof window !== 'undefined') {
                setShowFloatingDock(window.scrollY > 240);
            }
        };
        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    // Modals state
    const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
    const [editingProject, setEditingProject] = useState<ProjectData | null>(null);
    const [projectTagsInput, setProjectTagsInput] = useState('');

    const [isExpModalOpen, setIsExpModalOpen] = useState(false);
    const [editingExp, setEditingExp] = useState<ExperienceData | null>(null);

    const [isEduModalOpen, setIsEduModalOpen] = useState(false);
    const [editingEdu, setEditingEdu] = useState<EducationData | null>(null);

    const [isCertModalOpen, setIsCertModalOpen] = useState(false);
    const [editingCert, setEditingCert] = useState<CertificationData | null>(null);

    const [isHighlightModalOpen, setIsHighlightModalOpen] = useState(false);
    const [editingHighlight, setEditingHighlight] = useState<HighlightData | null>(null);

    const [isSkillProfModalOpen, setIsSkillProfModalOpen] = useState(false);
    const [editingSkillProf, setEditingSkillProf] = useState<SkillProficiencyData | null>(null);

    const [isLangModalOpen, setIsLangModalOpen] = useState(false);
    const [editingLang, setEditingLang] = useState<LanguageProficiencyData | null>(null);

    // Selected template object
    const currentTemplate = useMemo(() => {
        return templates.find(t => t.id === selectedTemplateId) || templates[0] || null;
    }, [templates, selectedTemplateId]);

    // Keep fresh reference for async saves and debounced autosave
    const latestStateRef = useRef({
        selectedTemplateId,
        selectedLayoutType,
        heroStatement,
        aboutUs,
        companyMission,
        companyVision,
        ctaText,
        ctaLink,
        highlights,
        projects,
        skillsInput,
        skillProficiencies,
        languages,
        experiences,
        education,
        certifications,
    });

    useEffect(() => {
        latestStateRef.current = {
            selectedTemplateId,
            selectedLayoutType,
            heroStatement,
            aboutUs,
            companyMission,
            companyVision,
            ctaText,
            ctaLink,
            highlights,
            projects,
            skillsInput,
            skillProficiencies,
            languages,
            experiences,
            education,
            certifications,
        };
    });

    // ── Save ─────────────────────────────────────────────────────────────────
    async function save(customOverrides?: Record<string, any>, successToastMessage?: string) {
        setSaving(true);
        setError('');
        try {
            const s = latestStateRef.current;
            const dataToSave = {
                layout_type: s.selectedLayoutType,
                hero_statement: s.heroStatement,
                about_us: s.aboutUs,
                company_mission: s.companyMission,
                company_vision: s.companyVision,
                cta_text: s.ctaText,
                cta_link: s.ctaLink,
                highlights: s.highlights,
                projects: s.projects,
                skills: s.skillsInput.split(',').map((item: string) => item.trim()).filter(Boolean),
                skill_proficiencies: s.skillProficiencies,
                languages: s.languages,
                experiences: sortByLatestDate(s.experiences),
                education: sortByLatestDate(s.education),
                certifications: sortByLatestDate(s.certifications),
                ...(customOverrides || {})
            };

            await axios.patch('/dashboard/portfolio', {
                template_id: customOverrides?.template_id ?? s.selectedTemplateId,
                custom_data: dataToSave,
            });
            setSaved(true);
            setSaveSuccessMessage(successToastMessage || 'Your digital portfolio has been saved successfully and is immediately updated on your public profile!');
            setTimeout(() => setSaved(false), 3500);
        } catch (err: any) {
            setError(err?.response?.data?.message || 'Failed to save portfolio.');
        } finally {
            setSaving(false);
        }
    }

    // ── Debounced background auto-save for text fields ───────────────────────
    const isInitialMount = useRef(true);
    const autosaveTimerRef = useRef<NodeJS.Timeout | null>(null);

    useEffect(() => {
        if (isInitialMount.current) {
            isInitialMount.current = false;
            return;
        }

        if (autosaveTimerRef.current) {
            clearTimeout(autosaveTimerRef.current);
        }

        autosaveTimerRef.current = setTimeout(() => {
            save(undefined, 'Changes saved automatically.');
        }, 1500);

        return () => {
            if (autosaveTimerRef.current) {
                clearTimeout(autosaveTimerRef.current);
            }
        };
    }, [heroStatement, aboutUs, companyMission, companyVision, ctaText, ctaLink, skillsInput]);

    const copyPublicUrl = () => {
        if (!user?.username) return;
        const url = `${window.location.origin}/p/${user.username}/portfolio`;
        navigator.clipboard.writeText(url);
        setCopiedLink(true);
        setTimeout(() => setCopiedLink(false), 2000);
    };

    const canPublish = user?.nfc_active || user?.system_role === 'admin';

    const navigateToMobileSubpage = (subpage: 'hub' | 'hero' | 'skills' | 'timeline' | 'projects' | 'templates') => {
        if (subpage !== 'hub') {
            if (subpage !== activeTab) {
                save(undefined, 'Section updated & changes saved.');
                setActiveTab(subpage);
            }
        }
        setMobileSubpage(subpage);
        if (typeof window !== 'undefined') {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    };

    const scrollToEditor = (tab?: 'templates' | 'hero' | 'projects' | 'skills' | 'timeline') => {
        if (tab) {
            if (tab !== activeTab) {
                // Auto-save changes made in current section on tab switch
                save(undefined, 'Section updated & changes saved.');
            }
            setActiveTab(tab);
            setMobileSubpage(tab);
        }
        if (typeof window !== 'undefined' && window.innerWidth < 1024) {
            setTimeout(() => {
                const target = document.getElementById('portfolio-tab-editor-container');
                if (target) {
                    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
            }, 80);
        }
    };

    return (
        <DashboardLayout title="Digital Portfolio">
            <Head title="Portfolio Editor — ArhiLikha" />

            <div className="space-y-8 max-w-7xl mx-auto">
                {/* ── HEADER BANNER ─────────────────────────────────────────── */}
                <div className="relative overflow-hidden rounded-3xl t-bg-card border t-border p-6 md:p-8 shadow-2xl">
                    <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 rounded-full bg-[#D4AF5A]/10 blur-3xl pointer-events-none" />
                    <div className="absolute bottom-0 left-1/3 -mb-20 w-80 h-80 rounded-full bg-emerald-600/10 blur-3xl pointer-events-none" />

                    <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                        <div>
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#D4AF5A]/10 border border-[#D4AF5A]/20 t-text-gold-label text-xs font-semibold mb-3">
                                <Sparkles className="w-3.5 h-3.5 text-[#D4AF5A]" />
                                {isBusiness ? 'Enterprise Showcase & Commercial Portfolio Studio' : 'Signature Digital Portfolio Studio'}
                            </div>
                            <h1 className="text-2xl md:text-3xl font-extrabold t-text-primary tracking-tight flex items-center gap-2.5">
                                <FolderOpen className="w-8 h-8 text-[#D4AF5A]" />
                                Digital <span className="bg-gradient-to-r from-[#D4AF5A] via-[#F4D58D] to-[#D4AF5A] bg-clip-text text-transparent">Portfolio Studio</span>
                            </h1>
                            <p className="t-text-on-dark-soft text-sm mt-1.5 max-w-2xl leading-relaxed">
                                Curate your signature projects, client case studies, verified credentials, and team milestones displayed to clients scanning your smart NFC card.
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                            {user?.username && (
                                <>
                                    <button
                                        type="button"
                                        onClick={copyPublicUrl}
                                        className="px-4 py-2.5 rounded-xl t-bg-subtle hover:t-bg-soft border t-border-faint t-text-primary text-xs font-bold transition-all flex items-center gap-2 hover:border-[#D4AF5A]/40 shadow-sm cursor-pointer"
                                    >
                                        {copiedLink ? (
                                            <>
                                                <Check className="w-4 h-4 text-emerald-400" />
                                                <span className="text-emerald-400">Link Copied!</span>
                                            </>
                                        ) : (
                                            <>
                                                <Copy className="w-4 h-4 text-[#D4AF5A]" />
                                                <span>Share Public URL</span>
                                            </>
                                        )}
                                    </button>

                                    <a
                                        href={`/p/${user.username}/portfolio`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="px-4 py-2.5 rounded-xl t-bg-subtle hover:t-bg-soft border t-border-faint t-text-primary text-xs font-bold transition-all flex items-center gap-2 hover:border-[#D4AF5A]/40 shadow-sm"
                                    >
                                        <ExternalLink className="w-4 h-4 text-[#D4AF5A]" />
                                        <span>View Live</span>
                                    </a>
                                </>
                            )}

                            {/* Auto-save Status & Quick Sync Badge */}
                            <div className="flex items-center gap-2 p-1.5 pl-3 pr-2 rounded-xl t-bg-subtle border t-border-faint text-xs backdrop-blur-sm shadow-sm">
                                <div className="flex items-center gap-2">
                                    {saving ? (
                                        <>
                                            <span className="inline-block animate-spin w-3 h-3 border-2 border-[#D4AF5A] border-t-transparent rounded-full" />
                                            <span className="text-[#D4AF5A] font-semibold text-xs">Saving...</span>
                                        </>
                                    ) : saved ? (
                                        <>
                                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                                            <span className="text-emerald-400 font-semibold text-xs">All Saved</span>
                                        </>
                                    ) : (
                                        <>
                                            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                                            <span className="t-text-secondary font-medium text-xs">Auto-Save Active</span>
                                        </>
                                    )}
                                </div>
                                <button
                                    type="button"
                                    onClick={() => save(undefined, 'Portfolio saved.')}
                                    disabled={saving}
                                    title="Click to force immediate save"
                                    className="p-1 rounded-lg bg-[#D4AF5A]/15 hover:bg-[#D4AF5A]/30 text-[#D4AF5A] transition-all cursor-pointer disabled:opacity-50 ml-1"
                                >
                                    <Save className="w-3.5 h-3.5" />
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* ── 4-METRIC KPI TELEMETRY STRIP ──────────────────────────── */}
                <div className="hidden md:grid md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {/* Metric 1: Display Layout */}
                    <div
                        onClick={() => scrollToEditor('templates')}
                        className={`rounded-2xl p-5 border cursor-pointer transition-all duration-200 relative overflow-hidden group ${activeTab === 'templates'
                            ? 't-bg-elevated border-[#D4AF5A] shadow-[0_0_25px_rgba(212,175,90,0.25)] ring-1 ring-[var(--color-gold)]/50'
                            : 't-bg-card t-hover-bg-elevated t-border hover:t-border-strong'
                            }`}
                    >
                        <div className="flex items-center justify-between mb-3">
                            <span className="text-xs font-bold tracking-wider uppercase t-text-on-dark-muted">Display Layout</span>
                            <div className="w-9 h-9 rounded-xl bg-[#D4AF5A]/15 border border-[#D4AF5A]/20 flex items-center justify-center text-[#D4AF5A]">
                                <LayoutGrid className="w-4 h-4" />
                            </div>
                        </div>
                        <div className="text-xl font-black t-text-primary tracking-tight mb-1 capitalize">
                            {selectedLayoutType} Style
                        </div>
                        <div className="text-xs t-text-secondary flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-[#D4AF5A]" />
                            <span>{selectedLayoutType === 'grid' ? 'Structured Grid' : selectedLayoutType === 'signature' ? 'Dynamic Masonry' : 'Cinematic Editorial'}</span>
                        </div>
                        <div className="absolute bottom-0 left-0 right-0 h-1 bg-[#D4AF5A]" />
                    </div>

                    {/* Metric 2: Featured Projects */}
                    <div
                        onClick={() => scrollToEditor('projects')}
                        className={`rounded-2xl p-5 border cursor-pointer transition-all duration-200 relative overflow-hidden group ${activeTab === 'projects'
                            ? 't-bg-elevated border-emerald-500 shadow-[0_0_25px_rgba(16,185,129,0.25)] ring-1 ring-emerald-500/50'
                            : 't-bg-card t-hover-bg-elevated t-border hover:t-border-strong'
                            }`}
                    >
                        <div className="flex items-center justify-between mb-3">
                            <span className="text-xs font-bold tracking-wider uppercase t-text-on-dark-muted">Project/s & Gallery</span>
                            <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                                <Layers className="w-4 h-4" />
                            </div>
                        </div>
                        <div className="text-3xl font-black t-text-primary tracking-tight mb-1">
                            {projects.length}
                        </div>
                        <div className="text-xs text-emerald-300/80">
                            {projects.reduce((acc, p) => acc + (p.gallery_images?.length || 0), 0)} gallery photos
                        </div>
                        <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-500 to-teal-500" />
                    </div>

                    {/* Metric 3: Key Stats & Credentials */}
                    <div
                        onClick={() => scrollToEditor(isBusiness ? 'hero' : 'timeline')}
                        className={`rounded-2xl p-5 border cursor-pointer transition-all duration-200 relative overflow-hidden group ${(activeTab === 'hero' || activeTab === 'timeline')
                            ? 't-bg-elevated border-cyan-500 shadow-[0_0_25px_rgba(6,182,212,0.25)] ring-1 ring-cyan-500/50'
                            : 't-bg-card t-hover-bg-elevated t-border hover:t-border-strong'
                            }`}
                    >
                        <div className="flex items-center justify-between mb-3">
                            <span className="text-xs font-bold tracking-wider uppercase t-text-on-dark-muted">
                                {isBusiness ? 'Metrics & Milestones' : 'Timeline & Certs'}
                            </span>
                            <div className="w-9 h-9 rounded-xl bg-cyan-500/15 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
                                <Award className="w-4 h-4" />
                            </div>
                        </div>
                        <div className="text-3xl font-black t-text-primary tracking-tight mb-1">
                            {isBusiness ? highlights.length : experiences.length + certifications.length}
                        </div>
                        <div className="text-xs text-cyan-300/80">
                            {isBusiness ? `${experiences.length} milestones logged` : `${certifications.length} verified badges`}
                        </div>
                        <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-cyan-500 to-blue-500" />
                    </div>

                    {/* Metric 4: Public Visibility */}
                    <div className="rounded-2xl p-5 border t-border t-bg-card relative overflow-hidden group hover:border-[#D4AF5A]/30 transition-all">
                        <div className="flex items-center justify-between mb-3">
                            <span className="text-xs font-bold tracking-wider uppercase t-text-on-dark-muted">Public Card Link</span>
                            <div className="w-9 h-9 rounded-xl bg-[#D4AF5A]/15 border border-[#D4AF5A]/20 flex items-center justify-center text-[#D4AF5A]">
                                <Globe className="w-4 h-4" />
                            </div>
                        </div>
                        <div className="text-base font-extrabold t-text-primary tracking-tight mb-1 flex items-center gap-2 mt-1">
                            {canPublish ? (
                                <>
                                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping inline-block" />
                                    <span className="text-emerald-400">Live & Published</span>
                                </>
                            ) : (
                                <>
                                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block" />
                                    <span className="text-amber-700 dark:text-amber-400 font-semibold">Preview Mode Only</span>
                                </>
                            )}
                        </div>
                        <div className="text-xs t-text-secondary truncate">
                            /p/{user?.username}/portfolio
                        </div>
                        <div className="absolute bottom-0 left-0 right-0 h-1 bg-[#D4AF5A]" />
                    </div>
                </div>

                {/* ── NOTIFICATIONS & WARNINGS ───────────────────────────────── */}
                {!canPublish && (
                    <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 text-amber-900 dark:text-amber-200 text-xs flex items-center gap-3 shadow-sm">
                        <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 flex-shrink-0" />
                        <div className="leading-relaxed">
                            <span className="font-bold text-amber-950 dark:text-amber-100">Preview Mode:</span> You can build, configure, and save your portfolio anytime. It will become publicly visible once you activate your NFC card or subscribe.
                        </div>
                    </div>
                )}

                {user?.parent_id && (
                    <div className="p-4 rounded-2xl bg-purple-50 dark:bg-[#7C3AED]/15 border border-purple-200 dark:border-[#7C3AED]/30 text-purple-900 dark:text-[#C4B5FD] text-xs flex items-center gap-3 shadow-sm">
                        <Building2 className="w-5 h-5 text-purple-600 dark:text-[#A78BFA] flex-shrink-0" />
                        <div className="leading-relaxed">
                            <span className="font-bold text-purple-950 dark:text-purple-100">Business Representative Account:</span> Your portfolio automatically synchronizes your representative bio with your parent organization's commercial projects and milestones.
                        </div>
                    </div>
                )}

                {error && (
                    <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 text-rose-900 dark:text-rose-300 text-xs flex items-center gap-3 shadow-sm">
                        <AlertTriangle className="w-5 h-5 text-rose-600 dark:text-rose-400 flex-shrink-0" />
                        <span className="font-semibold">{error}</span>
                    </div>
                )}

                {saved && (
                    <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 text-emerald-900 dark:text-emerald-300 text-xs flex items-center gap-3 shadow-sm">
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
                        <span className="font-semibold">{saveSuccessMessage}</span>
                    </div>
                )}

                {/* ── MAIN STUDIO CONTENT AREA ──── */}
                <div id="portfolio-tab-editor-container" className="space-y-6 scroll-mt-20">
                    {/* ── TABS NAVIGATION BAR (Desktop Only) ───────────────────────────── */}
                    <div className="hidden md:flex items-center gap-2 overflow-x-auto pb-2 border-b t-border">
                        <button
                            type="button"
                            onClick={() => scrollToEditor('hero')}
                            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${activeTab === 'hero'
                                ? 'bg-[#D4AF5A] text-[#0D0D0F] shadow-lg shadow-[#D4AF5A]/20'
                                : 't-text-secondary hover:t-text-primary hover:bg-white/5'
                                }`}
                        >
                            <Target className="w-4 h-4" />
                            <span>1. About & Story</span>
                        </button>

                        <button
                            type="button"
                            onClick={() => scrollToEditor('skills')}
                            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${activeTab === 'skills'
                                ? 'bg-[#D4AF5A] text-[#0D0D0F] shadow-lg shadow-[#D4AF5A]/20'
                                : 't-text-secondary hover:t-text-primary hover:bg-white/5'
                                }`}
                        >
                            <Sparkles className="w-4 h-4" />
                            <span>{isBusiness ? '2. Services & Capabilities' : '2. Skills & Capabilities'}</span>
                        </button>

                        <button
                            type="button"
                            onClick={() => scrollToEditor('timeline')}
                            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${activeTab === 'timeline'
                                ? 'bg-[#D4AF5A] text-[#0D0D0F] shadow-lg shadow-[#D4AF5A]/20'
                                : 't-text-secondary hover:t-text-primary hover:bg-white/5'
                                }`}
                        >
                            <Award className="w-4 h-4" />
                            <span>{isBusiness ? '3. Milestones & Credentials' : '3. Experience & Credentials'}</span>
                        </button>

                        <button
                            type="button"
                            onClick={() => scrollToEditor('projects')}
                            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${activeTab === 'projects'
                                ? 'bg-[#D4AF5A] text-[#0D0D0F] shadow-lg shadow-[#D4AF5A]/20'
                                : 't-text-secondary hover:t-text-primary hover:bg-white/5'
                                }`}
                        >
                            <Layers className="w-4 h-4" />
                            <span>4. Project/s & Gallery</span>
                            <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${activeTab === 'projects' ? 'bg-black/20 text-[#0D0D0F]' : 't-bg-soft t-text-on-dark-soft'}`}>
                                {projects.length}
                            </span>
                        </button>

                        <button
                            type="button"
                            onClick={() => scrollToEditor('templates')}
                            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${activeTab === 'templates'
                                ? 'bg-[#D4AF5A] text-[#0D0D0F] shadow-lg shadow-[#D4AF5A]/20'
                                : 't-text-secondary hover:t-text-primary hover:bg-white/5'
                                }`}
                        >
                            <LayoutGrid className="w-4 h-4" />
                            <span>5. Design & Layout</span>
                        </button>
                    </div>

                    {/* ── MOBILE EDITORIAL NAVIGATION HUB (Mobile Only) ────────────── */}
                    {mobileSubpage === 'hub' && (
                        <div className="block md:hidden space-y-4">
                            <div className="text-center py-2">
                                <h3 className="font-display text-lg font-extrabold t-text-primary tracking-tight">Portfolio Sections</h3>
                                <p className="text-xs t-text-secondary mt-0.5">Select a subpage below to edit content and deliverables</p>
                            </div>

                            <div className="space-y-3">
                                {/* Card 1: About & Story */}
                                <button
                                    type="button"
                                    onClick={() => navigateToMobileSubpage('hero')}
                                    className="w-full p-4 rounded-2xl t-bg-card border t-border hover:border-[#D4AF5A] transition-all flex items-center gap-3.5 text-left group shadow-sm active:scale-[0.99]"
                                >
                                    <div className="w-11 h-11 rounded-xl bg-[#D4AF5A]/15 border border-[#D4AF5A]/30 flex items-center justify-center text-[#D4AF5A] shrink-0">
                                        <Target className="w-5 h-5" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="text-xs font-bold uppercase tracking-wider t-text-primary mb-0.5 flex items-center justify-between">
                                            <span>1. About & Story</span>
                                            <span className="text-[10px] font-semibold text-[#D4AF5A] bg-[#D4AF5A]/10 px-2 py-0.5 rounded-full border border-[#D4AF5A]/20">
                                                {heroStatement || aboutUs ? 'Configured' : 'Draft'}
                                            </span>
                                        </div>
                                        <div className="text-[11px] t-text-muted truncate">
                                            {isBusiness ? 'Company narrative, mission, vision & leadership' : 'Personal bio, headline statement & core vision'}
                                        </div>
                                    </div>
                                    <ChevronRight className="w-4 h-4 t-text-muted group-hover:text-[#D4AF5A] transition-transform group-hover:translate-x-0.5 shrink-0" />
                                </button>

                                {/* Card 2: Services & Capabilities */}
                                <button
                                    type="button"
                                    onClick={() => navigateToMobileSubpage('skills')}
                                    className="w-full p-4 rounded-2xl t-bg-card border t-border hover:border-[#D4AF5A] transition-all flex items-center gap-3.5 text-left group shadow-sm active:scale-[0.99]"
                                >
                                    <div className="w-11 h-11 rounded-xl bg-[#D4AF5A]/15 border border-[#D4AF5A]/30 flex items-center justify-center text-[#D4AF5A] shrink-0">
                                        <Sparkles className="w-5 h-5" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="text-xs font-bold uppercase tracking-wider t-text-primary mb-0.5 flex items-center justify-between">
                                            <span>{isBusiness ? '2. Services & Capabilities' : '2. Skills & Capabilities'}</span>
                                            <span className="text-[10px] font-semibold text-[#D4AF5A] bg-[#D4AF5A]/10 px-2 py-0.5 rounded-full border border-[#D4AF5A]/20">
                                                {(skillsInput ? skillsInput.split(',').filter(Boolean).length : 0) + skillProficiencies.length} Disciplines
                                            </span>
                                        </div>
                                        <div className="text-[11px] t-text-muted truncate">
                                            {isBusiness ? 'Commercial disciplines, software mastery & depth' : 'Core disciplines, software tools & proficiencies'}
                                        </div>
                                    </div>
                                    <ChevronRight className="w-4 h-4 t-text-muted group-hover:text-[#D4AF5A] transition-transform group-hover:translate-x-0.5 shrink-0" />
                                </button>

                                {/* Card 3: Milestones & Credentials */}
                                <button
                                    type="button"
                                    onClick={() => navigateToMobileSubpage('timeline')}
                                    className="w-full p-4 rounded-2xl t-bg-card border t-border hover:border-[#D4AF5A] transition-all flex items-center gap-3.5 text-left group shadow-sm active:scale-[0.99]"
                                >
                                    <div className="w-11 h-11 rounded-xl bg-[#D4AF5A]/15 border border-[#D4AF5A]/30 flex items-center justify-center text-[#D4AF5A] shrink-0">
                                        <Award className="w-5 h-5" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="text-xs font-bold uppercase tracking-wider t-text-primary mb-0.5 flex items-center justify-between">
                                            <span>{isBusiness ? '3. Milestones & Credentials' : '3. Experience & Credentials'}</span>
                                            <span className="text-[10px] font-semibold text-[#D4AF5A] bg-[#D4AF5A]/10 px-2 py-0.5 rounded-full border border-[#D4AF5A]/20">
                                                {experiences.length + certifications.length} Milestones
                                            </span>
                                        </div>
                                        <div className="text-[11px] t-text-muted truncate">
                                            {isBusiness ? 'Company timeline, verified licenses & certifications' : 'Career timeline, education & accreditations'}
                                        </div>
                                    </div>
                                    <ChevronRight className="w-4 h-4 t-text-muted group-hover:text-[#D4AF5A] transition-transform group-hover:translate-x-0.5 shrink-0" />
                                </button>

                                {/* Card 4: Project/s & Gallery */}
                                <button
                                    type="button"
                                    onClick={() => navigateToMobileSubpage('projects')}
                                    className="w-full p-4 rounded-2xl t-bg-card border t-border hover:border-[#D4AF5A] transition-all flex items-center gap-3.5 text-left group shadow-sm active:scale-[0.99]"
                                >
                                    <div className="w-11 h-11 rounded-xl bg-[#D4AF5A]/15 border border-[#D4AF5A]/30 flex items-center justify-center text-[#D4AF5A] shrink-0">
                                        <Layers className="w-5 h-5" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="text-xs font-bold uppercase tracking-wider t-text-primary mb-0.5 flex items-center justify-between">
                                            <span>4. Project/s & Gallery</span>
                                            <span className="text-[10px] font-semibold text-[#D4AF5A] bg-[#D4AF5A]/10 px-2 py-0.5 rounded-full border border-[#D4AF5A]/20">
                                                {projects.length} {projects.length === 1 ? 'Project' : 'Projects'}
                                            </span>
                                        </div>
                                        <div className="text-[11px] t-text-muted truncate">
                                            Signature case studies, visual gallery & deliverables
                                        </div>
                                    </div>
                                    <ChevronRight className="w-4 h-4 t-text-muted group-hover:text-[#D4AF5A] transition-transform group-hover:translate-x-0.5 shrink-0" />
                                </button>

                                {/* Card 5: Design & Layout */}
                                <button
                                    type="button"
                                    onClick={() => navigateToMobileSubpage('templates')}
                                    className="w-full p-4 rounded-2xl t-bg-card border t-border hover:border-[#D4AF5A] transition-all flex items-center gap-3.5 text-left group shadow-sm active:scale-[0.99]"
                                >
                                    <div className="w-11 h-11 rounded-xl bg-[#D4AF5A]/15 border border-[#D4AF5A]/30 flex items-center justify-center text-[#D4AF5A] shrink-0">
                                        <LayoutGrid className="w-5 h-5" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="text-xs font-bold uppercase tracking-wider t-text-primary mb-0.5 flex items-center justify-between">
                                            <span>5. Design & Layout</span>
                                            <span className="text-[10px] font-semibold text-[#D4AF5A] bg-[#D4AF5A]/10 px-2 py-0.5 rounded-full border border-[#D4AF5A]/20 capitalize">
                                                {selectedLayoutType}
                                            </span>
                                        </div>
                                        <div className="text-[11px] t-text-muted truncate">
                                            Select portfolio template, typography & presentation style
                                        </div>
                                    </div>
                                    <ChevronRight className="w-4 h-4 t-text-muted group-hover:text-[#D4AF5A] transition-transform group-hover:translate-x-0.5 shrink-0" />
                                </button>
                            </div>
                        </div>
                    )}

                    {/* ── STICKY TOP SUBPAGE PILL (Mobile Only when inside a subpage) ─ */}
                    {mobileSubpage !== 'hub' && (
                        <div className="block md:hidden sticky top-2 z-30 mb-5">
                            <div className="p-2 rounded-2xl t-bg-surface/95 border border-[#D4AF5A]/35 backdrop-blur-xl shadow-lg flex items-center justify-between gap-2">
                                <button
                                    type="button"
                                    onClick={() => navigateToMobileSubpage('hub')}
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-black/10 dark:bg-white/10 text-xs font-bold t-text-primary hover:bg-[#D4AF5A]/20 transition cursor-pointer"
                                >
                                    <ArrowLeft className="w-3.5 h-3.5 text-[#D4AF5A]" />
                                    <span>Overview</span>
                                </button>

                                <div className="text-xs font-extrabold uppercase tracking-wider t-text-primary text-center truncate px-2">
                                    {mobileSubpage === 'hero' && '1. About & Story'}
                                    {mobileSubpage === 'skills' && (isBusiness ? '2. Services & Capabilities' : '2. Skills & Capabilities')}
                                    {mobileSubpage === 'timeline' && (isBusiness ? '3. Milestones & Credentials' : '3. Experience & Credentials')}
                                    {mobileSubpage === 'projects' && '4. Project/s & Gallery'}
                                    {mobileSubpage === 'templates' && '5. Design & Layout'}
                                </div>

                                <button
                                    type="button"
                                    onClick={() => save(undefined, 'Section changes saved.')}
                                    disabled={saving}
                                    className="p-1.5 rounded-xl bg-[#D4AF5A]/20 text-[#D4AF5A] hover:bg-[#D4AF5A]/30 transition disabled:opacity-50 cursor-pointer"
                                    title="Save changes"
                                >
                                    <Save className="w-3.5 h-3.5" />
                                </button>
                            </div>
                        </div>
                    )}

                    {/* ── TAB CONTENT WRAPPER (Hidden on mobile if on Hub, shown on desktop or when subpage active) ── */}
                    <div className={mobileSubpage === 'hub' ? 'hidden md:block space-y-6' : 'block space-y-6'}>

                    {/* ── TAB 1: DISPLAY LAYOUT SELECTOR ───────────────── */}
                    {activeTab === 'templates' && (
                        <div className="space-y-6 animate-in fade-in duration-200">
                            <div>
                                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#D4AF5A]/10 border border-[#D4AF5A]/25 t-text-gold-label text-xs font-bold mb-2">
                                    <Sparkles className="w-3.5 h-3.5 text-[#D4AF5A]" />
                                    Portfolio Presentation Style
                                </div>
                                <h2 className="text-xl font-extrabold t-text-primary tracking-tight">Choose Your Display Layout</h2>
                                <p className="text-xs t-text-on-dark-muted mt-1 leading-relaxed">
                                    Choose how your projects and case studies are rendered to visitors. You can switch between styles at any time.
                                </p>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                {/* Layout 1: Grid */}
                                <div
                                    onClick={() => {
                                        setSelectedLayoutType('grid');
                                        save({ layout_type: 'grid' }, 'Grid layout applied & saved.');
                                    }}
                                    role="button"
                                    tabIndex={0}
                                    className={`rounded-2xl border transition-all duration-300 overflow-hidden cursor-pointer group text-left relative ${selectedLayoutType === 'grid'
                                        ? 't-bg-elevated border-[#D4AF5A] shadow-[0_0_30px_rgba(212,175,90,0.22)] ring-2 ring-[#D4AF5A]/50 -translate-y-1'
                                        : 't-bg-card t-hover-bg-elevated t-border hover:t-border-strong hover:-translate-y-0.5'
                                        }`}
                                >
                                    {/* Wireframe Preview for Grid */}
                                    <div className="h-44 p-4 flex flex-col justify-between border-b t-border-faint relative overflow-hidden bg-[#111114]">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-2">
                                                <div className="w-3 h-3 rounded-full bg-[#D4AF5A]" />
                                                <div className="w-16 h-2 bg-white/20 rounded-full" />
                                            </div>
                                            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-white/10 text-white/70">Grid</span>
                                        </div>

                                        {/* Structured 2x2 Grid */}
                                        <div className="grid grid-cols-2 gap-2 my-auto">
                                            <div className="h-12 rounded-lg border border-[#D4AF5A]/30 bg-[#D4AF5A]/10 p-2 flex flex-col justify-end">
                                                <div className="w-8 h-1.5 bg-[#D4AF5A]/60 rounded-full mb-1" />
                                                <div className="w-12 h-1 bg-white/30 rounded-full" />
                                            </div>
                                            <div className="h-12 rounded-lg border border-[#D4AF5A]/30 bg-[#D4AF5A]/10 p-2 flex flex-col justify-end">
                                                <div className="w-10 h-1.5 bg-[#D4AF5A]/60 rounded-full mb-1" />
                                                <div className="w-8 h-1 bg-white/30 rounded-full" />
                                            </div>
                                            <div className="h-12 rounded-lg border border-[#D4AF5A]/30 bg-[#D4AF5A]/10 p-2 flex flex-col justify-end">
                                                <div className="w-11 h-1.5 bg-[#D4AF5A]/60 rounded-full mb-1" />
                                                <div className="w-10 h-1 bg-white/30 rounded-full" />
                                            </div>
                                            <div className="h-12 rounded-lg border border-[#D4AF5A]/30 bg-[#D4AF5A]/10 p-2 flex flex-col justify-end">
                                                <div className="w-7 h-1.5 bg-[#D4AF5A]/60 rounded-full mb-1" />
                                                <div className="w-12 h-1 bg-white/30 rounded-full" />
                                            </div>
                                        </div>

                                        <div className="h-1 rounded-full w-full bg-gradient-to-r from-[#D4AF5A] to-transparent" />
                                    </div>

                                    <div className="p-5">
                                        <div className="flex items-center justify-between gap-2 mb-1.5">
                                            <h3 className="font-extrabold text-base t-text-primary group-hover:t-text-gold-label transition-colors flex items-center gap-2">
                                                <LayoutGrid className="w-4 h-4 text-[#D4AF5A]" />
                                                Grid
                                            </h3>
                                            {selectedLayoutType === 'grid' && (
                                                <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-[#D4AF5A]/20 t-text-gold-label border border-[#D4AF5A]/40">
                                                    Active
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-xs t-text-on-dark-muted line-clamp-3 mb-3 leading-relaxed">
                                            Clean, structured multi-column card grid with project thumbnails, client tags, and key performance metrics.
                                        </p>
                                        <div className="flex items-center gap-2 text-[10px] font-mono t-text-on-dark-muted pt-2 border-t t-border-faint">
                                            <span>Recommended for Multi-Disciplinary Portfolios</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Layout 2: Signature */}
                                <div
                                    onClick={() => {
                                        setSelectedLayoutType('signature');
                                        save({ layout_type: 'signature' }, 'Signature layout applied & saved.');
                                    }}
                                    role="button"
                                    tabIndex={0}
                                    className={`rounded-2xl border transition-all duration-300 overflow-hidden cursor-pointer group text-left relative ${selectedLayoutType === 'signature'
                                        ? 't-bg-elevated border-[#D4AF5A] shadow-[0_0_30px_rgba(212,175,90,0.22)] ring-2 ring-[#D4AF5A]/50 -translate-y-1'
                                        : 't-bg-card t-hover-bg-elevated t-border hover:t-border-strong hover:-translate-y-0.5'
                                        }`}
                                >
                                    {/* Wireframe Preview for Signature Masonry */}
                                    <div className="h-44 p-4 flex flex-col justify-between border-b t-border-faint relative overflow-hidden bg-[#111114]">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-2">
                                                <div className="w-3 h-3 rounded-full bg-[#D4AF5A]" />
                                                <div className="w-20 h-2 bg-white/20 rounded-full" />
                                            </div>
                                            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-white/10 text-white/70">Signature</span>
                                        </div>

                                        {/* Dynamic Masonry Wireframe */}
                                        <div className="grid grid-cols-2 gap-2 my-auto items-start">
                                            <div className="space-y-2">
                                                <div className="h-16 rounded-lg border border-[#D4AF5A]/30 bg-[#D4AF5A]/15 p-2 flex flex-col justify-end">
                                                    <div className="w-10 h-1.5 bg-[#D4AF5A] rounded-full mb-1" />
                                                    <div className="w-8 h-1 bg-white/40 rounded-full" />
                                                </div>
                                                <div className="h-8 rounded-lg border border-white/10 bg-white/5" />
                                            </div>
                                            <div className="space-y-2">
                                                <div className="h-9 rounded-lg border border-white/10 bg-white/5" />
                                                <div className="h-15 rounded-lg border border-[#D4AF5A]/30 bg-[#D4AF5A]/15 p-2 flex flex-col justify-end">
                                                    <div className="w-12 h-1.5 bg-[#D4AF5A] rounded-full mb-1" />
                                                    <div className="w-6 h-1 bg-white/40 rounded-full" />
                                                </div>
                                            </div>
                                        </div>

                                        <div className="h-1 rounded-full w-full bg-gradient-to-r from-[#D4AF5A] via-[#F4D58D] to-transparent" />
                                    </div>

                                    <div className="p-5">
                                        <div className="flex items-center justify-between gap-2 mb-1.5">
                                            <h3 className="font-extrabold text-base t-text-primary group-hover:t-text-gold-label transition-colors flex items-center gap-2">
                                                <Sparkles className="w-4 h-4 text-[#D4AF5A]" />
                                                Signature
                                            </h3>
                                            {selectedLayoutType === 'signature' && (
                                                <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-[#D4AF5A]/20 t-text-gold-label border border-[#D4AF5A]/40">
                                                    Active
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-xs t-text-on-dark-muted line-clamp-3 mb-3 leading-relaxed">
                                            High-impact dynamic masonry layout with organic vertical flow, prominent hero cards, and editorial elegance.
                                        </p>
                                        <div className="flex items-center gap-2 text-[10px] font-mono t-text-on-dark-muted pt-2 border-t t-border-faint">
                                            <span>Ideal for Architects, Designers & Creative Directors</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Layout 3: Editorial */}
                                <div
                                    onClick={() => {
                                        setSelectedLayoutType('editorial');
                                        save({ layout_type: 'editorial' }, 'Editorial layout applied & saved.');
                                    }}
                                    role="button"
                                    tabIndex={0}
                                    className={`rounded-2xl border transition-all duration-300 overflow-hidden cursor-pointer group text-left relative ${selectedLayoutType === 'editorial'
                                        ? 't-bg-elevated border-[#D4AF5A] shadow-[0_0_30px_rgba(212,175,90,0.22)] ring-2 ring-[#D4AF5A]/50 -translate-y-1'
                                        : 't-bg-card t-hover-bg-elevated t-border hover:t-border-strong hover:-translate-y-0.5'
                                        }`}
                                >
                                    {/* Wireframe Preview for Editorial */}
                                    <div className="h-44 p-4 flex flex-col justify-between border-b t-border-faint relative overflow-hidden bg-[#111114]">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-2">
                                                <div className="w-3 h-3 rounded-full bg-[#D4AF5A]" />
                                                <div className="w-18 h-2 bg-white/20 rounded-full" />
                                            </div>
                                            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-white/10 text-white/70">Editorial</span>
                                        </div>

                                        {/* Full-width Editorial Strips */}
                                        <div className="space-y-2.5 my-auto">
                                            <div className="h-11 rounded-lg border border-[#D4AF5A]/40 bg-gradient-to-r from-[#D4AF5A]/20 to-black/40 p-2 flex items-center justify-between">
                                                <div className="w-20 h-2 bg-white/80 rounded-full" />
                                                <div className="w-10 h-3 rounded-full bg-[#D4AF5A]/30 border border-[#D4AF5A]/50" />
                                            </div>
                                            <div className="h-11 rounded-lg border border-[#D4AF5A]/40 bg-gradient-to-r from-[#D4AF5A]/20 to-black/40 p-2 flex items-center justify-between">
                                                <div className="w-24 h-2 bg-white/80 rounded-full" />
                                                <div className="w-10 h-3 rounded-full bg-[#D4AF5A]/30 border border-[#D4AF5A]/50" />
                                            </div>
                                        </div>

                                        <div className="h-1 rounded-full w-full bg-gradient-to-r from-[#D4AF5A] to-transparent" />
                                    </div>

                                    <div className="p-5">
                                        <div className="flex items-center justify-between gap-2 mb-1.5">
                                            <h3 className="font-extrabold text-base t-text-primary group-hover:t-text-gold-label transition-colors flex items-center gap-2">
                                                <Rows3 className="w-4 h-4 text-[#D4AF5A]" />
                                                Editorial
                                            </h3>
                                            {selectedLayoutType === 'editorial' && (
                                                <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-[#D4AF5A]/20 t-text-gold-label border border-[#D4AF5A]/40">
                                                    Active
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-xs t-text-on-dark-muted line-clamp-3 mb-3 leading-relaxed">
                                            Full-width cinematic storytelling strips with large imagery, client impact metrics, and story focus.
                                        </p>
                                        <div className="flex items-center gap-2 text-[10px] font-mono t-text-on-dark-muted pt-2 border-t t-border-faint">
                                            <span>Best for Flagship Projects & High-Value Case Studies</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* ── TAB 2: HERO & GATEWAY ─────────────────────────── */}
                    {activeTab === 'hero' && (
                        <div className="space-y-6 animate-in fade-in duration-200 t-bg-card p-6 rounded-3xl border t-border">
                            <div>
                                <h2 className="text-lg font-bold t-text-primary">Hero & Call to Action</h2>
                                <p className="text-xs t-text-on-dark-muted">
                                    Craft your primary elevator pitch and direct conversion gateway.
                                </p>
                            </div>

                            <div className="space-y-4">
                                <div>
                                    <label className="block text-xs font-bold t-text-on-dark-soft uppercase tracking-wider mb-2">
                                        Hero Statement (The Hook) <span className="text-[#D4AF5A]">*</span>
                                    </label>
                                    <textarea
                                        value={heroStatement}
                                        onChange={e => setHeroStatement(e.target.value)}
                                        rows={3}
                                        placeholder={isBusiness ? "e.g. Building sustainable architectural landmarks and commercial spaces across the Philippines since 2014." : "e.g. Hi, I'm Alex. I craft bespoke visual identities and high-converting web applications."}
                                        className="w-full t-bg-surface t-text-primary text-xs rounded-xl p-4 border t-border focus:border-[#D4AF5A] focus:outline-none focus:ring-1 focus:ring-[#D4AF5A] transition-all placeholder:t-text-muted leading-relaxed"
                                    />
                                    <p className="text-[11px] t-text-on-dark-muted mt-1.5">
                                        A punchy 1-to-2 sentence headline that immediately conveys your value proposition.
                                    </p>
                                </div>

                                {/* Story, Mission & Vision Section (Business & Individual) */}
                                <div className="p-5 rounded-2xl t-bg-surface border t-border space-y-4">
                                    <div className="flex items-center gap-2 t-text-gold-label font-bold text-xs uppercase tracking-wider">
                                        {isBusiness ? <Building2 className="w-4 h-4 text-[#D4AF5A]" /> : <User className="w-4 h-4 text-[#D4AF5A]" />}
                                        <span>{isBusiness ? 'Company Story, Mission & Vision' : 'Personal Story, Philosophy & Vision'}</span>
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold t-text-on-dark-soft mb-1.5">
                                            {isBusiness ? 'About Our Firm / Company Overview' : 'Personal Bio & Professional Story'}
                                        </label>
                                        <textarea
                                            value={aboutUs}
                                            onChange={e => setAboutUs(e.target.value)}
                                            rows={4}
                                            placeholder={isBusiness ? "Share your firm's foundation, expertise, and what sets your multidisciplinary team apart..." : "Share your creative journey, background, design philosophy, and what drives your work..."}
                                            className="w-full t-bg-card t-text-primary text-xs rounded-xl p-3 border t-border focus:border-[#D4AF5A] focus:outline-none transition-all placeholder:t-text-muted leading-relaxed"
                                        />
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-xs font-bold t-text-on-dark-soft mb-1.5 flex items-center gap-1.5">
                                                <Target className="w-3.5 h-3.5 text-[#D4AF5A]" />
                                                <span>{isBusiness ? 'Mission Statement' : 'Creative Philosophy / Personal Mission'}</span>
                                            </label>
                                            <textarea
                                                value={companyMission}
                                                onChange={e => setCompanyMission(e.target.value)}
                                                rows={3}
                                                placeholder={isBusiness ? "e.g. To deliver innovative, sustainable, and reliable construction & design solutions..." : "e.g. To craft intuitive, high-impact digital experiences that empower businesses to scale..."}
                                                className="w-full t-bg-card t-text-primary text-xs rounded-xl p-3 border t-border focus:border-[#D4AF5A] focus:outline-none transition-all placeholder:t-text-muted"
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-xs font-bold t-text-on-dark-soft mb-1.5 flex items-center gap-1.5">
                                                <Eye className="w-3.5 h-3.5 text-[#D4AF5A]" />
                                                <span>{isBusiness ? 'Vision Statement' : 'Career Vision & Aspirations'}</span>
                                            </label>
                                            <textarea
                                                value={companyVision}
                                                onChange={e => setCompanyVision(e.target.value)}
                                                rows={3}
                                                placeholder={isBusiness ? "e.g. To be the premier architectural and engineering partner recognized nationwide." : "e.g. To lead transformative creative initiatives and pioneer accessible design systems."}
                                                className="w-full t-bg-card t-text-primary text-xs rounded-xl p-3 border t-border focus:border-[#D4AF5A] focus:outline-none transition-all placeholder:t-text-muted"
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* Primary CTA Button */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                                    <div>
                                        <label className="block text-xs font-bold t-text-on-dark-soft uppercase tracking-wider mb-2">
                                            Primary CTA Button Text
                                        </label>
                                        <input
                                            type="text"
                                            value={ctaText}
                                            onChange={e => setCtaText(e.target.value)}
                                            placeholder="e.g. Request a Quote / Book Consultation"
                                            className="w-full t-bg-surface t-text-primary text-xs rounded-xl px-4 py-3 border t-border focus:border-[#D4AF5A] focus:outline-none transition-all placeholder:t-text-muted"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold t-text-on-dark-soft uppercase tracking-wider mb-2">
                                            Primary CTA Target Link
                                        </label>
                                        <input
                                            type="text"
                                            value={ctaLink}
                                            onChange={e => setCtaLink(e.target.value)}
                                            placeholder="e.g. /p/yourusername or https://calendly.com/..."
                                            className="w-full t-bg-surface t-text-primary text-xs rounded-xl px-4 py-3 border t-border focus:border-[#D4AF5A] focus:outline-none transition-all placeholder:t-text-muted"
                                        />
                                    </div>
                                </div>

                                {/* Key Highlights / Statistics (Business & Individual) */}
                                <div className="pt-6 border-t t-border space-y-4">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <h3 className="text-sm font-bold t-text-primary">{isBusiness ? 'Key Business Highlights & Statistics' : 'Key Highlights & Career Stats'}</h3>
                                            <p className="text-xs t-text-on-dark-muted">{isBusiness ? 'Add numerical proof points to build credibility (e.g. "10+ Years", "250+ Projects", "99% Retention").' : 'Add career proof points and milestones (e.g. "8+ Years Experience", "40+ Projects Delivered", "10+ Design Awards").'}</p>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setEditingHighlight({ id: uuidv4(), label: '', value: '' });
                                                setIsHighlightModalOpen(true);
                                            }}
                                            className="px-3 py-1.5 rounded-xl bg-[#D4AF5A]/15 hover:bg-[#D4AF5A]/25 t-text-gold-label border border-[#D4AF5A]/30 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
                                        >
                                            <Plus className="w-3.5 h-3.5" />
                                            <span>Add Stat</span>
                                        </button>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                                        {highlights.map((h) => (
                                            <div
                                                key={h.id}
                                                onClick={() => {
                                                    setEditingHighlight({ ...h });
                                                    setIsHighlightModalOpen(true);
                                                }}
                                                className="p-4 rounded-2xl t-bg-surface border t-border hover:border-[#D4AF5A]/40 t-hover-bg-card transition-all cursor-pointer flex items-center justify-between gap-3 group"
                                            >
                                                <div>
                                                    <div className="text-xl font-black text-emerald-400">{h.value}</div>
                                                    <div className="text-xs font-bold t-text-on-dark-soft uppercase tracking-wider">{h.label}</div>
                                                </div>
                                                <div className="flex items-center gap-1" onClick={e => e.stopPropagation()}>
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            setEditingHighlight({ ...h });
                                                            setIsHighlightModalOpen(true);
                                                        }}
                                                        className="p-1.5 rounded-lg t-text-on-dark-muted hover:t-text-primary"
                                                    >
                                                        <Edit3 className="w-3.5 h-3.5" />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            const updated = highlights.filter(x => x.id !== h.id);
                                                            setHighlights(updated);
                                                            save({ highlights: updated }, 'Stat removed & portfolio saved.');
                                                        }}
                                                        className="p-1.5 rounded-lg t-text-on-dark-faint hover:text-rose-400"
                                                    >
                                                        <Trash2 className="w-3.5 h-3.5" />
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* ── TAB 3: PROJECTS & GALLERY ─────────────────────── */}
                    {activeTab === 'projects' && (
                        <div className="space-y-5 animate-in fade-in duration-200">
                            <div className="flex items-center justify-between">
                                <div>
                                    <h2 className="text-lg font-bold t-text-primary">
                                        {isBusiness ? 'Commercial Projects & Case Studies' : 'Selected Works & Case Studies'}
                                    </h2>
                                    <p className="text-xs t-text-on-dark-muted">
                                        Click any project card to edit its details, challenge, process, outcome, and gallery images.
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setEditingProject({
                                            id: uuidv4(),
                                            title: '',
                                            subtitle: '',
                                            client_name: '',
                                            challenge: '',
                                            process: '',
                                            result: '',
                                            image: '',
                                            gallery_images: [],
                                            link: '',
                                            tags: []
                                        });
                                        setProjectTagsInput('');
                                        setIsProjectModalOpen(true);
                                    }}
                                    className="px-4 py-2 rounded-xl bg-[#D4AF5A] hover:bg-[#F4D58D] text-[#0D0D0F] text-xs font-bold transition-all flex items-center gap-1.5 shadow-lg shadow-[#D4AF5A]/20 cursor-pointer"
                                >
                                    <Plus className="w-4 h-4" />
                                    <span>Add Project</span>
                                </button>
                            </div>

                            {projects.length === 0 ? (
                                <div className="text-center py-16 t-bg-card rounded-3xl border t-border p-8">
                                    <Layers className="w-12 h-12 text-[#D4AF5A] mx-auto mb-3" />
                                    <h3 className="text-base font-bold t-text-primary mb-1">No Projects Added Yet</h3>
                                    <p className="text-xs t-text-on-dark-muted max-w-sm mx-auto mb-5">
                                        Add your top design, architecture, or engineering case studies to demonstrate real-world impact.
                                    </p>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setEditingProject({
                                                id: uuidv4(),
                                                title: '',
                                                subtitle: '',
                                                client_name: '',
                                                challenge: '',
                                                process: '',
                                                result: '',
                                                image: '',
                                                gallery_images: [],
                                                link: '',
                                                tags: []
                                            });
                                            setProjectTagsInput('');
                                            setIsProjectModalOpen(true);
                                        }}
                                        className="px-4 py-2 rounded-xl bg-[#D4AF5A] hover:bg-[#F4D58D] text-[#0D0D0F] text-xs font-bold transition-all inline-flex items-center gap-2 cursor-pointer shadow-lg shadow-[#D4AF5A]/20"
                                    >
                                        <Plus className="w-4 h-4" />
                                        <span>Create First Project</span>
                                    </button>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {projects.map((p, index) => (
                                        <div
                                            key={p.id}
                                            onClick={() => {
                                                setEditingProject({ ...p, gallery_images: p.gallery_images || [] });
                                                setProjectTagsInput(p.tags?.join(', ') || '');
                                                setIsProjectModalOpen(true);
                                            }}
                                            role="button"
                                            tabIndex={0}
                                            className="p-4 rounded-2xl t-bg-card t-hover-bg-elevated border t-border hover:border-[#D4AF5A]/40 transition-all cursor-pointer flex flex-col justify-between group relative overflow-hidden text-left"
                                        >
                                            <div className="flex items-start gap-4 mb-3">
                                                {/* Cover Thumbnail */}
                                                <div className="w-20 h-20 rounded-xl t-bg-overlay border t-border-faint overflow-hidden flex-shrink-0 relative">
                                                    {p.image ? (
                                                        <img src={p.image} alt={p.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                                                    ) : (
                                                        <div className="w-full h-full flex items-center justify-center t-text-on-dark-faint">
                                                            <Layers className="w-6 h-6" />
                                                        </div>
                                                    )}
                                                </div>

                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center justify-between gap-2">
                                                        <h4 className="font-extrabold text-sm t-text-primary group-hover:t-text-gold-label transition-colors truncate">
                                                            {p.title || 'Untitled Project'}
                                                        </h4>
                                                        <ChevronRight className="w-4 h-4 t-text-on-dark-faint group-hover:text-[#D4AF5A] group-hover:translate-x-0.5 transition-all flex-shrink-0" />
                                                    </div>

                                                    <p className="text-xs t-text-on-dark-muted truncate mt-0.5">
                                                        {p.subtitle || 'No subtitle provided'}
                                                    </p>

                                                    {p.client_name && (
                                                        <div className="text-[11px] font-semibold text-[#D4AF5A] mt-1">
                                                            Client: {p.client_name}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Tags & Action Dock */}
                                            <div className="flex items-center justify-between gap-2 pt-3 border-t t-border text-xs" onClick={e => e.stopPropagation()}>
                                                <div className="flex items-center gap-1.5 overflow-hidden">
                                                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-md t-bg-subtle t-text-on-dark-muted border t-border-faint">
                                                        {p.gallery_images?.length || 0} photos
                                                    </span>
                                                    {p.tags?.slice(0, 2).map((t, i) => (
                                                        <span key={i} className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-[#D4AF5A]/10 t-text-gold-label border border-[#D4AF5A]/20 truncate">
                                                            {t}
                                                        </span>
                                                    ))}
                                                </div>

                                                <div className="flex items-center gap-1">
                                                    {/* Reorder Buttons */}
                                                    <button
                                                        type="button"
                                                        disabled={index === 0}
                                                        onClick={() => {
                                                            const arr = [...projects];
                                                            [arr[index - 1], arr[index]] = [arr[index], arr[index - 1]];
                                                            setProjects(arr);
                                                            save({ projects: arr }, 'Project order updated & saved.');
                                                        }}
                                                        className="p-1 rounded t-text-on-dark-faint hover:t-text-primary disabled:opacity-20"
                                                        title="Move up"
                                                    >
                                                        ▲
                                                    </button>
                                                    <button
                                                        type="button"
                                                        disabled={index === projects.length - 1}
                                                        onClick={() => {
                                                            const arr = [...projects];
                                                            [arr[index + 1], arr[index]] = [arr[index], arr[index + 1]];
                                                            setProjects(arr);
                                                            save({ projects: arr }, 'Project order updated & saved.');
                                                        }}
                                                        className="p-1 rounded t-text-on-dark-faint hover:t-text-primary disabled:opacity-20"
                                                        title="Move down"
                                                    >
                                                        ▼
                                                    </button>

                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            setEditingProject({ ...p, gallery_images: p.gallery_images || [] });
                                                            setProjectTagsInput(p.tags?.join(', ') || '');
                                                            setIsProjectModalOpen(true);
                                                        }}
                                                        className="p-1.5 rounded-lg t-text-on-dark-muted hover:t-text-primary hover:t-bg-soft transition-colors"
                                                        title="Edit Project"
                                                    >
                                                        <Edit3 className="w-3.5 h-3.5" />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            const updated = projects.filter(x => x.id !== p.id);
                                                            setProjects(updated);
                                                            save({ projects: updated }, 'Project deleted & portfolio saved.');
                                                        }}
                                                        className="p-1.5 rounded-lg t-text-on-dark-faint hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                                                        title="Delete Project"
                                                    >
                                                        <Trash2 className="w-3.5 h-3.5" />
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {/* ── TAB 3: SERVICES & CAPABILITIES / SKILLS & LANGUAGES ────────── */}
                    {activeTab === 'skills' && (
                        <div className="space-y-8 animate-in fade-in duration-200">
                            {/* Section A: Technical Stack & Software Proficiency Graphs */}
                            <div className="t-bg-card p-6 rounded-3xl border t-border space-y-6">
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <Sparkles className="w-4 h-4 text-[#D4AF5A]" />
                                            <h2 className="text-base font-extrabold t-text-primary">
                                                {isBusiness ? 'Technical Tools & Specialized Software' : 'Technical Stack & Software Proficiency Graphs'}
                                            </h2>
                                        </div>
                                        <p className="text-xs t-text-on-dark-muted mt-0.5">
                                            Showcase your mastery in CAD, BIM, 3D rendering, or engineering tools with animated visual progress bars.
                                        </p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setEditingSkillProf({
                                                id: uuidv4(),
                                                name: '',
                                                level: 85,
                                                category: 'Core Tools'
                                            });
                                            setIsSkillProfModalOpen(true);
                                        }}
                                        className="px-3.5 py-2 rounded-xl bg-[#D4AF5A] hover:bg-[#F4D58D] text-[#0D0D0F] text-xs font-bold transition-all flex items-center gap-1.5 shadow-md shadow-[#D4AF5A]/20 cursor-pointer self-start sm:self-auto"
                                    >
                                        <Plus className="w-3.5 h-3.5" />
                                        <span>Add Skill Graph</span>
                                    </button>
                                </div>

                                {skillProficiencies.length === 0 ? (
                                    <div className="text-center py-8 px-4 rounded-2xl border border-dashed t-border-faint t-bg-surface">
                                        <Sparkles className="w-8 h-8 text-[#D4AF5A]/60 mx-auto mb-2" />
                                        <p className="text-xs font-bold t-text-primary">No Skill Graphs Added Yet</p>
                                        <p className="text-[11px] t-text-on-dark-muted max-w-sm mx-auto mt-1 mb-3">
                                            Add your software mastery (e.g. AutoCAD, Revit, SketchUp) to display animated progress meters on your public portfolio.
                                        </p>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setEditingSkillProf({
                                                    id: uuidv4(),
                                                    name: '',
                                                    level: 85,
                                                    category: 'Core Tools'
                                                });
                                                setIsSkillProfModalOpen(true);
                                            }}
                                            className="px-3 py-1.5 rounded-lg bg-[#D4AF5A]/15 hover:bg-[#D4AF5A]/25 border border-[#D4AF5A]/30 t-text-gold-label text-xs font-bold transition-all cursor-pointer"
                                        >
                                            + Add First Skill Graph
                                        </button>
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                                        {skillProficiencies.map((item) => {
                                            const tier = item.level >= 90 ? 'Master' : item.level >= 75 ? 'Advanced' : item.level >= 60 ? 'Proficient' : 'Working';
                                            return (
                                                <div
                                                    key={item.id}
                                                    className="p-4 rounded-2xl t-bg-surface border t-border hover:border-[#D4AF5A]/40 transition-all text-left flex flex-col justify-between"
                                                >
                                                    <div>
                                                        <div className="flex items-center justify-between gap-2 mb-2">
                                                            <div className="flex items-center gap-2 min-w-0">
                                                                <span className="font-extrabold text-xs t-text-primary truncate">
                                                                    {item.name}
                                                                </span>
                                                                {item.category && (
                                                                    <span className="text-[9px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded t-bg-subtle t-text-on-dark-muted border t-border-faint">
                                                                        {item.category}
                                                                    </span>
                                                                )}
                                                            </div>
                                                            <div className="flex items-center gap-1.5">
                                                                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                                                                    {tier}
                                                                </span>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => {
                                                                        setEditingSkillProf({ ...item });
                                                                        setIsSkillProfModalOpen(true);
                                                                    }}
                                                                    className="p-1 rounded text-zinc-400 hover:text-white hover:bg-white/5 cursor-pointer"
                                                                    title="Edit Name & Category"
                                                                >
                                                                    <Edit3 className="w-3.5 h-3.5" />
                                                                </button>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => {
                                                                        const updated = skillProficiencies.filter(x => x.id !== item.id);
                                                                        setSkillProficiencies(updated);
                                                                        save({ skill_proficiencies: updated }, 'Skill removed & portfolio saved.');
                                                                    }}
                                                                    className="p-1 rounded text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                                                                    title="Delete"
                                                                >
                                                                    <Trash2 className="w-3.5 h-3.5" />
                                                                </button>
                                                            </div>
                                                        </div>

                                                        {/* Visual Progress Bar */}
                                                        <div className="w-full h-2 rounded-full t-bg-subtle overflow-hidden relative mb-2">
                                                            <div
                                                                className="h-full rounded-full bg-gradient-to-r from-[#D4AF5A] to-emerald-400 transition-all duration-150"
                                                                style={{ width: `${item.level}%` }}
                                                            />
                                                        </div>
                                                    </div>

                                                    {/* Direct Inline Slider — Drag to adjust anytime without modal */}
                                                    <div className="pt-2 border-t t-border-faint">
                                                        <div className="flex items-center justify-between text-[10px] mb-1">
                                                            <span className="font-bold t-text-on-dark-muted">Drag to adjust level:</span>
                                                            <span className="font-mono font-black text-[#D4AF5A] text-xs">{item.level}%</span>
                                                        </div>
                                                        <input
                                                            type="range"
                                                            min="10"
                                                            max="100"
                                                            step="5"
                                                            value={item.level}
                                                            onChange={(e) => {
                                                                const newLevel = parseInt(e.target.value, 10);
                                                                setSkillProficiencies(skillProficiencies.map(x => x.id === item.id ? { ...x, level: newLevel } : x));
                                                            }}
                                                            className="w-full accent-[#D4AF5A] cursor-pointer"
                                                        />
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>

                            {/* Section B: Language Expertise & Fluency Graphs */}
                            <div className="t-bg-card p-6 rounded-3xl border t-border space-y-6">
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <Globe className="w-4 h-4 text-[#D4AF5A]" />
                                            <h2 className="text-base font-extrabold t-text-primary">
                                                Language Expertise & Fluency
                                            </h2>
                                        </div>
                                        <p className="text-xs t-text-on-dark-muted mt-0.5">
                                            Display spoken and written languages with fluency tiers and visual proficiency meters.
                                        </p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setEditingLang({
                                                id: uuidv4(),
                                                language: '',
                                                fluency: 'fluent',
                                                level: 85
                                            });
                                            setIsLangModalOpen(true);
                                        }}
                                        className="px-3.5 py-2 rounded-xl bg-[#D4AF5A] hover:bg-[#F4D58D] text-[#0D0D0F] text-xs font-bold transition-all flex items-center gap-1.5 shadow-md shadow-[#D4AF5A]/20 cursor-pointer self-start sm:self-auto"
                                    >
                                        <Plus className="w-3.5 h-3.5" />
                                        <span>Add Language</span>
                                    </button>
                                </div>

                                {languages.length === 0 ? (
                                    <div className="text-center py-8 px-4 rounded-2xl border border-dashed t-border-faint t-bg-surface">
                                        <Globe className="w-8 h-8 text-[#D4AF5A]/60 mx-auto mb-2" />
                                        <p className="text-xs font-bold t-text-primary">No Languages Added Yet</p>
                                        <p className="text-[11px] t-text-on-dark-muted max-w-sm mx-auto mt-1 mb-3">
                                            Add languages (e.g. English, Filipino, Spanish, Japanese) with proficiency indicators to demonstrate global communication readiness.
                                        </p>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setEditingLang({
                                                    id: uuidv4(),
                                                    language: '',
                                                    fluency: 'native',
                                                    level: 100
                                                });
                                                setIsLangModalOpen(true);
                                            }}
                                            className="px-3 py-1.5 rounded-lg bg-[#D4AF5A]/15 hover:bg-[#D4AF5A]/25 border border-[#D4AF5A]/30 t-text-gold-label text-xs font-bold transition-all cursor-pointer"
                                        >
                                            + Add First Language
                                        </button>
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5">
                                        {languages.map((lang) => {
                                            const fluencyTiers: Array<{ key: 'basic' | 'conversational' | 'fluent' | 'native'; label: string; lvl: number }> = [
                                                { key: 'basic', label: 'Basic', lvl: 40 },
                                                { key: 'conversational', label: 'Conversational', lvl: 65 },
                                                { key: 'fluent', label: 'Professional', lvl: 85 },
                                                { key: 'native', label: 'Native', lvl: 100 },
                                            ];

                                            return (
                                                <div
                                                    key={lang.id}
                                                    className="p-4 rounded-2xl t-bg-surface border t-border hover:border-[#D4AF5A]/40 transition-all text-left flex flex-col justify-between space-y-3"
                                                >
                                                    <div>
                                                        <div className="flex items-start justify-between gap-2 mb-2">
                                                            <div className="flex items-center gap-2">
                                                                <div className="w-7 h-7 rounded-lg bg-[#D4AF5A]/15 border border-[#D4AF5A]/25 flex items-center justify-center text-[#D4AF5A] flex-shrink-0">
                                                                    <Globe className="w-3.5 h-3.5" />
                                                                </div>
                                                                <div>
                                                                    <div className="font-extrabold text-xs t-text-primary">
                                                                        {lang.language}
                                                                    </div>
                                                                    <span className="text-[10px] font-bold text-[#D4AF5A] uppercase tracking-wider">
                                                                        {lang.fluency}
                                                                    </span>
                                                                </div>
                                                            </div>
                                                            <div className="flex items-center gap-1">
                                                                <button
                                                                    type="button"
                                                                    onClick={() => {
                                                                        setEditingLang({ ...lang });
                                                                        setIsLangModalOpen(true);
                                                                    }}
                                                                    className="p-1 rounded text-zinc-400 hover:text-white hover:bg-white/5 cursor-pointer"
                                                                    title="Edit Language Name"
                                                                >
                                                                    <Edit3 className="w-3.5 h-3.5" />
                                                                </button>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => {
                                                                        const updated = languages.filter(x => x.id !== lang.id);
                                                                        setLanguages(updated);
                                                                        save({ languages: updated }, 'Language removed & portfolio saved.');
                                                                    }}
                                                                    className="p-1 rounded text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                                                                    title="Delete"
                                                                >
                                                                    <Trash2 className="w-3.5 h-3.5" />
                                                                </button>
                                                            </div>
                                                        </div>

                                                        {/* 1-Click Fluency Tier Quick Buttons */}
                                                        <div className="grid grid-cols-4 gap-1 mb-2">
                                                            {fluencyTiers.map(tier => {
                                                                const isActive = lang.fluency === tier.key;
                                                                return (
                                                                    <button
                                                                        key={tier.key}
                                                                        type="button"
                                                                        onClick={() => {
                                                                            setLanguages(languages.map(x => x.id === lang.id ? { ...x, fluency: tier.key, level: tier.lvl } : x));
                                                                        }}
                                                                        className={`py-1 text-[9px] font-extrabold rounded-lg border transition-all cursor-pointer truncate px-0.5 ${isActive
                                                                            ? 'bg-[#D4AF5A] text-[#0D0D0F] border-[#D4AF5A] shadow-sm'
                                                                            : 'bg-black/10 hover:bg-white/5 t-text-on-dark-muted border-transparent'
                                                                            }`}
                                                                        title={`${tier.label} (${tier.lvl}%)`}
                                                                    >
                                                                        {tier.label}
                                                                    </button>
                                                                );
                                                            })}
                                                        </div>

                                                        {/* Visual Progress Bar */}
                                                        <div className="w-full h-1.5 rounded-full t-bg-subtle overflow-hidden relative">
                                                            <div
                                                                className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-[#D4AF5A] transition-all duration-150"
                                                                style={{ width: `${lang.level}%` }}
                                                            />
                                                        </div>
                                                    </div>

                                                    {/* Direct Inline Slider — Fine Tune */}
                                                    <div className="pt-2 border-t t-border-faint">
                                                        <div className="flex items-center justify-between text-[10px] mb-1">
                                                            <span className="font-bold t-text-on-dark-muted">Fine-tune dial:</span>
                                                            <span className="font-mono font-black text-[#D4AF5A] text-xs">{lang.level}%</span>
                                                        </div>
                                                        <input
                                                            type="range"
                                                            min="10"
                                                            max="100"
                                                            step="5"
                                                            value={lang.level}
                                                            onChange={(e) => {
                                                                const newLevel = parseInt(e.target.value, 10);
                                                                setLanguages(languages.map(x => x.id === lang.id ? { ...x, level: newLevel } : x));
                                                            }}
                                                            className="w-full accent-[#D4AF5A] cursor-pointer"
                                                        />
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>

                            {/* Section C: General Skill Tags & Competencies */}
                            <div className="t-bg-card p-6 rounded-3xl border t-border space-y-4">
                                <div>
                                    <h3 className="text-sm font-bold t-text-primary">
                                        {isBusiness ? 'Core Services & Capabilities List' : 'General Competencies & Skill Tags'}
                                    </h3>
                                    <p className="text-xs t-text-on-dark-muted">
                                        {isBusiness
                                            ? 'Enter the official services and turn-key solutions your company provides.'
                                            : 'Enter quick keywords separated by commas. These will render as an animated luminous marquee ticker.'}
                                    </p>
                                </div>

                                <div>
                                    <textarea
                                        value={skillsInput}
                                        onChange={e => setSkillsInput(e.target.value)}
                                        rows={3}
                                        placeholder={isBusiness ? "Architectural Design, Project Management, Turnkey Construction, Interior Fit-Out, Structural Auditing, BIM Modeling..." : "Figma, React, TypeScript, Architectural Drafting, Revit, Sustainable Design, Project Estimation..."}
                                        className="w-full t-bg-surface t-text-primary text-xs rounded-xl p-4 border t-border focus:border-[#D4AF5A] focus:outline-none transition-all placeholder:t-text-muted leading-relaxed"
                                    />
                                </div>

                                {/* Live preview of badges */}
                                {skillsInput.split(',').filter(s => s.trim()).length > 0 && (
                                    <div className="pt-2">
                                        <span className="block text-[11px] font-bold t-text-on-dark-muted uppercase tracking-wider mb-2">
                                            Preview ({skillsInput.split(',').filter(s => s.trim()).length} tags)
                                        </span>
                                        <div className="flex flex-wrap gap-2">
                                            {skillsInput.split(',').filter(s => s.trim()).map((skill, i) => (
                                                <span
                                                    key={i}
                                                    className="px-3 py-1 rounded-full bg-[#D4AF5A]/10 border border-[#D4AF5A]/30 t-text-gold-label font-bold text-xs shadow-sm"
                                                >
                                                    {skill.trim()}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* ── TAB 5: TIMELINE, MILESTONES & CREDENTIALS ──────── */}
                    {activeTab === 'timeline' && (
                        <div className="space-y-8 animate-in fade-in duration-200">
                            {/* Experiences / Milestones */}
                            <div className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <h3 className="text-base font-bold t-text-primary">
                                            {isBusiness ? 'Company History & Growth Milestones' : 'Professional Work Experience'}
                                        </h3>
                                        <p className="text-xs t-text-on-dark-muted">
                                            Click any milestone card to modify dates and accomplishments.
                                        </p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setEditingExp({ id: uuidv4(), role: '', company: '', start_date: '', end_date: '', description: '' });
                                            setIsExpModalOpen(true);
                                        }}
                                        className="px-3 py-1.5 rounded-xl bg-[#D4AF5A]/15 hover:bg-[#D4AF5A]/25 t-text-gold-label border border-[#D4AF5A]/30 text-xs font-bold flex items-center gap-1.5 transition-all shadow-sm"
                                    >
                                        <Plus className="w-3.5 h-3.5" />
                                        <span>Add {isBusiness ? 'Milestone' : 'Experience'}</span>
                                    </button>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                    {experiences.map((exp) => (
                                        <div
                                            key={exp.id}
                                            onClick={() => {
                                                setEditingExp({ ...exp });
                                                setIsExpModalOpen(true);
                                            }}
                                            className="p-4 rounded-2xl t-bg-card t-hover-bg-elevated border t-border hover:border-[#D4AF5A]/40 transition-all cursor-pointer flex items-center justify-between gap-3 group text-left"
                                        >
                                            <div className="flex items-center gap-3 min-w-0">
                                                <div className="w-10 h-10 rounded-xl bg-[#D4AF5A]/10 border border-[#D4AF5A]/20 flex items-center justify-center text-[#D4AF5A] flex-shrink-0">
                                                    {isBusiness ? <Landmark className="w-5 h-5" /> : <Briefcase className="w-5 h-5" />}
                                                </div>
                                                <div className="min-w-0">
                                                    <div className="font-extrabold text-xs t-text-primary group-hover:t-text-gold-label transition-colors truncate">
                                                        {exp.role} {exp.company ? `• ${exp.company}` : ''}
                                                    </div>
                                                    <div className="text-[11px] t-text-on-dark-muted mt-0.5">
                                                        {exp.start_date} — {exp.end_date}
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-1" onClick={e => e.stopPropagation()}>
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setEditingExp({ ...exp });
                                                        setIsExpModalOpen(true);
                                                    }}
                                                    className="p-1.5 rounded-lg t-text-on-dark-muted hover:t-text-primary"
                                                >
                                                    <Edit3 className="w-3.5 h-3.5" />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        const updated = experiences.filter(x => x.id !== exp.id);
                                                        setExperiences(updated);
                                                        save({ experiences: updated }, 'Experience removed & portfolio saved.');
                                                    }}
                                                    className="p-1.5 rounded-lg t-text-on-dark-faint hover:text-rose-400"
                                                >
                                                    <Trash2 className="w-3.5 h-3.5" />
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Educational Background (Individual only) */}
                            {!isBusiness && (
                                <div className="space-y-4 pt-4 border-t t-border-faint">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <h3 className="text-base font-bold t-text-primary">Educational Background</h3>
                                            <p className="text-xs t-text-on-dark-muted">Degrees, academic honors, and universities.</p>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setEditingEdu({ id: uuidv4(), degree: '', institution: '', start_date: '', end_date: '', description: '' });
                                                setIsEduModalOpen(true);
                                            }}
                                            className="px-3 py-1.5 rounded-xl bg-[#D4AF5A]/15 hover:bg-[#D4AF5A]/25 t-text-gold-label border border-[#D4AF5A]/30 text-xs font-bold flex items-center gap-1.5 transition-all shadow-sm"
                                        >
                                            <Plus className="w-3.5 h-3.5" />
                                            <span>Add Education</span>
                                        </button>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                        {education.map((edu) => (
                                            <div
                                                key={edu.id}
                                                onClick={() => {
                                                    setEditingEdu({ ...edu });
                                                    setIsEduModalOpen(true);
                                                }}
                                                className="p-4 rounded-2xl t-bg-card t-hover-bg-elevated border t-border hover:border-[#D4AF5A]/40 transition-all cursor-pointer flex items-center justify-between gap-3 group text-left"
                                            >
                                                <div className="flex items-center gap-3 min-w-0">
                                                    <div className="w-10 h-10 rounded-xl bg-[#D4AF5A]/10 border border-[#D4AF5A]/20 flex items-center justify-center text-[#D4AF5A] flex-shrink-0">
                                                        <GraduationCap className="w-5 h-5" />
                                                    </div>
                                                    <div className="min-w-0">
                                                        <div className="font-extrabold text-xs t-text-primary group-hover:t-text-gold-label transition-colors truncate">
                                                            {edu.degree}
                                                        </div>
                                                        <div className="text-[11px] t-text-on-dark-muted mt-0.5">
                                                            {edu.institution} ({edu.start_date} — {edu.end_date})
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="flex items-center gap-1" onClick={e => e.stopPropagation()}>
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            setEditingEdu({ ...edu });
                                                            setIsEduModalOpen(true);
                                                        }}
                                                        className="p-1.5 rounded-lg t-text-on-dark-muted hover:t-text-primary"
                                                    >
                                                        <Edit3 className="w-3.5 h-3.5" />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            const updated = education.filter(x => x.id !== edu.id);
                                                            setEducation(updated);
                                                            save({ education: updated }, 'Education credential removed & portfolio saved.');
                                                        }}
                                                        className="p-1.5 rounded-lg t-text-on-dark-faint hover:text-rose-400"
                                                    >
                                                        <Trash2 className="w-3.5 h-3.5" />
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Certifications & Accreditations */}
                            <div className="space-y-4 pt-4 border-t t-border-faint">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <h3 className="text-base font-bold t-text-primary">
                                            {isBusiness ? 'Accreditations, Licenses & Awards' : 'Certifications & Accreditations'}
                                        </h3>
                                        <p className="text-xs t-text-on-dark-muted">Verified licenses, ISO certifications, and industry awards.</p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setEditingCert({ id: uuidv4(), name: '', issuer: '', date: '', link: '', image: '' });
                                            setIsCertModalOpen(true);
                                        }}
                                        className="px-3 py-1.5 rounded-xl bg-[#D4AF5A]/15 hover:bg-[#D4AF5A]/25 t-text-gold-label border border-[#D4AF5A]/30 text-xs font-bold flex items-center gap-1.5 transition-all shadow-sm"
                                    >
                                        <Plus className="w-3.5 h-3.5" />
                                        <span>Add {isBusiness ? 'License' : 'Certification'}</span>
                                    </button>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                    {certifications.map((cert) => (
                                        <div
                                            key={cert.id}
                                            onClick={() => {
                                                setEditingCert({ ...cert });
                                                setIsCertModalOpen(true);
                                            }}
                                            className="p-4 rounded-2xl t-bg-card t-hover-bg-elevated border t-border hover:border-[#D4AF5A]/40 transition-all cursor-pointer flex items-center justify-between gap-3 group text-left"
                                        >
                                            <div className="flex items-center gap-3 min-w-0">
                                                <div className="w-12 h-12 rounded-xl t-bg-overlay border t-border overflow-hidden flex items-center justify-center flex-shrink-0">
                                                    {cert.image ? (
                                                        <img src={cert.image} alt={cert.name} className="w-full h-full object-cover" />
                                                    ) : (
                                                        <Trophy className="w-5 h-5 text-[#D4AF5A]" />
                                                    )}
                                                </div>
                                                <div className="min-w-0">
                                                    <div className="font-extrabold text-xs t-text-primary group-hover:t-text-gold-label transition-colors truncate">
                                                        {cert.name}
                                                    </div>
                                                    <div className="text-[11px] t-text-on-dark-muted mt-0.5">
                                                        {cert.issuer} • {cert.date}
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-1" onClick={e => e.stopPropagation()}>
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setEditingCert({ ...cert });
                                                        setIsCertModalOpen(true);
                                                    }}
                                                    className="p-1.5 rounded-lg t-text-on-dark-muted hover:t-text-primary"
                                                >
                                                    <Edit3 className="w-3.5 h-3.5" />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        const updated = certifications.filter(x => x.id !== cert.id);
                                                        setCertifications(updated);
                                                        save({ certifications: updated }, 'Credential removed & portfolio saved.');
                                                    }}
                                                    className="p-1.5 rounded-lg t-text-on-dark-faint hover:text-rose-400"
                                                >
                                                    <Trash2 className="w-3.5 h-3.5" />
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* ── MOBILE RETURN TO HUB BUTTON (Mobile Only when subpage active) ── */}
                    {mobileSubpage !== 'hub' && (
                        <div className="block md:hidden text-center pt-8 pb-4">
                            <button
                                type="button"
                                onClick={() => navigateToMobileSubpage('hub')}
                                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full border border-[#D4AF5A]/40 t-bg-surface text-[#D4AF5A] text-xs font-bold shadow-md hover:bg-[#D4AF5A]/10 transition active:scale-95 cursor-pointer"
                            >
                                <ArrowLeft className="w-4 h-4" />
                                <span>Back to Portfolio Overview</span>
                            </button>
                        </div>
                    )}
                    </div>
                </div>
            </div>

            {/* ── PROJECT EDIT / CREATE MODAL ──────────────────────────────── */}
            {isProjectModalOpen && editingProject && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200"
                    onClick={() => setIsProjectModalOpen(false)}
                >
                    <div
                        className="t-bg-card border t-border rounded-3xl p-6 md:p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl relative"
                        onClick={e => e.stopPropagation()}
                    >
                        <div className="flex items-center justify-between pb-4 border-b t-border-faint mb-6">
                            <div>
                                <h3 className="text-xl font-black t-text-primary">
                                    {editingProject.title ? `Edit: ${editingProject.title}` : 'Add Portfolio Project'}
                                </h3>
                                <p className="text-xs t-text-on-dark-muted">Describe the design, scope, and tangible client outcomes.</p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setIsProjectModalOpen(false)}
                                className="p-2 rounded-full t-bg-subtle hover:t-bg-soft t-text-on-dark-muted hover:t-text-primary"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold t-text-on-dark-soft uppercase tracking-wider mb-1.5">
                                    Project Title <span className="text-[#D4AF5A]">*</span>
                                </label>
                                <input
                                    type="text"
                                    value={editingProject.title}
                                    onChange={e => setEditingProject({ ...editingProject, title: e.target.value })}
                                    placeholder="e.g. Ayala Commercial Pavilion & Plaza"
                                    className="w-full t-bg-surface t-text-primary text-xs rounded-xl px-4 py-2.5 border t-border focus:border-[#D4AF5A] focus:outline-none transition-all placeholder:t-text-muted"
                                />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold t-text-on-dark-soft uppercase tracking-wider mb-1.5">
                                        Subtitle / Scope
                                    </label>
                                    <input
                                        type="text"
                                        value={editingProject.subtitle}
                                        onChange={e => setEditingProject({ ...editingProject, subtitle: e.target.value })}
                                        placeholder="e.g. Masterplanning & Turnkey Execution"
                                        className="w-full t-bg-surface t-text-primary text-xs rounded-xl px-4 py-2.5 border t-border focus:border-[#D4AF5A] focus:outline-none transition-all placeholder:t-text-muted"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-bold t-text-on-dark-soft uppercase tracking-wider mb-1.5">
                                        Client or Partner Name
                                    </label>
                                    <input
                                        type="text"
                                        value={editingProject.client_name || ''}
                                        onChange={e => setEditingProject({ ...editingProject, client_name: e.target.value })}
                                        placeholder="e.g. Ayala Land Corporation"
                                        className="w-full t-bg-surface t-text-primary text-xs rounded-xl px-4 py-2.5 border t-border focus:border-[#D4AF5A] focus:outline-none transition-all placeholder:t-text-muted"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold t-text-on-dark-soft uppercase tracking-wider mb-1.5">
                                    The Challenge (Problem Solved)
                                </label>
                                <textarea
                                    value={editingProject.challenge}
                                    onChange={e => setEditingProject({ ...editingProject, challenge: e.target.value })}
                                    rows={2}
                                    placeholder="What architectural, site, or business challenge needed solving?"
                                    className="w-full t-bg-surface t-text-primary text-xs rounded-xl p-3 border t-border focus:border-[#D4AF5A] focus:outline-none transition-all placeholder:t-text-muted"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-bold t-text-on-dark-soft uppercase tracking-wider mb-1.5">
                                    The Process (Methodology)
                                </label>
                                <textarea
                                    value={editingProject.process}
                                    onChange={e => setEditingProject({ ...editingProject, process: e.target.value })}
                                    rows={2}
                                    placeholder="What specialized methods, modeling, or design phases were undertaken?"
                                    className="w-full t-bg-surface t-text-primary text-xs rounded-xl p-3 border t-border focus:border-[#D4AF5A] focus:outline-none transition-all placeholder:t-text-muted"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-bold t-text-on-dark-soft uppercase tracking-wider mb-1.5">
                                    The Result (Outcome & Deliverable)
                                </label>
                                <textarea
                                    value={editingProject.result}
                                    onChange={e => setEditingProject({ ...editingProject, result: e.target.value })}
                                    rows={2}
                                    placeholder="Describe the final delivery, efficiency gained, or client reception."
                                    className="w-full t-bg-surface t-text-primary text-xs rounded-xl p-3 border t-border focus:border-[#D4AF5A] focus:outline-none transition-all placeholder:t-text-muted"
                                />
                            </div>

                            {/* Cover Image Upload */}
                            <div>
                                <label className="block text-xs font-bold t-text-on-dark-soft uppercase tracking-wider mb-2">
                                    Primary Cover Image
                                </label>
                                <FileUpload
                                    endpoint="/upload/portfolio-image"
                                    fieldName="image"
                                    currentUrl={editingProject.image || null}
                                    onSuccess={url => setEditingProject({ ...editingProject, image: url })}
                                />
                            </div>

                            {/* Gallery Images Upload */}
                            <div>
                                <label className="block text-xs font-bold t-text-on-dark-soft uppercase tracking-wider mb-2">
                                    Gallery Photos (Multiple uploads supported)
                                </label>
                                <FileUpload
                                    endpoint="/upload/portfolio-image"
                                    fieldName="image"
                                    onSuccess={url => setEditingProject({
                                        ...editingProject,
                                        gallery_images: [...(editingProject.gallery_images || []), url]
                                    })}
                                />

                                {editingProject.gallery_images && editingProject.gallery_images.length > 0 && (
                                    <div className="flex flex-wrap gap-2.5 mt-3">
                                        {editingProject.gallery_images.map((img, i) => (
                                            <div key={i} className="relative w-20 h-20 rounded-xl overflow-hidden border t-border group">
                                                <img src={img} alt="Gallery" className="w-full h-full object-cover" />
                                                <button
                                                    type="button"
                                                    onClick={() => setEditingProject({
                                                        ...editingProject,
                                                        gallery_images: editingProject.gallery_images.filter((_, idx) => idx !== i)
                                                    })}
                                                    className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/70 hover:bg-rose-600 t-text-primary flex items-center justify-center text-[10px] transition-colors"
                                                >
                                                    ✕
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold t-text-on-dark-soft uppercase tracking-wider mb-1.5">
                                        Tags (Comma-separated)
                                    </label>
                                    <input
                                        type="text"
                                        value={projectTagsInput}
                                        onChange={e => setProjectTagsInput(e.target.value)}
                                        placeholder="Commercial, LEED Gold, BIM, Interior"
                                        className="w-full t-bg-surface t-text-primary text-xs rounded-xl px-4 py-2.5 border t-border focus:border-[#D4AF5A] focus:outline-none transition-all placeholder:t-text-muted"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-bold t-text-on-dark-soft uppercase tracking-wider mb-1.5">
                                        External Case Study Link
                                    </label>
                                    <input
                                        type="text"
                                        value={editingProject.link}
                                        onChange={e => setEditingProject({ ...editingProject, link: e.target.value })}
                                        placeholder="https://..."
                                        className="w-full t-bg-surface t-text-primary text-xs rounded-xl px-4 py-2.5 border t-border focus:border-[#D4AF5A] focus:outline-none transition-all placeholder:t-text-muted"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center justify-end gap-3 pt-6 border-t t-border-faint mt-6">
                            <button
                                type="button"
                                onClick={() => setIsProjectModalOpen(false)}
                                className="px-4 py-2.5 rounded-xl t-bg-subtle hover:t-bg-soft t-text-on-dark-soft hover:t-text-primary text-xs font-bold transition-all"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                disabled={saving}
                                onClick={async () => {
                                    const p = {
                                        ...editingProject,
                                        tags: projectTagsInput.split(',').map(s => s.trim()).filter(Boolean)
                                    };
                                    const exists = projects.find(x => x.id === p.id);
                                    const updated = exists ? projects.map(x => x.id === p.id ? p : x) : [...projects, p];
                                    setProjects(updated);
                                    setIsProjectModalOpen(false);
                                    await save({ projects: updated }, `✓ Project "${p.title || 'Item'}" saved to portfolio!`);
                                }}
                                className="px-5 py-2.5 rounded-xl bg-[#D4AF5A] hover:bg-[#F4D58D] text-[#0D0D0F] text-xs font-bold transition-all shadow-lg shadow-[#D4AF5A]/20 disabled:opacity-50 cursor-pointer"
                            >
                                {saving ? 'Saving...' : 'Save Project'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* ── HIGHLIGHT STAT MODAL ─────────────────────────────────────── */}
            {isHighlightModalOpen && editingHighlight && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200"
                    onClick={() => setIsHighlightModalOpen(false)}
                >
                    <div
                        className="t-bg-card border t-border rounded-3xl p-6 md:p-8 max-w-md w-full shadow-2xl relative"
                        onClick={e => e.stopPropagation()}
                    >
                        <h3 className="text-xl font-black t-text-primary mb-4">Business Statistic / Highlight</h3>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold t-text-on-dark-soft uppercase tracking-wider mb-1.5">
                                    Metric Value
                                </label>
                                <input
                                    type="text"
                                    value={editingHighlight.value}
                                    onChange={e => setEditingHighlight({ ...editingHighlight, value: e.target.value })}
                                    placeholder="e.g. 10+ Years, 250+, 99%"
                                    className="w-full t-bg-surface t-text-primary text-xs rounded-xl px-4 py-2.5 border t-border focus:border-[#D4AF5A] focus:outline-none transition-all placeholder:t-text-muted"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-bold t-text-on-dark-soft uppercase tracking-wider mb-1.5">
                                    Metric Label
                                </label>
                                <input
                                    type="text"
                                    value={editingHighlight.label}
                                    onChange={e => setEditingHighlight({ ...editingHighlight, label: e.target.value })}
                                    placeholder="e.g. Completed Projects, Client Retention"
                                    className="w-full t-bg-surface t-text-primary text-xs rounded-xl px-4 py-2.5 border t-border focus:border-[#D4AF5A] focus:outline-none transition-all placeholder:t-text-muted"
                                />
                            </div>
                        </div>

                        <div className="flex items-center justify-end gap-3 pt-6 border-t t-border-faint mt-6">
                            <button
                                type="button"
                                onClick={() => setIsHighlightModalOpen(false)}
                                className="px-4 py-2.5 rounded-xl t-bg-subtle hover:t-bg-soft t-text-on-dark-soft hover:t-text-primary text-xs font-bold transition-all"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                disabled={saving}
                                onClick={async () => {
                                    const exists = highlights.find(x => x.id === editingHighlight.id);
                                    const updated = exists ? highlights.map(x => x.id === editingHighlight.id ? editingHighlight : x) : [...highlights, editingHighlight];
                                    setHighlights(updated);
                                    setIsHighlightModalOpen(false);
                                    await save({ highlights: updated }, '✓ Metric highlight saved to portfolio!');
                                }}
                                className="px-5 py-2.5 rounded-xl bg-[#D4AF5A] hover:bg-[#F4D58D] text-[#0D0D0F] text-xs font-bold transition-all shadow-lg shadow-[#D4AF5A]/20 disabled:opacity-50 cursor-pointer"
                            >
                                {saving ? 'Saving...' : 'Save Stat'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* ── EXPERIENCE / MILESTONE MODAL ─────────────────────────────── */}
            {isExpModalOpen && editingExp && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200"
                    onClick={() => setIsExpModalOpen(false)}
                >
                    <div
                        className="t-bg-card border t-border rounded-3xl p-6 md:p-8 max-w-md w-full shadow-2xl relative"
                        onClick={e => e.stopPropagation()}
                    >
                        <h3 className="text-xl font-black t-text-primary mb-4">
                            {isBusiness ? 'Company Growth Milestone' : 'Work Experience'}
                        </h3>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold t-text-on-dark-soft uppercase tracking-wider mb-1.5">
                                    {isBusiness ? 'Milestone Title' : 'Job Title / Role'}
                                </label>
                                <input
                                    type="text"
                                    value={editingExp.role}
                                    onChange={e => setEditingExp({ ...editingExp, role: e.target.value })}
                                    placeholder={isBusiness ? "e.g. Expanded to Visayas & Mindanao" : "e.g. Principal Architect"}
                                    className="w-full t-bg-surface t-text-primary text-xs rounded-xl px-4 py-2.5 border t-border focus:border-[#D4AF5A] focus:outline-none transition-all placeholder:t-text-muted"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-bold t-text-on-dark-soft uppercase tracking-wider mb-1.5">
                                    {isBusiness ? 'Division or Location (Optional)' : 'Company Name'}
                                </label>
                                <input
                                    type="text"
                                    value={editingExp.company}
                                    onChange={e => setEditingExp({ ...editingExp, company: e.target.value })}
                                    placeholder={isBusiness ? "e.g. Regional Operations" : "e.g. ArhiLikha Design Studio"}
                                    className="w-full t-bg-surface t-text-primary text-xs rounded-xl px-4 py-2.5 border t-border focus:border-[#D4AF5A] focus:outline-none transition-all placeholder:t-text-muted"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-bold t-text-on-dark-soft uppercase tracking-wider mb-1.5">
                                        Start Year
                                    </label>
                                    <input
                                        type="text"
                                        value={editingExp.start_date}
                                        onChange={e => setEditingExp({ ...editingExp, start_date: e.target.value })}
                                        placeholder="2020"
                                        className="w-full t-bg-surface t-text-primary text-xs rounded-xl px-4 py-2.5 border t-border focus:border-[#D4AF5A] focus:outline-none transition-all placeholder:t-text-muted"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold t-text-on-dark-soft uppercase tracking-wider mb-1.5">
                                        End Year
                                    </label>
                                    <input
                                        type="text"
                                        value={editingExp.end_date}
                                        onChange={e => setEditingExp({ ...editingExp, end_date: e.target.value })}
                                        placeholder="Present"
                                        className="w-full t-bg-surface t-text-primary text-xs rounded-xl px-4 py-2.5 border t-border focus:border-[#D4AF5A] focus:outline-none transition-all placeholder:t-text-muted"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold t-text-on-dark-soft uppercase tracking-wider mb-1.5">
                                    Description (Optional)
                                </label>
                                <textarea
                                    value={editingExp.description}
                                    onChange={e => setEditingExp({ ...editingExp, description: e.target.value })}
                                    rows={2}
                                    placeholder="Brief overview of responsibilities or milestone achievement..."
                                    className="w-full t-bg-surface t-text-primary text-xs rounded-xl p-3 border t-border focus:border-[#D4AF5A] focus:outline-none transition-all placeholder:t-text-muted"
                                />
                            </div>
                        </div>

                        <div className="flex items-center justify-end gap-3 pt-6 border-t t-border-faint mt-6">
                            <button
                                type="button"
                                onClick={() => setIsExpModalOpen(false)}
                                className="px-4 py-2.5 rounded-xl t-bg-subtle hover:t-bg-soft t-text-on-dark-soft hover:t-text-primary text-xs font-bold transition-all"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                disabled={saving}
                                onClick={async () => {
                                    const exists = experiences.find(x => x.id === editingExp.id);
                                    const updated = exists ? experiences.map(x => x.id === editingExp.id ? editingExp : x) : [...experiences, editingExp];
                                    const sorted = sortByLatestDate(updated);
                                    setExperiences(sorted);
                                    setIsExpModalOpen(false);
                                    await save({ experiences: sorted }, '✓ Experience milestone saved to portfolio!');
                                }}
                                className="px-5 py-2.5 rounded-xl bg-[#D4AF5A] hover:bg-[#F4D58D] text-[#0D0D0F] text-xs font-bold transition-all shadow-lg shadow-[#D4AF5A]/20 disabled:opacity-50 cursor-pointer"
                            >
                                {saving ? 'Saving...' : 'Save Item'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* ── EDUCATION MODAL ─────────────────────────────────────────── */}
            {isEduModalOpen && editingEdu && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200"
                    onClick={() => setIsEduModalOpen(false)}
                >
                    <div
                        className="t-bg-card border t-border rounded-3xl p-6 md:p-8 max-w-md w-full shadow-2xl relative"
                        onClick={e => e.stopPropagation()}
                    >
                        <h3 className="text-xl font-black t-text-primary mb-4">Educational Background</h3>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold t-text-on-dark-soft uppercase tracking-wider mb-1.5">
                                    Degree / Course
                                </label>
                                <input
                                    type="text"
                                    value={editingEdu.degree}
                                    onChange={e => setEditingEdu({ ...editingEdu, degree: e.target.value })}
                                    placeholder="e.g. BS in Architecture"
                                    className="w-full t-bg-surface t-text-primary text-xs rounded-xl px-4 py-2.5 border t-border focus:border-[#D4AF5A] focus:outline-none transition-all placeholder:t-text-muted"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-bold t-text-on-dark-soft uppercase tracking-wider mb-1.5">
                                    Institution / University
                                </label>
                                <input
                                    type="text"
                                    value={editingEdu.institution}
                                    onChange={e => setEditingEdu({ ...editingEdu, institution: e.target.value })}
                                    placeholder="e.g. University of Santo Tomas"
                                    className="w-full t-bg-surface t-text-primary text-xs rounded-xl px-4 py-2.5 border t-border focus:border-[#D4AF5A] focus:outline-none transition-all placeholder:t-text-muted"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-bold t-text-on-dark-soft uppercase tracking-wider mb-1.5">
                                        Start Year
                                    </label>
                                    <input
                                        type="text"
                                        value={editingEdu.start_date}
                                        onChange={e => setEditingEdu({ ...editingEdu, start_date: e.target.value })}
                                        placeholder="2016"
                                        className="w-full t-bg-surface t-text-primary text-xs rounded-xl px-4 py-2.5 border t-border focus:border-[#D4AF5A] focus:outline-none transition-all placeholder:t-text-muted"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold t-text-on-dark-soft uppercase tracking-wider mb-1.5">
                                        End Year
                                    </label>
                                    <input
                                        type="text"
                                        value={editingEdu.end_date}
                                        onChange={e => setEditingEdu({ ...editingEdu, end_date: e.target.value })}
                                        placeholder="2021"
                                        className="w-full t-bg-surface t-text-primary text-xs rounded-xl px-4 py-2.5 border t-border focus:border-[#D4AF5A] focus:outline-none transition-all placeholder:t-text-muted"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center justify-end gap-3 pt-6 border-t t-border-faint mt-6">
                            <button
                                type="button"
                                onClick={() => setIsEduModalOpen(false)}
                                className="px-4 py-2.5 rounded-xl t-bg-subtle hover:t-bg-soft t-text-on-dark-soft hover:t-text-primary text-xs font-bold transition-all"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                disabled={saving}
                                onClick={async () => {
                                    const exists = education.find(x => x.id === editingEdu.id);
                                    const updated = exists ? education.map(x => x.id === editingEdu.id ? editingEdu : x) : [...education, editingEdu];
                                    const sorted = sortByLatestDate(updated);
                                    setEducation(sorted);
                                    setIsEduModalOpen(false);
                                    await save({ education: sorted }, '✓ Education credential saved to portfolio!');
                                }}
                                className="px-5 py-2.5 rounded-xl bg-[#D4AF5A] hover:bg-[#F4D58D] text-[#0D0D0F] text-xs font-bold transition-all shadow-lg shadow-[#D4AF5A]/20 disabled:opacity-50 cursor-pointer"
                            >
                                {saving ? 'Saving...' : 'Save Education'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* ── CERTIFICATION / LICENSE MODAL ────────────────────────────── */}
            {isCertModalOpen && editingCert && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200"
                    onClick={() => setIsCertModalOpen(false)}
                >
                    <div
                        className="t-bg-card border t-border rounded-3xl p-6 md:p-8 max-w-md w-full shadow-2xl relative"
                        onClick={e => e.stopPropagation()}
                    >
                        <h3 className="text-xl font-black t-text-primary mb-4">
                            {isBusiness ? 'Accreditation, License or Award' : 'Certification or Award'}
                        </h3>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold t-text-on-dark-soft uppercase tracking-wider mb-1.5">
                                    Credential Name
                                </label>
                                <input
                                    type="text"
                                    value={editingCert.name}
                                    onChange={e => setEditingCert({ ...editingCert, name: e.target.value })}
                                    placeholder={isBusiness ? "e.g. PCAB Category A License" : "e.g. Registered Architect (PRC)"}
                                    className="w-full t-bg-surface t-text-primary text-xs rounded-xl px-4 py-2.5 border t-border focus:border-[#D4AF5A] focus:outline-none transition-all placeholder:t-text-muted"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-bold t-text-on-dark-soft uppercase tracking-wider mb-1.5">
                                    Issuing Authority
                                </label>
                                <input
                                    type="text"
                                    value={editingCert.issuer}
                                    onChange={e => setEditingCert({ ...editingCert, issuer: e.target.value })}
                                    placeholder="e.g. Professional Regulation Commission"
                                    className="w-full t-bg-surface t-text-primary text-xs rounded-xl px-4 py-2.5 border t-border focus:border-[#D4AF5A] focus:outline-none transition-all placeholder:t-text-muted"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-bold t-text-on-dark-soft uppercase tracking-wider mb-1.5">
                                    Date or Year Granted
                                </label>
                                <input
                                    type="text"
                                    value={editingCert.date}
                                    onChange={e => setEditingCert({ ...editingCert, date: e.target.value })}
                                    placeholder="e.g. 2023"
                                    className="w-full t-bg-surface t-text-primary text-xs rounded-xl px-4 py-2.5 border t-border focus:border-[#D4AF5A] focus:outline-none transition-all placeholder:t-text-muted"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-bold t-text-on-dark-soft uppercase tracking-wider mb-2">
                                    Badge or Certificate Image
                                </label>
                                <FileUpload
                                    endpoint="/upload/portfolio-image"
                                    fieldName="image"
                                    currentUrl={editingCert.image || null}
                                    onSuccess={url => setEditingCert({ ...editingCert, image: url })}
                                />
                            </div>
                        </div>

                        <div className="flex items-center justify-end gap-3 pt-6 border-t t-border-faint mt-6">
                            <button
                                type="button"
                                onClick={() => setIsCertModalOpen(false)}
                                className="px-4 py-2.5 rounded-xl t-bg-subtle hover:t-bg-soft t-text-on-dark-soft hover:t-text-primary text-xs font-bold transition-all"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                disabled={saving}
                                onClick={async () => {
                                    const exists = certifications.find(x => x.id === editingCert.id);
                                    const updated = exists ? certifications.map(x => x.id === editingCert.id ? editingCert : x) : [...certifications, editingCert];
                                    const sorted = sortByLatestDate(updated);
                                    setCertifications(sorted);
                                    setIsCertModalOpen(false);
                                    await save({ certifications: sorted }, '✓ License & credential saved to portfolio!');
                                }}
                                className="px-5 py-2.5 rounded-xl bg-[#D4AF5A] hover:bg-[#F4D58D] text-[#0D0D0F] text-xs font-bold transition-all shadow-lg shadow-[#D4AF5A]/20 disabled:opacity-50 cursor-pointer"
                            >
                                {saving ? 'Saving...' : 'Save Credential'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* ── SKILL PROFICIENCY MODAL ─────────────────────────────────────── */}
            {isSkillProfModalOpen && editingSkillProf && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="w-full max-w-md t-bg-card border t-border rounded-3xl p-6 shadow-2xl relative">
                        <div className="flex items-center justify-between pb-4 border-b t-border-faint mb-5">
                            <div className="flex items-center gap-2">
                                <Sparkles className="w-4 h-4 text-[#D4AF5A]" />
                                <h3 className="font-extrabold text-sm t-text-primary">
                                    {editingSkillProf.name ? `Edit: ${editingSkillProf.name}` : 'Add Software & Skill Proficiency'}
                                </h3>
                            </div>
                            <button
                                type="button"
                                onClick={() => setIsSkillProfModalOpen(false)}
                                className="p-1 rounded-lg t-text-on-dark-faint hover:t-text-primary cursor-pointer"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold t-text-on-dark-soft uppercase tracking-wider mb-1.5">
                                    Software / Skill Name *
                                </label>
                                <input
                                    type="text"
                                    value={editingSkillProf.name}
                                    onChange={e => setEditingSkillProf({ ...editingSkillProf, name: e.target.value })}
                                    placeholder="e.g. AutoCAD, Revit, SketchUp, Figma, React"
                                    className="w-full t-bg-surface t-text-primary text-xs rounded-xl px-4 py-2.5 border t-border focus:border-[#D4AF5A] focus:outline-none transition-all placeholder:t-text-muted"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-bold t-text-on-dark-soft uppercase tracking-wider mb-1.5">
                                    Discipline or Category (Optional)
                                </label>
                                <input
                                    type="text"
                                    value={editingSkillProf.category || ''}
                                    onChange={e => setEditingSkillProf({ ...editingSkillProf, category: e.target.value })}
                                    placeholder="e.g. BIM & CAD Architecture, 3D Visualization, Design"
                                    className="w-full t-bg-surface t-text-primary text-xs rounded-xl px-4 py-2.5 border t-border focus:border-[#D4AF5A] focus:outline-none transition-all placeholder:t-text-muted"
                                />
                            </div>

                            <div>
                                <div className="flex items-center justify-between mb-2">
                                    <label className="text-xs font-bold t-text-on-dark-soft uppercase tracking-wider">
                                        Proficiency Level: <span className="text-[#D4AF5A] font-mono">{editingSkillProf.level}%</span>
                                    </label>
                                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                                        {editingSkillProf.level >= 90 ? 'Master / Expert' : editingSkillProf.level >= 75 ? 'Advanced' : editingSkillProf.level >= 60 ? 'Proficient' : 'Working Knowledge'}
                                    </span>
                                </div>
                                <input
                                    type="range"
                                    min="15"
                                    max="100"
                                    step="5"
                                    value={editingSkillProf.level}
                                    onChange={e => setEditingSkillProf({ ...editingSkillProf, level: parseInt(e.target.value, 10) })}
                                    className="w-full accent-[#D4AF5A] cursor-pointer"
                                />

                                {/* Visual Meter Preview */}
                                <div className="mt-3 p-3.5 rounded-xl t-bg-surface border t-border-faint">
                                    <div className="flex justify-between text-[11px] font-bold mb-1.5">
                                        <span className="t-text-primary">{editingSkillProf.name || 'Skill Name'}</span>
                                        <span className="text-[#D4AF5A] font-mono">{editingSkillProf.level}%</span>
                                    </div>
                                    <div className="w-full h-2 rounded-full t-bg-subtle overflow-hidden">
                                        <div
                                            className="h-full rounded-full bg-gradient-to-r from-[#D4AF5A] to-emerald-400 transition-all duration-150"
                                            style={{ width: `${editingSkillProf.level}%` }}
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center justify-end gap-3 pt-6 border-t t-border-faint mt-6">
                            <button
                                type="button"
                                onClick={() => setIsSkillProfModalOpen(false)}
                                className="px-4 py-2.5 rounded-xl t-bg-subtle hover:t-bg-soft t-text-on-dark-soft hover:t-text-primary text-xs font-bold transition-all cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                disabled={!editingSkillProf.name.trim() || saving}
                                onClick={async () => {
                                    const exists = skillProficiencies.find(x => x.id === editingSkillProf.id);
                                    const updated = exists ? skillProficiencies.map(x => x.id === editingSkillProf.id ? editingSkillProf : x) : [...skillProficiencies, editingSkillProf];
                                    setSkillProficiencies(updated);
                                    setIsSkillProfModalOpen(false);
                                    await save({ skill_proficiencies: updated }, '✓ Skill proficiency saved to portfolio!');
                                }}
                                className="px-5 py-2.5 rounded-xl bg-[#D4AF5A] hover:bg-[#F4D58D] text-[#0D0D0F] text-xs font-bold transition-all shadow-lg shadow-[#D4AF5A]/20 disabled:opacity-40 cursor-pointer"
                            >
                                {saving ? 'Saving...' : 'Save Skill Graph'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* ── LANGUAGE FLUENCY MODAL ───────────────────────────────────────── */}
            {isLangModalOpen && editingLang && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="w-full max-w-md t-bg-card border t-border rounded-3xl p-6 shadow-2xl relative">
                        <div className="flex items-center justify-between pb-4 border-b t-border-faint mb-5">
                            <div className="flex items-center gap-2">
                                <Globe className="w-4 h-4 text-[#D4AF5A]" />
                                <h3 className="font-extrabold text-sm t-text-primary">
                                    {editingLang.language ? `Edit Language: ${editingLang.language}` : 'Add Language Proficiency'}
                                </h3>
                            </div>
                            <button
                                type="button"
                                onClick={() => setIsLangModalOpen(false)}
                                className="p-1 rounded-lg t-text-on-dark-faint hover:t-text-primary cursor-pointer"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold t-text-on-dark-soft uppercase tracking-wider mb-1.5">
                                    Language *
                                </label>
                                <input
                                    type="text"
                                    value={editingLang.language}
                                    onChange={e => setEditingLang({ ...editingLang, language: e.target.value })}
                                    placeholder="e.g. English, Filipino, Japanese, Spanish, Mandarin"
                                    className="w-full t-bg-surface t-text-primary text-xs rounded-xl px-4 py-2.5 border t-border focus:border-[#D4AF5A] focus:outline-none transition-all placeholder:t-text-muted"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-bold t-text-on-dark-soft uppercase tracking-wider mb-2">
                                    Fluency Level
                                </label>
                                <div className="grid grid-cols-2 gap-2">
                                    {[
                                        { key: 'native', label: 'Native / Bilingual', defaultLevel: 100 },
                                        { key: 'fluent', label: 'Full Professional', defaultLevel: 85 },
                                        { key: 'conversational', label: 'Conversational', defaultLevel: 65 },
                                        { key: 'basic', label: 'Elementary / Basic', defaultLevel: 40 },
                                    ].map(f => (
                                        <button
                                            key={f.key}
                                            type="button"
                                            onClick={() => setEditingLang({ ...editingLang, fluency: f.key as any, level: f.defaultLevel })}
                                            className={`p-2.5 rounded-xl text-left border text-xs font-bold transition-all cursor-pointer ${editingLang.fluency === f.key
                                                ? 'bg-[#D4AF5A]/15 border-[#D4AF5A] t-text-gold-label shadow-sm'
                                                : 't-bg-surface border-transparent t-text-secondary hover:t-bg-subtle'
                                                }`}
                                        >
                                            <div className="font-extrabold">{f.label}</div>
                                            <div className="text-[10px] opacity-75 font-mono">{f.defaultLevel}% default</div>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <div className="flex items-center justify-between mb-1.5">
                                    <label className="text-xs font-bold t-text-on-dark-soft uppercase tracking-wider">
                                        Fine-tune Percentage: <span className="text-[#D4AF5A] font-mono">{editingLang.level}%</span>
                                    </label>
                                </div>
                                <input
                                    type="range"
                                    min="20"
                                    max="100"
                                    step="5"
                                    value={editingLang.level}
                                    onChange={e => setEditingLang({ ...editingLang, level: parseInt(e.target.value, 10) })}
                                    className="w-full accent-[#D4AF5A] cursor-pointer"
                                />
                            </div>
                        </div>

                        <div className="flex items-center justify-end gap-3 pt-6 border-t t-border-faint mt-6">
                            <button
                                type="button"
                                onClick={() => setIsLangModalOpen(false)}
                                className="px-4 py-2.5 rounded-xl t-bg-subtle hover:t-bg-soft t-text-on-dark-soft hover:t-text-primary text-xs font-bold transition-all cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                disabled={!editingLang.language.trim() || saving}
                                onClick={async () => {
                                    const exists = languages.find(x => x.id === editingLang.id);
                                    const updated = exists ? languages.map(x => x.id === editingLang.id ? editingLang : x) : [...languages, editingLang];
                                    setLanguages(updated);
                                    setIsLangModalOpen(false);
                                    await save({ languages: updated }, '✓ Language proficiency saved to portfolio!');
                                }}
                                className="px-5 py-2.5 rounded-xl bg-[#D4AF5A] hover:bg-[#F4D58D] text-[#0D0D0F] text-xs font-bold transition-all shadow-lg shadow-[#D4AF5A]/20 disabled:opacity-40 cursor-pointer"
                            >
                                {saving ? 'Saving...' : 'Save Language'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* ── FLOATING QUICK-ACTION SAVE DOCK ──────────────────────────── */}
            {showFloatingDock && (
                <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 animate-in fade-in slide-in-from-bottom-4 duration-300">
                    <div className="flex items-center gap-2.5 p-2 px-3.5 rounded-full bg-[#151518]/95 dark:bg-[#151518]/95 border border-[#D4AF5A]/40 backdrop-blur-xl shadow-2xl text-xs">
                        {saving ? (
                            <div className="flex items-center gap-2 text-white px-2 py-1 font-semibold">
                                <span className="inline-block animate-spin w-3.5 h-3.5 border-2 border-[#D4AF5A] border-t-transparent rounded-full" />
                                <span>Saving...</span>
                            </div>
                        ) : saved ? (
                            <div className="flex items-center gap-1.5 text-emerald-400 px-2 py-1 font-bold">
                                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                                <span className="max-w-[200px] sm:max-w-xs truncate">{saveSuccessMessage}</span>
                            </div>
                        ) : (
                            <div className="flex items-center gap-1.5 text-white/70 px-2 py-1 font-medium">
                                <Sparkles className="w-3.5 h-3.5 text-[#D4AF5A] shrink-0" />
                                <span>Portfolio Studio</span>
                            </div>
                        )}

                        <div className="h-4 w-[1px] bg-white/20 mx-0.5" />

                        <button
                            type="button"
                            onClick={() => save()}
                            disabled={saving}
                            className="px-4 py-1.5 rounded-full bg-[#D4AF5A] hover:bg-[#F4D58D] text-[#0D0D0F] font-bold text-xs transition-all flex items-center gap-1.5 shadow-md shadow-[#D4AF5A]/20 cursor-pointer disabled:opacity-50"
                        >
                            <Save className="w-3.5 h-3.5" />
                            <span>Save Changes</span>
                        </button>


                        {user?.username && (
                            <a
                                href={`/p/${user.username}/portfolio`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white font-semibold text-xs transition-all flex items-center gap-1 cursor-pointer"
                                title="Open live public portfolio in new tab"
                            >
                                <ExternalLink className="w-3.5 h-3.5 text-[#D4AF5A]" />
                                <span className="hidden sm:inline">View Live</span>
                            </a>
                        )}
                    </div>
                </div>
            )}
        </DashboardLayout>
    );
}
