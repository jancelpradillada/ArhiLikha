import { Head, router, useForm } from '@inertiajs/react';
import { useState } from 'react';
import DashboardLayout from '@/Layouts/DashboardLayout';
import { PortfolioTemplate, LayoutConfig } from '@/types';
import { Moon, Sun, Palette, Globe, PenTool, User, Ruler, Clipboard, Trash2 } from 'lucide-react';

interface Props {
    templates: (PortfolioTemplate & { portfolios_count: number })[];
}

// ── Constants ────────────────────────────────────────────────────────────────
const FONT_OPTIONS = [
    { value: 'Outfit', label: 'Outfit (Modern)' },
    { value: 'Inter', label: 'Inter (Clean)' },
    { value: 'Playfair Display', label: 'Playfair Display (Elegant)' },
    { value: 'Space Grotesk', label: 'Space Grotesk (Tech)' },
    { value: 'DM Sans', label: 'DM Sans (Minimal)' },
    { value: 'Montserrat', label: 'Montserrat (Bold)' },
];

const BG_OPTIONS = [
    { value: "dark",     label: <><Moon className="inline-block w-5 h-5 mr-1 align-text-bottom" /> Dark</>,     desc: "Deep navy/black background" },
    { value: "light",    label: <><Sun className="inline-block w-5 h-5 mr-1 align-text-bottom" /> Light</>,    desc: "Clean white/gray background" },
    { value: "gradient", label: <><Palette className="inline-block w-5 h-5 mr-1 align-text-bottom" /> Gradient</>, desc: "Vibrant gradient overlay" },
];

const HERO_OPTIONS = [
    { value: 'centered', label: '⬛ Centered',  desc: 'Avatar + hero text, centered' },
    { value: 'split',    label: '⬜ Split',      desc: 'Photo left, text right' },
    { value: 'minimal',  label: '▭ Minimal',    desc: 'Large text, no frills' },
];

const PROJECTS_OPTIONS = [
    { value: 'grid',      label: '⊞ Grid',      desc: 'Clean 2-3 column card grid' },
    { value: 'masonry',   label: '⣿ Masonry',   desc: 'Pinterest-style varied heights' },
    { value: 'cinematic', label: '▬ Cinematic',  desc: 'Full-width editorial strips' },
];

const ALL_SECTIONS = ['hero', 'projects', 'skills', 'timeline', 'certs'];

const ACCENT_PRESETS = [
    '#7c3aed', '#6d28d9', '#db2777', '#dc2626',
    '#059669', '#0284c7', '#d97706', '#7c3aed',
    '#1d4ed8', '#9333ea', '#16a34a', '#e11d48',
];

// ── Default layout config ────────────────────────────────────────────────────
const defaultConfig: LayoutConfig = {
    accent_color: '#7c3aed',
    bg_style: 'dark',
    font_family: 'Outfit',
    hero_layout: 'centered',
    projects_layout: 'grid',
    show_sections: ['hero', 'projects', 'skills', 'timeline', 'certs'],
};

const blankForm = {
    name: '',
    slug: '',
    description: '',
    layout_config: defaultConfig,
    is_published: false,
};

// ── Shared styles ────────────────────────────────────────────────────────────
const card: React.CSSProperties = {
    background: 'rgba(255,255,255,0.02)',
    border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: '16px',
    padding: '24px',
    marginBottom: '16px',
};

const inp: React.CSSProperties = {
    width: '100%', background: 'rgba(255,255,255,0.05)',
    border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px',
    padding: '10px 14px', color: 'white', outline: 'none',
    boxSizing: 'border-box', fontFamily: 'inherit', fontSize: '14px',
};

const lbl: React.CSSProperties = {
    display: 'block', fontSize: '12px', fontWeight: 600,
    color: 'rgba(255,255,255,0.5)', marginBottom: '6px',
};

