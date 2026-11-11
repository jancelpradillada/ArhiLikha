import { Head, router, Link } from '@inertiajs/react';
import DashboardLayout from '@/Layouts/DashboardLayout';
import Pagination from '@/Components/Pagination';
import { Package, ShoppingBag, Target, ExternalLink } from 'lucide-react';
import { useState } from 'react';

export default function AdminStores({ products, reports, filters }: { products: any; reports?: any; filters?: { search?: string; type?: string } }) {
    const [activeTab, setActiveTab] = useState<'listings' | 'reports'>('listings');
    const [searchQuery, setSearchQuery] = useState(filters?.search || '');
    const [typeFilter, setTypeFilter] = useState(filters?.type || 'all');
    const reportsList = reports?.data || [];

    const handleToggleActive = (productId: number, currentHidden: boolean) => {
        const action = currentHidden ? 'unhide and publish' : 'hide from store view';
        if (confirm(`Are you sure you want to ${action} this listing?`)) {
            router.patch(`/admin/stores/${productId}/toggle-active`, {}, { preserveScroll: true });
        }
    };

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
            
            <div className="max-w-6xl mx-auto space-y-6 pb-12">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-2 mb-1">
                            <span className="w-1.5 h-5 rounded-full bg-[#D4AF5A]" />
                            <h2 className="text-2xl font-black t-text-primary tracking-tight">Stores & Products CRM</h2>
                        </div>
                        <p className="t-text-muted text-sm m-0">Manage products, services, and customer-filed store reports across the platform.</p>
                    </div>
                </div>

                {/* Tab Switcher */}
                <div className="flex items-center gap-3 border-b t-border pb-4">
                    <button
                        onClick={() => setActiveTab('listings')}
                        className={`px-4 py-2 rounded-xl font-bold text-xs transition-all cursor-pointer ${
                            activeTab === 'listings'
                                ? 'bg-[#D4AF5A] text-[#0D0D0F] shadow-sm'
                                : 't-bg-surface border t-border t-text-secondary hover:t-text-primary'
                        }`}
                    >
                        Store Listings ({products.total || products.data?.length || 0})
                    </button>
                    <Link
                        href="/admin/reports"
                        className="px-4 py-2 rounded-xl font-bold text-xs bg-rose-500/15 border border-rose-500/30 text-rose-400 hover:bg-rose-500/25 transition-all flex items-center gap-2"
                    >
                        <span>🚩</span> Customer Reports Console ({reports?.total || reportsList.length || 0}) <ExternalLink className="w-3.5 h-3.5" />
                    </Link>
                </div>
                
                {activeTab === 'listings' && (
                    <>
                    {/* Search & Filter Bar */}
                    <div className="p-4 rounded-2xl t-bg-card border t-border flex flex-col sm:flex-row items-center justify-between gap-3 shadow-sm">
                        <form
                            onSubmit={(e) => {
                                e.preventDefault();
                                router.get('/admin/stores', {
                                    search: searchQuery || undefined,
                                    type: typeFilter !== 'all' ? typeFilter : undefined,
                                }, { preserveState: true });
                            }}
                            className="w-full sm:w-80 relative"
                        >
                            <input
                                type="text"
                                placeholder="Search listing, description, seller..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full px-4 py-2 rounded-xl t-bg-surface border t-border text-xs t-text-primary focus:outline-none focus:border-[#D4AF5A]"
                            />
                        </form>

                        <div className="flex items-center gap-2 w-full sm:w-auto">
                            <label className="text-xs font-bold t-text-muted whitespace-nowrap">Filter Type:</label>
                            <select
                                value={typeFilter}
                                onChange={(e) => {
                                    const val = e.target.value;
                                    setTypeFilter(val);
                                    router.get('/admin/stores', {
                                        search: searchQuery || undefined,
                                        type: val !== 'all' ? val : undefined,
                                    }, { preserveState: true });
                                }}
                                className="px-3 py-2 rounded-xl t-bg-surface border t-border text-xs t-text-primary focus:outline-none focus:border-[#D4AF5A] cursor-pointer"
                            >
                                <option value="all">All Types</option>
                                <option value="product">Products Only</option>
                                <option value="service">Services Only</option>
                            </select>
                        </div>
                    </div>

                    <div className="t-bg-card border t-border rounded-2xl overflow-hidden shadow-sm">
                        <div className="overflow-x-auto">
                            <table className="w-full border-collapse text-left">
                                <thead>
                                    <tr className="border-b t-border t-bg-surface">
                                        <th className="p-4 text-xs font-bold t-text-muted uppercase tracking-wider">Item</th>
                                        <th className="p-4 text-xs font-bold t-text-muted uppercase tracking-wider">Type</th>
                                        <th className="p-4 text-xs font-bold t-text-muted uppercase tracking-wider">Status</th>
                                        <th className="p-4 text-xs font-bold t-text-muted uppercase tracking-wider">Price (₱)</th>
                                        <th className="p-4 text-xs font-bold t-text-muted uppercase tracking-wider">Seller</th>
                                        <th className="p-4 text-xs font-bold t-text-muted uppercase tracking-wider text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y t-border">
                                    {products.data.map((p: any) => (
                                        <tr key={p.id} className="hover:t-bg-surface/50 transition-colors">
                                            <td className="p-4">
                                                <div className="flex items-center gap-3">
                                                    {p.image_path ? (
                                                        <img src={`/storage/${p.image_path}`} alt={p.name} className="w-10 h-10 rounded-xl object-cover border t-border shrink-0" />
                                                    ) : (
                                                        <div className="w-10 h-10 rounded-xl t-bg-surface border t-border flex items-center justify-center shrink-0 t-text-muted">
                                                            <Package className="w-5 h-5" />
                                                        </div>
                                                    )}
                                                    <div>
                                                        <div className="font-bold t-text-primary text-sm">{p.name}</div>
                                                        {p.description && (
                                                            <div className="text-xs t-text-muted line-clamp-1 max-w-xs">{p.description}</div>
                                                        )}
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="p-4">
                                                {p.listing_type === 'product' ? (
                                                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                                                        <ShoppingBag className="w-3.5 h-3.5" /> Product
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-purple-500/15 text-purple-400 border border-purple-500/30">
                                                        <Target className="w-3.5 h-3.5" /> Service
                                                    </span>
                                                )}
                                            </td>
                                            <td className="p-4">
                                                {p.is_hidden_by_admin ? (
                                                    <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-rose-500/15 text-rose-400 border border-rose-500/30">
                                                        Hidden by Admin
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                                                        Active
                                                    </span>
                                                )}
                                            </td>
                                            <td className="p-4 font-mono font-bold text-sm text-[#D4AF5A]">
                                                {p.is_price_variable ? 'Custom Quote' : `₱${Number(p.price).toLocaleString()}`}
                                            </td>
                                            <td className="p-4">
                                                {p.user ? (
                                                    <div>
                                                        <div className="font-bold t-text-primary text-sm">{p.user.name}</div>
                                                        <a href={`/p/${p.user.username}/store`} target="_blank" rel="noreferrer" className="text-xs text-[#D4AF5A] hover:underline">
                                                            @{p.user.username}
                                                        </a>
                                                    </div>
                                                ) : (
                                                    <span className="text-xs t-text-muted">Unknown</span>
                                                )}
                                            </td>
                                            <td className="p-4 text-right">
                                                <div className="inline-flex items-center gap-2 justify-end">
                                                    <button
                                                        type="button"
                                                        onClick={() => handleToggleActive(p.id, !!p.is_hidden_by_admin)}
                                                        className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition-all border ${
                                                            p.is_hidden_by_admin
                                                                ? 'bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                                                                : 'bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border-amber-500/30'
                                                        }`}
                                                    >
                                                        {p.is_hidden_by_admin ? 'Publish' : 'Hide'}
                                                    </button>
                                                    <button 
                                                        onClick={() => handleDelete(p.id)} 
                                                        className="px-3 py-1.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 rounded-xl text-xs font-bold cursor-pointer transition-all"
                                                    >
                                                        Delete
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                    {products.data.length === 0 && (
                                        <tr>
                                            <td colSpan={6} className="p-8 text-center text-sm t-text-muted">
                                                No listings found matching criteria.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                    <Pagination links={products.links} />
                    </>
                )}

                {activeTab === 'reports' && (
                    <div className="flex flex-col gap-4">
                        {reportsList.map((report: any) => (
                            <div key={report.id} className="t-bg-card border t-border rounded-2xl p-5 shadow-sm space-y-3">
                                <div className="flex justify-between items-start flex-wrap gap-2.5">
                                    <div>
                                        <span className="text-[11px] font-black uppercase tracking-wider text-rose-400">
                                            {report.reason}
                                        </span>
                                        <h4 className="text-base font-black t-text-primary m-0 mt-0.5">
                                            {report.product ? `Item: ${report.product.name}` : 'General Store Report'}
                                        </h4>
                                        <div className="text-xs t-text-muted mt-0.5">
                                            Seller: <strong className="t-text-primary">{report.seller?.name}</strong> (@{report.seller?.username})
                                        </div>
                                    </div>
                                    <span className={`px-3 py-1 rounded-full text-[11px] font-extrabold uppercase border ${
                                        report.status === 'resolved' 
                                            ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30' 
                                            : report.status === 'reviewed' 
                                                ? 'bg-blue-500/15 text-blue-400 border-blue-500/30' 
                                                : 'bg-amber-500/15 text-amber-400 border-amber-500/30'
                                    }`}>
                                        {report.status}
                                    </span>
                                </div>

                                <p className="t-bg-surface border t-border rounded-xl p-3.5 text-xs t-text-secondary m-0 leading-relaxed">
                                    "{report.details}"
                                </p>

                                <div className="flex justify-between items-center border-t t-border pt-3 flex-wrap gap-2.5">
                                    <div className="text-xs t-text-muted">
                                        Reported by <strong className="t-text-primary">{report.reporter_name}</strong> ({report.reporter_email})
                                    </div>
                                    <div className="flex gap-2">
                                        <a
                                            href={`mailto:${report.reporter_email}?subject=ArhiLikha Support: Regarding store report #${report.id}`}
                                            className="px-3 py-1.5 t-bg-surface hover:t-bg-subtle t-text-primary border t-border rounded-xl text-xs font-bold transition-all flex items-center gap-1.5"
                                        >
                                            ✉️ Email Reporter
                                        </a>
                                        {report.status !== 'resolved' && (
                                            <button
                                                onClick={() => handleUpdateReportStatus(report.id, 'resolved')}
                                                className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold cursor-pointer transition-all shadow-sm"
                                            >
                                                ✓ Mark Resolved
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}

                        {reportsList.length === 0 && (
                            <div className="p-10 text-center t-text-muted t-bg-card border t-border rounded-2xl">
                                No customer issue reports submitted yet.
                            </div>
                        )}
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
}
