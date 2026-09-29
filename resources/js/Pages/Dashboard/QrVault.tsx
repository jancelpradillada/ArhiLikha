import React, { useState, useCallback, useMemo } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import { v4 as uuidv4 } from 'uuid';
import DashboardLayout from '@/Layouts/DashboardLayout';
import FileUpload from '@/Components/FileUpload';
import { PaymentMethod, PageProps } from '@/types';
import axios from 'axios';
import { 
    CreditCard, 
    Save, 
    QrCode, 
    Plus, 
    Trash2, 
    Copy, 
    Check, 
    ExternalLink, 
    Eye, 
    Download, 
    Sparkles, 
    ShieldCheck, 
    AlertTriangle, 
    ChevronDown, 
    ChevronUp, 
    Wallet, 
    Smartphone, 
    Building2, 
    X,
    CheckCircle2
} from 'lucide-react';

interface QrVaultProps {
    payment_details: PaymentMethod[];
}

interface BankOption {
    name: string;
    category: 'wallet' | 'bank' | 'global';
    color: string;
    bgColor: string;
    borderColor: string;
}

const POPULAR_BANKS: BankOption[] = [
    { name: 'GCash', category: 'wallet', color: 'text-blue-400', bgColor: 'bg-blue-500/15', borderColor: 'border-blue-500/30' },
    { name: 'Maya', category: 'wallet', color: 'text-emerald-400', bgColor: 'bg-emerald-500/15', borderColor: 'border-emerald-500/30' },
    { name: 'BPI', category: 'bank', color: 'text-red-400', bgColor: 'bg-red-500/15', borderColor: 'border-red-500/30' },
    { name: 'BDO', category: 'bank', color: 'text-amber-400', bgColor: 'bg-amber-500/15', borderColor: 'border-amber-500/30' },
    { name: 'UnionBank', category: 'bank', color: 'text-orange-400', bgColor: 'bg-orange-500/15', borderColor: 'border-orange-500/30' },
    { name: 'GoTyme', category: 'wallet', color: 'text-cyan-400', bgColor: 'bg-cyan-500/15', borderColor: 'border-cyan-500/30' },
    { name: 'Metrobank', category: 'bank', color: 'text-sky-400', bgColor: 'bg-sky-500/15', borderColor: 'border-sky-500/30' },
    { name: 'Security Bank', category: 'bank', color: 'text-green-400', bgColor: 'bg-green-500/15', borderColor: 'border-green-500/30' },
    { name: 'SeaBank', category: 'wallet', color: 'text-orange-400', bgColor: 'bg-orange-500/15', borderColor: 'border-orange-500/30' },
    { name: 'RCBC', category: 'bank', color: 'text-blue-300', bgColor: 'bg-blue-400/15', borderColor: 'border-blue-400/30' },
    { name: 'LandBank', category: 'bank', color: 'text-emerald-300', bgColor: 'bg-emerald-600/15', borderColor: 'border-emerald-600/30' },
    { name: 'PayPal', category: 'global', color: 'text-indigo-400', bgColor: 'bg-indigo-500/15', borderColor: 'border-indigo-500/30' },
    { name: 'Wise', category: 'global', color: 'text-lime-400', bgColor: 'bg-lime-500/15', borderColor: 'border-lime-500/30' },
];

function emptyEntry(): PaymentMethod {
    return { id: uuidv4(), label: '', bank_name: '', account_number: '', qr_image_url: '' };
}

