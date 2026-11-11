import { Head, router, Link } from '@inertiajs/react';
import DashboardLayout from '@/Layouts/DashboardLayout';
import Pagination from '@/Components/Pagination';
import { Briefcase, ExternalLink, Trash2, Palette, User, Search, Eye, EyeOff, ShieldAlert, Sparkles } from 'lucide-react';
import { useState } from 'react';

interface UserPortfolioItem {
    id: number;
    name: string;
    username: string;
    email: string;
    hero_statement?: string;
    projects_count: number;
    template_name?: string;
    is_hidden_by_admin?: boolean;
}

interface TemplateItem {
    id: number;
    name: string;
}

interface Props {
    users: {
        data: UserPortfolioItem[];
        links: any[];
        total?: number;
    };
    templates?: TemplateItem[];
    filters?: {
        search?: string;
        template_id?: string;
    };
}

export default function AdminPortfolios({ users, templates = [], filters }: Props) {
    const [search, setSearch] = useState(filters?.search || '');
    const [templateId, setTemplateId] = useState(filters?.template_id || 'all');

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        router.get('/admin/portfolios', {
            search: search || undefined,
            template_id: templateId !== 'all' ? templateId : undefined,
        }, { preserveState: true });
    };

    const handleTemplateChange = (newTemplateId: string) => {
        setTemplateId(newTemplateId);
        router.get('/admin/portfolios', {
            search: search || undefined,
            template_id: newTemplateId !== 'all' ? newTemplateId : undefined,
        }, { preserveState: true });
    };

    const handleToggleModerate = (userId: number, currentHidden: boolean) => {
        const action = currentHidden ? 'unhide and publish' : 'hide from public view';
        if (confirm(`Are you sure you want to ${action} this portfolio?`)) {
            router.patch(`/admin/portfolios/${userId}/toggle-moderate`, {}, { preserveScroll: true });
        }
    };

    const handleDelete = (userId: number) => {
        if (confirm('Are you sure you want to delete the portfolio data for this user? This cannot be undone.')) {
            router.delete(`/admin/portfolios/${userId}`, { preserveScroll: true });
        }
    };

    return (
        <DashboardLayout title="Portfolios CRM">
            <Head title="Portfolios CRM — Admin" />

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
                                    <span>Creative Showcase Moderation</span>
                                </div>
                                <span className="text-xs font-medium t-text-muted">
                                    {users.total ?? users.data.length} Portfolios
                                </span>
                            </div>

                            <h1 className="text-2xl sm:text-3xl font-black t-text-primary tracking-tight flex items-center gap-3">
                                <span>User Portfolios CRM</span>
                                <Briefcase className="w-6 h-6 text-[#D4AF5A]" />
                            </h1>

                            <p className="t-text-secondary text-sm mt-1 max-w-2xl leading-relaxed">
                                Manage, review, and moderate digital creative portfolios published by creators on the platform.
                            </p>
                        </div>

                        <div className="flex items-center gap-3 shrink-0">
                            <Link
                                href="/admin/portfolio-templates"
                                className="px-4 py-2.5 rounded-xl bg-[#D4AF5A] hover:bg-[#F4D58D] text-[#0D0D0F] font-bold text-xs shadow-md shadow-[#D4AF5A]/15 transition-all flex items-center gap-2"
                            >
                                <Palette className="w-4 h-4" />
                                <span>Portfolio Templates</span>
                            </Link>
                        </div>
                    </div>
                </div>

                {/* ── SEARCH & FILTER CONTROLS ───────────────────────────── */}
                <div className="p-4 rounded-2xl t-bg-card border t-border flex flex-col sm:flex-row items-center justify-between gap-3 shadow-sm">
                    <form onSubmit={handleSearch} className="w-full sm:w-80 relative">
                        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
                        <input
                            type="text"
                            placeholder="Search name, username, email..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full pl-9 pr-4 py-2 rounded-xl t-bg-surface border t-border text-xs t-text-primary focus:outline-none focus:border-[#D4AF5A]"
                        />
                    </form>

                    <div className="flex items-center gap-2 w-full sm:w-auto">
                        <label className="text-xs font-bold t-text-muted whitespace-nowrap">Template:</label>
                        <select
                            value={templateId}
                            onChange={(e) => handleTemplateChange(e.target.value)}
                            className="px-3 py-2 rounded-xl t-bg-surface border t-border text-xs t-text-primary focus:outline-none focus:border-[#D4AF5A] cursor-pointer"
                        >
                            <option value="all">All Templates</option>
                            {templates.map(t => (
                                <option key={t.id} value={t.id}>{t.name}</option>
                            ))}
                        </select>
                    </div>
                </div>

                {/* ── PORTFOLIOS TABLE CARD ─────────────────────────────── */}
                <div className="rounded-3xl t-bg-card border t-border shadow-xl overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="border-b t-border t-bg-surface">
                                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider t-text-muted">Creator / User</th>
                                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider t-text-muted">Template & Headline</th>
                                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider t-text-muted">Projects</th>
                                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider t-text-muted">Moderation</th>
                                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider t-text-muted text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y t-border">
                                {users.data.map(u => (
                                    <tr key={u.id} className="hover:t-bg-surface/50 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-9 h-9 rounded-xl t-bg-surface border t-border flex items-center justify-center shrink-0 text-[#D4AF5A]">
                                                    <User className="w-4 h-4" />
                                                </div>
                                                <div>
                                                    <div className="font-bold text-sm t-text-primary">{u.name}</div>
                                                    <div className="text-xs font-mono t-text-muted">@{u.username}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 max-w-sm">
                                            <div className="space-y-1">
                                                {u.template_name && (
                                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-[#D4AF5A]/10 text-[#D4AF5A] border border-[#D4AF5A]/20">
                                                        <Sparkles className="w-3 h-3" /> {u.template_name}
                                                    </span>
                                                )}
                                                <p className="text-xs t-text-secondary truncate">
                                                    {u.hero_statement || <span className="t-text-muted italic">No hero statement</span>}
                                                </p>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-[#D4AF5A]/15 text-[#D4AF5A] border border-[#D4AF5A]/30 font-mono">
                                                {u.projects_count} {u.projects_count === 1 ? 'project' : 'projects'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            {u.is_hidden_by_admin ? (
                                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-rose-500/15 text-rose-400 border border-rose-500/30">
                                                    <ShieldAlert className="w-3 h-3" /> Hidden by Admin
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> Live
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="inline-flex items-center gap-2 justify-end">
                                                <a
                                                    href={`/p/${u.username}/portfolio`}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="px-3 py-1.5 rounded-xl t-bg-surface hover:t-bg-subtle border t-border t-text-primary text-xs font-semibold flex items-center gap-1.5 transition-all"
                                                >
                                                    <span>View</span>
                                                    <ExternalLink className="w-3.5 h-3.5 text-[#D4AF5A]" />
                                                </a>

                                                <button
                                                    type="button"
                                                    onClick={() => handleToggleModerate(u.id, !!u.is_hidden_by_admin)}
                                                    className={`px-3 py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                                                        u.is_hidden_by_admin
                                                            ? 'bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                                                            : 'bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border-amber-500/30'
                                                    }`}
                                                    title={u.is_hidden_by_admin ? 'Unhide portfolio' : 'Hide portfolio from public view'}
                                                >
                                                    {u.is_hidden_by_admin ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                                                    <span>{u.is_hidden_by_admin ? 'Unhide' : 'Hide'}</span>
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() => handleDelete(u.id)}
                                                    className="px-3 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
                                                >
                                                    <Trash2 className="w-3.5 h-3.5" />
                                                    <span>Delete</span>
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}

                                {users.data.length === 0 && (
                                    <tr>
                                        <td colSpan={5} className="px-6 py-12 text-center">
                                            <Briefcase className="w-10 h-10 mx-auto text-zinc-600 mb-3" />
                                            <p className="text-sm font-semibold t-text-primary">No portfolios found</p>
                                            <p className="text-xs t-text-muted mt-1">Try adjusting your search criteria or template filter.</p>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                <Pagination links={users.links} />
            </div>
        </DashboardLayout>
    );
}
