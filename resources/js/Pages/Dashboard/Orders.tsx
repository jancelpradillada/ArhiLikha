import { Head } from '@inertiajs/react';
import DashboardLayout from '@/Layouts/DashboardLayout';
import EmptyState from '@/Components/EmptyState';
import { useState, useRef, useEffect } from 'react';
import { router } from '@inertiajs/react';
import { ShoppingCart, User, Printer, Search, X, CheckCircle2, Clock, Ban, ExternalLink, ArrowRight, FileText } from 'lucide-react';
import { useTheme } from '@/Contexts/ThemeContext';

export default function Orders({ orders }: any) {
    const { resolvedTheme } = useTheme();
    const isDark = resolvedTheme === 'dark';

    const [selectedOrder, setSelectedOrder] = useState<any | null>(null);
    const [editableItems, setEditableItems] = useState<any[]>([]);
    const [taxAmount, setTaxAmount] = useState<number>(0);
    const [discountAmount, setDiscountAmount] = useState<number>(0);
    const [statusFilter, setStatusFilter] = useState<'pending_ongoing' | 'all' | 'completed' | 'cancelled'>('pending_ongoing');
    const [search, setSearch] = useState('');

    const filterContainerRef = useRef<HTMLDivElement>(null);
    const filterRefs = useRef<Record<string, HTMLButtonElement | null>>({});

    const scrollFilterToCenter = (filterKey: string) => {
        const pillEl = filterRefs.current[filterKey];
        const container = filterContainerRef.current;
        if (pillEl && container) {
            const scrollLeft = pillEl.offsetLeft - (container.clientWidth / 2) + (pillEl.clientWidth / 2);
            container.scrollTo({ left: Math.max(0, scrollLeft), behavior: 'smooth' });
        }
    };

    useEffect(() => {
        scrollFilterToCenter(statusFilter);
    }, [statusFilter]);

    const filteredOrders = (orders || []).filter((order: any) => {
        const query = search.toLowerCase().trim();
        const matchesSearch = !query ||
            (order.customer_name && order.customer_name.toLowerCase().includes(query)) ||
            (order.customer_email && order.customer_email.toLowerCase().includes(query)) ||
            (order.customer_phone && order.customer_phone.toLowerCase().includes(query)) ||
            (order.id && String(order.id).includes(query)) ||
            (order.invoice_number && order.invoice_number.toLowerCase().includes(query));

        if (!matchesSearch) return false;
        if (statusFilter === 'pending_ongoing') {
            return order.order_status !== 'completed' && order.order_status !== 'cancelled';
        }
        if (statusFilter === 'completed') return order.order_status === 'completed';
        if (statusFilter === 'cancelled') return order.order_status === 'cancelled';
        return true;
    });

    const countPendingOngoing = (orders || []).filter((o: any) => o.order_status !== 'completed' && o.order_status !== 'cancelled').length;
    const countCompleted = (orders || []).filter((o: any) => o.order_status === 'completed').length;
    const countCancelled = (orders || []).filter((o: any) => o.order_status === 'cancelled').length;

    const handleSelectOrder = (order: any) => {
        setSelectedOrder(order);
        if (order) {
            setEditableItems(order.items?.map((i: any) => ({ ...i })) || []);
            setTaxAmount(Number(order.tax_amount || 0));
            setDiscountAmount(Number(order.discount_amount || 0));
        }
    };

    const updateStatus = (order: any, field: string, value: string) => {
        router.patch(`/dashboard/orders/${order.id}`, { [field]: value }, {
            preserveScroll: true,
            onSuccess: () => {
                if (selectedOrder?.id === order.id) {
                    setSelectedOrder({ ...selectedOrder, [field]: value });
                }
            }
        });
    };

    const savePricing = () => {
        if (!selectedOrder) return;
        router.patch(`/dashboard/orders/${selectedOrder.id}/items`, {
            items: editableItems,
            tax_amount: taxAmount,
            discount_amount: discountAmount,
        }, {
            preserveScroll: true,
            onSuccess: () => {
                const updatedOrder = orders.find((o: any) => o.id === selectedOrder.id);
                if (updatedOrder) handleSelectOrder(updatedOrder);
            }
        });
    };

    const issueInvoice = () => {
        if (!selectedOrder) return;
        if (confirm("Are you sure you want to issue an invoice? This will lock the pricing and email the customer.")) {
            router.post(`/dashboard/orders/${selectedOrder.id}/invoice`, {}, {
                preserveScroll: true,
                onSuccess: () => {
                    const updatedOrder = orders.find((o: any) => o.id === selectedOrder.id);
                    if (updatedOrder) handleSelectOrder(updatedOrder);
                }
            });
        }
    };

    const getStatusStyle = (status: string) => {
        switch (status) {
            case 'paid':
            case 'confirmed':
            case 'completed':
                return {
                    bg: isDark ? 'rgba(16, 185, 129, 0.12)' : 'rgba(5, 150, 105, 0.08)',
                    color: isDark ? '#34d399' : '#059669',
                    border: `1px solid ${isDark ? 'rgba(16, 185, 129, 0.3)' : 'rgba(5, 150, 105, 0.25)'}`,
                };
            case 'pending':
            case 'processing':
            case 'shipped':
                return {
                    bg: isDark ? 'rgba(212, 175, 90, 0.12)' : 'rgba(201, 162, 39, 0.1)',
                    color: isDark ? '#D4AF5A' : '#9E781E',
                    border: `1px solid ${isDark ? 'rgba(212, 175, 90, 0.3)' : 'rgba(201, 162, 39, 0.25)'}`,
                };
            case 'cancelled':
                return {
                    bg: isDark ? 'rgba(239, 68, 68, 0.12)' : 'rgba(220, 38, 38, 0.08)',
                    color: isDark ? '#f87171' : '#dc2626',
                    border: `1px solid ${isDark ? 'rgba(239, 68, 68, 0.3)' : 'rgba(220, 38, 38, 0.25)'}`,
                };
            default:
                return {
                    bg: isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(0, 0, 0, 0.04)',
                    color: isDark ? '#B5B1A8' : '#5F5D57',
                    border: `1px solid ${isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.08)'}`,
                };
        }
    };

    return (
        <DashboardLayout title="Store Orders">
            <Head title="Store Orders — ArhiLikha" />
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800;900&display=swap');
                * { font-family: 'Outfit', sans-serif; box-sizing: border-box; }
                .status-badge {
                    padding: 4px 10px;
                    border-radius: 99px;
                    font-size: 11px;
                    font-weight: 800;
                    text-transform: uppercase;
                    letter-spacing: 0.06em;
                    display: inline-flex;
                    align-items: center;
                    gap: 4px;
                }

                .orders-layout-container {
                    display: flex;
                    gap: 24px;
                    max-width: 1040px;
                    margin: 0 auto;
                    align-items: flex-start;
                }
                .orders-details-panel {
                    width: 420px;
                    flex-shrink: 0;
                }

                .status-pill {
                    padding: 8px 16px;
                    border-radius: 99px;
                    font-size: 13px;
                    font-weight: 700;
                    cursor: pointer;
                    transition: all 0.2s ease;
                    white-space: nowrap;
                    font-family: inherit;
                    display: inline-flex;
                    align-items: center;
                    gap: 6px;
                }
                .status-pill.active {
                    background: linear-gradient(135deg, #D4AF5A 0%, #C9A227 100%);
                    color: #0D0D0F;
                    border: 1px solid #D4AF5A;
                    box-shadow: 0 2px 10px rgba(212, 175, 90, 0.25);
                    font-weight: 800;
                }
                .status-pill:not(.active) {
                    background: ${isDark ? '#151518' : '#FFFFFF'};
                    border: 1px solid ${isDark ? '#2A2A2F' : '#E5E0D8'};
                    color: ${isDark ? '#B5B1A8' : '#5F5D57'};
                }
                .status-pill:not(.active):hover {
                    background: ${isDark ? '#1B1B1F' : '#F5F3EE'};
                    color: ${isDark ? '#F8F7F2' : '#17171A'};
                }

                @media (max-width: 960px) {
                    .orders-layout-container {
                        flex-direction: column !important;
                    }
                    .orders-details-panel {
                        display: none;
                    }
                    .orders-details-panel.modal-active {
                        display: flex;
                        position: fixed !important;
                        top: 0; left: 0; right: 0; bottom: 0;
                        z-index: 1000;
                        background: rgba(0, 0, 0, 0.75);
                        backdrop-filter: blur(8px);
                        margin: 0 !important;
                        align-items: center;
                        justify-content: center;
                        padding: 16px;
                    }
                    .orders-details-panel.modal-active > div {
                        position: relative !important;
                        top: 0 !important;
                        width: 100%;
                        max-width: 480px;
                        max-height: 90dvh;
                        overflow-y: auto;
                        background: ${isDark ? '#151518' : '#FFFFFF'} !important;
                        border: 1px solid ${isDark ? '#2A2A2F' : '#E5E0D8'} !important;
                        border-radius: 24px !important;
                        box-shadow: ${isDark ? '0 25px 60px rgba(0, 0, 0, 0.6)' : '0 25px 60px rgba(0, 0, 0, 0.15)'} !important;
                    }
                }
            `}</style>

            <div className="orders-layout-container">
                <div style={{ flex: 1, minWidth: 0, width: '100%' }}>
                    {/* Header */}
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                        <div>
                            <h2 style={{ fontSize: '24px', fontWeight: 800, margin: '0 0 4px 0', color: isDark ? '#F8F7F2' : '#17171A' }}>
                                Store Orders
                            </h2>
                            <p style={{ color: isDark ? '#B5B1A8' : '#5F5D57', margin: 0, fontSize: '14px', lineHeight: 1.5 }}>
                                Manage customer purchases, update fulfillment, and issue invoices.
                            </p>
                        </div>
                        <div className="relative w-full sm:w-72">
                            <Search
                                style={{
                                    position: 'absolute',
                                    left: '14px',
                                    top: '50%',
                                    transform: 'translateY(-50%)',
                                    width: '15px',
                                    height: '15px',
                                    color: search ? (isDark ? '#D4AF5A' : '#C9A227') : (isDark ? '#7E7A72' : '#9E9A92'),
                                    transition: 'color 0.2s',
                                    pointerEvents: 'none',
                                }}
                            />
                            <input
                                type="text"
                                placeholder="Search customer, order #..."
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                                style={{
                                    width: '100%',
                                    padding: '10px 38px 10px 38px',
                                    background: isDark ? '#151518' : '#FFFFFF',
                                    border: search
                                        ? `1px solid ${isDark ? '#D4AF5A' : '#C9A227'}`
                                        : `1px solid ${isDark ? '#2A2A2F' : '#E5E0D8'}`,
                                    borderRadius: '12px',
                                    color: isDark ? '#F8F7F2' : '#17171A',
                                    fontSize: '13px',
                                    outline: 'none',
                                    boxShadow: search
                                        ? (isDark ? '0 0 0 3px rgba(212,175,90,0.15)' : '0 0 0 3px rgba(201,162,39,0.15)')
                                        : 'none',
                                    transition: 'border-color 0.2s, box-shadow 0.2s',
                                }}
                            />
                            {search && (
                                <button
                                    onClick={() => setSearch('')}
                                    style={{
                                        position: 'absolute',
                                        right: '12px',
                                        top: '50%',
                                        transform: 'translateY(-50%)',
                                        background: isDark ? 'rgba(255,255,255,0.1)' : '#ECE9E0',
                                        border: 'none',
                                        color: isDark ? '#B5B1A8' : '#5F5D57',
                                        width: '20px',
                                        height: '20px',
                                        borderRadius: '50%',
                                        cursor: 'pointer',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                    }}
                                    aria-label="Clear search"
                                >
                                    <X style={{ width: '12px', height: '12px' }} />
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Filter Pills */}
                    <div 
                        ref={filterContainerRef}
                        className="flex gap-2 pb-2 mb-6 overflow-x-auto scrollbar-none scroll-smooth no-scrollbar"
                        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
                    >
                        <button
                            ref={el => { filterRefs.current['pending_ongoing'] = el; }}
                            className={`status-pill flex-shrink-0 ${statusFilter === 'pending_ongoing' ? 'active' : ''}`}
                            onClick={() => {
                                setStatusFilter('pending_ongoing');
                                scrollFilterToCenter('pending_ongoing');
                            }}
                        >
                            Pending / Ongoing ({countPendingOngoing})
                        </button>
                        <button
                            ref={el => { filterRefs.current['all'] = el; }}
                            className={`status-pill flex-shrink-0 ${statusFilter === 'all' ? 'active' : ''}`}
                            onClick={() => {
                                setStatusFilter('all');
                                scrollFilterToCenter('all');
                            }}
                        >
                            All ({orders.length})
                        </button>
                        <button
                            ref={el => { filterRefs.current['completed'] = el; }}
                            className={`status-pill flex-shrink-0 ${statusFilter === 'completed' ? 'active' : ''}`}
                            onClick={() => {
                                setStatusFilter('completed');
                                scrollFilterToCenter('completed');
                            }}
                        >
                            Completed ({countCompleted})
                        </button>
                        <button
                            ref={el => { filterRefs.current['cancelled'] = el; }}
                            className={`status-pill flex-shrink-0 ${statusFilter === 'cancelled' ? 'active' : ''}`}
                            onClick={() => {
                                setStatusFilter('cancelled');
                                scrollFilterToCenter('cancelled');
                            }}
                        >
                            Cancelled ({countCancelled})
                        </button>
                    </div>

                    {/* Orders List / Empty States */}
                    {orders.length === 0 ? (
                        <EmptyState
                            icon={<ShoppingCart className="inline-block w-6 h-6" />}
                            title="No store orders yet"
                            description="When customers place orders or request quotes from your digital storefront, order details will appear here."
                        />
                    ) : filteredOrders.length === 0 ? (
                        <div
                            style={{
                                textAlign: 'center',
                                padding: '48px 20px',
                                background: isDark ? '#151518' : '#FFFFFF',
                                border: `1px solid ${isDark ? '#2A2A2F' : '#E5E0D8'}`,
                                borderRadius: '20px',
                                color: isDark ? '#B5B1A8' : '#5F5D57',
                            }}
                        >
                            <Search style={{ width: '36px', height: '36px', margin: '0 auto 12px', opacity: 0.35 }} />
                            <div style={{ fontWeight: 700, fontSize: '15px', color: isDark ? '#F8F7F2' : '#17171A', marginBottom: '4px' }}>
                                No matching orders
                            </div>
                            <div style={{ fontSize: '13px' }}>
                                Try adjusting your search keyword or selected status filter.
                            </div>
                        </div>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            {filteredOrders.map((order: any) => {
                                const isSelected = selectedOrder?.id === order.id;
                                const paymentStyle = getStatusStyle(order.payment_status);
                                const orderStatusStyle = getStatusStyle(order.order_status);

                                return (
                                    <div
                                        key={order.id}
                                        onClick={() => handleSelectOrder(order)}
                                        style={{
                                            background: isSelected
                                                ? (isDark ? '#1C1C22' : '#F9F7F2')
                                                : (isDark ? '#151518' : '#FFFFFF'),
                                            border: isSelected
                                                ? `1px solid ${isDark ? '#D4AF5A' : '#C9A227'}`
                                                : `1px solid ${isDark ? '#2A2A2F' : '#E5E0D8'}`,
                                            borderRadius: '16px',
                                            padding: '18px 20px',
                                            cursor: 'pointer',
                                            transition: 'all 0.2s ease',
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            alignItems: 'center',
                                            flexWrap: 'wrap',
                                            gap: '12px',
                                            boxShadow: isSelected
                                                ? (isDark ? '0 4px 20px rgba(212,175,90,0.15)' : '0 4px 16px rgba(201,162,39,0.12)')
                                                : (isDark ? '0 4px 16px rgba(0,0,0,0.2)' : '0 2px 10px rgba(0,0,0,0.03)'),
                                        }}
                                    >
                                        <div>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px', flexWrap: 'wrap' }}>
                                                <span style={{ fontWeight: 800, fontSize: '15px', color: isDark ? '#F8F7F2' : '#17171A' }}>
                                                    #{String(order.id).padStart(5, '0')}
                                                </span>
                                                <span
                                                    className="status-badge"
                                                    style={{
                                                        background: paymentStyle.bg,
                                                        color: paymentStyle.color,
                                                        border: paymentStyle.border,
                                                    }}
                                                >
                                                    {order.payment_status}
                                                </span>
                                                <span
                                                    className="status-badge"
                                                    style={{
                                                        background: orderStatusStyle.bg,
                                                        color: orderStatusStyle.color,
                                                        border: orderStatusStyle.border,
                                                    }}
                                                >
                                                    {order.order_status}
                                                </span>
                                            </div>
                                            <div style={{ fontSize: '13px', color: isDark ? '#B5B1A8' : '#5F5D57' }}>
                                                <strong style={{ color: isDark ? '#F8F7F2' : '#17171A' }}>{order.customer_name}</strong> · {new Date(order.created_at).toLocaleDateString()}
                                                {order.seller && (
                                                    <span style={{ marginLeft: '8px', padding: '2px 8px', background: isDark ? '#2A2A2F' : '#EAE6DC', color: isDark ? '#F8F7F2' : '#17171A', borderRadius: '4px', fontSize: '11px', fontWeight: 600 }}>
                                                        <User className="inline-block w-3.5 h-3.5 mr-1 align-text-bottom" /> {order.seller.name.split(' ')[0]}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                        <div style={{ textAlign: 'right' }}>
                                            <div
                                                style={{
                                                    fontWeight: 900,
                                                    fontSize: '16px',
                                                    color: Number(order.total) === 0 && order.items?.some((i: any) => i.is_price_variable)
                                                        ? (isDark ? '#D4AF5A' : '#9E781E')
                                                        : (isDark ? '#D4AF5A' : '#9E781E'),
                                                    marginBottom: '4px',
                                                }}
                                            >
                                                {Number(order.total) === 0 && order.items?.some((i: any) => i.is_price_variable)
                                                    ? 'Quote Request'
                                                    : `₱${Number(order.total).toLocaleString()}`}
                                            </div>
                                            <div style={{ fontSize: '11px', color: isDark ? '#7E7A72' : '#8A867E', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 600 }}>
                                                {order.payment_method}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* ── DETAILS PANEL (Desktop Sticky + Mobile Modal) ──────────────────────────── */}
                <div className={`orders-details-panel ${selectedOrder ? 'modal-active' : ''}`}>
                    {selectedOrder ? (
                        <div
                            style={{
                                position: 'sticky',
                                top: '24px',
                                background: isDark ? '#151518' : '#FFFFFF',
                                border: `1px solid ${isDark ? '#2A2A2F' : '#E5E0D8'}`,
                                borderRadius: '24px',
                                padding: '24px',
                                boxShadow: isDark ? '0 10px 30px rgba(0,0,0,0.3)' : '0 4px 20px rgba(0,0,0,0.06)',
                            }}
                        >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                                <h3 style={{ fontSize: '18px', fontWeight: 800, margin: 0, color: isDark ? '#F8F7F2' : '#17171A' }}>
                                    Order #{String(selectedOrder.id).padStart(5, '0')}
                                </h3>
                                <button
                                    onClick={() => handleSelectOrder(null)}
                                    style={{
                                        background: isDark ? '#1B1B1F' : '#F5F3EE',
                                        border: `1px solid ${isDark ? '#2A2A2F' : '#D8D3C8'}`,
                                        color: isDark ? '#F8F7F2' : '#17171A',
                                        borderRadius: '50%',
                                        width: '32px',
                                        height: '32px',
                                        cursor: 'pointer',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        transition: 'all 0.15s',
                                    }}
                                    aria-label="Close details"
                                >
                                    ✕
                                </button>
                            </div>

                            {selectedOrder.seller && (
                                <div style={{ marginBottom: '20px' }}>
                                    <div style={{ fontSize: '11px', fontWeight: 700, color: isDark ? '#7E7A72' : '#8A867E', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '6px' }}>
                                        Referred By
                                    </div>
                                    <div style={{ fontSize: '14px', fontWeight: 600, color: isDark ? '#F8F7F2' : '#17171A' }}>
                                        {selectedOrder.seller.name}
                                    </div>
                                </div>
                            )}

                            <div style={{ marginBottom: '20px' }}>
                                <div style={{ fontSize: '11px', fontWeight: 700, color: isDark ? '#7E7A72' : '#8A867E', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '6px' }}>
                                    Customer
                                </div>
                                <div style={{ fontSize: '14px', fontWeight: 700, color: isDark ? '#F8F7F2' : '#17171A' }}>
                                    {selectedOrder.customer_name}
                                </div>
                                <div style={{ fontSize: '13px', color: isDark ? '#B5B1A8' : '#5F5D57' }}>
                                    {selectedOrder.customer_email}
                                </div>
                                {selectedOrder.customer_phone && (
                                    <div style={{ fontSize: '13px', color: isDark ? '#B5B1A8' : '#5F5D57' }}>
                                        {selectedOrder.customer_phone}
                                    </div>
                                )}
                            </div>

                            {selectedOrder.shipping_address && (
                                <div style={{ marginBottom: '20px' }}>
                                    <div style={{ fontSize: '11px', fontWeight: 700, color: isDark ? '#7E7A72' : '#8A867E', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '6px' }}>
                                        Shipping Address
                                    </div>
                                    <div style={{ fontSize: '13px', color: isDark ? '#F8F7F2' : '#17171A', background: isDark ? '#1B1B1F' : '#F8F6F1', border: `1px solid ${isDark ? '#2A2A2F' : '#E5E0D8'}`, borderRadius: '12px', padding: '12px', lineHeight: 1.5 }}>
                                        {selectedOrder.shipping_address}
                                    </div>
                                </div>
                            )}

                            {/* Items Purchased */}
                            <div style={{ marginBottom: '20px', borderTop: `1px solid ${isDark ? '#2A2A2F' : '#E5E0D8'}`, paddingTop: '16px' }}>
                                <div style={{ fontSize: '11px', fontWeight: 700, color: isDark ? '#7E7A72' : '#8A867E', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '12px' }}>
                                    Order Items
                                </div>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                    {editableItems?.map((item: any, index: number) => (
                                        <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', alignItems: 'center' }}>
                                            <div style={{ flex: 1, paddingRight: '8px' }}>
                                                <div style={{ fontWeight: 600, color: isDark ? '#F8F7F2' : '#17171A' }}>{item.product_name}</div>
                                                {item.is_price_variable && !selectedOrder.invoice_number ? (
                                                    <div style={{ display: 'flex', gap: '8px', marginTop: '6px' }}>
                                                        <input
                                                            type="number"
                                                            min="1"
                                                            value={item.quantity}
                                                            onChange={(e) => {
                                                                const newItems = [...editableItems];
                                                                newItems[index].quantity = Number(e.target.value);
                                                                setEditableItems(newItems);
                                                            }}
                                                            style={{
                                                                width: '60px',
                                                                background: isDark ? '#1B1B1F' : '#F8F6F1',
                                                                border: `1px solid ${isDark ? '#2A2A2F' : '#D8D3C8'}`,
                                                                color: isDark ? '#F8F7F2' : '#17171A',
                                                                borderRadius: '8px',
                                                                padding: '6px 8px',
                                                                fontSize: '12px',
                                                                outline: 'none',
                                                            }}
                                                        />
                                                        <input
                                                            type="number"
                                                            min="0"
                                                            step="0.01"
                                                            value={item.product_price}
                                                            onChange={(e) => {
                                                                const newItems = [...editableItems];
                                                                newItems[index].product_price = Number(e.target.value);
                                                                setEditableItems(newItems);
                                                            }}
                                                            style={{
                                                                width: '90px',
                                                                background: isDark ? '#1B1B1F' : '#F8F6F1',
                                                                border: `1px solid ${isDark ? '#2A2A2F' : '#D8D3C8'}`,
                                                                color: isDark ? '#F8F7F2' : '#17171A',
                                                                borderRadius: '8px',
                                                                padding: '6px 8px',
                                                                fontSize: '12px',
                                                                outline: 'none',
                                                            }}
                                                            placeholder="Price"
                                                        />
                                                    </div>
                                                ) : (
                                                    <div style={{ color: isDark ? '#B5B1A8' : '#5F5D57', fontSize: '12px' }}>Qty: {item.quantity}</div>
                                                )}
                                            </div>
                                            <div style={{ fontWeight: 800, color: isDark ? '#D4AF5A' : '#9E781E', textAlign: 'right' }}>
                                                {item.is_price_variable && !selectedOrder.invoice_number ? (
                                                    `₱${Number(item.product_price * item.quantity).toLocaleString()}`
                                                ) : (
                                                    item.is_price_variable && !item.product_price ? 'Quote' : `₱${Number(item.product_price * item.quantity).toLocaleString()}`
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                {!selectedOrder.invoice_number && editableItems.some((i: any) => i.is_price_variable) && (
                                    <div style={{ display: 'flex', gap: '12px', marginTop: '16px', borderTop: `1px solid ${isDark ? '#2A2A2F' : '#E5E0D8'}`, paddingTop: '16px' }}>
                                        <div style={{ flex: 1 }}>
                                            <label style={{ fontSize: '10px', textTransform: 'uppercase', color: isDark ? '#7E7A72' : '#8A867E', fontWeight: 700 }}>Tax Amt (₱)</label>
                                            <input
                                                type="number"
                                                min="0"
                                                step="0.01"
                                                value={taxAmount}
                                                onChange={(e) => setTaxAmount(Number(e.target.value))}
                                                style={{ width: '100%', background: isDark ? '#1B1B1F' : '#F8F6F1', border: `1px solid ${isDark ? '#2A2A2F' : '#D8D3C8'}`, color: isDark ? '#F8F7F2' : '#17171A', borderRadius: '8px', padding: '6px 8px', fontSize: '12px', marginTop: '4px', outline: 'none' }}
                                            />
                                        </div>
                                        <div style={{ flex: 1 }}>
                                            <label style={{ fontSize: '10px', textTransform: 'uppercase', color: isDark ? '#7E7A72' : '#8A867E', fontWeight: 700 }}>Discount (₱)</label>
                                            <input
                                                type="number"
                                                min="0"
                                                step="0.01"
                                                value={discountAmount}
                                                onChange={(e) => setDiscountAmount(Number(e.target.value))}
                                                style={{ width: '100%', background: isDark ? '#1B1B1F' : '#F8F6F1', border: `1px solid ${isDark ? '#2A2A2F' : '#D8D3C8'}`, color: isDark ? '#F8F7F2' : '#17171A', borderRadius: '8px', padding: '6px 8px', fontSize: '12px', marginTop: '4px', outline: 'none' }}
                                            />
                                        </div>
                                    </div>
                                )}

                                {!selectedOrder.invoice_number && editableItems.some((i: any) => i.is_price_variable) && (
                                    <button
                                        onClick={savePricing}
                                        style={{
                                            width: '100%',
                                            padding: '10px',
                                            background: isDark ? '#1B1B1F' : '#F5F3EE',
                                            border: `1px solid ${isDark ? '#2A2A2F' : '#D8D3C8'}`,
                                            color: isDark ? '#F8F7F2' : '#17171A',
                                            borderRadius: '8px',
                                            fontSize: '12px',
                                            fontWeight: 700,
                                            marginTop: '12px',
                                            cursor: 'pointer',
                                            transition: 'all 0.15s',
                                        }}
                                    >
                                        Save Updated Pricing
                                    </button>
                                )}

                                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '16px', paddingTop: '12px', borderTop: `1px dashed ${isDark ? '#2A2A2F' : '#D8D3C8'}`, fontWeight: 800, fontSize: '15px' }}>
                                    <span style={{ color: isDark ? '#F8F7F2' : '#17171A' }}>Total:</span>
                                    <span style={{ color: isDark ? '#D4AF5A' : '#9E781E', fontSize: '17px' }}>
                                        ₱{Number(selectedOrder.total).toLocaleString()}
                                    </span>
                                </div>
                            </div>

                            {/* Payment Proof Image if exists */}
                            {selectedOrder.payment_proof_path && (
                                <div style={{ marginBottom: '20px' }}>
                                    <div style={{ fontSize: '11px', fontWeight: 700, color: isDark ? '#7E7A72' : '#8A867E', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '8px' }}>
                                        Payment Receipt
                                    </div>
                                    <a
                                        href={`/storage/${selectedOrder.payment_proof_path}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        style={{
                                            display: 'block',
                                            borderRadius: '12px',
                                            overflow: 'hidden',
                                            border: `1px solid ${isDark ? '#2A2A2F' : '#E5E0D8'}`,
                                            background: isDark ? '#1B1B1F' : '#F8F6F1',
                                        }}
                                    >
                                        <img src={`/storage/${selectedOrder.payment_proof_path}`} alt="Receipt" style={{ width: '100%', maxHeight: '180px', objectFit: 'cover' }} />
                                    </a>
                                </div>
                            )}

                            {/* Management Actions */}
                            <div style={{ borderTop: `1px solid ${isDark ? '#2A2A2F' : '#E5E0D8'}`, paddingTop: '18px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
                                <div>
                                    <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: isDark ? '#7E7A72' : '#8A867E', textTransform: 'uppercase', marginBottom: '6px' }}>
                                        Payment Status
                                    </label>
                                    <select
                                        value={selectedOrder.payment_status}
                                        onChange={(e) => updateStatus(selectedOrder, 'payment_status', e.target.value)}
                                        style={{
                                            width: '100%',
                                            background: isDark ? '#1B1B1F' : '#F8F6F1',
                                            border: `1px solid ${isDark ? '#2A2A2F' : '#D8D3C8'}`,
                                            color: isDark ? '#F8F7F2' : '#17171A',
                                            borderRadius: '10px',
                                            padding: '10px 14px',
                                            fontSize: '13px',
                                            outline: 'none',
                                            cursor: 'pointer',
                                        }}
                                    >
                                        <option value="pending" style={{ background: isDark ? '#1B1B1F' : '#FFFFFF', color: isDark ? '#F8F7F2' : '#17171A' }}>Pending</option>
                                        <option value="paid" style={{ background: isDark ? '#1B1B1F' : '#FFFFFF', color: isDark ? '#F8F7F2' : '#17171A' }}>Paid</option>
                                        <option value="cancelled" style={{ background: isDark ? '#1B1B1F' : '#FFFFFF', color: isDark ? '#F8F7F2' : '#17171A' }}>Cancelled</option>
                                    </select>
                                </div>

                                <div>
                                    <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: isDark ? '#7E7A72' : '#8A867E', textTransform: 'uppercase', marginBottom: '6px' }}>
                                        Order Fulfillment
                                    </label>
                                    <select
                                        value={selectedOrder.order_status}
                                        onChange={(e) => updateStatus(selectedOrder, 'order_status', e.target.value)}
                                        style={{
                                            width: '100%',
                                            background: isDark ? '#1B1B1F' : '#F8F6F1',
                                            border: `1px solid ${isDark ? '#2A2A2F' : '#D8D3C8'}`,
                                            color: isDark ? '#F8F7F2' : '#17171A',
                                            borderRadius: '10px',
                                            padding: '10px 14px',
                                            fontSize: '13px',
                                            outline: 'none',
                                            cursor: 'pointer',
                                        }}
                                    >
                                        <option value="pending" style={{ background: isDark ? '#1B1B1F' : '#FFFFFF', color: isDark ? '#F8F7F2' : '#17171A' }}>Pending Processing</option>
                                        <option value="confirmed" style={{ background: isDark ? '#1B1B1F' : '#FFFFFF', color: isDark ? '#F8F7F2' : '#17171A' }}>Confirmed</option>
                                        <option value="processing" style={{ background: isDark ? '#1B1B1F' : '#FFFFFF', color: isDark ? '#F8F7F2' : '#17171A' }}>Processing</option>
                                        <option value="shipped" style={{ background: isDark ? '#1B1B1F' : '#FFFFFF', color: isDark ? '#F8F7F2' : '#17171A' }}>Shipped</option>
                                        <option value="completed" style={{ background: isDark ? '#1B1B1F' : '#FFFFFF', color: isDark ? '#F8F7F2' : '#17171A' }}>Completed / Fulfilled</option>
                                        <option value="cancelled" style={{ background: isDark ? '#1B1B1F' : '#FFFFFF', color: isDark ? '#F8F7F2' : '#17171A' }}>Cancelled</option>
                                    </select>
                                </div>

                                {selectedOrder.invoice_number ? (
                                    <div style={{ background: isDark ? 'rgba(16, 185, 129, 0.12)' : 'rgba(5, 150, 105, 0.08)', border: `1px solid ${isDark ? 'rgba(16, 185, 129, 0.28)' : 'rgba(5, 150, 105, 0.2)'}`, padding: '14px', borderRadius: '12px', marginTop: '4px' }}>
                                        <div style={{ fontSize: '11px', fontWeight: 800, color: isDark ? '#34d399' : '#059669', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '4px' }}>
                                            Invoice Issued
                                        </div>
                                        <div style={{ fontSize: '14px', fontWeight: 700, color: isDark ? '#F8F7F2' : '#17171A' }}>
                                            {selectedOrder.invoice_number}
                                        </div>
                                        <a
                                            href={`/p/${selectedOrder.seller?.username || 'store'}/store/order/${selectedOrder.token}/invoice-pdf`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            style={{
                                                display: 'inline-flex',
                                                alignItems: 'center',
                                                gap: '6px',
                                                marginTop: '8px',
                                                fontSize: '12px',
                                                fontWeight: 700,
                                                color: isDark ? '#34d399' : '#059669',
                                                textDecoration: 'underline',
                                            }}
                                        >
                                            <FileText style={{ width: '14px', height: '14px' }} /> Download PDF
                                        </a>
                                    </div>
                                ) : (
                                    <button
                                        onClick={issueInvoice}
                                        style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            gap: '8px',
                                            width: '100%',
                                            background: 'linear-gradient(135deg, #D4AF5A 0%, #C9A227 100%)',
                                            color: '#0D0D0F',
                                            fontWeight: 800,
                                            fontSize: '13px',
                                            padding: '12px 16px',
                                            borderRadius: '12px',
                                            border: 'none',
                                            marginTop: '6px',
                                            boxShadow: '0 4px 16px rgba(212, 175, 90, 0.25)',
                                            cursor: 'pointer',
                                            transition: 'all 0.15s',
                                        }}
                                    >
                                        <Printer style={{ width: '16px', height: '16px' }} /> Generate & Issue Invoice
                                    </button>
                                )}

                                <a
                                    href={`/p/${selectedOrder.seller?.username || 'store'}/store/order/${selectedOrder.token}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        gap: '6px',
                                        textAlign: 'center',
                                        background: isDark ? '#1B1B1F' : '#F5F3EE',
                                        border: `1px solid ${isDark ? '#2A2A2F' : '#D8D3C8'}`,
                                        color: isDark ? '#F8F7F2' : '#17171A',
                                        fontWeight: 700,
                                        fontSize: '13px',
                                        padding: '11px 16px',
                                        borderRadius: '12px',
                                        textDecoration: 'none',
                                        transition: 'all 0.15s',
                                    }}
                                >
                                    <span>Customer Confirmation Link</span>
                                    <ExternalLink style={{ width: '14px', height: '14px', opacity: 0.7 }} />
                                </a>
                            </div>
                        </div>
                    ) : (
                        <div
                            style={{
                                background: isDark ? '#151518' : '#FFFFFF',
                                border: `1px dashed ${isDark ? '#2A2A2F' : '#E5E0D8'}`,
                                borderRadius: '24px',
                                padding: '36px 24px',
                                textAlign: 'center',
                                color: isDark ? '#7E7A72' : '#8A867E',
                                fontSize: '13px',
                            }}
                        >
                            <ShoppingCart style={{ width: '32px', height: '32px', margin: '0 auto 12px', opacity: 0.3 }} />
                            <div style={{ fontWeight: 600, marginBottom: '4px', color: isDark ? '#F8F7F2' : '#17171A' }}>No Order Selected</div>
                            <div>Select an order from the list to view customer details and manage status.</div>
                        </div>
                    )}
                </div>
            </div>
        </DashboardLayout>
    );
}
