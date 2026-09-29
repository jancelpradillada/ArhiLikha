import { Head, router, useForm } from '@inertiajs/react';
import { useState } from 'react';
import DashboardLayout from '@/Layouts/DashboardLayout';
import { PortfolioTemplate, LayoutConfig } from '@/types';
import { Moon, Sun, Palette, Globe, PenTool, User, Ruler, Clipboard, Trash2, Plus, Edit3, Check, Eye } from 'lucide-react';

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
    { value: "dark", label: "Dark Obsidian", desc: "Deep charcoal / graphite background" },
    { value: "light", label: "Light Ivory", desc: "Clean warm ivory background" },
    { value: "gradient", label: "Gradient Accent", desc: "Vibrant brand gradient overlay" },
];

const HERO_OPTIONS = [
    { value: 'centered', label: 'Centered', desc: 'Avatar + hero statement, centered' },
    { value: 'split', label: 'Split Horizon', desc: 'Avatar left, bio right' },
    { value: 'minimal', label: 'Minimalist', desc: 'High-contrast typography focus' },
];

const PROJECTS_OPTIONS = [
    { value: 'grid', label: 'Grid Matrix', desc: 'Clean 2-3 column responsive card grid' },
    { value: 'masonry', label: 'Masonry Flow', desc: 'Varied aspect-ratio project tiles' },
    { value: 'cinematic', label: 'Cinematic Strips', desc: 'Full-width editorial widescreen showcase' },
];

const ALL_SECTIONS = ['hero', 'projects', 'skills', 'timeline', 'certs'];

const ACCENT_PRESETS = [
    '#D4AF5A', '#7c3aed', '#6d28d9', '#db2777',
    '#dc2626', '#059669', '#0284c7', '#d97706',
    '#1d4ed8', '#9333ea', '#16a34a', '#e11d48',
];

// ── Default layout config ────────────────────────────────────────────────────
const defaultConfig: LayoutConfig = {
    accent_color: '#D4AF5A',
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
    is_published: true,
};

