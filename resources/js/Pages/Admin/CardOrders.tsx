import { Head, router, useForm } from '@inertiajs/react';
import DashboardLayout from '@/Layouts/DashboardLayout';
import { useState } from 'react';

interface CardOrdersProps {
    orders: any;
    users?: any[];
    designs?: any[];
}

export default function CardOrders({ orders, users = [], designs = [] }: CardOrdersProps) {
    const [submittingId, setSubmittingId] = useState<number | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const { data, setData, post, processing, errors, reset } = useForm({
        user_id: '',
        nfc_design_id: '',
        shipping_name: '',
        shipping_address: '',
        contact_number: '',
        status: 'completed',
        payment_status: 'paid',
        amount: '0',
        payment_method: 'manual'
    });

    const handleUpdate = (id: number, status: string, payment_status: string) => {
        if (!confirm(`Are you sure you want to update this order?`)) return;
        
        setSubmittingId(id);
        router.patch(`/admin/card-orders/${id}`, { status, payment_status }, {
            onFinish: () => setSubmittingId(null),
            onError: (errors) => {
                alert('Error updating status: ' + JSON.stringify(errors));
                console.error(errors);
            }
        });
    };

    const submitManualOrder = (e: React.FormEvent) => {
        e.preventDefault();
        post('/admin/card-orders', {
            onSuccess: () => {
                setIsModalOpen(false);
                reset();
                alert('Manual order created successfully!');
            }
        });
    };

    const inputStyle = {
        background: 'rgba(0,0,0,0.3)',
        border: '1px solid rgba(255,255,255,0.1)',
        color: 'white',
        padding: '10px 14px',
        borderRadius: '8px',
        width: '100%',
        fontSize: '14px',
        outline: 'none',
    };

    const labelStyle = {
        display: 'block',
        fontSize: '13px',
        fontWeight: 600,
        marginBottom: '6px',
        color: 'rgba(255,255,255,0.7)'
    };

    return (
        <DashboardLayout title="Card Orders CRM">
            <Head title="Admin Card Orders — ArhiLikha" />

            {/* Manual Order Modal */}
            {isModalOpen && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(4px)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
                    <div style={{ background: '#1e1b4b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '20px', width: '100%', maxWidth: '600px', maxHeight: '90vh', overflowY: 'auto' }}>
                        <div style={{ padding: '24px', borderBottom: '1px solid rgba(255,255,255,0.1)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <h3 style={{ margin: 0, fontSize: '20px', fontWeight: 800 }}>Create Manual Order</h3>
                            <button onClick={() => setIsModalOpen(false)} style={{ background: 'none', border: 'none', color: 'white', fontSize: '24px', cursor: 'pointer' }}>×</button>
                        </div>
                        <div style={{ padding: '24px' }}>
                            <form onSubmit={submitManualOrder} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                                
                                <div>
                                    <label style={labelStyle}>Target User</label>
                                    <select style={inputStyle} value={data.user_id} onChange={e => setData('user_id', e.target.value)} required>
                                        <option value="">-- Select a User --</option>
                                        {users.map(u => (
                                            <option key={u.id} value={u.id}>{u.name} ({u.email}) - {u.system_role}</option>
                                        ))}
                                    </select>
                                    {errors.user_id && <div style={{ color: '#ef4444', fontSize: '12px', marginTop: '4px' }}>{errors.user_id}</div>}
                                </div>

                                <div>
                                    <label style={labelStyle}>NFC Design</label>
                                    <select style={inputStyle} value={data.nfc_design_id} onChange={e => {
                                        const designId = e.target.value;
                                        setData('nfc_design_id', designId);
                                        // Auto-set price if they select a design
                                        if (designId) {
                                            const selected = designs.find(d => d.id.toString() === designId);
                                            if (selected) setData('amount', selected.price);
                                        }
                                    }}>
                                        <option value="">-- No Design (Standard) --</option>
                                        {designs.map(d => (
                                            <option key={d.id} value={d.id}>{d.name} (PHP {d.price})</option>
                                        ))}
                                    </select>
                                </div>

                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                                    <div>
                                        <label style={labelStyle}>Shipping Name</label>
                                        <input style={inputStyle} type="text" value={data.shipping_name} onChange={e => setData('shipping_name', e.target.value)} required />
                                    </div>
                                    <div>
                                        <label style={labelStyle}>Contact Number</label>
                                        <input style={inputStyle} type="text" value={data.contact_number} onChange={e => setData('contact_number', e.target.value)} required />
                                    </div>
                                </div>

                                <div>
                                    <label style={labelStyle}>Shipping Address</label>
                                    <textarea style={{ ...inputStyle, minHeight: '80px', resize: 'vertical' }} value={data.shipping_address} onChange={e => setData('shipping_address', e.target.value)} required />
                                </div>

                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                                    <div>
                                        <label style={labelStyle}>Amount (PHP)</label>
                                        <input style={inputStyle} type="number" step="0.01" value={data.amount} onChange={e => setData('amount', e.target.value)} required />
                                    </div>
                                    <div>
                                        <label style={labelStyle}>Payment Method</label>
                                        <input style={inputStyle} type="text" value={data.payment_method} onChange={e => setData('payment_method', e.target.value)} />
                                    </div>
                                </div>

                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                                    <div>
                                        <label style={labelStyle}>Order Status</label>
                                        <select style={inputStyle} value={data.status} onChange={e => setData('status', e.target.value)}>
                                            <option value="pending" style={{ color: 'black' }}>Pending</option>
                                            <option value="processing" style={{ color: 'black' }}>Processing</option>
                                            <option value="shipped" style={{ color: 'black' }}>Shipped</option>
                                            <option value="completed" style={{ color: 'black' }}>Completed</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label style={labelStyle}>Payment Status</label>
                                        <select style={inputStyle} value={data.payment_status} onChange={e => setData('payment_status', e.target.value)}>
                                            <option value="pending" style={{ color: 'black' }}>Pending</option>
                                            <option value="paid" style={{ color: 'black' }}>Paid</option>
                                            <option value="failed" style={{ color: 'black' }}>Failed</option>
                                        </select>
                                    </div>
                                </div>

                                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '12px' }}>
                                    <button type="button" onClick={() => setIsModalOpen(false)} style={{ padding: '10px 20px', background: 'rgba(255,255,255,0.1)', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 600, cursor: 'pointer' }}>Cancel</button>
                                    <button type="submit" disabled={processing} style={{ padding: '10px 20px', background: '#7c3aed', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 600, cursor: processing ? 'not-allowed' : 'pointer' }}>{processing ? 'Saving...' : 'Create Order'}</button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}

            <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                    <h2 style={{ fontSize: '24px', fontWeight: 800, margin: 0 }}>Physical Card Orders</h2>
                    <button 
                        onClick={() => setIsModalOpen(true)} 
                        style={{ padding: '10px 20px', background: 'linear-gradient(90deg, #7c3aed, #db2777)', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}
                    >
                        <span>+</span> Add Manual Order
                    </button>
                </div>

                <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '16px', overflow: 'hidden' }}>
                    <table className="responsive-table" style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '14px' }}>
                        <thead>
                            <tr style={{ background: 'rgba(255,255,255,0.05)', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                                <th style={{ padding: '16px', fontWeight: 600, color: 'rgba(255,255,255,0.5)' }}>User / Contact</th>
                                <th style={{ padding: '16px', fontWeight: 600, color: 'rgba(255,255,255,0.5)' }}>Design / Payment</th>
                                <th style={{ padding: '16px', fontWeight: 600, color: 'rgba(255,255,255,0.5)' }}>Shipping Details</th>
                                <th style={{ padding: '16px', fontWeight: 600, color: 'rgba(255,255,255,0.5)' }}>Order Status</th>
                                <th style={{ padding: '16px', fontWeight: 600, color: 'rgba(255,255,255,0.5)' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {orders.data.length === 0 ? (
                                <tr>
                                    <td colSpan={5} style={{ padding: '32px', textAlign: 'center', color: 'rgba(255,255,255,0.4)' }}>
                                        No card orders found.
                                    </td>
                                </tr>
                            ) : (
                                orders.data.map((order: any) => (
                                    <tr key={order.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                        <td data-label="User / Contact" style={{ padding: '16px' }}>
                                            <div style={{ fontWeight: 600, color: 'white' }}>{order.user?.name || 'Deleted User'}</div>
                                            <div style={{ fontSize: '12px', color: '#a78bfa', marginTop: '2px' }}>@{order.user?.username}</div>
                                            <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)', marginTop: '4px' }}>{order.contact_number}</div>
                                        </td>
                                        <td data-label="Design / Payment" style={{ padding: '16px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                            <div style={{ fontWeight: 600 }}>{order.nfc_design?.name || 'Standard Card'}</div>
                                            <div style={{ color: '#34d399', fontSize: '12px', fontWeight: 600 }}>PHP {order.amount}</div>
                                            <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.6)', marginTop: '4px' }}>
                                                Payment: <strong style={{ color: order.payment_status === 'paid' ? '#34d399' : '#f59e0b' }}>{order.payment_status.toUpperCase()}</strong> ({order.payment_method})
                                            </div>
                                            {order.payment_proof_path && (
                                                <a href={order.payment_proof_path} target="_blank" rel="noreferrer" style={{ display: 'inline-block', marginTop: '6px', fontSize: '11px', color: '#60a5fa', textDecoration: 'none' }}>
                                                    View Receipt ↗
                                                </a>
                                            )}
                                        </td>
                                        <td data-label="Shipping Details" style={{ padding: '16px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                            <div style={{ fontWeight: 600, fontSize: '13px' }}>{order.shipping_name}</div>
                                            <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.6)', whiteSpace: 'pre-line' }}>{order.shipping_address}</div>
                                            <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)', marginTop: '4px' }}>{new Date(order.created_at).toLocaleDateString()}</div>
                                        </td>
                                        <td data-label="Order Status" style={{ padding: '16px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                            <div style={{ display: 'inline-block', padding: '4px 10px', borderRadius: '6px', fontSize: '12px', fontWeight: 700, 
                                                background: order.status === 'completed' || order.status === 'shipped' ? 'rgba(5,150,105,0.2)' : 
                                                          order.status === 'processing' ? 'rgba(59,130,246,0.2)' : 'rgba(255,255,255,0.1)',
                                                color: order.status === 'completed' || order.status === 'shipped' ? '#34d399' : 
                                                       order.status === 'processing' ? '#60a5fa' : 'white'
                                            }}>
                                                {order.status.toUpperCase()}
                                            </div>
                                        </td>
                                        <td data-label="Actions" style={{ padding: '16px' }}>
                                            <select 
                                                value={order.payment_status}
                                                onChange={e => handleUpdate(order.id, order.status, e.target.value)}
                                                disabled={submittingId === order.id}
                                                style={{ background: 'rgba(0,0,0,0.3)', color: 'white', border: '1px solid rgba(255,255,255,0.1)', padding: '6px 10px', borderRadius: '6px', fontSize: '12px', outline: 'none', marginBottom: '8px', display: 'block', width: '100%' }}
                                            >
                                                <option value="pending">Payment: Pending</option>
                                                <option value="paid">Payment: Paid</option>
                                                <option value="failed">Payment: Failed</option>
                                            </select>

                                            <select 
                                                value={order.status}
                                                onChange={e => handleUpdate(order.id, e.target.value, order.payment_status)}
                                                disabled={submittingId === order.id}
                                                style={{ background: 'rgba(0,0,0,0.3)', color: 'white', border: '1px solid rgba(255,255,255,0.1)', padding: '6px 10px', borderRadius: '6px', fontSize: '12px', outline: 'none', display: 'block', width: '100%' }}
                                            >
                                                <option value="pending" style={{ color: 'black' }}>Pending</option>
                                                <option value="processing" style={{ color: 'black' }}>Processing</option>
                                                <option value="shipped" style={{ color: 'black' }}>Shipped</option>
                                                <option value="completed" style={{ color: 'black' }}>Completed</option>
                                                <option value="cancelled" style={{ color: 'black' }}>Cancelled</option>
                                            </select>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </DashboardLayout>
    );
}
