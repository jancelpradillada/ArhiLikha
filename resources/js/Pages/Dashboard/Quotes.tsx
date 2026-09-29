import { Head, router, useForm } from '@inertiajs/react';
import DashboardLayout from '@/Layouts/DashboardLayout';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Clock, CheckCircle, Lock, Mail, Star, FileText, Clipboard, Package, Ruler, Search } from 'lucide-react';

interface QuoteRequest {
    id: number;
    customer_name: string;
    customer_email: string;
    customer_phone: string | null;
    requirements: string;
    quantity_or_budget: string | null;
    status: 'pending' | 'responded' | 'closed';
    created_at: string;
    product: {
        id: number;
        name: string;
        listing_type: string | null;
    } | null;
}

interface QuotesProps {
    quotes: {
        data: QuoteRequest[];
        current_page: number;
        last_page: number;
        total: number;
        links: any[];
    };
}

const STATUS_COLORS: Record<string, { bg: string; color: string; border: string }> = {
    pending:   { bg: 'rgba(245,158,11,0.12)', color: '#fbbf24', border: 'rgba(245,158,11,0.3)' },
    responded: { bg: 'rgba(16,185,129,0.12)', color: '#34d399', border: 'rgba(16,185,129,0.3)' },
    closed:    { bg: 'rgba(100,116,139,0.12)', color: '#94a3b8', border: 'rgba(100,116,139,0.25)' },
};

const STATUS_LABELS: Record<string, React.ReactNode> = {
    pending: <><Clock className="inline-block w-5 h-5 mr-1 align-text-bottom" /> Pending</>,
    responded: <><CheckCircle className="inline-block w-5 h-5 mr-1 align-text-bottom" /> Responded</>,
    closed: <><Lock className="inline-block w-5 h-5 mr-1 align-text-bottom" /> Closed</>,
};

