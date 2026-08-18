import { Head, useForm } from '@inertiajs/react';
import DashboardLayout from '@/Layouts/DashboardLayout';
import EmptyState from '@/Components/EmptyState';
import { useState } from 'react';
import { router } from '@inertiajs/react';
import { ShoppingCart, User, Printer } from 'lucide-react';

export default function Orders({ orders }: any) {
    const [selectedOrder, setSelectedOrder] = useState<any | null>(null);
    const [editableItems, setEditableItems] = useState<any[]>([]);
    const [taxAmount, setTaxAmount] = useState<number>(0);
    const [discountAmount, setDiscountAmount] = useState<number>(0);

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

    return (
        <DashboardLayout title="Store Orders">
            <Head title="Store Orders — ArhiLikha" />
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;600;700;800&display=swap');
                * { font-family: 'Outfit', sans-serif; box-sizing: border-box; }
                .status-badge { padding: 4px 10px; border-radius: 99px; font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.1em; }
                .status-pending { background: rgba(245,158,11,0.15); color: #fcd34d; border: 1px solid rgba(245,158,11,0.3); }
                .status-paid { background: rgba(16,185,129,0.15); color: #34d399; border: 1px solid rgba(16,185,129,0.3); }
                .status-completed { background: rgba(139,92,246,0.15); color: #a78bfa; border: 1px solid rgba(139,92,246,0.3); }
                .status-cancelled { background: rgba(239,68,68,0.15); color: #f87171; border: 1px solid rgba(239,68,68,0.3); }

                .orders-layout-container {
                    display: flex;
                    gap: 24px;
                    max-width: 1000px;
                    margin: 0 auto;
                }
                .orders-details-panel {
                    width: 400px;
                    flex-shrink: 0;
                }

                @media (max-width: 900px) {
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
                        max-width: 420px;
                        max-height: 90vh;
                        overflow-y: auto;
                        background: #0f111a !important; /* Dark solid bg similar to image */
                        border: 1px solid rgba(255,255,255,0.1) !important;
                        box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
                    }
                }
            `}</style>

            <div className="orders-layout-container">
                <div style={{ flex: 1 }}>
                    <div style={{ marginBottom: '28px' }}>
                        <h2 style={{ fontSize: '24px', fontWeight: 800, margin: '0 0 6px 0' }}>Store Orders</h2>
                        <p style={{ color: 'rgba(255,255,255,0.5)', margin: 0 }}>Manage customer purchases and bookings.</p>
                    </div>

                    {orders.length === 0 ? (
                        <EmptyState
                            icon={<ShoppingCart className="inline-block w-5 h-5 mr-1 align-text-bottom" />}
                            title="No store orders yet"
                            description="When customers place orders or request quotes from your digital storefront, order details will appear here."
                        />
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            {orders.map((order: any) => (
                                <div key={order.id} 
                                    onClick={() => handleSelectOrder(order)}
                                    style={{ background: selectedOrder?.id === order.id ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.02)', border: selectedOrder?.id === order.id ? '1px solid rgba(255,255,255,0.2)' : '1px solid rgba(255,255,255,0.07)', borderRadius: '16px', padding: '16px 20px', cursor: 'pointer', transition: 'all 0.2s', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                                    
                                    <div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '6px', flexWrap: 'wrap' }}>
                                            <span style={{ fontWeight: 800, fontSize: '15px' }}>#{String(order.id).padStart(5, '0')}</span>
                                            <span className={`status-badge status-${order.payment_status}`}>{order.payment_status}</span>
                                            <span className={`status-badge status-${order.order_status === 'completed' ? 'completed' : order.order_status === 'cancelled' ? 'cancelled' : 'pending'}`}>{order.order_status}</span>
                                        </div>
                                        <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.6)' }}>
                                            {order.customer_name} • {new Date(order.created_at).toLocaleDateString()}
                                            {order.seller && (
                                                <span style={{ marginLeft: '8px', padding: '2px 6px', background: 'rgba(255,255,255,0.1)', borderRadius: '4px', fontSize: "11px", fontWeight: 600 }}>
                                                    <User className="inline-block w-5 h-5 mr-1 align-text-bottom" /> {order.seller.name.split(' ')[0]}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                    <div style={{ textAlign: 'right' }}>
                                        <div style={{ fontWeight: 900, fontSize: '16px', color: Number(order.total) === 0 && order.items?.some((i:any) => i.is_price_variable) ? '#a78bfa' : '#34d399', marginBottom: '4px' }}>
                                            {Number(order.total) === 0 && order.items?.some((i:any) => i.is_price_variable) ? 'Quote Request' : `₱${Number(order.total).toLocaleString()}`}
                                        </div>
                                        <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>{order.payment_method}</div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* ── DETAILS PANEL ──────────────────────────────────────────── */}
                <div className={`orders-details-panel ${selectedOrder ? 'modal-active' : ''}`}>
                    {selectedOrder ? (
                        <div style={{ position: 'sticky', top: '24px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '24px', padding: '24px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                                <h3 style={{ fontSize: '18px', fontWeight: 800, margin: 0 }}>Order #{String(selectedOrder.id).padStart(5, '0')}</h3>
                                <button onClick={() => handleSelectOrder(null)} style={{ background: 'rgba(255,255,255,0.1)', border: 'none', color: 'white', borderRadius: '50%', width: '28px', height: '28px', cursor: 'pointer' }}>✕</button>
                            </div>

                            {selectedOrder.seller && (
                                <div style={{ marginBottom: '24px' }}>
                                    <div style={{ fontSize: '11px', fontWeight: 700, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '8px' }}>Referred By</div>
                                    <div style={{ fontSize: '14px', fontWeight: 600 }}>{selectedOrder.seller.name}</div>
                                </div>
                            )}

                            <div style={{ marginBottom: '24px' }}>
                                <div style={{ fontSize: '11px', fontWeight: 700, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '8px' }}>Customer</div>
                                <div style={{ fontSize: '14px', fontWeight: 600 }}>{selectedOrder.customer_name}</div>
                                <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.6)' }}>{selectedOrder.customer_email}</div>
                                {selectedOrder.customer_phone && <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.6)' }}>{selectedOrder.customer_phone}</div>}
                            </div>

                            {selectedOrder.shipping_address && (
                                <div style={{ marginBottom: '24px' }}>
                                    <div style={{ fontSize: '11px', fontWeight: 700, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '8px' }}>Shipping Address</div>
                                    <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.8)', lineHeight: 1.5 }}>{selectedOrder.shipping_address}</div>
                                </div>
                            )}

                            {/* Items Purchased */}
                            <div style={{ marginBottom: '24px', borderTop: '1px solid rgba(255,255,255,0.07)', paddingTop: '20px' }}>
                                <div style={{ fontSize: '11px', fontWeight: 700, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '12px' }}>Order Items</div>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                    {editableItems?.map((item: any, index: number) => (
                                        <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', alignItems: 'center' }}>
                                            <div>
                                                <div style={{ fontWeight: 600 }}>{item.product_name}</div>
                                                {item.is_price_variable && !selectedOrder.invoice_number ? (
                                                    <div style={{ display: 'flex', gap: '8px', marginTop: '4px' }}>
                                                        <input type="number" min="1" value={item.quantity} onChange={(e) => {
                                                            const newItems = [...editableItems];
                                                            newItems[index].quantity = Number(e.target.value);
                                                            setEditableItems(newItems);
                                                        }} style={{ width: '60px', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', color: 'white', borderRadius: '4px', padding: '4px 8px', fontSize: '12px' }} />
                                                        <input type="number" min="0" step="0.01" value={item.product_price} onChange={(e) => {
                                                            const newItems = [...editableItems];
                                                            newItems[index].product_price = Number(e.target.value);
                                                            setEditableItems(newItems);
                                                        }} style={{ width: '80px', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', color: 'white', borderRadius: '4px', padding: '4px 8px', fontSize: '12px' }} placeholder="Price" />
                                                    </div>
                                                ) : (
                                                    <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '12px' }}>Qty: {item.quantity}</div>
                                                )}
                                            </div>
                                            <div style={{ fontWeight: 700 }}>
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
                                    <div style={{ display: 'flex', gap: '12px', marginTop: '16px', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '16px' }}>
                                        <div style={{ flex: 1 }}>
                                            <label style={{ fontSize: '10px', textTransform: 'uppercase', color: 'rgba(255,255,255,0.5)', fontWeight: 700 }}>Tax Amt</label>
                                            <input type="number" min="0" step="0.01" value={taxAmount} onChange={(e) => setTaxAmount(Number(e.target.value))} style={{ width: '100%', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', color: 'white', borderRadius: '4px', padding: '4px 8px', fontSize: '12px', marginTop: '4px' }} />
                                        </div>
                                        <div style={{ flex: 1 }}>
                                            <label style={{ fontSize: '10px', textTransform: 'uppercase', color: 'rgba(255,255,255,0.5)', fontWeight: 700 }}>Discount</label>
                                            <input type="number" min="0" step="0.01" value={discountAmount} onChange={(e) => setDiscountAmount(Number(e.target.value))} style={{ width: '100%', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', color: 'white', borderRadius: '4px', padding: '4px 8px', fontSize: '12px', marginTop: '4px' }} />
                                        </div>
                                    </div>
                                )}
                                {!selectedOrder.invoice_number && editableItems.some((i: any) => i.is_price_variable) && (
                                    <button onClick={savePricing} style={{ width: '100%', padding: '8px', background: 'rgba(255,255,255,0.1)', border: 'none', color: 'white', borderRadius: '6px', fontSize: '12px', fontWeight: 600, marginTop: '12px', cursor: 'pointer' }}>
                                        Save Updated Pricing
                                    </button>
                                )}
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '16px', paddingTop: '12px', borderTop: '1px dashed rgba(255,255,255,0.1)', fontWeight: 800, fontSize: '15px' }}>
                                    <span>Total:</span>
                                    <span style={{ color: '#34d399' }}>₱{Number(selectedOrder.total).toLocaleString()}</span>
                                </div>
                            </div>

                            {/* Payment Proof Image if exists */}
                            {selectedOrder.payment_proof_path && (
                                <div style={{ marginBottom: '24px' }}>
                                    <div style={{ fontSize: '11px', fontWeight: 700, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '8px' }}>Payment Receipt</div>
                                    <a href={`/storage/${selectedOrder.payment_proof_path}`} target="_blank" rel="noopener noreferrer" style={{ display: 'block', borderRadius: '12px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.1)' }}>
                                        <img src={`/storage/${selectedOrder.payment_proof_path}`} alt="Receipt" style={{ width: '100%', maxHeight: '180px', objectFit: 'cover' }} />
                                    </a>
                                </div>
                            )}

                            {/* Management Actions */}
                            <div style={{ borderTop: '1px solid rgba(255,255,255,0.07)', paddingTop: '20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                <div>
                                    <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', marginBottom: '6px' }}>Payment Status</label>
                                    <select 
                                        value={selectedOrder.payment_status}
                                        onChange={(e) => updateStatus(selectedOrder, 'payment_status', e.target.value)}
                                        style={{ width: '100%', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', color: 'white', borderRadius: '8px', padding: '8px 12px', fontSize: '13px' }}
                                    >
                                        <option value="pending" style={{ color: 'black' }}>Pending</option>
                                        <option value="paid" style={{ color: 'black' }}>Paid</option>
                                        <option value="cancelled" style={{ color: 'black' }}>Cancelled</option>
                                    </select>
                                </div>

                                <div>
                                    <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', marginBottom: '6px' }}>Order Fulfillment</label>
                                    <select 
                                        value={selectedOrder.order_status}
                                        onChange={(e) => updateStatus(selectedOrder, 'order_status', e.target.value)}
                                        style={{ width: '100%', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', color: 'white', borderRadius: '8px', padding: '8px 12px', fontSize: '13px' }}
                                    >
                                        <option value="pending" style={{ color: 'black' }}>Pending Processing</option>
                                        <option value="confirmed" style={{ color: 'black' }}>Confirmed</option>
                                        <option value="processing" style={{ color: 'black' }}>Processing</option>
                                        <option value="shipped" style={{ color: 'black' }}>Shipped</option>
                                        <option value="completed" style={{ color: 'black' }}>Completed / Fulfilled</option>
                                        <option value="cancelled" style={{ color: 'black' }}>Cancelled</option>
                                    </select>
                                </div>

                                {selectedOrder.invoice_number ? (
                                    <div style={{ background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.2)', padding: '12px', borderRadius: '8px', marginTop: '8px' }}>
                                        <div style={{ fontSize: '11px', fontWeight: 700, color: '#34d399', textTransform: 'uppercase', marginBottom: '4px' }}>Invoice Issued</div>
                                        <div style={{ fontSize: '13px', fontWeight: 600, color: 'white' }}>{selectedOrder.invoice_number}</div>
                                        <a href={`/p/${selectedOrder.seller?.username || 'store'}/store/order/${selectedOrder.token}/invoice-pdf`} target="_blank" rel="noopener noreferrer" style={{ display: 'inline-block', marginTop: '8px', fontSize: '12px', color: '#34d399', textDecoration: 'underline' }}>Download PDF</a>
                                    </div>
                                ) : (
                                    <button onClick={issueInvoice} style={{
                                        display: 'block',
                                        width: '100%',
                                        textAlign: 'center',
                                        background: 'linear-gradient(135deg, #f59e0b, #d97706)',
                                        color: 'white',
                                        fontWeight: 800,
                                        fontSize: '13px',
                                        padding: '10px 16px',
                                        borderRadius: '10px',
                                        border: 'none',
                                        marginTop: '8px',
                                        boxShadow: '0 4px 14px rgba(245, 158, 11, 0.3)',
                                        cursor: 'pointer'
                                    }}>
                                        <Printer className="inline-block w-5 h-5 mr-1 align-text-bottom" /> Generate & Issue Invoice
                                    </button>
                                )}

                                    <a
                                        href={`/p/${selectedOrder.seller?.username || 'store'}/store/order/${selectedOrder.token}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    style={{
                                        display: 'block',
                                        textAlign: 'center',
                                        background: 'linear-gradient(135deg, #10b981, #059669)',
                                        color: 'white',
                                        fontWeight: 800,
                                        fontSize: '13px',
                                        padding: '10px 16px',
                                        borderRadius: '10px',
                                        textDecoration: 'none',
                                        marginTop: '8px',
                                        boxShadow: '0 4px 14px rgba(16,185,129,0.3)',
                                    }}
                                >
                                    View Customer Confirmation Link
                                </a>
                            </div>

                        </div>
                    ) : (
                        <div style={{ background: 'rgba(255,255,255,0.01)', border: '1px dashed rgba(255,255,255,0.06)', borderRadius: '24px', padding: '32px', textAlign: 'center', color: 'rgba(255,255,255,0.3)', fontSize: '13px' }}>
                            Click an order from the list to view customer details and manage status.
                        </div>
                    )}
                </div>
            </div>
        </DashboardLayout>
    );
}
