import { Head, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import DashboardLayout from '@/Layouts/DashboardLayout';
import FileUpload from '@/Components/FileUpload';
import PortfolioLivePreview from '@/Components/PortfolioLivePreview';
import { Portfolio, PortfolioTemplate, PageProps, LayoutConfig } from '@/types';
import axios from 'axios';
import { Lightbulb, Building, Star, Save, Target, Eye, BarChart, Landmark, Briefcase, GraduationCap, Trophy } from 'lucide-react';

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

const defaultConfig: LayoutConfig = {
    accent_color: '#7c3aed',
    bg_style: 'dark',
    font_family: 'Outfit',
    hero_layout: 'centered',
    projects_layout: 'grid',
    show_sections: ['hero', 'projects', 'skills', 'timeline', 'certs'],
};

export default function PortfolioDashboard({ portfolio, templates }: PortfolioDashboardProps) {
    const { auth } = usePage<PageProps>().props;
    const user = auth.user as any;
    const isBusiness = user?.account_type === 'business' || user?.is_business;

    const [activeTab, setActiveTab] = useState<'templates' | 'hero' | 'projects' | 'skills' | 'timeline'>('templates');
    const [selectedTemplateId, setSelectedTemplateId] = useState<number | null>(portfolio?.template_id || null);
    
    const initialData = portfolio?.custom_data || {};
    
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
    
    const [experiences, setExperiences] = useState<ExperienceData[]>(Array.isArray(initialData.experiences) ? initialData.experiences : []);
    const [education, setEducation] = useState<EducationData[]>(Array.isArray(initialData.education) ? initialData.education : []);
    const [certifications, setCertifications] = useState<CertificationData[]>(Array.isArray(initialData.certifications) ? initialData.certifications : []);
    
    const [saving, setSaving] = useState(false);
    const [saved, setSaved] = useState(false);
    const [error, setError] = useState('');
    const [showPreview, setShowPreview] = useState(typeof window !== 'undefined' && window.innerWidth >= 1024);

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

    // ── Save ─────────────────────────────────────────────────────────────────
    async function save() {
        if (!selectedTemplateId) return;
        
        setSaving(true);
        setError('');
        try {
            await axios.patch('/dashboard/portfolio', {
                template_id: selectedTemplateId,
                custom_data: { 
                    hero_statement: heroStatement,
                    about_us: aboutUs,
                    company_mission: companyMission,
                    company_vision: companyVision,
                    cta_text: ctaText,
                    cta_link: ctaLink,
                    highlights,
                    projects,
                    skills: skillsInput.split(',').map(s => s.trim()).filter(Boolean),
                    experiences,
                    education,
                    certifications
                },
            });
            setSaved(true);
            setTimeout(() => setSaved(false), 3000);
        } catch (err: any) {
            setError(err?.response?.data?.message || 'Failed to save portfolio.');
        } finally {
            setSaving(false);
        }
    }

    // ── Notice for unsubscribed users ─────────────────────────────────────────
    const canPublish = user?.nfc_active || user?.system_role === 'admin';

    // ── Render ────────────────────────────────────────────────────────────────
    return (
        <DashboardLayout title="Digital Portfolio">
            <Head title="Portfolio Editor — ArhiLikha" />

            <style>{`
                .nav-tab { padding: 12px 18px; font-size: 14px; font-weight: 600; color: rgba(255,255,255,0.4); border-bottom: 2px solid transparent; cursor: pointer; transition: all 0.2s; white-space: nowrap; }
                .nav-tab.active { color: white; border-bottom-color: #7c3aed; }
                .nav-tab:hover:not(.active) { color: rgba(255,255,255,0.8); }
                
                .template-card {
                    background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.08);
                    border-radius: 16px; overflow: hidden; cursor: pointer; transition: all 0.2s;
                }
                .template-card.selected { border-color: #7c3aed; box-shadow: 0 0 0 1px #7c3aed; }
                
                .item-card { background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.08); border-radius: 16px; display: flex; align-items: center; padding: 16px; gap: 16px; margin-bottom: 12px; }
                
                .btn-primary {
                    background: linear-gradient(135deg, #7c3aed, #6d28d9); color: white;
                    border: none; border-radius: 12px; padding: 12px 24px; font-weight: 600;
                    cursor: pointer; transition: all 0.2s; display: inline-flex; align-items: center; justify-content: center; gap: 8px;
                }
                .btn-primary:hover:not(:disabled) { filter: brightness(1.15); }
                .btn-primary:disabled { opacity: 0.5; cursor: not-allowed; }

                .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.8); backdrop-filter: blur(8px); z-index: 50; display: flex; align-items: center; justify-content: center; padding: 20px; }
                .modal-content { background: #0b1120; border: 1px solid rgba(255,255,255,0.1); border-radius: 24px; width: 100%; max-width: 600px; max-height: 90vh; overflow-y: auto; padding: 32px; position: relative; }
                
                .field-label { display: block; font-size: 12px; font-weight: 600; color: rgba(255,255,255,0.4); text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 8px; }
                .field-input, .field-textarea {
                    width: 100%; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1);
                    border-radius: 12px; padding: 12px 16px; font-size: 14px; color: white;
                    outline: none; transition: border-color 0.2s; font-family: inherit; box-sizing: border-box; margin-bottom: 16px;
                }
                .field-input:focus, .field-textarea:focus { border-color: #7c3aed; }
                .field-textarea { resize: vertical; min-height: 100px; }

                @media (max-width: 768px) {
                    .desktop-tabs { display: none !important; }
                    .mobile-nav { 
                        display: flex !important; 
                        position: fixed; 
                        bottom: 0; left: 0; right: 0; 
                        background: rgba(7,11,26,0.95); 
                        backdrop-filter: blur(12px); 
                        z-index: 40; 
                        padding: 16px 20px; 
                        border-top: 1px solid rgba(255,255,255,0.1); 
                        margin: 0; 
                    }
                    .portfolio-content-wrap { padding-bottom: 80px; }
                }
                @media (min-width: 769px) {
                    .mobile-nav { display: none !important; }
                }
                @media (max-width: 1023px) {
                    .mobile-preview-overlay {
                        position: fixed; inset: 0; z-index: 100; background: rgba(0,0,0,0.9);
                        backdrop-filter: blur(10px); display: flex; flex-direction: column; padding: 20px;
                        padding-top: 60px;
                    }
                    .mobile-preview-close {
                        position: absolute; top: 16px; right: 16px; background: rgba(255,255,255,0.1); color: white;
                        border: none; border-radius: 50%; width: 36px; height: 36px; display: flex; align-items: center;
                        justify-content: center; cursor: pointer; z-index: 101; font-size: 16px;
                    }
                    .desktop-preview-pane { display: none !important; }
                }
                @media (min-width: 1024px) {
                    .desktop-preview-pane { display: block !important; }
                    .mobile-preview-overlay { display: none !important; }
                }
            `}</style>

            <div style={{ display: 'flex', gap: '24px', alignItems: 'flex-start' }}>
                <div className="portfolio-content-wrap" style={{ flex: 1, minWidth: 0 }}>

            {!canPublish && (
                <div style={{ marginBottom: '24px', padding: '16px 20px', background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.2)', borderRadius: '12px', display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                    <span style={{ fontSize: "20px" }}><Lightbulb className="inline-block w-5 h-5 mr-1 align-text-bottom" /></span>
                    <div>
                        <h4 style={{ fontWeight: 700, color: "#fbbf24', margin: '0 0 4px 0" }}>Preview Mode Only</h4>
                        <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '13px', margin: 0 }}>
                            You can build and save your portfolio, but it won't be visible to the public until you purchase and activate an NFC card.
                        </p>
                    </div>
                </div>
            )}

            {user?.parent_id && (
                <div style={{ marginBottom: '24px', padding: '16px 20px', background: 'rgba(124,58,237,0.12)', border: '1px solid rgba(124,58,237,0.3)', borderRadius: '12px', display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                    <span style={{ fontSize: "20px" }}><Building className="inline-block w-5 h-5 mr-1 align-text-bottom" /></span>
                    <div>
                        <h4 style={{ fontWeight: 700, color: "#a78bfa', margin: '0 0 4px 0" }}>Business Representative Account</h4>
                        <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '13px', margin: 0 }}>
                            Your portfolio automatically combines your personal representative profile at the upper portion with your company's official portfolio projects and details at the lower portion.
                        </p>
                    </div>
                </div>
            )}

            {/* MOBILE NAVIGATION */}
            <div className="mobile-nav" style={{ display: 'none', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ fontSize: '14px', fontWeight: 700, color: '#a78bfa' }}>
                    {activeTab === 'templates' && '1. Layout'}
                    {activeTab === 'hero' && '2. Hero & CTA'}
                    {activeTab === 'projects' && '3. Projects & Gallery'}
                    {activeTab === 'skills' && (isBusiness ? '4. Services' : '4. Skills')}
                    {activeTab === 'timeline' && (isBusiness ? '5. Milestones & Licenses' : '5. Timeline & Certs')}
                </div>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    {user?.username && (
                        <button
                            type="button"
                            onClick={() => setShowPreview(!showPreview)}
                            style={{ background: showPreview ? 'rgba(139,92,246,0.25)' : 'rgba(255,255,255,0.05)', color: showPreview ? '#c4b5fd' : 'white', border: '1px solid rgba(139,92,246,0.35)', padding: '8px', borderRadius: '8px', fontSize: '14px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                        >
                            <Star className="inline-block w-5 h-5 mr-1 align-text-bottom" />
                        </button>
                    )}
                    {activeTab !== 'timeline' && (
                        <button 
                            onClick={() => {
                                if (activeTab === 'templates') {
                                    if (!selectedTemplateId) { alert('Please select a template first'); return; }
                                    setActiveTab('hero');
                                } else if (activeTab === 'hero') setActiveTab('projects');
                                else if (activeTab === 'projects') setActiveTab('skills');
                                else if (activeTab === 'skills') setActiveTab('timeline');
                            }} 
                            style={{ background: 'rgba(255,255,255,0.1)', color: 'white', border: 'none', padding: '8px 14px', borderRadius: '8px', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}
                        >
                            Next →
                        </button>
                    )}
                    <button onClick={save} disabled={saving} style={{ background: '#34d399', color: 'black', border: 'none', padding: '8px 14px', borderRadius: '8px', fontSize: '13px', fontWeight: 700, cursor: 'pointer' }}>
                        {saving ? 'Saving...' : 'Save'}
                    </button>
                </div>
            </div>

            {/* DESKTOP TABS */}
            <div className="desktop-tabs" style={{ display: 'flex', gap: '8px', borderBottom: '1px solid rgba(255,255,255,0.1)', marginBottom: '24px', overflowX: 'auto', paddingBottom: '8px' }}>
                <button className={`nav-tab ${activeTab === 'templates' ? 'active' : ''}`} onClick={() => setActiveTab('templates')}>1. Layout</button>
                <button className={`nav-tab ${activeTab === 'hero' ? 'active' : ''}`} onClick={() => selectedTemplateId && setActiveTab('hero')} style={{ opacity: selectedTemplateId ? 1 : 0.3 }}>2. Hero & CTA</button>
                <button className={`nav-tab ${activeTab === 'projects' ? 'active' : ''}`} onClick={() => selectedTemplateId && setActiveTab('projects')} style={{ opacity: selectedTemplateId ? 1 : 0.3 }}>3. Projects & Gallery</button>
                <button className={`nav-tab ${activeTab === 'skills' ? 'active' : ''}`} onClick={() => selectedTemplateId && setActiveTab('skills')} style={{ opacity: selectedTemplateId ? 1 : 0.3 }}>
                    {isBusiness ? '4. Services & Capabilities' : '4. Skills'}
                </button>
                <button className={`nav-tab ${activeTab === 'timeline' ? 'active' : ''}`} onClick={() => selectedTemplateId && setActiveTab('timeline')} style={{ opacity: selectedTemplateId ? 1 : 0.3 }}>
                    {isBusiness ? '5. Milestones & Credentials' : '5. Timeline & Certs'}
                </button>
                
                <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '12px' }}>
                    {user?.username && (
                        <button
                            type="button"
                            onClick={() => setShowPreview(!showPreview)}
                            style={{
                                background: showPreview ? 'rgba(139,92,246,0.25)' : 'rgba(255,255,255,0.05)',
                                border: '1px solid rgba(139,92,246,0.35)',
                                color: showPreview ? '#c4b5fd' : 'rgba(255,255,255,0.7)',
                                padding: '8px 14px',
                                borderRadius: '10px',
                                fontSize: '13px',
                                fontWeight: 700,
                                cursor: 'pointer',
                                transition: 'all 0.2s',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '6px',
                            }}
                        >
                            <Star className="inline-block w-5 h-5 mr-1 align-text-bottom" /> {showPreview ? 'Hide Preview' : 'Show Device Preview'}
                        </button>
                    )}
                    {saved && <span style={{ color: '#34d399', fontSize: '13px', fontWeight: 600 }}>✓ Saved</span>}
                    {error && <span style={{ color: '#f87171', fontSize: '13px' }}><Star className="inline-block w-5 h-5 mr-1 align-text-bottom" /> {error}</span>}
                    <button className="btn-primary" onClick={save} disabled={saving} style={{ padding: '8px 16px', fontSize: '13px' }}>
                        {saving ? 'Saving...' : <><Save className="inline-block w-5 h-5 mr-1 align-text-bottom" /> Save</>}
                    </button>
                </div>
            </div>

            {/* TAB: TEMPLATES */}
            {activeTab === "templates" && (
                <div>
                    <h2 style={{ fontSize: '20px', fontWeight: 700, marginBottom: '20px' }}>Select a Design Template</h2>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 20 }}>
                        {templates.map(tpl => {
                            const lc: LayoutConfig = { ...defaultConfig, ...(tpl.layout_config as any) };
                            const bgPreview = lc.bg_style === 'light' ? '#f9fafb' : '#030712';
                            const isSelected = selectedTemplateId === tpl.id;
                            return (
                                <div
                                    key={tpl.id}
                                    onClick={() => setSelectedTemplateId(tpl.id)}
                                    className={`template-card ${isSelected ? 'selected' : ''}`}
                                    style={{ 
                                        background: 'rgba(255,255,255,0.02)', 
                                        border: `1px solid ${isSelected ? lc.accent_color : (tpl.is_published ? lc.accent_color + '44' : 'rgba(255,255,255,0.08)')}`, 
                                        borderRadius: 16, 
                                        overflow: 'hidden', 
                                        transition: 'all 0.2s',
                                        boxShadow: isSelected ? `0 0 0 2px ${lc.accent_color}, 0 12px 40px ${lc.accent_color}33` : 'none',
                                    }}
                                    onMouseEnter={e => { if (!isSelected) { (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-4px)'; (e.currentTarget as HTMLDivElement).style.boxShadow = `0 12px 40px ${lc.accent_color}22`; } }}
                                    onMouseLeave={e => { if (!isSelected) { (e.currentTarget as HTMLDivElement).style.transform = ''; (e.currentTarget as HTMLDivElement).style.boxShadow = 'none'; } }}
                                >
                                    <div style={{ height: 140, background: bgPreview, overflow: 'hidden', borderBottom: `1px solid ${lc.accent_color}33`, padding: 8, fontFamily: lc.font_family, display: 'flex', flexDirection: 'column', gap: 6 }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                            <div style={{ width: 18, height: 18, borderRadius: '50%', background: `linear-gradient(135deg, ${lc.accent_color}, ${lc.accent_color}88)` }} />
                                            <div style={{ flex: 1, height: 4, background: lc.bg_style === 'light' ? '#111' : 'white', borderRadius: 3, opacity: 0.7 }} />
                                        </div>
                                        <div style={{ display: 'grid', gridTemplateColumns: lc.projects_layout === 'grid' ? '1fr 1fr 1fr' : lc.projects_layout === 'masonry' ? '1fr 1fr' : '1fr', gap: 4, marginTop: 4 }}>
                                            {(lc.projects_layout === 'grid' ? [1,2,3] : [1,2]).map(i => (
                                                <div key={i} style={{ height: lc.projects_layout === 'cinematic' ? 32 : 36, background: `${lc.accent_color}22`, borderRadius: 4, border: `1px solid ${lc.accent_color}44` }} />
                                            ))}
                                        </div>
                                        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                                            {['S', 'K', 'I', 'L'].map((c, i) => (
                                                <div key={i} style={{ padding: '2px 6px', background: `${lc.accent_color}22`, borderRadius: 4, fontSize: 9, color: lc.accent_color, fontWeight: 700 }}>{c}</div>
                                            ))}
                                        </div>
                                        <div style={{ height: 3, background: `linear-gradient(90deg, ${lc.accent_color}, transparent)`, borderRadius: 99, marginTop: 'auto' }} />
                                    </div>

                                    <div style={{ padding: '16px 20px' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                                            <span style={{ fontWeight: 800, fontSize: 16 }}>{tpl.name}</span>
                                            {isSelected && (
                                                <span style={{
                                                    fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 99,
                                                    background: `${lc.accent_color}22`,
                                                    color: lc.accent_color,
                                                    border: `1px solid ${lc.accent_color}55`,
                                                }}>
                                                    Selected
                                                </span>
                                            )}
                                        </div>
                                        {tpl.description && <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)', margin: '0 0 10px', lineHeight: 1.4 }}>{tpl.description}</p>}
                                        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                                            <span style={{ width: 14, height: 14, borderRadius: '50%', background: lc.accent_color, border: '2px solid rgba(255,255,255,0.15)', display: 'inline-block', flexShrink: 0 }} />
                                            <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.35)', fontWeight: 600 }}>{lc.bg_style} • {lc.hero_layout} • {lc.projects_layout} • {lc.font_family}</span>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* TAB: HERO & CTA */}
            {activeTab === 'hero' && (
                <div style={{ maxWidth: '650px' }}>
                    <h2 style={{ fontSize: '20px', fontWeight: 700, marginBottom: '24px' }}>Hero & Gateway</h2>
                    
                    <label className="field-label">The Hero Statement (Hook)</label>
                    <textarea className="field-textarea" value={heroStatement} onChange={e => setHeroStatement(e.target.value)} placeholder={isBusiness ? 'e.g. Building sustainable architectural landmarks and commercial spaces since 2014.' : "e.g. Hi, I'm Alex. I design high-converting visual identities..."} style={{ minHeight: '80px' }} />
                    <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)', marginTop: '-8px', marginBottom: '24px' }}>1-to-2 sentence powerhouse that defines your company mission or core value proposition.</p>

                    {/* Company About Us, Mission & Vision for Business Accounts */}
                    {isBusiness && (
                        <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px', padding: '20px', marginBottom: '24px' }}>
                            <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#a78bfa', margin: '0 0 16px 0' }}>Company Story, Mission & Vision</h3>
                            
                            <label className="field-label">Company About Us / Overview</label>
                            <textarea 
                                className="field-textarea" 
                                value={aboutUs} 
                                onChange={e => setAboutUs(e.target.value)} 
                                placeholder="Share your company's background, story, and what sets your business apart..." 
                                style={{ minHeight: '100px' }} 
                            />

                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px', marginTop: '12px' }}>
                                <div>
                                    <label className="field-label"><Target className="inline-block w-5 h-5 mr-1 align-text-bottom" /> Company Mission Statement</label>
                                    <textarea 
                                        className="field-textarea" 
                                        value={companyMission} 
                                        onChange={e => setCompanyMission(e.target.value)} 
                                        placeholder="e.g. To deliver innovative, sustainable, and reliable construction & design solutions..." 
                                        style={{ minHeight: '80px', marginBottom: 0 }} 
                                    />
                                </div>
                                <div>
                                    <label className="field-label"><Eye className="inline-block w-5 h-5 mr-1 align-text-bottom" /> Company Vision Statement</label>
                                    <textarea 
                                        className="field-textarea" 
                                        value={companyVision} 
                                        onChange={e => setCompanyVision(e.target.value)} 
                                        placeholder="e.g. To be the premier architectural and engineering partner recognized nationwide by 2030." 
                                        style={{ minHeight: '80px', marginBottom: 0 }} 
                                    />
                                </div>
                            </div>
                        </div>
                    )}

                    <label className="field-label">Call To Action (CTA) Button Text</label>
                    <input className="field-input" value={ctaText} onChange={e => setCtaText(e.target.value)} placeholder="e.g. Request a Quote / Book Consultation" />

                    <label className="field-label">CTA Link</label>
                    <input className="field-input" value={ctaLink} onChange={e => setCtaLink(e.target.value)} placeholder="e.g. /p/yourusername or https://calendly.com/..." />

                    {/* Key Business Highlights / Statistics */}
                    {isBusiness && (
                        <div style={{ marginTop: '32px', paddingTop: '24px', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
                            <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '8px', color: '#a78bfa' }}>Key Business Highlights & Statistics</h3>
                            <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)', marginBottom: '20px' }}>
                                Highlight company achievements to build immediate trust (e.g. "10+ Years in Business", "250+ Completed Projects", "99% Client Satisfaction").
                            </p>

                            {highlights.map((h) => (
                                <div key={h.id} className="item-card">
                                    <div style={{ width: '40px', height: '40px', background: 'rgba(124,58,237,0.2)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: "18px" }}><BarChart className="inline-block w-5 h-5 mr-1 align-text-bottom" /></div>
                                    <div style={{ flex: 1 }}>
                                        <div style={{ fontWeight: 800, color: "#34d399', fontSize: '16px" }}>{h.value}</div>
                                        <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{h.label}</div>
                                    </div>
                                    <div style={{ display: 'flex', gap: '8px' }}>
                                        <button onClick={() => { setEditingHighlight({...h}); setIsHighlightModalOpen(true); }} style={{ background: 'rgba(255,255,255,0.05)', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer' }}>Edit</button>
                                        <button onClick={() => setHighlights(highlights.filter(x => x.id !== h.id))} style={{ background: 'rgba(239,68,68,0.1)', color: '#f87171', border: 'none', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer' }}>Delete</button>
                                    </div>
                                </div>
                            ))}

                            <button onClick={() => { setEditingHighlight({ id: uuidv4(), label: '', value: '' }); setIsHighlightModalOpen(true); }} style={{ width: '100%', padding: '14px', background: 'rgba(255,255,255,0.03)', border: '1px dashed rgba(255,255,255,0.15)', borderRadius: '12px', color: 'rgba(255,255,255,0.6)', cursor: 'pointer', fontSize: '13px', fontWeight: 600 }}>
                                + Add Key Statistic / Highlight
                            </button>
                        </div>
                    )}
                </div>
            )}

            {/* TAB: PROJECTS */}
            {activeTab === 'projects' && (
                <div>
                    <h2 style={{ fontSize: '20px', fontWeight: 700, marginBottom: '24px' }}>
                        {isBusiness ? 'Featured Case Studies & Commercial Portfolio' : 'Selected Works & Gallery'}
                    </h2>
                    
                    {projects.map((p, index) => (
                        <div key={p.id} className="item-card">
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                <button onClick={() => {
                                    const arr = [...projects];
                                    if(index > 0) { [arr[index-1], arr[index]] = [arr[index], arr[index-1]]; setProjects(arr); }
                                }} style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer' }}>▲</button>
                                <button onClick={() => {
                                    const arr = [...projects];
                                    if(index < arr.length-1) { [arr[index+1], arr[index]] = [arr[index], arr[index+1]]; setProjects(arr); }
                                }} style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer' }}>▼</button>
                            </div>
                            <div style={{ width: '60px', height: '60px', background: 'rgba(0,0,0,0.3)', borderRadius: '8px', overflow: 'hidden' }}>
                                {p.image && <img src={p.image} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}
                            </div>
                            <div style={{ flex: 1 }}>
                                <div style={{ fontWeight: 700 }}>{p.title}</div>
                                <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.4)' }}>
                                    {p.subtitle} {p.client_name ? `• Client: ${p.client_name}` : ''} • {p.gallery_images?.length || 0} photos
                                </div>
                            </div>
                            <div style={{ display: 'flex', gap: '8px' }}>
                                <button onClick={() => { setEditingProject({...p, gallery_images: p.gallery_images || []}); setProjectTagsInput(p.tags?.join(', ') || ''); setIsProjectModalOpen(true); }} style={{ background: 'rgba(255,255,255,0.05)', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer' }}>Edit</button>
                                <button onClick={() => setProjects(projects.filter(x => x.id !== p.id))} style={{ background: 'rgba(239,68,68,0.1)', color: '#f87171', border: 'none', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer' }}>Delete</button>
                            </div>
                        </div>
                    ))}

                    <button onClick={() => { setEditingProject({ id: uuidv4(), title: '', subtitle: '', client_name: '', challenge: '', process: '', result: '', image: '', gallery_images: [], link: '', tags: [] }); setProjectTagsInput(''); setIsProjectModalOpen(true); }} style={{ width: '100%', padding: '16px', background: 'rgba(255,255,255,0.03)', border: '2px dashed rgba(255,255,255,0.15)', borderRadius: '16px', color: 'rgba(255,255,255,0.5)', cursor: 'pointer' }}>
                        + Add {isBusiness ? 'Case Study / Commercial Project' : 'Project'}
                    </button>
                </div>
            )}

            {/* TAB: SKILLS / SERVICES */}
            {activeTab === 'skills' && (
                <div style={{ maxWidth: '600px' }}>
                    <h2 style={{ fontSize: '20px', fontWeight: 700, marginBottom: '24px' }}>
                        {isBusiness ? 'Core Services & Capabilities' : 'Skill & Tool Stack'}
                    </h2>
                    <label className="field-label">
                        {isBusiness ? 'List of Services & Capabilities (Comma-separated)' : 'List of Skills (Comma-separated badges)'}
                    </label>
                    <textarea 
                        className="field-textarea" 
                        value={skillsInput} 
                        onChange={e => setSkillsInput(e.target.value)} 
                        placeholder={isBusiness ? "Architectural Design, Project Management, Turnkey Construction, Interior Fit-Out..." : "Python, Figma, Agile Management, Financial Auditing, React..."} 
                        style={{ minHeight: '120px' }} 
                    />
                    <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)', marginTop: '-8px' }}>
                        {isBusiness ? 'These will be displayed as official service badges in your company portfolio.' : 'These will be rendered as clean, modern categorical text badges in your portfolio.'}
                    </p>
                </div>
            )}

            {/* TAB: TIMELINE & CERTS */}
            {activeTab === 'timeline' && (
                <div>
                    <h2 style={{ fontSize: '20px', fontWeight: 700, marginBottom: '24px' }}>
                        {isBusiness ? 'Company History & Growth Milestones' : 'Experience Timeline'}
                    </h2>
                    {experiences.map((exp) => (
                        <div key={exp.id} className="item-card">
                            <div style={{ width: '40px', height: '40px', background: 'rgba(255,255,255,0.1)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: "20px" }}>
                                {isBusiness ? <Landmark className="inline-block w-5 h-5 mr-1 align-text-bottom" /> : <Briefcase className="inline-block w-5 h-5 mr-1 align-text-bottom" />}
                            </div>
                            <div style={{ flex: 1 }}>
                                <div style={{ fontWeight: 700 }}>{exp.role} {exp.company ? `at ${exp.company}` : ''}</div>
                                <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.4)' }}>{exp.start_date} — {exp.end_date}</div>
                            </div>
                            <div style={{ display: 'flex', gap: '8px' }}>
                                <button onClick={() => { setEditingExp({...exp}); setIsExpModalOpen(true); }} style={{ background: 'rgba(255,255,255,0.05)', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer' }}>Edit</button>
                                <button onClick={() => setExperiences(experiences.filter(x => x.id !== exp.id))} style={{ background: 'rgba(239,68,68,0.1)', color: '#f87171', border: 'none', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer' }}>Delete</button>
                            </div>
                        </div>
                    ))}
                    <button onClick={() => { setEditingExp({ id: uuidv4(), role: '', company: '', start_date: '', end_date: '', description: '' }); setIsExpModalOpen(true); }} style={{ width: '100%', padding: '16px', background: 'rgba(255,255,255,0.03)', border: '2px dashed rgba(255,255,255,0.15)', borderRadius: '16px', color: 'rgba(255,255,255,0.5)', cursor: 'pointer', marginBottom: '40px' }}>
                        + Add {isBusiness ? 'Company Milestone' : 'Experience'}
                    </button>

                    {/* Hide Educational Background for Business Accounts */}
                    {!isBusiness && (
                        <>
                            <h2 style={{ fontSize: '20px', fontWeight: 700, marginBottom: '24px' }}>Educational Background</h2>
                            {education.map((edu) => (
                                <div key={edu.id} className="item-card">
                                    <div style={{ width: '40px', height: '40px', background: 'rgba(255,255,255,0.1)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: "20px" }}>
                                        <GraduationCap className="inline-block w-5 h-5 mr-1 align-text-bottom" />
                                    </div>
                                    <div style={{ flex: 1 }}>
                                        <div style={{ fontWeight: 700 }}>{edu.degree}</div>
                                        <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.4)' }}>{edu.institution} • {edu.start_date} — {edu.end_date}</div>
                                    </div>
                                    <div style={{ display: 'flex', gap: '8px' }}>
                                        <button onClick={() => { setEditingEdu({...edu}); setIsEduModalOpen(true); }} style={{ background: 'rgba(255,255,255,0.05)', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer' }}>Edit</button>
                                        <button onClick={() => setEducation(education.filter(x => x.id !== edu.id))} style={{ background: 'rgba(239,68,68,0.1)', color: '#f87171', border: 'none', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer' }}>Delete</button>
                                    </div>
                                </div>
                            ))}
                            <button onClick={() => { setEditingEdu({ id: uuidv4(), degree: '', institution: '', start_date: '', end_date: '', description: '' }); setIsEduModalOpen(true); }} style={{ width: '100%', padding: '16px', background: 'rgba(255,255,255,0.03)', border: '2px dashed rgba(255,255,255,0.15)', borderRadius: '16px', color: 'rgba(255,255,255,0.5)', cursor: 'pointer', marginBottom: '40px' }}>
                                + Add Educational Background
                            </button>
                        </>
                    )}

                    <h2 style={{ fontSize: '20px', fontWeight: 700, marginBottom: '24px' }}>
                        {isBusiness ? 'Accreditations, Licenses & Awards' : 'Certifications & Awards'}
                    </h2>
                    {certifications.map((cert) => (
                        <div key={cert.id} className="item-card">
                            <div style={{ width: '40px', height: '40px', background: 'rgba(0,0,0,0.3)', borderRadius: '4px', overflow: 'hidden' }}>
                                {cert.image ? <img src={cert.image} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <div style={{width:'100%',height:'100%',display:'flex',alignItems:'center',justifyContent:'center'}}><Trophy className="inline-block w-5 h-5 mr-1 align-text-bottom" /></div>}
                            </div>
                            <div style={{ flex: 1 }}>
                                <div style={{ fontWeight: 700 }}>{cert.name}</div>
                                <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.4)' }}>{cert.issuer} • {cert.date}</div>
                            </div>
                            <div style={{ display: 'flex', gap: '8px' }}>
                                <button onClick={() => { setEditingCert({...cert}); setIsCertModalOpen(true); }} style={{ background: 'rgba(255,255,255,0.05)', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer' }}>Edit</button>
                                <button onClick={() => setCertifications(certifications.filter(x => x.id !== cert.id))} style={{ background: 'rgba(239,68,68,0.1)', color: '#f87171', border: 'none', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer' }}>Delete</button>
                            </div>
                        </div>
                    ))}
                    <button onClick={() => { setEditingCert({ id: uuidv4(), name: '', issuer: '', date: '', link: '', image: '' }); setIsCertModalOpen(true); }} style={{ width: '100%', padding: '16px', background: 'rgba(255,255,255,0.03)', border: '2px dashed rgba(255,255,255,0.15)', borderRadius: '16px', color: 'rgba(255,255,255,0.5)', cursor: 'pointer' }}>
                        + Add {isBusiness ? 'Accreditation / License' : 'Certification'}
                    </button>
                </div>
            )}

            {/* MODALS */}
            
            {/* Project Modal */}
            {isProjectModalOpen && editingProject && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <h3 style={{ fontSize: '20px', fontWeight: 800, margin: '0 0 24px 0' }}>Case Study / Project</h3>
                        
                        <label className="field-label">Project Title</label>
                        <input className="field-input" value={editingProject.title} onChange={e => setEditingProject({...editingProject, title: e.target.value})} />

                        <label className="field-label">Subtitle / Scope</label>
                        <input className="field-input" value={editingProject.subtitle} onChange={e => setEditingProject({...editingProject, subtitle: e.target.value})} />

                        <label className="field-label">Client Name / Partner (Optional)</label>
                        <input className="field-input" value={editingProject.client_name || ""} onChange={e => setEditingProject({...editingProject, client_name: e.target.value})} placeholder="e.g. Metro Health Group / City Development Corp" />

                        <label className="field-label">The Challenge (What problem needed solving?)</label>
                        <textarea className="field-textarea" style={{minHeight:'60px'}} value={editingProject.challenge} onChange={e => setEditingProject({...editingProject, challenge: e.target.value})} />

                        <label className="field-label">The Process (What actions were taken?)</label>
                        <textarea className="field-textarea" style={{minHeight:'60px'}} value={editingProject.process} onChange={e => setEditingProject({...editingProject, process: e.target.value})} />

                        <label className="field-label">The Result (Outcomes / Client Deliverable)</label>
                        <textarea className="field-textarea" style={{minHeight:'60px'}} value={editingProject.result} onChange={e => setEditingProject({...editingProject, result: e.target.value})} />

                        <label className="field-label">Cover Image</label>
                        <div style={{ marginBottom: '16px' }}><FileUpload endpoint="/upload/portfolio-image" fieldName="image" currentUrl={editingProject.image || null} onSuccess={url => setEditingProject({...editingProject, image: url})} /></div>

                        <label className="field-label">Gallery Images (Optional - Upload photos of finished project)</label>
                        <div style={{ marginBottom: '16px' }}>
                            <FileUpload endpoint="/upload/portfolio-image" fieldName="image" onSuccess={url => setEditingProject({...editingProject, gallery_images: [...(editingProject.gallery_images || []), url]})} />
                            {editingProject.gallery_images && editingProject.gallery_images.length > 0 && (
                                <div style={{ display: 'flex', gap: '8px', marginTop: '12px', flexWrap: 'wrap' }}>
                                    {editingProject.gallery_images.map((img, i) => (
                                        <div key={i} style={{ position: 'relative', width: '80px', height: '80px', borderRadius: '8px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.1)' }}>
                                            <img src={img} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                            <button onClick={() => setEditingProject({...editingProject, gallery_images: editingProject.gallery_images.filter((_, idx) => idx !== i)})} style={{ position: 'absolute', top: 2, right: 2, background: 'rgba(0,0,0,0.5)', color: 'white', border: 'none', borderRadius: '50%', width: '20px', height: '20px', fontSize: '10px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✕</button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        <label className="field-label">Tags (Comma-separated)</label>
                        <input className="field-input" value={projectTagsInput} onChange={e => setProjectTagsInput(e.target.value)} />
                        
                        <label className="field-label">External Link (Optional)</label>
                        <input className="field-input" value={editingProject.link} onChange={e => setEditingProject({...editingProject, link: e.target.value})} />

                        <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '24px' }}>
                            <button onClick={() => setIsProjectModalOpen(false)} className="nav-tab">Cancel</button>
                            <button onClick={() => {
                                const p = { ...editingProject, tags: projectTagsInput.split(',').map(s => s.trim()).filter(Boolean) };
                                const exists = projects.find(x => x.id === p.id);
                                setProjects(exists ? projects.map(x => x.id === p.id ? p : x) : [...projects, p]);
                                setIsProjectModalOpen(false);
                            }} className="btn-primary">Save Project</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Highlight Modal */}
            {isHighlightModalOpen && editingHighlight && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <h3 style={{ fontSize: '20px', fontWeight: 800, margin: '0 0 24px 0' }}>Business Highlight / Statistic</h3>
                        
                        <label className="field-label">Value / Metric</label>
                        <input className="field-input" value={editingHighlight.value} onChange={e => setEditingHighlight({...editingHighlight, value: e.target.value})} placeholder="e.g. 10+ Years, 250+, 99%" />

                        <label className="field-label">Label / Description</label>
                        <input className="field-input" value={editingHighlight.label} onChange={e => setEditingHighlight({...editingHighlight, label: e.target.value})} placeholder="e.g. Industry Experience, Completed Projects, Client Satisfaction" />

                        <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '24px' }}>
                            <button onClick={() => setIsHighlightModalOpen(false)} className="nav-tab">Cancel</button>
                            <button onClick={() => {
                                const exists = highlights.find(x => x.id === editingHighlight.id);
                                setHighlights(exists ? highlights.map(x => x.id === editingHighlight.id ? editingHighlight : x) : [...highlights, editingHighlight]);
                                setIsHighlightModalOpen(false);
                            }} className="btn-primary">Save Highlight</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Experience / Milestone Modal */}
            {isExpModalOpen && editingExp && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <h3 style={{ fontSize: '20px', fontWeight: 800, margin: '0 0 24px 0' }}>{isBusiness ? 'Company Milestone' : 'Experience'}</h3>
                        <label className="field-label">{isBusiness ? 'Milestone Title / Achievement' : 'Role'}</label>
                        <input className="field-input" value={editingExp.role} onChange={e => setEditingExp({...editingExp, role: e.target.value})} placeholder={isBusiness ? 'e.g. Expanded Regional Operations' : 'e.g. Senior Software Engineer'} />
                        <label className="field-label">{isBusiness ? 'Company / Division (Optional)' : 'Company'}</label>
                        <input className="field-input" value={editingExp.company} onChange={e => setEditingExp({...editingExp, company: e.target.value})} placeholder={isBusiness ? 'e.g. Main Headquarters' : 'e.g. Acme Corp'} />
                        <div style={{ display: 'flex', gap: '16px' }}>
                            <div style={{ flex: 1 }}><label className="field-label">Start Date / Year</label><input className="field-input" value={editingExp.start_date} onChange={e => setEditingExp({...editingExp, start_date: e.target.value})} placeholder="e.g. 2020" /></div>
                            <div style={{ flex: 1 }}><label className="field-label">End Date (or Present)</label><input className="field-input" value={editingExp.end_date} onChange={e => setEditingExp({...editingExp, end_date: e.target.value})} placeholder="e.g. Present" /></div>
                        </div>
                        <label className="field-label">Description (Optional)</label>
                        <textarea className="field-textarea" value={editingExp.description} onChange={e => setEditingExp({...editingExp, description: e.target.value})} style={{ minHeight: '80px' }} />
                        <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '24px' }}>
                            <button onClick={() => setIsExpModalOpen(false)} className="nav-tab">Cancel</button>
                            <button onClick={() => {
                                const exists = experiences.find(x => x.id === editingExp.id);
                                setExperiences(exists ? experiences.map(x => x.id === editingExp.id ? editingExp : x) : [...experiences, editingExp]);
                                setIsExpModalOpen(false);
                            }} className="btn-primary">Save {isBusiness ? 'Milestone' : 'Experience'}</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Certification / Accreditation Modal */}
            {isCertModalOpen && editingCert && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <h3 style={{ fontSize: '20px', fontWeight: 800, margin: '0 0 24px 0' }}>{isBusiness ? 'Accreditation / License / Award' : 'Certification / Award'}</h3>
                        <label className="field-label">Name</label>
                        <input className="field-input" value={editingCert.name} onChange={e => setEditingCert({...editingCert, name: e.target.value})} placeholder={isBusiness ? "e.g. PCAB Category A License / ISO 9001:2015" : "e.g. AWS Certified Solutions Architect"} />
                        <label className="field-label">Issuing Body / Authority</label>
                        <input className="field-input" value={editingCert.issuer} onChange={e => setEditingCert({...editingCert, issuer: e.target.value})} placeholder={isBusiness ? "e.g. Philippine Contractors Accreditation Board" : "e.g. Amazon Web Services"} />
                        <label className="field-label">Date / Year Granted</label>
                        <input className="field-input" value={editingCert.date} onChange={e => setEditingCert({...editingCert, date: e.target.value})} placeholder="e.g. 2023" />
                        <label className="field-label">Document / Badge Image (Optional)</label>
                        <div style={{ marginBottom: '16px' }}><FileUpload endpoint="/upload/portfolio-image" fieldName="image" currentUrl={editingCert.image || null} onSuccess={url => setEditingCert({...editingCert, image: url})} /></div>
                        <label className="field-label">Link (Optional)</label>
                        <input className="field-input" value={editingCert.link} onChange={e => setEditingCert({...editingCert, link: e.target.value})} />
                        
                        <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '24px' }}>
                            <button onClick={() => setIsCertModalOpen(false)} className="nav-tab">Cancel</button>
                            <button onClick={() => {
                                const exists = certifications.find(x => x.id === editingCert.id);
                                setCertifications(exists ? certifications.map(x => x.id === editingCert.id ? editingCert : x) : [...certifications, editingCert]);
                                setIsCertModalOpen(false);
                            }} className="btn-primary">Save {isBusiness ? 'License / Accreditation' : 'Certification'}</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Education Modal */}
            {isEduModalOpen && editingEdu && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <h3 style={{ fontSize: '20px', fontWeight: 800, margin: '0 0 24px 0' }}>Educational Background</h3>
                        <label className="field-label">Degree / Course</label>
                        <input className="field-input" value={editingEdu.degree} onChange={e => setEditingEdu({...editingEdu, degree: e.target.value})} placeholder="e.g. Bachelor of Science in Computer Science" />
                        <label className="field-label">Institution</label>
                        <input className="field-input" value={editingEdu.institution} onChange={e => setEditingEdu({...editingEdu, institution: e.target.value})} placeholder="e.g. Stanford University" />
                        <div style={{ display: 'flex', gap: '16px' }}>
                            <div style={{ flex: 1 }}><label className="field-label">Start Date</label><input className="field-input" value={editingEdu.start_date} onChange={e => setEditingEdu({...editingEdu, start_date: e.target.value})} placeholder="e.g. 2018" /></div>
                            <div style={{ flex: 1 }}><label className="field-label">End Date</label><input className="field-input" value={editingEdu.end_date} onChange={e => setEditingEdu({...editingEdu, end_date: e.target.value})} placeholder="e.g. 2022" /></div>
                        </div>
                        <label className="field-label">Description / Honors (Optional)</label>
                        <textarea className="field-textarea" value={editingEdu.description} onChange={e => setEditingEdu({...editingEdu, description: e.target.value})} style={{ minHeight: '80px' }} placeholder="Cum Laude, Dean's Lister, Thesis..." />
                        <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '24px' }}>
                            <button onClick={() => setIsEduModalOpen(false)} className="nav-tab">Cancel</button>
                            <button onClick={() => {
                                const exists = education.find(x => x.id === editingEdu.id);
                                setEducation(exists ? education.map(x => x.id === editingEdu.id ? editingEdu : x) : [...education, editingEdu]);
                                setIsEduModalOpen(false);
                            }} className="btn-primary">Save Education</button>
                        </div>
                    </div>
                </div>
            )}
            </div>

                {/* Live Preview Pane */}
                {showPreview && user?.username && (
                    <>
                        <div className="desktop-preview-pane" style={{ width: '380px', position: 'sticky', top: '100px', flexShrink: 0, height: 'calc(100vh - 120px)' }}>
                            <PortfolioLivePreview username={user.username} />
                        </div>
                        <div className="mobile-preview-overlay">
                            <button className="mobile-preview-close" onClick={() => setShowPreview(false)}>✕</button>
                            <div style={{ flex: 1, height: '100%', overflow: 'hidden' }}>
                                <PortfolioLivePreview username={user.username} />
                            </div>
                        </div>
                    </>
                )}
            </div>
        </DashboardLayout>
    );
}
