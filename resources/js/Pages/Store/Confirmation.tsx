import { Head, Link } from '@inertiajs/react';
import { Printer } from 'lucide-react';

export default function Confirmation({ profile, order }: any) {
    return (
        <>
            <Head title={`Order Confirmed — ${profile.name}`} />
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;600;700;800;900&display=swap');
                * { font-family: 'Outfit', sans-serif; box-sizing: border-box; }
                body { background: #030712; color: white; margin: 0; }
                .mesh-bg { background-color: #030712; background-image: radial-gradient(ellipse at 50% 30%, rgba(16,185,129,0.15) 0%, transparent 50%); min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 24px; }
                .card { background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.08); border-radius: 24px; padding: 40px; width: 100%; max-width: 540px; text-align: center; }
                .success-icon { width: 80px; height: 80px; background: linear-gradient(135deg, #10b981, #059669); border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 40px; margin: 0 auto 24px; color: white; box-shadow: 0 12px 32px rgba(16,185,129,0.4); }
                .item-row { display: flex; justify-content: space-between; padding: 12px 0; border-bottom: 1px dashed rgba(255,255,255,0.1); font-size: 14px; text-align: left; }
                .item-row:last-child { border-bottom: none; }
                
                @media print {
                    body { background: white !important; color: black !important; }
                    .mesh-bg { background: white !important; padding: 0 !important; }
                    .card { background: white !important; border: none !important; color: black !important; padding: 0 !important; max-width: 100% !important; }
                    .no-print { display: none !important; }
                    .success-icon { display: none !important; }
                    .print-header { display: block !important; border-bottom: 2px solid #000; padding-bottom: 16px; margin-bottom: 24px; }
                    .item-row { border-bottom-color: #ddd !important; color: black !important; }
                    .item-row span { color: black !important; }
                }
            `}</style>

            <div className="mesh-bg">
                <div className="card">
                    <div className="success-icon no-print">✓</div>
                    
                    <div className="print-header" style={{ display: 'none', textAlign: 'left' }}>
                        <div style={{ fontSize: '24px', fontWeight: 900, textTransform: 'uppercase' }}>ArhiLikha Receipt / Order Confirmation</div>
                        <div style={{ fontSize: '12px', color: '#666' }}>Date: {new Date(order.created_at || Date.now()).toLocaleDateString()}</div>
                    </div>

                    <h1 style={{ fontWeight: 900, fontSize: '28px', margin: '0 0 12px' }}>
                        {Number(order.total) === 0 && order.items?.some((i:any) => i.is_price_variable) ? 'Request Sent!' : 'Order Placed!'}
                    </h1>
                    <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '15px', marginBottom: '32px' }}>
                        {Number(order.total) === 0 && order.items?.some((i:any) => i.is_price_variable) ? 'Inquiry' : 'Order'} #{String(order.id).padStart(6, '0')} has been sent to {profile.name}.
                    </p>

                    <div style={{ background: 'rgba(0,0,0,0.3)', borderRadius: '16px', padding: '20px', marginBottom: '24px' }}>
                        {order.items.map((item: any) => (
                            <div key={item.id} className="item-row">
                                <div>
                                    <span style={{ fontWeight: 700 }}>{item.product_name}</span>
                                    <span style={{ color: 'rgba(255,255,255,0.4)', marginLeft: '8px' }}>x{item.quantity}</span>
                                </div>
                                <div style={{ fontWeight: 700, color: item.is_price_variable ? '#a78bfa' : 'white' }}>
                                    {item.is_price_variable ? 'TBD' : `₱${Number(item.line_total).toLocaleString()}`}
                                </div>
                            </div>
                        ))}
                        <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '16px', marginTop: '16px', borderTop: '1px solid rgba(255,255,255,0.1)', fontSize: '18px', fontWeight: 900 }}>
                            <span>Total Amount</span>
                            <span style={{ color: Number(order.total) === 0 && order.items?.some((i:any) => i.is_price_variable) ? '#a78bfa' : '#34d399' }}>
                                {Number(order.total) === 0 && order.items?.some((i:any) => i.is_price_variable) ? 'TBD (Quote)' : `₱${Number(order.total).toLocaleString()}`}
                            </span>
                        </div>
                    </div>

                    <div style={{ marginBottom: '24px', textAlign: 'left', background: 'rgba(255,255,255,0.02)', padding: '20px', borderRadius: '16px' }}>
                        <div style={{ fontSize: '12px', fontWeight: 700, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '8px' }}>Customer Info</div>
                        <div style={{ fontSize: '14px', lineHeight: 1.6 }}>
                            <strong>Name:</strong> {order.customer_name}<br />
                            <strong>Email:</strong> {order.customer_email}<br />
                            {order.customer_phone && <><strong>Phone:</strong> {order.customer_phone}<br /></>}
                            {order.shipping_address && <><strong>Shipping Address:</strong> {order.shipping_address}<br /></>}
                            <strong>Payment Method:</strong> {order.payment_method === 'cod' ? 'Cash on Delivery' : 'Online Payment'}<br />
                        </div>
                    </div>

                    <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                        <button
                            onClick={() => window.print()}
                            className="no-print"
                            style={{ flex: '1 1 100%', background: 'linear-gradient(135deg, #10b981, #059669)', border: 'none', color: 'white', padding: '14px', borderRadius: '12px', fontWeight: 800, fontSize: '14px', cursor: 'pointer', boxShadow: '0 4px 14px rgba(16,185,129,0.3)' }}
                        >
                            <Printer className="inline-block w-5 h-5 mr-1 align-text-bottom" /> Print Invoice / Save PDF
                        </button>

                        <Link href={`/p/${profile.username}`} className="no-print" style={{ flex: 1, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: 'white', padding: '14px', borderRadius: '12px', textDecoration: 'none', fontWeight: 700, fontSize: '14px' }}>
                            Back to Store
                        </Link>
                        {profile.email && (
                            <a href={`mailto:${profile.email}`} className="no-print" style={{ flex: 1, background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)', color: 'white', padding: '14px', borderRadius: '12px', textDecoration: 'none', fontWeight: 700, fontSize: '14px' }}>
                                Contact Seller
                            </a>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}
