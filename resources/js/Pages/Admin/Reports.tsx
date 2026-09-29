import { Head, router } from '@inertiajs/react';
import DashboardLayout from '@/Layouts/DashboardLayout';
import { 
    AlertTriangle, 
    CheckCircle2, 
    Clock, 
    Search, 
    Filter, 
    Mail, 
    ExternalLink, 
    User as UserIcon, 
    ShoppingBag, 
    ShieldAlert, 
    Store,
    RefreshCw,
    X,
    Eye,
    BellRing,
    Send,
    MessageSquare
} from 'lucide-react';
import { useState } from 'react';

interface Report {
    id: number;
    seller_user_id: number;
    product_id: number | null;
    reporter_name: string;
    reporter_email: string;
    reason: string;
    details: string;
    status: 'pending' | 'reviewed' | 'resolved';
    created_at: string;
    seller?: {
        id: number;
        name: string;
        username: string;
        email: string;
        account_type: string;
    };
    product?: {
        id: number;
        name: string;
        price: number;
        image_path: string | null;
    };
}

interface ReportsProps {
    reports: {
        data: Report[];
        current_page: number;
        last_page: number;
        total: number;
        links: Array<{ url: string | null; label: string; active: boolean }>;
    };
    filters: {
        search?: string;
        status?: string;
    };
    stats: {
        total: number;
        pending: number;
        reviewed: number;
        resolved: number;
    };
}