// ── Live CSS Mini Preview ─────────────────────────────────────────────────────
function LivePreview({ config }: { config: LayoutConfig }) {
    const { accent_color, bg_style, font_family, hero_layout, projects_layout } = config;

    const bgStyles: Record<string, React.CSSProperties> = {
        dark: { background: '#0D0D0F', color: '#F5F3EE' },
        light: { background: '#F8F6F1', color: '#0D0D0F' },
        gradient: { background: `linear-gradient(135deg, #0D0D0F 60%, ${accent_color}33)`, color: '#F5F3EE' },
    };

    const bg = bgStyles[bg_style] || bgStyles.dark;
    const textColor = bg_style === 'light' ? '#0D0D0F' : '#F5F3EE';
    const mutedColor = bg_style === 'light' ? '#6B7280' : 'rgba(255,255,255,0.4)';

    const heroLayouts: Record<string, React.ReactNode> = {
        centered: (
            <div className="text-center p-3">
                <div
                    style={{ background: `linear-gradient(135deg, ${accent_color}, ${accent_color}88)`, borderColor: accent_color }}
                    className="w-7 h-7 rounded-full mx-auto mb-1.5 border-2 shadow-sm"
                />
                <div style={{ background: textColor }} className="w-3/4 h-1.5 rounded mx-auto mb-1 opacity-90" />
                <div style={{ background: mutedColor }} className="w-1/2 h-1 rounded mx-auto" />
            </div>
        ),
        split: (
            <div className="flex gap-2 p-3 items-center">
                <div
                    style={{ background: `linear-gradient(135deg, ${accent_color}, ${accent_color}66)` }}
                    className="w-9 h-9 rounded-lg shrink-0 shadow-sm"
                />
                <div className="flex-1 min-w-0">
                    <div style={{ background: textColor }} className="w-4/5 h-1.5 rounded mb-1 opacity-90" />
                    <div style={{ background: mutedColor }} className="w-3/5 h-1 rounded" />
                </div>
            </div>
        ),
        minimal: (
            <div className="p-3">
                <div style={{ background: textColor }} className="w-11/12 h-2.5 rounded mb-1.5 opacity-90" />
                <div style={{ background: mutedColor }} className="w-2/3 h-1 rounded" />
            </div>
        ),
    };

    const projectLayouts: Record<string, React.ReactNode> = {
        grid: (
            <div className="grid grid-cols-3 gap-1 px-2 pb-2">
                {[0, 1, 2].map(i => (
                    <div
                        key={i}
                        style={{ background: `${accent_color}22`, borderColor: `${accent_color}44` }}
                        className="rounded h-7 border"
                    />
                ))}
            </div>
        ),
        masonry: (
            <div className="flex gap-1 px-2 pb-2 items-start">
                <div className="flex-1 flex flex-col gap-1">
                    <div style={{ background: `${accent_color}22`, borderColor: `${accent_color}44` }} className="rounded h-10 border" />
                    <div style={{ background: `${accent_color}22`, borderColor: `${accent_color}44` }} className="rounded h-5 border" />
                </div>
                <div className="flex-1 flex flex-col gap-1">
                    <div style={{ background: `${accent_color}22`, borderColor: `${accent_color}44` }} className="rounded h-6 border" />
                    <div style={{ background: `${accent_color}22`, borderColor: `${accent_color}44` }} className="rounded h-9 border" />
                </div>
                <div className="flex-1 flex flex-col gap-1">
                    <div style={{ background: `${accent_color}22`, borderColor: `${accent_color}44` }} className="rounded h-8 border" />
                    <div style={{ background: `${accent_color}22`, borderColor: `${accent_color}44` }} className="rounded h-7 border" />
                </div>
            </div>
        ),
        cinematic: (
            <div className="flex flex-col gap-1 px-2 pb-2">
                {[40, 28].map((h, i) => (
                    <div
                        key={i}
                        style={{ height: h, background: `${accent_color}22`, borderColor: `${accent_color}44` }}
                        className="rounded border"
                    />
                ))}
            </div>
        ),
    };

    return (
        <div
            style={{ borderColor: `${accent_color}55`, fontFamily: font_family }}
            className="rounded-2xl overflow-hidden border shadow-lg"
        >
            {/* Browser window mockup */}
            <div className="bg-black/50 px-2.5 py-1.5 flex gap-1 items-center border-b border-white/5">
                <div className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                <div className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                <div className="flex-1 h-2 bg-white/10 rounded ml-1.5" />
            </div>

            {/* Page preview content */}
            <div style={{ ...bg, minHeight: 190 }} className="relative overflow-hidden">
                <div
                    style={{ borderColor: `${accent_color}33`, background: bg_style === 'light' ? 'rgba(255,255,255,0.95)' : 'rgba(13,13,15,0.9)' }}
                    className="p-1.5 border-b flex justify-between items-center"
                >
                    <div style={{ background: `linear-gradient(135deg, ${accent_color}, ${accent_color}88)` }} className="w-4 h-4 rounded" />
                    <div style={{ background: `${accent_color}44` }} className="w-8 h-2.5 rounded-full" />
                </div>

                {heroLayouts[hero_layout]}

                <div style={{ background: `${accent_color}33` }} className="mx-2 h-px" />

                <div style={{ color: accent_color }} className="px-2 py-1 text-[8px] font-black uppercase tracking-wider">
                    Selected Works
                </div>

                {projectLayouts[projects_layout]}

                <div style={{ background: `linear-gradient(90deg, ${accent_color}, transparent)` }} className="absolute bottom-0 left-0 right-0 h-1" />
            </div>

            <div style={{ color: accent_color, fontFamily: font_family }} className="bg-black/60 px-2.5 py-1 text-[10px] font-bold">
                Aa — {font_family}
            </div>
        </div>
    );
}

