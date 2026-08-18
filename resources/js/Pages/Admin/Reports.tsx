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

            <div style={{ maxWidth: '1200px', margin: '0 auto', paddingBottom: '40px' }}>
                {/* Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px', marginBottom: '24px' }}>
                    <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <div style={{ background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.3)', color: '#f87171', padding: '8px', borderRadius: '12px', display: 'flex' }}>
                                <ShieldAlert className="w-6 h-6" />
                            </div>
                            <div>
                                <h2 style={{ fontSize: '24px', fontWeight: 800, margin: 0 }}>Customer Issue Reports</h2>
                                <p style={{ color: 'rgba(255,255,255,0.6)', margin: '4px 0 0', fontSize: '14px' }}>
                                    Monitor customer complaints, store relations, and dispatch direct reminders to merchant store owners.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Stats Cards */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginBottom: '28px' }}>
                    <div 
                        onClick={() => handleStatusFilterChange('all')}
                        style={{ 
                            background: statusFilter === 'all' ? 'rgba(139,92,246,0.15)' : 'rgba(255,255,255,0.03)', 
                            border: `1px solid ${statusFilter === 'all' ? 'rgba(139,92,246,0.4)' : 'rgba(255,255,255,0.08)'}`, 
                            borderRadius: '16px', padding: '18px 20px', cursor: 'pointer', transition: 'all 0.2s' 
                        }}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: 'rgba(255,255,255,0.5)', fontSize: '13px', fontWeight: 600 }}>
                            <span>Total Reports</span>
                            <Filter className="w-4 h-4" />
                        </div>
                        <div style={{ fontSize: '28px', fontWeight: 800, color: 'white', marginTop: '8px' }}>{stats?.total || 0}</div>
                        <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)', marginTop: '4px' }}>All submitted store issues</div>
                    </div>

                    <div 
                        onClick={() => handleStatusFilterChange('pending')}
                        style={{ 
                            background: statusFilter === 'pending' ? 'rgba(245,158,11,0.2)' : 'rgba(245,158,11,0.05)', 
                            border: `1px solid ${statusFilter === 'pending' ? 'rgba(245,158,11,0.5)' : 'rgba(245,158,11,0.2)'}`, 
                            borderRadius: '16px', padding: '18px 20px', cursor: 'pointer', transition: 'all 0.2s' 
                        }}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: '#fbbf24', fontSize: '13px', fontWeight: 700 }}>
                            <span>Pending Review</span>
                            <Clock className="w-4 h-4" />
                        </div>
                        <div style={{ fontSize: '28px', fontWeight: 800, color: '#f59e0b', marginTop: '8px' }}>{stats?.pending || 0}</div>
                        <div style={{ fontSize: '12px', color: 'rgba(245,158,11,0.8)', marginTop: '4px' }}>Requires admin investigation</div>
                    </div>

                    <div 
                        onClick={() => handleStatusFilterChange('reviewed')}
                        style={{ 
                            background: statusFilter === 'reviewed' ? 'rgba(59,130,246,0.2)' : 'rgba(59,130,246,0.05)', 
                            border: `1px solid ${statusFilter === 'reviewed' ? 'rgba(59,130,246,0.5)' : 'rgba(59,130,246,0.2)'}`, 
                            borderRadius: '16px', padding: '18px 20px', cursor: 'pointer', transition: 'all 0.2s' 
                        }}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: '#60a5fa', fontSize: '13px', fontWeight: 700 }}>
                            <span>In Review</span>
                            <RefreshCw className="w-4 h-4" />
                        </div>
                        <div style={{ fontSize: '28px', fontWeight: 800, color: '#3b82f6', marginTop: '8px' }}>{stats?.reviewed || 0}</div>
                        <div style={{ fontSize: '12px', color: 'rgba(96,165,250,0.8)', marginTop: '4px' }}>Under seller communication</div>
                    </div>

                    <div 
                        onClick={() => handleStatusFilterChange('resolved')}
                        style={{ 
                            background: statusFilter === 'resolved' ? 'rgba(16,185,129,0.2)' : 'rgba(16,185,129,0.05)', 
                            border: `1px solid ${statusFilter === 'resolved' ? 'rgba(16,185,129,0.5)' : 'rgba(16,185,129,0.2)'}`, 
                            borderRadius: '16px', padding: '18px 20px', cursor: 'pointer', transition: 'all 0.2s' 
                        }}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: '#34d399', fontSize: '13px', fontWeight: 700 }}>
                            <span>Resolved</span>
                            <CheckCircle2 className="w-4 h-4" />
                        </div>
                        <div style={{ fontSize: '28px', fontWeight: 800, color: '#10b981', marginTop: '8px' }}>{stats?.resolved || 0}</div>
                        <div style={{ fontSize: '12px', color: 'rgba(52,211,153,0.8)', marginTop: '4px' }}>Closed reports</div>
                    </div>
                </div>

                {/* Filter and Search Bar */}
                <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px', padding: '16px 20px', marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
                    <form onSubmit={handleSearchSubmit} style={{ display: 'flex', gap: '10px', flex: 1, minWidth: '280px' }}>
                        <div style={{ position: 'relative', flex: 1 }}>
                            <Search style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', width: '16px', height: '16px', color: 'rgba(255,255,255,0.4)' }} />
                            <input 
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search by customer name/email, store, product, or keyword..."
                                style={{
                                    width: '100%',
                                    background: 'rgba(0,0,0,0.3)',
                                    border: '1px solid rgba(255,255,255,0.12)',
                                    borderRadius: '10px',
                                    padding: '10px 12px 10px 36px',
                                    color: 'white',
                                    fontSize: '13.5px',
                                    outline: 'none'
                                }}
                            />
                        </div>
                        <button type="submit" style={{ background: 'linear-gradient(135deg, #7c3aed, #6d28d9)', color: 'white', border: 'none', borderRadius: '10px', padding: '10px 18px', fontWeight: 700, fontSize: '13px', cursor: 'pointer' }}>
                            Search
                        </button>
                    </form>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontSize: '13px', color: 'rgba(255,255,255,0.5)', fontWeight: 600 }}>Filter Status:</span>
                        {['all', 'pending', 'reviewed', 'resolved'].map((s) => (
                            <button
                                key={s}
                                onClick={() => handleStatusFilterChange(s)}
                                style={{
                                    padding: '6px 12px',
                                    borderRadius: '8px',
                                    fontSize: '12px',
                                    fontWeight: 700,
                                    textTransform: 'capitalize',
                                    cursor: 'pointer',
                                    border: statusFilter === s ? '1px solid rgba(139,92,246,0.6)' : '1px solid rgba(255,255,255,0.1)',
                                    background: statusFilter === s ? 'rgba(139,92,246,0.25)' : 'rgba(255,255,255,0.03)',
                                    color: statusFilter === s ? '#c4b5fd' : 'rgba(255,255,255,0.7)',
                                }}
                            >
                                {s}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Reports List */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    {reportsList.map((report) => (
                        <div key={report.id} style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px', padding: '20px', display: 'flex', flexDirection: 'column', gap: '14px', transition: 'border-color 0.2s' }}>
                            {/* Card Top Row */}
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                    <div style={{ background: 'rgba(239,68,68,0.12)', padding: '8px 12px', borderRadius: '10px', color: '#f87171', fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                        {report.reason}
                                    </div>
                                    <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)' }}>
                                        Report #{report.id} • {new Date(report.created_at).toLocaleDateString()} {new Date(report.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </span>
                                </div>

                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <span style={{
                                        background: report.status === 'resolved' ? 'rgba(16,185,129,0.15)' : report.status === 'reviewed' ? 'rgba(59,130,246,0.15)' : 'rgba(245,158,11,0.15)',
                                        color: report.status === 'resolved' ? '#34d399' : report.status === 'reviewed' ? '#60a5fa' : '#fbbf24',
                                        border: `1px solid ${report.status === 'resolved' ? 'rgba(16,185,129,0.3)' : report.status === 'reviewed' ? 'rgba(59,130,246,0.3)' : 'rgba(245,158,11,0.3)'}`,
                                        padding: '4px 12px', borderRadius: '99px', fontSize: '11px', fontWeight: 800, textTransform: 'uppercase'
                                    }}>
                                        {report.status}
                                    </span>

                                    <button
                                        onClick={() => setSelectedReport(report)}
                                        style={{ background: 'rgba(255,255,255,0.06)', color: 'white', border: '1px solid rgba(255,255,255,0.12)', padding: '5px 10px', borderRadius: '8px', fontSize: '12px', cursor: 'pointer', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}
                                    >
                                        <Eye className="w-3.5 h-3.5" /> Details
                                    </button>
                                </div>
                            </div>

                            {/* Store & Product Context */}
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '12px', background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.04)', borderRadius: '12px', padding: '12px 16px' }}>
                                <div>
                                    <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', fontWeight: 700, marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                        <Store className="w-3.5 h-3.5" /> Store / Merchant
                                    </div>
                                    <div style={{ fontWeight: 700, fontSize: '14px', color: 'white' }}>
                                        {report.seller?.name || 'Unknown Store'}
                                    </div>
                                    {report.seller && (
                                        <a href={`/p/${report.seller.username}/store`} target="_blank" rel="noreferrer" style={{ fontSize: '12px', color: '#a78bfa', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '4px', marginTop: '2px' }}>
                                            @{report.seller.username} <ExternalLink className="w-3 h-3" />
                                        </a>
                                    )}
                                </div>

                                <div>
                                    <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', fontWeight: 700, marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                        <ShoppingBag className="w-3.5 h-3.5" /> Target Item / Product
                                    </div>
                                    <div style={{ fontWeight: 700, fontSize: '14px', color: 'white' }}>
                                        {report.product ? report.product.name : 'General Store Complaint'}
                                    </div>
                                    {report.product && (
                                        <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)', marginTop: '2px' }}>
                                            Price: ₱{Number(report.product.price || 0).toLocaleString()}
                                        </div>
                                    )}
                                </div>

                                <div>
                                    <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', fontWeight: 700, marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                        <UserIcon className="w-3.5 h-3.5" /> Customer Contact
                                    </div>
                                    <div style={{ fontWeight: 700, fontSize: '14px', color: 'white' }}>
                                        {report.reporter_name}
                                    </div>
                                    <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.6)', marginTop: '2px' }}>
                                        {report.reporter_email}
                                    </div>
                                </div>
                            </div>

                            {/* Details Text */}
                            <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '10px', padding: '12px 14px' }}>
                                <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)', fontWeight: 700, textTransform: 'uppercase', marginBottom: '4px' }}>Issue Description:</div>
                                <p style={{ fontSize: '13.5px', color: 'rgba(255,255,255,0.85)', margin: 0, lineHeight: 1.5, whiteSpace: 'pre-wrap' }}>
                                    {report.details}
                                </p>
                            </div>

                            {/* Actions Bar */}
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '12px', flexWrap: 'wrap', gap: '10px' }}>
                                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                                    <button
                                        onClick={() => openReminderModal(report)}
                                        style={{ background: 'linear-gradient(135deg, rgba(124,58,237,0.3), rgba(109,40,217,0.2))', border: '1px solid rgba(139,92,246,0.4)', color: '#c4b5fd', padding: '7px 14px', borderRadius: '8px', fontSize: '12px', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
                                    >
                                        <BellRing className="w-3.5 h-3.5 text-purple-300" /> Remind Store Owner
                                    </button>

                                    <a
                                        href={`mailto:${report.reporter_email}?subject=ArhiLikhaph Admin Support: Inquiry regarding report #${report.id} on store ${report.seller?.name || ''}&body=Dear ${report.reporter_name},%0D%0A%0D%0AWe are reviewing your issue report regarding ${report.seller?.name || 'the store'}.%0D%0A%0D%0ABest regards,%0D%0AArhiLikhaph Customer Relations`}
                                        style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)', color: 'white', padding: '7px 14px', borderRadius: '8px', fontSize: '12px', fontWeight: 700, textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '6px' }}
                                    >
                                        <Mail className="w-3.5 h-3.5" /> Email Customer
                                    </a>
                                </div>

                                <div style={{ display: 'flex', gap: '8px' }}>
                                    {report.status !== 'pending' && (
                                        <button
                                            onClick={() => handleUpdateStatus(report.id, 'pending')}
                                            style={{ background: 'rgba(245,158,11,0.15)', color: '#fbbf24', border: '1px solid rgba(245,158,11,0.3)', padding: '7px 12px', borderRadius: '8px', fontSize: '12px', fontWeight: 700, cursor: 'pointer' }}
                                        >
                                            Set Pending
                                        </button>
                                    )}

                                    {report.status !== 'reviewed' && (
                                        <button
                                            onClick={() => handleUpdateStatus(report.id, 'reviewed')}
                                            style={{ background: 'rgba(59,130,246,0.15)', color: '#60a5fa', border: '1px solid rgba(59,130,246,0.3)', padding: '7px 12px', borderRadius: '8px', fontSize: '12px', fontWeight: 700, cursor: 'pointer' }}
                                        >
                                            Mark In Review
                                        </button>
                                    )}

                                    {report.status !== 'resolved' && (
                                        <button
                                            onClick={() => handleUpdateStatus(report.id, 'resolved')}
                                            style={{ background: 'linear-gradient(135deg, #10b981, #059669)', color: 'white', border: 'none', padding: '7px 14px', borderRadius: '8px', fontSize: '12px', fontWeight: 800, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
                                        >
                                            <CheckCircle2 className="w-3.5 h-3.5" /> Resolve Issue
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}

                    {reportsList.length === 0 && (
                        <div style={{ padding: '60px 20px', textAlign: 'center', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px' }}>
                            <AlertTriangle style={{ width: '48px', height: '48px', color: 'rgba(255,255,255,0.2)', margin: '0 auto 12px' }} />
                            <h4 style={{ fontSize: '18px', fontWeight: 700, margin: '0 0 6px', color: 'white' }}>No reports found</h4>
                            <p style={{ color: 'rgba(255,255,255,0.5)', margin: 0, fontSize: '14px' }}>
                                {search || statusFilter !== 'all' ? 'No issue reports match your search criteria or filter.' : 'No customer issue reports have been filed across merchant stores yet.'}
                            </p>
                        </div>
                    )}
                </div>

                {/* Pagination */}
                {reports?.links && reports.links.length > 3 && (
                    <div style={{ display: 'flex', justifyContent: 'center', gap: '6px', marginTop: '28px' }}>
                        {reports.links.map((link, index) => (
                            <button
                                key={index}
                                disabled={!link.url}
                                onClick={() => link.url && router.get(link.url, {}, { preserveState: true })}
                                dangerouslySetInnerHTML={{ __html: link.label }}
                                style={{
                                    padding: '8px 14px',
                                    borderRadius: '8px',
                                    fontSize: '13px',
                                    fontWeight: 700,
                                    cursor: link.url ? 'pointer' : 'default',
                                    opacity: link.url ? 1 : 0.4,
                                    border: link.active ? '1px solid rgba(139,92,246,0.6)' : '1px solid rgba(255,255,255,0.1)',
                                    background: link.active ? 'rgba(139,92,246,0.3)' : 'rgba(255,255,255,0.03)',
                                    color: link.active ? '#c4b5fd' : 'rgba(255,255,255,0.7)'
                                }}
                            />
                        ))}
                    </div>
                )}
            </div>

            {/* Report Full Details Modal */}
            {selectedReport && (
                <div style={{ position: 'fixed', inset: 0, zIndex: 100, background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '12px' }}>
                    <div style={{ background: '#0d1326', border: '1px solid rgba(139,92,246,0.25)', borderRadius: '20px', width: '95vw', maxWidth: '650px', maxHeight: '88dvh', overflowY: 'auto', padding: '20px', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.7)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px', borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: '16px' }}>
                            <div>
                                <span style={{ fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', color: '#f87171', letterSpacing: '0.05em' }}>
                                    {selectedReport.reason}
                                </span>
                                <h3 style={{ fontSize: '20px', fontWeight: 800, margin: '2px 0 0', color: 'white' }}>
                                    Issue Report #{selectedReport.id}
                                </h3>
                                <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)', marginTop: '2px' }}>
                                    Submitted on {new Date(selectedReport.created_at).toLocaleString()}
                                </div>
                            </div>

                            <button 
                                onClick={() => setSelectedReport(null)} 
                                style={{ background: 'rgba(255,255,255,0.08)', border: 'none', color: 'white', borderRadius: '50%', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        {/* Customer & Merchant Relations Section */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '20px' }}>
                            <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '12px', padding: '16px' }}>
                                <div style={{ fontSize: '11px', color: '#a78bfa', fontWeight: 800, textTransform: 'uppercase', marginBottom: '8px' }}>
                                    Customer Details
                                </div>
                                <div style={{ fontWeight: 700, color: 'white', fontSize: '15px' }}>{selectedReport.reporter_name}</div>
                                <div style={{ color: 'rgba(255,255,255,0.7)', fontSize: '13px', marginTop: '2px' }}>{selectedReport.reporter_email}</div>
                                <a 
                                    href={`mailto:${selectedReport.reporter_email}`}
                                    style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: '#a78bfa', textDecoration: 'none', marginTop: '10px', fontWeight: 700 }}
                                >
                                    <Mail className="w-3.5 h-3.5" /> Contact Customer
                                </a>
                            </div>

                            <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '12px', padding: '16px' }}>
                                <div style={{ fontSize: '11px', color: '#34d399', fontWeight: 800, textTransform: 'uppercase', marginBottom: '8px' }}>
                                    Merchant Store Details
                                </div>
                                <div style={{ fontWeight: 700, color: 'white', fontSize: '15px' }}>{selectedReport.seller?.name || 'N/A'}</div>
                                <div style={{ color: 'rgba(255,255,255,0.6)', fontSize: '13px', marginTop: '2px' }}>
                                    Account: {selectedReport.seller?.account_type || 'User'}
                                </div>
                                {selectedReport.seller && (
                                    <a 
                                        href={`/p/${selectedReport.seller.username}/store`} 
                                        target="_blank" 
                                        rel="noreferrer"
                                        style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#34d399', textDecoration: 'none', marginTop: '10px', fontWeight: 700 }}
                                    >
                                        Visit Storefront <ExternalLink className="w-3.5 h-3.5" />
                                    </a>
                                )}
                            </div>
                        </div>

                        {/* Product Info if attached */}
                        {selectedReport.product && (
                            <div style={{ background: 'rgba(139,92,246,0.08)', border: '1px solid rgba(139,92,246,0.2)', borderRadius: '12px', padding: '14px 16px', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                                {selectedReport.product.image_path ? (
                                    <img src={`/storage/${selectedReport.product.image_path}`} alt={selectedReport.product.name} style={{ width: '48px', height: '48px', borderRadius: '8px', objectFit: 'cover' }} />
                                ) : (
                                    <div style={{ width: '48px', height: '48px', borderRadius: '8px', background: 'rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                        <ShoppingBag className="w-5 h-5 text-purple-300" />
                                    </div>
                                )}
                                <div>
                                    <div style={{ fontSize: '11px', color: '#c4b5fd', fontWeight: 800, textTransform: 'uppercase' }}>Reported Item</div>
                                    <div style={{ fontWeight: 700, color: 'white', fontSize: '15px' }}>{selectedReport.product.name}</div>
                                    <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.6)' }}>Listed Price: ₱{Number(selectedReport.product.price || 0).toLocaleString()}</div>
                                </div>
                            </div>
                        )}

                        {/* Full Complaint Statement */}
                        <div style={{ marginBottom: '24px' }}>
                            <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)', fontWeight: 700, textTransform: 'uppercase', marginBottom: '6px' }}>
                                Complete Complaint Details:
                            </div>
                            <div style={{ background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '12px', padding: '16px', color: 'rgba(255,255,255,0.9)', fontSize: '14px', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>
                                {selectedReport.details}
                            </div>
                        </div>

                        {/* Modal Action Controls */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '20px', flexWrap: 'wrap', gap: '12px' }}>
                            <button
                                onClick={() => openReminderModal(selectedReport)}
                                style={{ background: 'linear-gradient(135deg, rgba(124,58,237,0.3), rgba(109,40,217,0.2))', border: '1px solid rgba(139,92,246,0.4)', color: '#c4b5fd', padding: '8px 16px', borderRadius: '10px', fontSize: '13px', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
                            >
                                <BellRing className="w-4 h-4 text-purple-300" /> Remind Store Owner
                            </button>

                            <div style={{ display: 'flex', gap: '10px' }}>
                                <button
                                    onClick={() => handleUpdateStatus(selectedReport.id, 'reviewed')}
                                    style={{ background: 'rgba(59,130,246,0.2)', color: '#60a5fa', border: '1px solid rgba(59,130,246,0.4)', padding: '8px 16px', borderRadius: '10px', fontSize: '13px', fontWeight: 700, cursor: 'pointer' }}
                                >
                                    Mark In Review
                                </button>
                                <button
                                    onClick={() => handleUpdateStatus(selectedReport.id, 'resolved')}
                                    style={{ background: 'linear-gradient(135deg, #10b981, #059669)', color: 'white', border: 'none', padding: '8px 18px', borderRadius: '10px', fontSize: '13px', fontWeight: 800, cursor: 'pointer' }}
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
                <div style={{ position: 'fixed', inset: 0, zIndex: 110, background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(10px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '12px' }}>
                    <div style={{ background: '#0b1021', border: '1px solid rgba(139,92,246,0.35)', borderRadius: '24px', width: '95vw', maxWidth: '580px', maxHeight: '88dvh', overflowY: 'auto', padding: '20px', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.8)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px', borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: '14px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <div style={{ background: 'rgba(124,58,237,0.2)', padding: '8px', borderRadius: '12px', color: '#c4b5fd' }}>
                                    <BellRing className="w-5 h-5" />
                                </div>
                                <div>
                                    <h3 style={{ fontSize: '18px', fontWeight: 800, margin: 0, color: 'white' }}>
                                        Remind Store Owner
                                    </h3>
                                    <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)', marginTop: '2px' }}>
                                        Send direct notification & chat message to merchant
                                    </div>
                                </div>
                            </div>

                            <button 
                                onClick={() => setRemindReport(null)} 
                                style={{ background: 'rgba(255,255,255,0.08)', border: 'none', color: 'white', borderRadius: '50%', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        {/* Recipient Details */}
                        <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '14px', padding: '14px', marginBottom: '18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div>
                                <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', fontWeight: 700 }}>Recipient Store Owner</div>
                                <div style={{ fontSize: '14px', fontWeight: 700, color: 'white', marginTop: '2px' }}>
                                    {remindReport.seller?.name} <span style={{ color: '#a78bfa', fontWeight: 600 }}>(@{remindReport.seller?.username})</span>
                                </div>
                                <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)' }}>{remindReport.seller?.email}</div>
                            </div>
                            {remindReport.seller && (
                                <a 
                                    href={`mailto:${remindReport.seller.email}?subject=Urgent Admin Reminder: Customer Report #${remindReport.id}&body=Dear ${remindReport.seller.name},%0D%0A%0D%0AAn issue report (#${remindReport.id}) regarding "${remindReport.reason}" requires your urgent attention.%0D%0A%0D%0ABest regards,%0D%0AArhiLikhaph Platform Support`}
                                    style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)', color: 'white', padding: '6px 12px', borderRadius: '8px', fontSize: '12px', fontWeight: 700, textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '4px' }}
                                >
                                    <Mail className="w-3.5 h-3.5" /> Email Direct
                                </a>
                            )}
                        </div>

                        {/* Quick Templates */}
                        <div style={{ marginBottom: '16px' }}>
                            <div style={{ fontSize: '12px', fontWeight: 700, color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', marginBottom: '8px' }}>
                                Quick Templates:
                            </div>
                            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                                <button
                                    type="button"
                                    onClick={() => setReminderMessage(`Hi @${remindReport.seller?.username}, please investigate customer issue report #${remindReport.id} regarding "${remindReport.reason}". Urgent resolution requested within 24h.`)}
                                    style={{ background: 'rgba(124,58,237,0.12)', border: '1px solid rgba(124,58,237,0.3)', color: '#c4b5fd', padding: '5px 10px', borderRadius: '8px', fontSize: '11.5px', fontWeight: 600, cursor: 'pointer' }}
                                >
                                    ⚡ Urgent 24h Request
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setReminderMessage(`Hi @${remindReport.seller?.username}, customer reported issue on item "${remindReport.product?.name || 'listing'}". Please contact customer or issue refund if applicable.`)}
                                    style={{ background: 'rgba(59,130,246,0.12)', border: '1px solid rgba(59,130,246,0.3)', color: '#60a5fa', padding: '5px 10px', borderRadius: '8px', fontSize: '11.5px', fontWeight: 600, cursor: 'pointer' }}
                                >
                                    📦 Product Inquiry
                                </button>
                            </div>
                        </div>

                        <form onSubmit={handleSendReminderSubmit}>
                            <div style={{ marginBottom: '16px' }}>
                                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: 'rgba(255,255,255,0.6)', textTransform: 'uppercase', marginBottom: '6px' }}>
                                    Reminder Message to Owner:
                                </label>
                                <textarea
                                    required
                                    rows={4}
                                    value={reminderMessage}
                                    onChange={(e) => setReminderMessage(e.target.value)}
                                    placeholder="Enter instructions or reminder for the store owner..."
                                    style={{
                                        width: '100%',
                                        background: 'rgba(0,0,0,0.35)',
                                        border: '1px solid rgba(255,255,255,0.14)',
                                        borderRadius: '12px',
                                        padding: '12px',
                                        color: 'white',
                                        fontSize: '13.5px',
                                        outline: 'none',
                                        lineHeight: 1.5,
                                        resize: 'vertical'
                                    }}
                                />
                            </div>

                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '24px' }}>
                                <input
                                    type="checkbox"
                                    id="send_chat"
                                    checked={sendChat}
                                    onChange={(e) => setSendChat(e.target.checked)}
                                    style={{ width: '16px', height: '16px', accentColor: '#7c3aed', cursor: 'pointer' }}
                                />
                                <label htmlFor="send_chat" style={{ fontSize: '13px', color: 'rgba(255,255,255,0.8)', cursor: 'pointer' }}>
                                    Also post directly into Store Owner's <strong>Internal Chat Messages</strong>
                                </label>
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                                <button
                                    type="button"
                                    onClick={() => setRemindReport(null)}
                                    style={{ background: 'rgba(255,255,255,0.06)', color: 'white', border: '1px solid rgba(255,255,255,0.1)', padding: '10px 18px', borderRadius: '10px', fontSize: '13px', fontWeight: 700, cursor: 'pointer' }}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={sendingReminder}
                                    style={{ background: 'linear-gradient(135deg, #7c3aed, #6d28d9)', color: 'white', border: 'none', padding: '10px 22px', borderRadius: '10px', fontSize: '13px', fontWeight: 800, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', opacity: sendingReminder ? 0.7 : 1 }}
                                >
                                    <Send className="w-4 h-4" /> {sendingReminder ? 'Sending...' : 'Send Reminder'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </DashboardLayout>
    );
}