export default function AdminReports({ reports, filters, stats }: ReportsProps) {
    const [search, setSearch] = useState(filters.search || '');
    const [statusFilter, setStatusFilter] = useState(filters.status || 'all');
    const [selectedReport, setSelectedReport] = useState<Report | null>(null);
    const [remindReport, setRemindReport] = useState<Report | null>(null);
    const [reminderMessage, setReminderMessage] = useState('');
    const [sendChat, setSendChat] = useState(true);
    const [sendingReminder, setSendingReminder] = useState(false);

    const handleSearchSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        router.get('/admin/reports', { search, status: statusFilter }, { preserveState: true });
    };

    const handleStatusFilterChange = (newStatus: string) => {
        setStatusFilter(newStatus);
        router.get('/admin/reports', { search, status: newStatus }, { preserveState: true });
    };

    const handleUpdateStatus = (reportId: number, newStatus: 'pending' | 'reviewed' | 'resolved') => {
        router.patch(`/admin/reports/${reportId}`, { status: newStatus }, { 
            preserveScroll: true,
            onSuccess: () => {
                if (selectedReport && selectedReport.id === reportId) {
                    setSelectedReport({ ...selectedReport, status: newStatus });
                }
            }
        });
    };

    const openReminderModal = (report: Report) => {
        setRemindReport(report);
        const productName = report.product ? report.product.name : 'your store listing';
        setReminderMessage(`Hi @${report.seller?.username || 'seller'}, please review customer issue report #${report.id} regarding "${report.reason}" for item: ${productName}. Urgent attention requested.`);
    };

    const handleSendReminderSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!remindReport || !reminderMessage.trim()) return;

        setSendingReminder(true);
        router.post(`/admin/reports/${remindReport.id}/remind`, {
            message: reminderMessage,
            send_chat: sendChat,
        }, {
            preserveScroll: true,
            onSuccess: () => {
                setSendingReminder(false);
                setRemindReport(null);
                setReminderMessage('');
                if (selectedReport && selectedReport.id === remindReport.id) {
                    setSelectedReport({ ...selectedReport, status: 'reviewed' });
                }
            },
            onError: () => {
                setSendingReminder(false);
            }
        });
    };

    const reportsList = reports?.data || [];

    return (
        <DashboardLayout title="Customer & Store Issue Reports">
            <Head title="Store Issue Reports & Customer Relations — Admin" />

            <div className="max-w-7xl mx-auto space-y-6 pb-16">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <div className="p-3 rounded-2xl bg-[#D4AF5A]/10 border border-[#D4AF5A]/25 text-[#D4AF5A]">
                            <ShieldAlert className="w-6 h-6" />
                        </div>
                        <div>
                            <div className="flex items-center gap-2">
                                <span className="w-1.5 h-5 rounded-full bg-[#D4AF5A]" />
                                <h2 className="text-2xl font-black t-text-primary tracking-tight">Customer Issue Reports</h2>
                            </div>
                            <p className="t-text-muted text-sm mt-0.5 m-0">
                                Monitor customer complaints, store relations, and dispatch direct reminders to merchant store owners.
                            </p>
                        </div>
                    </div>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div 
                        onClick={() => handleStatusFilterChange('all')}
                        className={`t-bg-card border rounded-2xl p-5 shadow-sm cursor-pointer transition-all ${
                            statusFilter === 'all' ? 'border-[#D4AF5A] ring-1 ring-[#D4AF5A]/30' : 't-border hover:border-[#D4AF5A]/40'
                        }`}
                    >
                        <div className="flex justify-between items-center t-text-muted text-xs font-bold uppercase tracking-wider">
                            <span>Total Reports</span>
                            <Filter className="w-4 h-4 text-[#D4AF5A]" />
                        </div>
                        <div className="text-2xl sm:text-3xl font-black text-[#D4AF5A] mt-2 font-mono">{stats?.total || 0}</div>
                        <div className="text-[11px] t-text-muted mt-1">All submitted store issues</div>
                    </div>

                    <div 
                        onClick={() => handleStatusFilterChange('pending')}
                        className={`t-bg-card border rounded-2xl p-5 shadow-sm cursor-pointer transition-all ${
                            statusFilter === 'pending' ? 'border-amber-500 ring-1 ring-amber-500/30' : 't-border hover:border-amber-500/40'
                        }`}
                    >
                        <div className="flex justify-between items-center text-amber-400 text-xs font-bold uppercase tracking-wider">
                            <span>Pending Review</span>
                            <Clock className="w-4 h-4" />
                        </div>
                        <div className="text-2xl sm:text-3xl font-black text-amber-400 mt-2 font-mono">{stats?.pending || 0}</div>
                        <div className="text-[11px] text-amber-400/80 mt-1">Requires admin investigation</div>
                    </div>

                    <div 
                        onClick={() => handleStatusFilterChange('reviewed')}
                        className={`t-bg-card border rounded-2xl p-5 shadow-sm cursor-pointer transition-all ${
                            statusFilter === 'reviewed' ? 'border-blue-500 ring-1 ring-blue-500/30' : 't-border hover:border-blue-500/40'
                        }`}
                    >
                        <div className="flex justify-between items-center text-blue-400 text-xs font-bold uppercase tracking-wider">
                            <span>In Review</span>
                            <RefreshCw className="w-4 h-4" />
                        </div>
                        <div className="text-2xl sm:text-3xl font-black text-blue-400 mt-2 font-mono">{stats?.reviewed || 0}</div>
                        <div className="text-[11px] text-blue-400/80 mt-1">Under seller communication</div>
                    </div>

                    <div 
                        onClick={() => handleStatusFilterChange('resolved')}
                        className={`t-bg-card border rounded-2xl p-5 shadow-sm cursor-pointer transition-all ${
                            statusFilter === 'resolved' ? 'border-emerald-500 ring-1 ring-emerald-500/30' : 't-border hover:border-emerald-500/40'
                        }`}
                    >
                        <div className="flex justify-between items-center text-emerald-400 text-xs font-bold uppercase tracking-wider">
                            <span>Resolved</span>
                            <CheckCircle2 className="w-4 h-4" />
                        </div>
                        <div className="text-2xl sm:text-3xl font-black text-emerald-400 mt-2 font-mono">{stats?.resolved || 0}</div>
                        <div className="text-[11px] text-emerald-400/80 mt-1">Closed reports</div>
                    </div>
                </div>

                {/* Filter and Search Bar */}
                <div className="t-bg-card border t-border rounded-2xl p-4 flex flex-col md:flex-row justify-between items-center gap-4 shadow-sm">
                    <form onSubmit={handleSearchSubmit} className="flex gap-2.5 flex-1 w-full md:w-auto">
                        <div className="relative flex-1">
                            <Search className="w-4 h-4 t-text-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                            <input 
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search by customer name/email, store, product, or keyword..."
                                className="w-full t-bg-surface border t-border rounded-xl pl-9 pr-4 py-2.5 text-xs t-text-primary placeholder:t-text-muted focus:outline-none focus:border-[#D4AF5A] focus:ring-1 focus:ring-[#D4AF5A] transition-all"
                            />
                        </div>
                        <button 
                            type="submit" 
                            className="px-5 py-2.5 bg-[#D4AF5A] hover:bg-[#F4D58D] text-[#0D0D0F] font-bold text-xs rounded-xl transition-all shadow-sm shrink-0 cursor-pointer"
                        >
                            Search
                        </button>
                    </form>

                    <div className="flex items-center gap-1.5 flex-wrap self-start md:self-auto">
                        <span className="text-xs t-text-muted font-bold mr-1">Filter:</span>
                        {['all', 'pending', 'reviewed', 'resolved'].map((s) => (
                            <button
                                key={s}
                                onClick={() => handleStatusFilterChange(s)}
                                className={`px-3 py-1.5 rounded-xl text-xs font-bold capitalize transition-all cursor-pointer ${
                                    statusFilter === s
                                        ? 'bg-[#D4AF5A] text-[#0D0D0F] shadow-sm'
                                        : 't-bg-surface border t-border t-text-secondary hover:t-text-primary'
                                }`}
                            >
                                {s}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Reports List */}
                <div className="flex flex-col gap-4">
                    {reportsList.map((report) => (
                        <div key={report.id} className="t-bg-card border t-border rounded-2xl p-5 shadow-sm flex flex-col gap-3.5 hover:border-[#D4AF5A]/40 transition-colors">
                            {/* Card Top Row */}
                            <div className="flex justify-between items-start flex-wrap gap-3">
                                <div className="flex items-center gap-3">
                                    <div className="bg-rose-500/12 px-3 py-1.5 rounded-xl text-rose-400 text-xs font-black uppercase tracking-wider border border-rose-500/25">
                                        {report.reason}
                                    </div>
                                    <span className="text-xs t-text-muted">
                                        Report #{report.id} • {new Date(report.created_at).toLocaleDateString()} {new Date(report.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </span>
                                </div>

                                <div className="flex items-center gap-2">
                                    <span className={`px-3 py-1 rounded-full text-[11px] font-extrabold uppercase border ${
                                        report.status === 'resolved' 
                                            ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30' 
                                            : report.status === 'reviewed' 
                                                ? 'bg-blue-500/15 text-blue-400 border-blue-500/30' 
                                                : 'bg-amber-500/15 text-amber-400 border-amber-500/30'
                                    }`}>
                                        {report.status}
                                    </span>

                                    <button
                                        onClick={() => setSelectedReport(report)}
                                        className="t-bg-surface hover:t-bg-subtle t-text-primary border t-border px-3 py-1 rounded-xl text-xs font-bold cursor-pointer flex items-center gap-1.5 transition-all"
                                    >
                                        <Eye className="w-3.5 h-3.5 text-[#D4AF5A]" /> Details
                                    </button>
                                </div>
                            </div>

                            {/* Store & Product Context */}
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 t-bg-surface border t-border rounded-xl p-3.5 text-xs">
                                <div>
                                    <div className="text-[11px] t-text-muted uppercase font-bold mb-1 flex items-center gap-1.5">
                                        <Store className="w-3.5 h-3.5 text-[#D4AF5A]" /> Store / Merchant
                                    </div>
                                    <div className="font-bold t-text-primary text-sm">
                                        {report.seller?.name || 'Unknown Store'}
                                    </div>
                                    {report.seller && (
                                        <a href={`/p/${report.seller.username}/store`} target="_blank" rel="noreferrer" className="text-xs text-[#D4AF5A] hover:underline inline-flex items-center gap-1 mt-0.5">
                                            @{report.seller.username} <ExternalLink className="w-3 h-3" />
                                        </a>
                                    )}
                                </div>

                                <div>
                                    <div className="text-[11px] t-text-muted uppercase font-bold mb-1 flex items-center gap-1.5">
                                        <ShoppingBag className="w-3.5 h-3.5 text-[#D4AF5A]" /> Target Item / Product
                                    </div>
                                    <div className="font-bold t-text-primary text-sm">
                                        {report.product ? report.product.name : 'General Store Complaint'}
                                    </div>
                                    {report.product && (
                                        <div className="text-xs t-text-muted mt-0.5 font-mono">
                                            Price: ₱{Number(report.product.price || 0).toLocaleString()}
                                        </div>
                                    )}
                                </div>

                                <div>
                                    <div className="text-[11px] t-text-muted uppercase font-bold mb-1 flex items-center gap-1.5">
                                        <UserIcon className="w-3.5 h-3.5 text-[#D4AF5A]" /> Customer Contact
                                    </div>
                                    <div className="font-bold t-text-primary text-sm">
                                        {report.reporter_name}
                                    </div>
                                    <div className="text-xs t-text-muted mt-0.5">
                                        {report.reporter_email}
                                    </div>
                                </div>
                            </div>

                            {/* Details Text */}
                            <div className="t-bg-surface border t-border rounded-xl p-3.5 text-xs">
                                <div className="text-[10px] t-text-muted font-bold uppercase tracking-wider mb-1">Issue Description:</div>
                                <p className="t-text-secondary m-0 leading-relaxed whitespace-pre-wrap">
                                    {report.details}
                                </p>
                            </div>

                            {/* Actions Bar */}
                            <div className="flex justify-between items-center border-t t-border pt-3 flex-wrap gap-2.5">
                                <div className="flex gap-2 flex-wrap">
                                    <button
                                        onClick={() => openReminderModal(report)}
                                        className="px-3 py-1.5 rounded-xl bg-purple-500/15 hover:bg-purple-500/25 border border-purple-500/30 text-purple-300 font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer"
                                    >
                                        <BellRing className="w-3.5 h-3.5 text-purple-300" /> Remind Store Owner
                                    </button>

                                    <a
                                        href={`mailto:${report.reporter_email}?subject=ArhiLikhaph Admin Support: Inquiry regarding report #${report.id} on store ${report.seller?.name || ''}&body=Dear ${report.reporter_name},%0D%0A%0D%0AWe are reviewing your issue report regarding ${report.seller?.name || 'the store'}.%0D%0A%0D%0ABest regards,%0D%0AArhiLikhaph Customer Relations`}
                                        className="px-3 py-1.5 rounded-xl t-bg-surface hover:t-bg-subtle border t-border t-text-primary font-bold text-xs flex items-center gap-1.5 transition-all"
                                    >
                                        <Mail className="w-3.5 h-3.5 text-[#D4AF5A]" /> Email Customer
                                    </a>
                                </div>

                                <div className="flex items-center gap-2">
                                    {report.status !== 'pending' && (
                                        <button
                                            onClick={() => handleUpdateStatus(report.id, 'pending')}
                                            className="px-3 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-400 border border-amber-500/30 text-xs font-bold cursor-pointer transition-all"
                                        >
                                            Set Pending
                                        </button>
                                    )}

                                    {report.status !== 'reviewed' && (
                                        <button
                                            onClick={() => handleUpdateStatus(report.id, 'reviewed')}
                                            className="px-3 py-1.5 rounded-xl bg-blue-500/15 hover:bg-blue-500/25 text-blue-400 border border-blue-500/30 text-xs font-bold cursor-pointer transition-all"
                                        >
                                            Mark In Review
                                        </button>
                                    )}

                                    {report.status !== 'resolved' && (
                                        <button
                                            onClick={() => handleUpdateStatus(report.id, 'resolved')}
                                            className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold cursor-pointer transition-all shadow-sm flex items-center gap-1.5"
                                        >
                                            <CheckCircle2 className="w-3.5 h-3.5" /> Resolve Issue
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}

                    {reportsList.length === 0 && (
                        <div className="p-12 text-center t-bg-card border t-border rounded-2xl space-y-2">
                            <AlertTriangle className="w-10 h-10 t-text-muted mx-auto" />
                            <h4 className="text-base font-bold t-text-primary m-0">No reports found</h4>
                            <p className="t-text-muted text-xs m-0">
                                {search || statusFilter !== 'all' ? 'No issue reports match your search criteria or filter.' : 'No customer issue reports have been filed across merchant stores yet.'}
                            </p>
                        </div>
                    )}
                </div>

                {/* Pagination */}
                {reports?.links && reports.links.length > 3 && (
                    <div className="flex justify-center gap-1.5 mt-6">
                        {reports.links.map((link, index) => (
                            <button
                                key={index}
                                disabled={!link.url}
                                onClick={() => link.url && router.get(link.url, {}, { preserveState: true })}
                                dangerouslySetInnerHTML={{ __html: link.label }}
                                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                                    link.url ? 'cursor-pointer' : 'cursor-default opacity-40'
                                } ${
                                    link.active 
                                        ? 'bg-[#D4AF5A] text-[#0D0D0F] shadow-sm' 
                                        : 't-bg-card border t-border t-text-secondary hover:t-text-primary'
                                }`}
                            />
                        ))}
                    </div>
                )}
            </div>

            {/* Report Full Details Modal */}
            {selectedReport && (
                <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
                    <div className="relative w-full max-w-2xl max-h-[88vh] overflow-y-auto rounded-3xl t-bg-card border t-border p-6 shadow-2xl">
                        <div className="flex justify-between items-start pb-4 border-b t-border mb-5">
                            <div>
                                <span className="text-[11px] font-black uppercase text-rose-400 tracking-wider">
                                    {selectedReport.reason}
                                </span>
                                <h3 className="text-lg font-black t-text-primary m-0 mt-0.5">
                                    Issue Report #{selectedReport.id}
                                </h3>
                                <div className="text-xs t-text-muted mt-0.5">
                                    Submitted on {new Date(selectedReport.created_at).toLocaleString()}
                                </div>
                            </div>

                            <button 
                                onClick={() => setSelectedReport(null)} 
                                className="w-8 h-8 rounded-xl t-bg-surface hover:t-bg-subtle t-text-secondary hover:t-text-primary flex items-center justify-center transition-colors cursor-pointer"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        {/* Customer & Merchant Relations Section */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
                            <div className="t-bg-surface border t-border rounded-2xl p-4">
                                <div className="text-[10px] font-bold text-[#D4AF5A] uppercase tracking-wider mb-2">
                                    Customer Details
                                </div>
                                <div className="font-bold t-text-primary text-sm">{selectedReport.reporter_name}</div>
                                <div className="t-text-secondary text-xs mt-0.5">{selectedReport.reporter_email}</div>
                                <a 
                                    href={`mailto:${selectedReport.reporter_email}`}
                                    className="inline-flex items-center gap-1.5 text-xs text-[#D4AF5A] hover:underline mt-2.5 font-bold"
                                >
                                    <Mail className="w-3.5 h-3.5" /> Contact Customer
                                </a>
                            </div>

                            <div className="t-bg-surface border t-border rounded-2xl p-4">
                                <div className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider mb-2">
                                    Merchant Store Details
                                </div>
                                <div className="font-bold t-text-primary text-sm">{selectedReport.seller?.name || 'N/A'}</div>
                                <div className="t-text-secondary text-xs mt-0.5">
                                    Account: {selectedReport.seller?.account_type || 'User'}
                                </div>
                                {selectedReport.seller && (
                                    <a 
                                        href={`/p/${selectedReport.seller.username}/store`} 
                                        target="_blank" 
                                        rel="noreferrer"
                                        className="inline-flex items-center gap-1.5 text-xs text-emerald-400 hover:underline mt-2.5 font-bold"
                                    >
                                        Visit Storefront <ExternalLink className="w-3.5 h-3.5" />
                                    </a>
                                )}
                            </div>
                        </div>

                        {/* Product Info if attached */}
                        {selectedReport.product && (
                            <div className="t-bg-surface border t-border rounded-2xl p-3.5 mb-5 flex items-center gap-3">
                                {selectedReport.product.image_path ? (
                                    <img src={`/storage/${selectedReport.product.image_path}`} alt={selectedReport.product.name} className="w-12 h-12 rounded-xl object-cover border t-border shrink-0" />
                                ) : (
                                    <div className="w-12 h-12 rounded-xl t-bg-subtle border t-border flex items-center justify-center shrink-0 t-text-muted">
                                        <ShoppingBag className="w-5 h-5 text-[#D4AF5A]" />
                                    </div>
                                )}
                                <div>
                                    <div className="text-[10px] font-bold t-text-muted uppercase tracking-wider">Reported Item</div>
                                    <div className="font-bold t-text-primary text-sm">{selectedReport.product.name}</div>
                                    <div className="text-xs t-text-muted font-mono">Listed Price: ₱{Number(selectedReport.product.price || 0).toLocaleString()}</div>
                                </div>
                            </div>
                        )}

                        {/* Full Complaint Statement */}
                        <div className="mb-6">
                            <div className="text-xs font-bold t-text-muted uppercase tracking-wider mb-1.5">
                                Complete Complaint Details:
                            </div>
                            <div className="t-bg-surface border t-border rounded-2xl p-4 t-text-secondary text-xs leading-relaxed whitespace-pre-wrap">
                                {selectedReport.details}
                            </div>
                        </div>

                        {/* Modal Action Controls */}
                        <div className="flex justify-between items-center border-t t-border pt-4 flex-wrap gap-3">
                            <button
                                onClick={() => openReminderModal(selectedReport)}
                                className="px-4 py-2 rounded-xl bg-purple-500/15 hover:bg-purple-500/25 border border-purple-500/30 text-purple-300 font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer"
                            >
                                <BellRing className="w-4 h-4 text-purple-300" /> Remind Store Owner
                            </button>

                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() => handleUpdateStatus(selectedReport.id, 'reviewed')}
                                    className="px-4 py-2 rounded-xl bg-blue-500/15 hover:bg-blue-500/25 text-blue-400 border border-blue-500/30 text-xs font-bold cursor-pointer transition-all"
                                >
                                    Mark In Review
                                </button>
                                <button
                                    onClick={() => handleUpdateStatus(selectedReport.id, 'resolved')}
                                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer transition-all shadow-sm"
                                >
                                    Resolve & Close
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Remind Store Owner Modal */}
            {remindReport && (
                <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
                    <div className="relative w-full max-w-lg max-h-[88vh] overflow-y-auto rounded-3xl t-bg-card border t-border p-6 shadow-2xl">
                        <div className="flex justify-between items-center pb-3.5 border-b t-border mb-4">
                            <div className="flex items-center gap-2.5">
                                <div className="p-2.5 rounded-xl bg-[#D4AF5A]/10 border border-[#D4AF5A]/25 text-[#D4AF5A]">
                                    <BellRing className="w-5 h-5" />
                                </div>
                                <div>
                                    <h3 className="text-base font-black t-text-primary m-0">
                                        Remind Store Owner
                                    </h3>
                                    <div className="text-xs t-text-muted mt-0.5">
                                        Send direct notification & chat message to merchant
                                    </div>
                                </div>
                            </div>

                            <button 
                                onClick={() => setRemindReport(null)} 
                                className="w-8 h-8 rounded-xl t-bg-surface hover:t-bg-subtle t-text-secondary hover:t-text-primary flex items-center justify-center transition-colors cursor-pointer"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        {/* Recipient Details */}
                        <div className="t-bg-surface border t-border rounded-2xl p-3.5 mb-4 flex justify-between items-center">
                            <div>
                                <div className="text-[10px] font-bold t-text-muted uppercase tracking-wider">Recipient Store Owner</div>
                                <div className="text-sm font-bold t-text-primary mt-0.5">
                                    {remindReport.seller?.name} <span className="text-[#D4AF5A] font-semibold">(@{remindReport.seller?.username})</span>
                                </div>
                                <div className="text-xs t-text-muted">{remindReport.seller?.email}</div>
                            </div>
                            {remindReport.seller && (
                                <a 
                                    href={`mailto:${remindReport.seller.email}?subject=Urgent Admin Reminder: Customer Report #${remindReport.id}&body=Dear ${remindReport.seller.name},%0D%0A%0D%0AAn issue report (#${remindReport.id}) regarding "${remindReport.reason}" requires your urgent attention.%0D%0A%0D%0ABest regards,%0D%0AArhiLikhaph Platform Support`}
                                    className="px-3 py-1.5 rounded-xl t-bg-card hover:t-bg-subtle border t-border t-text-primary text-xs font-bold transition-all flex items-center gap-1.5"
                                >
                                    <Mail className="w-3.5 h-3.5 text-[#D4AF5A]" /> Email Direct
                                </a>
                            )}
                        </div>

                        {/* Quick Templates */}
                        <div className="mb-4">
                            <div className="text-[10px] font-bold t-text-muted uppercase tracking-wider mb-2">
                                Quick Templates:
                            </div>
                            <div className="flex gap-2 flex-wrap">
                                <button
                                    type="button"
                                    onClick={() => setReminderMessage(`Hi @${remindReport.seller?.username}, please investigate customer issue report #${remindReport.id} regarding "${remindReport.reason}". Urgent resolution requested within 24h.`)}
                                    className="px-2.5 py-1 rounded-lg bg-purple-500/12 hover:bg-purple-500/20 border border-purple-500/30 text-purple-300 text-xs font-semibold cursor-pointer transition-all"
                                >
                                    ⚡ Urgent 24h Request
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setReminderMessage(`Hi @${remindReport.seller?.username}, customer reported issue on item "${remindReport.product?.name || 'listing'}". Please contact customer or issue refund if applicable.`)}
                                    className="px-2.5 py-1 rounded-lg bg-blue-500/12 hover:bg-blue-500/20 border border-blue-500/30 text-blue-400 text-xs font-semibold cursor-pointer transition-all"
                                >
                                    📦 Product Inquiry
                                </button>
                            </div>
                        </div>

                        <form onSubmit={handleSendReminderSubmit} className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold t-text-secondary uppercase tracking-wider mb-1.5">
                                    Reminder Message to Owner:
                                </label>
                                <textarea
                                    required
                                    rows={4}
                                    value={reminderMessage}
                                    onChange={(e) => setReminderMessage(e.target.value)}
                                    placeholder="Enter instructions or reminder for the store owner..."
                                    className="w-full t-bg-surface border t-border rounded-2xl p-3 t-text-primary text-xs outline-none focus:border-[#D4AF5A] focus:ring-1 focus:ring-[#D4AF5A] transition-all leading-relaxed resize-y placeholder:t-text-muted"
                                />
                            </div>

                            <div className="flex items-center gap-2">
                                <input
                                    type="checkbox"
                                    id="send_chat"
                                    checked={sendChat}
                                    onChange={(e) => setSendChat(e.target.checked)}
                                    className="w-4 h-4 accent-[#D4AF5A] rounded cursor-pointer"
                                />
                                <label htmlFor="send_chat" className="text-xs t-text-secondary cursor-pointer">
                                    Also post directly into Store Owner's <strong className="t-text-primary">Internal Chat Messages</strong>
                                </label>
                            </div>

                            <div className="flex justify-end gap-2.5 pt-2 border-t t-border">
                                <button
                                    type="button"
                                    onClick={() => setRemindReport(null)}
                                    className="px-4 py-2 rounded-xl border t-border t-text-secondary hover:t-text-primary hover:t-bg-surface text-xs font-bold transition-all cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={sendingReminder}
                                    className="px-5 py-2 rounded-xl bg-[#D4AF5A] hover:bg-[#F4D58D] text-[#0D0D0F] font-bold text-xs shadow-md transition-all cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
                                >
                                    <Send className="w-3.5 h-3.5" /> {sendingReminder ? 'Sending...' : 'Send Reminder'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </DashboardLayout>
    );
}
