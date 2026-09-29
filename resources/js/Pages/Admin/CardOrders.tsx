import { Head, router, useForm } from '@inertiajs/react';
import DashboardLayout from '@/Layouts/DashboardLayout';
import Pagination from '@/Components/Pagination';
import { useState } from 'react';
import { 
    Search, 
    Camera, 
    Eye, 
    Trash2, 
    Upload, 
    ExternalLink, 
    X, 
    CheckCircle2, 
    Users, 
    User, 
    CreditCard, 
    Plus, 
    Truck, 
    Clock, 
    Sparkles, 
    Package, 
    AlertCircle, 
    MapPin, 
    Receipt, 
    Building2,
    Calendar,
    Phone
} from 'lucide-react';

interface CardOrdersProps {
    orders: any;
    users?: any[];
    designs?: any[];
}

export default function CardOrders({ orders, users = [], designs = [] }: CardOrdersProps) {
    const [submittingId, setSubmittingId] = useState<number | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [uploadModalOrder, setUploadModalOrder] = useState<any>(null);
    const [viewingPhotoModal, setViewingPhotoModal] = useState<any>(null);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [filePreview, setFilePreview] = useState<string | null>(null);
    const [uploading, setUploading] = useState(false);
    const [statusFilter, setStatusFilter] = useState<'pending_ongoing' | 'all' | 'completed' | 'cancelled'>('pending_ongoing');
    const [typeFilter, setTypeFilter] = useState<'all' | 'individual' | 'team'>('all');
    const [search, setSearch] = useState('');

    const ordersList = orders?.data || [];

    const filteredOrders = ordersList.filter((o: any) => {
        const query = search.toLowerCase().trim();
        const isTeamOrder = o.order_type === 'team' || !!o.business_id || !!o.business || !!o.user?.parent_id || !!o.user?.parent_account;
        const companyName = o.business?.name || o.user?.parent_account?.name || '';

        const matchesSearch = !query ||
            (o.user?.name && o.user.name.toLowerCase().includes(query)) ||
            (o.user?.username && o.user.username.toLowerCase().includes(query)) ||
            (o.shipping_name && o.shipping_name.toLowerCase().includes(query)) ||
            (o.contact_number && o.contact_number.toLowerCase().includes(query)) ||
            (o.nfc_design?.name && o.nfc_design.name.toLowerCase().includes(query)) ||
            (companyName && companyName.toLowerCase().includes(query));

        if (!matchesSearch) return false;

        if (typeFilter === 'individual' && isTeamOrder) return false;
        if (typeFilter === 'team' && !isTeamOrder) return false;

        if (statusFilter === 'pending_ongoing') return o.status !== 'completed' && o.status !== 'cancelled';
        if (statusFilter === 'completed') return o.status === 'completed';
        if (statusFilter === 'cancelled') return o.status === 'cancelled';
        return true;
    });

    const countPendingOngoing = ordersList.filter((o: any) => o.status !== 'completed' && o.status !== 'cancelled').length;
    const countCompleted = ordersList.filter((o: any) => o.status === 'completed').length;
    const countCancelled = ordersList.filter((o: any) => o.status === 'cancelled').length;

    const countTeamOrders = ordersList.filter((o: any) => 
        o.order_type === 'team' || !!o.business_id || !!o.business || !!o.user?.parent_id || !!o.user?.parent_account
    ).length;
    const countIndividualOrders = ordersList.length - countTeamOrders;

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
        if (!confirm('Are you sure you want to update this order?')) return;
        
        setSubmittingId(id);
        router.patch(`/admin/card-orders/${id}`, { status, payment_status }, {
            preserveScroll: true,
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
            preserveScroll: true,
            onSuccess: () => {
                setIsModalOpen(false);
                reset();
            }
        });
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setSelectedFile(file);
            setFilePreview(URL.createObjectURL(file));
        }
    };

    const handleUploadPhoto = (e: React.FormEvent) => {
        e.preventDefault();
        if (!uploadModalOrder || !selectedFile) return;

        setUploading(true);
        const formData = new FormData();
        formData.append('card_photo', selectedFile);

        router.post(`/admin/card-orders/${uploadModalOrder.id}/photo`, formData, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                setUploading(false);
                setUploadModalOrder(null);
                setSelectedFile(null);
                setFilePreview(null);
            },
            onError: (err: any) => {
                setUploading(false);
                alert('Upload failed: ' + (err.card_photo || JSON.stringify(err)));
            }
        });
    };

    const handleDeletePhoto = (orderId: number) => {
        if (!confirm('Are you sure you want to delete this physical card photo?')) return;
        router.delete(`/admin/card-orders/${orderId}/photo`, {
            preserveScroll: true,
            onSuccess: () => {
                setViewingPhotoModal(null);
            }
        });
    };

    return (
        <DashboardLayout title="Card Orders CRM">
            <Head title="Card Orders CRM — ArhiLikha" />

            <div className="max-w-7xl mx-auto space-y-8 pb-16">
                {/* Hero Header & Action Strip */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 border-b t-border pb-6">
                    <div>
                        <div className="flex items-center gap-2.5">
                            <span className="p-2 rounded-xl bg-[#D4AF5A]/10 text-[#D4AF5A] border border-[#D4AF5A]/30">
                                <CreditCard className="w-5 h-5" />
                            </span>
                            <h1 className="text-xl md:text-2xl font-bold t-text-primary tracking-tight">
                                Physical NFC Card Orders CRM
                            </h1>
                        </div>
                        <p className="text-xs t-text-muted mt-1 pl-10">
                            Monitor customer fulfillment, upload printed card proof images, manage shipments, and update billing.
                        </p>
                    </div>

                    <button 
                        onClick={() => setIsModalOpen(true)} 
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#D4AF5A] hover:bg-[#F4D58D] text-[#0D0D0F] text-xs font-bold shadow-md transition-all active:scale-[0.98] self-start md:self-auto"
                    >
                        <Plus className="w-4 h-4" />
                        <span>Add Manual Order</span>
                    </button>
                </div>

                {/* Telemetry KPI Strip */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <button
                        type="button"
                        onClick={() => setStatusFilter('all')}
                        className={`text-left p-4 rounded-2xl t-bg-card border shadow-sm space-y-1 transition-all hover:scale-[1.01] cursor-pointer group ${
                            statusFilter === 'all' ? 'border-[#D4AF5A] ring-1 ring-[#D4AF5A]/50' : 't-border hover:border-[#D4AF5A]/40'
                        }`}
                    >
                        <div className="flex items-center justify-between text-xs t-text-muted group-hover:text-[#D4AF5A] transition-colors">
                            <span>Total Orders</span>
                            <Package className="w-4 h-4 text-[#D4AF5A]" />
                        </div>
                        <div className="text-2xl font-bold t-text-primary tracking-tight">
                            {ordersList.length}
                        </div>
                        <div className="text-[11px] t-text-muted flex items-center justify-between">
                            <span>Registered batches</span>
                            <span className="text-[10px] text-[#D4AF5A] opacity-0 group-hover:opacity-100 transition-opacity">View all</span>
                        </div>
                    </button>

                    <button
                        type="button"
                        onClick={() => setStatusFilter('pending_ongoing')}
                        className={`text-left p-4 rounded-2xl t-bg-card border shadow-sm space-y-1 transition-all hover:scale-[1.01] cursor-pointer group ${
                            statusFilter === 'pending_ongoing' ? 'border-amber-500 ring-1 ring-amber-500/50' : 't-border hover:border-amber-500/40'
                        }`}
                    >
                        <div className="flex items-center justify-between text-xs t-text-muted group-hover:text-amber-400 transition-colors">
                            <span>Pending & Active</span>
                            <Clock className="w-4 h-4 text-amber-400" />
                        </div>
                        <div className="text-2xl font-bold text-amber-400 tracking-tight">
                            {countPendingOngoing}
                        </div>
                        <div className="text-[11px] t-text-muted flex items-center justify-between">
                            <span>In production queue</span>
                            <span className="text-[10px] text-amber-400 opacity-0 group-hover:opacity-100 transition-opacity">Filter active</span>
                        </div>
                    </button>

                    <button
                        type="button"
                        onClick={() => setStatusFilter('completed')}
                        className={`text-left p-4 rounded-2xl t-bg-card border shadow-sm space-y-1 transition-all hover:scale-[1.01] cursor-pointer group ${
                            statusFilter === 'completed' ? 'border-emerald-500 ring-1 ring-emerald-500/50' : 't-border hover:border-emerald-500/40'
                        }`}
                    >
                        <div className="flex items-center justify-between text-xs t-text-muted group-hover:text-emerald-400 transition-colors">
                            <span>Completed</span>
                            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        </div>
                        <div className="text-2xl font-bold text-emerald-400 tracking-tight">
                            {countCompleted}
                        </div>
                        <div className="text-[11px] t-text-muted flex items-center justify-between">
                            <span>Delivered & confirmed</span>
                            <span className="text-[10px] text-emerald-400 opacity-0 group-hover:opacity-100 transition-opacity">Filter done</span>
                        </div>
                    </button>

                    <button
                        type="button"
                        onClick={() => setTypeFilter(typeFilter === 'all' ? 'team' : typeFilter === 'team' ? 'individual' : 'all')}
                        className={`text-left p-4 rounded-2xl t-bg-card border shadow-sm space-y-1 transition-all hover:scale-[1.01] cursor-pointer group ${
                            typeFilter !== 'all' ? 'border-[#D4AF5A] ring-1 ring-[#D4AF5A]/50' : 't-border hover:border-[#D4AF5A]/40'
                        }`}
                    >
                        <div className="flex items-center justify-between text-xs t-text-muted group-hover:text-[#D4AF5A] transition-colors">
                            <span>Team vs Individual</span>
                            <Users className="w-4 h-4 text-[#D4AF5A]" />
                        </div>
                        <div className="text-2xl font-bold text-[#D4AF5A] tracking-tight">
                            {countTeamOrders} <span className="text-xs font-normal t-text-muted">/ {countIndividualOrders}</span>
                        </div>
                        <div className="text-[11px] t-text-muted flex items-center justify-between">
                            <span>Corporate team accounts</span>
                            <span className="text-[10px] text-[#D4AF5A] opacity-0 group-hover:opacity-100 transition-opacity">Toggle source</span>
                        </div>
                    </button>
                </div>

                {/* Filters & Search Toolbar */}
                <div className="p-4 rounded-2xl t-bg-card border t-border shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    {/* Status & Source Filter Tabs */}
                    <div className="flex flex-wrap items-center gap-3">
                        {/* Status Pills */}
                        <div className="flex items-center gap-1.5 p-1 rounded-xl t-bg-surface border t-border">
                            <button
                                onClick={() => setStatusFilter('pending_ongoing')}
                                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                                    statusFilter === 'pending_ongoing'
                                        ? 'bg-[#D4AF5A] text-[#0D0D0F] shadow-sm'
                                        : 't-text-muted hover:t-text-primary hover:t-bg-subtle'
                                }`}
                            >
                                Active ({countPendingOngoing})
                            </button>

                            <button
                                onClick={() => setStatusFilter('all')}
                                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                                    statusFilter === 'all'
                                        ? 'bg-[#D4AF5A] text-[#0D0D0F] shadow-sm'
                                        : 't-text-muted hover:t-text-primary hover:t-bg-subtle'
                                }`}
                            >
                                All ({ordersList.length})
                            </button>

                            <button
                                onClick={() => setStatusFilter('completed')}
                                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                                    statusFilter === 'completed'
                                        ? 'bg-emerald-500 text-white shadow-sm'
                                        : 't-text-muted hover:t-text-primary hover:t-bg-subtle'
                                }`}
                            >
                                Completed ({countCompleted})
                            </button>

                            <button
                                onClick={() => setStatusFilter('cancelled')}
                                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                                    statusFilter === 'cancelled'
                                        ? 'bg-rose-600 text-white shadow-sm'
                                        : 't-text-muted hover:t-text-primary hover:t-bg-subtle'
                                }`}
                            >
                                Cancelled ({countCancelled})
                            </button>
                        </div>

                        {/* Source Pills */}
                        <div className="flex items-center gap-1.5 p-1 rounded-xl t-bg-surface border t-border">
                            <button
                                onClick={() => setTypeFilter('all')}
                                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition ${
                                    typeFilter === 'all'
                                        ? 't-bg-subtle t-text-primary'
                                        : 't-text-muted hover:t-text-primary'
                                }`}
                            >
                                All Sources
                            </button>
                            <button
                                onClick={() => setTypeFilter('team')}
                                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition ${
                                    typeFilter === 'team'
                                        ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30'
                                        : 't-text-muted hover:text-purple-400'
                                }`}
                            >
                                <Users className="w-3 h-3" /> Team ({countTeamOrders})
                            </button>
                            <button
                                onClick={() => setTypeFilter('individual')}
                                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition ${
                                    typeFilter === 'individual'
                                        ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                                        : 't-text-muted hover:text-blue-400'
                                }`}
                            >
                                <User className="w-3 h-3" /> Individual ({countIndividualOrders})
                            </button>
                        </div>
                    </div>

                    {/* Search Field */}
                    <div className="relative w-full lg:w-72">
                        <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 t-text-muted pointer-events-none" />
                        <input
                            type="text"
                            placeholder="Search customer, order, handle..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full t-bg-surface border t-border rounded-xl pl-10 pr-4 py-2 t-text-primary text-xs placeholder:t-text-muted focus:outline-none focus:border-[#D4AF5A] focus:ring-1 focus:ring-[#D4AF5A]/50 transition"
                        />
                        {search && (
                            <button
                                onClick={() => setSearch('')}
                                className="absolute right-3 top-1/2 -translate-y-1/2 t-text-muted hover:t-text-primary"
                            >
                                <X className="w-3.5 h-3.5" />
                            </button>
                        )}
                    </div>
                </div>

                {/* Orders Table Container */}
                <div className="rounded-2xl t-bg-card border t-border shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                            <thead>
                                <tr className="border-b t-border t-bg-subtle t-text-muted font-bold uppercase tracking-wider text-[11px]">
                                    <th className="px-5 py-4">Customer Identity</th>
                                    <th className="px-5 py-4">NFC Design & Billing</th>
                                    <th className="px-5 py-4">Printed Card Proof</th>
                                    <th className="px-5 py-4">Shipping Destination</th>
                                    <th className="px-5 py-4">Current Status</th>
                                    <th className="px-5 py-4 text-right">Fulfillment Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y t-border">
                                {ordersList.length === 0 ? (
                                    <tr>
                                        <td colSpan={6} className="px-6 py-16 text-center t-text-muted">
                                            <Package className="w-10 h-10 mx-auto mb-2 opacity-30" />
                                            <p className="text-sm font-semibold">No card orders found.</p>
                                            <p className="text-xs t-text-muted mt-1">Orders placed by customers will appear here automatically.</p>
                                        </td>
                                    </tr>
                                ) : filteredOrders.length === 0 ? (
                                    <tr>
                                        <td colSpan={6} className="px-6 py-16 text-center t-text-muted">
                                            <Search className="w-10 h-10 mx-auto mb-2 opacity-30" />
                                            <p className="text-sm font-semibold">No orders match the active filter criteria.</p>
                                            <p className="text-xs t-text-muted mt-1">Try resetting the status filter or clearing your search query.</p>
                                        </td>
                                    </tr>
                                ) : (
                                    filteredOrders.map((order: any) => {
                                        const isTeamOrder = order.order_type === 'team' || !!order.business_id || !!order.business || !!order.user?.parent_id || !!order.user?.parent_account;
                                        const companyName = order.business?.name || order.user?.parent_account?.name;

                                        return (
                                            <tr key={order.id} className="hover:t-bg-surface transition-colors">
                                                {/* Customer Identity */}
                                                <td className="px-5 py-4 align-top">
                                                    <div className="flex items-start gap-3">
                                                        <div className="w-9 h-9 rounded-xl bg-[#D4AF5A]/15 border border-[#D4AF5A]/30 flex items-center justify-center text-[#D4AF5A] font-bold shrink-0 text-sm">
                                                            {order.user?.name?.charAt(0)?.toUpperCase() || 'U'}
                                                        </div>
                                                        <div className="space-y-1 min-w-0">
                                                            <div className="font-semibold t-text-primary truncate">
                                                                {order.user?.name || 'Deleted User'}
                                                            </div>
                                                            <div className="text-[11px] font-mono text-[#D4AF5A]/80">
                                                                @{order.user?.username || 'no-handle'}
                                                            </div>
                                                            <div className="flex items-center gap-1 text-[11px] t-text-muted">
                                                                <Phone className="w-3 h-3 t-text-muted" />
                                                                <span>{order.contact_number || 'No phone'}</span>
                                                            </div>

                                                            {/* Team vs Individual Badge */}
                                                            <div className="pt-1">
                                                                {isTeamOrder ? (
                                                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold bg-purple-500/15 border border-purple-500/30 text-purple-400">
                                                                        <Users className="w-3 h-3" />
                                                                        <span>Team Order</span>
                                                                        {companyName && (
                                                                            <span className="t-text-muted truncate max-w-[120px]">
                                                                                • {companyName}
                                                                            </span>
                                                                        )}
                                                                    </span>
                                                                ) : (
                                                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold t-bg-surface border t-border t-text-muted">
                                                                        <User className="w-2.5 h-2.5" />
                                                                        <span>Individual</span>
                                                                    </span>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </td>

                                                {/* NFC Design & Billing */}
                                                <td className="px-5 py-4 align-top space-y-1.5">
                                                    <div className="font-semibold t-text-primary flex items-center gap-1.5">
                                                        <Sparkles className="w-3.5 h-3.5 text-[#D4AF5A] shrink-0" />
                                                        <span>{order.nfc_design?.name || 'Standard Card'}</span>
                                                    </div>

                                                    <div className="text-emerald-400 font-bold text-xs">
                                                        PHP {Number(order.amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                                        {Number(order.shipping_fee) > 0 && (
                                                            <span className="text-[10px] t-text-muted font-normal ml-1">
                                                                (+₱{Number(order.shipping_fee).toLocaleString()} ship)
                                                            </span>
                                                        )}
                                                    </div>

                                                    <div className="flex items-center gap-1.5 text-[11px]">
                                                        <span className={`inline-block px-1.5 py-0.5 rounded text-[10px] font-bold border ${
                                                            order.payment_status === 'paid'
                                                                ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400'
                                                                : order.payment_status === 'failed'
                                                                ? 'bg-rose-500/15 border-rose-500/30 text-rose-400'
                                                                : 'bg-amber-500/15 border-amber-500/30 text-amber-400'
                                                        }`}>
                                                            {order.payment_status?.toUpperCase()}
                                                        </span>
                                                        <span className="t-text-muted capitalize">({order.payment_method || 'manual'})</span>
                                                    </div>

                                                    {/* Receipt & Custom Logo Links */}
                                                    <div className="flex flex-wrap items-center gap-2 pt-1">
                                                        {order.payment_proof_path && (
                                                            <a 
                                                                href={order.payment_proof_path.startsWith('/') || order.payment_proof_path.startsWith('http') ? order.payment_proof_path : `/storage/${order.payment_proof_path}`} 
                                                                target="_blank" 
                                                                rel="noreferrer" 
                                                                className="inline-flex items-center gap-1 text-[11px] text-sky-400 hover:text-sky-300 bg-sky-500/10 border border-sky-500/20 px-2 py-0.5 rounded-md transition"
                                                            >
                                                                <Receipt className="w-3 h-3" />
                                                                <span>Receipt ↗</span>
                                                            </a>
                                                        )}

                                                        {order.custom_logo_path && (
                                                            <a 
                                                                href={order.custom_logo_path.startsWith('/') || order.custom_logo_path.startsWith('http') ? order.custom_logo_path : `/storage/${order.custom_logo_path}`} 
                                                                target="_blank" 
                                                                rel="noreferrer" 
                                                                className="inline-flex items-center gap-1 text-[11px] text-[#D4AF5A] hover:text-[#F4D58D] bg-[#D4AF5A]/10 border border-[#D4AF5A]/20 px-2 py-0.5 rounded-md transition"
                                                                title="Customer uploaded a custom logo/photo for card print"
                                                            >
                                                                <ExternalLink className="w-3 h-3" />
                                                                <span>Custom Logo ↗</span>
                                                            </a>
                                                        )}
                                                    </div>
                                                </td>

                                                {/* Printed Card Proof */}
                                                <td className="px-5 py-4 align-top">
                                                    {order.physical_card_photo_path ? (
                                                        <div className="flex items-center gap-3">
                                                            <div 
                                                                onClick={() => setViewingPhotoModal(order)}
                                                                className="relative w-16 h-10 rounded-xl overflow-hidden border border-emerald-500/40 bg-black cursor-pointer group shadow-sm shrink-0"
                                                                title="Click to view printed card photo"
                                                            >
                                                                <img 
                                                                    src={order.physical_card_photo_path.startsWith('http') || order.physical_card_photo_path.startsWith('/') ? order.physical_card_photo_path : `/storage/${order.physical_card_photo_path}`} 
                                                                    alt="Physical card"
                                                                    className="w-full h-full object-cover group-hover:scale-105 transition"
                                                                />
                                                                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition">
                                                                    <Eye className="w-3.5 h-3.5 text-white" />
                                                                </div>
                                                            </div>
                                                            <div>
                                                                <button
                                                                    onClick={() => setViewingPhotoModal(order)}
                                                                    className="text-[11px] font-semibold text-emerald-400 hover:text-emerald-300 flex items-center gap-1 transition"
                                                                >
                                                                    <Eye className="w-3 h-3" /> View / Edit
                                                                </button>
                                                                <span className="text-[10px] t-text-muted block mt-0.5">Photo verified</span>
                                                            </div>
                                                        </div>
                                                    ) : (
                                                        <button
                                                            onClick={() => {
                                                                setSelectedFile(null);
                                                                setFilePreview(null);
                                                                setUploadModalOrder(order);
                                                            }}
                                                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl t-bg-surface hover:t-bg-subtle border border-dashed t-border hover:border-[#D4AF5A]/50 t-text-secondary hover:t-text-primary text-[11px] font-medium transition"
                                                        >
                                                            <Camera className="w-3.5 h-3.5 text-[#D4AF5A]" />
                                                            <span>Upload Photo</span>
                                                        </button>
                                                    )}
                                                </td>

                                                {/* Shipping Details */}
                                                <td className="px-5 py-4 align-top space-y-1">
                                                    <div className="flex items-center gap-2">
                                                        <span className="font-semibold t-text-primary">{order.shipping_name}</span>
                                                        {order.shipping_region && (
                                                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                                                                order.shipping_region === 'metro_manila'
                                                                    ? 'bg-violet-500/15 border-violet-500/30 text-violet-400'
                                                                    : 'bg-[#D4AF5A]/15 border border-[#D4AF5A]/30 text-[#D4AF5A]'
                                                            }`}>
                                                                {order.shipping_region === 'metro_manila' ? 'Metro Manila' : 'Provincial'}
                                                            </span>
                                                        )}
                                                    </div>

                                                    <div className="text-[11px] t-text-secondary leading-relaxed max-w-xs break-words whitespace-pre-line">
                                                        <MapPin className="w-3 h-3 inline-block mr-1 t-text-muted align-text-bottom" />
                                                        {order.shipping_address}
                                                    </div>

                                                    <div className="text-[10px] t-text-muted flex items-center gap-1 pt-0.5">
                                                        <Calendar className="w-3 h-3 t-text-muted" />
                                                        <span>{new Date(order.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                                                    </div>
                                                </td>

                                                {/* Order Status */}
                                                <td className="px-5 py-4 align-top">
                                                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold border ${
                                                        order.status === 'completed' || order.status === 'shipped'
                                                            ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400'
                                                            : order.status === 'processing'
                                                            ? 'bg-blue-500/15 border-blue-500/30 text-blue-400'
                                                            : order.status === 'cancelled'
                                                            ? 'bg-rose-500/15 border-rose-500/30 text-rose-400'
                                                            : 'bg-amber-500/15 border-amber-500/30 text-amber-400'
                                                    }`}>
                                                        {order.status === 'completed' && <CheckCircle2 className="w-3 h-3" />}
                                                        {order.status === 'shipped' && <Truck className="w-3 h-3" />}
                                                        {order.status === 'processing' && <Clock className="w-3 h-3" />}
                                                        <span>{order.status?.toUpperCase()}</span>
                                                    </span>
                                                </td>

                                                {/* Actions */}
                                                <td className="px-5 py-4 align-top text-right space-y-2">
                                                    <select 
                                                        value={order.payment_status}
                                                        onChange={(e) => handleUpdate(order.id, order.status, e.target.value)}
                                                        disabled={submittingId === order.id}
                                                        className="w-full t-bg-surface t-text-primary border t-border rounded-lg px-2.5 py-1 text-[11px] font-medium focus:border-[#D4AF5A] transition"
                                                    >
                                                        <option value="pending">Pay: Pending</option>
                                                        <option value="paid">Pay: Paid</option>
                                                        <option value="failed">Pay: Failed</option>
                                                    </select>

                                                    <select 
                                                        value={order.status}
                                                        onChange={(e) => handleUpdate(order.id, e.target.value, order.payment_status)}
                                                        disabled={submittingId === order.id}
                                                        className="w-full t-bg-surface t-text-primary border t-border rounded-lg px-2.5 py-1 text-[11px] font-medium focus:border-[#D4AF5A] transition"
                                                    >
                                                        <option value="pending">Status: Pending</option>
                                                        <option value="processing">Status: Processing</option>
                                                        <option value="shipped">Status: Shipped</option>
                                                        <option value="completed">Status: Completed</option>
                                                        <option value="cancelled">Status: Cancelled</option>
                                                    </select>
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    {orders?.links && (
                        <div className="p-4 border-t t-border t-bg-subtle">
                            <Pagination links={orders.links} />
                        </div>
                    )}
                </div>
            </div>

            {/* ── Manual Order Modal ── */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
                    <div className="w-full max-w-xl t-bg-card border t-border rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
                        <div className="p-6 border-b t-border flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-[#D4AF5A]/15 border border-[#D4AF5A]/30 flex items-center justify-center text-[#D4AF5A]">
                                    <Plus className="w-5 h-5" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold t-text-primary tracking-tight">Create Manual Order</h3>
                                    <p className="text-xs t-text-muted">Inject a physical NFC card order on behalf of a customer.</p>
                                </div>
                            </div>
                            <button 
                                onClick={() => setIsModalOpen(false)} 
                                className="t-text-muted hover:t-text-primary transition p-1"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="p-6 overflow-y-auto space-y-5">
                            <form onSubmit={submitManualOrder} className="space-y-4">
                                <div>
                                    <label className="block text-xs font-semibold t-text-secondary uppercase tracking-wider mb-1.5">Target User Account</label>
                                    <select 
                                        className="w-full t-bg-surface border t-border rounded-xl px-4 py-2.5 t-text-primary text-xs focus:border-[#D4AF5A] transition" 
                                        value={data.user_id} 
                                        onChange={e => setData('user_id', e.target.value)} 
                                        required
                                    >
                                        <option value="">-- Select a User --</option>
                                        {users.map(u => (
                                            <option key={u.id} value={u.id}>{u.name} ({u.email}) - {u.system_role}</option>
                                        ))}
                                    </select>
                                    {errors.user_id && <div className="text-rose-400 text-xs mt-1">{errors.user_id}</div>}
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold t-text-secondary uppercase tracking-wider mb-1.5">NFC Design Template</label>
                                    <select 
                                        className="w-full t-bg-surface border t-border rounded-xl px-4 py-2.5 t-text-primary text-xs focus:border-[#D4AF5A] transition" 
                                        value={data.nfc_design_id} 
                                        onChange={e => {
                                             const designId = e.target.value;
                                            setData('nfc_design_id', designId);
                                            if (designId) {
                                                const selected = designs.find(d => d.id.toString() === designId);
                                                if (selected) setData('amount', selected.price);
                                            }
                                        }}
                                    >
                                        <option value="">-- No Design (Standard Card) --</option>
                                        {designs.map(d => (
                                            <option key={d.id} value={d.id}>{d.name} (PHP {d.price})</option>
                                        ))}
                                    </select>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs font-semibold t-text-secondary uppercase tracking-wider mb-1.5">Recipient Full Name</label>
                                        <input 
                                            className="w-full t-bg-surface border t-border rounded-xl px-4 py-2 t-text-primary text-xs focus:border-[#D4AF5A] transition" 
                                            type="text" 
                                            value={data.shipping_name} 
                                            onChange={e => setData('shipping_name', e.target.value)} 
                                            required 
                                            placeholder="Recipient name"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold t-text-secondary uppercase tracking-wider mb-1.5">Contact Phone Number</label>
                                        <input 
                                            className="w-full t-bg-surface border t-border rounded-xl px-4 py-2 t-text-primary text-xs focus:border-[#D4AF5A] transition" 
                                            type="text" 
                                            value={data.contact_number} 
                                            onChange={e => setData('contact_number', e.target.value)} 
                                            required 
                                            placeholder="+63 912 345 6789"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold t-text-secondary uppercase tracking-wider mb-1.5">Shipping Address</label>
                                    <textarea 
                                        className="w-full t-bg-surface border t-border rounded-xl px-4 py-2.5 t-text-primary text-xs focus:border-[#D4AF5A] transition" 
                                        rows={3} 
                                        value={data.shipping_address} 
                                        onChange={e => setData('shipping_address', e.target.value)} 
                                        required 
                                        placeholder="Full delivery street address, city, postal code"
                                    />
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs font-semibold t-text-secondary uppercase tracking-wider mb-1.5">Amount (PHP)</label>
                                        <input 
                                            className="w-full t-bg-surface border t-border rounded-xl px-4 py-2 t-text-primary text-xs focus:border-[#D4AF5A] transition" 
                                            type="number" 
                                            step="0.01" 
                                            value={data.amount} 
                                            onChange={e => setData('amount', e.target.value)} 
                                            required 
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold t-text-secondary uppercase tracking-wider mb-1.5">Payment Method</label>
                                        <input 
                                            className="w-full t-bg-surface border t-border rounded-xl px-4 py-2 t-text-primary text-xs focus:border-[#D4AF5A] transition" 
                                            type="text" 
                                            value={data.payment_method} 
                                            onChange={e => setData('payment_method', e.target.value)} 
                                            placeholder="GCash, Bank, Manual, etc."
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs font-semibold t-text-secondary uppercase tracking-wider mb-1.5">Initial Order Status</label>
                                        <select 
                                            className="w-full t-bg-surface border t-border rounded-xl px-4 py-2 t-text-primary text-xs focus:border-[#D4AF5A] transition" 
                                            value={data.status} 
                                            onChange={e => setData('status', e.target.value)}
                                        >
                                            <option value="pending">Pending</option>
                                            <option value="processing">Processing</option>
                                            <option value="shipped">Shipped</option>
                                            <option value="completed">Completed</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold t-text-secondary uppercase tracking-wider mb-1.5">Payment Status</label>
                                        <select 
                                            className="w-full t-bg-surface border t-border rounded-xl px-4 py-2 t-text-primary text-xs focus:border-[#D4AF5A] transition" 
                                            value={data.payment_status} 
                                            onChange={e => setData('payment_status', e.target.value)}
                                        >
                                            <option value="pending">Pending</option>
                                            <option value="paid">Paid</option>
                                            <option value="failed">Failed</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="flex items-center justify-end gap-3 pt-4 border-t t-border">
                                    <button 
                                        type="button" 
                                        onClick={() => setIsModalOpen(false)} 
                                        className="px-4 py-2 rounded-xl t-bg-surface hover:t-bg-subtle t-text-secondary hover:t-text-primary text-xs font-semibold border t-border transition"
                                    >
                                        Cancel
                                    </button>
                                    <button 
                                        type="submit" 
                                        disabled={processing} 
                                        className="px-5 py-2 rounded-xl bg-[#D4AF5A] hover:bg-[#F4D58D] text-[#0D0D0F] text-xs font-bold shadow-md transition disabled:opacity-50"
                                    >
                                        {processing ? 'Saving...' : 'Create Order Record'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}

            {/* ── Upload Physical Card Photo Modal ── */}
            {uploadModalOrder && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
                    <div className="w-full max-w-lg t-bg-card border t-border rounded-2xl shadow-2xl overflow-hidden">
                        <div className="p-6 border-b t-border flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-[#D4AF5A]/15 border border-[#D4AF5A]/30 flex items-center justify-center text-[#D4AF5A]">
                                    <Camera className="w-5 h-5" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold t-text-primary tracking-tight">Upload Printed Card Photo</h3>
                                    <p className="text-xs t-text-muted">
                                        Order #{uploadModalOrder.id} • {uploadModalOrder.user?.name || uploadModalOrder.shipping_name}
                                    </p>
                                </div>
                            </div>
                            <button 
                                onClick={() => {
                                    setUploadModalOrder(null);
                                    setSelectedFile(null);
                                    setFilePreview(null);
                                }} 
                                className="t-text-muted hover:t-text-primary transition p-1"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={handleUploadPhoto} className="p-6 space-y-5">
                            <div>
                                <label className="block text-xs font-semibold t-text-secondary uppercase tracking-wider mb-2">
                                    Physical Card Photo (JPEG, PNG, WEBP)
                                </label>
                                
                                <div className="border-2 border-dashed t-border hover:border-[#D4AF5A]/50 rounded-2xl p-6 text-center t-bg-surface cursor-pointer relative transition">
                                    <input 
                                        type="file" 
                                        accept="image/jpeg,image/png,image/jpg,image/webp" 
                                        onChange={handleFileChange}
                                        required
                                        className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                                    />

                                    {filePreview ? (
                                        <div className="space-y-3">
                                            <img 
                                                src={filePreview} 
                                                alt="Preview" 
                                                className="max-h-48 mx-auto rounded-xl object-contain shadow-2xl border t-border" 
                                            />
                                            <p className="text-xs text-[#D4AF5A] font-semibold">
                                                Click or drop a different image to replace
                                            </p>
                                        </div>
                                    ) : (
                                        <div className="space-y-2">
                                            <div className="w-12 h-12 rounded-full bg-[#D4AF5A]/15 flex items-center justify-center mx-auto text-[#D4AF5A]">
                                                <Upload className="w-6 h-6" />
                                            </div>
                                            <div className="text-sm font-semibold t-text-primary">
                                                Choose or drag card photo here
                                            </div>
                                            <div className="text-xs t-text-muted">
                                                Upload clear, high-resolution photo of the manufactured card
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="flex items-center justify-end gap-3 pt-2">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setUploadModalOrder(null);
                                        setSelectedFile(null);
                                        setFilePreview(null);
                                    }}
                                    className="px-4 py-2 rounded-xl t-bg-surface hover:t-bg-subtle t-text-secondary hover:t-text-primary border t-border text-xs font-semibold transition"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={uploading || !selectedFile}
                                    className="px-5 py-2 rounded-xl bg-[#D4AF5A] hover:bg-[#F4D58D] text-[#0D0D0F] text-xs font-bold shadow-md transition disabled:opacity-50"
                                >
                                    {uploading ? 'Uploading...' : 'Save Card Photo'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* ── View Physical Card Photo Lightbox Modal ── */}
            {viewingPhotoModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
                    <div className="w-full max-w-2xl t-bg-card border t-border rounded-2xl shadow-2xl overflow-hidden flex flex-col">
                        <div className="p-6 border-b t-border flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                                    <CheckCircle2 className="w-5 h-5" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold t-text-primary tracking-tight">Manufactured Physical Card</h3>
                                    <p className="text-xs t-text-muted">
                                        {viewingPhotoModal.user?.name || viewingPhotoModal.shipping_name} (@{viewingPhotoModal.user?.username}) • {viewingPhotoModal.nfc_design?.name || 'NFC Card'}
                                    </p>
                                </div>
                            </div>
                            <button 
                                onClick={() => setViewingPhotoModal(null)} 
                                className="t-text-muted hover:t-text-primary transition p-1"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="p-6 space-y-6 text-center">
                            <div className="bg-black/60 rounded-2xl p-4 border t-border flex items-center justify-center overflow-hidden">
                                <img 
                                    src={viewingPhotoModal.physical_card_photo_path.startsWith('http') || viewingPhotoModal.physical_card_photo_path.startsWith('/') ? viewingPhotoModal.physical_card_photo_path : `/storage/${viewingPhotoModal.physical_card_photo_path}`}
                                    alt="Physical Card Photo"
                                    className="max-h-[380px] w-auto max-w-full object-contain rounded-xl shadow-2xl"
                                />
                            </div>

                            <div className="flex items-center justify-between flex-wrap gap-3">
                                <div className="flex items-center gap-2">
                                    <a
                                        href={viewingPhotoModal.physical_card_photo_path.startsWith('http') || viewingPhotoModal.physical_card_photo_path.startsWith('/') ? viewingPhotoModal.physical_card_photo_path : `/storage/${viewingPhotoModal.physical_card_photo_path}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl t-bg-surface hover:t-bg-subtle t-text-primary text-xs font-semibold border t-border transition"
                                    >
                                        <ExternalLink className="w-3.5 h-3.5 text-[#D4AF5A]" />
                                        <span>Full Resolution ↗</span>
                                    </a>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            const targetOrder = viewingPhotoModal;
                                            setViewingPhotoModal(null);
                                            setSelectedFile(null);
                                            setFilePreview(null);
                                            setUploadModalOrder(targetOrder);
                                        }}
                                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#D4AF5A]/15 hover:bg-[#D4AF5A]/25 text-[#D4AF5A] text-xs font-semibold border border-[#D4AF5A]/30 transition"
                                    >
                                        <Camera className="w-3.5 h-3.5" />
                                        <span>Replace Photo</span>
                                    </button>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => handleDeletePhoto(viewingPhotoModal.id)}
                                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 text-xs font-semibold border border-rose-500/20 transition"
                                >
                                    <Trash2 className="w-3.5 h-3.5" />
                                    <span>Delete Photo</span>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </DashboardLayout>
    );
}

