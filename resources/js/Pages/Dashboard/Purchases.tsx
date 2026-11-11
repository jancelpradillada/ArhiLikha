import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState, useRef, useEffect } from 'react';
import DashboardLayout from '@/Layouts/DashboardLayout';
import {
    ShoppingBag,
    Package,
    Clock,
    Truck,
    CheckCircle2,
    XCircle,
    Search,
    ExternalLink,
    MessageCircle,
    FileText,
    ArrowRight,
    RotateCcw,
    AlertCircle,
    ChevronRight,
    Store,
    Calendar,
    CreditCard
} from 'lucide-react';

interface PurchaseItem {
    id: number;
    product_id: number;
    product_name: string;
    product_price: number | string;
    quantity: number;
    line_total: number | string;
    selected_variants?: Record<string, string> | null;
    product?: {
        id: number;
        name: string;
        image_path: string | null;
        listing_type: string;
        is_price_variable: boolean;
    } | null;
}

interface PurchaseOrder {
    id: number;
    token: string;
    invoice_number: string | null;
    seller_user_id: number;
    customer_name: string;
    customer_email: string;
    customer_phone: string | null;
    shipping_address: string | null;
    payment_method: 'online' | 'cod';
    payment_status: 'pending' | 'paid' | 'refunded' | 'cancelled';
    payment_reference: string | null;
    order_status: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'completed' | 'cancelled';
    subtotal: number | string;
    discount_amount: number | string;
    total: number | string;
    created_at: string;
    items: PurchaseItem[];
    seller?: {
        id: number;
        name: string;
        username: string;
        email: string;
        profile_data?: {
            avatar?: string;
            tagline?: string;
        };
    } | null;
}

interface PurchasesProps {
    purchases: {
        data: PurchaseOrder[];
        links: any[];
        current_page: number;
        last_page: number;
        total: number;
    };
    activeTab: string;
    tabCounts: {
        all: number;
        to_pay: number;
        to_ship: number;
        to_receive: number;
        completed: number;
        cancelled: number;
    };
    filters: {
        tab?: string;
        search?: string;
    };
}

const TABS = [
    { key: 'all', label: 'All', icon: ShoppingBag },
    { key: 'to_pay', label: 'To Pay', icon: Clock },
    { key: 'to_ship', label: 'To Ship', icon: Package },
    { key: 'to_receive', label: 'To Receive', icon: Truck },
    { key: 'completed', label: 'Completed', icon: CheckCircle2 },
    { key: 'cancelled', label: 'Cancelled', icon: XCircle },
];

