import { useState, useMemo } from 'react';
import { Head, useForm, router } from '@inertiajs/react';
import DashboardLayout from '@/Layouts/DashboardLayout';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    CreditCard, 
    Layers, 
    Plus, 
    Search, 
    Sparkles, 
    RotateCcw, 
    Edit3, 
    Trash2, 
    Check, 
    X, 
    User, 
    Building2, 
    CheckCircle2, 
    AlertCircle, 
    Upload, 
    Wifi, 
    QrCode, 
    ShieldCheck,
    ToggleLeft,
    ToggleRight,
    Maximize2
} from 'lucide-react';

interface NfcDesign {
    id: number;
    name: string;
    price: string | number;
    account_type: 'personal' | 'business';
    image_path: string;
    back_image_path: string | null;
    is_active: boolean;
    created_at?: string;
}

interface NfcDesignsProps {
    designs: NfcDesign[];
}

export default function NfcDesigns({ designs = [] }: NfcDesignsProps) {
    // Search & Filter State
    const [searchQuery, setSearchQuery] = useState('');
    const [tierFilter, setTierFilter] = useState<'all' | 'personal' | 'business'>('all');
    const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');

    // Interactive Card Flip State for Grid (card ID -> boolean)
    const [flippedCards, setFlippedCards] = useState<Record<number, boolean>>({});

    // Modal State: 'create' | 'edit' | null
    const [modalMode, setModalMode] = useState<'create' | 'edit' | null>(null);
    const [editingDesign, setEditingDesign] = useState<NfcDesign | null>(null);

    // Delete Confirmation Modal State
    const [deletingDesign, setDeletingDesign] = useState<NfcDesign | null>(null);

    // Full Screen Preview Modal
    const [inspectDesign, setInspectDesign] = useState<NfcDesign | null>(null);

    // Preview flip state inside Modal
    const [modalCardFlipped, setModalCardFlipped] = useState(false);
    const [frontFilePreview, setFrontFilePreview] = useState<string | null>(null);
    const [backFilePreview, setBackFilePreview] = useState<string | null>(null);

    // Form Handling (Create & Edit)
    const { data, setData, post, processing, reset, errors, clearErrors } = useForm({
        name: '',
        price: '',
        account_type: 'personal' as 'personal' | 'business',
        image: null as File | null,
        back_image: null as File | null,
        is_active: true
    });

    // Telemetry Statistics
    const stats = useMemo(() => {
        const total = designs.length;
        const active = designs.filter(d => Boolean(d.is_active)).length;
        const personal = designs.filter(d => (d.account_type || 'personal') === 'personal').length;
        const business = designs.filter(d => d.account_type === 'business').length;
        return { total, active, personal, business };
    }, [designs]);

    // Filtered Catalog
    const filteredDesigns = useMemo(() => {
        return designs.filter(d => {
            const matchesSearch = !searchQuery.trim() || 
                d.name.toLowerCase().includes(searchQuery.toLowerCase().trim()) ||
                d.account_type.toLowerCase().includes(searchQuery.toLowerCase().trim());

            const matchesTier = tierFilter === 'all' || (d.account_type || 'personal') === tierFilter;
            const matchesStatus = statusFilter === 'all' || 
                (statusFilter === 'active' ? Boolean(d.is_active) : !Boolean(d.is_active));

            return matchesSearch && matchesTier && matchesStatus;
        });
    }, [designs, searchQuery, tierFilter, statusFilter]);

    // Flip Toggle for a specific card in the grid
    const toggleCardFlip = (id: number, e?: React.MouseEvent) => {
        if (e) e.stopPropagation();
        setFlippedCards(prev => ({ ...prev, [id]: !prev[id] }));
    };

    // Quick Active / Inactive Toggle
    const handleQuickStatusToggle = (design: NfcDesign, e: React.MouseEvent) => {
        e.stopPropagation();
        const formData = new FormData();
        formData.append('name', design.name);
        formData.append('price', String(design.price));
        formData.append('account_type', design.account_type);
        formData.append('is_active', (!design.is_active) ? '1' : '0');

        router.post(`/admin/nfc-designs/${design.id}`, formData, {
            preserveScroll: true,
        });
    };

    // Open Create Modal
    const openCreateModal = () => {
        setEditingDesign(null);
        setModalMode('create');
        setModalCardFlipped(false);
        setFrontFilePreview(null);
        setBackFilePreview(null);
        clearErrors();
        reset();
        setData({
            name: '',
            price: '',
            account_type: 'personal',
            image: null,
            back_image: null,
            is_active: true
        });
    };

    // Open Edit Modal
    const openEditModal = (design: NfcDesign, e?: React.MouseEvent) => {
        if (e) e.stopPropagation();
        setEditingDesign(design);
        setModalMode('edit');
        setModalCardFlipped(false);
        setFrontFilePreview(null);
        setBackFilePreview(null);
        clearErrors();
        setData({
            name: design.name,
            price: String(design.price),
            account_type: design.account_type || 'personal',
            image: null,
            back_image: null,
            is_active: Boolean(design.is_active)
        });
    };

    // Submit Create or Edit Form
    const handleFormSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (modalMode === 'create') {
            post('/admin/nfc-designs', {
                forceFormData: true,
                onSuccess: () => {
                    setModalMode(null);
                    reset();
                }
            });
        } else if (modalMode === 'edit' && editingDesign) {
            post(`/admin/nfc-designs/${editingDesign.id}`, {
                forceFormData: true,
                onSuccess: () => {
                    setModalMode(null);
                    setEditingDesign(null);
                    reset();
                }
            });
        }
    };

    // Confirm & Execute Delete
    const executeDelete = () => {
        if (!deletingDesign) return;
        router.delete(`/admin/nfc-designs/${deletingDesign.id}`, {
            preserveScroll: true,
            onSuccess: () => setDeletingDesign(null)
        });
    };

    return (
        <DashboardLayout title="NFC Designs">
            <Head title="Manage NFC Card Designs — Admin" />

            <div className="max-w-7xl mx-auto space-y-6 pb-16">

                {/* ── HERO BANNER ────────────────────────────────────────── */}
                <div className="relative overflow-hidden rounded-3xl t-bg-card border t-border p-6 sm:p-8 shadow-xl">
                    <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                        <div>
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#D4AF5A]/10 border border-[#D4AF5A]/30 text-[#D4AF5A] text-xs font-bold tracking-wider uppercase mb-3">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                                <span>Hardware Catalog Administration</span>
                            </div>

                            <h1 className="text-2xl sm:text-3xl font-black t-text-primary tracking-tight flex items-center gap-3">
                                <span>Manage NFC Card Designs</span>
                                <CreditCard className="w-6 h-6 text-[#D4AF5A]" />
                            </h1>

                            <p className="t-text-muted text-sm mt-1 max-w-2xl leading-relaxed">
                                Author, publish, and govern contactless physical card hardware designs for Personal profiles and Business executive accounts.
                            </p>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex items-center gap-3 self-start lg:self-center">
                            <button
                                type="button"
                                onClick={openCreateModal}
                                className="px-5 py-2.5 rounded-2xl bg-[#D4AF5A] hover:bg-[#F4D58D] text-[#0D0D0F] font-bold text-xs shadow-md transition-all flex items-center gap-2 cursor-pointer"
                            >
                                <Plus className="w-4 h-4 stroke-[3]" />
                                <span>Create New Card Design</span>
                            </button>
                        </div>
                    </div>
                </div>

                {/* ── STATS TELEMETRY RIBBON ─────────────────────────────── */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="rounded-2xl t-bg-card border t-border p-4 sm:p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-bold t-text-muted uppercase tracking-wider">Total Catalog</span>
                            <div className="w-8 h-8 rounded-xl bg-[#D4AF5A]/10 border border-[#D4AF5A]/25 text-[#D4AF5A] flex items-center justify-center">
                                <Layers className="w-4 h-4" />
                            </div>
                        </div>
                        <div className="text-2xl font-black t-text-primary mt-2 font-mono">{stats.total}</div>
                        <div className="text-[11px] t-text-muted mt-0.5">Engineered designs</div>
                    </div>

                    <div className="rounded-2xl t-bg-card border t-border p-4 sm:p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">Active Published</span>
                            <div className="w-8 h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
                                <CheckCircle2 className="w-4 h-4" />
                            </div>
                        </div>
                        <div className="text-2xl font-black text-emerald-400 mt-2 font-mono">{stats.active}</div>
                        <div className="text-[11px] t-text-muted mt-0.5">Purchasable by users</div>
                    </div>

                    <div className="rounded-2xl t-bg-card border t-border p-4 sm:p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-blue-400 uppercase tracking-wider">Personal Smart</span>
                            <div className="w-8 h-8 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center">
                                <User className="w-4 h-4" />
                            </div>
                        </div>
                        <div className="text-2xl font-black t-text-primary mt-2 font-mono">{stats.personal}</div>
                        <div className="text-[11px] t-text-muted mt-0.5">Personal tier collection</div>
                    </div>

                    <div className="rounded-2xl t-bg-card border t-border p-4 sm:p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-[#D4AF5A] uppercase tracking-wider">Business Exec</span>
                            <div className="w-8 h-8 rounded-xl bg-[#D4AF5A]/10 border border-[#D4AF5A]/25 text-[#D4AF5A] flex items-center justify-center">
                                <Building2 className="w-4 h-4" />
                            </div>
                        </div>
                        <div className="text-2xl font-black t-text-primary mt-2 font-mono">{stats.business}</div>
                        <div className="text-[11px] t-text-muted mt-0.5">Business tier exclusive</div>
                    </div>
                </div>

                {/* ── TOOLBAR CONTROLS & SEARCH ──────────────────────────── */}
                <div className="rounded-2xl t-bg-card border t-border p-4 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm">
                    {/* Search Input */}
                    <div className="relative w-full sm:w-72">
                        <Search className="w-4 h-4 t-text-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={e => setSearchQuery(e.target.value)}
                            placeholder="Search designs by name..."
                            className="w-full t-bg-surface border t-border focus:border-[#D4AF5A] rounded-xl pl-9 pr-4 py-2 text-xs t-text-primary placeholder:t-text-muted focus:outline-none focus:ring-1 focus:ring-[#D4AF5A] transition-all"
                        />
                        {searchQuery && (
                            <button
                                type="button"
                                onClick={() => setSearchQuery('')}
                                className="absolute right-3 top-1/2 -translate-y-1/2 t-text-muted hover:t-text-primary"
                            >
                                <X className="w-3.5 h-3.5" />
                            </button>
                        )}
                    </div>

                    {/* Filter Segmented Pills */}
                    <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                        {/* Account Tier Pills */}
                        <div className="flex items-center gap-1 p-1 rounded-xl t-bg-surface border t-border">
                            <button
                                type="button"
                                onClick={() => setTierFilter('all')}
                                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                                    tierFilter === 'all'
                                        ? 'bg-[#D4AF5A] text-[#0D0D0F] shadow-sm'
                                        : 't-text-secondary hover:t-text-primary hover:t-bg-subtle'
                                }`}
                            >
                                All ({stats.total})
                            </button>

                            <button
                                type="button"
                                onClick={() => setTierFilter('personal')}
                                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                                    tierFilter === 'personal'
                                        ? 'bg-[#D4AF5A] text-[#0D0D0F] shadow-sm'
                                        : 't-text-secondary hover:t-text-primary hover:t-bg-subtle'
                                }`}
                            >
                                <User className="w-3.5 h-3.5" />
                                <span>Personal</span>
                            </button>

                            <button
                                type="button"
                                onClick={() => setTierFilter('business')}
                                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                                    tierFilter === 'business'
                                        ? 'bg-[#D4AF5A] text-[#0D0D0F] shadow-sm'
                                        : 't-text-secondary hover:t-text-primary hover:t-bg-subtle'
                                }`}
                            >
                                <Building2 className="w-3.5 h-3.5" />
                                <span>Business</span>
                            </button>
                        </div>

                        {/* Status Filter */}
                        <select
                            value={statusFilter}
                            onChange={e => setStatusFilter(e.target.value as any)}
                            className="t-bg-surface border t-border rounded-xl px-3 py-1.5 text-xs t-text-primary focus:outline-none focus:border-[#D4AF5A] font-semibold cursor-pointer"
                        >
                            <option value="all">All Statuses</option>
                            <option value="active">Active Only</option>
                            <option value="inactive">Inactive Only</option>
                        </select>
                    </div>
                </div>

                {/* ── DESIGN CATALOG GRID ────────────────────────────────── */}
                {filteredDesigns.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredDesigns.map(design => {
                            const isFlipped = Boolean(flippedCards[design.id]);
                            const isBusiness = design.account_type === 'business';
                            const hasBackImage = Boolean(design.back_image_path);

                            return (
                                <div
                                    key={design.id}
                                    className="group rounded-3xl t-bg-card border t-border hover:border-[#D4AF5A]/40 p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
                                >
                                    <div>
                                        {/* Card Top Header: Tier Badge & Quick Toggle */}
                                        <div className="flex items-center justify-between gap-3 mb-4">
                                            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-bold border ${
                                                isBusiness
                                                    ? 'bg-purple-500/15 border-purple-500/30 text-purple-300'
                                                    : 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                                            }`}>
                                                {isBusiness ? <Building2 className="w-3.5 h-3.5" /> : <User className="w-3.5 h-3.5" />}
                                                <span>{isBusiness ? 'Business Executive' : 'Personal Smart'}</span>
                                            </span>

                                            {/* Quick Active Switch */}
                                            <button
                                                type="button"
                                                onClick={(e) => handleQuickStatusToggle(design, e)}
                                                title={design.is_active ? 'Click to deactivate' : 'Click to activate'}
                                                className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer ${
                                                    design.is_active
                                                        ? 'bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/25'
                                                        : 't-bg-surface border t-border t-text-muted hover:t-bg-subtle'
                                                }`}
                                            >
                                                <span className={`w-1.5 h-1.5 rounded-full ${design.is_active ? 'bg-emerald-400' : 'bg-gray-400'}`} />
                                                <span>{design.is_active ? 'Active' : 'Inactive'}</span>
                                            </button>
                                        </div>

                                        {/* 3D Interactive Card Showcase Container */}
                                        <div className="w-full aspect-[1.586/1] [perspective:1000px] mb-4">
                                            <motion.div
                                                animate={{ rotateY: isFlipped ? 180 : 0 }}
                                                transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
                                                className="relative w-full h-full rounded-2xl shadow-xl [transform-style:preserve-3d] cursor-pointer overflow-hidden border t-border"
                                                onClick={() => hasBackImage && toggleCardFlip(design.id)}
                                            >
                                                {/* FRONT FACE */}
                                                <div className="absolute inset-0 w-full h-full bg-[#0a0d24] [backface-visibility:hidden] flex flex-col justify-between p-4">
                                                    <img 
                                                        src={design.image_path} 
                                                        alt={design.name} 
                                                        className="absolute inset-0 w-full h-full object-cover pointer-events-none"
                                                    />
                                                    <div className="absolute inset-0 bg-gradient-to-tr from-black/40 via-transparent to-white/10 pointer-events-none" />

                                                    {/* Top Symbols */}
                                                    <div className="relative z-10 flex items-center justify-between">
                                                        <div className="w-8 h-5 rounded bg-gradient-to-br from-amber-200 to-amber-500 border border-amber-300/40 shadow-sm" />
                                                        <Wifi className="w-4 h-4 rotate-90 text-white/80 drop-shadow" />
                                                    </div>

                                                    {/* Bottom Foil Label */}
                                                    <div className="relative z-10">
                                                        <div className="text-[9px] uppercase tracking-widest text-white/70 font-mono">ArhiLikha NFC</div>
                                                        <div className="text-xs font-black text-white font-mono uppercase tracking-wider truncate drop-shadow">
                                                            {design.name}
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* BACK FACE */}
                                                <div className="absolute inset-0 w-full h-full bg-[#0a0d24] [transform:rotateY(180deg)] [backface-visibility:hidden] flex flex-col justify-between p-4">
                                                    {hasBackImage ? (
                                                        <img 
                                                            src={design.back_image_path!} 
                                                            alt={`${design.name} Back`} 
                                                            className="absolute inset-0 w-full h-full object-cover pointer-events-none"
                                                        />
                                                    ) : (
                                                        <div className="absolute inset-0 bg-gradient-to-br from-black via-zinc-900 to-black" />
                                                    )}

                                                    <div className="absolute top-4 left-0 right-0 h-6 bg-black/80 border-y t-border" />

                                                    <div className="relative z-10 mt-10 flex items-center justify-between">
                                                        <div className="p-1 rounded bg-white">
                                                            <QrCode className="w-5 h-5 text-black" />
                                                        </div>
                                                        <span className="text-[9px] font-mono text-white/70">NTAG216</span>
                                                    </div>

                                                    <div className="relative z-10 text-[8px] font-mono text-white/60">
                                                        Smart Business Profile Sync
                                                    </div>
                                                </div>
                                            </motion.div>
                                        </div>

                                        {/* Card Meta & Price Bar */}
                                        <div className="flex items-center justify-between mb-3">
                                            <div>
                                                <h3 className="text-base font-extrabold t-text-primary truncate max-w-[190px]">
                                                    {design.name}
                                                </h3>
                                                <div className="text-xs t-text-muted mt-0.5">
                                                    Hardware Finish
                                                </div>
                                            </div>

                                            <div className="text-right">
                                                <div className="text-base font-black text-[#D4AF5A] font-mono">
                                                    PHP {Number(design.price).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                                </div>
                                                <div className="text-[10px] t-text-muted">Base price</div>
                                            </div>
                                        </div>

                                        {/* Flip / Inspection Helper Bar */}
                                        <div className="flex items-center justify-between text-xs t-text-muted pt-2 border-t t-border">
                                            {hasBackImage ? (
                                                <button
                                                    type="button"
                                                    onClick={(e) => toggleCardFlip(design.id, e)}
                                                    className="hover:text-[#D4AF5A] font-bold flex items-center gap-1 transition-colors cursor-pointer text-[11px]"
                                                >
                                                    <RotateCcw className="w-3 h-3 text-[#D4AF5A]" />
                                                    <span>{isFlipped ? 'View Front' : 'Flip to Back'}</span>
                                                </button>
                                            ) : (
                                                <span className="text-[11px] t-text-muted">Single-sided artwork</span>
                                            )}

                                            <button
                                                type="button"
                                                onClick={() => setInspectDesign(design)}
                                                className="hover:t-text-primary flex items-center gap-1 transition-colors cursor-pointer text-[11px]"
                                            >
                                                <Maximize2 className="w-3 h-3" />
                                                <span>Inspect</span>
                                            </button>
                                        </div>
                                    </div>

                                    {/* Action Buttons: Edit & Delete */}
                                    <div className="flex items-center gap-2 pt-4 mt-4 border-t t-border">
                                        <button
                                            type="button"
                                            onClick={(e) => openEditModal(design, e)}
                                            className="flex-1 py-2 px-3 rounded-xl t-bg-surface hover:t-bg-subtle hover:border-[#D4AF5A]/40 border t-border t-text-primary text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                                        >
                                            <Edit3 className="w-3.5 h-3.5 text-[#D4AF5A]" />
                                            <span>Edit Design</span>
                                        </button>

                                        <button
                                            type="button"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                setDeletingDesign(design);
                                            }}
                                            className="py-2 px-3 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-rose-400 text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                                            title="Delete Design"
                                        >
                                            <Trash2 className="w-3.5 h-3.5" />
                                            <span>Delete</span>
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <div className="rounded-3xl t-bg-card border border-dashed t-border p-12 text-center space-y-4 shadow-sm">
                        <div className="w-14 h-14 rounded-2xl bg-[#D4AF5A]/10 border border-[#D4AF5A]/25 text-[#D4AF5A] flex items-center justify-center mx-auto">
                            <CreditCard className="w-7 h-7" />
                        </div>
                        <div className="max-w-md mx-auto">
                            <h3 className="text-lg font-black t-text-primary">No Matching NFC Designs Found</h3>
                            <p className="text-xs t-text-muted mt-1 leading-relaxed">
                                {searchQuery || tierFilter !== 'all' || statusFilter !== 'all'
                                    ? 'Try adjusting your search query or tier filters to reveal published hardware models.'
                                    : 'Start authoring and publishing your first physical smart card design.'}
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={openCreateModal}
                            className="px-6 py-2.5 rounded-xl bg-[#D4AF5A] hover:bg-[#F4D58D] text-[#0D0D0F] text-xs font-bold shadow-md transition-all inline-flex items-center gap-2 cursor-pointer"
                        >
                            <Plus className="w-4 h-4 stroke-[3]" />
                            <span>Create First NFC Card Design</span>
                        </button>
                    </div>
                )}

            </div>

            {/* ── UNIFIED DESIGN STUDIO MODAL (CREATE & EDIT) ────────────── */}
            <AnimatePresence>
                {modalMode && (
                    <div 
                        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto"
                        onClick={() => setModalMode(null)}
                    >
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 15 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 15 }}
                            transition={{ duration: 0.2 }}
                            onClick={e => e.stopPropagation()}
                            className="relative w-full max-w-2xl overflow-hidden rounded-3xl t-bg-card border t-border p-6 sm:p-8 shadow-2xl my-8"
                        >
                            {/* Header */}
                            <div className="relative z-10 flex items-start justify-between gap-4 pb-4 border-b t-border mb-6">
                                <div>
                                    <h3 className="text-lg font-black t-text-primary flex items-center gap-2">
                                        <Sparkles className="w-5 h-5 text-[#D4AF5A]" />
                                        <span>{modalMode === 'create' ? 'Create New Card Design' : `Edit: ${editingDesign?.name}`}</span>
                                    </h3>
                                    <p className="text-xs t-text-muted mt-1">
                                        Upload artwork and specify pricing and target account exclusivity tier.
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => setModalMode(null)}
                                    className="w-8 h-8 rounded-xl t-bg-surface hover:t-bg-subtle t-text-secondary hover:t-text-primary flex items-center justify-center transition-colors cursor-pointer"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            </div>

                            {/* Modal Body Form */}
                            <form onSubmit={handleFormSubmit} className="relative z-10 space-y-5">
                                {/* Account Tier Selector Cards */}
                                <div className="space-y-2">
                                    <label className="text-xs font-semibold t-text-secondary block">
                                        Target Exclusivity Tier *
                                    </label>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                        <div
                                            onClick={() => setData('account_type', 'personal')}
                                            className={`p-3.5 rounded-2xl border cursor-pointer transition-all flex items-center gap-3 ${
                                                data.account_type === 'personal'
                                                    ? 'bg-emerald-500/15 border-emerald-500 ring-1 ring-emerald-500 shadow-md shadow-emerald-500/10'
                                                    : 't-bg-surface t-border hover:border-[#D4AF5A]/40'
                                            }`}
                                        >
                                            <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                                                data.account_type === 'personal' ? 'bg-emerald-500 text-white' : 't-bg-subtle t-text-muted'
                                            }`}>
                                                <User className="w-4 h-4" />
                                            </div>
                                            <div className="min-w-0">
                                                <div className="text-xs font-bold t-text-primary">Personal Account</div>
                                                <div className="text-[11px] t-text-muted">Available to standard users</div>
                                            </div>
                                        </div>

                                        <div
                                            onClick={() => setData('account_type', 'business')}
                                            className={`p-3.5 rounded-2xl border cursor-pointer transition-all flex items-center gap-3 ${
                                                data.account_type === 'business'
                                                    ? 'bg-purple-500/15 border-purple-500 ring-1 ring-purple-500 shadow-md shadow-purple-500/10'
                                                    : 't-bg-surface t-border hover:border-[#D4AF5A]/40'
                                            }`}
                                        >
                                            <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                                                data.account_type === 'business' ? 'bg-purple-600 text-white' : 't-bg-subtle t-text-muted'
                                            }`}>
                                                <Building2 className="w-4 h-4" />
                                            </div>
                                            <div className="min-w-0">
                                                <div className="text-xs font-bold t-text-primary">Business Executive</div>
                                                <div className="text-[11px] t-text-muted">Exclusive to enterprise tiers</div>
                                            </div>
                                        </div>
                                    </div>
                                    {errors.account_type && <p className="text-xs text-rose-400 mt-1">{errors.account_type}</p>}
                                </div>

                                {/* Name & Price Row */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div className="space-y-1.5">
                                        <label className="text-xs font-semibold t-text-secondary block">
                                            Design Name *
                                        </label>
                                        <input
                                            type="text"
                                            value={data.name}
                                            onChange={e => setData('name', e.target.value)}
                                            required
                                            placeholder="e.g. Matte Obsidian Executive"
                                            className="w-full t-bg-surface border t-border focus:border-[#D4AF5A] rounded-2xl px-4 py-2.5 text-sm t-text-primary focus:outline-none focus:ring-1 focus:ring-[#D4AF5A] transition-all font-medium"
                                        />
                                        {errors.name && <p className="text-xs text-rose-400 mt-1">{errors.name}</p>}
                                    </div>

                                    <div className="space-y-1.5">
                                        <label className="text-xs font-semibold t-text-secondary block">
                                            Retail Base Price (PHP) *
                                        </label>
                                        <input
                                            type="number"
                                            value={data.price}
                                            onChange={e => setData('price', e.target.value)}
                                            required
                                            min="0"
                                            step="0.01"
                                            placeholder="999.00"
                                            className="w-full t-bg-surface border t-border focus:border-[#D4AF5A] rounded-2xl px-4 py-2.5 text-sm t-text-primary focus:outline-none focus:ring-1 focus:ring-[#D4AF5A] transition-all font-mono font-bold"
                                        />
                                        {errors.price && <p className="text-xs text-rose-400 mt-1">{errors.price}</p>}
                                    </div>
                                </div>

                                {/* Live Card Mockup Preview in Modal */}
                                {(frontFilePreview || editingDesign?.image_path) && (
                                    <div className="p-4 rounded-2xl t-bg-surface border t-border space-y-2">
                                        <div className="flex items-center justify-between text-xs">
                                            <span className="font-bold t-text-muted uppercase tracking-wider text-[10px]">
                                                {modalCardFlipped ? 'Reverse Face Preview' : 'Front Face Preview'}
                                            </span>
                                            {(backFilePreview || editingDesign?.back_image_path) && (
                                                <button
                                                    type="button"
                                                    onClick={() => setModalCardFlipped(!modalCardFlipped)}
                                                    className="text-[#D4AF5A] hover:text-[#F4D58D] font-bold flex items-center gap-1 cursor-pointer"
                                                >
                                                    <RotateCcw className="w-3 h-3" />
                                                    <span>{modalCardFlipped ? 'Show Front' : 'Flip to Back'}</span>
                                                </button>
                                            )}
                                        </div>

                                        <div className="w-full max-w-[280px] mx-auto aspect-[1.586/1] rounded-xl overflow-hidden border t-border shadow-xl bg-black relative">
                                            <img
                                                src={
                                                    modalCardFlipped
                                                        ? (backFilePreview || editingDesign?.back_image_path || '')
                                                        : (frontFilePreview || editingDesign?.image_path || '')
                                                }
                                                alt="Mockup Preview"
                                                className="w-full h-full object-cover"
                                            />
                                        </div>
                                    </div>
                                )}

                                {/* Artwork File Uploaders */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    {/* Front Image Dropzone */}
                                    <div className="space-y-1.5">
                                        <label className="text-xs font-semibold t-text-secondary block">
                                            Front Artwork Image {modalMode === 'create' ? '*' : '(Leave empty to keep current)'}
                                        </label>
                                        <label className="flex flex-col items-center justify-center gap-1.5 p-4 rounded-2xl border-2 border-dashed t-border hover:border-[#D4AF5A]/60 t-bg-surface hover:t-bg-subtle transition-all cursor-pointer">
                                            <Upload className="w-5 h-5 text-[#D4AF5A]" />
                                            <span className="text-xs font-semibold t-text-secondary text-center">
                                                {frontFilePreview ? 'Replace Front Artwork' : 'Upload Front Artwork'}
                                            </span>
                                            <span className="text-[10px] t-text-muted">JPG, PNG up to 2MB</span>
                                            <input
                                                type="file"
                                                accept="image/*"
                                                required={modalMode === 'create'}
                                                className="hidden"
                                                onChange={e => {
                                                    const file = e.target.files?.[0] || null;
                                                    setData('image', file);
                                                    setFrontFilePreview(file ? URL.createObjectURL(file) : null);
                                                }}
                                            />
                                        </label>
                                        {errors.image && <p className="text-xs text-rose-400 mt-1">{errors.image}</p>}
                                    </div>

                                    {/* Back Image Dropzone */}
                                    <div className="space-y-1.5">
                                        <label className="text-xs font-semibold t-text-secondary block">
                                            Back Artwork Image <span className="t-text-muted font-normal">(Optional)</span>
                                        </label>
                                        <label className="flex flex-col items-center justify-center gap-1.5 p-4 rounded-2xl border-2 border-dashed t-border hover:border-[#D4AF5A]/60 t-bg-surface hover:t-bg-subtle transition-all cursor-pointer">
                                            <Upload className="w-5 h-5 text-purple-400" />
                                            <span className="text-xs font-semibold t-text-secondary text-center">
                                                {backFilePreview ? 'Replace Reverse Artwork' : 'Upload Reverse Artwork'}
                                            </span>
                                            <span className="text-[10px] t-text-muted">Optional reverse graphics</span>
                                            <input
                                                type="file"
                                                accept="image/*"
                                                className="hidden"
                                                onChange={e => {
                                                    const file = e.target.files?.[0] || null;
                                                    setData('back_image', file);
                                                    setBackFilePreview(file ? URL.createObjectURL(file) : null);
                                                }}
                                            />
                                        </label>
                                        {errors.back_image && <p className="text-xs text-rose-400 mt-1">{errors.back_image}</p>}
                                    </div>
                                </div>

                                {/* Active Toggle */}
                                <div className="p-3.5 rounded-2xl t-bg-surface border t-border flex items-center justify-between">
                                    <div>
                                        <div className="text-xs font-bold t-text-primary">Active in Store &amp; Dashboard</div>
                                        <div className="text-[11px] t-text-muted">Immediately visible to customers for acquisition</div>
                                    </div>
                                    <label className="relative inline-flex items-center cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={data.is_active}
                                            onChange={e => setData('is_active', e.target.checked)}
                                            className="sr-only peer"
                                        />
                                        <div className="w-11 h-6 t-bg-subtle peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500" />
                                    </label>
                                </div>

                                {/* Submit Actions */}
                                <div className="flex items-center justify-end gap-3 pt-4 border-t t-border">
                                    <button
                                        type="button"
                                        onClick={() => setModalMode(null)}
                                        className="px-4 py-2.5 rounded-xl border t-border t-text-secondary hover:t-text-primary hover:t-bg-surface text-xs font-bold transition-all cursor-pointer"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="px-6 py-2.5 rounded-xl bg-[#D4AF5A] hover:bg-[#F4D58D] text-[#0D0D0F] text-xs font-bold shadow-md transition-all cursor-pointer disabled:opacity-50"
                                    >
                                        {processing 
                                            ? 'Saving Design...' 
                                            : modalMode === 'create' ? 'Publish Card Design' : 'Save Changes'}
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* ── DELETE CONFIRMATION MODAL ─────────────────────────────── */}
            <AnimatePresence>
                {deletingDesign && (
                    <div 
                        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
                        onClick={() => setDeletingDesign(null)}
                    >
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            onClick={e => e.stopPropagation()}
                            className="relative w-full max-w-md rounded-3xl t-bg-card border border-rose-500/30 p-6 shadow-2xl text-center space-y-4"
                        >
                            <div className="w-12 h-12 rounded-2xl bg-rose-500/15 border border-rose-500/30 text-rose-400 flex items-center justify-center mx-auto">
                                <Trash2 className="w-6 h-6" />
                            </div>

                            <div>
                                <h3 className="text-lg font-black t-text-primary">Delete Card Design?</h3>
                                <p className="text-xs t-text-muted mt-1 leading-relaxed">
                                    Are you sure you want to permanently remove <strong className="t-text-primary">"{deletingDesign.name}"</strong>? This will remove the design from the active store catalog. Existing placed orders will not be affected.
                                </p>
                            </div>

                            <div className="flex items-center justify-center gap-3 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setDeletingDesign(null)}
                                    className="px-4 py-2.5 rounded-xl border t-border t-text-secondary hover:t-text-primary hover:t-bg-surface text-xs font-bold transition-all cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="button"
                                    onClick={executeDelete}
                                    className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow-lg shadow-rose-600/30 transition-all cursor-pointer"
                                >
                                    Confirm Delete
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* ── FULL SCREEN INSPECTION LIGHTBOX ───────────────────────── */}
            <AnimatePresence>
                {inspectDesign && (
                    <div 
                        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-xl"
                        onClick={() => setInspectDesign(null)}
                    >
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            onClick={e => e.stopPropagation()}
                            className="relative w-full max-w-xl rounded-3xl t-bg-card border t-border p-6 sm:p-8 shadow-2xl text-center"
                        >
                            <button
                                type="button"
                                onClick={() => setInspectDesign(null)}
                                className="absolute top-4 right-4 w-8 h-8 rounded-xl t-bg-surface hover:t-bg-subtle t-text-secondary hover:t-text-primary flex items-center justify-center transition-colors cursor-pointer"
                            >
                                <X className="w-4 h-4" />
                            </button>

                            <h3 className="text-xl font-black t-text-primary">{inspectDesign.name}</h3>
                            <div className="text-xs font-mono font-bold text-[#D4AF5A] mt-1">
                                PHP {Number(inspectDesign.price).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 my-6">
                                <div>
                                    <span className="text-[10px] font-bold t-text-muted uppercase tracking-wider block mb-2">Front Face</span>
                                    <div className="aspect-[1.586/1] rounded-2xl overflow-hidden border t-border shadow-2xl bg-black">
                                        <img src={inspectDesign.image_path} alt={inspectDesign.name} className="w-full h-full object-cover" />
                                    </div>
                                </div>

                                <div>
                                    <span className="text-[10px] font-bold t-text-muted uppercase tracking-wider block mb-2">Reverse Face</span>
                                    <div className="aspect-[1.586/1] rounded-2xl overflow-hidden border t-border shadow-2xl bg-black flex items-center justify-center">
                                        {inspectDesign.back_image_path ? (
                                            <img src={inspectDesign.back_image_path} alt={`${inspectDesign.name} Back`} className="w-full h-full object-cover" />
                                        ) : (
                                            <span className="text-xs t-text-muted">No reverse image uploaded</span>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div className="flex justify-center gap-3">
                                <button
                                    type="button"
                                    onClick={() => {
                                        const target = inspectDesign;
                                        setInspectDesign(null);
                                        openEditModal(target);
                                    }}
                                    className="px-5 py-2 rounded-xl bg-[#D4AF5A] hover:bg-[#F4D58D] text-[#0D0D0F] text-xs font-bold cursor-pointer shadow-md transition-all"
                                >
                                    Edit this Design
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setInspectDesign(null)}
                                    className="px-4 py-2 rounded-xl t-bg-surface hover:t-bg-subtle t-text-primary text-xs font-bold cursor-pointer border t-border transition-all"
                                >
                                    Close
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

        </DashboardLayout>
    );
}