export default function QrVault({ payment_details }: QrVaultProps) {
    const { auth } = usePage<PageProps>().props as any;
    const currentUser = auth?.user;

    const [entries, setEntries] = useState<PaymentMethod[]>(
        payment_details.length ? payment_details : [emptyEntry()]
    );
    const [saving, setSaving] = useState(false);
    const [saved, setSaved] = useState(false);
    const [error, setError] = useState('');
    const [expandedId, setExpandedId] = useState<string | null>(entries[0]?.id ?? null);
    const [previewModalEntry, setPreviewModalEntry] = useState<PaymentMethod | null>(null);
    const [entryToDelete, setEntryToDelete] = useState<PaymentMethod | null>(null);
    const [copiedNumberId, setCopiedNumberId] = useState<string | null>(null);
    const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

    // ── Field update ────────────────────────────────────────────────────────
    const updateEntry = useCallback((id: string, field: keyof PaymentMethod, value: string) => {
        setEntries(prev => prev.map(e => e.id === id ? { ...e, [field]: value } : e));
        setSaved(false);
        setHasUnsavedChanges(true);
    }, []);

    // ── QR URL from upload ───────────────────────────────────────────────────
    const handleQrUpload = useCallback((id: string, url: string) => {
        setEntries(prev => prev.map(e => e.id === id ? { ...e, qr_image_url: url } : e));
        setSaved(false);
        setHasUnsavedChanges(true);
    }, []);

    // ── Remove QR Code from entry ───────────────────────────────────────────
    const handleRemoveQr = useCallback((id: string) => {
        setEntries(prev => prev.map(e => e.id === id ? { ...e, qr_image_url: '' } : e));
        setSaved(false);
        setHasUnsavedChanges(true);
    }, []);

    const toggleExpandEntry = (id: string) => {
        const nextState = expandedId === id ? null : id;
        setExpandedId(nextState);
        if (nextState && typeof window !== 'undefined' && window.innerWidth < 1024) {
            setTimeout(() => {
                const target = document.getElementById(`payment-entry-${id}`);
                if (target) {
                    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
            }, 80);
        }
    };

    // ── Add new entry ────────────────────────────────────────────────────────
    const addEntry = () => {
        if (entries.length >= 10) return;
        const newEntry = emptyEntry();
        setEntries(prev => [...prev, newEntry]);
        setExpandedId(newEntry.id);
        setSaved(false);
        setHasUnsavedChanges(true);
        if (typeof window !== 'undefined' && window.innerWidth < 1024) {
            setTimeout(() => {
                const target = document.getElementById(`payment-entry-${newEntry.id}`);
                if (target) {
                    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
            }, 100);
        }
    };

    // ── Remove entry ─────────────────────────────────────────────────────────
    const executeRemoveEntry = (id: string) => {
        setEntries(prev => {
            const next = prev.filter(e => e.id !== id);
            return next.length === 0 ? [emptyEntry()] : next;
        });
        setEntryToDelete(null);
        setSaved(false);
        setHasUnsavedChanges(true);
    };

    // ── Bank selection with auto label ──────────────────────────────────────
    const selectBank = useCallback((id: string, bank: string) => {
        setEntries(prev => prev.map(e => {
            if (e.id !== id) return e;
            return {
                ...e,
                bank_name: bank,
                label: e.label?.trim() ? e.label : bank,
            };
        }));
        setSaved(false);
        setHasUnsavedChanges(true);
    }, []);

    // ── Save to server ───────────────────────────────────────────────────────
    async function save() {
        setSaving(true);
        setError('');
        try {
            const validEntries = entries
                .filter(e => e.bank_name?.trim() || e.label?.trim() || e.account_number?.trim() || e.qr_image_url)
                .map(e => ({
                    ...e,
                    bank_name: e.bank_name?.trim() || e.label?.trim() || 'Payment Method',
                    label: e.label?.trim() || e.bank_name?.trim() || 'Payment Method',
                    account_number: e.account_number?.trim() || '',
                }));

            const res = await axios.patch('/profile/payment-details', { payment_details: validEntries });
            if (res.data?.payment_details) {
                setEntries(res.data.payment_details.length ? res.data.payment_details : [emptyEntry()]);
            }
            setSaved(true);
            setHasUnsavedChanges(false);
            setTimeout(() => setSaved(false), 3500);
        } catch (err: any) {
            const msg = err?.response?.data?.message
                ?? Object.values(err?.response?.data?.errors ?? {})[0]
                ?? 'Failed to save. Please try again.';
            setError(Array.isArray(msg) ? msg[0] : msg);
        } finally {
            setSaving(false);
        }
    }

    const copyAccountNumber = (accNumber: string, id: string) => {
        if (!accNumber) return;
        navigator.clipboard.writeText(accNumber);
        setCopiedNumberId(id);
        setTimeout(() => setCopiedNumberId(null), 2000);
    };

    // ── Telemetry computations ──────────────────────────────────────────────
    const stats = useMemo(() => {
        const configured = entries.filter(e => e.bank_name?.trim() || e.label?.trim() || e.qr_image_url);
        const qrCount = entries.filter(e => Boolean(e.qr_image_url)).length;
        const accCount = entries.filter(e => Boolean(e.account_number?.trim())).length;
        return {
            total: configured.length,
            qrCount,
            accCount,
            hasActive: configured.length > 0
        };
    }, [entries]);

    const getBankStyle = (bankName: string) => {
        const match = POPULAR_BANKS.find(b => b.name.toLowerCase() === (bankName || '').toLowerCase());
        if (match) return match;
        return {
            name: bankName,
            category: 'bank',
            color: 'text-violet-400',
            bgColor: 'bg-violet-500/15',
            borderColor: 'border-violet-500/30'
        };
    };

    return (
        <DashboardLayout title="QR Vault">
            <Head title="QR Vault — ArhiLikha" />

            <div className="space-y-8 max-w-6xl mx-auto">
                {/* ── HEADER BANNER ─────────────────────────────────────────── */}
                <div className="relative overflow-hidden rounded-3xl t-bg-card border t-border p-6 md:p-8 shadow-2xl">
                    <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 rounded-full bg-[#D4AF5A]/10 blur-3xl pointer-events-none" />
                    <div className="absolute bottom-0 left-1/3 -mb-20 w-80 h-80 rounded-full bg-emerald-600/10 blur-3xl pointer-events-none" />

                    <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                        <div>
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#D4AF5A]/10 border border-[#D4AF5A]/20 t-text-gold-label text-xs font-semibold mb-3">
                                <Sparkles className="w-3.5 h-3.5 text-[#D4AF5A]" />
                                Instant Tap-to-Pay & Digital Invoicing
                            </div>
                            <h1 className="text-2xl md:text-3xl font-extrabold t-text-primary tracking-tight flex items-center gap-2.5">
                                <QrCode className="w-8 h-8 text-[#D4AF5A]" />
                                Payment & Bank <span className="bg-gradient-to-r from-[#D4AF5A] via-[#F4D58D] to-[#D4AF5A] bg-clip-text text-transparent">QR Vault</span>
                            </h1>
                            <p className="t-text-on-dark-soft text-sm mt-1.5 max-w-2xl leading-relaxed">
                                Store your personal and business GCash, Maya, and bank QR codes. Visitors can scan them directly from your digital smart card or pay you during e-commerce store checkout.
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                            {currentUser?.username && (
                                <Link
                                    href={`/p/${currentUser.username}`}
                                    className="px-4 py-2.5 rounded-xl t-bg-subtle hover:t-bg-soft border t-border-faint t-text-primary text-xs font-bold transition-all flex items-center gap-2 hover:border-[#D4AF5A]/40 shadow-sm"
                                >
                                    <ExternalLink className="w-4 h-4 text-[#D4AF5A]" />
                                    <span>Preview on Profile</span>
                                </Link>
                            )}

                            <button
                                onClick={save}
                                disabled={saving}
                                className="px-5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 bg-[#D4AF5A] hover:bg-[#F4D58D] text-[#0D0D0F] shadow-lg shadow-[#D4AF5A]/20 cursor-pointer"
                            >
                                {saving ? (
                                    <>
                                        <span className="inline-block animate-spin w-3.5 h-3.5 border-2 border-[#0D0D0F] border-t-transparent rounded-full" />
                                        <span>Saving Vault...</span>
                                    </>
                                ) : saved ? (
                                    <>
                                        <CheckCircle2 className="w-4 h-4 text-emerald-800" />
                                        <span>Vault Updated!</span>
                                    </>
                                ) : (
                                    <>
                                        <Save className="w-4 h-4" />
                                        <span>Save Changes</span>
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>

                {/* ── 4-METRIC KPI TELEMETRY STRIP ──────────────────────────── */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {/* Metric 1: Configured Methods */}
                    <div className="rounded-2xl p-5 border t-border t-bg-card relative overflow-hidden group hover:border-[#D4AF5A]/30 transition-all">
                        <div className="flex items-center justify-between mb-3">
                            <span className="text-xs font-bold tracking-wider uppercase t-text-on-dark-muted">Configured Methods</span>
                            <div className="w-9 h-9 rounded-xl bg-[#D4AF5A]/15 border border-[#D4AF5A]/20 flex items-center justify-center text-[#D4AF5A]">
                                <CreditCard className="w-4 h-4" />
                            </div>
                        </div>
                        <div className="text-3xl font-black t-text-primary tracking-tight mb-1">
                            {stats.total} <span className="text-xs font-semibold t-text-on-dark-muted">/ 10 max</span>
                        </div>
                        <div className="text-xs t-text-secondary">Active payout channels</div>
                        <div className="absolute bottom-0 left-0 right-0 h-1 bg-[#D4AF5A]" />
                    </div>

                    {/* Metric 2: QR Codes Uploaded */}
                    <div className="rounded-2xl p-5 border t-border t-bg-card relative overflow-hidden group hover:border-[#D4AF5A]/30 transition-all">
                        <div className="flex items-center justify-between mb-3">
                            <span className="text-xs font-bold tracking-wider uppercase t-text-on-dark-muted">QR Codes Armed</span>
                            <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                                <QrCode className="w-4 h-4" />
                            </div>
                        </div>
                        <div className="text-3xl font-black t-text-primary tracking-tight mb-1">
                            {stats.qrCount}
                        </div>
                        <div className="text-xs text-emerald-300/80">Scan-ready image graphics</div>
                        <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-500 to-teal-500" />
                    </div>

                    {/* Metric 3: Account Numbers */}
                    <div className="rounded-2xl p-5 border t-border t-bg-card relative overflow-hidden group hover:border-[#D4AF5A]/30 transition-all">
                        <div className="flex items-center justify-between mb-3">
                            <span className="text-xs font-bold tracking-wider uppercase t-text-on-dark-muted">Account Details</span>
                            <div className="w-9 h-9 rounded-xl bg-cyan-500/15 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
                                <Smartphone className="w-4 h-4" />
                            </div>
                        </div>
                        <div className="text-3xl font-black t-text-primary tracking-tight mb-1">
                            {stats.accCount}
                        </div>
                        <div className="text-xs text-cyan-300/80">1-click copy enabled</div>
                        <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-cyan-500 to-blue-500" />
                    </div>

                    {/* Metric 4: Public Status */}
                    <div className="rounded-2xl p-5 border t-border t-bg-card relative overflow-hidden group hover:border-[#D4AF5A]/30 transition-all">
                        <div className="flex items-center justify-between mb-3">
                            <span className="text-xs font-bold tracking-wider uppercase t-text-on-dark-muted">Public Status</span>
                            <div className="w-9 h-9 rounded-xl bg-[#D4AF5A]/15 border border-[#D4AF5A]/20 flex items-center justify-center text-[#D4AF5A]">
                                <ShieldCheck className="w-4 h-4" />
                            </div>
                        </div>
                        <div className="text-base font-extrabold t-text-primary tracking-tight mb-1 flex items-center gap-2 mt-1">
                            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping inline-block" />
                            <span className="text-emerald-400">{stats.hasActive ? 'Live on Profile' : 'Not Set'}</span>
                        </div>
                        <div className="text-xs t-text-secondary">Syncs to digital card & store</div>
                        <div className="absolute bottom-0 left-0 right-0 h-1 bg-[#D4AF5A]" />
                    </div>
                </div>

                {/* ── NOTIFICATIONS & STATUS ─────────────────────────────────── */}
                {error && (
                    <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-3">
                        <AlertTriangle className="w-5 h-5 text-rose-400 flex-shrink-0" />
                        <span className="font-semibold">{error}</span>
                    </div>
                )}

                {saved && (
                    <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-3">
                        <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
                        <span className="font-semibold">Your QR Vault has been saved successfully and is immediately active on your public profile and store checkout!</span>
                    </div>
                )}

                {/* ── PAYMENT METHODS LIST / CARDS ───────────────────────────── */}
                <div className="space-y-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <h2 className="text-lg font-bold t-text-primary flex items-center gap-2">
                                <span>Configured Payment Channels</span>
                                <span className="text-xs font-normal t-text-on-dark-muted">({entries.length}/10)</span>
                            </h2>
                            <p className="text-xs t-text-on-dark-muted">Click any card to preview its customer view or expand to edit credentials.</p>
                        </div>

                        <button
                            type="button"
                            onClick={addEntry}
                            disabled={entries.length >= 10}
                            className="px-4 py-2 rounded-xl bg-[#D4AF5A]/15 hover:bg-[#D4AF5A]/25 border border-[#D4AF5A]/30 t-text-gold-label hover:t-text-primary text-xs font-bold transition-all flex items-center gap-1.5 disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                            <Plus className="w-4 h-4" />
                            <span>Add Method</span>
                        </button>
                    </div>

                    <div className="space-y-3">
                        {entries.map((entry, index) => {
                            const isExpanded = expandedId === entry.id;
                            const displayName = entry.label || entry.bank_name || `Payment Method #${index + 1}`;
                            const bankStyle = getBankStyle(entry.bank_name);
                            const hasValidData = Boolean(entry.bank_name || entry.account_number || entry.qr_image_url);

                            return (
                                <div
                                    key={entry.id}
                                    id={`payment-entry-${entry.id}`}
                                    className={`rounded-2xl border transition-all duration-200 overflow-hidden scroll-mt-20 ${
                                        isExpanded
                                            ? 't-bg-elevated border-[#D4AF5A]/50 shadow-[0_8px_30px_rgba(212,175,90,0.15)] ring-1 ring-[var(--color-gold)]/30'
                                            : 't-bg-card t-hover-bg-elevated t-border hover:t-border-strong'
                                    }`}
                                >
                                    {/* ── CARD HEADER (CLICKABLE) ────────────────────── */}
                                    <div
                                        onClick={() => toggleExpandEntry(entry.id)}
                                        className="p-4 md:p-5 flex items-center justify-between gap-4 cursor-pointer select-none group"
                                    >
                                        <div className="flex items-center gap-3.5 min-w-0">
                                            {/* Bank Avatar / Icon */}
                                            <div className={`w-12 h-12 rounded-xl ${bankStyle.bgColor} ${bankStyle.borderColor} border flex items-center justify-center font-black text-base ${bankStyle.color} flex-shrink-0 shadow-inner group-hover:scale-105 transition-transform`}>
                                                {entry.bank_name ? (
                                                    entry.bank_name.slice(0, 2).toUpperCase()
                                                ) : (
                                                    <CreditCard className="w-5 h-5 t-text-on-dark-muted" />
                                                )}
                                            </div>

                                            {/* Labels & Details */}
                                            <div className="min-w-0">
                                                <div className="flex items-center gap-2">
                                                    <span className="font-extrabold text-sm t-text-primary group-hover:t-text-gold-label transition-colors truncate">
                                                        {displayName}
                                                    </span>
                                                    {entry.bank_name && entry.bank_name !== entry.label && (
                                                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${bankStyle.bgColor} ${bankStyle.color} border ${bankStyle.borderColor}`}>
                                                            {entry.bank_name}
                                                        </span>
                                                    )}
                                                </div>

                                                <div className="flex items-center gap-2 mt-1 text-xs t-text-on-dark-muted">
                                                    {entry.account_number ? (
                                                        <span className="font-mono t-text-on-dark-soft">
                                                            {entry.account_number}
                                                        </span>
                                                    ) : (
                                                        <span className="italic t-text-on-dark-faint">No account number</span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>

                                        {/* Status Indicators & Action Controls */}
                                        <div className="flex items-center gap-2.5 flex-shrink-0" onClick={e => e.stopPropagation()}>
                                            {/* QR Status Badge */}
                                            {entry.qr_image_url ? (
                                                <button
                                                    type="button"
                                                    onClick={() => setPreviewModalEntry(entry)}
                                                    className="inline-flex items-center gap-1.5 text-[11px] font-bold px-3 py-1.5 rounded-xl bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/25 transition-all shadow-sm"
                                                    title="Click to preview customer QR scan view"
                                                >
                                                    <QrCode className="w-3.5 h-3.5 text-emerald-400" />
                                                    <span>View QR</span>
                                                </button>
                                            ) : (
                                                <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-medium px-2.5 py-1 rounded-lg t-bg-subtle t-text-on-dark-muted border t-border-faint">
                                                    No QR Image
                                                </span>
                                            )}

                                            {/* Quick Live Preview Button */}
                                            {hasValidData && (
                                                <button
                                                    type="button"
                                                    onClick={() => setPreviewModalEntry(entry)}
                                                    className="p-2 rounded-xl t-bg-subtle hover:t-bg-soft t-text-on-dark-soft hover:t-text-primary border t-border-faint transition-all"
                                                    title="Preview Card View"
                                                >
                                                    <Eye className="w-4 h-4 text-[#D4AF5A]" />
                                                </button>
                                            )}

                                            {/* Delete Button */}
                                            <button
                                                type="button"
                                                onClick={() => setEntryToDelete(entry)}
                                                className="p-2 rounded-xl t-text-on-dark-faint hover:text-rose-400 hover:bg-rose-500/10 border border-transparent hover:border-rose-500/20 transition-all"
                                                title="Delete this payment method"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>

                                            {/* Expand/Collapse Chevron */}
                                            <button
                                                type="button"
                                                onClick={() => setExpandedId(isExpanded ? null : entry.id)}
                                                className="p-2 rounded-xl t-text-on-dark-muted hover:t-text-primary transition-colors"
                                            >
                                                {isExpanded ? (
                                                    <ChevronUp className="w-4 h-4" />
                                                ) : (
                                                    <ChevronDown className="w-4 h-4" />
                                                )}
                                            </button>
                                        </div>
                                    </div>

                                    {/* ── EXPANDED FORM EDITOR ──────────────────────── */}
                                    {isExpanded && (
                                        <div className="p-5 md:p-6 border-t t-border t-bg-surface space-y-6 animate-in slide-in-from-top-2 duration-200">
                                            {/* Section 1: Label and Bank Selection */}
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                                <div>
                                                    <label className="block text-xs font-bold t-text-on-dark-soft uppercase tracking-wider mb-2">
                                                        Display Label <span className="text-[#D4AF5A]">*</span>
                                                    </label>
                                                    <input
                                                        type="text"
                                                        value={entry.label}
                                                        onChange={e => updateEntry(entry.id, 'label', e.target.value)}
                                                        placeholder="e.g. GCash (Personal), UnionBank (Corporate)"
                                                        className="w-full t-bg-card t-text-primary text-xs rounded-xl px-4 py-3 border t-border focus:border-[#D4AF5A] focus:outline-none focus:ring-1 focus:ring-[#D4AF5A] transition-all placeholder:t-text-muted"
                                                    />
                                                    <p className="text-[11px] t-text-on-dark-muted mt-1.5">
                                                        Displayed as the headline in payment dialogs.
                                                    </p>
                                                </div>

                                                <div>
                                                    <label className="block text-xs font-bold t-text-on-dark-soft uppercase tracking-wider mb-2">
                                                        Account or Phone Number
                                                    </label>
                                                    <div className="relative">
                                                        <input
                                                            type="text"
                                                            value={entry.account_number ?? ''}
                                                            onChange={e => updateEntry(entry.id, 'account_number', e.target.value)}
                                                            placeholder="e.g. 0917 123 4567 or 1234 5678 9012"
                                                            className="w-full t-bg-card t-text-primary font-mono text-xs rounded-xl px-4 py-3 border t-border focus:border-[#D4AF5A] focus:outline-none focus:ring-1 focus:ring-[#D4AF5A] transition-all placeholder:t-text-muted pr-10"
                                                        />
                                                        {entry.account_number && (
                                                            <button
                                                                type="button"
                                                                onClick={() => copyAccountNumber(entry.account_number!, entry.id)}
                                                                className="absolute right-3 top-1/2 -translate-y-1/2 t-text-on-dark-muted hover:t-text-primary"
                                                                title="Copy test"
                                                            >
                                                                {copiedNumberId === entry.id ? (
                                                                    <Check className="w-4 h-4 text-emerald-400" />
                                                                ) : (
                                                                    <Copy className="w-4 h-4" />
                                                                )}
                                                            </button>
                                                        )}
                                                    </div>
                                                    <p className="text-[11px] t-text-on-dark-muted mt-1.5">
                                                        Enables visitors to copy your exact account number with one click.
                                                    </p>
                                                </div>
                                            </div>

                                            {/* Section 2: Bank / E-Wallet Selector Chips */}
                                            <div>
                                                <label className="block text-xs font-bold t-text-on-dark-soft uppercase tracking-wider mb-2.5">
                                                    Select Bank / E-Wallet Provider <span className="text-[#D4AF5A]">*</span>
                                                </label>
                                                <div className="flex flex-wrap gap-2 mb-3">
                                                    {POPULAR_BANKS.map(bank => {
                                                        const isSelected = entry.bank_name?.toLowerCase() === bank.name.toLowerCase();
                                                        return (
                                                            <button
                                                                key={bank.name}
                                                                type="button"
                                                                onClick={() => selectBank(entry.id, bank.name)}
                                                                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all border flex items-center gap-1.5 ${
                                                                    isSelected
                                                                        ? `${bank.bgColor} ${bank.color} ${bank.borderColor} ring-1 ring-[var(--color-gold)]/50 shadow-md`
                                                                        : 't-bg-subtle hover:t-bg-soft t-text-on-dark-soft hover:t-text-primary t-border-faint'
                                                                }`}
                                                            >
                                                                {bank.category === 'wallet' && <Wallet className="w-3 h-3" />}
                                                                {bank.category === 'bank' && <Building2 className="w-3 h-3" />}
                                                                {bank.category === 'global' && <CreditCard className="w-3 h-3" />}
                                                                <span>{bank.name}</span>
                                                            </button>
                                                        );
                                                    })}
                                                </div>

                                                <input
                                                    type="text"
                                                    value={entry.bank_name}
                                                    onChange={e => updateEntry(entry.id, 'bank_name', e.target.value)}
                                                    placeholder="Or type a custom institution name (e.g. CIMB Bank, Tonik, China Bank)"
                                                    className="w-full t-bg-card t-text-primary text-xs rounded-xl px-4 py-2.5 border t-border focus:border-[#D4AF5A] focus:outline-none focus:ring-1 focus:ring-[#D4AF5A] transition-all placeholder:t-text-muted"
                                                />
                                            </div>

                                            {/* Section 3: QR Image File Upload */}
                                            <div className="pt-2">
                                                <label className="block text-xs font-bold t-text-on-dark-soft uppercase tracking-wider mb-2.5 flex items-center justify-between">
                                                    <span>QR Code Graphic Screenshot</span>
                                                    {entry.qr_image_url && (
                                                        <span className="text-[11px] font-semibold text-emerald-400 flex items-center gap-1">
                                                            <Check className="w-3 h-3" /> Image Active
                                                        </span>
                                                    )}
                                                </label>

                                                <div className="flex flex-col sm:flex-row items-start gap-4 p-4 rounded-2xl t-bg-card border t-border">
                                                    <div className="flex-shrink-0">
                                                        <FileUpload
                                                            variant="qr"
                                                            endpoint="/upload/bank-qr"
                                                            fieldName="qr_image"
                                                            extraData={{ entry_id: entry.id }}
                                                            accept="image/jpeg,image/png,image/webp"
                                                            currentUrl={entry.qr_image_url || null}
                                                            onSuccess={url => handleQrUpload(entry.id, url)}
                                                        />
                                                    </div>

                                                    <div className="flex-1 space-y-2 text-xs t-text-on-dark-muted leading-relaxed pt-1">
                                                        <p className="font-semibold t-text-on-dark-soft">
                                                            Upload the QR screenshot from your banking app.
                                                        </p>
                                                        <p>
                                                            Supported formats: <strong className="t-text-on-dark-soft">JPG, PNG, WebP</strong>. Maximum file size: 3 MB.
                                                        </p>
                                                        <p>
                                                            When visitors tap your card or initiate checkout, this QR code is presented in high resolution with optimal screen contrast for reliable scanner detection.
                                                        </p>

                                                        {entry.qr_image_url && (
                                                            <div className="flex items-center gap-3 pt-2">
                                                                <button
                                                                    type="button"
                                                                    onClick={() => setPreviewModalEntry(entry)}
                                                                    className="px-3 py-1.5 rounded-lg bg-[#D4AF5A]/15 hover:bg-[#D4AF5A]/25 t-text-gold-label font-bold text-[11px] flex items-center gap-1.5 transition-all"
                                                                >
                                                                    <Eye className="w-3.5 h-3.5" />
                                                                    Preview Scan View
                                                                </button>

                                                                <button
                                                                    type="button"
                                                                    onClick={() => handleRemoveQr(entry.id)}
                                                                    className="px-3 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 font-bold text-[11px] flex items-center gap-1.5 transition-all"
                                                                >
                                                                    <Trash2 className="w-3.5 h-3.5" />
                                                                    Remove QR Image
                                                                </button>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* ── ADD BUTTON & SAVE DOCK ─────────────────────────────────── */}
                <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4 t-bg-card p-4 rounded-2xl border t-border shadow-xl">
                    <button
                        type="button"
                        onClick={addEntry}
                        disabled={entries.length >= 10}
                        className="w-full sm:w-auto px-5 py-3 rounded-xl border-2 border-dashed border-[#303036] hover:border-[#D4AF5A]/50 hover:bg-[#D4AF5A]/10 t-text-on-dark-soft hover:t-text-gold-label text-xs font-bold transition-all flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    >
                        <Plus className="w-4 h-4" />
                        <span>{entries.length >= 10 ? 'Maximum (10/10) Reached' : 'Add Another Payment Channel'}</span>
                    </button>

                    <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
                        <span className="text-xs t-text-on-dark-muted font-mono">
                            {hasUnsavedChanges ? (
                                <span className="text-[#D4AF5A] font-semibold flex items-center gap-1">
                                    <span className="w-2 h-2 rounded-full bg-[#D4AF5A] animate-pulse" /> Unsaved changes
                                </span>
                            ) : (
                                <span>All changes synced</span>
                            )}
                        </span>

                        <button
                            type="button"
                            onClick={save}
                            disabled={saving}
                            className="w-full sm:w-auto px-6 py-3 rounded-xl text-xs font-extrabold transition-all flex items-center justify-center gap-2 bg-[#D4AF5A] hover:bg-[#F4D58D] text-[#0D0D0F] shadow-lg shadow-[#D4AF5A]/20 cursor-pointer"
                        >
                            {saving ? (
                                <>
                                    <span className="inline-block animate-spin w-3.5 h-3.5 border-2 border-[#0D0D0F] border-t-transparent rounded-full" />
                                    <span>Saving QR Vault...</span>
                                </>
                            ) : saved ? (
                                <>
                                    <CheckCircle2 className="w-4 h-4 text-emerald-800" />
                                    <span>Changes Saved!</span>
                                </>
                            ) : (
                                <>
                                    <Save className="w-4 h-4" />
                                    <span>Save QR Vault</span>
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>

            {/* ── LIVE CUSTOMER VIEW / QR INSPECTOR MODAL ────────────────────── */}
            {previewModalEntry && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200"
                    onClick={() => setPreviewModalEntry(null)}
                >
                    <div
                        className="t-bg-card border t-border rounded-3xl p-6 md:p-8 max-w-sm w-full shadow-2xl relative overflow-hidden"
                        onClick={e => e.stopPropagation()}
                    >
                        {/* Close button */}
                        <button
                            type="button"
                            onClick={() => setPreviewModalEntry(null)}
                            className="absolute top-4 right-4 p-2 rounded-full t-bg-subtle hover:t-bg-soft t-text-on-dark-muted hover:t-text-primary transition-colors"
                        >
                            <X className="w-4 h-4" />
                        </button>

                        <div className="text-center mb-5">
                            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#D4AF5A]/15 border border-[#D4AF5A]/30 t-text-gold-label text-[11px] font-bold mb-2">
                                <Eye className="w-3.5 h-3.5 text-[#D4AF5A]" />
                                Live Customer View
                            </div>
                            <h3 className="text-lg font-black t-text-primary">
                                {previewModalEntry.label || previewModalEntry.bank_name}
                            </h3>
                            <p className="text-xs t-text-on-dark-muted">{previewModalEntry.bank_name}</p>
                        </div>

                        {/* High-Contrast White QR Card Frame */}
                        <div className="bg-white rounded-2xl p-5 shadow-2xl text-center mb-5 border border-slate-200">
                            {previewModalEntry.qr_image_url ? (
                                <img
                                    src={previewModalEntry.qr_image_url}
                                    alt={`${previewModalEntry.label} QR`}
                                    className="w-full max-w-[220px] aspect-square object-contain mx-auto rounded-lg"
                                />
                            ) : (
                                <div className="py-12 px-4 text-center">
                                    <QrCode className="w-16 h-16 text-slate-300 mx-auto mb-2" />
                                    <p className="text-xs text-slate-500 font-semibold">No QR image uploaded for this method.</p>
                                </div>
                            )}

                            <div className="mt-3 pt-3 border-t border-slate-100">
                                <div className="text-slate-900 font-extrabold text-sm tracking-wide">
                                    {previewModalEntry.bank_name || 'Bank Transfer'}
                                </div>
                                {previewModalEntry.account_number && (
                                    <div className="text-slate-600 font-mono text-xs font-bold mt-0.5">
                                        {previewModalEntry.account_number}
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Account Number Copy Action */}
                        {previewModalEntry.account_number && (
                            <div className="mb-4">
                                <button
                                    type="button"
                                    onClick={() => copyAccountNumber(previewModalEntry.account_number!, previewModalEntry.id)}
                                    className="w-full py-2.5 px-4 rounded-xl t-bg-subtle hover:t-bg-soft border t-border-faint t-text-primary text-xs font-bold transition-all flex items-center justify-center gap-2"
                                >
                                    {copiedNumberId === previewModalEntry.id ? (
                                        <>
                                            <Check className="w-4 h-4 text-emerald-400" />
                                            <span className="text-emerald-400">Account Number Copied!</span>
                                        </>
                                    ) : (
                                        <>
                                            <Copy className="w-4 h-4 text-[#D4AF5A]" />
                                            <span>Copy Account Number</span>
                                        </>
                                    )}
                                </button>
                            </div>
                        )}

                        {/* Download QR Action if available */}
                        {previewModalEntry.qr_image_url && (
                            <a
                                href={previewModalEntry.qr_image_url}
                                download={`${previewModalEntry.bank_name || 'Payment'}-QR.png`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="w-full py-2.5 px-4 rounded-xl bg-[#D4AF5A] hover:bg-[#F4D58D] text-[#0D0D0F] text-xs font-bold transition-all flex items-center justify-center gap-2 shadow-lg shadow-[#D4AF5A]/20 cursor-pointer"
                            >
                                <Download className="w-4 h-4" />
                                <span>Download QR Graphic</span>
                            </a>
                        )}
                    </div>
                </div>
            )}

            {/* ── SAFE DELETE CONFIRMATION MODAL ────────────────────────────── */}
            {entryToDelete && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200"
                    onClick={() => setEntryToDelete(null)}
                >
                    <div
                        className="t-bg-card border t-border rounded-3xl p-6 md:p-8 max-w-md w-full shadow-2xl relative overflow-hidden"
                        onClick={e => e.stopPropagation()}
                    >
                        <div className="w-12 h-12 rounded-2xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-400 mb-4">
                            <AlertTriangle className="w-6 h-6" />
                        </div>

                        <h3 className="text-xl font-black t-text-primary mb-2">Delete Payment Method?</h3>
                        <p className="t-text-on-dark-soft text-xs leading-relaxed mb-6">
                            Are you sure you want to remove <span className="font-bold t-text-primary">{entryToDelete.label || entryToDelete.bank_name || 'this method'}</span>? Visitors will no longer see this QR code on your public profile or store checkout.
                        </p>

                        <div className="flex items-center justify-end gap-3">
                            <button
                                type="button"
                                onClick={() => setEntryToDelete(null)}
                                className="px-4 py-2.5 rounded-xl t-bg-subtle hover:t-bg-soft t-text-on-dark-soft hover:t-text-primary text-xs font-bold transition-all border t-border-faint"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={() => executeRemoveEntry(entryToDelete.id)}
                                className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 t-text-primary text-xs font-bold transition-all shadow-lg shadow-rose-600/30 flex items-center gap-2"
                            >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>Delete Method</span>
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </DashboardLayout>
    );
}
