import { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import DashboardLayout from '@/Layouts/DashboardLayout';
import Pagination from '@/Components/Pagination';
import { 
    Star, 
    ShieldCheck, 
    LifeBuoy, 
    CheckCircle2, 
    MessageSquare, 
    ThumbsUp, 
    Users, 
    Award, 
    Clock 
} from 'lucide-react';

interface StaffStat {
    id: number;
    name: string;
    username: string;
    email: string;
    system_role: string;
    total_handled: number;
    total_ratings: number;
    avg_rating: number;
    csat_percent: number;
    breakdown: {
        '5': number;
        '4': number;
        '3': number;
        '2': number;
        '1': number;
    };
}

interface FeedbackItem {
    id: number;
    ticket_number: string;
    name: string;
    topic?: string;
    rating: number;
    rating_feedback?: string | null;
    rated_at: string;
    replied_by?: {
        id: number;
        name: string;
        username: string;
    } | null;
    closed_by?: {
        id: number;
        name: string;
        username: string;
    } | null;
}

interface PaginatedFeedbacks {
    data: FeedbackItem[];
    links: Array<{
        url: string | null;
        label: string;
        active: boolean;
    }>;
    current_page: number;
    from: number | null;
    to: number | null;
    total: number;
    per_page: number;
}

interface SupportRatingsProps {
    metrics: {
        overall_avg_rating: number;
        overall_total_ratings: number;
        overall_csat_percent: number;
        total_closed_tickets: number;
    };
    staff_stats: StaffStat[];
    recent_feedbacks: PaginatedFeedbacks;
    active_star?: string | number;
}

const RATING_LABELS: Record<number, { label: string; emoji: string }> = {
    1: { label: 'Terrible', emoji: '😡' },
    2: { label: 'Poor', emoji: '🙁' },
    3: { label: 'Okay', emoji: '😐' },
    4: { label: 'Good', emoji: '🙂' },
    5: { label: 'Excellent!', emoji: '🤩' },
};

export default function SupportRatings({ 
    metrics, 
    staff_stats = [], 
    recent_feedbacks = { data: [], links: [], current_page: 1, from: null, to: null, total: 0, per_page: 10 },
    active_star = 'all'
}: SupportRatingsProps) {
    const [filterStar, setFilterStar] = useState<number | 'all'>(
        active_star && active_star !== 'all' ? Number(active_star) : 'all'
    );

    const handleStarFilter = (option: number | 'all') => {
        setFilterStar(option);
        router.get(
            '/admin/support/ratings',
            option === 'all' ? {} : { star: option },
            { preserveState: true, preserveScroll: true, replace: true }
        );
    };

    const feedbacksList = recent_feedbacks.data || [];

    const renderStars = (rating: number, max = 5) => {
        return (
            <div className="flex items-center gap-0.5">
                {[1, 2, 3, 4, 5].map(star => (
                    <Star
                        key={star}
                        className={`w-3.5 h-3.5 ${
                            star <= Math.round(rating)
                                ? 'text-amber-400 fill-amber-400'
                                : 'text-zinc-600 dark:text-zinc-700'
                        }`}
                    />
                ))}
            </div>
        );
    };

    return (
        <DashboardLayout title="Staff CSAT & Support Ratings">
            <Head title="Staff CSAT & Support Ratings — Admin" />

            <div className="max-w-7xl mx-auto space-y-8 pb-16">
                {/* ── HEADER BANNER ────────────────────────────────────────── */}
                <div className="relative overflow-hidden rounded-3xl t-bg-card border t-border p-6 sm:p-8 shadow-xl">
                    <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                        <div>
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#D4AF5A]/10 border border-[#D4AF5A]/30 text-[#D4AF5A] text-xs font-bold tracking-wider uppercase mb-3">
                                <Award className="w-3.5 h-3.5" />
                                <span>Support Quality & Customer Satisfaction (CSAT)</span>
                            </div>

                            <h1 className="text-2xl sm:text-3xl font-black t-text-primary tracking-tight flex items-center gap-3">
                                <span>Staff CSAT &amp; Support Ratings</span>
                                <Star className="w-6 h-6 text-amber-400 fill-amber-400" />
                            </h1>

                            <p className="t-text-muted text-sm mt-1 max-w-2xl leading-relaxed">
                                Review customer ratings and real feedback collected after support inquiries are resolved. Monitor response quality and customer satisfaction across your staff.
                            </p>
                        </div>

                        <div className="flex items-center gap-3 self-start lg:self-center">
                            <Link
                                href="/dashboard/chat?support=1"
                                className="px-5 py-2.5 rounded-2xl bg-[#D4AF5A] hover:bg-[#F4D58D] text-[#0D0D0F] font-bold text-xs shadow-md transition-all flex items-center gap-2 cursor-pointer text-decoration-none"
                            >
                                <LifeBuoy className="w-4 h-4 stroke-[2.5]" />
                                <span>Open Support Desk</span>
                            </Link>
                        </div>
                    </div>
                </div>

                {/* ── TELEMETRY KPI CARDS ─────────────────────────────────── */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="rounded-2xl t-bg-card border t-border p-4 sm:p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-bold t-text-muted uppercase tracking-wider">Average Rating</span>
                            <div className="w-8 h-8 rounded-xl bg-amber-500/10 border border-amber-500/25 text-amber-400 flex items-center justify-center">
                                <Star className="w-4 h-4 fill-amber-400" />
                            </div>
                        </div>
                        <div className="text-3xl font-black text-amber-400 mt-2 font-mono flex items-baseline gap-1">
                            <span>{metrics.overall_avg_rating > 0 ? metrics.overall_avg_rating.toFixed(2) : '5.00'}</span>
                            <span className="text-xs t-text-muted font-normal">/ 5.0</span>
                        </div>
                        <div className="mt-1 flex items-center gap-1">
                            {renderStars(metrics.overall_avg_rating || 5)}
                        </div>
                    </div>

                    <div className="rounded-2xl t-bg-card border t-border p-4 sm:p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">CSAT Satisfaction</span>
                            <div className="w-8 h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
                                <ThumbsUp className="w-4 h-4" />
                            </div>
                        </div>
                        <div className="text-3xl font-black text-emerald-400 mt-2 font-mono">
                            {metrics.overall_csat_percent}%
                        </div>
                        <div className="text-[11px] t-text-muted mt-0.5">4 &amp; 5-star positive ratings</div>
                    </div>

                    <div className="rounded-2xl t-bg-card border t-border p-4 sm:p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-blue-400 uppercase tracking-wider">Total Reviews</span>
                            <div className="w-8 h-8 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center">
                                <MessageSquare className="w-4 h-4" />
                            </div>
                        </div>
                        <div className="text-3xl font-black t-text-primary mt-2 font-mono">
                            {metrics.overall_total_ratings}
                        </div>
                        <div className="text-[11px] t-text-muted mt-0.5">Customer feedback submissions</div>
                    </div>

                    <div className="rounded-2xl t-bg-card border t-border p-4 sm:p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-purple-400 uppercase tracking-wider">Resolved Tickets</span>
                            <div className="w-8 h-8 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400 flex items-center justify-center">
                                <CheckCircle2 className="w-4 h-4" />
                            </div>
                        </div>
                        <div className="text-3xl font-black t-text-primary mt-2 font-mono">
                            {metrics.total_closed_tickets}
                        </div>
                        <div className="text-[11px] t-text-muted mt-0.5">Inquiries answered and closed</div>
                    </div>
                </div>

                {/* ── STAFF RATINGS TABLE ─────────────────────────────────── */}
                <div className="rounded-3xl t-bg-card border t-border overflow-hidden shadow-sm">
                    <div className="p-6 border-b t-border flex items-center justify-between flex-wrap gap-4">
                        <div>
                            <h2 className="text-lg font-black t-text-primary m-0 flex items-center gap-2">
                                <Users className="w-5 h-5 text-[#D4AF5A]" />
                                <span>Staff Quality &amp; Ratings Breakdown</span>
                            </h2>
                            <p className="text-xs t-text-muted mt-1 m-0">
                                Detailed breakdown of customer reviews, average score, and CSAT percentage per agent.
                            </p>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse text-xs">
                            <thead>
                                <tr className="border-b t-border t-bg-surface text-slate-800 dark:text-[#F4D58D] font-extrabold tracking-wider uppercase text-[10px]">
                                    <th className="py-3.5 px-6">Support Specialist</th>
                                    <th className="py-3.5 px-6">Role</th>
                                    <th className="py-3.5 px-6 text-center">Handled Inquiries</th>
                                    <th className="py-3.5 px-6 text-center">Total Reviews</th>
                                    <th className="py-3.5 px-6">Avg Rating</th>
                                    <th className="py-3.5 px-6">CSAT Satisfaction</th>
                                    <th className="py-3.5 px-6">Star Distribution</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y t-border">
                                {staff_stats.length === 0 ? (
                                    <tr>
                                        <td colSpan={7} className="py-8 text-center t-text-muted">
                                            No staff members found.
                                        </td>
                                    </tr>
                                ) : (
                                    staff_stats.map(staff => (
                                        <tr key={staff.id} className="hover:t-bg-surface transition-colors">
                                            <td className="py-4 px-6">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-9 h-9 rounded-xl bg-[#D4AF5A]/15 border border-[#D4AF5A]/30 text-[#D4AF5A] flex items-center justify-center font-black text-sm">
                                                        {staff.name.charAt(0)}
                                                    </div>
                                                    <div>
                                                        <div className="font-bold t-text-primary text-sm">{staff.name}</div>
                                                        <div className="text-[11px] t-text-muted font-mono">@{staff.username}</div>
                                                    </div>
                                                </div>
                                            </td>

                                            <td className="py-4 px-6">
                                                <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                                                    staff.system_role === 'admin'
                                                        ? 'bg-rose-500/15 border border-rose-500/30 text-rose-400'
                                                        : 'bg-blue-500/15 border border-blue-500/30 text-blue-400'
                                                }`}>
                                                    <ShieldCheck className="w-3 h-3" />
                                                    <span>{staff.system_role}</span>
                                                </span>
                                            </td>

                                            <td className="py-4 px-6 text-center font-mono font-bold t-text-primary text-sm">
                                                {staff.total_handled}
                                            </td>

                                            <td className="py-4 px-6 text-center font-mono font-bold t-text-primary text-sm">
                                                {staff.total_ratings}
                                            </td>

                                            <td className="py-4 px-6">
                                                <div className="flex items-center gap-2">
                                                    <span className="font-mono font-black text-amber-400 text-sm">
                                                        {staff.avg_rating > 0 ? staff.avg_rating.toFixed(2) : '—'}
                                                    </span>
                                                    {staff.avg_rating > 0 && renderStars(staff.avg_rating)}
                                                </div>
                                            </td>

                                            <td className="py-4 px-6">
                                                <div className="space-y-1.5 w-36">
                                                    <div className="flex items-center justify-between text-[11px]">
                                                        <span className="font-bold text-emerald-400 font-mono">{staff.csat_percent}%</span>
                                                        <span className="t-text-muted text-[10px]">Satisfaction</span>
                                                    </div>
                                                    <div className="w-full h-1.5 rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden">
                                                        <div 
                                                            className="h-full bg-emerald-500 rounded-full transition-all duration-500" 
                                                            style={{ width: `${staff.csat_percent}%` }}
                                                        />
                                                    </div>
                                                </div>
                                            </td>

                                            <td className="py-4 px-6">
                                                <div className="flex items-center gap-1.5 text-[10px] font-mono">
                                                    <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-400 font-bold" title="5 Stars">
                                                        5★:{staff.breakdown['5']}
                                                    </span>
                                                    <span className="px-1.5 py-0.5 rounded bg-blue-500/15 text-blue-400 font-bold" title="4 Stars">
                                                        4★:{staff.breakdown['4']}
                                                    </span>
                                                    <span className="px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-400 font-bold" title="3 Stars">
                                                        3★:{staff.breakdown['3']}
                                                    </span>
                                                    <span className="px-1.5 py-0.5 rounded bg-rose-500/15 text-rose-400 font-bold" title="1-2 Stars">
                                                        1-2★:{staff.breakdown['1'] + staff.breakdown['2']}
                                                    </span>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* ── RECENT GUEST REVIEWS & FEEDBACK TABLE (PAGINATED) ────── */}
                <div className="rounded-3xl t-bg-card border t-border overflow-hidden shadow-sm">
                    <div className="p-6 border-b t-border flex items-center justify-between flex-wrap gap-4">
                        <div>
                            <h2 className="text-lg font-black t-text-primary m-0 flex items-center gap-2">
                                <MessageSquare className="w-5 h-5 text-amber-400" />
                                <span>Recent Guest Reviews &amp; Feedback</span>
                            </h2>
                            <p className="text-xs t-text-muted mt-1 m-0">
                                Detailed records of customer satisfaction scores and feedback comments submitted after support inquiries.
                            </p>
                        </div>

                        {/* Filter by Stars */}
                        <div className="flex items-center gap-1 p-1 rounded-xl t-bg-surface border t-border">
                            {(['all', 5, 4, 3, 2, 1] as const).map(option => (
                                <button
                                    key={option}
                                    type="button"
                                    onClick={() => handleStarFilter(option)}
                                    className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                                        filterStar === option
                                            ? 'bg-[#D4AF5A] text-black shadow-sm'
                                            : 't-text-muted hover:t-text-primary hover:t-bg-subtle'
                                    }`}
                                >
                                    {option === 'all' ? 'All' : `${option}★`}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Feedback Table */}
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse text-xs">
                            <thead>
                                <tr className="border-b t-border t-bg-surface text-slate-800 dark:text-[#F4D58D] font-extrabold tracking-wider uppercase text-[10px]">
                                    <th className="py-3.5 px-6 whitespace-nowrap">Ticket &amp; Date</th>
                                    <th className="py-3.5 px-6 whitespace-nowrap">Customer / Guest</th>
                                    <th className="py-3.5 px-6 whitespace-nowrap">Rating Score</th>
                                    <th className="py-3.5 px-6 min-w-[280px]">Customer Review / Feedback</th>
                                    <th className="py-3.5 px-6 whitespace-nowrap">Served By</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y t-border">
                                {feedbacksList.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="py-12 text-center t-text-muted">
                                            <Clock className="w-8 h-8 text-amber-400/50 mx-auto mb-2" />
                                            <div className="font-bold text-sm t-text-primary">No ratings match the selected filter</div>
                                            <div className="text-xs mt-1">Customer reviews will populate here as inquiries are completed and rated.</div>
                                        </td>
                                    </tr>
                                ) : (
                                    feedbacksList.map(f => {
                                        const agent = f.closed_by || f.replied_by;
                                        return (
                                            <tr key={f.id} className="hover:t-bg-surface transition-colors">
                                                <td className="py-4 px-6 whitespace-nowrap">
                                                    <span className="font-mono font-bold text-xs text-[#D4AF5A] bg-[#D4AF5A]/10 px-2 py-0.5 rounded border border-[#D4AF5A]/25">
                                                        {f.ticket_number}
                                                    </span>
                                                    <div className="text-[11px] t-text-muted mt-1">
                                                        {new Date(f.rated_at).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
                                                        {' '}
                                                        <span className="text-[10px] opacity-75">
                                                            {new Date(f.rated_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                        </span>
                                                    </div>
                                                </td>

                                                <td className="py-4 px-6 whitespace-nowrap">
                                                    <div className="font-bold t-text-primary text-sm">{f.name}</div>
                                                    <div className="text-[11px] t-text-muted">{f.topic || 'General Inquiry'}</div>
                                                </td>

                                                <td className="py-4 px-6 whitespace-nowrap">
                                                    <div className="flex items-center gap-1.5">
                                                        <span className="font-black text-amber-400 font-mono text-sm">
                                                            {f.rating}.0
                                                        </span>
                                                        {renderStars(f.rating)}
                                                    </div>
                                                    <div className="text-[10px] text-amber-400/90 font-semibold mt-0.5">
                                                        {RATING_LABELS[f.rating]?.label || ''} {RATING_LABELS[f.rating]?.emoji || ''}
                                                    </div>
                                                </td>

                                                <td className="py-4 px-6">
                                                    {f.rating_feedback ? (
                                                        <div className="p-2.5 rounded-xl bg-zinc-100 dark:bg-white/[0.03] border border-zinc-200 dark:border-white/[0.06] text-xs t-text-primary leading-relaxed italic max-w-xl">
                                                            "{f.rating_feedback}"
                                                        </div>
                                                    ) : (
                                                        <span className="text-[11px] t-text-muted italic">
                                                            No written comment provided
                                                        </span>
                                                    )}
                                                </td>

                                                <td className="py-4 px-6 whitespace-nowrap">
                                                    {agent ? (
                                                        <div className="flex items-center gap-2">
                                                            <div className="w-7 h-7 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center font-bold text-xs">
                                                                {agent.name.charAt(0)}
                                                            </div>
                                                            <div>
                                                                <div className="font-bold text-emerald-400 text-xs">{agent.name}</div>
                                                                <div className="text-[10px] t-text-muted font-mono">@{agent.username}</div>
                                                            </div>
                                                        </div>
                                                    ) : (
                                                        <span className="text-[11px] t-text-muted">Unassigned</span>
                                                    )}
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Table Footer with Summary & Pagination */}
                    {recent_feedbacks.total > 0 && (
                        <div className="p-4 sm:p-6 border-t t-border flex flex-col sm:flex-row items-center justify-between gap-4">
                            <div className="text-xs t-text-muted">
                                Showing <strong className="t-text-primary">{recent_feedbacks.from || 0}</strong> to{' '}
                                <strong className="t-text-primary">{recent_feedbacks.to || 0}</strong> of{' '}
                                <strong className="t-text-primary">{recent_feedbacks.total}</strong> reviews
                            </div>

                            <Pagination links={recent_feedbacks.links} className="mt-0 py-0" />
                        </div>
                    )}
                </div>
            </div>
        </DashboardLayout>
    );
}
