import { Head, Link, usePage } from '@inertiajs/react';
import { Printer, ShoppingBag, Download } from 'lucide-react';

export default function Confirmation({ profile, order }: any) {
    const { auth, platform_settings } = usePage<any>().props;
    const isStoreEnabled = platform_settings?.store_enabled !== false;
    const isAuthenticated = !!auth?.user;

    return (
        <>
            <Head title={`Order Confirmed — ${profile.name}`} />
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;600;700;800;900&display=swap');
                * { font-family: 'Outfit', sans-serif; box-sizing: border-box; }
                body { background: #080A18; color: white; margin: 0; }
                .mesh-bg { background-color: #080A18; background-image: radial-gradient(ellipse at 50% 30%, rgba(124,58,237,0.18) 0%, transparent 50%), radial-gradient(ellipse at 80% 80%, rgba(212,175,106,0.10) 0%, transparent 40%); min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 24px; }
                .card { background: #12172F; border: 1px solid #29283A; border-radius: 24px; padding: 40px; width: 100%; max-width: 540px; text-align: center; }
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

                    <div style={{ background: '#11152B', border: '1px solid #29283A', borderRadius: '16px', padding: '20px', marginBottom: '24px' }}>
                        {order.items.map((item: any) => (
                            <div key={item.id} className="item-row">
                                <div>
                                    <span style={{ fontWeight: 700 }}>{item.product_name}</span>
                                    <span style={{ color: '#737993', marginLeft: '8px' }}>x{item.quantity}</span>
                                </div>
                                <div style={{ fontWeight: 700, color: item.is_price_variable ? '#D4AF6A' : 'white' }}>
                                    {item.is_price_variable ? 'TBD' : `₱${Number(item.line_total).toLocaleString()}`}
                                </div>
                            </div>
                        ))}
                        <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '16px', marginTop: '16px', borderTop: '1px solid #29283A', fontSize: '18px', fontWeight: 900 }}>
                            <span>Total Amount</span>
                            <span style={{ color: Number(order.total) === 0 && order.items?.some((i:any) => i.is_price_variable) ? '#D4AF6A' : '#10B981' }}>
                                {Number(order.total) === 0 && order.items?.some((i:any) => i.is_price_variable) ? 'TBD (Quote)' : `₱${Number(order.total).toLocaleString()}`}
                            </span>
                        </div>
                    </div>

                    <div style={{ marginBottom: '24px', textAlign: 'left', background: '#11152B', border: '1px solid #29283A', padding: '20px', borderRadius: '16px' }}>
                        <div style={{ fontSize: '12px', fontWeight: 700, color: '#D4AF6A', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '8px' }}>Customer Info</div>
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

                        {order.invoice_number && (
                            <a
                                href={`/p/${profile.username}/store/order/${order.token}/invoice-pdf`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="no-print"
                                style={{ flex: '1 1 100%', background: 'rgba(16,185,129,0.15)', border: '1px solid rgba(16,185,129,0.35)', color: '#34d399', padding: '13px', borderRadius: '12px', textDecoration: 'none', fontWeight: 800, fontSize: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                            >
                                <Download className="w-4 h-4 text-emerald-400" /> Download Official Invoice PDF ({order.invoice_number})
                            </a>
                        )}

                        {isAuthenticated && isStoreEnabled ? (
                            <Link
                                href="/dashboard/purchases"
                                className="no-print"
                                style={{ flex: '1 1 100%', background: 'rgba(124,58,237,0.15)', border: '1px solid rgba(124,58,237,0.35)', color: '#c4b5fd', padding: '13px', borderRadius: '12px', textDecoration: 'none', fontWeight: 800, fontSize: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', transition: 'all 0.2s' }}
                            >
                                <ShoppingBag className="w-4 h-4 text-violet-400" /> View in My Purchases
                            </Link>
                        ) : !isAuthenticated ? (
                            <div className="no-print" style={{ width: '100%', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '12px', padding: '12px 16px', fontSize: '13px', color: 'rgba(255,255,255,0.7)', textAlign: 'center' }}>
                                To track this order online, <Link href={`/login?redirect=/dashboard/purchases`} style={{ color: '#10b981', fontWeight: 800, textDecoration: 'none' }}>log in</Link> or <Link href={`/register`} style={{ color: '#a78bfa', fontWeight: 800, textDecoration: 'none' }}>sign up</Link> with <strong>{order.customer_email}</strong>.
                            </div>
                        ) : null}

                        <Link 
                            href={isStoreEnabled ? `/p/${profile.username}/store` : `/p/${profile.username}`} 
                            className="no-print" 
                            style={{ flex: 1, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: 'white', padding: '14px', borderRadius: '12px', textDecoration: 'none', fontWeight: 700, fontSize: '14px' }}
                        >
                            {isStoreEnabled ? 'Back to Store' : 'Back to Profile'}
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