// ── Selector Row ─────────────────────────────────────────────────────────────
function SelectorRow<T extends string>({
    label,
    options,
    value,
    onChange,
}: {
    label: string;
    options: { value: T; label: string; desc?: string }[];
    value: T;
    onChange: (v: T) => void;
}) {
    return (
        <div className="space-y-1.5">
            <label className="text-xs font-semibold t-text-secondary block">{label}</label>
            <div className="flex gap-2 flex-wrap">
                {options.map(opt => (
                    <button
                        key={opt.value}
                        type="button"
                        onClick={() => onChange(opt.value)}
                        title={opt.desc}
                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                            value === opt.value
                                ? 'bg-[#D4AF5A] text-[#0D0D0F] font-bold shadow-sm'
                                : 't-bg-surface hover:t-bg-subtle border t-border t-text-secondary'
                        }`}
                    >
                        {opt.label}
                    </button>
                ))}
            </div>
        </div>
    );
}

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
                onSuccess: () => {
                    setShowModal(false);
                    setEditing(null);
                },
            });
        } else {
            post('/admin/portfolio-templates', {
                onSuccess: () => {
                    setShowModal(false);
                    reset();
                },
            });
        }
    };

    const handleDelete = (id: number) => {
        router.delete(`/admin/portfolio-templates/${id}`, {
            onSuccess: () => setDeleteId(null),
        });
    };

    const togglePublish = (t: PortfolioTemplate) => {
        router.post(`/admin/portfolio-templates/${t.id}/toggle-publish`, {}, {
            preserveScroll: true,
        });
    };

    const toggleSection = (section: string) => {
        const current = cfg.show_sections as string[];
        const next = current.includes(section)
            ? current.filter(s => s !== section)
            : [...current, section];
        setConfig('show_sections', next);
    };

    return (
        <DashboardLayout title="Portfolio Templates">
            <Head title="Portfolio Templates — Super Admin" />

            <div className="max-w-6xl mx-auto space-y-6 pb-20">
                {/* ── HERO BANNER ────────────────────────────────────────── */}
                <div className="relative overflow-hidden rounded-3xl t-bg-card border t-border p-6 sm:p-8 shadow-xl">
                    <div className="absolute top-0 right-1/4 w-80 h-80 bg-[#D4AF5A]/8 rounded-full blur-3xl pointer-events-none" />
                    <div className="absolute bottom-0 left-1/4 w-80 h-80 bg-[#7C3AED]/8 rounded-full blur-3xl pointer-events-none" />

                    <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                            <div className="flex flex-wrap items-center gap-2 mb-3">
                                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#D4AF5A]/10 border border-[#D4AF5A]/25 text-[#D4AF5A] text-xs font-bold tracking-wider uppercase">
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                                    <span>Creative Layout Engine</span>
                                </div>
                                <span className="text-xs font-medium t-text-muted">
                                    {templates.length} Themes Designed
                                </span>
                            </div>

                            <h1 className="text-2xl sm:text-3xl font-black t-text-primary tracking-tight flex items-center gap-3">
                                <span>Portfolio Templates Studio</span>
                                <Palette className="w-6 h-6 text-[#D4AF5A]" />
                            </h1>

                            <p className="t-text-secondary text-sm mt-1 max-w-2xl leading-relaxed">
                                Curate aesthetics, typography, hero alignments, and project grid layouts for member showcase sites.
                            </p>
                        </div>

                        <div className="shrink-0">
                            <button
                                type="button"
                                onClick={openAdd}
                                className="px-5 py-2.5 rounded-xl bg-[#D4AF5A] hover:bg-[#F4D58D] text-[#0D0D0F] font-bold text-xs shadow-md shadow-[#D4AF5A]/15 transition-all flex items-center gap-2 cursor-pointer"
                            >
                                <Plus className="w-4 h-4 stroke-[3]" />
                                <span>New Template</span>
                            </button>
                        </div>
                    </div>
                </div>

                {/* ── TEMPLATES GRID ─────────────────────────────────────── */}
                {templates.length === 0 ? (
                    <div className="rounded-3xl t-bg-card border t-border p-12 text-center shadow-xl">
                        <Palette className="w-12 h-12 mx-auto text-zinc-600 mb-3" />
                        <h3 className="text-base font-bold t-text-primary">No templates authored yet</h3>
                        <p className="text-xs t-text-muted mt-1 max-w-sm mx-auto">
                            Click "+ New Template" above to start designing layouts for portfolio users.
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {templates.map(t => {
                            const lc: LayoutConfig = { ...defaultConfig, ...t.layout_config };
                            const bgPreview = lc.bg_style === 'light' ? '#F8F6F1' : '#0D0D0F';
                            return (
                                <div
                                    key={t.id}
                                    className="rounded-3xl t-bg-card border t-border shadow-md overflow-hidden flex flex-col transition-all hover:border-[#D4AF5A]/40 hover:-translate-y-1"
                                >
                                    {/* Mini preview thumbnail */}
                                    <div
                                        style={{ background: bgPreview, borderBottomColor: `${lc.accent_color}33`, fontFamily: lc.font_family }}
                                        className="h-36 p-3 border-b flex flex-col gap-2 relative overflow-hidden"
                                    >
                                        <div className="flex items-center gap-2">
                                            <div
                                                style={{ background: `linear-gradient(135deg, ${lc.accent_color}, ${lc.accent_color}88)` }}
                                                className="w-4 h-4 rounded-full"
                                            />
                                            <div
                                                style={{ background: lc.bg_style === 'light' ? '#0D0D0F' : '#FFFFFF' }}
                                                className="flex-1 h-1.5 rounded opacity-70"
                                            />
                                        </div>

                                        <div className={`grid gap-1 mt-1 ${
                                            lc.projects_layout === 'grid' ? 'grid-cols-3' : lc.projects_layout === 'masonry' ? 'grid-cols-2' : 'grid-cols-1'
                                        }`}>
                                            {(lc.projects_layout === 'grid' ? [1, 2, 3] : [1, 2]).map(i => (
                                                <div
                                                    key={i}
                                                    style={{ height: lc.projects_layout === 'cinematic' ? 28 : 34, background: `${lc.accent_color}22`, borderColor: `${lc.accent_color}44` }}
                                                    className="rounded border"
                                                />
                                            ))}
                                        </div>

                                        <div
                                            style={{ background: `linear-gradient(90deg, ${lc.accent_color}, transparent)` }}
                                            className="h-1 rounded-full mt-auto"
                                        />
                                    </div>

                                    {/* Info Body */}
                                    <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                                        <div>
                                            <div className="flex items-center justify-between gap-2 mb-1.5">
                                                <h3 className="font-extrabold text-base t-text-primary truncate">{t.name}</h3>
                                                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                                                    t.is_published
                                                        ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                                                        : 't-bg-surface text-zinc-400 border t-border'
                                                }`}>
                                                    {t.is_published ? 'Published' : 'Draft'}
                                                </span>
                                            </div>

                                            {t.description && (
                                                <p className="text-xs t-text-secondary line-clamp-2 mb-2 leading-relaxed">
                                                    {t.description}
                                                </p>
                                            )}

                                            <div className="flex items-center gap-1.5 text-[11px] t-text-muted font-medium flex-wrap">
                                                <span
                                                    style={{ background: lc.accent_color }}
                                                    className="w-3 h-3 rounded-full inline-block border border-white/20"
                                                />
                                                <span>{lc.bg_style} • {lc.hero_layout} • {lc.font_family}</span>
                                            </div>
                                        </div>

                                        <div className="pt-3 border-t t-border flex items-center justify-between gap-2 flex-wrap">
                                            <span className="text-[11px] font-mono t-text-muted">
                                                {(t as any).portfolios_count ?? 0} active users
                                            </span>

                                            <div className="flex items-center gap-1.5">
                                                <button
                                                    type="button"
                                                    onClick={() => togglePublish(t)}
                                                    className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                                                        t.is_published
                                                            ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30 hover:bg-amber-500/25'
                                                            : 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/25'
                                                    }`}
                                                >
                                                    {t.is_published ? 'Unpublish' : 'Publish'}
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => openEdit(t)}
                                                    className="px-2.5 py-1 rounded-lg t-bg-surface hover:t-bg-subtle border t-border t-text-primary text-xs font-bold transition-all cursor-pointer"
                                                >
                                                    Edit
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => setDeleteId(t.id)}
                                                    className="px-2.5 py-1 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 text-xs font-bold transition-all cursor-pointer"
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* ── MODAL: CREATE / EDIT TEMPLATE ───────────────────────── */}
            {showModal && (
                <div
                    className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-start justify-center p-4 overflow-y-auto"
                    onClick={() => setShowModal(false)}
                >
                    <div
                        className="t-bg-card border t-border rounded-3xl p-6 sm:p-8 max-w-4xl w-full shadow-2xl space-y-6 my-8 flex flex-col lg:flex-row gap-8"
                        onClick={e => e.stopPropagation()}
                    >
                        {/* Left: Form Controls */}
                        <div className="flex-1 min-w-0 space-y-5">
                            <div className="border-b t-border pb-4 flex items-center justify-between">
                                <h3 className="text-lg font-bold t-text-primary flex items-center gap-2">
                                    <Palette className="w-5 h-5 text-[#D4AF5A]" />
                                    <span>{editing ? 'Edit Layout Template' : 'Design New Template'}</span>
                                </h3>
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="t-text-muted hover:t-text-primary text-sm font-bold p-1 cursor-pointer lg:hidden"
                                >
                                    ✕
                                </button>
                            </div>

                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div className="space-y-1">
                                        <label className="text-xs font-semibold t-text-secondary block">Template Name *</label>
                                        <input
                                            type="text"
                                            value={(data as any).name}
                                            onChange={e => setData('name', e.target.value as any)}
                                            required
                                            placeholder="e.g. Minimalist Atelier"
                                            className="w-full t-bg-surface border t-border focus:border-[#D4AF5A] rounded-xl px-3.5 py-2 text-xs t-text-primary focus:outline-none font-bold"
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-xs font-semibold t-text-secondary block">Slug Identifier</label>
                                        <input
                                            type="text"
                                            value={(data as any).slug}
                                            onChange={e => setData('slug', e.target.value as any)}
                                            placeholder="minimalist-atelier"
                                            className="w-full t-bg-surface border t-border focus:border-[#D4AF5A] rounded-xl px-3.5 py-2 text-xs t-text-primary font-mono focus:outline-none"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-1">
                                    <label className="text-xs font-semibold t-text-secondary block">Description</label>
                                    <input
                                        type="text"
                                        value={(data as any).description}
                                        onChange={e => setData('description', e.target.value as any)}
                                        placeholder="Editorial layout tailored for structural architects"
                                        className="w-full t-bg-surface border t-border focus:border-[#D4AF5A] rounded-xl px-3.5 py-2 text-xs t-text-primary focus:outline-none"
                                    />
                                </div>

                                {/* Accent Color Picker */}
                                <div className="space-y-1.5">
                                    <label className="text-xs font-semibold t-text-secondary block">Primary Accent Brand Color</label>
                                    <div className="flex gap-2 items-center flex-wrap">
                                        <input
                                            type="color"
                                            value={cfg.accent_color}
                                            onChange={e => setConfig('accent_color', e.target.value)}
                                            className="w-9 h-9 rounded-xl border t-border cursor-pointer bg-transparent p-0.5"
                                        />
                                        <input
                                            type="text"
                                            value={cfg.accent_color}
                                            onChange={e => setConfig('accent_color', e.target.value)}
                                            className="w-28 t-bg-surface border t-border focus:border-[#D4AF5A] rounded-xl px-3 py-1.5 text-xs t-text-primary font-mono font-bold focus:outline-none"
                                        />
                                        <div className="flex gap-1.5 items-center flex-wrap">
                                            {ACCENT_PRESETS.map(c => (
                                                <button
                                                    key={c}
                                                    type="button"
                                                    onClick={() => setConfig('accent_color', c)}
                                                    style={{ background: c }}
                                                    className={`w-6 h-6 rounded-full border transition-all cursor-pointer ${
                                                        cfg.accent_color === c ? 'ring-2 ring-white scale-110' : 'border-black/20'
                                                    }`}
                                                />
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                {/* Background Style */}
                                <SelectorRow<'dark' | 'light' | 'gradient'>
                                    label="Canvas Background Theme"
                                    options={BG_OPTIONS as any}
                                    value={cfg.bg_style}
                                    onChange={v => setConfig('bg_style', v)}
                                />

                                {/* Font Family */}
                                <div className="space-y-1">
                                    <label className="text-xs font-semibold t-text-secondary block">Typography Font Family</label>
                                    <select
                                        value={cfg.font_family}
                                        onChange={e => setConfig('font_family', e.target.value)}
                                        className="w-full t-bg-surface border t-border focus:border-[#D4AF5A] rounded-xl px-3.5 py-2 text-xs t-text-primary focus:outline-none font-medium cursor-pointer"
                                    >
                                        {FONT_OPTIONS.map(f => (
                                            <option key={f.value} value={f.value}>{f.label}</option>
                                        ))}
                                    </select>
                                </div>

                                {/* Hero Layout */}
                                <SelectorRow<'centered' | 'split' | 'minimal'>
                                    label="Hero Section Configuration"
                                    options={HERO_OPTIONS as any}
                                    value={cfg.hero_layout}
                                    onChange={v => setConfig('hero_layout', v)}
                                />

                                {/* Projects Layout */}
                                <SelectorRow<'grid' | 'masonry' | 'cinematic'>
                                    label="Project Portfolio Catalog Layout"
                                    options={PROJECTS_OPTIONS as any}
                                    value={cfg.projects_layout}
                                    onChange={v => setConfig('projects_layout', v)}
                                />

                                {/* Visible Sections */}
                                <div className="space-y-1.5">
                                    <label className="text-xs font-semibold t-text-secondary block">Visible Sections</label>
                                    <div className="flex gap-2 flex-wrap">
                                        {ALL_SECTIONS.map(s => {
                                            const checked = (cfg.show_sections as string[]).includes(s);
                                            return (
                                                <button
                                                    key={s}
                                                    type="button"
                                                    onClick={() => toggleSection(s)}
                                                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                                                        checked
                                                            ? 'bg-[#D4AF5A]/15 border border-[#D4AF5A]/40 text-[#D4AF5A] font-bold'
                                                            : 't-bg-surface border t-border t-text-muted hover:t-text-primary'
                                                    }`}
                                                >
                                                    <span className={`w-3.5 h-3.5 rounded flex items-center justify-center text-[10px] ${
                                                        checked ? 'bg-[#D4AF5A] text-[#0D0D0F]' : 'border t-border'
                                                    }`}>
                                                        {checked ? '✓' : ''}
                                                    </span>
                                                    <span>{s.charAt(0).toUpperCase() + s.slice(1)}</span>
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>

                                {/* Published Toggle */}
                                <div className="p-3.5 rounded-2xl t-bg-surface border t-border flex items-center justify-between">
                                    <div>
                                        <div className="text-xs font-bold t-text-primary">Publish to Template Picker</div>
                                        <div className="text-[11px] t-text-muted">Allows registered creators to select this design</div>
                                    </div>
                                    <label className="relative inline-flex items-center cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={(data as any).is_published}
                                            onChange={e => setData('is_published', e.target.checked as any)}
                                            className="sr-only peer"
                                        />
                                        <div className="w-11 h-6 bg-zinc-700/60 dark:bg-zinc-700/60 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#D4AF5A]" />
                                    </label>
                                </div>

                                <div className="pt-3 border-t t-border flex items-center justify-end gap-3">
                                    <button
                                        type="button"
                                        onClick={() => setShowModal(false)}
                                        className="px-4 py-2 rounded-xl t-bg-surface hover:t-bg-subtle border t-border t-text-primary text-xs font-semibold cursor-pointer"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="px-5 py-2 rounded-xl bg-[#D4AF5A] hover:bg-[#F4D58D] text-[#0D0D0F] font-bold text-xs shadow-md shadow-[#D4AF5A]/15 cursor-pointer disabled:opacity-50"
                                    >
                                        {processing ? 'Saving...' : (editing ? 'Save Changes' : 'Create Template')}
                                    </button>
                                </div>
                            </form>
                        </div>

                        {/* Right: Live Interactive Preview */}
                        <div className="w-full lg:w-64 shrink-0 space-y-3">
                            <div className="text-xs font-bold uppercase tracking-wider text-[#D4AF5A] flex items-center gap-1.5">
                                <Eye className="w-3.5 h-3.5" />
                                <span>Real-time Preview</span>
                            </div>

                            <LivePreview config={cfg} />

                            <div className="p-4 rounded-2xl t-bg-surface border t-border space-y-1.5 text-xs">
                                <div className="font-bold text-[11px] uppercase tracking-wider t-text-muted">Spec Sheet</div>
                                <div className="space-y-1 text-xs t-text-secondary">
                                    <div className="flex justify-between">
                                        <span className="t-text-muted">Color:</span>
                                        <span className="font-mono font-bold" style={{ color: cfg.accent_color }}>{cfg.accent_color}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="t-text-muted">Canvas:</span>
                                        <span className="capitalize">{cfg.bg_style}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="t-text-muted">Hero:</span>
                                        <span className="capitalize">{cfg.hero_layout}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="t-text-muted">Projects:</span>
                                        <span className="capitalize">{cfg.projects_layout}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="t-text-muted">Font:</span>
                                        <span>{cfg.font_family}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* ── MODAL: DELETE CONFIRMATION ──────────────────────────── */}
            {deleteId !== null && (
                <div
                    className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4"
                    onClick={() => setDeleteId(null)}
                >
                    <div
                        className="t-bg-card border border-rose-500/30 rounded-3xl p-6 sm:p-8 max-w-sm w-full text-center shadow-2xl space-y-4"
                        onClick={e => e.stopPropagation()}
                    >
                        <div className="w-12 h-12 rounded-2xl bg-rose-500/10 border border-rose-500/25 text-rose-400 mx-auto flex items-center justify-center">
                            <Trash2 className="w-6 h-6" />
                        </div>
                        <div>
                            <h3 className="text-base font-bold t-text-primary">Delete Template?</h3>
                            <p className="text-xs t-text-muted mt-1 leading-relaxed">
                                Templates currently assigned to active creators cannot be deleted. This action is permanent.
                            </p>
                        </div>
                        <div className="flex items-center justify-center gap-3 pt-2">
                            <button
                                type="button"
                                onClick={() => setDeleteId(null)}
                                className="px-4 py-2 rounded-xl t-bg-surface hover:t-bg-subtle border t-border t-text-primary text-xs font-semibold cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={() => handleDelete(deleteId)}
                                className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs shadow-md cursor-pointer"
                            >
                                Confirm Delete
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </DashboardLayout>
    );
}
