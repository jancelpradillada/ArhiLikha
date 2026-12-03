import { Head, useForm, router, Link } from '@inertiajs/react';
import DashboardLayout from '@/Layouts/DashboardLayout';
import Pagination from '@/Components/Pagination';
import { useTheme } from '@/Contexts/ThemeContext';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Target,
    Mail,
    Phone,
    Download,
    Search,
    RotateCcw,
    Trash2,
    Eye,
    MessageSquare,
    Users,
    TrendingUp,
    ExternalLink,
    Copy,
    Check,
    Calendar,
    Send,
    UserCheck,
    Building2,
    X,
    Sparkles
} from 'lucide-react';

interface Lead {
    id: number;
    lead_name: string;
    lead_email: string;
    lead_phone: string | null;
    message: string | null;
    created_at: string;
    business_user?: {
        id: number;
        name: string;
        username: string;
    };
}

interface LeadsProps {
    leads: {
        data: Lead[];
        links: any[];
        current_page: number;
        last_page: number;
        total: number;
    };
    sub_accounts?: Array<{
        id: number;
        name: string;
        username: string;
    }>;
    filter_user_id?: string | number | null;
    filters?: {
        search?: string;
        user_id?: string | number | null;
    };
    kpis?: {
        total_leads: number;
        new_this_week: number;
        active_reps: number;
    };
}

