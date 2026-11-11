import { Head, router, Link } from '@inertiajs/react';
import DashboardLayout from '@/Layouts/DashboardLayout';
import Pagination from '@/Components/Pagination';
import {
    ShoppingCart,
    Search,
    Eye,
    CheckCircle2,
    Clock,
    AlertCircle,
    XCircle,
    User,
    Package,
    Phone,
    Mail,
    MapPin,
    CreditCard,
    DollarSign,
    X,
    ExternalLink
} from 'lucide-react';
import { useState } from 'react';

interface OrderItem {
    id: number;
    product_name: string;
    product_price: number;
    quantity: number;
    line_total: number;
    selected_variants?: Record<string, string>;
    product?: {
        id: number;
        name: string;
        image_path?: string;
        listing_type?: string;
    };
}

interface OrderRecord {
    id: number;
    invoice_number: string;
    created_at: string;
    customer_name: string;
    customer_email: string;
    customer_phone?: string;
    shipping_address?: string;
    payment_method: string;
    payment_status: 'pending' | 'paid' | 'failed' | 'refunded';
    payment_reference?: string;
    payment_proof_path?: string;
    order_status: 'pending' | 'processing' | 'completed' | 'cancelled';
    subtotal: number;
    total: number;
    notes?: string;
    seller?: {
        id: number;
        name: string;
        username: string;
        email: string;
    };
    buyer?: {
        id: number;
        name: string;
        username: string;
        email: string;
    };
    items: OrderItem[];
}

interface Props {
    orders: {
        data: OrderRecord[];
        links: any[];
        total?: number;
    };
    stats: {
        total_orders: number;
        pending_orders: number;
        completed_orders: number;
        gross_volume: number;
    };
    filters?: {
        search?: string;
        order_status?: string;
        payment_status?: string;
    };
}

