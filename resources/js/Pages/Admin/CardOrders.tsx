import { Head, router, useForm } from '@inertiajs/react';
import DashboardLayout from '@/Layouts/DashboardLayout';
import Pagination from '@/Components/Pagination';
import { useState, useEffect } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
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
    Phone,
    SmartphoneNfc,
    QrCode,
    Copy,
    Check,
    ShieldAlert,
    History,
    RefreshCw,
    Send,
    Download,
    Printer
} from 'lucide-react';

interface CardOrdersProps {
    orders: any;
    inventoryCards?: any;
    unassignedStockCards?: any[];
    users?: any[];
    designs?: any[];
    activationStats?: {
        total_cards: number;
        unassigned_stock?: number;
        awaiting_activation: number;
        activated: number;
        suspended: number;
        replacement: number;
    };
    filters?: Record<string, string>;
}

export default function CardOrders({ orders, inventoryCards, unassignedStockCards = [], users = [], designs = [], activationStats, filters = {} }: CardOrdersProps) {
    const initialTab = () => {
        if (typeof window !== 'undefined') {
            const params = new URLSearchParams(window.location.search);
            if (params.get('tab') === 'inventory' || params.has('inventory_page') || params.has('inventory_search') || params.has('inventory_type') || params.has('inventory_status')) {
                return 'inventory';
            }
        }
        return (filters?.tab as 'orders' | 'inventory') || 'orders';
    };

    const [activeTab, setActiveTab] = useState<'orders' | 'inventory'>(initialTab);
    const [submittingId, setSubmittingId] = useState<number | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isGeneratingBlank, setIsGeneratingBlank] = useState(false);
    const [qrModalCard, setQrModalCard] = useState<any>(null);
    const [qrCopied, setQrCopied] = useState(false);
    const [uploadModalOrder, setUploadModalOrder] = useState<any>(null);
    const [paymentModalOrder, setPaymentModalOrder] = useState<any>(null);
    const [paymentModalMethod, setPaymentModalMethod] = useState<string>('GCash');
    const [paymentModalRef, setPaymentModalRef] = useState<string>('');
    const [paymentModalError, setPaymentModalError] = useState<string | null>(null);
    const [viewingPhotoModal, setViewingPhotoModal] = useState<any>(null);
    const [managingOrder, setManagingOrder] = useState<any>(null);
    const [selectedStockCardId, setSelectedStockCardId] = useState<string>('');
    const [overrideReason, setOverrideReason] = useState('');
    const [shippingTracking, setShippingTracking] = useState('');
    const [shippingCourier, setShippingCourier] = useState('LBC Express');
    const [actualShippingCost, setActualShippingCost] = useState('');
    const [courierReceiptNo, setCourierReceiptNo] = useState('');
    const [courierReceiptFile, setCourierReceiptFile] = useState<File | null>(null);
    const [copiedUrl, setCopiedUrl] = useState(false);

    useEffect(() => {
        if (managingOrder) {
            setShippingTracking(managingOrder.tracking_number || '');
            setShippingCourier(managingOrder.courier_name || 'LBC Express');
            setActualShippingCost(managingOrder.actual_shipping_cost !== null && managingOrder.actual_shipping_cost !== undefined ? String(managingOrder.actual_shipping_cost) : '');
            setCourierReceiptNo(managingOrder.courier_receipt_no || '');
            setCourierReceiptFile(null);
        }
    }, [managingOrder]);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [filePreview, setFilePreview] = useState<string | null>(null);
    const [uploading, setUploading] = useState(false);
    const [statusFilter, setStatusFilter] = useState<'pending_ongoing' | 'all' | 'completed' | 'cancelled'>((filters?.status as any) || 'pending_ongoing');
    const [typeFilter, setTypeFilter] = useState<'all' | 'individual' | 'team'>((filters?.type as any) || 'all');
    const [cardStatusFilter, setCardStatusFilter] = useState<string>((filters?.card_status as string) || 'all');
    const [search, setSearch] = useState(filters?.search || '');

    const [inventorySearch, setInventorySearch] = useState(filters?.inventory_search || '');
    const [inventoryType, setInventoryType] = useState(filters?.inventory_type || 'all');
    const [inventoryStatus, setInventoryStatus] = useState(filters?.inventory_status || 'all');

    const ordersList = orders?.data || [];
    const inventoryCardsList = inventoryCards?.data || [];

    const handleTabChange = (tab: 'orders' | 'inventory') => {
        setActiveTab(tab);
        if (typeof window !== 'undefined') {
            const url = new URL(window.location.href);
            url.searchParams.set('tab', tab);
            window.history.replaceState({}, '', url.toString());
        }
    };

    const applyOrderFilters = (newParams: { search?: string; status?: string; type?: string; card_status?: string }) => {
        const query: Record<string, any> = {
            tab: 'orders',
            search: newParams.search !== undefined ? newParams.search : search,
            status: newParams.status !== undefined ? newParams.status : statusFilter,
            type: newParams.type !== undefined ? newParams.type : typeFilter,
            card_status: newParams.card_status !== undefined ? newParams.card_status : cardStatusFilter,
        };
        Object.keys(query).forEach(key => {
            if (!query[key] || query[key] === 'all') delete query[key];
        });
        router.get(route('admin.card-orders.index'), query, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    };

    const applyInventoryFilters = (newParams: { inventory_search?: string; inventory_type?: string; inventory_status?: string }) => {
        const query: Record<string, any> = {
            tab: 'inventory',
            inventory_search: newParams.inventory_search !== undefined ? newParams.inventory_search : inventorySearch,
            inventory_type: newParams.inventory_type !== undefined ? newParams.inventory_type : inventoryType,
            inventory_status: newParams.inventory_status !== undefined ? newParams.inventory_status : inventoryStatus,
        };
        Object.keys(query).forEach(key => {
            if (!query[key] || query[key] === 'all') delete query[key];
        });
        router.get(route('admin.card-orders.index'), query, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    };

    const blankForm = useForm({
        quantity: 1,
        account_type: 'personal',
        label: 'General Handout Stock',
    });

    const submitBlankCards = (e: React.FormEvent) => {
        e.preventDefault();
        blankForm.post('/admin/cards/generate-blank', {
            preserveScroll: true,
            onSuccess: () => {
                setIsGeneratingBlank(false);
                blankForm.reset();
                setActiveTab('inventory');
            }
        });
    };

    const handleDownloadQr = (cardUid: string) => {
        const canvas = document.getElementById('fulfillment-qr-canvas') as HTMLCanvasElement;
        if (!canvas) return;
        const pngUrl = canvas.toDataURL('image/png');
        const downloadLink = document.createElement('a');
        downloadLink.href = pngUrl;
        downloadLink.download = `ArhiLikha-Card-${cardUid}.png`;
        document.body.appendChild(downloadLink);
        downloadLink.click();
        document.body.removeChild(downloadLink);
    };

    const filteredOrders = ordersList;

    const countPendingOngoing = orders?.total_pending_ongoing ?? ordersList.filter((o: any) => o.status !== 'completed' && o.status !== 'cancelled').length;
    const countCompleted = orders?.total_completed ?? ordersList.filter((o: any) => o.status === 'completed').length;
    const countCancelled = orders?.total_cancelled ?? ordersList.filter((o: any) => o.status === 'cancelled').length;

    const countTeamOrders = ordersList.filter((o: any) =>
        o.order_type === 'team' || !!o.business_id || !!o.business || !!o.user?.parent_id || !!o.user?.parent_account
    ).length;
    const countIndividualOrders = ordersList.length - countTeamOrders;

    const isCashPayment = (method?: string | null) => {
        if (!method) return false;
        const m = method.trim().toLowerCase();
        return m === 'cash' || m === 'cod' || m.includes('cash') || m === 'in-person' || m === 'in person' || m === 'cash on delivery' || m === 'cash on hand';
    };

    const { data, setData, post, processing, errors, reset } = useForm({
        user_id: '',
        nfc_design_id: '',
        card_source: 'mint' as 'mint' | 'stock',
        card_id: '',
        account_type: 'personal',
        shipping_name: '',
        shipping_address: '',
        contact_number: '',
        status: 'completed',
        payment_status: 'paid',
        amount: '0',
        payment_method: 'GCash',
        payment_reference: '',
    });

    const handleUpdate = (id: number, status: string, payment_status: string, payment_method?: string, payment_reference?: string) => {
        if (payment_status !== 'paid' && !confirm('Are you sure you want to update this order?')) return;

        setSubmittingId(id);
        const payload: Record<string, any> = { status, payment_status };
        if (payment_method !== undefined) payload.payment_method = payment_method;
        if (payment_reference !== undefined) payload.payment_reference = payment_reference;

        router.patch(`/admin/card-orders/${id}`, payload, {
            preserveScroll: true,
            onFinish: () => setSubmittingId(null),
            onError: (errors) => {
                alert('Error updating status: ' + JSON.stringify(errors));
                console.error(errors);
            }
        });
    };

    const handleConfirmPaid = () => {
        if (!paymentModalOrder) return;
        if (!isCashPayment(paymentModalMethod) && (!paymentModalRef || !paymentModalRef.trim())) {
            setPaymentModalError('Payment reference number is required for online/bank payments.');
            return;
        }
        setPaymentModalError(null);
        handleUpdate(paymentModalOrder.id, paymentModalOrder.status, 'paid', paymentModalMethod, paymentModalRef.trim());
        setPaymentModalOrder(null);
    };

    const handleProvision = (orderId: number, accountType?: string) => {
        router.post(`/admin/card-orders/${orderId}/provision`, { account_type: accountType }, {
            preserveScroll: true,
            onSuccess: (page: any) => {
                const freshOrders = page?.props?.orders?.data || ordersList;
                const updated = freshOrders.find((o: any) => o.id === orderId);
                if (updated) setManagingOrder(updated);
            }
        });
    };

    const handleAssignStockCard = (orderId: number) => {
        if (!selectedStockCardId) {
            alert('Please select an unassigned blank card to assign.');
            return;
        }
        router.post(`/admin/card-orders/${orderId}/assign-card`, { card_id: selectedStockCardId }, {
            preserveScroll: true,
            onSuccess: (page: any) => {
                setSelectedStockCardId('');
                const freshOrders = page?.props?.orders?.data || ordersList;
                const updated = freshOrders.find((o: any) => o.id === orderId);
                if (updated) setManagingOrder(updated);
            }
        });
    };

    const handleSetCardAccountType = (cardId: number, accountType: 'personal' | 'business') => {
        router.post(`/admin/cards/${cardId}/action`, {
            action: 'set_account_type',
            account_type: accountType,
        }, {
            preserveScroll: true,
            onSuccess: () => {
                if (managingOrder?.nfc_card) {
                    setManagingOrder({
                        ...managingOrder,
                        nfc_card: {
                            ...managingOrder.nfc_card,
                            account_type: accountType,
                        }
                    });
                }
            }
        });
    };

    const handleReadyToShip = (cardId: number) => {
        router.post(`/admin/cards/${cardId}/ready-to-ship`, {}, {
            preserveScroll: true,
        });
    };

    const handleShipOrder = (orderId: number) => {
        if (!shippingTracking.trim()) {
            alert('Please enter a tracking number.');
            return;
        }
        const formData = new FormData();
        formData.append('tracking_number', shippingTracking.trim());
        formData.append('courier_name', shippingCourier.trim());
        if (actualShippingCost) formData.append('actual_shipping_cost', actualShippingCost);
        if (courierReceiptNo) formData.append('courier_receipt_no', courierReceiptNo);
        if (courierReceiptFile) formData.append('courier_receipt', courierReceiptFile);

        router.post(`/admin/card-orders/${orderId}/ship`, formData, {
            preserveScroll: true,
            onSuccess: () => {
                setShippingTracking('');
                setActualShippingCost('');
                setCourierReceiptNo('');
                setCourierReceiptFile(null);
                setManagingOrder(null);
            }
        });
    };

    const handleSaveCourierExpense = (orderId: number) => {
        if (!shippingTracking.trim()) {
            alert('Please enter a tracking number.');
            return;
        }
        if (!actualShippingCost || isNaN(Number(actualShippingCost))) {
            alert('Please enter a valid actual courier cost charged.');
            return;
        }
        const formData = new FormData();
        formData.append('tracking_number', shippingTracking.trim());
        formData.append('courier_name', shippingCourier.trim());
        formData.append('actual_shipping_cost', actualShippingCost);
        if (courierReceiptNo) formData.append('courier_receipt_no', courierReceiptNo);
        if (courierReceiptFile) formData.append('courier_receipt', courierReceiptFile);

        router.post(`/admin/card-orders/${orderId}/courier-expense`, formData, {
            preserveScroll: true,
            onSuccess: () => {
                setManagingOrder(null);
            }
        });
    };

    const handleDeliverOrder = (orderId: number) => {
        router.post(`/admin/card-orders/${orderId}/deliver`, {}, {
            preserveScroll: true,
            onSuccess: () => setManagingOrder(null),
        });
    };

    const handleCardAction = (cardId: number, action: string, reason = '') => {
        if (action === 'override_activate') {
            if (!reason.trim()) {
                alert('A mandatory justification reason is required for administrator override.');
                return;
            }
            if (!confirm('CONFIRM ADMIN OVERRIDE: This will manually activate the card without customer tap and record an audit log. Continue?')) {
                return;
            }
        } else if (!confirm(`Are you sure you want to execute action: ${action}?`)) {
            return;
        }

        router.post(`/admin/cards/${cardId}/action`, { action, reason }, {
            preserveScroll: true,
            onSuccess: () => {
                setOverrideReason('');
                setManagingOrder(null);
            }
        });
    };

    const submitManualOrder = (e: React.FormEvent) => {
        e.preventDefault();
        if (data.payment_status === 'paid' && !isCashPayment(data.payment_method)) {
            if (!data.payment_reference || !data.payment_reference.trim()) {
                alert('Payment reference number is required for paid online/bank transactions.');
                return;
            }
        }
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

                    <div className="flex items-center gap-2.5 self-start md:self-auto">
                        <button
                            type="button"
                            onClick={() => setIsGeneratingBlank(true)}
                            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] text-white text-xs font-bold shadow-md transition-all border t-border cursor-pointer"
                        >
                            <Sparkles className="w-4 h-4 text-[#D4AF5A]" />
                            <span>Pre-Print Blank Cards</span>
                        </button>

                        <button
                            type="button"
                            onClick={() => setIsModalOpen(true)}
                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#D4AF5A] hover:bg-[#F4D58D] text-[#0D0D0F] text-xs font-bold shadow-md transition-all active:scale-[0.98] cursor-pointer"
                        >
                            <Plus className="w-4 h-4" />
                            <span>Add Manual Order</span>
                        </button>
                    </div>
                </div>

                {/* Telemetry KPI Strip */}
                <div className="hidden sm:grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <button
                        type="button"
                        onClick={() => setStatusFilter('all')}
                        className={`text-left p-4 rounded-2xl t-bg-card border shadow-sm space-y-1 transition-all hover:scale-[1.01] cursor-pointer group ${statusFilter === 'all' ? 'border-[#D4AF5A] ring-1 ring-[#D4AF5A]/50' : 't-border hover:border-[#D4AF5A]/40'
                            }`}
                    >
                        <div className="flex items-center justify-between text-xs t-text-muted group-hover:text-[#D4AF5A] transition-colors">
                            <span>Total Orders</span>
                            <Package className="w-4 h-4 text-[#D4AF5A]" />
                        </div>
                        <div className="text-2xl font-bold t-text-primary tracking-tight">
                            {orders?.total ?? ordersList.length}
                        </div>
                        <div className="text-[11px] t-text-muted flex items-center justify-between">
                            <span>Registered batches</span>
                            <span className="text-[10px] text-[#D4AF5A] opacity-0 group-hover:opacity-100 transition-opacity">View all</span>
                        </div>
                    </button>

                    <button
                        type="button"
                        onClick={() => setStatusFilter('pending_ongoing')}
                        className={`text-left p-4 rounded-2xl t-bg-card border shadow-sm space-y-1 transition-all hover:scale-[1.01] cursor-pointer group ${statusFilter === 'pending_ongoing' ? 'border-amber-500 ring-1 ring-amber-500/50' : 't-border hover:border-amber-500/40'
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
                        className={`text-left p-4 rounded-2xl t-bg-card border shadow-sm space-y-1 transition-all hover:scale-[1.01] cursor-pointer group ${statusFilter === 'completed' ? 'border-emerald-500 ring-1 ring-emerald-500/50' : 't-border hover:border-emerald-500/40'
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
                        className={`text-left p-4 rounded-2xl t-bg-card border shadow-sm space-y-1 transition-all hover:scale-[1.01] cursor-pointer group ${typeFilter !== 'all' ? 'border-[#D4AF5A] ring-1 ring-[#D4AF5A]/50' : 't-border hover:border-[#D4AF5A]/40'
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

                {/* Hardware Card Self-Activation Telemetry Overview */}
                <div className="hidden sm:block p-5 rounded-2xl bg-gradient-to-r from-zinc-50 to-zinc-100 dark:from-[#141726] dark:to-[#0E101B] border border-zinc-200 dark:border-[#D4AF5A]/30 shadow-sm dark:shadow-md">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                        <div className="flex items-center gap-2.5">
                            <span className="p-1.5 rounded-lg bg-[#D4AF5A]/20 text-[#D4AF5A]">
                                <SmartphoneNfc className="w-4 h-4" />
                            </span>
                            <div>
                                <h2 className="text-sm font-bold text-zinc-900 dark:text-white tracking-tight">Customer Card Self-Activation Governance</h2>
                                <p className="text-[11px] text-zinc-500 dark:text-[#A1A1AA]">Physical tags are provisioned by staff and activated exclusively by customers upon tap or QR scan. Click any category to view.</p>
                            </div>
                        </div>

                        {cardStatusFilter !== 'all' && (
                            <button
                                type="button"
                                onClick={() => {
                                    setCardStatusFilter('all');
                                    applyOrderFilters({ card_status: 'all' });
                                }}
                                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-bold bg-[#D4AF5A]/20 hover:bg-[#D4AF5A]/30 border border-[#D4AF5A]/40 text-[#D4AF5A] transition cursor-pointer self-start sm:self-auto"
                            >
                                <X className="w-3.5 h-3.5" />
                                <span>Reset Card Filter</span>
                            </button>
                        )}
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-left">
                        {/* 1. Total Physical Hardware Cards */}
                        <button
                            type="button"
                            onClick={() => {
                                handleTabChange('orders');
                                setCardStatusFilter('all');
                                applyOrderFilters({ card_status: 'all', status: 'all' });
                            }}
                            className={`p-3 rounded-xl text-left transition-all cursor-pointer group hover:scale-[1.02] ${
                                activeTab === 'orders' && cardStatusFilter === 'all'
                                    ? 'bg-white dark:bg-white/[0.08] border border-[#D4AF5A]/60 ring-1 ring-[#D4AF5A]/40 shadow-sm'
                                    : 'bg-white/80 dark:bg-white/[0.03] border border-zinc-200 dark:border-white/[0.06] hover:border-[#D4AF5A]/40 dark:hover:border-white/20'
                            }`}
                        >
                            <div className="text-[11px] text-zinc-500 dark:text-[#A1A1AA] flex items-center justify-between">
                                <span>Total Hardware Cards</span>
                                <span className="text-[9px] text-[#D4AF5A] opacity-0 group-hover:opacity-100 transition-opacity">View all</span>
                            </div>
                            <div className="text-xl font-bold text-zinc-900 dark:text-white mt-0.5">{activationStats?.total_cards ?? 0}</div>
                        </button>

                        {/* 2. Blank Handout Stock */}
                        <button
                            type="button"
                            onClick={() => {
                                handleTabChange('inventory');
                                setInventoryStatus('unassigned');
                                applyInventoryFilters({ inventory_status: 'unassigned' });
                            }}
                            className={`p-3 rounded-xl text-left transition-all cursor-pointer group hover:scale-[1.02] ${
                                activeTab === 'inventory' && inventoryStatus === 'unassigned'
                                    ? 'bg-[#D4AF5A]/15 border border-[#D4AF5A] ring-1 ring-[#D4AF5A]/50 shadow-sm'
                                    : 'bg-white/80 dark:bg-white/[0.03] border border-zinc-200 dark:border-[#D4AF5A]/30 hover:border-[#D4AF5A]'
                            }`}
                        >
                            <div className="text-[11px] text-[#8A6D24] dark:text-[#D4AF5A] font-semibold flex items-center justify-between">
                                <span>Blank Handout Stock</span>
                                <span className="text-[9px] text-[#D4AF5A] opacity-0 group-hover:opacity-100 transition-opacity">View stock</span>
                            </div>
                            <div className="text-xl font-bold text-[#8A6D24] dark:text-[#D4AF5A] mt-0.5">{activationStats?.unassigned_stock ?? inventoryCardsList.length}</div>
                        </button>

                        {/* 3. Awaiting Activation */}
                        <button
                            type="button"
                            onClick={() => {
                                handleTabChange('orders');
                                setCardStatusFilter('awaiting_activation');
                                applyOrderFilters({ card_status: 'awaiting_activation' });
                            }}
                            className={`p-3 rounded-xl text-left transition-all cursor-pointer group hover:scale-[1.02] ${
                                activeTab === 'orders' && cardStatusFilter === 'awaiting_activation'
                                    ? 'bg-amber-500/15 border border-amber-500 ring-1 ring-amber-500/50 shadow-sm'
                                    : 'bg-white/80 dark:bg-white/[0.03] border border-zinc-200 dark:border-white/[0.06] hover:border-amber-500/50'
                            }`}
                        >
                            <div className="text-[11px] text-amber-700 dark:text-amber-300 flex items-center justify-between">
                                <span>Awaiting Activation</span>
                                <span className="text-[9px] text-amber-500 dark:text-amber-400 opacity-0 group-hover:opacity-100 transition-opacity">Filter</span>
                            </div>
                            <div className="text-xl font-bold text-amber-600 dark:text-amber-400 mt-0.5">{activationStats?.awaiting_activation ?? 0}</div>
                        </button>

                        {/* 4. Customer Activated */}
                        <button
                            type="button"
                            onClick={() => {
                                handleTabChange('orders');
                                setCardStatusFilter('active');
                                applyOrderFilters({ card_status: 'active' });
                            }}
                            className={`p-3 rounded-xl text-left transition-all cursor-pointer group hover:scale-[1.02] ${
                                activeTab === 'orders' && cardStatusFilter === 'active'
                                    ? 'bg-emerald-500/15 border border-emerald-500 ring-1 ring-emerald-500/50 shadow-sm'
                                    : 'bg-white/80 dark:bg-white/[0.03] border border-zinc-200 dark:border-white/[0.06] hover:border-emerald-500/50'
                            }`}
                        >
                            <div className="text-[11px] text-emerald-700 dark:text-emerald-300 flex items-center justify-between">
                                <span>Customer Activated</span>
                                <span className="text-[9px] text-emerald-500 dark:text-emerald-400 opacity-0 group-hover:opacity-100 transition-opacity">Filter</span>
                            </div>
                            <div className="text-xl font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">{activationStats?.activated ?? 0}</div>
                        </button>

                        {/* 5. Suspended */}
                        <button
                            type="button"
                            onClick={() => {
                                handleTabChange('orders');
                                setCardStatusFilter('suspended');
                                applyOrderFilters({ card_status: 'suspended' });
                            }}
                            className={`p-3 rounded-xl text-left transition-all cursor-pointer group hover:scale-[1.02] ${
                                activeTab === 'orders' && cardStatusFilter === 'suspended'
                                    ? 'bg-rose-500/15 border border-rose-500 ring-1 ring-rose-500/50 shadow-sm'
                                    : 'bg-white/80 dark:bg-white/[0.03] border border-zinc-200 dark:border-white/[0.06] hover:border-rose-500/50'
                            }`}
                        >
                            <div className="text-[11px] text-rose-300 flex items-center justify-between">
                                <span>Suspended</span>
                                <span className="text-[9px] text-rose-400 opacity-0 group-hover:opacity-100 transition-opacity">Filter</span>
                            </div>
                            <div className="text-xl font-bold text-rose-400 mt-0.5">{activationStats?.suspended ?? 0}</div>
                        </button>

                        {/* 6. Replacements Issued */}
                        <button
                            type="button"
                            onClick={() => {
                                handleTabChange('orders');
                                setCardStatusFilter('replacement');
                                applyOrderFilters({ card_status: 'replacement' });
                            }}
                            className={`p-3 rounded-xl text-left transition-all cursor-pointer group hover:scale-[1.02] ${
                                activeTab === 'orders' && cardStatusFilter === 'replacement'
                                    ? 'bg-purple-500/15 border border-purple-500 ring-1 ring-purple-500/50'
                                    : 'bg-white/[0.03] border border-white/[0.06] hover:border-purple-500/50'
                            }`}
                        >
                            <div className="text-[11px] text-purple-300 flex items-center justify-between">
                                <span>Replacements Issued</span>
                                <span className="text-[9px] text-purple-400 opacity-0 group-hover:opacity-100 transition-opacity">Filter</span>
                            </div>
                            <div className="text-xl font-bold text-purple-400 mt-0.5">{activationStats?.replacement ?? 0}</div>
                        </button>
                    </div>
                </div>

                {/* View Tabs: Customer Orders vs Blank Stock & Handouts */}
                <div className="flex items-center gap-3 border-b t-border pb-3">
                    <button
                        type="button"
                        onClick={() => handleTabChange('orders')}
                        className={`px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer ${activeTab === 'orders'
                                ? 'bg-[#D4AF5A] text-[#0D0D12] shadow-md ring-1 ring-[#D4AF5A]/50'
                                : 't-bg-card border t-border t-text-muted hover:t-text-primary'
                            }`}
                    >
                        <Package className="w-4 h-4" />
                        <span>Customer Orders ({orders?.total ?? ordersList.length})</span>
                    </button>

                    <button
                        type="button"
                        onClick={() => handleTabChange('inventory')}
                        className={`px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer ${activeTab === 'inventory'
                                ? 'bg-[#D4AF5A] text-[#0D0D12] shadow-md ring-1 ring-[#D4AF5A]/50'
                                : 't-bg-card border t-border t-text-muted hover:t-text-primary'
                            }`}
                    >
                        <SmartphoneNfc className="w-4 h-4" />
                        <span>Blank Stock &amp; Handouts ({activationStats?.unassigned_stock ?? inventoryCards?.total ?? inventoryCardsList.length})</span>
                    </button>
                </div>

                {activeTab === 'orders' ? (
                    <>
                        {/* Filters & Search Toolbar */}
                        <div className="p-4 rounded-2xl t-bg-card border t-border shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                            {/* Status & Source Filter Tabs */}
                            <div className="flex flex-wrap items-center gap-3">
                                {/* Status Pills */}
                                <div className="flex items-center gap-1.5 p-1 rounded-xl t-bg-surface border t-border">
                                    <button
                                        onClick={() => {
                                            setStatusFilter('pending_ongoing');
                                            applyOrderFilters({ status: 'pending_ongoing' });
                                        }}
                                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${statusFilter === 'pending_ongoing'
                                                ? 'bg-[#D4AF5A] text-[#0D0D0F] shadow-sm'
                                                : 't-text-muted hover:t-text-primary hover:t-bg-subtle'
                                            }`}
                                    >
                                        Active
                                    </button>

                                    <button
                                        onClick={() => {
                                            setStatusFilter('all');
                                            applyOrderFilters({ status: 'all' });
                                        }}
                                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${statusFilter === 'all'
                                                ? 'bg-[#D4AF5A] text-[#0D0D0F] shadow-sm'
                                                : 't-text-muted hover:t-text-primary hover:t-bg-subtle'
                                            }`}
                                    >
                                        All
                                    </button>

                                    <button
                                        onClick={() => {
                                            setStatusFilter('completed');
                                            applyOrderFilters({ status: 'completed' });
                                        }}
                                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${statusFilter === 'completed'
                                                ? 'bg-emerald-500 text-white shadow-sm'
                                                : 't-text-muted hover:t-text-primary hover:t-bg-subtle'
                                            }`}
                                    >
                                        Completed
                                    </button>

                                    <button
                                        onClick={() => {
                                            setStatusFilter('cancelled');
                                            applyOrderFilters({ status: 'cancelled' });
                                        }}
                                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${statusFilter === 'cancelled'
                                                ? 'bg-rose-600 text-white shadow-sm'
                                                : 't-text-muted hover:t-text-primary hover:t-bg-subtle'
                                            }`}
                                    >
                                        Cancelled
                                    </button>
                                </div>

                                {/* Source Pills */}
                                <div className="flex items-center gap-1.5 p-1 rounded-xl t-bg-surface border t-border">
                                    <button
                                        onClick={() => {
                                            setTypeFilter('all');
                                            applyOrderFilters({ type: 'all' });
                                        }}
                                        className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition ${typeFilter === 'all'
                                                ? 't-bg-subtle t-text-primary'
                                                : 't-text-muted hover:t-text-primary'
                                            }`}
                                    >
                                        All Sources
                                    </button>
                                    <button
                                        onClick={() => {
                                            setTypeFilter('team');
                                            applyOrderFilters({ type: 'team' });
                                        }}
                                        className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition ${typeFilter === 'team'
                                                ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30'
                                                : 't-text-muted hover:text-purple-400'
                                            }`}
                                    >
                                        <Users className="w-3 h-3" /> Team
                                    </button>
                                    <button
                                        onClick={() => {
                                            setTypeFilter('individual');
                                            applyOrderFilters({ type: 'individual' });
                                        }}
                                        className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition ${typeFilter === 'individual'
                                                ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                                                : 't-text-muted hover:text-blue-400'
                                            }`}
                                    >
                                        <User className="w-3 h-3" /> Individual
                                    </button>
                                </div>

                                {/* Active Card Status Filter Pill */}
                                {cardStatusFilter !== 'all' && (
                                    <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-[#D4AF5A]/15 border border-[#D4AF5A]/40 text-[#D4AF5A] shadow-sm animate-in fade-in">
                                        <SmartphoneNfc className="w-3.5 h-3.5" />
                                        <span>
                                            Hardware:{' '}
                                            {cardStatusFilter === 'awaiting_activation'
                                                ? 'Awaiting Activation'
                                                : cardStatusFilter === 'active'
                                                ? 'Customer Activated'
                                                : cardStatusFilter === 'suspended'
                                                ? 'Suspended'
                                                : cardStatusFilter === 'replacement'
                                                ? 'Replacements'
                                                : cardStatusFilter}
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setCardStatusFilter('all');
                                                applyOrderFilters({ card_status: 'all' });
                                            }}
                                            className="ml-1 hover:text-white transition p-0.5 rounded cursor-pointer"
                                            title="Clear card hardware filter"
                                        >
                                            <X className="w-3 h-3" />
                                        </button>
                                    </div>
                                )}
                            </div>

                            {/* Search Field */}
                            <div className="relative w-full lg:w-72">
                                <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 t-text-muted pointer-events-none" />
                                <input
                                    type="text"
                                    placeholder="Search customer, order, handle..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                            applyOrderFilters({ search });
                                        }
                                    }}
                                    className="w-full t-bg-surface border t-border rounded-xl pl-10 pr-4 py-2 t-text-primary text-xs placeholder:t-text-muted focus:outline-none focus:border-[#D4AF5A] focus:ring-1 focus:ring-[#D4AF5A]/50 transition"
                                />
                                {search && (
                                    <button
                                        onClick={() => {
                                            setSearch('');
                                            applyOrderFilters({ search: '' });
                                        }}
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
                                                            <div className="font-semibold t-text-primary flex flex-wrap items-center gap-1.5">
                                                                <Sparkles className="w-3.5 h-3.5 text-[#D4AF5A] shrink-0" />
                                                                <span>{order.nfc_design?.name || 'Standard Card'}</span>
                                                                {order.is_customized ? (
                                                                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#D4AF5A]/15 border border-[#D4AF5A]/30 text-[#D4AF5A]">
                                                                        Custom (+₱{Number(order.customization_fee || 0).toLocaleString()})
                                                                    </span>
                                                                ) : (
                                                                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-500/15 border border-slate-500/30 text-slate-300">
                                                                        Generic
                                                                    </span>
                                                                )}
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
                                                                <span className={`inline-block px-1.5 py-0.5 rounded text-[10px] font-bold border ${order.payment_status === 'paid'
                                                                        ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400'
                                                                        : order.payment_status === 'failed'
                                                                            ? 'bg-rose-500/15 border-rose-500/30 text-rose-400'
                                                                            : 'bg-amber-500/15 border-amber-500/30 text-amber-400'
                                                                    }`}>
                                                                    {order.payment_status?.toUpperCase()}
                                                                </span>
                                                                <span className="t-text-muted capitalize">({order.payment_method || 'manual'})</span>
                                                            </div>
                                                            {order.payment_reference && (
                                                                <div className="text-[10px] font-mono t-text-muted flex items-center gap-1 mt-0.5" title={`Reference: ${order.payment_reference}`}>
                                                                    <span className="text-[#D4AF5A] font-semibold">Ref:</span>
                                                                    <span className="truncate max-w-[130px]">{order.payment_reference}</span>
                                                                </div>
                                                            )}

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

                                                            {/* Engraving Specs if Customized */}
                                                            {order.is_customized && (
                                                                <div className="mt-2 p-2.5 rounded-xl bg-[#D4AF5A]/10 border border-[#D4AF5A]/30 text-[11px] space-y-0.5">
                                                                    <div className="font-bold text-[#D4AF5A] flex items-center gap-1 text-[10px] uppercase tracking-wider">
                                                                        <Sparkles className="w-3 h-3" />
                                                                        <span>Engraving Credentials</span>
                                                                    </div>
                                                                    {order.card_name && <div>Name: <strong className="t-text-primary">{order.card_name}</strong></div>}
                                                                    {order.card_company && <div className="t-text-muted">Company: <strong className="t-text-primary">{order.card_company}</strong></div>}
                                                                    {order.card_position && <div className="t-text-muted">Position: <strong className="t-text-primary">{order.card_position}</strong></div>}
                                                                    {order.card_contact_number && <div className="t-text-muted">Phone: <strong className="t-text-primary">{order.card_contact_number}</strong></div>}
                                                                    {order.card_email && <div className="t-text-muted">Email: <strong className="t-text-primary">{order.card_email}</strong></div>}
                                                                </div>
                                                            )}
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
                                                                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${order.shipping_region === 'metro_manila'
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

                                                            {order.tracking_number && (
                                                                <div className="mt-2 p-2 rounded-lg bg-white/[0.04] border t-border text-[11px] space-y-1">
                                                                    <div className="flex items-center justify-between">
                                                                        <span className="font-bold text-[#D4AF5A] flex items-center gap-1">
                                                                            <Truck className="w-3 h-3" />
                                                                            {order.courier_name || 'Courier'}
                                                                        </span>
                                                                        {order.actual_shipping_cost !== null && order.actual_shipping_cost !== undefined && (
                                                                            <span className="font-semibold text-rose-400">
                                                                                Expense: ₱{Number(order.actual_shipping_cost).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                                                            </span>
                                                                        )}
                                                                    </div>
                                                                    <div className="font-mono text-[10px] t-text-secondary truncate">
                                                                        Tracking: {order.tracking_number}
                                                                    </div>
                                                                    {order.courier_receipt_path && (
                                                                        <a
                                                                            href={`/storage/${order.courier_receipt_path}`}
                                                                            target="_blank"
                                                                            rel="noreferrer"
                                                                            className="inline-flex items-center gap-1 text-[10px] text-blue-400 hover:text-blue-300 font-medium transition"
                                                                        >
                                                                            <Receipt className="w-2.5 h-2.5" /> View Receipt
                                                                        </a>
                                                                    )}
                                                                    {order.acknowledged_at && (
                                                                        <div className="text-[10px] text-emerald-400 font-semibold flex items-center gap-1 pt-0.5">
                                                                            <CheckCircle2 className="w-2.5 h-2.5" /> Confirmed Received: {new Date(order.acknowledged_at).toLocaleDateString()}
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            )}
                                                        </td>

                                                        {/* Order & Card Hardware Status */}
                                                        <td className="px-5 py-4 align-top space-y-1.5">
                                                            <div>
                                                                <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold border ${order.status === 'completed' || order.status === 'shipped'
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
                                                            </div>

                                                            {/* Physical NFC Card Activation Status */}
                                                            {order.nfc_card ? (
                                                                <div className="pt-0.5">
                                                                    {order.nfc_card.status === 'active' ? (
                                                                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/15 border border-emerald-500/30 text-emerald-400">
                                                                            <CheckCircle2 className="w-3 h-3" />
                                                                            <span>Active &amp; Linked</span>
                                                                        </span>
                                                                    ) : (
                                                                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-[#D4AF5A]/15 border border-[#D4AF5A]/30 text-[#D4AF5A]">
                                                                            <SmartphoneNfc className="w-3 h-3" />
                                                                            <span>Awaiting Customer</span>
                                                                        </span>
                                                                    )}
                                                                    <span className="text-[10px] font-mono t-text-muted block mt-0.5">
                                                                        {order.nfc_card.card_uid}
                                                                    </span>
                                                                </div>
                                                            ) : (
                                                                <span className="text-[10px] t-text-muted block">
                                                                    Hardware Tag Pending
                                                                </span>
                                                            )}
                                                        </td>

                                                        {/* Actions */}
                                                        <td className="px-5 py-4 align-top text-right">
                                                            <div className="space-y-2 max-w-[170px] ml-auto">
                                                                <div className="flex items-center gap-1.5">
                                                                    <div className="relative flex-1">
                                                                        <select
                                                                            value={order.payment_status}
                                                                            onChange={(e) => {
                                                                                const val = e.target.value;
                                                                                if (val === 'paid') {
                                                                                    setPaymentModalOrder(order);
                                                                                    setPaymentModalMethod(order.payment_method || 'GCash');
                                                                                    setPaymentModalRef(order.payment_reference || '');
                                                                                    setPaymentModalError(null);
                                                                                } else {
                                                                                    handleUpdate(order.id, order.status, val);
                                                                                }
                                                                            }}
                                                                            disabled={submittingId === order.id}
                                                                            className={`w-full border rounded-lg px-2 py-1 text-[11px] font-bold focus:border-[#D4AF5A] focus:outline-none transition cursor-pointer appearance-none ${
                                                                                order.payment_status === 'paid'
                                                                                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                                                                                    : order.payment_status === 'failed'
                                                                                    ? 'bg-rose-500/10 border-rose-500/30 text-rose-400'
                                                                                    : 'bg-amber-500/10 border-amber-500/30 text-amber-400'
                                                                            }`}
                                                                        >
                                                                            <option value="pending">Pay: Pending</option>
                                                                            <option value="paid">Pay: Paid</option>
                                                                            <option value="failed">Pay: Failed</option>
                                                                        </select>
                                                                    </div>

                                                                    <div className="relative flex-1">
                                                                        <select
                                                                            value={order.status}
                                                                            onChange={(e) => handleUpdate(order.id, e.target.value, order.payment_status)}
                                                                            disabled={submittingId === order.id}
                                                                            className="w-full t-bg-surface t-text-primary border t-border rounded-lg px-2 py-1 text-[11px] font-semibold focus:border-[#D4AF5A] focus:outline-none transition cursor-pointer"
                                                                        >
                                                                            <option value="pending">Pending</option>
                                                                            <option value="processing">Processing</option>
                                                                            <option value="shipped">Shipped</option>
                                                                            <option value="completed">Completed</option>
                                                                            <option value="cancelled">Cancelled</option>
                                                                        </select>
                                                                    </div>
                                                                </div>

                                                                <button
                                                                    type="button"
                                                                    onClick={() => setManagingOrder(order)}
                                                                    className="w-full py-1.5 px-2.5 rounded-xl bg-gradient-to-r from-[#D4AF5A]/20 to-[#D4AF5A]/10 hover:from-[#D4AF5A]/30 hover:to-[#D4AF5A]/20 border border-[#D4AF5A]/40 text-[#D4AF5A] hover:text-[#F4D58D] text-[11px] font-bold flex items-center justify-center gap-1.5 shadow-sm transition active:scale-[0.97] cursor-pointer"
                                                                >
                                                                    <SmartphoneNfc className="w-3.5 h-3.5" />
                                                                    <span>{order.nfc_card ? 'Card Tag & QR' : 'Provision Card'}</span>
                                                                </button>

                                                                <button
                                                                    type="button"
                                                                    onClick={() => setManagingOrder(order)}
                                                                    className="w-full py-1 px-2.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border t-border text-xs font-semibold t-text-secondary hover:t-text-primary flex items-center justify-center gap-1.5 transition active:scale-[0.97] cursor-pointer"
                                                                    title="Encode or edit courier drop-off, waybill tracking, and receipt"
                                                                >
                                                                    <Truck className="w-3.5 h-3.5 text-[#D4AF5A]" />
                                                                    <span>🚚 Courier & Logistics</span>
                                                                </button>
                                                            </div>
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
                    </>
                ) : (
                    /* ── Blank Handout Cards (Inventory) ── */
                    <div className="space-y-4">
                        <div className="p-5 rounded-2xl t-bg-card border t-border shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div>
                                <h3 className="text-sm font-bold t-text-primary">Pre-Printed Blank Cards (Unassigned Handout Stock)</h3>
                                <p className="text-xs t-text-muted mt-0.5">
                                    Physical smart cards prepared without any initial customer or order data. Hand them out anywhere; recipients scan to register and self-activate.
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => setIsGeneratingBlank(true)}
                                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#D4AF5A] hover:bg-[#E8CB87] text-[#0D0D12] text-xs font-bold transition shadow-md shrink-0 cursor-pointer"
                            >
                                <Plus className="w-4 h-4" />
                                <span>Generate Blank Stock Cards</span>
                            </button>
                        </div>

                        {/* Blank Stock Search & Filters Toolbar */}
                        <div className="p-4 rounded-2xl t-bg-card border t-border shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                            <div className="flex flex-wrap items-center gap-3">
                                {/* Tier Pills */}
                                <div className="flex items-center gap-1.5 p-1 rounded-xl t-bg-surface border t-border">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setInventoryType('all');
                                            applyInventoryFilters({ inventory_type: 'all' });
                                        }}
                                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                                            inventoryType === 'all'
                                                ? 'bg-[#D4AF5A] text-[#0D0D0F] shadow-sm'
                                                : 't-text-muted hover:t-text-primary hover:t-bg-subtle'
                                        }`}
                                    >
                                        All Tiers
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setInventoryType('personal');
                                            applyInventoryFilters({ inventory_type: 'personal' });
                                        }}
                                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                                            inventoryType === 'personal'
                                                ? 'bg-[#D4AF5A] text-[#0D0D0F] shadow-sm'
                                                : 't-text-muted hover:t-text-primary hover:t-bg-subtle'
                                        }`}
                                    >
                                        Personal
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setInventoryType('business');
                                            applyInventoryFilters({ inventory_type: 'business' });
                                        }}
                                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                                            inventoryType === 'business'
                                                ? 'bg-[#D4AF5A] text-[#0D0D0F] shadow-sm'
                                                : 't-text-muted hover:t-text-primary hover:t-bg-subtle'
                                        }`}
                                    >
                                        ★ Business
                                    </button>
                                </div>

                                {/* Status Pills */}
                                <div className="flex items-center gap-1.5 p-1 rounded-xl t-bg-surface border t-border">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setInventoryStatus('all');
                                            applyInventoryFilters({ inventory_status: 'all' });
                                        }}
                                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                                            inventoryStatus === 'all'
                                                ? 'bg-[#D4AF5A] text-[#0D0D0F] shadow-sm'
                                                : 't-text-muted hover:t-text-primary hover:t-bg-subtle'
                                        }`}
                                    >
                                        All Status
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setInventoryStatus('unassigned');
                                            applyInventoryFilters({ inventory_status: 'unassigned' });
                                        }}
                                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                                            inventoryStatus === 'unassigned'
                                                ? 'bg-[#D4AF5A] text-[#0D0D0F] shadow-sm'
                                                : 't-text-muted hover:t-text-primary hover:t-bg-subtle'
                                        }`}
                                    >
                                        ● Ready for Handout
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setInventoryStatus('active');
                                            applyInventoryFilters({ inventory_status: 'active' });
                                        }}
                                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                                            inventoryStatus === 'active'
                                                ? 'bg-[#D4AF5A] text-[#0D0D0F] shadow-sm'
                                                : 't-text-muted hover:t-text-primary hover:t-bg-subtle'
                                        }`}
                                    >
                                        ✓ Claimed
                                    </button>
                                </div>
                            </div>

                            {/* Search Input */}
                            <div className="relative w-full lg:w-72">
                                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 t-text-muted pointer-events-none" />
                                <input
                                    type="text"
                                    value={inventorySearch}
                                    onChange={(e) => setInventorySearch(e.target.value)}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                            applyInventoryFilters({ inventory_search: inventorySearch });
                                        }
                                    }}
                                    placeholder="Search UID or batch..."
                                    className="w-full pl-9 pr-8 py-2 rounded-xl t-bg-surface border t-border text-xs t-text-primary placeholder:t-text-muted focus:border-[#D4AF5A] focus:outline-none transition"
                                />
                                {inventorySearch && (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setInventorySearch('');
                                            applyInventoryFilters({ inventory_search: '' });
                                        }}
                                        className="absolute right-2.5 top-1/2 -translate-y-1/2 t-text-muted hover:t-text-primary text-xs"
                                    >
                                        ×
                                    </button>
                                )}
                            </div>
                        </div>

                        <div className="t-bg-card border t-border rounded-2xl shadow-sm overflow-hidden">
                            <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse text-xs">
                                    <thead>
                                        <tr className="border-b t-border t-bg-surface text-stone-400 font-semibold uppercase tracking-wider text-[10px]">
                                            <th className="py-3 px-4">Card UID</th>
                                            <th className="py-3 px-4">Account Tier</th>
                                            <th className="py-3 px-4">Batch Label</th>
                                            <th className="py-3 px-4">Status &amp; Ownership</th>
                                            <th className="py-3 px-4">Created Date</th>
                                            <th className="py-3 px-4 text-right">Physical NDEF &amp; Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y t-border font-medium">
                                        {inventoryCardsList.length === 0 ? (
                                            <tr>
                                                <td colSpan={6} className="py-14 text-center t-text-muted">
                                                    <div className="max-w-md mx-auto space-y-3">
                                                        <div className="w-12 h-12 rounded-full bg-[#D4AF5A]/15 border border-[#D4AF5A]/30 flex items-center justify-center text-[#D4AF5A] mx-auto">
                                                            <SmartphoneNfc className="w-6 h-6" />
                                                        </div>
                                                        <div className="font-bold text-white text-sm">No Blank Handout Cards Found</div>
                                                        <p className="text-xs t-text-muted">
                                                            No cards matched your filter. Click &quot;Generate Blank Stock Cards&quot; to print new cards or clear your filters.
                                                        </p>
                                                        <button
                                                            type="button"
                                                            onClick={() => setIsGeneratingBlank(true)}
                                                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#D4AF5A] hover:bg-[#E8CB87] text-[#0D0D12] text-xs font-bold shadow"
                                                        >
                                                            <Sparkles className="w-3.5 h-3.5" />
                                                            <span>Generate Blank Batch</span>
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ) : (
                                            inventoryCardsList.map((card: any) => {
                                                const activateUrl = `${typeof window !== 'undefined' ? window.location.origin : ''}/activate-card/${card.activation_token || card.activation_code}`;
                                                const isUnassigned = !card.user_id && card.status !== 'revoked' && card.status !== 'cancelled';
                                                return (
                                                    <tr key={card.id} className="hover:bg-white/[0.02] transition">
                                                        <td className="py-3.5 px-4 font-mono font-bold text-[#D4AF5A]">
                                                            {card.card_uid}
                                                        </td>
                                                        <td className="py-3.5 px-4">
                                                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider border ${card.account_type === 'business'
                                                                    ? 'bg-[#D4AF5A]/15 border-[#D4AF5A]/40 text-[#D4AF5A]'
                                                                    : 'bg-white/10 border-white/20 text-white/90'
                                                                }`}>
                                                                {card.account_type === 'business' ? '★ Business' : 'Personal'}
                                                            </span>
                                                        </td>
                                                        <td className="py-3.5 px-4 t-text-primary">
                                                            {card.card_label || 'Handout Stock'}
                                                        </td>
                                                        <td className="py-3.5 px-4">
                                                            {card.status === 'active' ? (
                                                                <div className="flex items-center gap-1.5 text-emerald-400 font-bold">
                                                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                                                    <span>Claimed by {card.user?.name || card.user?.username || 'User'}</span>
                                                                </div>
                                                            ) : card.status === 'revoked' ? (
                                                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-red-500/15 border border-red-500/30 text-red-400">
                                                                    ✕ Revoked / Damaged
                                                                </span>
                                                            ) : (
                                                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/15 border border-amber-500/30 text-amber-400">
                                                                    ● Ready for Handout
                                                                </span>
                                                            )}
                                                        </td>
                                                        <td className="py-3.5 px-4 t-text-muted text-[11px] font-mono">
                                                            {new Date(card.created_at).toLocaleDateString()}
                                                        </td>
                                                        <td className="py-3.5 px-4 text-right">
                                                            <div className="flex items-center justify-end gap-1.5 flex-wrap">
                                                                <button
                                                                    type="button"
                                                                    onClick={() => {
                                                                        navigator.clipboard.writeText(activateUrl);
                                                                        alert('Activation URL copied to clipboard: ' + activateUrl);
                                                                    }}
                                                                    className="px-2 py-1 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] text-white text-[11px] font-semibold border t-border inline-flex items-center gap-1 cursor-pointer"
                                                                    title="Copy NDEF URL to write to NFC tag"
                                                                >
                                                                    <Copy className="w-3 h-3 text-[#D4AF5A]" />
                                                                    <span>Copy</span>
                                                                </button>

                                                                <button
                                                                    type="button"
                                                                    onClick={() => setQrModalCard(card)}
                                                                    className="px-2 py-1 rounded-lg bg-[#D4AF5A] hover:bg-[#E8CB87] text-[#0D0D12] text-[11px] font-bold inline-flex items-center gap-1 shadow-sm cursor-pointer"
                                                                    title="View & Download QR Code"
                                                                >
                                                                    <QrCode className="w-3 h-3" />
                                                                    <span>QR</span>
                                                                </button>

                                                                {isUnassigned && (
                                                                    <>
                                                                        <button
                                                                            type="button"
                                                                            onClick={() => handleSetCardAccountType(card.id, card.account_type === 'business' ? 'personal' : 'business')}
                                                                            className="px-2 py-1 rounded-lg bg-white/[0.04] hover:bg-white/[0.09] text-stone-300 text-[11px] font-semibold border t-border inline-flex items-center gap-1 cursor-pointer"
                                                                            title={`Switch tier to ${card.account_type === 'business' ? 'Personal' : 'Business'}`}
                                                                        >
                                                                            <RefreshCw className="w-3 h-3 text-stone-400" />
                                                                            <span>{card.account_type === 'business' ? 'To Personal' : 'To Business'}</span>
                                                                        </button>

                                                                        <button
                                                                            type="button"
                                                                            onClick={() => handleCardAction(card.id, 'revoke', 'Marked damaged or lost in inventory by admin')}
                                                                            className="px-2 py-1 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 text-[11px] font-semibold border border-red-500/20 inline-flex items-center gap-1 cursor-pointer"
                                                                            title="Revoke / Mark Damaged in storage"
                                                                        >
                                                                            <Trash2 className="w-3 h-3" />
                                                                            <span>Revoke</span>
                                                                        </button>
                                                                    </>
                                                                )}
                                                            </div>
                                                        </td>
                                                    </tr>
                                                );
                                            })
                                        )}
                                    </tbody>
                                </table>
                            </div>

                            {inventoryCards?.links && (
                                <div className="p-4 border-t t-border t-bg-subtle">
                                    <Pagination links={inventoryCards.links} />
                                </div>
                            )}
                        </div>
                    </div>
                )}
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
                                    <div className="flex items-center justify-between mb-1.5">
                                        <label className="block text-xs font-semibold t-text-secondary uppercase tracking-wider">Target User Account</label>
                                        <span className="text-[10px] text-[#D4AF5A] font-semibold">Optional for walk-in / handout cards</span>
                                    </div>
                                    <select
                                        className="w-full t-bg-surface border t-border rounded-xl px-4 py-2.5 t-text-primary text-xs focus:border-[#D4AF5A] transition"
                                        value={data.user_id}
                                        onChange={e => setData('user_id', e.target.value)}
                                    >
                                        <option value="">-- No Account Yet / Walk-in / Pre-printed Handout --</option>
                                        {users.map(u => (
                                            <option key={u.id} value={u.id}>{u.name} ({u.email}) - {u.system_role}</option>
                                        ))}
                                    </select>
                                    <p className="text-[10px] t-text-muted mt-1">
                                        {data.user_id
                                            ? 'The card will be pre-assigned to this existing customer account.'
                                            : 'No account selected. The customer will claim and bind this card upon scanning the activation QR / NFC tap.'}
                                    </p>
                                    {errors.user_id && <div className="text-rose-400 text-xs mt-1">{errors.user_id}</div>}
                                </div>

                                <div>
                                    <div className="flex items-center justify-between mb-1.5">
                                        <label className="block text-xs font-semibold t-text-secondary uppercase tracking-wider">
                                            Physical Hardware Fulfillment Source
                                        </label>
                                        <span className="text-[10px] text-[#D4AF5A] font-semibold">
                                            {unassignedStockCards.length} in blank stock
                                        </span>
                                    </div>
                                    <div className="grid grid-cols-2 gap-3 mb-2">
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setData(prev => ({ ...prev, card_source: 'mint', card_id: '' }));
                                            }}
                                            className={`p-3 rounded-xl border text-left transition flex items-center justify-between cursor-pointer ${
                                                data.card_source !== 'stock'
                                                    ? 'bg-[#1C223D] border-[#D4AF5A] text-white shadow-md ring-1 ring-[#D4AF5A]/40'
                                                    : 't-bg-surface border t-border t-text-muted hover:t-text-primary'
                                            }`}
                                        >
                                            <div>
                                                <div className="text-xs font-bold text-white">Mint New Card</div>
                                                <div className="text-[10px] opacity-75">Generate new UID &amp; QR</div>
                                            </div>
                                            {data.card_source !== 'stock' && <Check className="w-4 h-4 text-[#D4AF5A]" />}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setData(prev => ({
                                                    ...prev,
                                                    card_source: 'stock',
                                                    card_id: unassignedStockCards.length > 0 ? String(unassignedStockCards[0].id) : '',
                                                    account_type: unassignedStockCards.length > 0 ? unassignedStockCards[0].account_type : prev.account_type
                                                }));
                                            }}
                                            className={`p-3 rounded-xl border text-left transition flex items-center justify-between cursor-pointer ${
                                                data.card_source === 'stock'
                                                    ? 'bg-[#1C223D] border-[#D4AF5A] text-[#D4AF5A] shadow-md ring-1 ring-[#D4AF5A]/40'
                                                    : 't-bg-surface border t-border t-text-muted hover:t-text-primary'
                                            }`}
                                        >
                                            <div>
                                                <div className="text-xs font-bold text-[#D4AF5A]">Blank Handout Stock</div>
                                                <div className="text-[10px] opacity-75">Attach existing printed card</div>
                                            </div>
                                            {data.card_source === 'stock' && <Check className="w-4 h-4 text-[#D4AF5A]" />}
                                        </button>
                                    </div>

                                    {data.card_source === 'stock' && (
                                        <div className="p-3.5 rounded-xl t-bg-surface border border-[#D4AF5A]/40 space-y-2 mt-2">
                                            <div className="flex items-center justify-between">
                                                <span className="text-[11px] font-bold text-[#D4AF5A]">Select Pre-Printed Card from Inventory:</span>
                                                <span className="text-[10px] t-text-muted font-mono">{unassignedStockCards.length} available</span>
                                            </div>
                                            {unassignedStockCards.length > 0 ? (
                                                <select
                                                    value={data.card_id}
                                                    onChange={e => {
                                                        const cardId = e.target.value;
                                                        const matched = unassignedStockCards.find((c: any) => String(c.id) === cardId);
                                                        setData(prev => ({
                                                            ...prev,
                                                            card_id: cardId,
                                                            account_type: matched ? matched.account_type : prev.account_type
                                                        }));
                                                    }}
                                                    className="w-full t-bg-card border t-border rounded-xl px-3 py-2 t-text-primary text-xs focus:border-[#D4AF5A]"
                                                >
                                                    {unassignedStockCards.map((c: any) => (
                                                        <option key={c.id} value={c.id}>
                                                            {c.card_uid} ({c.account_type.toUpperCase()}) — {c.card_label || 'Handout Stock'}
                                                        </option>
                                                    ))}
                                                </select>
                                            ) : (
                                                <p className="text-[11px] text-amber-300">
                                                    No blank cards available in inventory. Switch to "Mint New Card" or generate blank cards in the Inventory tab first.
                                                </p>
                                            )}
                                        </div>
                                    )}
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

                                <div>
                                    <label className="block text-xs font-semibold t-text-secondary uppercase tracking-wider mb-1.5">
                                        Card Account Type (Plan Tier)
                                    </label>
                                    <div className="grid grid-cols-2 gap-3">
                                        <button
                                            type="button"
                                            onClick={() => setData('account_type', 'personal')}
                                            className={`p-3 rounded-xl border text-left transition flex items-center justify-between cursor-pointer ${data.account_type === 'personal'
                                                    ? 'bg-[#1C223D] border-[#D4AF5A] text-white shadow-md ring-1 ring-[#D4AF5A]/40'
                                                    : 't-bg-surface border t-border t-text-muted hover:t-text-primary'
                                                }`}
                                        >
                                            <div>
                                                <div className="text-xs font-bold text-white">Personal Card</div>
                                                <div className="text-[10px] opacity-75">Individual &amp; Creative</div>
                                            </div>
                                            {data.account_type === 'personal' && <Check className="w-4 h-4 text-[#D4AF5A]" />}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setData('account_type', 'business')}
                                            className={`p-3 rounded-xl border text-left transition flex items-center justify-between cursor-pointer ${data.account_type === 'business'
                                                    ? 'bg-[#1C223D] border-[#D4AF5A] text-[#D4AF5A] shadow-md ring-1 ring-[#D4AF5A]/40'
                                                    : 't-bg-surface border t-border t-text-muted hover:t-text-primary'
                                                }`}
                                        >
                                            <div>
                                                <div className="text-xs font-bold text-[#D4AF5A]">Business Card</div>
                                                <div className="text-[10px] opacity-75">Company &amp; Team Tier</div>
                                            </div>
                                            {data.account_type === 'business' && <Check className="w-4 h-4 text-[#D4AF5A]" />}
                                        </button>
                                    </div>
                                    <p className="text-[10px] t-text-muted mt-1">
                                        When the recipient taps and activates this card, their account tier will automatically be configured as {data.account_type?.toUpperCase()}.
                                    </p>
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
                                            placeholder="+63 912 345 6789 (or N/A)"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold t-text-secondary uppercase tracking-wider mb-1.5">Shipping / Handout Address</label>
                                    <textarea
                                        className="w-full t-bg-surface border t-border rounded-xl px-4 py-2.5 t-text-primary text-xs focus:border-[#D4AF5A] transition"
                                        rows={2}
                                        value={data.shipping_address}
                                        onChange={e => setData('shipping_address', e.target.value)}
                                        placeholder="Full delivery street address, or 'In-person Handout / Counter Pickup'"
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

                                {data.payment_status === 'paid' && (
                                    <div>
                                        <div className="flex items-center justify-between mb-1.5">
                                            <label className="block text-xs font-semibold t-text-secondary uppercase tracking-wider">
                                                Payment Reference Number {!isCashPayment(data.payment_method) && <span className="text-rose-400">*</span>}
                                            </label>
                                            {isCashPayment(data.payment_method) ? (
                                                <span className="text-[10px] text-emerald-400 font-medium">Optional for cash</span>
                                            ) : (
                                                <span className="text-[10px] text-rose-400 font-medium">Required for online</span>
                                            )}
                                        </div>
                                        <input
                                            className={`w-full t-bg-surface border rounded-xl px-4 py-2 t-text-primary text-xs transition ${
                                                errors.payment_reference ? 'border-rose-500/80 focus:border-rose-500' : 't-border focus:border-[#D4AF5A]'
                                            }`}
                                            type="text"
                                            value={data.payment_reference}
                                            onChange={e => setData('payment_reference', e.target.value)}
                                            placeholder={isCashPayment(data.payment_method) ? "Optional cash memo / receipt #" : "e.g. 102938482 (GCash / Maya / Bank Ref)"}
                                            required={!isCashPayment(data.payment_method)}
                                        />
                                        {errors.payment_reference && (
                                            <p className="text-[11px] text-rose-400 mt-1">{errors.payment_reference}</p>
                                        )}
                                    </div>
                                )}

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

            {/* ── Confirm Payment as Paid Modal ── */}
            {paymentModalOrder && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
                    <div className="w-full max-w-md t-bg-card border t-border rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                        <div className="p-5 border-b t-border flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                                    <CreditCard className="w-5 h-5" />
                                </div>
                                <div>
                                    <h3 className="text-base font-bold t-text-primary tracking-tight">Confirm Payment as Paid</h3>
                                    <p className="text-xs t-text-muted">
                                        Order #{paymentModalOrder.id} • {paymentModalOrder.user?.name || paymentModalOrder.shipping_name || 'Customer'}
                                    </p>
                                </div>
                            </div>
                            <button
                                onClick={() => {
                                    setPaymentModalOrder(null);
                                    setPaymentModalError(null);
                                }}
                                className="p-1 rounded-lg t-text-muted hover:t-text-primary hover:t-bg-surface transition"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="p-5 space-y-4">
                            <div className="flex items-center justify-between p-3 rounded-xl bg-[#D4AF5A]/10 border border-[#D4AF5A]/20">
                                <span className="text-xs font-semibold t-text-secondary">Amount Payable:</span>
                                <span className="text-base font-bold text-[#D4AF5A]">
                                    ₱{Number(paymentModalOrder.amount || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                                </span>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold t-text-secondary uppercase tracking-wider mb-1.5">
                                    Payment Method
                                </label>
                                <select
                                    value={paymentModalMethod}
                                    onChange={(e) => {
                                        setPaymentModalMethod(e.target.value);
                                        setPaymentModalError(null);
                                    }}
                                    className="w-full t-bg-surface border t-border rounded-xl px-3 py-2 t-text-primary text-xs focus:border-[#D4AF5A] focus:outline-none transition cursor-pointer"
                                >
                                    <option value="GCash">GCash</option>
                                    <option value="Maya">Maya</option>
                                    <option value="Bank Transfer">Bank Transfer</option>
                                    <option value="Cash on Hand">Cash on Hand</option>
                                    <option value="Cash on Delivery (COD)">Cash on Delivery (COD)</option>
                                    <option value="Credit / Debit Card">Credit / Debit Card</option>
                                    <option value="Manual / Other">Manual / Other</option>
                                </select>
                            </div>

                            <div>
                                <div className="flex items-center justify-between mb-1.5">
                                    <label className="block text-xs font-semibold t-text-secondary uppercase tracking-wider">
                                        Payment Reference Number {!isCashPayment(paymentModalMethod) && <span className="text-rose-400">*</span>}
                                    </label>
                                    {isCashPayment(paymentModalMethod) ? (
                                        <span className="text-[10px] text-emerald-400 font-medium">Optional for cash</span>
                                    ) : (
                                        <span className="text-[10px] text-rose-400 font-medium">Required for online</span>
                                    )}
                                </div>
                                <input
                                    type="text"
                                    value={paymentModalRef}
                                    onChange={(e) => {
                                        setPaymentModalRef(e.target.value);
                                        if (paymentModalError) setPaymentModalError(null);
                                    }}
                                    placeholder={isCashPayment(paymentModalMethod) ? "Optional cash memo / receipt #" : "e.g. 100293847291 (GCash / Bank Ref)"}
                                    className={`w-full t-bg-surface border rounded-xl px-3.5 py-2 t-text-primary text-xs focus:outline-none transition ${
                                        paymentModalError ? 'border-rose-500/80 focus:border-rose-500' : 't-border focus:border-[#D4AF5A]'
                                    }`}
                                />
                                {paymentModalError && (
                                    <p className="text-[11px] text-rose-400 mt-1 flex items-center gap-1 font-medium">
                                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                                        <span>{paymentModalError}</span>
                                    </p>
                                )}
                                {isCashPayment(paymentModalMethod) && (
                                    <p className="text-[11px] t-text-muted mt-1">
                                        Cash payment selected. Reference number is not required.
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="p-4 border-t t-border flex items-center justify-end gap-2.5 bg-black/20">
                            <button
                                type="button"
                                onClick={() => {
                                    setPaymentModalOrder(null);
                                    setPaymentModalError(null);
                                }}
                                className="px-4 py-2 rounded-xl t-bg-surface hover:t-bg-subtle t-text-secondary hover:t-text-primary text-xs font-semibold border t-border transition"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={handleConfirmPaid}
                                disabled={submittingId === paymentModalOrder.id}
                                className="px-5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold shadow-md transition disabled:opacity-50 flex items-center gap-1.5"
                            >
                                <Check className="w-3.5 h-3.5" />
                                <span>Confirm &amp; Mark as Paid</span>
                            </button>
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
            {/* ── Hardware Card Management & Provisioning Modal ── */}
            {managingOrder && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
                    <div className="w-full max-w-2xl t-bg-card border t-border rounded-2xl shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
                        <div className="p-6 border-b t-border flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-[#D4AF5A]/15 border border-[#D4AF5A]/30 flex items-center justify-center text-[#D4AF5A]">
                                    <SmartphoneNfc className="w-5 h-5" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold t-text-primary tracking-tight">NFC Card Provisioning &amp; Lifecycle</h3>
                                    <p className="text-xs t-text-muted">
                                        Order #{managingOrder.id} • {managingOrder.user?.name || managingOrder.shipping_name}
                                    </p>
                                </div>
                            </div>
                            <button
                                onClick={() => setManagingOrder(null)}
                                className="t-text-muted hover:t-text-primary transition p-1 cursor-pointer"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="p-6 overflow-y-auto space-y-6 text-xs">
                            {/* Engraving Specs if Customized */}
                            {managingOrder.is_customized && (
                                <div className="p-4 rounded-2xl bg-[#D4AF5A]/10 border border-[#D4AF5A]/30 space-y-2">
                                    <div className="font-bold text-[#D4AF5A] flex items-center justify-between text-xs">
                                        <div className="flex items-center gap-1.5 uppercase tracking-wider">
                                            <Sparkles className="w-3.5 h-3.5" />
                                            <span>Hardware Custom Engraving Credentials</span>
                                        </div>
                                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#D4AF5A]/20 font-mono">Custom Edition</span>
                                    </div>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1 text-xs">
                                        <div><span className="t-text-muted">Name to Engrave:</span> <span className="font-bold t-text-primary ml-1">{managingOrder.card_name || 'N/A'}</span></div>
                                        <div><span className="t-text-muted">Company:</span> <span className="font-bold t-text-primary ml-1">{managingOrder.card_company || 'N/A'}</span></div>
                                        <div><span className="t-text-muted">Position / Title:</span> <span className="font-bold t-text-primary ml-1">{managingOrder.card_position || 'N/A'}</span></div>
                                        <div><span className="t-text-muted">Card Phone:</span> <span className="font-bold t-text-primary ml-1">{managingOrder.card_contact_number || 'N/A'}</span></div>
                                        <div className="sm:col-span-2"><span className="t-text-muted">Card Email:</span> <span className="font-bold t-text-primary ml-1">{managingOrder.card_email || 'N/A'}</span></div>
                                    </div>
                                </div>
                            )}

                            {!managingOrder.nfc_card ? (
                                <div className="text-center py-8 space-y-4">
                                    <div className="w-14 h-14 rounded-full bg-[#D4AF5A]/15 border border-[#D4AF5A]/30 flex items-center justify-center text-[#D4AF5A] mx-auto">
                                        <SmartphoneNfc className="w-7 h-7" />
                                    </div>
                                    <div>
                                        <h4 className="text-base font-bold t-text-primary">No Physical Card Provisioned</h4>
                                        <p className="text-xs t-text-muted mt-1 max-w-md mx-auto">
                                            Generate an internal card UID, secure random activation token, and NDEF encoding URL for this customer order.
                                        </p>
                                    </div>
                                    <div className="flex flex-wrap items-center justify-center gap-3">
                                        <button
                                            type="button"
                                            onClick={() => handleProvision(managingOrder.id, 'personal')}
                                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/[0.08] hover:bg-white/[0.12] text-white text-xs font-bold uppercase tracking-wider transition-all shadow cursor-pointer"
                                        >
                                            <Sparkles className="w-3.5 h-3.5" />
                                            <span>Provision as Personal</span>
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => handleProvision(managingOrder.id, 'business')}
                                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#D4AF5A] hover:bg-[#E8CB87] text-[#0D0D12] text-xs font-bold uppercase tracking-wider transition-all shadow-md active:scale-95 cursor-pointer"
                                        >
                                            <Sparkles className="w-3.5 h-3.5" />
                                            <span>Provision as Business</span>
                                        </button>
                                    </div>

                                    {unassignedStockCards.length > 0 && (
                                        <div className="pt-4 border-t t-border max-w-md mx-auto text-left space-y-2">
                                            <span className="text-[10px] font-bold uppercase tracking-wider text-[#D4AF5A]">
                                                Or Assign Existing Pre-Printed Blank Stock
                                            </span>
                                            <div className="flex items-center gap-2">
                                                <select
                                                    value={selectedStockCardId}
                                                    onChange={(e) => setSelectedStockCardId(e.target.value)}
                                                    className="w-full t-bg-surface border t-border rounded-xl px-3 py-2 t-text-primary text-xs focus:border-[#D4AF5A]"
                                                >
                                                    <option value="">-- Choose Blank Card from Inventory --</option>
                                                    {unassignedStockCards.map((sc: any) => (
                                                        <option key={sc.id} value={sc.id}>
                                                            {sc.card_uid} ({sc.account_type.toUpperCase()}) — {sc.card_label || 'Handout Stock'}
                                                        </option>
                                                    ))}
                                                </select>
                                                <button
                                                    type="button"
                                                    disabled={!selectedStockCardId}
                                                    onClick={() => handleAssignStockCard(managingOrder.id)}
                                                    className="px-4 py-2 rounded-xl bg-[#D4AF5A] hover:bg-[#E8CB87] text-[#0D0D12] text-xs font-bold shrink-0 disabled:opacity-40 cursor-pointer shadow-sm transition"
                                                >
                                                    Attach
                                                </button>
                                            </div>
                                            <p className="text-[10px] t-text-muted">
                                                Select a physical card you have already printed to associate it directly with this customer order.
                                            </p>
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <>
                                    {/* Card Identity Card */}
                                    <div className="p-4 rounded-xl t-bg-surface border t-border space-y-3">
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <span className="text-[10px] font-bold uppercase tracking-wider t-text-muted">Internal Hardware UID</span>
                                                <div className="text-base font-mono font-bold text-[#D4AF5A] mt-0.5">
                                                    {managingOrder.nfc_card.card_uid}
                                                </div>
                                            </div>
                                            <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${managingOrder.nfc_card.status === 'active'
                                                    ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400'
                                                    : managingOrder.nfc_card.status === 'suspended'
                                                        ? 'bg-amber-500/15 border-amber-500/30 text-amber-400'
                                                        : managingOrder.nfc_card.status === 'revoked'
                                                            ? 'bg-rose-500/15 border-rose-500/30 text-rose-400'
                                                            : 'bg-[#D4AF5A]/15 border border-[#D4AF5A]/30 text-[#D4AF5A]'
                                                }`}>
                                                {managingOrder.nfc_card.status?.replace('_', ' ').toUpperCase()}
                                            </span>
                                        </div>

                                        {/* Pre-set Card Account Type (Personal vs Business) */}
                                        <div className="pt-2.5 border-t t-border flex items-center justify-between">
                                            <div>
                                                <span className="text-[10px] font-bold uppercase tracking-wider t-text-muted">Pre-set Account Type</span>
                                                <div className="text-xs font-bold text-white mt-0.5 flex items-center gap-2">
                                                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider border ${managingOrder.nfc_card.account_type === 'business'
                                                            ? 'bg-[#D4AF5A]/20 border-[#D4AF5A]/40 text-[#D4AF5A]'
                                                            : 'bg-white/10 border-white/20 text-white/90'
                                                        }`}>
                                                        {managingOrder.nfc_card.account_type === 'business' ? '★ Business Card' : 'Personal Card'}
                                                    </span>
                                                    <span className="text-[10px] font-normal t-text-muted hidden sm:inline">
                                                        {managingOrder.nfc_card.account_type === 'business' ? '(Grants Business features upon activation)' : '(Grants Individual profile upon activation)'}
                                                    </span>
                                                </div>
                                            </div>

                                            {managingOrder.nfc_card.status !== 'active' && (
                                                <div className="flex items-center gap-1 bg-white/[0.04] p-1 rounded-xl border t-border">
                                                    <button
                                                        type="button"
                                                        onClick={() => handleSetCardAccountType(managingOrder.nfc_card.id, 'personal')}
                                                        className={`px-3 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${managingOrder.nfc_card.account_type !== 'business'
                                                                ? 'bg-white/20 text-white shadow'
                                                                : 't-text-muted hover:t-text-primary'
                                                            }`}
                                                    >
                                                        Personal
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleSetCardAccountType(managingOrder.nfc_card.id, 'business')}
                                                        className={`px-3 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${managingOrder.nfc_card.account_type === 'business'
                                                                ? 'bg-[#D4AF5A] text-[#0D0D12] shadow'
                                                                : 't-text-muted hover:t-text-primary'
                                                            }`}
                                                    >
                                                        Business
                                                    </button>
                                                </div>
                                            )}
                                        </div>

                                        {/* Physical NDEF / QR URL Payload */}
                                        <div className="pt-2 border-t t-border space-y-1.5">
                                            <span className="text-[11px] font-semibold t-text-secondary">Physical NDEF &amp; QR Activation Target:</span>
                                            <div className="flex items-center gap-2">
                                                <input
                                                    readOnly
                                                    value={`${window.location.origin}/activate-card/${managingOrder.nfc_card.activation_token || managingOrder.nfc_card.activation_code}`}
                                                    className="w-full font-mono text-[11px] px-3 py-2 rounded-lg t-bg-card border t-border t-text-primary select-all"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        const url = `${window.location.origin}/activate-card/${managingOrder.nfc_card.activation_token || managingOrder.nfc_card.activation_code}`;
                                                        navigator.clipboard.writeText(url);
                                                        setCopiedUrl(true);
                                                        setTimeout(() => setCopiedUrl(false), 2000);
                                                    }}
                                                    className="px-3 py-2 rounded-lg bg-white/[0.08] hover:bg-white/[0.14] text-white text-xs font-bold flex items-center gap-1 shrink-0 border t-border cursor-pointer transition"
                                                >
                                                    {copiedUrl ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                                                    <span>{copiedUrl ? 'Copied' : 'Copy'}</span>
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => setQrModalCard(managingOrder.nfc_card)}
                                                    className="px-3 py-2 rounded-lg bg-[#D4AF5A] hover:bg-[#E8CB87] text-[#0D0D12] text-xs font-bold flex items-center gap-1.5 shrink-0 shadow-sm cursor-pointer transition"
                                                    title="Preview and download printable high-resolution QR"
                                                >
                                                    <QrCode className="w-3.5 h-3.5" />
                                                    <span>View QR</span>
                                                </button>
                                            </div>
                                            <p className="text-[10px] t-text-muted">
                                                Write this URL to the NFC chip and encode it in the sleeve's printed QR code. Customer verifies and activates upon tap.
                                            </p>
                                        </div>
                                    </div>

                                    {/* Attach / Swap with Pre-Printed Stock Card */}
                                    {managingOrder.nfc_card.status !== 'active' && (
                                        <div className="p-4 rounded-xl bg-[#D4AF5A]/10 border border-[#D4AF5A]/30 space-y-2.5">
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-2">
                                                    <span className="p-1 rounded-lg bg-[#D4AF5A]/20 text-[#D4AF5A]">
                                                        <SmartphoneNfc className="w-3.5 h-3.5" />
                                                    </span>
                                                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#D4AF5A]">
                                                        Attach From Pre-Printed Stock
                                                    </span>
                                                </div>
                                                <span className="text-[10px] text-[#A1A1AA] font-mono">
                                                    {unassignedStockCards?.length ?? 0} stock card(s) ready
                                                </span>
                                            </div>
                                            <p className="text-[11px] t-text-muted leading-relaxed">
                                                Have physical cards already printed in stock? Select one to attach its pre-encoded QR and chip to this customer order instead of encoding a new one.
                                            </p>
                                            {unassignedStockCards && unassignedStockCards.length > 0 ? (
                                                <div className="flex items-center gap-2 pt-1">
                                                    <select
                                                        value={selectedStockCardId}
                                                        onChange={(e) => setSelectedStockCardId(e.target.value)}
                                                        className="w-full t-bg-card border t-border rounded-xl px-3 py-2 t-text-primary text-xs focus:border-[#D4AF5A]"
                                                    >
                                                        <option value="">-- Choose Blank Card from Stock --</option>
                                                        {unassignedStockCards.map((sc: any) => (
                                                            <option key={sc.id} value={sc.id}>
                                                                {sc.card_uid} ({sc.account_type.toUpperCase()}) — {sc.card_label || 'Handout Stock'}
                                                            </option>
                                                        ))}
                                                    </select>
                                                    <button
                                                        type="button"
                                                        disabled={!selectedStockCardId}
                                                        onClick={() => handleAssignStockCard(managingOrder.id)}
                                                        className="px-4 py-2 rounded-xl bg-[#D4AF5A] hover:bg-[#E8CB87] text-[#0D0D12] text-xs font-bold shrink-0 disabled:opacity-40 cursor-pointer shadow-sm transition active:scale-95"
                                                    >
                                                        Attach Stock Card
                                                    </button>
                                                </div>
                                            ) : (
                                                <div className="flex items-center justify-between pt-1 text-[11px] t-text-muted">
                                                    <span>No unassigned printed stock cards in inventory.</span>
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            setManagingOrder(null);
                                                            setIsGeneratingBlank(true);
                                                        }}
                                                        className="text-[#D4AF5A] font-bold hover:underline cursor-pointer"
                                                    >
                                                        + Generate Blank Batch
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    {/* Physical Production & Logistics Operations */}
                                    <div className="p-4 rounded-xl t-bg-surface border t-border space-y-3">
                                        <div className="font-bold t-text-primary text-xs uppercase tracking-wider">
                                            Logistics &amp; Delivery Progression
                                        </div>

                                        <div className="flex flex-wrap items-center gap-2">
                                            <button
                                                type="button"
                                                onClick={() => handleReadyToShip(managingOrder.nfc_card.id)}
                                                className="px-3 py-1.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.1] border t-border text-xs font-medium"
                                            >
                                                Mark Ready to Ship
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => handleDeliverOrder(managingOrder.id)}
                                                className="px-3 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 text-xs font-medium"
                                            >
                                                Mark Delivered
                                            </button>
                                        </div>

                                        {/* Courier Drop-off & Actual Expense Encoding */}
                                        <div className="pt-3 border-t t-border space-y-3">
                                            <div className="flex items-center justify-between">
                                                <span className="text-xs font-bold t-text-primary flex items-center gap-1.5">
                                                    <Truck className="w-3.5 h-3.5 text-[#D4AF5A]" />
                                                    <span>Courier Drop-off &amp; Actual Expense</span>
                                                </span>
                                                {managingOrder.acknowledged_at && (
                                                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center gap-1">
                                                        <CheckCircle2 className="w-2.5 h-2.5" />
                                                        Received by Customer
                                                    </span>
                                                )}
                                            </div>

                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                                <div>
                                                    <label className="text-[10px] font-semibold t-text-muted block mb-1">
                                                        Courier Service
                                                    </label>
                                                    <div className="flex gap-1.5">
                                                        <select
                                                            value={['LBC Express', 'J&T Express', '2GO Express', 'Flash Express', 'Grab Express'].includes(shippingCourier) ? shippingCourier : 'Other'}
                                                            onChange={(e) => {
                                                                if (e.target.value !== 'Other') {
                                                                    setShippingCourier(e.target.value);
                                                                }
                                                            }}
                                                            className="w-1/2 px-2.5 py-1.5 rounded-lg t-bg-card border t-border text-xs"
                                                        >
                                                            <option value="LBC Express">LBC Express</option>
                                                            <option value="J&T Express">J&T Express</option>
                                                            <option value="2GO Express">2GO Express</option>
                                                            <option value="Flash Express">Flash Express</option>
                                                            <option value="Grab Express">Grab Express</option>
                                                            <option value="Other">Other / Custom</option>
                                                        </select>
                                                        <input
                                                            placeholder="Courier Name"
                                                            value={shippingCourier}
                                                            onChange={(e) => setShippingCourier(e.target.value)}
                                                            className="w-1/2 px-2.5 py-1.5 rounded-lg t-bg-card border t-border text-xs"
                                                        />
                                                    </div>
                                                </div>

                                                <div>
                                                    <label className="text-[10px] font-semibold t-text-muted block mb-1">
                                                        Tracking / Waybill No. <span className="text-rose-400">*</span>
                                                    </label>
                                                    <input
                                                        placeholder="e.g. 1794-8291-ABCD"
                                                        value={shippingTracking}
                                                        onChange={(e) => setShippingTracking(e.target.value)}
                                                        className="w-full px-2.5 py-1.5 rounded-lg t-bg-card border t-border text-xs font-mono"
                                                    />
                                                </div>

                                                <div>
                                                    <label className="text-[10px] font-semibold t-text-muted block mb-1">
                                                        Actual Courier Fee Charged (₱)
                                                    </label>
                                                    <input
                                                        type="number"
                                                        step="0.01"
                                                        min="0"
                                                        placeholder="e.g. 155.00"
                                                        value={actualShippingCost}
                                                        onChange={(e) => setActualShippingCost(e.target.value)}
                                                        className="w-full px-2.5 py-1.5 rounded-lg t-bg-card border t-border text-xs"
                                                    />
                                                    {Number(managingOrder.shipping_fee) > 0 && (
                                                        <span className="text-[9px] t-text-muted block mt-0.5">
                                                            Customer billed: ₱{Number(managingOrder.shipping_fee).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                                        </span>
                                                    )}
                                                </div>

                                                <div>
                                                    <label className="text-[10px] font-semibold t-text-muted block mb-1">
                                                        Branch Receipt / O.R. #
                                                    </label>
                                                    <input
                                                        placeholder="e.g. OR-847291"
                                                        value={courierReceiptNo}
                                                        onChange={(e) => setCourierReceiptNo(e.target.value)}
                                                        className="w-full px-2.5 py-1.5 rounded-lg t-bg-card border t-border text-xs"
                                                    />
                                                </div>

                                                <div className="sm:col-span-2">
                                                    <label className="text-[10px] font-semibold t-text-muted block mb-1">
                                                        Upload Branch Drop-off Receipt / Waybill (Photo / PDF)
                                                    </label>
                                                    <div className="flex items-center gap-2">
                                                        <input
                                                            type="file"
                                                            accept="image/*,application/pdf"
                                                            onChange={(e) => setCourierReceiptFile(e.target.files?.[0] || null)}
                                                            className="text-xs t-text-secondary file:mr-2 file:py-1 file:px-2.5 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-white/[0.08] file:text-[#D4AF5A] hover:file:bg-white/[0.12] cursor-pointer"
                                                        />
                                                        {managingOrder.courier_receipt_path && (
                                                            <a
                                                                href={`/storage/${managingOrder.courier_receipt_path}`}
                                                                target="_blank"
                                                                rel="noreferrer"
                                                                className="px-2.5 py-1 rounded-lg bg-blue-500/15 border border-blue-500/30 text-blue-400 text-xs font-medium inline-flex items-center gap-1 shrink-0 hover:bg-blue-500/25 transition"
                                                            >
                                                                <Receipt className="w-3 h-3" /> View Uploaded Receipt
                                                            </a>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="flex flex-wrap items-center gap-2 pt-1">
                                                {managingOrder.status !== 'shipped' && managingOrder.status !== 'completed' ? (
                                                    <button
                                                        type="button"
                                                        onClick={() => handleShipOrder(managingOrder.id)}
                                                        className="flex-1 py-2 rounded-xl bg-[#D4AF5A]/20 hover:bg-[#D4AF5A]/30 border border-[#D4AF5A]/40 text-[#D4AF5A] font-bold text-xs flex items-center justify-center gap-1.5 transition active:scale-[0.98] cursor-pointer"
                                                    >
                                                        <Truck className="w-3.5 h-3.5" />
                                                        <span>Save Drop-off Details &amp; Mark Shipped</span>
                                                    </button>
                                                ) : (
                                                    <button
                                                        type="button"
                                                        onClick={() => handleSaveCourierExpense(managingOrder.id)}
                                                        className="flex-1 py-2 rounded-xl bg-[#D4AF5A]/20 hover:bg-[#D4AF5A]/30 border border-[#D4AF5A]/40 text-[#D4AF5A] font-bold text-xs flex items-center justify-center gap-1.5 transition active:scale-[0.98] cursor-pointer"
                                                    >
                                                        <Receipt className="w-3.5 h-3.5" />
                                                        <span>Update Courier Receipt &amp; Expense</span>
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Card Lifecycle Governance Actions */}
                                    <div className="p-4 rounded-xl t-bg-surface border t-border space-y-3">
                                        <div className="font-bold t-text-primary text-xs uppercase tracking-wider">
                                            Hardware Governance &amp; Lifecycle
                                        </div>
                                        <div className="flex flex-wrap items-center gap-2">
                                            {managingOrder.nfc_card.status === 'suspended' ? (
                                                <button
                                                    type="button"
                                                    onClick={() => handleCardAction(managingOrder.nfc_card.id, 'unsuspend', 'Admin re-enabled card')}
                                                    className="px-3.5 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-300 text-xs font-bold flex items-center gap-1.5 shadow-sm cursor-pointer transition"
                                                >
                                                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                                                    <span>Enable / Unsuspend Card</span>
                                                </button>
                                            ) : (
                                                <button
                                                    type="button"
                                                    onClick={() => handleCardAction(managingOrder.nfc_card.id, 'suspend', 'Admin temporary hold')}
                                                    className="px-3 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-300 text-xs font-medium cursor-pointer transition"
                                                >
                                                    Suspend Card
                                                </button>
                                            )}
                                            <button
                                                type="button"
                                                onClick={() => handleCardAction(managingOrder.nfc_card.id, 'revoke', 'Policy violation')}
                                                className="px-3 py-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-300 text-xs font-medium cursor-pointer transition"
                                            >
                                                Revoke Card
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => handleCardAction(managingOrder.nfc_card.id, 'replace', 'Customer reported damaged/lost')}
                                                className="px-3 py-1.5 rounded-lg bg-purple-500/15 hover:bg-purple-500/25 border border-purple-500/30 text-purple-300 text-xs font-medium flex items-center gap-1 cursor-pointer transition"
                                            >
                                                <RefreshCw className="w-3 h-3" />
                                                <span>Issue Replacement Card</span>
                                            </button>
                                        </div>
                                    </div>

                                    {/* Emergency Admin Override */}
                                    <div className="p-4 rounded-xl bg-red-950/20 border border-red-500/30 space-y-2.5">
                                        <div className="flex items-center gap-2 text-red-400 font-bold text-xs uppercase tracking-wider">
                                            <ShieldAlert className="w-4 h-4" />
                                            <span>Emergency Administrative Override</span>
                                        </div>
                                        <p className="text-[11px] text-red-300/80 leading-relaxed">
                                            Normally cards are self-activated by customers. An admin override will force the card into ACTIVE status immediately and record an immutable audit log with your administrator ID.
                                        </p>
                                        <input
                                            placeholder="Mandatory justification reason for override..."
                                            value={overrideReason}
                                            onChange={(e) => setOverrideReason(e.target.value)}
                                            className="w-full px-3 py-1.5 rounded-lg t-bg-card border border-red-500/30 text-xs t-text-primary"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => handleCardAction(managingOrder.nfc_card.id, 'override_activate', overrideReason)}
                                            className="w-full py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white font-bold text-xs transition"
                                        >
                                            Execute Admin Override Activation
                                        </button>
                                    </div>

                                    {/* Activation Audit Logs */}
                                    {managingOrder.nfc_card.logs && managingOrder.nfc_card.logs.length > 0 && (
                                        <div className="space-y-2 pt-2">
                                            <div className="flex items-center gap-1.5 text-xs font-bold t-text-secondary uppercase tracking-wider">
                                                <History className="w-3.5 h-3.5" />
                                                <span>Card Audit History ({managingOrder.nfc_card.logs.length})</span>
                                            </div>
                                            <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                                                {managingOrder.nfc_card.logs.map((log: any) => (
                                                    <div key={log.id} className="p-2.5 rounded-lg t-bg-surface border t-border flex items-center justify-between text-[11px]">
                                                        <div>
                                                            <span className="font-bold text-[#D4AF5A]">{log.event}</span>
                                                            <span className="t-text-muted ml-2">via {log.method || 'system'}</span>
                                                            {log.actor?.name && (
                                                                <span className="t-text-muted ml-1">by {log.actor.name}</span>
                                                            )}
                                                        </div>
                                                        <span className="t-text-muted font-mono">
                                                            {new Date(log.created_at).toLocaleString()}
                                                        </span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </>
                            )}
                        </div>

                        <div className="p-4 border-t t-border flex justify-end">
                            <button
                                type="button"
                                onClick={() => setManagingOrder(null)}
                                className="px-5 py-2 rounded-xl t-bg-subtle hover:t-bg-soft t-text-primary text-xs font-bold transition"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* ── Generate Blank Stock Cards Modal ── */}
            {isGeneratingBlank && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
                    <div className="w-full max-w-lg t-bg-card border t-border rounded-2xl shadow-2xl overflow-hidden flex flex-col">
                        <div className="p-6 border-b t-border flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-[#D4AF5A]/15 border border-[#D4AF5A]/30 flex items-center justify-center text-[#D4AF5A]">
                                    <Sparkles className="w-5 h-5" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold t-text-primary tracking-tight">Pre-Print Blank Stock Cards</h3>
                                    <p className="text-xs t-text-muted">Generate blank physical cards without needing any customer details.</p>
                                </div>
                            </div>
                            <button
                                onClick={() => setIsGeneratingBlank(false)}
                                className="t-text-muted hover:t-text-primary transition p-1 cursor-pointer"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={submitBlankCards} className="p-6 space-y-5 text-xs">
                            <div>
                                <label className="block text-xs font-semibold t-text-secondary uppercase tracking-wider mb-2">
                                    Target Account Tier
                                </label>
                                <div className="grid grid-cols-2 gap-3">
                                    <button
                                        type="button"
                                        onClick={() => blankForm.setData('account_type', 'personal')}
                                        className={`p-3 rounded-xl border text-left transition flex items-center justify-between cursor-pointer ${blankForm.data.account_type === 'personal'
                                                ? 'bg-[#1C223D] border-[#D4AF5A] text-white shadow-md ring-1 ring-[#D4AF5A]/40'
                                                : 't-bg-surface border t-border t-text-muted hover:t-text-primary'
                                            }`}
                                    >
                                        <div>
                                            <div className="text-xs font-bold text-white">Personal Card</div>
                                            <div className="text-[10px] opacity-75">Individual &amp; Creative</div>
                                        </div>
                                        {blankForm.data.account_type === 'personal' && <Check className="w-4 h-4 text-[#D4AF5A]" />}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => blankForm.setData('account_type', 'business')}
                                        className={`p-3 rounded-xl border text-left transition flex items-center justify-between cursor-pointer ${blankForm.data.account_type === 'business'
                                                ? 'bg-[#1C223D] border-[#D4AF5A] text-[#D4AF5A] shadow-md ring-1 ring-[#D4AF5A]/40'
                                                : 't-bg-surface border t-border t-text-muted hover:t-text-primary'
                                            }`}
                                    >
                                        <div>
                                            <div className="text-xs font-bold text-[#D4AF5A]">Business Card</div>
                                            <div className="text-[10px] opacity-75">Company &amp; Team Tier</div>
                                        </div>
                                        {blankForm.data.account_type === 'business' && <Check className="w-4 h-4 text-[#D4AF5A]" />}
                                    </button>
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold t-text-secondary uppercase tracking-wider mb-2">
                                    Batch Quantity (Number of Cards)
                                </label>
                                <div className="grid grid-cols-5 gap-2">
                                    {[1, 5, 10, 25, 50].map((qty) => (
                                        <button
                                            key={qty}
                                            type="button"
                                            onClick={() => blankForm.setData('quantity', qty)}
                                            className={`py-2.5 rounded-xl border text-center font-bold text-xs transition cursor-pointer ${blankForm.data.quantity === qty
                                                    ? 'bg-[#D4AF5A] text-[#0D0D12] shadow'
                                                    : 't-bg-surface border t-border t-text-secondary hover:t-text-primary'
                                                }`}
                                        >
                                            {qty} {qty === 1 ? 'Card' : 'Cards'}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold t-text-secondary uppercase tracking-wider mb-1.5">
                                    Batch Name / Label (Optional)
                                </label>
                                <input
                                    type="text"
                                    value={blankForm.data.label}
                                    onChange={(e) => blankForm.setData('label', e.target.value)}
                                    placeholder="e.g. March Event Handouts, General Counter Stock"
                                    className="w-full t-bg-surface border t-border rounded-xl px-4 py-2.5 t-text-primary text-xs focus:border-[#D4AF5A] transition"
                                />
                            </div>

                            <p className="text-[11px] t-text-muted leading-relaxed">
                                Each card will receive a cryptographically random activation token and unique internal UID. When handed to any user, they scan or tap to claim and self-activate.
                            </p>

                            <div className="flex items-center justify-end gap-3 pt-3 border-t t-border">
                                <button
                                    type="button"
                                    onClick={() => setIsGeneratingBlank(false)}
                                    className="px-4 py-2 rounded-xl t-bg-surface hover:t-bg-subtle t-text-secondary text-xs font-semibold border t-border transition cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={blankForm.processing}
                                    className="px-6 py-2.5 rounded-xl bg-[#D4AF5A] hover:bg-[#E8CB87] text-[#0D0D12] font-black text-xs uppercase tracking-wider transition shadow-md cursor-pointer disabled:opacity-50"
                                >
                                    {blankForm.processing ? 'Generating...' : `Generate ${blankForm.data.quantity} Blank Card(s)`}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* ── View & Download High-Resolution QR Modal ── */}
            {qrModalCard && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
                    <div className="w-full max-w-md t-bg-card border t-border rounded-2xl shadow-2xl overflow-hidden flex flex-col text-center">
                        <div className="p-6 border-b t-border flex items-center justify-between">
                            <div className="flex items-center gap-2.5 text-left">
                                <div className="w-9 h-9 rounded-xl bg-[#D4AF5A]/15 border border-[#D4AF5A]/30 flex items-center justify-center text-[#D4AF5A]">
                                    <QrCode className="w-4 h-4" />
                                </div>
                                <div>
                                    <h3 className="text-sm font-bold t-text-primary">Printable Activation QR Code</h3>
                                    <p className="text-[11px] t-text-muted">UID: <span className="font-mono text-[#D4AF5A] font-bold">{qrModalCard.card_uid}</span></p>
                                </div>
                            </div>
                            <button
                                onClick={() => setQrModalCard(null)}
                                className="t-text-muted hover:t-text-primary transition p-1 cursor-pointer"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="p-6 space-y-5 text-xs flex flex-col items-center">
                            <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border bg-white/5 border-white/10 text-white/90">
                                <span>{qrModalCard.account_type === 'business' ? '★ Business Edition Card' : 'Personal Edition Card'}</span>
                            </div>

                            {/* Crisp High-Res QR Canvas with White Border Frame */}
                            <div className="p-4 bg-white rounded-2xl shadow-2xl inline-block border-2 border-stone-200">
                                <QRCodeCanvas
                                    id="fulfillment-qr-canvas"
                                    value={`${window.location.origin}/activate-card/${qrModalCard.activation_token || qrModalCard.activation_code}`}
                                    size={230}
                                    bgColor="#ffffff"
                                    fgColor="#000000"
                                    level="Q"
                                    includeMargin={false}
                                />
                            </div>

                            {/* Activation URL box with Copy */}
                            <div className="w-full space-y-1 text-left">
                                <span className="text-[10px] font-semibold t-text-secondary uppercase tracking-wider">Physical Tag &amp; QR Payload Target:</span>
                                <div className="flex items-center gap-1.5">
                                    <input
                                        readOnly
                                        value={`${window.location.origin}/activate-card/${qrModalCard.activation_token || qrModalCard.activation_code}`}
                                        className="w-full font-mono text-[10px] px-3 py-2 rounded-lg t-bg-surface border t-border t-text-primary select-all"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => {
                                            const url = `${window.location.origin}/activate-card/${qrModalCard.activation_token || qrModalCard.activation_code}`;
                                            navigator.clipboard.writeText(url);
                                            setQrCopied(true);
                                            setTimeout(() => setQrCopied(false), 2000);
                                        }}
                                        className="px-3 py-2 rounded-lg bg-white/[0.08] hover:bg-white/[0.14] text-white text-xs font-bold flex items-center gap-1 shrink-0 border t-border cursor-pointer"
                                    >
                                        {qrCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                                        <span>{qrCopied ? 'Copied' : 'Copy'}</span>
                                    </button>
                                </div>
                            </div>

                            <div className="w-full flex items-center gap-2 pt-2">
                                <button
                                    type="button"
                                    onClick={() => handleDownloadQr(qrModalCard.card_uid)}
                                    className="w-full py-2.5 rounded-xl bg-[#D4AF5A] hover:bg-[#E8CB87] text-[#0D0D12] font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-md cursor-pointer active:scale-98 transition"
                                >
                                    <Download className="w-4 h-4" />
                                    <span>Download QR (PNG)</span>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </DashboardLayout>
    );
}