export default function Leads({
    leads,
    sub_accounts = [],
    filter_user_id,
    filters = {},
    kpis = { total_leads: 0, new_this_week: 0, active_reps: 0 },
}: LeadsProps) {
    const { resolvedTheme } = useTheme();
    const isDark = resolvedTheme === 'dark';

    const [search, setSearch] = useState(filters.search || '');
    const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
    const [copiedField, setCopiedField] = useState<string | null>(null);
    const { delete: destroy, processing } = useForm();

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        applyFilters({ search: search.trim() || undefined });
    };

    const applyFilters = (overrides = {}) => {
        const queryParams: Record<string, any> = {
            search: search.trim() || undefined,
            user_id: filter_user_id || undefined,
            ...overrides,
        };

        Object.keys(queryParams).forEach((k) => queryParams[k] === undefined && delete queryParams[k]);

        router.get('/dashboard/leads', queryParams, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    const handleReset = () => {
        setSearch('');
        router.get('/dashboard/leads');
    };

    const copyToClipboard = (text: string, fieldId: string) => {
        navigator.clipboard.writeText(text);
        setCopiedField(fieldId);
        setTimeout(() => setCopiedField(null), 2000);
    };

    const handleDelete = (lead: Lead) => {
        if (confirm(`Are you sure you want to remove the lead from ${lead.lead_name}?`)) {
            destroy(route('dashboard.leads.destroy', lead.id), {
                preserveScroll: true,
                onSuccess: () => setSelectedLead(null),
            });
        }
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    const getWhatsAppUrl = (phone: string | null) => {
        if (!phone) return '#';
        const clean = phone.replace(/[^0-9]/g, '');
        // Default to PH country code if local 09xx
        const formatted = clean.startsWith('0') ? '63' + clean.slice(1) : clean;
        return `https://wa.me/${formatted}`;
    };

    const getInitials = (name: string) => {
        const parts = name.trim().split(' ');
        if (parts.length >= 2) {
            return (parts[0][0] + parts[1][0]).toUpperCase();
        }
        return name.slice(0, 2).toUpperCase();
    };

    const exportUrl = `/dashboard/leads/export?${new URLSearchParams({
        ...(search ? { search } : {}),
        ...(filter_user_id ? { user_id: String(filter_user_id) } : {}),
    }).toString()}`;

    return (
        <DashboardLayout title="Captured Leads CRM">
            <Head title="Captured Leads — ArhiLikha" />

            <div className="max-w-7xl mx-auto space-y-6">
                {/* ── HEADER BANNER ────────────────────────────────────────── */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-3xl bg-white dark:bg-[#121214] border border-[#E5E1D8] dark:border-[#262626] shadow-xs">
                    <div className="space-y-1">
                        <div className="flex items-center gap-2.5">
                            <div className="w-10 h-10 rounded-xl bg-[#D4AF5A]/15 border border-[#D4AF5A]/30 flex items-center justify-center text-[#8A6D24] dark:text-[#D4AF5A]">
                                <Target className="w-5 h-5" />
                            </div>
                            <div>
                                <h1 className="text-xl sm:text-2xl font-black text-neutral-900 dark:text-white tracking-tight">
                                    Captured Leads CRM
                                </h1>
                                <p className="text-xs text-neutral-500 dark:text-neutral-400">
                                    Prospects who scanned or tapped your physical NFC card and submitted their contact information.
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-2.5 flex-wrap">
                        <a
                            href={exportUrl}
                            download
                            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#F8F6F1] dark:bg-white/[0.04] hover:bg-[#D4AF5A]/15 border border-[#DDD9D0] dark:border-white/10 text-[#8A6D24] dark:text-[#F4D58D] text-xs font-bold transition-all shadow-xs active:scale-95"
                            title="Export filtered prospects to CSV"
                        >
                            <Download className="w-4 h-4 text-[#D4AF5A]" />
                            <span>Export CSV</span>
                        </a>
                    </div>
                </div>

                {/* ── KPI HIGHLIGHTS ROW ────────────────────────────────────── */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {/* Total Leads */}
                    <div className="p-5 rounded-2xl border border-[#D4AF5A]/30 bg-[#D4AF5A]/[0.04] dark:bg-[#D4AF5A]/[0.06] relative overflow-hidden flex flex-col justify-between shadow-xs">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-xs font-bold uppercase tracking-wider text-[#8A6D24] dark:text-[#D4AF5A]">
                                Total Captured Leads
                            </span>
                            <div className="w-8 h-8 rounded-lg bg-[#D4AF5A]/20 text-[#8A6D24] dark:text-[#D4AF5A] flex items-center justify-center">
                                <Target className="w-4 h-4" />
                            </div>
                        </div>
                        <div>
                            <div className="text-2xl sm:text-3xl font-extrabold text-neutral-900 dark:text-white tracking-tight tabular-nums">
                                {kpis.total_leads}
                            </div>
                            <div className="text-[11px] text-neutral-500 dark:text-neutral-400 font-medium mt-1">
                                Prospects collected across all company profiles
                            </div>
                        </div>
                    </div>

                    {/* New This Week */}
                    <div className="p-5 rounded-2xl border border-emerald-500/20 bg-emerald-500/[0.03] dark:bg-emerald-500/[0.05] relative overflow-hidden flex flex-col justify-between shadow-xs">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
                                New Leads (Past 7 Days)
                            </span>
                            <div className="w-8 h-8 rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                                <TrendingUp className="w-4 h-4" />
                            </div>
                        </div>
                        <div>
                            <div className="text-2xl sm:text-3xl font-extrabold text-emerald-950 dark:text-emerald-100 tracking-tight tabular-nums">
                                {kpis.new_this_week}
                            </div>
                            <div className="text-[11px] text-emerald-700 dark:text-emerald-400 font-medium mt-1 flex items-center gap-1.5">
                                <Sparkles className="w-3.5 h-3.5" />
                                <span>Recent incoming prospect interactions</span>
                            </div>
                        </div>
                    </div>

                    {/* Active Representatives */}
                    <div className="p-5 rounded-2xl border border-sky-500/20 bg-sky-500/[0.03] dark:bg-sky-500/[0.05] relative overflow-hidden flex flex-col justify-between shadow-xs">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-xs font-bold uppercase tracking-wider text-sky-800 dark:text-sky-300">
                                Team Contributors
                            </span>
                            <div className="w-8 h-8 rounded-lg bg-sky-500/15 text-sky-600 dark:text-sky-400 flex items-center justify-center">
                                <Users className="w-4 h-4" />
                            </div>
                        </div>
                        <div>
                            <div className="text-2xl sm:text-3xl font-extrabold text-neutral-900 dark:text-white tracking-tight tabular-nums">
                                {kpis.active_reps}
                            </div>
                            <div className="text-[11px] text-neutral-500 dark:text-neutral-400 font-medium mt-1">
                                Representatives actively capturing contacts
                            </div>
                        </div>
                    </div>
                </div>

                {/* ── FILTER & SEARCH BAR ────────────────────────────────────── */}
                <div className="p-5 rounded-3xl bg-white dark:bg-[#121214] border border-[#E5E1D8] dark:border-[#262626] shadow-xs">
                    <form onSubmit={handleSearch} className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
                        {/* Search Input */}
                        <div className="md:col-span-7 relative">
                            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search prospects by name, email, phone, message..."
                                className="w-full pl-10 pr-4 py-2.5 rounded-xl text-xs bg-[#F8F6F1] dark:bg-white/[0.04] border border-[#DDD9D0] dark:border-white/10 text-neutral-900 dark:text-white placeholder-neutral-400 focus:outline-none focus:border-[#D4AF5A]"
                            />
                        </div>

                        {/* Team Member Filter (if sub-accounts exist) */}
                        <div className="md:col-span-4">
                            {sub_accounts && sub_accounts.length > 0 ? (
                                <select
                                    value={filter_user_id || ''}
                                    onChange={(e) => {
                                        applyFilters({ user_id: e.target.value || undefined });
                                    }}
                                    style={{ colorScheme: isDark ? 'dark' : 'light' }}
                                    className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-[#F8F6F1] dark:bg-[#121214] border border-[#DDD9D0] dark:border-white/10 text-neutral-900 dark:text-neutral-100 focus:outline-none focus:border-[#D4AF5A]"
                                >
                                    <option value="">👥 All Team Leads</option>
                                    <option value="owner">My Leads (Business Account)</option>
                                    {sub_accounts.map((sub) => (
                                        <option key={sub.id} value={sub.id}>
                                            Representative: {sub.name}
                                        </option>
                                    ))}
                                </select>
                            ) : (
                                <div className="text-xs text-neutral-400 px-3 py-2 flex items-center gap-1.5">
                                    <Building2 className="w-4 h-4 text-[#D4AF5A]" />
                                    <span>Business Account Leads Pool</span>
                                </div>
                            )}
                        </div>

                        {/* Action Buttons */}
                        <div className="md:col-span-1 flex items-center gap-1.5">
                            <button
                                type="submit"
                                className="w-full py-2.5 rounded-xl bg-[#D4AF5A] hover:bg-[#E8CB87] text-[#0D0D12] text-xs font-bold transition-all shadow-xs flex items-center justify-center"
                                title="Apply Search"
                            >
                                <Search className="w-4 h-4" />
                            </button>
                            {(search || filter_user_id) && (
                                <button
                                    type="button"
                                    onClick={handleReset}
                                    className="p-2.5 rounded-xl bg-neutral-100 hover:bg-neutral-200 dark:bg-white/[0.04] dark:hover:bg-white/[0.08] text-neutral-600 dark:text-neutral-400 text-xs transition-all"
                                    title="Reset All Filters"
                                >
                                    <RotateCcw className="w-4 h-4" />
                                </button>
                            )}
                        </div>
                    </form>
                </div>

                {/* ── LEADS DATA TABLE / CARDS ───────────────────────────────── */}
                {leads.data.length === 0 ? (
                    <div className="p-12 rounded-3xl bg-white dark:bg-[#121214] border border-[#E5E1D8] dark:border-[#262626] text-center shadow-xs">
                        <div className="w-16 h-16 rounded-2xl bg-[#D4AF5A]/15 border border-[#D4AF5A]/30 flex items-center justify-center mx-auto text-[#8A6D24] dark:text-[#D4AF5A] mb-4">
                            <Target className="w-8 h-8" />
                        </div>
                        <h3 className="text-lg font-bold text-neutral-900 dark:text-white">
                            {search || filter_user_id ? 'No matching prospects found' : 'No captured leads yet'}
                        </h3>
                        <p className="text-xs text-neutral-500 dark:text-neutral-400 max-w-md mx-auto mt-2 leading-relaxed">
                            {search || filter_user_id
                                ? 'Try refining your search keyword or clearing the active filters above.'
                                : 'When visitors scan or tap your ArhiLikha physical smart card and submit their contact details, their information will instantly sync into this CRM.'}
                        </p>
                        {(search || filter_user_id) && (
                            <button
                                onClick={handleReset}
                                className="mt-4 px-4 py-2 rounded-xl bg-[#D4AF5A] text-[#0D0D12] text-xs font-bold shadow-xs hover:bg-[#E8CB87] transition-all"
                            >
                                Clear Active Filters
                            </button>
                        )}
                    </div>
                ) : (
                    <div className="rounded-3xl bg-white dark:bg-[#121214] border border-[#E5E1D8] dark:border-[#262626] overflow-hidden shadow-xs">
                        <div className="overflow-x-auto [scrollbar-width:thin]">
                            <table className="w-full text-left text-xs">
                                <thead>
                                    <tr className="border-b border-[#F0ECE1] dark:border-white/5 bg-[#FAF8F5] dark:bg-white/[0.02]">
                                        <th className="py-3.5 px-4 font-bold uppercase tracking-wider text-[11px] text-neutral-600 dark:text-neutral-300">
                                            Prospect Name
                                        </th>
                                        <th className="py-3.5 px-4 font-bold uppercase tracking-wider text-[11px] text-neutral-600 dark:text-neutral-300">
                                            Contact Channels
                                        </th>
                                        {sub_accounts && sub_accounts.length > 0 && (
                                            <th className="py-3.5 px-4 font-bold uppercase tracking-wider text-[11px] text-neutral-600 dark:text-neutral-300">
                                                Captured By
                                            </th>
                                        )}
                                        <th className="py-3.5 px-4 font-bold uppercase tracking-wider text-[11px] text-neutral-600 dark:text-neutral-300">
                                            Message Excerpt
                                        </th>
                                        <th className="py-3.5 px-4 font-bold uppercase tracking-wider text-[11px] text-neutral-600 dark:text-neutral-300">
                                            Date Captured
                                        </th>
                                        <th className="py-3.5 px-4 font-bold uppercase tracking-wider text-[11px] text-neutral-600 dark:text-neutral-300 text-right">
                                            Quick Actions
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[#F0ECE1] dark:divide-white/5">
                                    {leads.data.map((lead) => {
                                        const initials = getInitials(lead.lead_name);
                                        return (
                                            <tr
                                                key={lead.id}
                                                className="hover:bg-[#F8F6F1]/60 dark:hover:bg-white/[0.02] transition-colors"
                                            >
                                                {/* Prospect Name + Avatar */}
                                                <td className="py-4 px-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-9 h-9 rounded-xl bg-[#D4AF5A]/15 border border-[#D4AF5A]/30 flex items-center justify-center text-xs font-black text-[#8A6D24] dark:text-[#D4AF5A] shrink-0">
                                                            {initials}
                                                        </div>
                                                        <div>
                                                            <div className="font-bold text-neutral-900 dark:text-white text-xs">
                                                                {lead.lead_name}
                                                            </div>
                                                            <div className="text-[10px] text-neutral-400">
                                                                ID: #{lead.id}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </td>

                                                {/* Contact Channels */}
                                                <td className="py-4 px-4">
                                                    <div className="space-y-1">
                                                        <div className="flex items-center gap-1.5">
                                                            <a
                                                                href={`mailto:${lead.lead_email}`}
                                                                className="inline-flex items-center gap-1 text-[#8A6D24] dark:text-[#F4D58D] font-medium hover:underline"
                                                                title="Send Email"
                                                            >
                                                                <Mail className="w-3.5 h-3.5 text-[#D4AF5A]" />
                                                                <span>{lead.lead_email}</span>
                                                            </a>
                                                            <button
                                                                type="button"
                                                                onClick={() => copyToClipboard(lead.lead_email, `email-${lead.id}`)}
                                                                className="p-1 rounded-md text-neutral-400 hover:text-neutral-700 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-white/10 transition-colors"
                                                                title="Copy Email"
                                                            >
                                                                {copiedField === `email-${lead.id}` ? (
                                                                    <Check className="w-3 h-3 text-emerald-500" />
                                                                ) : (
                                                                    <Copy className="w-3 h-3" />
                                                                )}
                                                            </button>
                                                        </div>
                                                        {lead.lead_phone && (
                                                            <div className="flex items-center gap-1.5">
                                                                <a
                                                                    href={`tel:${lead.lead_phone}`}
                                                                    className="inline-flex items-center gap-1 text-neutral-600 dark:text-neutral-300 font-medium hover:underline"
                                                                    title="Call Phone"
                                                                >
                                                                    <Phone className="w-3.5 h-3.5 text-neutral-400" />
                                                                    <span>{lead.lead_phone}</span>
                                                                </a>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => copyToClipboard(lead.lead_phone!, `phone-${lead.id}`)}
                                                                    className="p-1 rounded-md text-neutral-400 hover:text-neutral-700 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-white/10 transition-colors"
                                                                    title="Copy Phone"
                                                                >
                                                                    {copiedField === `phone-${lead.id}` ? (
                                                                        <Check className="w-3 h-3 text-emerald-500" />
                                                                    ) : (
                                                                        <Copy className="w-3 h-3" />
                                                                    )}
                                                                </button>
                                                                <a
                                                                    href={getWhatsAppUrl(lead.lead_phone)}
                                                                    target="_blank"
                                                                    rel="noreferrer"
                                                                    className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/20 transition-colors"
                                                                    title="Message via WhatsApp"
                                                                >
                                                                    WhatsApp
                                                                </a>
                                                            </div>
                                                        )}
                                                    </div>
                                                </td>

                                                {/* Captured By Representative */}
                                                {sub_accounts && sub_accounts.length > 0 && (
                                                    <td className="py-4 px-4 text-neutral-600 dark:text-neutral-300">
                                                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-neutral-100 dark:bg-white/[0.04] border border-[#DDD9D0] dark:border-white/10 text-[11px] font-medium">
                                                            <UserCheck className="w-3 h-3 text-[#D4AF5A]" />
                                                            <span>{lead.business_user?.name || 'Company Core'}</span>
                                                        </span>
                                                    </td>
                                                )}

                                                {/* Message Excerpt */}
                                                <td className="py-4 px-4 max-w-xs">
                                                    <p className="truncate text-neutral-600 dark:text-neutral-400 text-xs">
                                                        {lead.message || <span className="italic text-neutral-400">No message attached</span>}
                                                    </p>
                                                </td>

                                                {/* Date */}
                                                <td className="py-4 px-4 text-neutral-500 dark:text-neutral-400 text-xs whitespace-nowrap">
                                                    {formatDate(lead.created_at)}
                                                </td>

                                                {/* Actions */}
                                                <td className="py-4 px-4 text-right">
                                                    <div className="flex items-center justify-end gap-1.5 flex-wrap">
                                                        <button
                                                            type="button"
                                                            onClick={() => setSelectedLead(lead)}
                                                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#D4AF5A]/15 hover:bg-[#D4AF5A]/25 border border-[#D4AF5A]/30 text-[#8A6D24] dark:text-[#F4D58D] text-xs font-bold transition-all shadow-2xs"
                                                            title="View full details and notes"
                                                        >
                                                            <Eye className="w-3.5 h-3.5" />
                                                            <span>View</span>
                                                        </button>
                                                        <a
                                                            href={route('dashboard.leads.vcard', lead.id)}
                                                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-neutral-100 hover:bg-neutral-200 dark:bg-white/[0.04] dark:hover:bg-white/[0.08] text-neutral-700 dark:text-neutral-300 text-xs font-semibold transition-all border border-[#DDD9D0] dark:border-white/10"
                                                            title="Save to Phone Contacts (vCard)"
                                                        >
                                                            <Download className="w-3.5 h-3.5 text-[#D4AF5A]" />
                                                            <span>vCard</span>
                                                        </a>
                                                        <button
                                                            type="button"
                                                            onClick={() => handleDelete(lead)}
                                                            disabled={processing}
                                                            className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-500/10 dark:hover:bg-rose-500/20 transition-all border border-transparent hover:border-rose-500/30 disabled:opacity-40"
                                                            title="Delete Lead"
                                                        >
                                                            <Trash2 className="w-3.5 h-3.5" />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination */}
                        <div className="p-4 border-t border-[#F0ECE1] dark:border-white/5 bg-[#FAF8F5] dark:bg-white/[0.01]">
                            <Pagination links={leads.links} />
                        </div>
                    </div>
                )}
            </div>

            {/* ── DETAIL & ENGAGEMENT MODAL ──────────────────────────────── */}
            <AnimatePresence>
                {selectedLead && (
                    <div
                        onClick={() => setSelectedLead(null)}
                        className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
                    >
                        <motion.div
                            initial={{ scale: 0.95, opacity: 0, y: 15 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.95, opacity: 0, y: 15 }}
                            transition={{ duration: 0.15 }}
                            onClick={(e) => e.stopPropagation()}
                            className="bg-white dark:bg-[#121214] border border-[#DDD9D0] dark:border-[#262626] rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl relative"
                        >
                            {/* Modal Header */}
                            <div className="p-6 border-b border-[#F0ECE1] dark:border-white/10 flex items-center justify-between bg-[#F8F6F1] dark:bg-white/[0.02]">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-xl bg-[#D4AF5A]/15 border border-[#D4AF5A]/30 flex items-center justify-center font-black text-[#8A6D24] dark:text-[#D4AF5A]">
                                        {getInitials(selectedLead.lead_name)}
                                    </div>
                                    <div>
                                        <h3 className="text-base font-black text-neutral-900 dark:text-white">
                                            {selectedLead.lead_name}
                                        </h3>
                                        <p className="text-xs text-neutral-400">
                                            Captured on {formatDate(selectedLead.created_at)}
                                        </p>
                                    </div>
                                </div>
                                <button
                                    onClick={() => setSelectedLead(null)}
                                    className="p-1.5 rounded-xl text-neutral-400 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-200 dark:hover:bg-white/10 transition-colors"
                                >
                                    <X className="w-5 h-5" />
                                </button>
                            </div>

                            {/* Modal Body */}
                            <div className="p-6 space-y-5 text-xs">
                                {/* Contact Quick Actions Grid */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    {/* Email Card */}
                                    <div className="p-3.5 rounded-2xl bg-[#F8F6F1] dark:bg-white/[0.03] border border-[#DDD9D0] dark:border-white/10 space-y-1">
                                        <div className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                                            Email Address
                                        </div>
                                        <div className="flex items-center justify-between gap-2">
                                            <a
                                                href={`mailto:${selectedLead.lead_email}`}
                                                className="font-bold text-[#8A6D24] dark:text-[#D4AF5A] truncate hover:underline"
                                            >
                                                {selectedLead.lead_email}
                                            </a>
                                            <button
                                                type="button"
                                                onClick={() => copyToClipboard(selectedLead.lead_email, 'modal-email')}
                                                className="p-1 text-neutral-400 hover:text-neutral-900 dark:hover:text-white"
                                                title="Copy"
                                            >
                                                {copiedField === 'modal-email' ? (
                                                    <Check className="w-3.5 h-3.5 text-emerald-500" />
                                                ) : (
                                                    <Copy className="w-3.5 h-3.5" />
                                                )}
                                            </button>
                                        </div>
                                    </div>

                                    {/* Phone Card */}
                                    <div className="p-3.5 rounded-2xl bg-[#F8F6F1] dark:bg-white/[0.03] border border-[#DDD9D0] dark:border-white/10 space-y-1">
                                        <div className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                                            Phone / Mobile
                                        </div>
                                        <div className="flex items-center justify-between gap-2">
                                            {selectedLead.lead_phone ? (
                                                <a
                                                    href={`tel:${selectedLead.lead_phone}`}
                                                    className="font-bold text-neutral-900 dark:text-white truncate hover:underline"
                                                >
                                                    {selectedLead.lead_phone}
                                                </a>
                                            ) : (
                                                <span className="text-neutral-400 italic">Not provided</span>
                                            )}
                                            {selectedLead.lead_phone && (
                                                <button
                                                    type="button"
                                                    onClick={() => copyToClipboard(selectedLead.lead_phone!, 'modal-phone')}
                                                    className="p-1 text-neutral-400 hover:text-neutral-900 dark:hover:text-white"
                                                    title="Copy"
                                                >
                                                    {copiedField === 'modal-phone' ? (
                                                        <Check className="w-3.5 h-3.5 text-emerald-500" />
                                                    ) : (
                                                        <Copy className="w-3.5 h-3.5" />
                                                    )}
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* Representative attribution */}
                                {selectedLead.business_user && (
                                    <div className="flex items-center gap-2 p-3 rounded-xl bg-neutral-100 dark:bg-white/[0.02] border border-[#DDD9D0] dark:border-white/5">
                                        <UserCheck className="w-4 h-4 text-[#D4AF5A]" />
                                        <span className="text-neutral-600 dark:text-neutral-400">
                                            Captured by Representative:{' '}
                                            <strong className="text-neutral-900 dark:text-white">
                                                {selectedLead.business_user.name}
                                            </strong>{' '}
                                            (@{selectedLead.business_user.username})
                                        </span>
                                    </div>
                                )}

                                {/* Prospect Inquiry Message */}
                                <div>
                                    <label className="text-[11px] font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 block mb-1.5 flex items-center gap-1.5">
                                        <MessageSquare className="w-3.5 h-3.5 text-[#D4AF5A]" />
                                        <span>Submitted Message / Inquiry</span>
                                    </label>
                                    <div className="p-4 rounded-2xl bg-[#F8F6F1] dark:bg-white/[0.03] border border-[#DDD9D0] dark:border-white/10 text-neutral-900 dark:text-neutral-100 leading-relaxed whitespace-pre-wrap font-normal">
                                        {selectedLead.message || (
                                            <span className="italic text-neutral-400">No message attached with this inquiry.</span>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Modal Footer with One-Click Actions */}
                            <div className="p-4 border-t border-[#F0ECE1] dark:border-white/10 flex items-center justify-between gap-3 bg-[#F8F6F1] dark:bg-white/[0.02] flex-wrap">
                                <a
                                    href={route('dashboard.leads.vcard', selectedLead.id)}
                                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white dark:bg-white/[0.05] border border-[#DDD9D0] dark:border-white/10 text-neutral-800 dark:text-neutral-200 text-xs font-bold hover:border-[#D4AF5A] transition-all"
                                >
                                    <Download className="w-3.5 h-3.5 text-[#D4AF5A]" />
                                    <span>Download vCard</span>
                                </a>

                                <div className="flex items-center gap-2">
                                    {selectedLead.lead_phone && (
                                        <a
                                            href={getWhatsAppUrl(selectedLead.lead_phone)}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-500 text-white text-xs font-bold hover:bg-emerald-600 transition-all shadow-xs"
                                        >
                                            <Send className="w-3.5 h-3.5" />
                                            <span>WhatsApp</span>
                                        </a>
                                    )}
                                    <a
                                        href={`mailto:${selectedLead.lead_email}`}
                                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#D4AF5A] to-[#F4D58D] text-[#0D0D12] text-xs font-black shadow-xs hover:from-[#E8CB87] hover:to-[#FBE7B5] transition-all"
                                    >
                                        <Mail className="w-3.5 h-3.5" />
                                        <span>Send Email</span>
                                    </a>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </DashboardLayout>
    );
}
