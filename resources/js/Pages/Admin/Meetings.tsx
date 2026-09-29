import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import DashboardLayout from '@/Layouts/DashboardLayout';
import { Calendar, Clock, Video, Search, User, Mail, CheckCircle2, XCircle, FileText } from 'lucide-react';

interface Meeting {
    id: number;
    booking_token: string;
    visitor_name: string;
    visitor_email: string;
    visitor_company: string | null;
    purpose: string;
    start_datetime: string;
    end_datetime: string;
    status: string;
    google_meet_link: string | null;
    user: {
        id: number;
        name: string;
        username: string;
        avatar: string | null;
    };
    meeting_type: {
        name: string;
        color: string;
    } | null;
}

interface Props {
    meetings: {
        data: Meeting[];
        links: any[];
        current_page: number;
        last_page: number;
        total: number;
    };
    stats: {
        total: number;
        upcoming: number;
        completed: number;
        cancelled: number;
    };
    filters: {
        search?: string;
        status?: string;
    };
}

export default function AdminMeetings({ meetings, stats, filters }: Props) {
    const [search, setSearch] = useState(filters.search || '');
    const [status, setStatus] = useState(filters.status || '');

    const handleFilter = (e: React.FormEvent) => {
        e.preventDefault();
        router.get('/admin/meetings', { search, status }, { preserveState: true });
    };

    const formatDate = (dateStr: string) => {
        try {
            const d = new Date(dateStr);
            return d.toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
                hour: 'numeric',
                minute: '2-digit',
            });
        } catch {
            return dateStr;
        }
    };

    return (
        <DashboardLayout title="Platform Meetings">
            <Head title="Admin - Meetings Oversight | ArhiLikha" />

            <div className="space-y-6 max-w-7xl mx-auto pb-12">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#D4AF5A]/10 border border-[#D4AF5A]/25 text-[#D4AF5A] text-xs font-bold tracking-wider uppercase mb-2">
                            <Video className="w-3.5 h-3.5" />
                            <span>Platform Operations</span>
                        </div>
                        <h1 className="text-2xl sm:text-3xl font-extrabold t-text-primary tracking-tight">Platform Meetings Oversight</h1>
                        <p className="text-xs sm:text-sm t-text-secondary mt-1">
                            Monitor and govern appointment bookings, calendar integrations, and virtual meeting rooms across all platform users.
                        </p>
                    </div>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="t-bg-card border t-border rounded-2xl p-5 shadow-lg">
                        <p className="text-[11px] font-bold t-text-muted uppercase tracking-wider">Total Bookings</p>
                        <p className="text-2xl sm:text-3xl font-black t-text-primary mt-1">{stats.total}</p>
                    </div>
                    <div className="t-bg-card border t-border rounded-2xl p-5 shadow-lg">
                        <p className="text-[11px] font-bold text-[#D4AF5A] uppercase tracking-wider">Upcoming</p>
                        <p className="text-2xl sm:text-3xl font-black text-[#D4AF5A] mt-1">{stats.upcoming}</p>
                    </div>
                    <div className="t-bg-card border t-border rounded-2xl p-5 shadow-lg">
                        <p className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider">Completed</p>
                        <p className="text-2xl sm:text-3xl font-black text-emerald-400 mt-1">{stats.completed}</p>
                    </div>
                    <div className="t-bg-card border t-border rounded-2xl p-5 shadow-lg">
                        <p className="text-[11px] font-bold text-rose-400 uppercase tracking-wider">Cancelled</p>
                        <p className="text-2xl sm:text-3xl font-black text-rose-400 mt-1">{stats.cancelled}</p>
                    </div>
                </div>

                {/* Filters */}
                <form onSubmit={handleFilter} className="flex flex-col sm:flex-row items-center gap-3 t-bg-card border t-border p-4 rounded-2xl shadow-md">
                    <div className="relative flex-1 w-full">
                        <Search className="w-4 h-4 t-text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                            type="text"
                            placeholder="Search by visitor or host name/email..."
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            className="w-full t-bg-surface border t-border rounded-xl pl-10 pr-4 py-2.5 text-xs t-text-primary placeholder:t-text-muted focus:outline-none focus:border-[#D4AF5A] transition-colors"
                        />
                    </div>

                    <select
                        value={status}
                        onChange={e => setStatus(e.target.value)}
                        className="w-full sm:w-48 t-bg-surface border t-border rounded-xl px-4 py-2.5 text-xs t-text-primary focus:outline-none focus:border-[#D4AF5A] transition-colors cursor-pointer"
                    >
                        <option value="">All Statuses</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>
                    </select>

                    <button
                        type="submit"
                        className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-[#D4AF5A] hover:bg-[#F4D58D] text-[#0D0D0F] font-bold text-xs shadow-md shadow-[#D4AF5A]/20 transition-all shrink-0 cursor-pointer"
                    >
                        Filter
                    </button>
                </form>

                {/* Table */}
                <div className="t-bg-card border t-border rounded-2xl overflow-hidden shadow-xl">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                            <thead className="t-bg-elevated border-b t-border t-text-muted uppercase tracking-wider text-[10px]">
                                <tr>
                                    <th className="p-4">Host</th>
                                    <th className="p-4">Visitor</th>
                                    <th className="p-4">Meeting Type & Purpose</th>
                                    <th className="p-4">Date & Time</th>
                                    <th className="p-4">Status</th>
                                    <th className="p-4 text-right">Meet Link</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y t-border-subtle t-text-primary">
                                {meetings.data.length === 0 ? (
                                    <tr>
                                        <td colSpan={6} className="p-12 text-center t-text-muted">
                                            No meetings found matching your filter criteria.
                                        </td>
                                    </tr>
                                ) : (
                                    meetings.data.map(m => (
                                        <tr key={m.id} className="hover:t-bg-elevated transition-colors">
                                            <td className="p-4">
                                                <div className="flex items-center gap-2.5">
                                                    {m.user?.avatar ? (
                                                        <img src={m.user.avatar} alt="" className="w-8 h-8 rounded-xl object-cover border t-border-subtle" />
                                                    ) : (
                                                        <div className="w-8 h-8 rounded-xl bg-[#D4AF5A]/20 border border-[#D4AF5A]/30 text-[#D4AF5A] flex items-center justify-center font-bold text-xs">
                                                            {m.user?.name?.charAt(0) || 'H'}
                                                        </div>
                                                    )}
                                                    <div>
                                                        <p className="font-bold t-text-primary">{m.user?.name}</p>
                                                        <p className="text-[11px] t-text-muted">@{m.user?.username}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="p-4">
                                                <p className="font-semibold t-text-primary">{m.visitor_name}</p>
                                                <p className="text-[11px] t-text-muted">{m.visitor_email}</p>
                                            </td>
                                            <td className="p-4">
                                                <span className="font-semibold text-[#D4AF5A]">
                                                    {m.meeting_type?.name || 'General Meeting'}
                                                </span>
                                                <p className="text-[11px] t-text-secondary truncate max-w-xs">{m.purpose || '—'}</p>
                                            </td>
                                            <td className="p-4 font-medium t-text-primary whitespace-nowrap">
                                                {formatDate(m.start_datetime)}
                                            </td>
                                            <td className="p-4">
                                                <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                                                    m.status === 'confirmed' ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400' :
                                                    m.status === 'completed' ? 'bg-cyan-500/15 border-cyan-500/30 text-cyan-400' :
                                                    m.status === 'cancelled' ? 'bg-rose-500/15 border-rose-500/30 text-rose-400' : 't-bg-elevated border t-border t-text-muted'
                                                }`}>
                                                    {m.status.toUpperCase()}
                                                </span>
                                            </td>
                                            <td className="p-4 text-right">
                                                {m.google_meet_link ? (
                                                    <a
                                                        href={m.google_meet_link}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#D4AF5A] hover:text-[#F4D58D] transition-colors"
                                                    >
                                                        <Video className="w-3.5 h-3.5" />
                                                        <span>Join</span>
                                                    </a>
                                                ) : (
                                                    <span className="t-text-muted">—</span>
                                                )}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
}