export default function Purchases({ purchases, activeTab = 'all', tabCounts, filters }: PurchasesProps) {
    const [search, setSearch] = useState(filters.search || '');
    const [cancellingOrder, setCancellingOrder] = useState<PurchaseOrder | null>(null);
    const [isSubmittingCancel, setIsSubmittingCancel] = useState(false);

    const tabsContainerRef = useRef<HTMLDivElement>(null);
    const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

    const scrollTabToCenter = (tabKey: string) => {
        const tabEl = tabRefs.current[tabKey];
        const container = tabsContainerRef.current;
        if (tabEl && container) {
            const scrollLeft = tabEl.offsetLeft - (container.clientWidth / 2) + (tabEl.clientWidth / 2);
            container.scrollTo({ left: Math.max(0, scrollLeft), behavior: 'smooth' });
        }
    };

    useEffect(() => {
        scrollTabToCenter(activeTab);
    }, [activeTab]);

    const handleTabChange = (tabKey: string) => {
        scrollTabToCenter(tabKey);
        router.get(
            route('purchases.index'),
            { tab: tabKey, search: search.trim() || undefined },
            { preserveState: true, replace: true }
        );
    };

    const handleSearchSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        router.get(
            route('purchases.index'),
            { tab: activeTab, search: search.trim() || undefined },
            { preserveState: true, replace: true }
        );
    };

    const handleBuyAgain = (order: PurchaseOrder) => {
        if (!order.seller?.username) return;
        
        // Repopulate cart for this store in local storage
        const cartKey = `cart_${order.seller.username}`;
        const cartItems = order.items.map(item => ({
            id: item.product_id,
            name: item.product_name,
            price: Number(item.product_price),
            quantity: item.quantity,
            selected_variants: item.selected_variants || undefined,
            image_path: item.product?.image_path,
            listing_type: item.product?.listing_type || 'product',
            is_price_variable: item.product?.is_price_variable || false,
        }));

        localStorage.setItem(cartKey, JSON.stringify(cartItems));
        window.location.href = `/p/${order.seller.username}/store`;
    };

    const confirmCancelOrder = () => {
        if (!cancellingOrder) return;
        setIsSubmittingCancel(true);

        router.post(
            route('purchases.cancel', cancellingOrder.id),
            {},
            {
                preserveScroll: true,
                onFinish: () => {
                    setIsSubmittingCancel(false);
                    setCancellingOrder(null);
                },
            }
        );
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'pending':
                return {
                    label: 'Pending Confirmation',
                    classes: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
                };
            case 'confirmed':
                return {
                    label: 'Confirmed',
                    classes: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
                };
            case 'processing':
                return {
                    label: 'Processing Order',
                    classes: 'bg-[#D4AF5A]/15 text-[#D4AF5A] border-[#D4AF5A]/30',
                };
            case 'shipped':
                return {
                    label: 'Shipped / In Transit',
                    classes: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
                };
            case 'completed':
                return {
                    label: 'Completed',
                    classes: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
                };
            case 'cancelled':
                return {
                    label: 'Cancelled',
                    classes: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
                };
            default:
                return {
                    label: status,
                    classes: 't-bg-card t-text-secondary t-border',
                };
        }
    };

    return (
        <DashboardLayout title="My Purchases">
            <Head title="My Purchases — ArhiLikha" />

            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Header Title */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                    <div>
                        <h1 className="text-2xl sm:text-3xl font-black t-text-primary tracking-tight flex items-center gap-3">
                            <ShoppingBag className="w-8 h-8 text-[#D4AF5A]" />
                            My Purchases
                        </h1>
                        <p className="text-sm t-text-secondary mt-1">
                            Track the real-time status of items you ordered across any ArhiLikha store.
                        </p>
                    </div>

                    {/* Search Bar */}
                    <form onSubmit={handleSearchSubmit} className="relative w-full sm:w-80">
                        <input
                            type="text"
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            placeholder="Search orders, items, or stores..."
                            className="w-full t-bg-canvas border t-border rounded-xl pl-10 pr-4 py-2.5 text-sm t-text-primary placeholder-[var(--text-muted)] focus:outline-none focus:border-[#D4AF5A] focus:ring-1 focus:ring-[#D4AF5A] transition-all"
                        />
                        <Search className="w-4 h-4 t-text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                    </form>
                </div>

                {/* Shopee-style Status Tabs */}
                <div 
                    ref={tabsContainerRef}
                    className="t-bg-surface/90 border t-border rounded-2xl p-1.5 mb-6 backdrop-blur-xl shadow-lg flex overflow-x-auto scrollbar-none gap-1 scroll-smooth no-scrollbar"
                    style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
                >
                    {TABS.map(tab => {
                        const Icon = tab.icon;
                        const count = tabCounts[tab.key as keyof typeof tabCounts] || 0;
                        const isActive = activeTab === tab.key;

                        return (
                            <button
                                key={tab.key}
                                ref={el => { tabRefs.current[tab.key] = el; }}
                                onClick={() => handleTabChange(tab.key)}
                                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm whitespace-nowrap transition-all flex-shrink-0 sm:flex-1 justify-center ${
                                    isActive
                                        ? 'bg-[#D4AF5A] text-[#0D0D0F] shadow-md shadow-[#D4AF5A]/20'
                                        : 't-text-secondary hover:t-text-primary t-hover-bg-card'
                                }`}
                            >
                                <Icon className={`w-4 h-4 ${isActive ? 'text-[#0D0D0F]' : 't-text-muted'}`} />
                                <span>{tab.label}</span>
                                {count > 0 && (
                                    <span
                                        className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                                            isActive
                                                ? 't-bg-canvas/20 text-[#0D0D0F]'
                                                : 't-bg-elevated t-text-secondary'
                                        }`}
                                    >
                                        {count}
                                    </span>
                                )}
                            </button>
                        );
                    })}
                </div>

                {/* Purchases Order List */}
                {purchases.data.length === 0 ? (
                    <div className="t-bg-surface/80 border border-dashed t-border rounded-3xl p-12 text-center my-8">
                        <div className="w-16 h-16 rounded-2xl bg-[#D4AF5A]/10 text-[#D4AF5A] border border-[#D4AF5A]/20 flex items-center justify-center mx-auto mb-4">
                            <ShoppingBag className="w-8 h-8" />
                        </div>
                        <h3 className="text-lg font-bold t-text-primary mb-2">No orders found</h3>
                        <p className="text-sm t-text-secondary max-w-md mx-auto mb-6">
                            {search
                                ? `No purchases matched "${search}" in this category.`
                                : activeTab === 'all'
                                ? "You haven't placed any orders from stores yet."
                                : `You don't have any orders under the "${TABS.find(t => t.key === activeTab)?.label}" tab.`}
                        </p>
                        {search ? (
                            <button
                                onClick={() => { setSearch(''); handleTabChange('all'); }}
                                className="px-5 py-2.5 rounded-xl t-bg-card text-[#D4AF5A] t-hover-bg-elevated border t-border hover:border-[#D4AF5A]/40 text-sm font-bold transition-all"
                            >
                                Clear Search Filter
                            </button>
                        ) : (
                            <Link
                                href="/dashboard"
                                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#D4AF5A] hover:bg-[#F4D58D] text-[#0D0D0F] text-sm font-black transition-all shadow-lg shadow-[#D4AF5A]/20"
                            >
                                Back to Dashboard <ArrowRight className="w-4 h-4" />
                            </Link>
                        )}
                    </div>
                ) : (
                    <div className="space-y-6">
                        {purchases.data.map(order => {
                            const statusInfo = getStatusBadge(order.order_status);
                            const canCancel = ['pending', 'confirmed'].includes(order.order_status);
                            const isPaid = order.payment_status === 'paid';
                            const orderTotal = Number(order.total);

                            return (
                                <div
                                    key={order.id}
                                    className="t-bg-surface/90 border t-border rounded-2xl overflow-hidden shadow-xl hover:border-[#D4AF5A]/40 transition-all"
                                >
                                    {/* Order Card Header: Store Info & Status */}
                                    <div className="p-4 sm:px-6 t-bg-card/60 border-b t-border flex flex-wrap items-center justify-between gap-3">
                                        <div className="flex items-center gap-3">
                                            {order.seller?.profile_data?.avatar ? (
                                                <img
                                                    src={order.seller.profile_data.avatar}
                                                    alt={order.seller.name}
                                                    className="w-8 h-8 rounded-full object-cover border t-border"
                                                />
                                            ) : (
                                                <div className="w-8 h-8 rounded-full t-bg-card text-[#D4AF5A] flex items-center justify-center font-bold text-xs border t-border">
                                                    <Store className="w-4 h-4" />
                                                </div>
                                            )}

                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <Link
                                                        href={order.seller?.username ? `/p/${order.seller.username}/store` : '#'}
                                                        className="font-bold text-sm t-text-primary hover:text-[#D4AF5A] transition-colors flex items-center gap-1"
                                                    >
                                                        {order.seller?.name || 'Store'}
                                                        <ExternalLink className="w-3 h-3 opacity-60" />
                                                    </Link>
                                                    {order.seller?.username && (
                                                        <span className="text-xs t-text-secondary">
                                                            @{order.seller.username}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>

                                        {/* Status Pill */}
                                        <div className="flex items-center gap-2">
                                            <span className={`px-3 py-1 rounded-full text-xs font-black border ${statusInfo.classes}`}>
                                                {statusInfo.label}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Order Items Body */}
                                    <div className="p-4 sm:p-6 divide-y divide-[var(--border-primary)]/60">
                                        {order.items.map(item => (
                                            <div key={item.id} className="py-3.5 first:pt-0 last:pb-0 flex items-start sm:items-center justify-between gap-4">
                                                <div className="flex items-center gap-3.5 min-w-0">
                                                    {item.product?.image_path ? (
                                                        <img
                                                            src={`/storage/${item.product.image_path}`}
                                                            alt={item.product_name}
                                                            className="w-14 h-14 rounded-xl object-cover border t-border shrink-0 t-bg-canvas"
                                                        />
                                                    ) : (
                                                        <div className="w-14 h-14 rounded-xl t-bg-canvas border t-border flex items-center justify-center t-text-muted shrink-0">
                                                            <Package className="w-6 h-6" />
                                                        </div>
                                                    )}

                                                    <div className="min-w-0">
                                                        <h4 className="font-bold text-sm t-text-primary truncate">
                                                            {item.product_name}
                                                        </h4>
                                                        
                                                        {/* Selected Variant Combinations */}
                                                        {item.selected_variants && Object.keys(item.selected_variants).length > 0 && (
                                                            <div className="flex flex-wrap gap-1 mt-1">
                                                                {Object.entries(item.selected_variants).map(([k, v]) => (
                                                                    <span key={k} className="text-[10px] font-semibold t-bg-card text-[#D4AF5A] border t-border px-1.5 py-0.5 rounded-md">
                                                                        {k}: {v}
                                                                    </span>
                                                                ))}
                                                            </div>
                                                        )}

                                                        <div className="text-xs t-text-muted mt-1">
                                                            Qty: x{item.quantity}
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="text-right shrink-0">
                                                    <div className="font-black text-sm t-text-primary">
                                                        ₱{Number(item.line_total).toLocaleString()}
                                                    </div>
                                                    <div className="text-[11px] t-text-muted">
                                                        ₱{Number(item.product_price).toLocaleString()} each
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>

                                    {/* Order Card Footer */}
                                    <div className="p-4 sm:px-6 t-bg-card/60 border-t t-border flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                        {/* Order Meta Info */}
                                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs t-text-secondary">
                                            <span className="flex items-center gap-1.5">
                                                <Calendar className="w-3.5 h-3.5 t-text-muted" />
                                                {new Date(order.created_at).toLocaleDateString(undefined, {
                                                    year: 'numeric',
                                                    month: 'short',
                                                    day: 'numeric',
                                                })}
                                            </span>

                                            <span className="flex items-center gap-1.5">
                                                <CreditCard className="w-3.5 h-3.5 t-text-muted" />
                                                {order.payment_method === 'cod' ? 'Cash on Delivery' : 'Online Payment'}
                                                <span className={`ml-1 font-bold ${isPaid ? 'text-emerald-400' : 'text-amber-400'}`}>
                                                    ({isPaid ? 'Paid' : 'Unpaid'})
                                                </span>
                                            </span>

                                            {order.invoice_number && (
                                                <span className="t-text-muted">
                                                    Invoice: {order.invoice_number}
                                                </span>
                                            )}
                                        </div>

                                        {/* Financial Summary & Actions */}
                                        <div className="flex flex-wrap items-center justify-between sm:justify-end gap-4">
                                            <div className="text-right">
                                                <span className="text-xs t-text-secondary mr-2">Order Total:</span>
                                                <span className="text-lg font-black text-[#D4AF5A]">
                                                    ₱{orderTotal.toLocaleString()}
                                                </span>
                                            </div>

                                            <div className="flex items-center gap-2">
                                                {/* Cancel Order Button */}
                                                {canCancel && (
                                                    <button
                                                        type="button"
                                                        onClick={() => setCancellingOrder(order)}
                                                        className="px-3.5 py-2 rounded-xl text-xs font-bold border border-rose-500/30 text-rose-400 hover:bg-rose-500/10 transition-colors"
                                                    >
                                                        Cancel Order
                                                    </button>
                                                )}

                                                {/* Download Invoice PDF */}
                                                {order.invoice_number && order.seller?.username && (
                                                    <a
                                                        href={`/p/${order.seller.username}/store/order/${order.token}/invoice-pdf`}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        className="px-3 py-2 rounded-xl text-xs font-bold t-bg-card t-hover-bg-elevated t-text-secondary hover:t-text-primary border t-border flex items-center gap-1.5 transition-colors"
                                                        title="Download Invoice PDF"
                                                    >
                                                        <FileText className="w-3.5 h-3.5 text-[#D4AF5A]" />
                                                        Invoice
                                                    </a>
                                                )}

                                                {/* Buy Again Button */}
                                                {order.seller?.username && (
                                                    <button
                                                        type="button"
                                                        onClick={() => handleBuyAgain(order)}
                                                        className="px-4 py-2 rounded-xl text-xs font-bold bg-[#D4AF5A] hover:bg-[#F4D58D] text-[#0D0D0F] flex items-center gap-1.5 transition-all shadow-md shadow-[#D4AF5A]/20"
                                                    >
                                                        <RotateCcw className="w-3.5 h-3.5" />
                                                        Buy Again
                                                    </button>
                                                )}

                                                {/* View Receipt / Order Details */}
                                                {order.seller?.username && (
                                                    <a
                                                        href={`/p/${order.seller.username}/store/order/${order.token}`}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        className="px-3.5 py-2 rounded-xl text-xs font-bold t-bg-card t-hover-bg-elevated t-text-primary border t-border flex items-center gap-1 transition-colors"
                                                    >
                                                        Receipt <ChevronRight className="w-3.5 h-3.5" />
                                                    </a>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}

                        {/* Pagination Links */}
                        {purchases.links && purchases.links.length > 3 && (
                            <div className="flex justify-center gap-1.5 pt-4">
                                {purchases.links.map((link, idx) => (
                                    <Link
                                        key={idx}
                                        href={link.url || '#'}
                                        dangerouslySetInnerHTML={{ __html: link.label }}
                                        className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all ${
                                            link.active
                                                ? 'bg-[#D4AF5A] text-[#0D0D0F] border-[#D4AF5A] shadow-md shadow-[#D4AF5A]/20 font-black'
                                                : link.url
                                                ? 't-bg-card t-border t-text-secondary hover:t-text-primary t-hover-bg-elevated'
                                                : 'bg-transparent border-transparent t-text-muted/40 cursor-not-allowed'
                                        }`}
                                    />
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Cancel Order Confirmation Modal */}
            {cancellingOrder && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
                    <div className="t-bg-surface border t-border rounded-2xl max-w-md w-full p-6 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
                        <div className="w-12 h-12 rounded-xl bg-rose-500/15 text-rose-400 flex items-center justify-center mb-4">
                            <AlertCircle className="w-6 h-6" />
                        </div>

                        <h3 className="text-lg font-black t-text-primary mb-2">Cancel Order #{cancellingOrder.id}?</h3>
                        <p className="text-sm t-text-secondary mb-6 leading-relaxed">
                            Are you sure you want to cancel this order from <span className="font-bold t-text-primary">{cancellingOrder.seller?.name}</span>? Reserved stock will be returned to the store inventory.
                        </p>

                        <div className="flex items-center justify-end gap-3">
                            <button
                                type="button"
                                disabled={isSubmittingCancel}
                                onClick={() => setCancellingOrder(null)}
                                className="px-4 py-2.5 rounded-xl text-sm font-bold t-text-secondary hover:t-text-primary t-hover-bg-card border border-transparent transition-colors"
                            >
                                Never Mind
                            </button>
                            <button
                                type="button"
                                disabled={isSubmittingCancel}
                                onClick={confirmCancelOrder}
                                className="px-5 py-2.5 rounded-xl text-sm font-black bg-rose-600 hover:bg-rose-500 t-text-primary transition-all shadow-lg shadow-rose-600/30 disabled:opacity-50"
                            >
                                {isSubmittingCancel ? 'Cancelling...' : 'Yes, Cancel Order'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </DashboardLayout>
    );
}
