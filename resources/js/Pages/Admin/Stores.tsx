import { Head, router, Link } from '@inertiajs/react';
import DashboardLayout from '@/Layouts/DashboardLayout';
import { Package, ShoppingBag, Target, ExternalLink } from 'lucide-react';
import { useState } from 'react';

export default function AdminStores({ products, reports }: { products: any; reports?: any }) {
    const [activeTab, setActiveTab] = useState<'listings' | 'reports'>('listings');
    const reportsList = reports?.data || [];

    const handleDelete = (productId: number) => {
        if (confirm('Are you sure you want to delete this listing? This will remove it from the user\'s store.')) {
            router.delete(`/admin/stores/${productId}`, { preserveScroll: true });
        }
    };

    const handleUpdateReportStatus = (reportId: number, status: string) => {
        router.patch(`/admin/reports/${reportId}`, { status }, { preserveScroll: true });
    };

    return (
        <DashboardLayout title="Stores & Products CRM">
            <Head title="Stores & Products CRM — Admin" />
            
            <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
                <div style={{ marginBottom: '24px' }}>
                    <h2 style={{ fontSize: '24px', fontWeight: 800, margin: '0 0 6px' }}>Stores & Issue Reports CRM</h2>
                    <p style={{ color: 'rgba(255,255,255,0.6)', margin: 0 }}>Manage products, services, and customer-filed store reports across the platform.</p>
                </div>

                {/* Tab Switcher */}
                <div style={{ display: 'flex', gap: '12px', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '16px', marginBottom: '24px' }}>
                    <button
                        onClick={() => setActiveTab('listings')}
                        style={{ background: activeTab === 'listings' ? 'rgba(255,255,255,0.1)' : 'transparent', border: activeTab === 'listings' ? '1px solid rgba(255,255,255,0.2)' : 'none', color: activeTab === 'listings' ? 'white' : 'rgba(255,255,255,0.5)', padding: '10px 20px', borderRadius: '12px', fontWeight: 700, fontSize: '14px', cursor: 'pointer' }}
                    >
                        Store Listings ({products.total || products.data?.length || 0})
                    </button>
                    <Link
                        href="/admin/reports"
                        style={{ background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.3)', color: '#f87171', padding: '10px 20px', borderRadius: '12px', fontWeight: 700, fontSize: '14px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', textDecoration: 'none' }}
                    >
                        <span>🚩</span> Customer Reports Console ({reports?.total || reportsList.length || 0}) <ExternalLink className="w-3.5 h-3.5" />
                    </Link>
                </div>
                
                {activeTab === 'listings' && (
                    <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px', overflow: 'hidden' }}>
                        <div style={{ overflowX: 'auto' }}>
                            <table className="responsive-table" style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                                <thead>
                                    <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.08)', background: 'rgba(255,255,255,0.03)' }}>
                                        <th style={{ padding: '16px', fontSize: '12px', color: 'rgba(255,255,255,0.5)', fontWeight: 600, textTransform: 'uppercase' }}>Item</th>
                                        <th style={{ padding: '16px', fontSize: '12px', color: 'rgba(255,255,255,0.5)', fontWeight: 600, textTransform: 'uppercase' }}>Type</th>
                                        <th style={{ padding: '16px', fontSize: '12px', color: 'rgba(255,255,255,0.5)', fontWeight: 600, textTransform: 'uppercase' }}>Price (₱)</th>
                                        <th style={{ padding: '16px', fontSize: '12px', color: 'rgba(255,255,255,0.5)', fontWeight: 600, textTransform: 'uppercase' }}>Seller</th>
                                        <th style={{ padding: '16px', fontSize: '12px', color: 'rgba(255,255,255,0.5)', fontWeight: 600, textTransform: 'uppercase', textAlign: 'right' }}>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {products.data.map((p: any) => (
                                        <tr key={p.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                                            <td data-label="Item" style={{ padding: '16px' }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                                    {p.image_path ? (
                                                        <img src={`/storage/${p.image_path}`} alt={p.name} style={{ width: '40px', height: '40px', borderRadius: '8px', objectFit: 'cover' }} />
                                                    ) : (
                                                        <div style={{ width: '40px', height: '40px', borderRadius: '8px', background: 'rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Package className="inline-block w-5 h-5 mr-1 align-text-bottom" /></div>
                                                    )}
                                                    <div style={{ fontWeight: 600 }}>{p.name}</div>
                                                </div>
                                            </td>
                                            <td data-label="Type" style={{ padding: "16px" }}>
                                                {p.listing_type === 'product' ? (
                                                    <span style={{ background: 'rgba(5,150,105,0.15)', color: '#34d399', padding: '4px 10px', borderRadius: '99px', fontSize: '11px', fontWeight: 700 }}><ShoppingBag className="inline-block w-5 h-5 mr-1 align-text-bottom" /> Product</span>
                                                ) : (
                                                    <span style={{ background: 'rgba(124,58,237,0.15)', color: '#a78bfa', padding: '4px 10px', borderRadius: '99px', fontSize: '11px', fontWeight: 700 }}><Target className="inline-block w-5 h-5 mr-1 align-text-bottom" /> Service</span>
                                                )}
                                            </td>
                                            <td data-label="Price (₱)" style={{ padding: "16px", fontWeight: 600 }}>
                                                {p.is_price_variable ? 'Custom Quote' : `₱${Number(p.price).toLocaleString()}`}
                                            </td>
                                            <td data-label="Seller" style={{ padding: '16px' }}>
                                                {p.user ? (
                                                    <div>
                                                        <div style={{ fontWeight: 600 }}>{p.user.name}</div>
                                                        <a href={`/p/${p.user.username}/store`} target="_blank" rel="noreferrer" style={{ fontSize: '12px', color: '#a78bfa', textDecoration: 'none' }}>@{p.user.username}</a>
                                                    </div>
                                                ) : (
                                                    <span style={{ color: 'rgba(255,255,255,0.3)' }}>Unknown</span>
                                                )}
                                            </td>
                                            <td data-label="Actions" style={{ padding: '16px', textAlign: 'right' }}>
                                                <button onClick={() => handleDelete(p.id)} style={{ padding: '6px 12px', background: 'rgba(239,68,68,0.15)', color: '#f87171', border: 'none', borderRadius: '8px', fontSize: '12px', cursor: 'pointer', fontWeight: 600 }}>
                                                    Delete
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                    {products.data.length === 0 && (
                                        <tr>
                                            <td colSpan={5} style={{ padding: '32px', textAlign: 'center', color: 'rgba(255,255,255,0.4)' }}>
                                                No listings found.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {activeTab === 'reports' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        {reportsList.map((report: any) => (
                            <div key={report.id} style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px', padding: '20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '10px' }}>
                                    <div>
                                        <span style={{ fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#f87171' }}>
                                            {report.reason}
                                        </span>
                                        <h4 style={{ fontSize: '16px', fontWeight: 800, margin: '2px 0 0', color: 'white' }}>
                                            {report.product ? `Item: ${report.product.name}` : 'General Store Report'}
                                        </h4>
                                        <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)', marginTop: '2px' }}>
                                            Seller: <strong style={{ color: 'white' }}>{report.seller?.name}</strong> (@{report.seller?.username})
                                        </div>
                                    </div>
                                    <span style={{
                                        background: report.status === 'resolved' ? 'rgba(16,185,129,0.15)' : report.status === 'reviewed' ? 'rgba(59,130,246,0.15)' : 'rgba(245,158,11,0.15)',
                                        color: report.status === 'resolved' ? '#10b981' : report.status === 'reviewed' ? '#60a5fa' : '#f59e0b',
                                        border: `1px solid ${report.status === 'resolved' ? 'rgba(16,185,129,0.3)' : report.status === 'reviewed' ? 'rgba(59,130,246,0.3)' : 'rgba(245,158,11,0.3)'}`,
                                        padding: '4px 12px', borderRadius: '99px', fontSize: '11px', fontWeight: 800, textTransform: 'uppercase'
                                    }}>
                                        {report.status}
                                    </span>
                                </div>

                                <p style={{ background: 'rgba(0,0,0,0.25)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '12px', padding: '14px', fontSize: '13px', color: 'rgba(255,255,255,0.8)', margin: 0, lineHeight: 1.6 }}>
                                    "{report.details}"
                                </p>

                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '12px', flexWrap: 'wrap', gap: '10px' }}>
                                    <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.45)' }}>
                                        Reported by <strong style={{ color: 'white' }}>{report.reporter_name}</strong> ({report.reporter_email})
                                    </div>
                                    <div style={{ display: 'flex', gap: '8px' }}>
                                        <a
                                            href={`mailto:${report.reporter_email}?subject=ArhiLikha Support: Regarding store report #${report.id}`}
                                            style={{ background: 'rgba(255,255,255,0.08)', color: 'white', padding: '6px 12px', borderRadius: '8px', fontSize: '12px', fontWeight: 700, textDecoration: 'none' }}
                                        >
                                            ✉️ Email Reporter
                                        </a>
                                        {report.status !== 'resolved' && (
                                            <button
                                                onClick={() => handleUpdateReportStatus(report.id, 'resolved')}
                                                style={{ background: 'linear-gradient(135deg, #10b981, #059669)', color: 'white', border: 'none', padding: '6px 14px', borderRadius: '8px', fontSize: '12px', fontWeight: 800, cursor: 'pointer' }}
                                            >
                                                ✓ Mark Resolved
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}

                        {reportsList.length === 0 && (
                            <div style={{ padding: '40px', textAlign: 'center', color: 'rgba(255,255,255,0.4)', background: 'rgba(255,255,255,0.02)', borderRadius: '16px' }}>
                                No customer issue reports submitted yet.
                            </div>
                        )}
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
}