// ── Live CSS Mini Preview ─────────────────────────────────────────────────────
function LivePreview({ config }: { config: LayoutConfig }) {
    const { accent_color, bg_style, font_family, hero_layout, projects_layout } = config;

    const bgStyles: Record<string, React.CSSProperties> = {
        dark:     { background: '#030712', color: 'white' },
        light:    { background: '#f9fafb', color: '#111' },
        gradient: { background: `linear-gradient(135deg, #030712 60%, ${accent_color}33)`, color: 'white' },
    };

    const bg = bgStyles[bg_style] || bgStyles.dark;
    const textColor = bg_style === 'light' ? '#111' : 'white';
    const mutedColor = bg_style === 'light' ? '#888' : 'rgba(255,255,255,0.4)';

    const heroLayouts: Record<string, React.ReactNode> = {
        centered: (
            <div style={{ textAlign: 'center', padding: '12px 8px 8px' }}>
                <div style={{ width: 28, height: 28, borderRadius: '50%', background: `linear-gradient(135deg, ${accent_color}, ${accent_color}88)`, margin: '0 auto 6px', border: `2px solid ${accent_color}` }} />
                <div style={{ width: '70%', height: 6, background: textColor, borderRadius: 4, margin: '0 auto 4px', opacity: 0.85 }} />
                <div style={{ width: '50%', height: 4, background: mutedColor, borderRadius: 4, margin: '0 auto' }} />
            </div>
        ),
        split: (
            <div style={{ display: 'flex', gap: 6, padding: '12px 8px 8px', alignItems: 'center' }}>
                <div style={{ width: 36, height: 36, borderRadius: 8, background: `linear-gradient(135deg, ${accent_color}, ${accent_color}66)`, flexShrink: 0 }} />
                <div style={{ flex: 1 }}>
                    <div style={{ width: '80%', height: 5, background: textColor, borderRadius: 3, marginBottom: 4, opacity: 0.9 }} />
                    <div style={{ width: '60%', height: 4, background: mutedColor, borderRadius: 3 }} />
                </div>
            </div>
        ),
        minimal: (
            <div style={{ padding: '12px 8px 8px' }}>
                <div style={{ width: '90%', height: 9, background: textColor, borderRadius: 4, marginBottom: 5, opacity: 0.9 }} />
                <div style={{ width: '65%', height: 5, background: mutedColor, borderRadius: 3 }} />
            </div>
        ),
    };

    const projectLayouts: Record<string, React.ReactNode> = {
        grid: (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 4, padding: '0 8px' }}>
                {[0,1,2].map(i => (
                    <div key={i} style={{ background: `${accent_color}22`, borderRadius: 4, border: `1px solid ${accent_color}44`, height: 28 }} />
                ))}
            </div>
        ),
        masonry: (
            <div style={{ display: 'flex', gap: 4, padding: '0 8px', alignItems: 'flex-start' }}>
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 4 }}>
                    <div style={{ background: `${accent_color}22`, borderRadius: 4, border: `1px solid ${accent_color}44`, height: 40 }} />
                    <div style={{ background: `${accent_color}22`, borderRadius: 4, border: `1px solid ${accent_color}44`, height: 20 }} />
                </div>
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 4 }}>
                    <div style={{ background: `${accent_color}22`, borderRadius: 4, border: `1px solid ${accent_color}44`, height: 24 }} />
                    <div style={{ background: `${accent_color}22`, borderRadius: 4, border: `1px solid ${accent_color}44`, height: 34 }} />
                </div>
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 4 }}>
                    <div style={{ background: `${accent_color}22`, borderRadius: 4, border: `1px solid ${accent_color}44`, height: 30 }} />
                    <div style={{ background: `${accent_color}22`, borderRadius: 4, border: `1px solid ${accent_color}44`, height: 28 }} />
                </div>
            </div>
        ),
        cinematic: (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4, padding: '0 8px' }}>
                {[44, 32].map((h, i) => (
                    <div key={i} style={{ background: `${accent_color}22`, borderRadius: 4, border: `1px solid ${accent_color}44`, height: h }} />
                ))}
            </div>
        ),
    };

    return (
        <div style={{ borderRadius: 12, overflow: 'hidden', border: `1px solid ${accent_color}55`, boxShadow: `0 0 20px ${accent_color}22`, fontFamily: font_family }}>
            {/* Browser bar mockup */}
            <div style={{ background: 'rgba(0,0,0,0.4)', padding: '6px 10px', display: 'flex', gap: 4, alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                <div style={{ width: 7, height: 7, borderRadius: '50%', background: '#ff5f57' }} />
                <div style={{ width: 7, height: 7, borderRadius: '50%', background: '#ffbd2e' }} />
                <div style={{ width: 7, height: 7, borderRadius: '50%', background: '#28c840' }} />
                <div style={{ flex: 1, height: 10, background: 'rgba(255,255,255,0.06)', borderRadius: 4, marginLeft: 6 }} />
            </div>

            {/* Page preview */}
            <div style={{ ...bg, minHeight: 200, position: 'relative', overflow: 'hidden' }}>
                {/* Sticky bar */}
                <div style={{ padding: '5px 8px', borderBottom: `1px solid ${accent_color}33`, display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: bg_style === 'light' ? 'rgba(255,255,255,0.9)' : 'rgba(3,7,18,0.85)' }}>
                    <div style={{ width: 20, height: 20, borderRadius: 6, background: `linear-gradient(135deg, ${accent_color}, ${accent_color}88)` }} />
                    <div style={{ width: 36, height: 12, background: `${accent_color}44`, borderRadius: 99 }} />
                </div>

                {/* Hero */}
                {heroLayouts[hero_layout]}

                {/* Divider */}
                <div style={{ margin: '4px 8px', height: 1, background: `${accent_color}33` }} />

                {/* Section label */}
                <div style={{ padding: '4px 8px', fontSize: 8, color: accent_color, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                    Selected Works
                </div>

                {/* Projects */}
                <div style={{ paddingBottom: 8 }}>
                    {projectLayouts[projects_layout]}
                </div>

                {/* Accent stripe at bottom */}
                <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 3, background: `linear-gradient(90deg, ${accent_color}, transparent)` }} />
            </div>

            {/* Font label */}
            <div style={{ background: 'rgba(0,0,0,0.5)', padding: '4px 10px', fontSize: 10, color: accent_color, fontWeight: 700, fontFamily: font_family }}>
                Aa — {font_family}
            </div>
        </div>
    );
}

// ── Selector Row ─────────────────────────────────────────────────────────────
function SelectorRow<T extends string>({
    label, options, value, onChange,
}: { label: string; options: { value: T; label: string; desc?: string }[]; value: T; onChange: (v: T) => void }) {
    return (
        <div style={{ marginBottom: 16 }}>
            <label style={lbl}>{label}</label>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {options.map(opt => (
                    <button
                        key={opt.value}
                        type="button"
                        onClick={() => onChange(opt.value)}
                        title={opt.desc}
                        style={{
                            padding: '8px 14px', borderRadius: 10, cursor: 'pointer', fontSize: 13, fontWeight: 600,
                            fontFamily: 'inherit', transition: 'all 0.15s',
                            background: value === opt.value ? 'rgba(124,58,237,0.2)' : 'rgba(255,255,255,0.04)',
                            border: value === opt.value ? '1px solid rgba(124,58,237,0.6)' : '1px solid rgba(255,255,255,0.1)',
                            color: value === opt.value ? '#c4b5fd' : 'rgba(255,255,255,0.6)',
                        }}
                    >
                        {opt.label}
                    </button>
                ))}
            </div>
        </div>
    );
}

// ── Main Component ────────────────────────────────────────────────────────────
export default function PortfolioTemplates({ templates }: Props) {
    const [showModal, setShowModal] = useState(false);
    const [editing, setEditing] = useState<PortfolioTemplate | null>(null);
    const [deleteId, setDeleteId] = useState<number | null>(null);

    const { data, setData, post, patch, processing, reset } = useForm(blankForm as any);

    const cfg: LayoutConfig = (data as any).layout_config || defaultConfig;

    const setConfig = (key: keyof LayoutConfig, val: any) => {
        setData('layout_config', { ...cfg, [key]: val } as any);
    };

    const openAdd = () => {
        setEditing(null);
        reset();
        setData(blankForm as any);
        setShowModal(true);
    };

    const openEdit = (t: PortfolioTemplate) => {
        setEditing(t);
        setData({
            name: t.name,
            slug: t.slug,
            description: t.description ?? '',
            layout_config: { ...defaultConfig, ...t.layout_config },
            is_published: t.is_published,
        } as any);
        setShowModal(true);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (editing) {
            patch(`/admin/portfolio-templates/${editing.id}`, {
                onSuccess: () => { setShowModal(false); setEditing(null); },
            });
        } else {
            post('/admin/portfolio-templates', {
                onSuccess: () => { setShowModal(false); reset(); },
            });
        }
    };

    const handleDelete = (id: number) => {
        router.delete(`/admin/portfolio-templates/${id}`, {
            onSuccess: () => setDeleteId(null),
        });
    };

    const toggleSection = (section: string) => {
        const current = cfg.show_sections as string[];
        const next = current.includes(section)
            ? current.filter(s => s !== section)
            : [...current, section];
        setConfig('show_sections', next);
    };

    // ── Render ────────────────────────────────────────────────────────────────
    return (
        <DashboardLayout title="Portfolio Templates">
            <Head title="Portfolio Templates — Admin" />

            <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
                {/* Header */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28 }}>
                    <div>
                        <h2 style={{ fontSize: 24, fontWeight: 800, margin: '0 0 4px' }}>Portfolio Templates</h2>
                        <p style={{ color: 'rgba(255,255,255,0.5)', margin: 0, fontSize: 14 }}>
                            Design visual template themes that users apply to their public portfolios.
                        </p>
                    </div>
                    <button
                        onClick={openAdd}
                        style={{ background: 'linear-gradient(135deg, #7c3aed, #6d28d9)', color: 'white', border: 'none', padding: '10px 20px', borderRadius: 12, fontWeight: 700, cursor: 'pointer', fontSize: 14 }}
                    >
                        + New Template
                    </button>
                </div>

                {/* Template Grid */}
                {templates.length === 0 ? (
                    <div style={{ ...card, textAlign: 'center', padding: 48, color: 'rgba(255,255,255,0.4)' }}>
                        <div style={{ fontSize: 48, marginBottom: 12 }}><Palette className="inline-block w-5 h-5 mr-1 align-text-bottom" /></div>
                        No templates yet. Click "New Template" to create the first design.
                    </div>
                ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 20 }}>
                        {templates.map(t => {
                            const lc: LayoutConfig = { ...defaultConfig, ...t.layout_config };
                            const bgPreview = lc.bg_style === 'light' ? '#f9fafb' : '#030712';
                            return (
                                <div
                                    key={t.id}
                                    style={{ background: 'rgba(255,255,255,0.02)', border: `1px solid ${t.is_published ? lc.accent_color + '44' : 'rgba(255,255,255,0.08)'}`, borderRadius: 16, overflow: 'hidden', transition: 'transform 0.2s, box-shadow 0.2s' }}
                                    onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-4px)'; (e.currentTarget as HTMLDivElement).style.boxShadow = `0 12px 40px ${lc.accent_color}22`; }}
                                    onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.transform = ''; (e.currentTarget as HTMLDivElement).style.boxShadow = ''; }}
                                >
                                    {/* Mini preview thumbnail */}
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

                                    {/* Info */}
                                    <div style={{ padding: '16px 20px' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                                            <span style={{ fontWeight: 800, fontSize: 16 }}>{t.name}</span>
                                            <span style={{
                                                fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 99,
                                                background: t.is_published ? 'rgba(5,150,105,0.15)' : 'rgba(255,255,255,0.06)',
                                                color: t.is_published ? '#34d399' : 'rgba(255,255,255,0.3)',
                                                border: `1px solid ${t.is_published ? 'rgba(5,150,105,0.3)' : 'rgba(255,255,255,0.1)'}`,
                                            }}>
                                                {t.is_published ? 'Published' : 'Draft'}
                                            </span>
                                        </div>
                                        {t.description && <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)', margin: '0 0 10px', lineHeight: 1.4 }}>{t.description}</p>}
                                        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', marginBottom: 14 }}>
                                            <span style={{ width: 14, height: 14, borderRadius: '50%', background: lc.accent_color, border: '2px solid rgba(255,255,255,0.15)', display: 'inline-block', flexShrink: 0 }} />
                                            <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.35)', fontWeight: 600 }}>{lc.bg_style} • {lc.hero_layout} • {lc.projects_layout} • {lc.font_family}</span>
                                        </div>
                                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                            <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.3)', fontWeight: 600 }}>
                                                {(t as any).portfolios_count ?? 0} user{(t as any).portfolios_count !== 1 ? 's' : ''} using
                                            </span>
                                            <div style={{ display: 'flex', gap: 8 }}>
                                                <button onClick={() => openEdit(t)} style={{ padding: '6px 14px', background: `${lc.accent_color}22`, border: `1px solid ${lc.accent_color}44`, color: lc.accent_color, borderRadius: 8, cursor: 'pointer', fontSize: 12, fontWeight: 700 }}>Edit</button>
                                                <button onClick={() => setDeleteId(t.id)} style={{ padding: '6px 14px', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', color: '#f87171', borderRadius: 8, cursor: 'pointer', fontSize: 12, fontWeight: 700 }}>Delete</button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* ── CREATE / EDIT MODAL ───────────────────────────────────────────── */}
            {showModal && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', zIndex: 100, display: 'flex', alignItems: 'flex-start', justifyContent: 'center', padding: 20, overflowY: 'auto' }} onClick={() => setShowModal(false)}>
                    <div style={{ background: '#0d1030', border: '1px solid rgba(139,92,246,0.25)', borderRadius: 20, padding: 28, width: '100%', maxWidth: 820, marginTop: 20, display: 'flex', gap: 28 }} onClick={e => e.stopPropagation()}>

                        {/* Left: Form */}
                        <div style={{ flex: 1, minWidth: 0 }}>
                            <h3 style={{ fontSize: 20, fontWeight: 800, margin: '0 0 20px' }}>
                                {editing ? 'Edit Template' : 'New Template'}
                            </h3>
                            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>

                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                                    <div>
                                        <label style={lbl}>Template Name *</label>
                                        <input style={inp} value={(data as any).name} onChange={e => setData('name', e.target.value as any)} required placeholder="e.g. Dark Minimal" />
                                    </div>
                                    <div>
                                        <label style={lbl}>Slug (auto if blank)</label>
                                        <input style={inp} value={(data as any).slug} onChange={e => setData('slug', e.target.value as any)} placeholder="e.g. dark-minimal" />
                                    </div>
                                </div>

                                <div>
                                    <label style={lbl}>Description</label>
                                    <input style={inp} value={(data as any).description} onChange={e => setData('description', e.target.value as any)} placeholder="One-line description for users" />
                                </div>

                                {/* Accent Color */}
                                <div>
                                    <label style={lbl}>Accent Color</label>
                                    <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                                        <input
                                            type="color"
                                            value={cfg.accent_color}
                                            onChange={e => setConfig('accent_color', e.target.value)}
                                            style={{ width: 40, height: 40, border: 'none', borderRadius: 8, cursor: 'pointer', background: 'none', padding: 2 }}
                                        />
                                        <input
                                            style={{ ...inp, flex: 1, fontFamily: 'monospace' }}
                                            value={cfg.accent_color}
                                            onChange={e => setConfig('accent_color', e.target.value)}
                                            placeholder="#7c3aed"
                                        />
                                        {ACCENT_PRESETS.map(c => (
                                            <button
                                                key={c} type="button" title={c} onClick={() => setConfig('accent_color', c)}
                                                style={{ width: 22, height: 22, borderRadius: '50%', background: c, border: cfg.accent_color === c ? '2px solid white' : '2px solid transparent', cursor: 'pointer', flexShrink: 0 }}
                                            />
                                        ))}
                                    </div>
                                </div>

                                {/* Background Style */}
                                <SelectorRow<'dark' | 'light' | 'gradient'>
                                    label="Background Style"
                                    options={BG_OPTIONS as any}
                                    value={cfg.bg_style}
                                    onChange={v => setConfig('bg_style', v)}
                                />

                                {/* Font Family */}
                                <div style={{ marginBottom: 16 }}>
                                    <label style={lbl}>Font Family</label>
                                    <select style={inp} value={cfg.font_family} onChange={e => setConfig('font_family', e.target.value)}>
                                        {FONT_OPTIONS.map(f => <option key={f.value} value={f.value}>{f.label}</option>)}
                                    </select>
                                </div>

                                {/* Hero Layout */}
                                <SelectorRow<'centered' | 'split' | 'minimal'>
                                    label="Hero Section Layout"
                                    options={HERO_OPTIONS as any}
                                    value={cfg.hero_layout}
                                    onChange={v => setConfig('hero_layout', v)}
                                />

                                {/* Projects Layout */}
                                <SelectorRow<'grid' | 'masonry' | 'cinematic'>
                                    label="Projects Display Layout"
                                    options={PROJECTS_OPTIONS as any}
                                    value={cfg.projects_layout}
                                    onChange={v => setConfig('projects_layout', v)}
                                />

                                {/* Sections */}
                                <div style={{ marginBottom: 8 }}>
                                    <label style={lbl}>Visible Sections</label>
                                    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                                        {ALL_SECTIONS.map(s => {
                                            const checked = (cfg.show_sections as string[]).includes(s);
                                            return (
                                                <label key={s} style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer', fontSize: 13, fontWeight: 600, color: checked ? '#c4b5fd' : 'rgba(255,255,255,0.4)', userSelect: 'none' }}>
                                                    <input
                                                        type="checkbox"
                                                        checked={checked}
                                                        onChange={() => toggleSection(s)}
                                                        style={{ accentColor: '#7c3aed', width: 15, height: 15 }}
                                                    />
                                                    {s.charAt(0).toUpperCase() + s.slice(1)}
                                                </label>
                                            );
                                        })}
                                    </div>
                                </div>

                                {/* Published toggle */}
                                <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', fontSize: 14, fontWeight: 600 }}>
                                    <input
                                        type="checkbox"
                                        checked={(data as any).is_published}
                                        onChange={e => setData('is_published', e.target.checked as any)}
                                        style={{ width: 18, height: 18, accentColor: '#7c3aed' }}
                                    />
                                    Published (visible to users in template picker)
                                </label>

                                <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 8 }}>
                                    <button type="button" onClick={() => setShowModal(false)} style={{ padding: '10px 20px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: 'white', borderRadius: 10, cursor: 'pointer', fontWeight: 600 }}>Cancel</button>
                                    <button type="submit" disabled={processing} style={{ padding: '10px 24px', background: 'linear-gradient(135deg, #7c3aed, #6d28d9)', color: 'white', border: 'none', borderRadius: 10, cursor: 'pointer', fontWeight: 700 }}>
                                        {processing ? 'Saving…' : editing ? 'Save Changes' : 'Create Template'}
                                    </button>
                                </div>
                            </form>
                        </div>

                        {/* Right: Live Preview */}
                        <div style={{ width: 240, flexShrink: 0 }}>
                            <div style={{ fontSize: 12, fontWeight: 700, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 12 }}>Live Preview</div>
                            <LivePreview config={cfg} />
                            <div style={{ marginTop: 12, padding: '10px 14px', background: 'rgba(255,255,255,0.03)', borderRadius: 10, border: '1px solid rgba(255,255,255,0.06)' }}>
                                <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.35)', fontWeight: 600, marginBottom: 6 }}>Config Summary</div>
                                <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.5)', lineHeight: 1.7 }}>
                                    <div><Palette className="inline-block w-5 h-5 mr-1 align-text-bottom" /> <span style={{ color: cfg.accent_color }}>{cfg.accent_color}</span></div>
                                    <div><Globe className="inline-block w-5 h-5 mr-1 align-text-bottom" /> {cfg.bg_style} background</div>
                                    <div><PenTool className="inline-block w-5 h-5 mr-1 align-text-bottom" /> {cfg.font_family}</div>
                                    <div><User className="inline-block w-5 h-5 mr-1 align-text-bottom" /> {cfg.hero_layout} hero</div>
                                    <div><Ruler className="inline-block w-5 h-5 mr-1 align-text-bottom" /> {cfg.projects_layout} grid</div>
                                    <div><Clipboard className="inline-block w-5 h-5 mr-1 align-text-bottom" /> {(cfg.show_sections as string[]).join(', ')}</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* ── DELETE CONFIRM ────────────────────────────────────────────────── */}
            {deleteId !== null && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center' }} onClick={() => setDeleteId(null)}>
                    <div style={{ background: '#0d1030', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 16, padding: 28, maxWidth: 400, textAlign: 'center' }} onClick={e => e.stopPropagation()}>
                        <div style={{ fontSize: 40, marginBottom: 12 }}><Trash2 className="inline-block w-5 h-5 mr-1 align-text-bottom" /></div>
                        <h3 style={{ fontWeight: 800, fontSize: 18, marginBottom: 8 }}>Delete this template?</h3>
                        <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 14, marginBottom: 20 }}>
                            Templates in use by users cannot be deleted. This action cannot be undone.
                        </p>
                        <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
                            <button onClick={() => setDeleteId(null)} style={{ padding: '10px 20px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: 'white', borderRadius: 10, cursor: 'pointer', fontWeight: 600 }}>Cancel</button>
                            <button onClick={() => handleDelete(deleteId)} style={{ padding: '10px 20px', background: 'rgba(239,68,68,0.8)', color: 'white', border: 'none', borderRadius: 10, cursor: 'pointer', fontWeight: 700 }}>Delete</button>
                        </div>
                    </div>
                </div>
            )}
        </DashboardLayout>
    );
}