function QuoteDetailModal({ quote, onClose }: { quote: QuoteRequest; onClose: () => void }) {
    const { data, setData, patch, processing } = useForm({ status: quote.status });
    
    // Convert to Order state
    const [showConvert, setShowConvert] = useState(false);
    const { data: convertData, setData: setConvertData, post: postConvert, processing: converting } = useForm({
        quoted_price: '',
    });

    const updateStatus = () => {
        patch(route("dashboard.quotes.update", quote.id), {
            preserveScroll: true,
            onSuccess: onClose,
        });
    };

    const deleteQuote = () => {
        if (!confirm(`Delete quote request from ${quote.customer_name}?`)) return;
        router.delete(route('dashboard.quotes.destroy', quote.id), {
            preserveScroll: true,
            onSuccess: onClose,
        });
    };

    const handleConvert = () => {
        if (!convertData.quoted_price || isNaN(Number(convertData.quoted_price))) {
            alert('Please enter a valid quoted price.');
            return;
        }
        postConvert(route('dashboard.quotes.convert', quote.id), {
            preserveScroll: true,
            onSuccess: onClose,
        });
    };

    const colors = STATUS_COLORS[quote.status];

    return (
        <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
            <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }}
                onClick={e => e.stopPropagation()}
                style={{ background: '#0f111a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '24px', width: '100%', maxWidth: '540px', padding: '32px', maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 24px 60px rgba(0,0,0,0.5)' }}>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' }}>
                    <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                            <span style={{ fontWeight: 800, fontSize: '20px' }}>{quote.customer_name}</span>
                            <span style={{ background: colors.bg, color: colors.color, border: `1px solid ${colors.border}`, padding: '3px 10px', borderRadius: '99px', fontSize: '11px', fontWeight: 700 }}>
                                {STATUS_LABELS[quote.status]}
                            </span>
                        </div>
                        <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '13px' }}>
                            {new Date(quote.created_at).toLocaleDateString('en-PH', { month: 'long', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                        </div>
                    </div>
                    <button onClick={onClose} style={{ background: 'rgba(255,255,255,0.07)', border: 'none', color: 'white', width: '36px', height: '36px', borderRadius: '50%', fontSize: '18px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>✕</button>
                </div>

                {/* Product */}
                {quote.product && (
                    <div style={{ background: 'rgba(124,58,237,0.08)', border: '1px solid rgba(124,58,237,0.2)', borderRadius: '14px', padding: '14px 16px', marginBottom: '20px' }}>
                        <div style={{ fontSize: '11px', fontWeight: 700, color: '#a78bfa', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '4px' }}>For Product</div>
                        <div style={{ fontWeight: 700, fontSize: '15px' }}>{quote.product.name}</div>
                        {quote.product.listing_type && (
                            <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)', marginTop: '2px', textTransform: 'capitalize' }}>{quote.product.listing_type}</div>
                        )}
                    </div>
                )}

                {/* Contact info grid */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '20px' }}>
                    <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '12px', padding: '12px 14px' }}>
                        <div style={{ fontSize: '10px', fontWeight: 700, color: 'rgba(255,255,255,0.35)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '4px' }}>Email</div>
                        <a href={`mailto:${quote.customer_email}`} style={{ color: '#60a5fa', fontWeight: 600, fontSize: '13px', textDecoration: 'none', wordBreak: 'break-all' }}>{quote.customer_email}</a>
                    </div>
                    <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '12px', padding: '12px 14px' }}>
                        <div style={{ fontSize: '10px', fontWeight: 700, color: 'rgba(255,255,255,0.35)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '4px' }}>Phone</div>
                        <span style={{ fontWeight: 600, fontSize: '13px', color: quote.customer_phone ? 'white' : 'rgba(255,255,255,0.3)' }}>{quote.customer_phone || 'Not provided'}</span>
                    </div>
                    {quote.quantity_or_budget && (
                        <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '12px', padding: '12px 14px', gridColumn: '1 / -1' }}>
                            <div style={{ fontSize: '10px', fontWeight: 700, color: 'rgba(255,255,255,0.35)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '4px' }}>Qty / Budget</div>
                            <span style={{ fontWeight: 600, fontSize: '13px' }}>{quote.quantity_or_budget}</span>
                        </div>
                    )}
                </div>

                {/* Requirements */}
                <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '14px', padding: '16px', marginBottom: '24px' }}>
                    <div style={{ fontSize: '11px', fontWeight: 700, color: 'rgba(255,255,255,0.35)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '10px' }}>Requirements</div>
                    <p style={{ margin: 0, fontSize: '14px', color: 'rgba(255,255,255,0.8)', lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>{quote.requirements}</p>
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                    <a href={`mailto:${quote.customer_email}?subject=Re: Your Quote Request for ${quote.product?.name}`}
                        style={{ flex: 1, background: 'linear-gradient(135deg, #3b82f6, #2563eb)', color: 'white', padding: '12px 16px', borderRadius: '12px', fontWeight: 700, fontSize: '14px', textDecoration: 'none', textAlign: 'center', cursor: "pointer" }}>
                        <Mail className="inline-block w-5 h-5 mr-1 align-text-bottom" /> Reply via Email
                    </a>
                    
                    {quote.status !== 'closed' && (
                        <button onClick={() => setShowConvert(!showConvert)}
                            style={{ flex: 1, background: 'linear-gradient(135deg, #10b981, #059669)', border: 'none', color: 'white', padding: '12px 16px', borderRadius: '12px', fontWeight: 700, fontSize: '14px', cursor: 'pointer' }}>
                            <Package className="inline-block w-5 h-5 mr-1 align-text-bottom" /> Convert to Order
                        </button>
                    )}

                    <div style={{ display: "flex", gap: '8px', alignItems: 'center' }}>
                        <select value={data.status} onChange={e => setData('status', e.target.value as any)}
                            style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.12)', color: 'white', padding: '12px 12px', borderRadius: '12px', fontSize: '13px', fontWeight: 700, cursor: 'pointer', outline: "none" }}>
                            <option value="pending">Pending</option>
                            <option value="responded">Responded</option>
                            <option value="closed">Closed</option>
                        </select>
                        <button onClick={updateStatus} disabled={processing || data.status === quote.status}
                            style={{ background: "rgba(255,255,255,0.1)", border: '1px solid rgba(255,255,255,0.15)', color: 'white', padding: '12px 14px', borderRadius: '12px', fontWeight: 700, fontSize: '13px', cursor: 'pointer', opacity: (processing || data.status === quote.status) ? 0.5 : 1 }}>
                            Save
                        </button>
                    </div>
                </div>

                {/* Convert Panel */}
                {showConvert && quote.status !== 'closed' && (
                    <div style={{ marginTop: '16px', background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)', borderRadius: '14px', padding: '16px' }}>
                        <div style={{ fontSize: '13px', fontWeight: 700, color: '#34d399', marginBottom: '8px' }}>Finalize Quote & Create Order</div>
                        <p style={{ margin: '0 0 12px 0', fontSize: '12px', color: 'rgba(255,255,255,0.6)' }}>
                            Enter the final agreed price for this custom request. An order will be created and the customer can pay online.
                        </p>
                        <div style={{ display: 'flex', gap: '8px' }}>
                            <input 
                                type="number" 
                                placeholder="Total Price (₱)" 
                                value={convertData.quoted_price} 
                                onChange={e => setConvertData('quoted_price', e.target.value)} 
                                style={{ flex: 1, background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', padding: '10px 14px', color: 'white', outline: 'none' }}
                            />
                            <button onClick={handleConvert} disabled={converting} style={{ background: '#10b981', color: 'white', border: 'none', padding: '0 16px', borderRadius: '8px', fontWeight: 700, cursor: 'pointer', opacity: converting ? 0.7 : 1 }}>
                                {converting ? 'Creating...' : 'Create Order'}
                            </button>
                        </div>
                    </div>
                )}

                <button onClick={deleteQuote}
                    style={{ marginTop: '16px', width: '100%', background: 'transparent', border: '1px solid rgba(248,113,113,0.2)', color: 'rgba(248,113,113,0.7)', padding: '10px', borderRadius: '12px', fontWeight: 600, fontSize: '13px', cursor: 'pointer' }}>
                    <Star className="inline-block w-5 h-5 mr-1 align-text-bottom" /> Delete Request
                </button>
            </motion.div>
        </div>
    );
}

export default function Quotes({ quotes }: QuotesProps) {
    const [selected, setSelected] = useState<QuoteRequest | null>(null);
    const [statusFilter, setStatusFilter] = useState<'pending_ongoing' | 'all' | 'pending' | 'responded' | 'closed'>('pending_ongoing');
    const [search, setSearch] = useState('');

    const formatDate = (d: string) => new Date(d).toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' });

    const filteredQuotes = (quotes.data || []).filter((q) => {
        const query = search.toLowerCase().trim();
        const matchesSearch = !query ||
            (q.customer_name && q.customer_name.toLowerCase().includes(query)) ||
            (q.customer_email && q.customer_email.toLowerCase().includes(query)) ||
            (q.customer_phone && q.customer_phone.toLowerCase().includes(query)) ||
            (q.requirements && q.requirements.toLowerCase().includes(query)) ||
            (q.product?.name && q.product.name.toLowerCase().includes(query));

        if (!matchesSearch) return false;
        if (statusFilter === 'pending_ongoing') return q.status === 'pending' || q.status === 'responded';
        if (statusFilter === 'pending') return q.status === 'pending';
        if (statusFilter === 'responded') return q.status === 'responded';
        if (statusFilter === 'closed') return q.status === 'closed';
        return true;
    });

    const countPendingOngoing = (quotes.data || []).filter((q) => q.status === 'pending' || q.status === 'responded').length;
    const countPending = (quotes.data || []).filter((q) => q.status === 'pending').length;
    const countResponded = (quotes.data || []).filter((q) => q.status === 'responded').length;
    const countClosed = (quotes.data || []).filter((q) => q.status === 'closed').length;

    return (
        <DashboardLayout title="Quote Requests">
            <Head title="Quote Requests — ArhiLikha" />

            <AnimatePresence>
                {selected && <QuoteDetailModal key={selected.id} quote={selected} onClose={() => setSelected(null)} />}
            </AnimatePresence>

            <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '16px 12px' }}>
                {/* Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
                    <div>
                        <h1 style={{ fontSize: '28px', fontWeight: 800, margin: '0 0 6px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <FileText className="inline-block w-5 h-5 mr-1 align-text-bottom" /> Quote Requests
                        </h1>
                        <p style={{ margin: '0 0 16px 0', color: 'rgba(255,255,255,0.5)', fontSize: '14px' }}>
                            {quotes.total} total request{quotes.total !== 1 ? 's' : ''} from customers
                        </p>

                        {/* Filter Tabs */}
                        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                            <button
                                onClick={() => setStatusFilter('pending_ongoing')}
                                style={{
                                    padding: '6px 14px',
                                    borderRadius: '99px',
                                    fontSize: '12px',
                                    fontWeight: 700,
                                    border: statusFilter === 'pending_ongoing' ? '1px solid #f59e0b' : '1px solid rgba(255,255,255,0.1)',
                                    background: statusFilter === 'pending_ongoing' ? 'rgba(245,158,11,0.15)' : 'rgba(255,255,255,0.03)',
                                    color: statusFilter === 'pending_ongoing' ? '#fcd34d' : 'rgba(255,255,255,0.6)',
                                    cursor: 'pointer',
                                    transition: 'all 0.2s',
                                }}
                            >
                                Pending / Ongoing ({countPendingOngoing})
                            </button>
                            <button
                                onClick={() => setStatusFilter('all')}
                                style={{
                                    padding: '6px 14px',
                                    borderRadius: '99px',
                                    fontSize: '12px',
                                    fontWeight: 700,
                                    border: statusFilter === 'all' ? '1px solid #3b82f6' : '1px solid rgba(255,255,255,0.1)',
                                    background: statusFilter === 'all' ? 'rgba(59,130,246,0.15)' : 'rgba(255,255,255,0.03)',
                                    color: statusFilter === 'all' ? '#93c5fd' : 'rgba(255,255,255,0.6)',
                                    cursor: 'pointer',
                                    transition: 'all 0.2s',
                                }}
                            >
                                All ({quotes.data.length})
                            </button>
                            <button
                                onClick={() => setStatusFilter('pending')}
                                style={{
                                    padding: '6px 14px',
                                    borderRadius: '99px',
                                    fontSize: '12px',
                                    fontWeight: 700,
                                    border: statusFilter === 'pending' ? '1px solid #f59e0b' : '1px solid rgba(255,255,255,0.1)',
                                    background: statusFilter === 'pending' ? 'rgba(245,158,11,0.15)' : 'rgba(255,255,255,0.03)',
                                    color: statusFilter === 'pending' ? '#fbbf24' : 'rgba(255,255,255,0.6)',
                                    cursor: 'pointer',
                                    transition: 'all 0.2s',
                                }}
                            >
                                Pending ({countPending})
                            </button>
                            <button
                                onClick={() => setStatusFilter('responded')}
                                style={{
                                    padding: '6px 14px',
                                    borderRadius: '99px',
                                    fontSize: '12px',
                                    fontWeight: 700,
                                    border: statusFilter === 'responded' ? '1px solid #10b981' : '1px solid rgba(255,255,255,0.1)',
                                    background: statusFilter === 'responded' ? 'rgba(16,185,129,0.15)' : 'rgba(255,255,255,0.03)',
                                    color: statusFilter === 'responded' ? '#34d399' : 'rgba(255,255,255,0.6)',
                                    cursor: 'pointer',
                                    transition: 'all 0.2s',
                                }}
                            >
                                Responded ({countResponded})
                            </button>
                            <button
                                onClick={() => setStatusFilter('closed')}
                                style={{
                                    padding: '6px 14px',
                                    borderRadius: '99px',
                                    fontSize: '12px',
                                    fontWeight: 700,
                                    border: statusFilter === 'closed' ? '1px solid #64748b' : '1px solid rgba(255,255,255,0.1)',
                                    background: statusFilter === 'closed' ? 'rgba(100,116,139,0.15)' : 'rgba(255,255,255,0.03)',
                                    color: statusFilter === 'closed' ? '#94a3b8' : 'rgba(255,255,255,0.6)',
                                    cursor: 'pointer',
                                    transition: 'all 0.2s',
                                }}
                            >
                                Closed ({countClosed})
                            </button>
                        </div>
                    </div>

                    <div style={{ position: 'relative', width: '280px' }}>
                        <Search style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', width: '15px', height: '15px', color: 'rgba(255,255,255,0.4)' }} />
                        <input
                            type="text"
                            placeholder="Search customer, product..."
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            style={{
                                width: '100%',
                                padding: '8px 12px 8px 34px',
                                background: 'rgba(255,255,255,0.04)',
                                border: '1px solid rgba(255,255,255,0.1)',
                                borderRadius: '10px',
                                color: 'white',
                                fontSize: '13px',
                                outline: 'none',
                            }}
                        />
                    </div>
                </div>

                {quotes.data.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '80px 20px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '24px' }}>
                        <div style={{ fontSize: '52px', marginBottom: '16px' }}><Clipboard className="inline-block w-5 h-5 mr-1 align-text-bottom" /></div>
                        <h3 style={{ fontWeight: 700, margin: '0 0 8px', fontSize: '18px' }}>No Quote Requests Yet</h3>
                        <p style={{ color: 'rgba(255,255,255,0.4)', margin: 0, fontSize: '14px' }}>
                            When customers request a quote for your variable-priced items, they'll appear here.
                        </p>
                    </div>
                ) : filteredQuotes.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '48px 20px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '24px', color: 'rgba(255,255,255,0.5)' }}>
                        No quote requests match your search or the selected status filter.
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        {filteredQuotes.map(q => {
                            const colors = STATUS_COLORS[q.status];
                            return (
                                <motion.div key={q.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                                    onClick={() => setSelected(q)}
                                    style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '18px', padding: '18px 20px', cursor: 'pointer', transition: 'all 0.2s', display: 'flex', gap: '16px', alignItems: 'flex-start' }}
                                    whileHover={{ borderColor: 'rgba(255,255,255,0.15)', background: 'rgba(255,255,255,0.05)' }}>

                                    {/* Status dot */}
                                    <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: colors.color, flexShrink: 0, marginTop: '5px', boxShadow: `0 0 6px ${colors.color}` }} />

                                    <div style={{ flex: 1, minWidth: 0 }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px', marginBottom: '6px', flexWrap: 'wrap' }}>
                                            <div>
                                                <span style={{ fontWeight: 800, fontSize: '15px' }}>{q.customer_name}</span>
                                                <span style={{ marginLeft: '10px', fontSize: '13px', color: 'rgba(255,255,255,0.4)' }}>{q.customer_email}</span>
                                            </div>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0 }}>
                                                <span style={{ background: colors.bg, color: colors.color, border: `1px solid ${colors.border}`, padding: '3px 10px', borderRadius: '99px', fontSize: '11px', fontWeight: 700 }}>
                                                    {STATUS_LABELS[q.status]}
                                                </span>
                                                <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.35)' }}>{formatDate(q.created_at)}</span>
                                            </div>
                                        </div>

                                        {q.product && (
                                            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: 'rgba(124,58,237,0.1)', border: '1px solid rgba(124,58,237,0.2)', borderRadius: '8px', padding: '3px 10px', marginBottom: '8px' }}>
                                                <span style={{ fontSize: '12px', color: '#a78bfa', fontWeight: 600 }}><Package className="inline-block w-5 h-5 mr-1 align-text-bottom" /> {q.product.name}</span>
                                            </div>
                                        )}

                                        <p style={{ margin: 0, fontSize: '13px', color: 'rgba(255,255,255,0.5)', lineHeight: 1.5, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
                                            {q.requirements}
                                        </p>

                                        {q.quantity_or_budget && (
                                            <div style={{ marginTop: '8px', fontSize: '12px', color: 'rgba(255,255,255,0.4)' }}>
                                                <Ruler className="inline-block w-5 h-5 mr-1 align-text-bottom" /> {q.quantity_or_budget}
                                            </div>
                                        )}
                                    </div>

                                    <div style={{ color: 'rgba(255,255,255,0.2)', fontSize: '18px', flexShrink: 0, alignSelf: 'center' }}>›</div>
                                </motion.div>
                            );
                        })}
                    </div>
                )}

                {/* Pagination */}
                {quotes.last_page > 1 && (
                    <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginTop: '32px' }}>
                        {quotes.links.map((link: any, i: number) => (
                            <button key={i} disabled={!link.url}
                                onClick={() => link.url && router.visit(link.url, { preserveScroll: true })}
                                dangerouslySetInnerHTML={{ __html: link.label }}
                                style={{ background: link.active ? 'rgba(124,58,237,0.3)' : 'rgba(255,255,255,0.05)', border: `1px solid ${link.active ? 'rgba(124,58,237,0.5)' : 'rgba(255,255,255,0.08)'}`, color: link.active ? '#a78bfa' : 'rgba(255,255,255,0.5)', padding: '8px 14px', borderRadius: '10px', fontSize: '13px', fontWeight: 600, cursor: link.url ? 'pointer' : 'default', opacity: link.url ? 1 : 0.4 }} />
                        ))}
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
}