export default function AdminStoreOrders({ orders, stats, filters }: Props) {
    const [search, setSearch] = useState(filters?.search || '');
    const [orderStatus, setOrderStatus] = useState(filters?.order_status || 'all');
    const [paymentStatus, setPaymentStatus] = useState(filters?.payment_status || 'all');
    const [selectedOrder, setSelectedOrder] = useState<OrderRecord | null>(null);
    const [editingStatus, setEditingStatus] = useState<'pending' | 'processing' | 'completed' | 'cancelled'>('pending');
    const [editingPayment, setEditingPayment] = useState<'pending' | 'paid' | 'failed' | 'refunded'>('pending');
    const [adminNotes, setAdminNotes] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSearchSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        applyFilters(search, orderStatus, paymentStatus);
    };

    const applyFilters = (s: string, os: string, ps: string) => {
        router.get('/admin/store-orders', {
            search: s || undefined,
            order_status: os !== 'all' ? os : undefined,
            payment_status: ps !== 'all' ? ps : undefined,
        }, { preserveState: true });
    };

    const openDetailsModal = (order: OrderRecord) => {
        setSelectedOrder(order);
        setEditingStatus(order.order_status);
        setEditingPayment(order.payment_status);
        setAdminNotes(order.notes || '');
    };

    const handleSaveOrderStatus = (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedOrder) return;
        setIsSubmitting(true);
        router.patch(`/admin/store-orders/${selectedOrder.id}/status`, {
            order_status: editingStatus,
            payment_status: editingPayment,
            notes: adminNotes,
        }, {
            preserveScroll: true,
            onSuccess: () => {
                setIsSubmitting(false);
                setSelectedOrder(null);
            },
            onError: () => setIsSubmitting(false),
        });
    };

    const getOrderStatusBadge = (status: string) => {
        switch (status) {
            case 'completed':
                return <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"><CheckCircle2 className="w-3.5 h-3.5" /> Completed</span>;
            case 'processing':
                return <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-blue-500/15 text-blue-400 border border-blue-500/30"><Clock className="w-3.5 h-3.5" /> Processing</span>;
            case 'cancelled':
                return <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-rose-500/15 text-rose-400 border border-rose-500/30"><XCircle className="w-3.5 h-3.5" /> Cancelled</span>;
            default:
                return <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-500/15 text-amber-400 border border-amber-500/30"><Clock className="w-3.5 h-3.5" /> Pending</span>;
        }
    };

    const getPaymentBadge = (status: string) => {
        switch (status) {
            case 'paid':
                return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">Paid</span>;
            case 'failed':
                return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-500/15 text-rose-400 border border-rose-500/30">Failed</span>;
            case 'refunded':
                return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-purple-500/15 text-purple-400 border border-purple-500/30">Refunded</span>;
            default:
                return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-500/15 text-amber-400 border border-amber-500/30">Unpaid</span>;
        }
    };

    return (
        <DashboardLayout title="Marketplace Store Orders">
            <Head title="Marketplace Store Orders — Admin" />

            <div className="max-w-7xl mx-auto space-y-6 pb-20">
                {/* ── HERO BANNER ────────────────────────────────────────── */}
                <div className="relative overflow-hidden rounded-3xl t-bg-card border t-border p-6 sm:p-8 shadow-xl">
                    <div className="absolute top-0 right-1/4 w-80 h-80 bg-[#D4AF5A]/8 rounded-full blur-3xl pointer-events-none" />
                    <div className="absolute bottom-0 left-1/4 w-80 h-80 bg-[#7C3AED]/8 rounded-full blur-3xl pointer-events-none" />

                    <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                            <div className="flex flex-wrap items-center gap-2 mb-3">
                                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#D4AF5A]/10 border border-[#D4AF5A]/25 text-[#D4AF5A] text-xs font-bold tracking-wider uppercase">
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                                    <span>Creator Commerce Oversight</span>
                                </div>
                            </div>

                            <h1 className="text-2xl sm:text-3xl font-black t-text-primary tracking-tight flex items-center gap-3">
                                <span>Marketplace Store Orders</span>
                                <ShoppingCart className="w-6 h-6 text-[#D4AF5A]" />
                            </h1>

                            <p className="t-text-secondary text-sm mt-1 max-w-2xl leading-relaxed">
                                Monitor customer transactions, oversee seller fulfillment, verify payments, and intervene in disputes across all storefronts.
                            </p>
                        </div>
                    </div>

                    {/* Stats Grid */}
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
                        <div className="p-4 rounded-2xl t-bg-surface border t-border">
                            <div className="text-xs font-bold t-text-muted">Total Orders</div>
                            <div className="text-2xl font-black t-text-primary mt-1">{stats.total_orders.toLocaleString()}</div>
                        </div>
                        <div className="p-4 rounded-2xl t-bg-surface border t-border">
                            <div className="text-xs font-bold text-amber-400">Pending Orders</div>
                            <div className="text-2xl font-black text-amber-400 mt-1">{stats.pending_orders.toLocaleString()}</div>
                        </div>
                        <div className="p-4 rounded-2xl t-bg-surface border t-border">
                            <div className="text-xs font-bold text-emerald-400">Completed Orders</div>
                            <div className="text-2xl font-black text-emerald-400 mt-1">{stats.completed_orders.toLocaleString()}</div>
                        </div>
                        <div className="p-4 rounded-2xl t-bg-surface border t-border">
                            <div className="text-xs font-bold text-[#D4AF5A]">Paid Volume</div>
                            <div className="text-2xl font-black text-[#D4AF5A] mt-1">₱{stats.gross_volume.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                        </div>
                    </div>
                </div>

                {/* ── SEARCH & FILTER CONTROLS ───────────────────────────── */}
                <div className="p-4 rounded-2xl t-bg-card border t-border flex flex-col md:flex-row items-center justify-between gap-4 shadow-sm">
                    <form onSubmit={handleSearchSubmit} className="w-full md:w-96 relative">
                        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
                        <input
                            type="text"
                            placeholder="Search invoice, customer, reference, seller..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full pl-9 pr-4 py-2 rounded-xl t-bg-surface border t-border text-xs t-text-primary focus:outline-none focus:border-[#D4AF5A]"
                        />
                    </form>

                    <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
                        <div className="flex items-center gap-2">
                            <label className="text-xs font-bold t-text-muted whitespace-nowrap">Order Status:</label>
                            <select
                                value={orderStatus}
                                onChange={(e) => {
                                    setOrderStatus(e.target.value);
                                    applyFilters(search, e.target.value, paymentStatus);
                                }}
                                className="px-3 py-2 rounded-xl t-bg-surface border t-border text-xs t-text-primary focus:outline-none focus:border-[#D4AF5A] cursor-pointer"
                            >
                                <option value="all">All Orders</option>
                                <option value="pending">Pending</option>
                                <option value="processing">Processing</option>
                                <option value="completed">Completed</option>
                                <option value="cancelled">Cancelled</option>
                            </select>
                        </div>

                        <div className="flex items-center gap-2">
                            <label className="text-xs font-bold t-text-muted whitespace-nowrap">Payment:</label>
                            <select
                                value={paymentStatus}
                                onChange={(e) => {
                                    setPaymentStatus(e.target.value);
                                    applyFilters(search, orderStatus, e.target.value);
                                }}
                                className="px-3 py-2 rounded-xl t-bg-surface border t-border text-xs t-text-primary focus:outline-none focus:border-[#D4AF5A] cursor-pointer"
                            >
                                <option value="all">All Payments</option>
                                <option value="pending">Unpaid</option>
                                <option value="paid">Paid</option>
                                <option value="failed">Failed</option>
                                <option value="refunded">Refunded</option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* ── ORDERS TABLE ───────────────────────────────────────── */}
                <div className="rounded-3xl t-bg-card border t-border shadow-xl overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="border-b t-border t-bg-surface">
                                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider t-text-muted">Invoice & Date</th>
                                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider t-text-muted">Seller Store</th>
                                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider t-text-muted">Customer</th>
                                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider t-text-muted">Items</th>
                                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider t-text-muted">Total</th>
                                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider t-text-muted">Payment</th>
                                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider t-text-muted">Order Status</th>
                                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider t-text-muted text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y t-border">
                                {orders.data.map(order => (
                                    <tr key={order.id} className="hover:t-bg-surface/50 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="font-mono font-bold text-xs t-text-primary">#{order.invoice_number}</div>
                                            <div className="text-[11px] t-text-muted mt-0.5">
                                                {new Date(order.created_at).toLocaleDateString(undefined, {
                                                    month: 'short',
                                                    day: 'numeric',
                                                    year: 'numeric'
                                                })}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            {order.seller ? (
                                                <div>
                                                    <div className="font-bold text-sm t-text-primary">{order.seller.name}</div>
                                                    <a href={`/p/${order.seller.username}/store`} target="_blank" rel="noreferrer" className="text-xs text-[#D4AF5A] hover:underline flex items-center gap-1">
                                                        @{order.seller.username} <ExternalLink className="w-3 h-3" />
                                                    </a>
                                                </div>
                                            ) : (
                                                <span className="text-xs t-text-muted italic">Unknown Seller</span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="font-bold text-sm t-text-primary">{order.customer_name}</div>
                                            <div className="text-xs t-text-muted">{order.customer_email}</div>
                                            {order.customer_phone && (
                                                <div className="text-xs font-mono t-text-muted">{order.customer_phone}</div>
                                            )}
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-[#D4AF5A]/15 text-[#D4AF5A] border border-[#D4AF5A]/30">
                                                {order.items.length} {order.items.length === 1 ? 'item' : 'items'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 font-mono font-bold text-sm text-[#D4AF5A]">
                                            ₱{Number(order.total).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="space-y-1">
                                                <div>{getPaymentBadge(order.payment_status)}</div>
                                                <div className="text-[11px] uppercase tracking-wider font-semibold t-text-muted">
                                                    {order.payment_method}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            {getOrderStatusBadge(order.order_status)}
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <button
                                                type="button"
                                                onClick={() => openDetailsModal(order)}
                                                className="px-3.5 py-1.5 rounded-xl t-bg-surface hover:t-bg-subtle border t-border text-xs font-bold t-text-primary inline-flex items-center gap-1.5 transition-all cursor-pointer"
                                            >
                                                <Eye className="w-3.5 h-3.5 text-[#D4AF5A]" />
                                                <span>Review</span>
                                            </button>
                                        </td>
                                    </tr>
                                ))}

                                {orders.data.length === 0 && (
                                    <tr>
                                        <td colSpan={8} className="px-6 py-12 text-center">
                                            <ShoppingCart className="w-10 h-10 mx-auto text-zinc-600 mb-3" />
                                            <p className="text-sm font-semibold t-text-primary">No marketplace orders found</p>
                                            <p className="text-xs t-text-muted mt-1">Adjust your search or filter options to review other records.</p>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                <Pagination links={orders.links} />

                {/* ── ORDER DETAILS & ADMIN MODERATION MODAL ─────────────── */}
                {selectedOrder && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm overflow-y-auto">
                        <div className="relative w-full max-w-2xl t-bg-card border t-border rounded-3xl p-6 sm:p-8 shadow-2xl my-8">
                            <button
                                type="button"
                                onClick={() => setSelectedOrder(null)}
                                className="absolute top-6 right-6 p-2 rounded-xl t-bg-surface hover:t-bg-subtle border t-border t-text-muted hover:t-text-primary transition-all cursor-pointer"
                            >
                                <X className="w-5 h-5" />
                            </button>

                            <div className="flex items-center gap-3 mb-6">
                                <div className="w-10 h-10 rounded-xl bg-[#D4AF5A]/15 border border-[#D4AF5A]/30 flex items-center justify-center text-[#D4AF5A]">
                                    <ShoppingCart className="w-5 h-5" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-black t-text-primary">
                                        Order Details #{selectedOrder.invoice_number}
                                    </h3>
                                    <p className="text-xs t-text-muted">
                                        Placed on {new Date(selectedOrder.created_at).toLocaleString()}
                                    </p>
                                </div>
                            </div>

                            <div className="space-y-6 max-h-[70vh] overflow-y-auto pr-2">
                                {/* Seller & Customer Info Cards */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div className="p-4 rounded-2xl t-bg-surface border t-border space-y-2">
                                        <div className="text-xs font-bold uppercase tracking-wider text-[#D4AF5A]">Seller Store</div>
                                        <div className="font-bold text-sm t-text-primary">{selectedOrder.seller?.name || 'Unknown'}</div>
                                        <div className="text-xs t-text-muted">{selectedOrder.seller?.email}</div>
                                        {selectedOrder.seller?.username && (
                                            <a href={`/p/${selectedOrder.seller.username}/store`} target="_blank" rel="noreferrer" className="text-xs text-[#D4AF5A] hover:underline flex items-center gap-1">
                                                @{selectedOrder.seller.username} <ExternalLink className="w-3 h-3" />
                                            </a>
                                        )}
                                    </div>

                                    <div className="p-4 rounded-2xl t-bg-surface border t-border space-y-2">
                                        <div className="text-xs font-bold uppercase tracking-wider text-[#D4AF5A]">Customer Buyer</div>
                                        <div className="font-bold text-sm t-text-primary">{selectedOrder.customer_name}</div>
                                        <div className="text-xs t-text-muted flex items-center gap-1.5"><Mail className="w-3.5 h-3.5" /> {selectedOrder.customer_email}</div>
                                        {selectedOrder.customer_phone && (
                                            <div className="text-xs t-text-muted flex items-center gap-1.5"><Phone className="w-3.5 h-3.5" /> {selectedOrder.customer_phone}</div>
                                        )}
                                        {selectedOrder.shipping_address && (
                                            <div className="text-xs t-text-muted flex items-start gap-1.5"><MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5" /> {selectedOrder.shipping_address}</div>
                                        )}
                                    </div>
                                </div>

                                {/* Items List */}
                                <div className="space-y-3">
                                    <div className="text-xs font-bold uppercase tracking-wider t-text-muted">Purchased Items</div>
                                    <div className="divide-y t-border rounded-2xl t-bg-surface border t-border overflow-hidden">
                                        {selectedOrder.items.map(item => (
                                            <div key={item.id} className="p-3.5 flex items-center justify-between gap-4">
                                                <div className="flex items-center gap-3">
                                                    {item.product?.image_path ? (
                                                        <img src={`/storage/${item.product.image_path}`} alt="" className="w-10 h-10 rounded-lg object-cover border t-border shrink-0" />
                                                    ) : (
                                                        <div className="w-10 h-10 rounded-lg t-bg-card border t-border flex items-center justify-center shrink-0 text-zinc-500">
                                                            <Package className="w-4 h-4" />
                                                        </div>
                                                    )}
                                                    <div>
                                                        <div className="font-bold text-xs t-text-primary">{item.product_name}</div>
                                                        <div className="text-[11px] t-text-muted">
                                                            Qty: {item.quantity} × ₱{Number(item.product_price).toLocaleString()}
                                                        </div>
                                                        {item.selected_variants && Object.keys(item.selected_variants).length > 0 && (
                                                            <div className="text-[10px] text-[#D4AF5A] mt-0.5">
                                                                {Object.entries(item.selected_variants).map(([k, v]) => `${k}: ${v}`).join(' | ')}
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                                <div className="font-mono font-bold text-xs text-[#D4AF5A]">
                                                    ₱{Number(item.line_total).toLocaleString()}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                    <div className="flex justify-between items-center px-2 text-sm font-black t-text-primary">
                                        <span>Total:</span>
                                        <span className="text-[#D4AF5A] font-mono">₱{Number(selectedOrder.total).toLocaleString()}</span>
                                    </div>
                                </div>

                                {/* Payment Proof Image if present */}
                                {selectedOrder.payment_proof_path && (
                                    <div className="p-4 rounded-2xl t-bg-surface border t-border space-y-2">
                                        <div className="text-xs font-bold uppercase tracking-wider text-[#D4AF5A]">Payment Proof Upload</div>
                                        <a href={`/storage/${selectedOrder.payment_proof_path}`} target="_blank" rel="noreferrer" className="block max-w-sm rounded-xl overflow-hidden border t-border hover:opacity-90 transition-opacity">
                                            <img src={`/storage/${selectedOrder.payment_proof_path}`} alt="Payment Proof" className="w-full max-h-48 object-cover" />
                                        </a>
                                        {selectedOrder.payment_reference && (
                                            <div className="text-xs t-text-muted">
                                                Ref: <strong className="t-text-primary font-mono">{selectedOrder.payment_reference}</strong>
                                            </div>
                                        )}
                                    </div>
                                )}

                                {/* Admin Status Override Form */}
                                <form onSubmit={handleSaveOrderStatus} className="p-4 rounded-2xl bg-[#D4AF5A]/5 border border-[#D4AF5A]/20 space-y-4">
                                    <div className="text-xs font-bold uppercase tracking-wider text-[#D4AF5A] flex items-center gap-1.5">
                                        <AlertCircle className="w-4 h-4" /> Administrative Intervention & Status Override
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-xs font-bold t-text-secondary mb-1">Order Fulfillment Status</label>
                                            <select
                                                value={editingStatus}
                                                onChange={(e) => setEditingStatus(e.target.value as any)}
                                                className="w-full px-3 py-2 rounded-xl t-bg-surface border t-border text-xs t-text-primary focus:outline-none focus:border-[#D4AF5A]"
                                            >
                                                <option value="pending">Pending</option>
                                                <option value="processing">Processing</option>
                                                <option value="completed">Completed</option>
                                                <option value="cancelled">Cancelled</option>
                                            </select>
                                        </div>

                                        <div>
                                            <label className="block text-xs font-bold t-text-secondary mb-1">Payment Status</label>
                                            <select
                                                value={editingPayment}
                                                onChange={(e) => setEditingPayment(e.target.value as any)}
                                                className="w-full px-3 py-2 rounded-xl t-bg-surface border t-border text-xs t-text-primary focus:outline-none focus:border-[#D4AF5A]"
                                            >
                                                <option value="pending">Unpaid (Pending)</option>
                                                <option value="paid">Paid</option>
                                                <option value="failed">Failed</option>
                                                <option value="refunded">Refunded</option>
                                            </select>
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold t-text-secondary mb-1">Internal Notes</label>
                                        <textarea
                                            rows={2}
                                            value={adminNotes}
                                            onChange={(e) => setAdminNotes(e.target.value)}
                                            placeholder="Add administrative notes regarding disputes, resolutions, or special cases..."
                                            className="w-full px-3 py-2 rounded-xl t-bg-surface border t-border text-xs t-text-primary focus:outline-none focus:border-[#D4AF5A]"
                                        />
                                    </div>

                                    <div className="flex justify-end gap-3 pt-2">
                                        <button
                                            type="button"
                                            onClick={() => setSelectedOrder(null)}
                                            className="px-4 py-2 rounded-xl t-bg-surface hover:t-bg-subtle border t-border text-xs font-bold t-text-secondary cursor-pointer"
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            type="submit"
                                            disabled={isSubmitting}
                                            className="px-4 py-2 rounded-xl bg-[#D4AF5A] hover:bg-[#F4D58D] text-[#0D0D0F] text-xs font-black transition-all shadow-md shadow-[#D4AF5A]/15 cursor-pointer disabled:opacity-50"
                                        >
                                            {isSubmitting ? 'Updating...' : 'Save Changes'}
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
}
