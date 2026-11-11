import { Head, router, useForm, usePage, Link } from '@inertiajs/react';
import DashboardLayout from '@/Layouts/DashboardLayout';
import Pagination from '@/Components/Pagination';
import ErrorModal from '@/Components/ErrorModal';
import { useState, useMemo, useEffect, FormEventHandler } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import {
    Search,
    Users,
    Briefcase,
    Radio,
    Activity,
    QrCode,
    ExternalLink,
    Pencil,
    Trash2,
    Plus,
    RefreshCw,
    CheckCircle2,
    XCircle,
    Copy,
    Check,
    Download,
    Eye,
    EyeOff,
    ShieldCheck,
    Mail,
    X,
    AlertTriangle,
    Key,
    Smartphone,
    User as UserIcon,
    ChevronRight,
    Ban,
    MoreHorizontal,
    Sparkles
} from 'lucide-react';

interface UserData {
    id: number;
    name: string;
    username: string;
    email: string;
    system_role?: string;
    account_type: 'personal' | 'business';
    nfc_active: boolean | number;
    is_active?: boolean;
    avatar?: string | null;
    is_online?: boolean;
    last_seen_human?: string;
    last_seen_at?: string | null;
    created_at?: string;
    nfc_cards?: Array<{
        id: number;
        user_id: number;
        order_id?: number | null;
        card_uid: string;
        status: string;
        account_type?: string;
    }>;
    portfolio?: {
        id: number;
        user_id: number;
        custom_data?: any;
        template_id?: number | null;
    } | null;
    profile_data?: {
        avatar?: string;
        title?: string;
        company?: string;
        phone?: string;
    } | null;
}

interface AdminUsersProps {
    users: {
        data: UserData[];
        links: any[];
        total?: number;
        current_page?: number;
        last_page?: number;
    };
    stats?: {
        total: number;
        business: number;
        personal: number;
        nfc_active: number;
        online: number;
        suspended?: number;
    };
    filters?: {
        search?: string;
        account_type?: string;
        nfc_active?: string;
        is_active?: string;
        system_role?: string;
        online?: string;
    };
}

export default function AdminUsers({ users, stats, filters }: AdminUsersProps) {
    const { auth } = usePage<any>().props;
    const currentAdminId = auth?.user?.id;

    const [qrModalUser, setQrModalUser] = useState<UserData | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingUser, setEditingUser] = useState<UserData | null>(null);
    const [deleteTargetUser, setDeleteTargetUser] = useState<UserData | null>(null);
    const [statusTargetUser, setStatusTargetUser] = useState<UserData | null>(null);
    const [statusSubmitting, setStatusSubmitting] = useState(false);
    const [activeActionMenuId, setActiveActionMenuId] = useState<number | null>(null);
    const [errorDialog, setErrorDialog] = useState<{
        isOpen: boolean;
        title?: string;
        message: string;
        details?: string[];
    }>({
        isOpen: false,
        message: '',
    });
    const [copiedEmailId, setCopiedEmailId] = useState<number | null>(null);
    const [copiedLink, setCopiedLink] = useState(false);
    const [copiedCardUid, setCopiedCardUid] = useState<string | null>(null);
    const [showPassword, setShowPassword] = useState(false);

    // Filter states
    const [search, setSearch] = useState(filters?.search || '');
    const [accountFilter, setAccountFilter] = useState<'all' | 'personal' | 'business' | 'nfc_active' | 'online' | 'suspended'>(() => {
        if (filters?.is_active === '0') return 'suspended';
        if (filters?.online === '1') return 'online';
        if (filters?.nfc_active === '1') return 'nfc_active';
        if (filters?.account_type === 'personal') return 'personal';
        if (filters?.account_type === 'business') return 'business';
        return 'all';
    });

    useEffect(() => {
        setSearch(filters?.search || '');
        if (filters?.is_active === '0') setAccountFilter('suspended');
        else if (filters?.online === '1') setAccountFilter('online');
        else if (filters?.nfc_active === '1') setAccountFilter('nfc_active');
        else if (filters?.account_type === 'personal') setAccountFilter('personal');
        else if (filters?.account_type === 'business') setAccountFilter('business');
        else setAccountFilter('all');
    }, [filters]);

    // Close action dropdown on click outside
    useEffect(() => {
        const handleClickOutside = () => setActiveActionMenuId(null);
        window.addEventListener('click', handleClickOutside);
        return () => window.removeEventListener('click', handleClickOutside);
    }, []);

    const applyFilters = (newParams: {
        search?: string;
        account_type?: string;
        nfc_active?: string;
        is_active?: string;
        online?: string;
    }) => {
        const targetSearch = newParams.search !== undefined ? newParams.search : search;
        const targetAccount = newParams.account_type !== undefined ? newParams.account_type : (filters?.account_type || '');
        const targetNfc = newParams.nfc_active !== undefined ? newParams.nfc_active : (filters?.nfc_active || '');
        const targetIsActive = newParams.is_active !== undefined ? newParams.is_active : (filters?.is_active || '');
        const targetOnline = newParams.online !== undefined ? newParams.online : (filters?.online || '');

        const query: Record<string, any> = {};

        if (targetSearch && targetSearch.trim() !== '') {
            query.search = targetSearch.trim();
        }
        if (targetAccount && targetAccount !== 'all') {
            query.account_type = targetAccount;
        }
        if (targetNfc && targetNfc !== 'all') {
            query.nfc_active = targetNfc;
        }
        if (targetIsActive && targetIsActive !== 'all') {
            query.is_active = targetIsActive;
        }
        if (targetOnline && targetOnline !== 'all') {
            query.online = targetOnline;
        }

        router.get(route('admin.users.index'), query, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    };

    const usersList = users?.data || [];

    // Computed or server-provided KPI telemetry
    const telemetry = useMemo(() => {
        const all = users?.data || [];
        if (stats) {
            return {
                ...stats,
                suspended: stats.suspended ?? all.filter((u) => u.is_active === false).length,
            };
        }
        return {
            total: users?.total ?? all.length,
            business: all.filter((u) => u.account_type === 'business').length,
            personal: all.filter((u) => u.account_type === 'personal').length,
            nfc_active: all.filter((u) => Boolean(u.nfc_active)).length,
            online: all.filter((u) => Boolean(u.is_online)).length,
            suspended: all.filter((u) => u.is_active === false).length,
        };
    }, [stats, users]);

    // Form handling for Add / Edit User
    const { data, setData, post, patch, processing, errors, reset, clearErrors } = useForm({
        name: '',
        username: '',
        email: '',
        password: '',
        account_type: 'personal' as 'personal' | 'business',
        system_role: 'user' as 'user' | 'admin' | 'staff',
        nfc_active: false,
        is_active: true,
    });

    const openModal = (user: UserData | null = null) => {
        clearErrors();
        setShowPassword(false);
        if (user) {
            setEditingUser(user);
            setData({
                name: user.name || '',
                username: user.username || '',
                email: user.email || '',
                password: '',
                account_type: user.account_type || 'personal',
                system_role: (user.system_role as any) || 'user',
                nfc_active: Boolean(user.nfc_active),
                is_active: user.is_active ?? true,
            });
        } else {
            setEditingUser(null);
            reset();
            setData({
                name: '',
                username: '',
                email: '',
                password: '',
                account_type: 'personal',
                system_role: 'user',
                nfc_active: false,
                is_active: true,
            });
        }
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setEditingUser(null);
        setShowPassword(false);
        reset();
    };

    const submitForm: FormEventHandler = (e) => {
        e.preventDefault();

        if (editingUser) {
            patch(`/admin/users/${editingUser.id}`, {
                preserveScroll: true,
                onSuccess: () => closeModal(),
                onError: (errs) => {
                    const serverMsg = errs.error || (Object.values(errs)[0] as string);
                    if (serverMsg) {
                        setErrorDialog({
                            isOpen: true,
                            title: 'Update Prohibited',
                            message: typeof serverMsg === 'string' ? serverMsg : String(serverMsg),
                        });
                    }
                }
            });
        } else {
            post('/admin/users', {
                preserveScroll: true,
                onSuccess: () => closeModal(),
                onError: (errs) => {
                    const serverMsg = errs.error || (Object.values(errs)[0] as string);
                    if (serverMsg) {
                        setErrorDialog({
                            isOpen: true,
                            title: 'Creation Failed',
                            message: typeof serverMsg === 'string' ? serverMsg : String(serverMsg),
                        });
                    }
                }
            });
        }
    };

    const toggleUserStatus = (user: UserData) => {
        if (user.id === currentAdminId) {
            setErrorDialog({
                isOpen: true,
                title: 'Action Prohibited',
                message: 'You cannot suspend your own administrator account. This system safeguard prevents accidental administrator lockout.',
            });
            return;
        }

        if (user.system_role === 'admin' && (user.is_active ?? true)) {
            setErrorDialog({
                isOpen: true,
                title: 'Administrator Protection',
                message: 'Administrator accounts cannot be suspended directly. Please demote the user to staff or regular user first if you wish to revoke access.',
            });
            return;
        }

        setStatusTargetUser(user);
    };

    const confirmStatusToggle = () => {
        if (!statusTargetUser) return;
        setStatusSubmitting(true);
        router.patch(
            `/admin/users/${statusTargetUser.id}/toggle-status`,
            {},
            {
                preserveScroll: true,
                onSuccess: () => {
                    setStatusSubmitting(false);
                    setStatusTargetUser(null);
                },
                onError: (errs) => {
                    setStatusSubmitting(false);
                    setStatusTargetUser(null);
                    const msg = errs.error || Object.values(errs)[0] || 'Failed to update user status.';
                    setErrorDialog({
                        isOpen: true,
                        title: 'Action Denied',
                        message: typeof msg === 'string' ? msg : String(msg),
                    });
                },
            }
        );
    };

    const toggleAccountType = (user: UserData) => {
        const nextType = user.account_type === 'business' ? 'personal' : 'business';
        router.patch(
            `/admin/users/${user.id}/account-type`,
            { account_type: nextType },
            { preserveScroll: true }
        );
    };

    const confirmDelete = () => {
        if (!deleteTargetUser) return;
        router.delete(`/admin/users/${deleteTargetUser.id}`, {
            preserveScroll: true,
            onSuccess: () => setDeleteTargetUser(null),
        });
    };

    // Fulfillment QR Download
    const downloadQR = () => {
        if (!qrModalUser) return;
        const canvas = document.getElementById('fulfillment-qr-canvas') as HTMLCanvasElement;
        if (canvas) {
            const url = canvas.toDataURL('image/png');
            const a = document.createElement('a');
            a.href = url;
            a.download = `ArhiLikha_NFC_QR_${qrModalUser.username}.png`;
            a.click();
        }
    };

    // Copy public link helper
    const copyProfileLink = (username: string) => {
        const url = `${window.location.origin}/p/${username}`;
        navigator.clipboard.writeText(url);
        setCopiedLink(true);
        setTimeout(() => setCopiedLink(false), 2200);
    };

    const copyEmail = (email: string, id: number) => {
        navigator.clipboard.writeText(email);
        setCopiedEmailId(id);
        setTimeout(() => setCopiedEmailId(null), 1800);
    };

    const getInitials = (name: string) => {
        if (!name) return 'U';
        const parts = name.trim().split(' ');
        if (parts.length >= 2) {
            return (parts[0][0] + parts[1][0]).toUpperCase();
        }
        return name.slice(0, 2).toUpperCase();
    };

    return (
        <DashboardLayout title="User CRM">
            <Head title="Admin Users CRM — ArhiLikha" />

            <div className="max-w-7xl mx-auto space-y-6 pb-14 text-zinc-900 dark:text-white">
                {/* ── Top Header & Actions ── */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-zinc-900 dark:text-white m-0">
                            User CRM & Directory
                        </h1>
                        <p className="text-xs sm:text-sm text-zinc-500 dark:text-[#8E8B82] mt-1 font-normal">
                            Manage platform accounts, tier privileges, hardware NFC pairings, and digital portfolios.
                        </p>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0">
                        <button
                            onClick={() => router.reload({ only: ['users', 'stats'] })}
                            title="Refresh user directory"
                            className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#050508] hover:bg-zinc-50 dark:hover:bg-[#090A0F] text-zinc-700 dark:text-[#E5E3DC] hover:text-black dark:hover:text-white border border-zinc-200 dark:border-[rgba(212,175,90,0.18)] hover:border-zinc-300 dark:hover:border-[rgba(212,175,90,0.35)] text-xs font-semibold transition cursor-pointer shadow-sm"
                        >
                            <RefreshCw className="w-3.5 h-3.5" />
                            <span className="hidden sm:inline">Refresh</span>
                        </button>

                        <button
                            onClick={() => openModal()}
                            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#D4AF5A] hover:bg-[#F4D58D] text-[#000000] font-bold text-xs tracking-wide shadow-lg shadow-[#D4AF5A]/15 transition-all transform hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
                        >
                            <Plus className="w-4 h-4 stroke-[2.5]" />
                            <span>Add New User</span>
                        </button>
                    </div>
                </div>

                {/* ── 4-Metric Architectural Telemetry Strip ── */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                    {/* Total Users */}
                    <button
                        type="button"
                        onClick={() => {
                            setAccountFilter('all');
                            applyFilters({ account_type: 'all', nfc_active: 'all', is_active: 'all', online: 'all' });
                        }}
                        className={`text-left relative overflow-hidden rounded-2xl bg-white dark:bg-[#050508] border p-4 sm:p-5 transition-all hover:border-[rgba(212,175,90,0.45)] cursor-pointer shadow-sm dark:shadow-none ${
                            accountFilter === 'all'
                                ? 'border-[#D4AF5A] shadow-[0_0_20px_rgba(212,175,90,0.15)] ring-1 ring-[#D4AF5A]'
                                : 'border-zinc-200 dark:border-[rgba(212,175,90,0.16)]'
                        }`}
                    >
                        <div className="flex items-center justify-between">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-[#8E8B82]">Total Accounts</span>
                            <div className="w-8 h-8 rounded-lg bg-[rgba(212,175,90,0.12)] border border-[rgba(212,175,90,0.25)] flex items-center justify-center text-[#D4AF5A]">
                                <Users className="w-4 h-4" />
                            </div>
                        </div>
                        <div className="mt-3 flex items-baseline gap-2">
                            <span className="text-2xl sm:text-3xl font-black text-zinc-900 dark:text-white tracking-tight tabular-nums">{telemetry.total}</span>
                            <span className="text-xs text-zinc-500 dark:text-[#8E8B82]">registered</span>
                        </div>
                        <div className="mt-2 text-[11px] text-zinc-500 dark:text-[#8E8B82] flex items-center justify-between">
                            <span>All platform users</span>
                            <span className="text-[#D4AF5A] font-semibold flex items-center gap-0.5">
                                View <ChevronRight className="w-3 h-3" />
                            </span>
                        </div>
                    </button>

                    {/* Business Accounts */}
                    <button
                        type="button"
                        onClick={() => {
                            setAccountFilter('business');
                            applyFilters({ account_type: 'business', nfc_active: 'all', is_active: 'all', online: 'all' });
                        }}
                        className={`text-left relative overflow-hidden rounded-2xl bg-white dark:bg-[#050508] border p-4 sm:p-5 transition-all hover:border-[rgba(212,175,90,0.45)] cursor-pointer shadow-sm dark:shadow-none ${
                            accountFilter === 'business'
                                ? 'border-[#D4AF5A] shadow-[0_0_20px_rgba(212,175,90,0.15)] ring-1 ring-[#D4AF5A]'
                                : 'border-zinc-200 dark:border-[rgba(212,175,90,0.16)]'
                        }`}
                    >
                        <div className="flex items-center justify-between">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-[#8E8B82]">Business Tier</span>
                            <div className="w-8 h-8 rounded-lg bg-[rgba(212,175,90,0.12)] border border-[rgba(212,175,90,0.25)] flex items-center justify-center text-[#D4AF5A]">
                                <Briefcase className="w-4 h-4" />
                            </div>
                        </div>
                        <div className="mt-3 flex items-baseline gap-2">
                            <span className="text-2xl sm:text-3xl font-black text-zinc-900 dark:text-white tracking-tight tabular-nums">{telemetry.business}</span>
                            <span className="text-xs text-[#D4AF5A] font-semibold">
                                {telemetry.total ? Math.round((telemetry.business / telemetry.total) * 100) : 0}% share
                            </span>
                        </div>
                        <div className="mt-2 text-[11px] text-zinc-500 dark:text-[#8E8B82] flex items-center justify-between">
                            <span>Commercial entities</span>
                            <span className="text-[#D4AF5A] font-semibold flex items-center gap-0.5">
                                Filter <ChevronRight className="w-3 h-3" />
                            </span>
                        </div>
                    </button>

                    {/* NFC Hardware Active */}
                    <button
                        type="button"
                        onClick={() => {
                            setAccountFilter('nfc_active');
                            applyFilters({ account_type: 'all', nfc_active: '1', is_active: 'all', online: 'all' });
                        }}
                        className={`text-left relative overflow-hidden rounded-2xl bg-white dark:bg-[#050508] border p-4 sm:p-5 transition-all hover:border-[rgba(212,175,90,0.45)] cursor-pointer shadow-sm dark:shadow-none ${
                            accountFilter === 'nfc_active'
                                ? 'border-[#D4AF5A] shadow-[0_0_20px_rgba(212,175,90,0.15)] ring-1 ring-[#D4AF5A]'
                                : 'border-zinc-200 dark:border-[rgba(212,175,90,0.16)]'
                        }`}
                    >
                        <div className="flex items-center justify-between">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-[#8E8B82]">NFC Paired</span>
                            <div className="w-8 h-8 rounded-lg bg-[rgba(212,175,90,0.12)] border border-[rgba(212,175,90,0.25)] flex items-center justify-center text-[#D4AF5A]">
                                <Radio className="w-4 h-4" />
                            </div>
                        </div>
                        <div className="mt-3 flex items-baseline gap-2">
                            <span className="text-2xl sm:text-3xl font-black text-zinc-900 dark:text-white tracking-tight tabular-nums">{telemetry.nfc_active}</span>
                            <span className="text-xs text-zinc-500 dark:text-[#8E8B82]">smart cards</span>
                        </div>
                        <div className="mt-2 text-[11px] text-zinc-500 dark:text-[#8E8B82] flex items-center justify-between">
                            <span>Hardware activated</span>
                            <span className="text-[#D4AF5A] font-semibold flex items-center gap-0.5">
                                Filter <ChevronRight className="w-3 h-3" />
                            </span>
                        </div>
                    </button>

                    {/* Live Presence */}
                    <button
                        type="button"
                        onClick={() => {
                            setAccountFilter('online');
                            applyFilters({ account_type: 'all', nfc_active: 'all', is_active: 'all', online: '1' });
                        }}
                        className={`text-left relative overflow-hidden rounded-2xl bg-white dark:bg-[#050508] border p-4 sm:p-5 transition-all hover:border-[rgba(212,175,90,0.45)] cursor-pointer shadow-sm dark:shadow-none ${
                            accountFilter === 'online'
                                ? 'border-[#D4AF5A] shadow-[0_0_20px_rgba(212,175,90,0.15)] ring-1 ring-[#D4AF5A]'
                                : 'border-zinc-200 dark:border-[rgba(212,175,90,0.16)]'
                        }`}
                    >
                        <div className="flex items-center justify-between">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-[#8E8B82]">Active Online</span>
                            <div className="w-8 h-8 rounded-lg bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                                <Activity className="w-4 h-4" />
                            </div>
                        </div>
                        <div className="mt-3 flex items-baseline gap-2">
                            <span className="text-2xl sm:text-3xl font-black text-zinc-900 dark:text-white tracking-tight tabular-nums">{telemetry.online}</span>
                            <span className="text-xs text-emerald-500 dark:text-emerald-400 font-semibold flex items-center gap-1.5">
                                <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 dark:bg-emerald-400 animate-pulse" />
                                online now
                            </span>
                        </div>
                        <div className="mt-2 text-[11px] text-zinc-500 dark:text-[#8E8B82] flex items-center justify-between">
                            <span>Past 3 minutes</span>
                            <span className="text-[#D4AF5A] font-semibold flex items-center gap-0.5">
                                Filter <ChevronRight className="w-3 h-3" />
                            </span>
                        </div>
                    </button>
                </div>

                {/* ── Search & Segmentation Command Bar ── */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 p-2.5 sm:p-3 rounded-2xl bg-white dark:bg-[#050508] border border-zinc-200 dark:border-[rgba(212,175,90,0.16)] shadow-sm dark:shadow-none">
                    {/* Search Field */}
                    <div className="relative flex-1 max-w-lg">
                        <button
                            type="button"
                            onClick={() => applyFilters({ search })}
                            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 dark:text-[#8E8B82] hover:text-[#D4AF5A] transition cursor-pointer"
                            title="Search directory"
                        >
                            <Search className="w-4 h-4" />
                        </button>
                        <input
                            type="text"
                            placeholder="Search name, @username, email, phone, or card UID..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                    applyFilters({ search });
                                }
                            }}
                            className="w-full pl-10 pr-9 py-2 rounded-xl bg-zinc-50 dark:bg-[#000000] border border-zinc-200 dark:border-[rgba(212,175,90,0.16)] focus:border-[#D4AF5A] text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-[#8E8B82] text-xs sm:text-sm focus:outline-none focus:ring-1 focus:ring-[#D4AF5A]/40 transition"
                        />
                        {search && (
                            <button
                                onClick={() => {
                                    setSearch('');
                                    applyFilters({ search: '' });
                                }}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 dark:text-[#8E8B82] hover:text-zinc-900 dark:hover:text-white transition cursor-pointer"
                            >
                                <X className="w-3.5 h-3.5" />
                            </button>
                        )}
                    </div>

                    {/* Filter Pills */}
                    <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0 scrollbar-none">
                        <button
                            onClick={() => {
                                setAccountFilter('all');
                                applyFilters({ account_type: 'all', nfc_active: 'all', is_active: 'all', online: 'all' });
                            }}
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap cursor-pointer ${
                                accountFilter === 'all'
                                    ? 'bg-[#D4AF5A] text-[#000000] shadow-sm'
                                    : 'bg-zinc-100 dark:bg-[#000000] text-zinc-600 dark:text-[#8E8B82] hover:text-zinc-900 dark:hover:text-white border border-zinc-200 dark:border-[rgba(212,175,90,0.16)] hover:border-zinc-300 dark:hover:border-[rgba(212,175,90,0.3)]'
                            }`}
                        >
                            All ({users?.total ?? stats?.total ?? usersList.length})
                        </button>

                        <button
                            onClick={() => {
                                setAccountFilter('personal');
                                applyFilters({ account_type: 'personal', nfc_active: 'all', is_active: 'all', online: 'all' });
                            }}
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap cursor-pointer ${
                                accountFilter === 'personal'
                                    ? 'bg-[#D4AF5A] text-[#000000] shadow-sm'
                                    : 'bg-zinc-100 dark:bg-[#000000] text-zinc-600 dark:text-[#8E8B82] hover:text-zinc-900 dark:hover:text-white border border-zinc-200 dark:border-[rgba(212,175,90,0.16)] hover:border-zinc-300 dark:hover:border-[rgba(212,175,90,0.3)]'
                            }`}
                        >
                            Personal
                        </button>

                        <button
                            onClick={() => {
                                setAccountFilter('business');
                                applyFilters({ account_type: 'business', nfc_active: 'all', is_active: 'all', online: 'all' });
                            }}
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap cursor-pointer ${
                                accountFilter === 'business'
                                    ? 'bg-[#D4AF5A] text-[#000000] shadow-sm'
                                    : 'bg-zinc-100 dark:bg-[#000000] text-zinc-600 dark:text-[#8E8B82] hover:text-zinc-900 dark:hover:text-white border border-zinc-200 dark:border-[rgba(212,175,90,0.16)] hover:border-zinc-300 dark:hover:border-[rgba(212,175,90,0.3)]'
                            }`}
                        >
                            Business
                        </button>

                        <button
                            onClick={() => {
                                setAccountFilter('nfc_active');
                                applyFilters({ account_type: 'all', nfc_active: '1', is_active: 'all', online: 'all' });
                            }}
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap cursor-pointer ${
                                accountFilter === 'nfc_active'
                                    ? 'bg-[#D4AF5A] text-[#000000] shadow-sm'
                                    : 'bg-zinc-100 dark:bg-[#000000] text-zinc-600 dark:text-[#8E8B82] hover:text-zinc-900 dark:hover:text-white border border-zinc-200 dark:border-[rgba(212,175,90,0.16)] hover:border-zinc-300 dark:hover:border-[rgba(212,175,90,0.3)]'
                            }`}
                        >
                            NFC Active
                        </button>

                        <button
                            onClick={() => {
                                setAccountFilter('online');
                                applyFilters({ account_type: 'all', nfc_active: 'all', is_active: 'all', online: '1' });
                            }}
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap cursor-pointer ${
                                accountFilter === 'online'
                                    ? 'bg-[#D4AF5A] text-[#000000] shadow-sm'
                                    : 'bg-zinc-100 dark:bg-[#000000] text-zinc-600 dark:text-[#8E8B82] hover:text-zinc-900 dark:hover:text-white border border-zinc-200 dark:border-[rgba(212,175,90,0.16)] hover:border-zinc-300 dark:hover:border-[rgba(212,175,90,0.3)]'
                            }`}
                        >
                            Online
                        </button>

                        <button
                            onClick={() => {
                                setAccountFilter('suspended');
                                applyFilters({ account_type: 'all', nfc_active: 'all', is_active: '0', online: 'all' });
                            }}
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap cursor-pointer ${
                                accountFilter === 'suspended'
                                    ? 'bg-rose-500 text-white shadow-sm'
                                    : 'bg-zinc-100 dark:bg-[#000000] text-zinc-600 dark:text-[#8E8B82] hover:text-rose-500 border border-zinc-200 dark:border-[rgba(212,175,90,0.16)] hover:border-rose-300 dark:hover:border-rose-500/30'
                            }`}
                        >
                            Suspended ({telemetry.suspended ?? 0})
                        </button>
                    </div>
                </div>

                {/* ── User CRM Directory Table ── */}
                <div className="rounded-2xl bg-white dark:bg-[#050508] border border-zinc-200 dark:border-[rgba(212,175,90,0.16)] shadow-sm dark:shadow-[0_4px_25px_rgba(0,0,0,0.85)] overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse text-xs sm:text-sm">
                            <thead>
                                <tr className="border-b border-zinc-200 dark:border-[rgba(212,175,90,0.16)] bg-zinc-50/80 dark:bg-[#020203]">
                                    <th className="py-3.5 px-5 font-bold text-zinc-500 dark:text-[#8E8B82] uppercase tracking-wider text-[11px]">Member Identity</th>
                                    <th className="py-3.5 px-5 font-bold text-zinc-500 dark:text-[#8E8B82] uppercase tracking-wider text-[11px]">Tier & Role</th>
                                    <th className="py-3.5 px-5 font-bold text-zinc-500 dark:text-[#8E8B82] uppercase tracking-wider text-[11px]">Hardware & Assets</th>
                                    <th className="py-3.5 px-5 font-bold text-zinc-500 dark:text-[#8E8B82] uppercase tracking-wider text-[11px]">Status & Presence</th>
                                    <th className="py-3.5 px-5 font-bold text-zinc-500 dark:text-[#8E8B82] uppercase tracking-wider text-[11px] text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-zinc-200/70 dark:divide-[rgba(212,175,90,0.12)]">
                                {usersList.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="py-16 text-center">
                                            <div className="flex flex-col items-center justify-center max-w-sm mx-auto">
                                                <div className="w-12 h-12 rounded-2xl bg-zinc-100 dark:bg-[#000000] border border-zinc-200 dark:border-[rgba(212,175,90,0.2)] flex items-center justify-center text-[#D4AF5A] mb-3">
                                                    <Users className="w-6 h-6" />
                                                </div>
                                                <h3 className="text-base font-bold text-zinc-900 dark:text-white">No users match criteria</h3>
                                                <p className="text-xs text-zinc-500 dark:text-[#8E8B82] mt-1">
                                                    {search
                                                        ? `No accounts matched your search for "${search}".`
                                                        : 'No users found for this selected filter.'}
                                                </p>
                                                {(search || accountFilter !== 'all') && (
                                                    <button
                                                        onClick={() => {
                                                            setSearch('');
                                                            setAccountFilter('all');
                                                            applyFilters({ search: '', account_type: 'all', nfc_active: 'all', is_active: 'all', online: 'all' });
                                                        }}
                                                        className="mt-4 px-4 py-1.5 rounded-xl bg-[rgba(212,175,90,0.12)] hover:bg-[rgba(212,175,90,0.22)] text-[#D4AF5A] border border-[rgba(212,175,90,0.3)] text-xs font-semibold transition cursor-pointer"
                                                    >
                                                        Clear all filters
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    usersList.map((u) => {
                                        const avatarUrl = u.avatar || u.profile_data?.avatar;
                                        const isOnline = Boolean(u.is_online);
                                        const isActionMenuOpen = activeActionMenuId === u.id;

                                        return (
                                            <tr
                                                key={u.id}
                                                className="group hover:bg-zinc-50/70 dark:hover:bg-[#090A0F] transition-colors"
                                            >
                                                {/* 1. Member Identity */}
                                                <td className="py-4 px-5">
                                                    <div className="flex items-center gap-3.5">
                                                        {/* Avatar with Presence Ring */}
                                                        <div className="relative flex-shrink-0">
                                                            {avatarUrl ? (
                                                                <img
                                                                    src={avatarUrl}
                                                                    alt={u.name}
                                                                    className="w-10 h-10 rounded-full object-cover border border-zinc-200 dark:border-[rgba(212,175,90,0.25)] shadow-sm"
                                                                />
                                                            ) : (
                                                                <div className="w-10 h-10 rounded-full bg-zinc-100 dark:bg-[#000000] border border-zinc-200 dark:border-[rgba(212,175,90,0.3)] flex items-center justify-center text-[#D4AF5A] font-extrabold text-xs shadow-sm">
                                                                    {getInitials(u.name)}
                                                                </div>
                                                            )}
                                                            {/* Presence Indicator */}
                                                            <span
                                                                className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border border-white dark:border-[#050508] ${
                                                                    isOnline ? 'bg-emerald-400' : 'bg-zinc-300 dark:bg-[#4D4A44]'
                                                                }`}
                                                                title={isOnline ? 'Online now' : 'Offline'}
                                                            />
                                                        </div>

                                                        <div className="min-w-0">
                                                            <div className="flex items-center gap-2 flex-wrap">
                                                                <span className="font-bold text-zinc-900 dark:text-white text-sm group-hover:text-[#D4AF5A] transition">
                                                                    {u.name}
                                                                </span>
                                                                <span className="font-mono text-xs text-[#B89230] dark:text-[#D4AF5A] font-semibold">
                                                                    @{u.username}
                                                                </span>
                                                            </div>
                                                            <div className="flex items-center gap-2 mt-0.5">
                                                                <span className="text-xs text-zinc-500 dark:text-[#8E8B82] truncate max-w-[180px]">
                                                                    {u.email}
                                                                </span>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => copyEmail(u.email, u.id)}
                                                                    title="Copy email address"
                                                                    className="text-zinc-400 dark:text-[#8E8B82] hover:text-[#D4AF5A] transition cursor-pointer"
                                                                >
                                                                    {copiedEmailId === u.id ? (
                                                                        <Check className="w-3 h-3 text-emerald-400" />
                                                                    ) : (
                                                                        <Copy className="w-3 h-3" />
                                                                    )}
                                                                </button>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </td>

                                                {/* 2. Tier & Role */}
                                                <td className="py-4 px-5">
                                                    <div className="flex flex-col gap-1.5 items-start">
                                                        <div className="flex items-center gap-2 flex-wrap">
                                                            <span
                                                                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-xs font-bold capitalize border ${
                                                                    u.account_type === 'business'
                                                                        ? 'bg-[rgba(212,175,90,0.12)] border-[rgba(212,175,90,0.30)] text-[#8A6D24] dark:text-[#F4D58D]'
                                                                        : 'bg-zinc-100 dark:bg-[#000000] border-zinc-200 dark:border-[rgba(255,255,255,0.08)] text-zinc-700 dark:text-[#E5E3DC]'
                                                                }`}
                                                            >
                                                                {u.account_type === 'business' ? (
                                                                    <Briefcase className="w-3 h-3 text-[#D4AF5A]" />
                                                                ) : (
                                                                    <UserIcon className="w-3 h-3 text-zinc-400 dark:text-[#8E8B82]" />
                                                                )}
                                                                <span>{u.account_type}</span>
                                                            </span>

                                                            {u.system_role === 'admin' && (
                                                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-rose-500/15 border border-rose-500/30 text-rose-500 dark:text-rose-400 text-[10px] font-bold">
                                                                    <ShieldCheck className="w-3 h-3" />
                                                                    Admin
                                                                </span>
                                                            )}
                                                            {u.system_role === 'staff' && (
                                                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-purple-500/15 border border-purple-500/30 text-purple-600 dark:text-purple-400 text-[10px] font-bold">
                                                                    Staff
                                                                </span>
                                                            )}
                                                        </div>

                                                        {/* Quick Switch Link */}
                                                        <button
                                                            type="button"
                                                            onClick={() => toggleAccountType(u)}
                                                            className="text-[11px] text-zinc-400 dark:text-[#8E8B82] hover:text-[#D4AF5A] transition underline underline-offset-2 cursor-pointer"
                                                        >
                                                            Switch to {u.account_type === 'business' ? 'Personal' : 'Business'}
                                                        </button>
                                                    </div>
                                                </td>

                                                {/* 3. Hardware & Assets */}
                                                <td className="py-4 px-5">
                                                    <div className="flex flex-col gap-1.5 items-start">
                                                        {/* NFC Status & UID */}
                                                        {Boolean(u.nfc_active) ? (
                                                            u.nfc_cards && u.nfc_cards.length > 0 ? (() => {
                                                                const primaryCard = u.nfc_cards[0];
                                                                const isOrderCard = Boolean(primaryCard.order_id);
                                                                const cardHref = isOrderCard
                                                                    ? `/admin/card-orders?tab=orders&status=all&search=${encodeURIComponent(primaryCard.card_uid)}`
                                                                    : `/admin/card-orders?tab=inventory&inventory_search=${encodeURIComponent(primaryCard.card_uid)}`;

                                                                return (
                                                                    <div className="inline-flex items-center gap-1.5 bg-zinc-100 dark:bg-[#000000] border border-zinc-200 dark:border-[rgba(212,175,90,0.25)] rounded-lg px-2 py-0.5">
                                                                        <Radio className="w-3 h-3 text-[#D4AF5A]" />
                                                                        <Link
                                                                            href={cardHref}
                                                                            title={isOrderCard ? "View Customer Order" : "View Inventory Stock"}
                                                                            className="font-mono text-[11px] text-[#8A6D24] dark:text-[#F4D58D] hover:underline"
                                                                        >
                                                                            {primaryCard.card_uid}
                                                                        </Link>
                                                                        <button
                                                                            type="button"
                                                                            onClick={() => {
                                                                                navigator.clipboard.writeText(primaryCard.card_uid);
                                                                                setCopiedCardUid(primaryCard.card_uid);
                                                                                setTimeout(() => setCopiedCardUid(null), 1800);
                                                                            }}
                                                                            title="Copy Card UID"
                                                                            className="text-zinc-400 dark:text-[#8E8B82] hover:text-[#D4AF5A] transition cursor-pointer ml-0.5"
                                                                        >
                                                                            {copiedCardUid === primaryCard.card_uid ? (
                                                                                <Check className="w-2.5 h-2.5 text-emerald-400" />
                                                                            ) : (
                                                                                <Copy className="w-2.5 h-2.5" />
                                                                            )}
                                                                        </button>
                                                                    </div>
                                                                );
                                                            })() : (
                                                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[rgba(212,175,90,0.12)] border border-[rgba(212,175,90,0.25)] text-[#8A6D24] dark:text-[#D4AF5A] text-[11px] font-semibold">
                                                                    <Radio className="w-3 h-3" /> NFC Paired
                                                                </span>
                                                            )
                                                        ) : (
                                                            <span className="text-[11px] text-zinc-400 dark:text-[#8E8B82] flex items-center gap-1">
                                                                <XCircle className="w-3 h-3 text-zinc-300 dark:text-[#4D4A44]" /> No Card Paired
                                                            </span>
                                                        )}

                                                        {/* Digital Asset Links */}
                                                        <div className="flex items-center gap-2 flex-wrap text-[11px]">
                                                            <a
                                                                href={`/p/${u.username}`}
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                                className="inline-flex items-center gap-1 text-zinc-500 dark:text-[#8E8B82] hover:text-[#D4AF5A] transition"
                                                            >
                                                                <span>vCard</span>
                                                                <ExternalLink className="w-2.5 h-2.5" />
                                                            </a>

                                                            {u.portfolio && u.portfolio.custom_data && (
                                                                <>
                                                                    <span className="text-zinc-300 dark:text-[#4D4A44]">•</span>
                                                                    <a
                                                                        href={`/p/${u.username}/portfolio`}
                                                                        target="_blank"
                                                                        rel="noopener noreferrer"
                                                                        className="inline-flex items-center gap-1 text-[#8A6D24] dark:text-[#D4AF5A] hover:text-[#B89230] dark:hover:text-[#F4D58D] font-semibold transition"
                                                                    >
                                                                        <span>Portfolio</span>
                                                                        <ExternalLink className="w-2.5 h-2.5" />
                                                                    </a>
                                                                    {u.portfolio.custom_data?.is_hidden_by_admin && (
                                                                        <span className="text-[10px] font-bold text-rose-500 dark:text-rose-400 bg-rose-500/10 px-1 py-0.2 rounded border border-rose-500/20">
                                                                            Hidden
                                                                        </span>
                                                                    )}
                                                                </>
                                                            )}
                                                        </div>
                                                    </div>
                                                </td>

                                                {/* 4. Status & Presence */}
                                                <td className="py-4 px-5">
                                                    <div className="flex flex-col gap-1 items-start">
                                                        {u.is_active === false ? (
                                                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-rose-500/15 border border-rose-500/30 text-rose-500 dark:text-rose-400">
                                                                <Ban className="w-2.5 h-2.5" /> Suspended
                                                            </span>
                                                        ) : (
                                                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400">
                                                                <CheckCircle2 className="w-2.5 h-2.5" /> Active
                                                            </span>
                                                        )}

                                                        <span className="text-[11px] text-zinc-500 dark:text-[#8E8B82]">
                                                            {isOnline ? (
                                                                <span className="text-emerald-600 dark:text-emerald-400 font-semibold">Active now</span>
                                                            ) : (
                                                                u.last_seen_human || 'Offline'
                                                            )}
                                                        </span>
                                                    </div>
                                                </td>

                                                {/* 5. Streamlined Actions Suite */}
                                                <td className="py-4 px-5 text-right">
                                                    <div className="flex items-center justify-end gap-1.5 relative">
                                                        {/* QR Studio Button */}
                                                        <button
                                                            type="button"
                                                            onClick={() => setQrModalUser(u)}
                                                            title="Generate Fulfillment QR"
                                                            className="p-2 rounded-xl bg-zinc-100 dark:bg-[#000000] hover:bg-[rgba(212,175,90,0.15)] text-[#D4AF5A] border border-zinc-200 dark:border-[rgba(212,175,90,0.25)] hover:border-[#D4AF5A] transition cursor-pointer"
                                                        >
                                                            <QrCode className="w-4 h-4" />
                                                        </button>

                                                        {/* Edit User Button */}
                                                        <button
                                                            type="button"
                                                            onClick={() => openModal(u)}
                                                            title="Edit User Info"
                                                            className="p-2 rounded-xl bg-zinc-100 dark:bg-[#000000] hover:bg-zinc-200 dark:hover:bg-[#090A0F] text-zinc-700 dark:text-[#E5E3DC] hover:text-black dark:hover:text-white border border-zinc-200 dark:border-[rgba(212,175,90,0.18)] hover:border-zinc-300 dark:hover:border-[rgba(212,175,90,0.35)] transition cursor-pointer"
                                                        >
                                                            <Pencil className="w-4 h-4" />
                                                        </button>

                                                        {/* More Options Overflow Menu */}
                                                        <div className="relative">
                                                            <button
                                                                type="button"
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    setActiveActionMenuId(isActionMenuOpen ? null : u.id);
                                                                }}
                                                                title="More Actions"
                                                                className={`p-2 rounded-xl border transition cursor-pointer ${
                                                                    isActionMenuOpen
                                                                        ? 'bg-[#D4AF5A] text-[#000000] border-[#D4AF5A]'
                                                                        : 'bg-zinc-100 dark:bg-[#000000] hover:bg-zinc-200 dark:hover:bg-[#090A0F] text-zinc-600 dark:text-[#8E8B82] hover:text-black dark:hover:text-white border-zinc-200 dark:border-[rgba(212,175,90,0.18)]'
                                                                }`}
                                                            >
                                                                <MoreHorizontal className="w-4 h-4" />
                                                            </button>

                                                            {/* Dropdown Menu */}
                                                            {isActionMenuOpen && (
                                                                <div
                                                                    onClick={(e) => e.stopPropagation()}
                                                                    className="absolute right-0 top-full mt-1.5 w-48 rounded-xl bg-white dark:bg-[#050508] border border-zinc-200 dark:border-[rgba(212,175,90,0.25)] shadow-xl dark:shadow-2xl py-1 z-30 text-left animate-in fade-in zoom-in-95 duration-150"
                                                                >
                                                                    {/* Portfolio Moderation (if applicable) */}
                                                                    {u.portfolio && u.portfolio.custom_data && (
                                                                        <button
                                                                            type="button"
                                                                            onClick={() => {
                                                                                setActiveActionMenuId(null);
                                                                                const isHidden = !!u.portfolio?.custom_data?.is_hidden_by_admin;
                                                                                const action = isHidden ? 'unhide and publish' : 'hide from public view';
                                                                                if (confirm(`Are you sure you want to ${action} @${u.username}'s portfolio?`)) {
                                                                                    router.patch(`/admin/portfolios/${u.id}/toggle-moderate`, {}, { preserveScroll: true });
                                                                                }
                                                                            }}
                                                                            className="w-full flex items-center gap-2 px-3.5 py-2 text-xs text-zinc-700 dark:text-[#E5E3DC] hover:text-[#D4AF5A] hover:bg-zinc-50 dark:hover:bg-[#090A0F] transition cursor-pointer"
                                                                        >
                                                                            {u.portfolio?.custom_data?.is_hidden_by_admin ? (
                                                                                <>
                                                                                    <Eye className="w-3.5 h-3.5 text-[#D4AF5A]" />
                                                                                    <span>Unhide Portfolio</span>
                                                                                </>
                                                                            ) : (
                                                                                <>
                                                                                    <EyeOff className="w-3.5 h-3.5 text-zinc-400 dark:text-[#8E8B82]" />
                                                                                    <span>Hide Portfolio</span>
                                                                                </>
                                                                            )}
                                                                        </button>
                                                                    )}

                                                                    {/* Suspend / Reactivate */}
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => {
                                                                            setActiveActionMenuId(null);
                                                                            toggleUserStatus(u);
                                                                        }}
                                                                        className="w-full flex items-center gap-2 px-3.5 py-2 text-xs text-zinc-700 dark:text-[#E5E3DC] hover:text-black dark:hover:text-white hover:bg-zinc-50 dark:hover:bg-[#090A0F] transition cursor-pointer"
                                                                    >
                                                                        {u.is_active === false ? (
                                                                            <>
                                                                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 dark:text-emerald-400" />
                                                                                <span className="text-emerald-600 dark:text-emerald-400">Reactivate Account</span>
                                                                            </>
                                                                        ) : (
                                                                            <>
                                                                                <Ban className="w-3.5 h-3.5 text-rose-500 dark:text-rose-400" />
                                                                                <span className="text-rose-500 dark:text-rose-400">Suspend Account</span>
                                                                            </>
                                                                        )}
                                                                    </button>

                                                                    {/* Delete User */}
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => {
                                                                            setActiveActionMenuId(null);
                                                                            setDeleteTargetUser(u);
                                                                        }}
                                                                        className="w-full flex items-center gap-2 px-3.5 py-2 text-xs text-rose-500 dark:text-rose-400 hover:text-rose-600 dark:hover:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition cursor-pointer border-t border-zinc-100 dark:border-[rgba(212,175,90,0.12)]"
                                                                    >
                                                                        <Trash2 className="w-3.5 h-3.5" />
                                                                        <span>Delete User</span>
                                                                    </button>
                                                                </div>
                                                            )}
                                                        </div>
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
                    {users?.links && users.links.length > 3 && (
                        <div className="p-4 border-t border-zinc-200 dark:border-[rgba(212,175,90,0.16)] bg-zinc-50/50 dark:bg-[#020203]">
                            <Pagination links={users.links} />
                        </div>
                    )}
                </div>
            </div>

            {/* ── Add / Edit User Modal ────────────────────────────────────────── */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
                    <div className="relative w-full max-w-lg bg-white dark:bg-[#050508] border border-zinc-200 dark:border-[rgba(212,175,90,0.25)] rounded-2xl shadow-2xl p-6 sm:p-8 max-h-[90vh] overflow-y-auto scrollbar-thin">
                        <button
                            onClick={closeModal}
                            className="absolute top-5 right-5 p-1.5 rounded-lg text-zinc-400 dark:text-[#8E8B82] hover:text-zinc-900 dark:hover:text-white bg-zinc-100 dark:bg-[#000000] hover:bg-zinc-200 dark:hover:bg-[#090A0F] border border-zinc-200 dark:border-[rgba(212,175,90,0.2)] transition cursor-pointer"
                        >
                            <X className="w-4 h-4" />
                        </button>

                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-10 h-10 rounded-xl bg-[rgba(212,175,90,0.15)] border border-[rgba(212,175,90,0.3)] flex items-center justify-center text-[#D4AF5A] shadow-md">
                                {editingUser ? <Pencil className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
                            </div>
                            <div>
                                <h3 className="text-lg font-black text-zinc-900 dark:text-white m-0">
                                    {editingUser ? 'Edit User Credentials' : 'Add New Platform User'}
                                </h3>
                                <p className="text-xs text-zinc-500 dark:text-[#8E8B82] mt-0.5">
                                    {editingUser
                                        ? `Modifying profile identity for @${editingUser.username}`
                                        : 'Provision a new customer or team account'}
                                </p>
                            </div>
                        </div>

                        <form onSubmit={submitForm} className="space-y-4">
                            {(errors as any).error && (
                                <div className="p-3.5 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-500 dark:text-rose-300 text-xs font-semibold flex items-center gap-2.5">
                                    <AlertTriangle className="w-4 h-4 shrink-0 text-rose-500 dark:text-rose-400" />
                                    <span>{(errors as any).error}</span>
                                </div>
                            )}

                            {/* Full Name */}
                            <div>
                                <label className="block text-xs font-semibold text-zinc-700 dark:text-[#E5E3DC] mb-1.5">
                                    Full Name <span className="text-rose-500">*</span>
                                </label>
                                <div className="relative">
                                    <UserIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 dark:text-[#8E8B82]" />
                                    <input
                                        type="text"
                                        value={data.name}
                                        onChange={(e) => setData('name', e.target.value)}
                                        placeholder="e.g. Maria Clara Santos"
                                        required
                                        className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-zinc-50 dark:bg-[#000000] border border-zinc-200 dark:border-[rgba(212,175,90,0.18)] focus:border-[#D4AF5A] text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-[#8E8B82] text-sm focus:outline-none focus:ring-1 focus:ring-[#D4AF5A]/40 transition"
                                    />
                                </div>
                                {errors.name && <div className="text-rose-500 dark:text-rose-400 text-xs mt-1">{errors.name}</div>}
                            </div>

                            {/* Username */}
                            <div>
                                <label className="block text-xs font-semibold text-zinc-700 dark:text-[#E5E3DC] mb-1.5">
                                    Username <span className="text-rose-500">*</span>
                                </label>
                                <div className="relative">
                                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-[#D4AF5A]">@</span>
                                    <input
                                        type="text"
                                        value={data.username}
                                        onChange={(e) => setData('username', e.target.value.toLowerCase().replace(/[^a-z0-9_.-]/g, ''))}
                                        placeholder="mariaclara"
                                        required
                                        className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-zinc-50 dark:bg-[#000000] border border-zinc-200 dark:border-[rgba(212,175,90,0.18)] focus:border-[#D4AF5A] text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-[#8E8B82] text-sm font-mono focus:outline-none focus:ring-1 focus:ring-[#D4AF5A]/40 transition"
                                    />
                                </div>
                                {errors.username && <div className="text-rose-500 dark:text-rose-400 text-xs mt-1">{errors.username}</div>}
                            </div>

                            {/* Email */}
                            <div>
                                <label className="block text-xs font-semibold text-zinc-700 dark:text-[#E5E3DC] mb-1.5">
                                    Email Address <span className="text-rose-500">*</span>
                                </label>
                                <div className="relative">
                                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 dark:text-[#8E8B82]" />
                                    <input
                                        type="email"
                                        value={data.email}
                                        onChange={(e) => setData('email', e.target.value)}
                                        placeholder="maria@example.com"
                                        required
                                        className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-zinc-50 dark:bg-[#000000] border border-zinc-200 dark:border-[rgba(212,175,90,0.18)] focus:border-[#D4AF5A] text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-[#8E8B82] text-sm focus:outline-none focus:ring-1 focus:ring-[#D4AF5A]/40 transition"
                                    />
                                </div>
                                {errors.email && <div className="text-rose-500 dark:text-rose-400 text-xs mt-1">{errors.email}</div>}
                            </div>

                            {/* Password */}
                            <div>
                                <label className="block text-xs font-semibold text-zinc-700 dark:text-[#E5E3DC] mb-1.5">
                                    Password {editingUser && <span className="text-zinc-500 dark:text-[#8E8B82] font-normal">(Leave blank to keep unchanged)</span>}
                                </label>
                                <div className="relative">
                                    <Key className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 dark:text-[#8E8B82]" />
                                    <input
                                        type={showPassword ? 'text' : 'password'}
                                        value={data.password}
                                        onChange={(e) => setData('password', e.target.value)}
                                        placeholder={editingUser ? '••••••••' : 'Minimum 8 characters'}
                                        required={!editingUser}
                                        className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-zinc-50 dark:bg-[#000000] border border-zinc-200 dark:border-[rgba(212,175,90,0.18)] focus:border-[#D4AF5A] text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-[#8E8B82] text-sm focus:outline-none focus:ring-1 focus:ring-[#D4AF5A]/40 transition"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 dark:text-[#8E8B82] hover:text-zinc-900 dark:hover:text-white transition cursor-pointer"
                                    >
                                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                    </button>
                                </div>
                                {errors.password && <div className="text-rose-500 dark:text-rose-400 text-xs mt-1">{errors.password}</div>}
                            </div>

                            {/* Account Tier & System Role */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                                <div>
                                    <label className="block text-xs font-semibold text-zinc-700 dark:text-[#E5E3DC] mb-1.5">
                                        Account Tier
                                    </label>
                                    <select
                                        value={data.account_type}
                                        onChange={(e) => setData('account_type', e.target.value as any)}
                                        className="w-full px-3 py-2.5 rounded-xl bg-zinc-50 dark:bg-[#000000] border border-zinc-200 dark:border-[rgba(212,175,90,0.18)] focus:border-[#D4AF5A] text-zinc-900 dark:text-white text-sm focus:outline-none focus:ring-1 focus:ring-[#D4AF5A]/40 transition"
                                    >
                                        <option value="personal">Personal Plan</option>
                                        <option value="business">Business Plan</option>
                                    </select>
                                    {errors.account_type && <div className="text-rose-500 dark:text-rose-400 text-xs mt-1">{errors.account_type}</div>}
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-zinc-700 dark:text-[#E5E3DC] mb-1.5">
                                        System Role
                                    </label>
                                    <select
                                        value={data.system_role}
                                        onChange={(e) => setData('system_role', e.target.value as any)}
                                        className="w-full px-3 py-2.5 rounded-xl bg-zinc-50 dark:bg-[#000000] border border-zinc-200 dark:border-[rgba(212,175,90,0.18)] focus:border-[#D4AF5A] text-zinc-900 dark:text-white text-sm focus:outline-none focus:ring-1 focus:ring-[#D4AF5A]/40 transition"
                                    >
                                        <option value="user">Regular User</option>
                                        <option value="staff">Staff / Moderator</option>
                                        <option value="admin">System Administrator</option>
                                    </select>
                                    {errors.system_role && <div className="text-rose-500 dark:text-rose-400 text-xs mt-1">{errors.system_role}</div>}
                                </div>
                            </div>

                            {/* NFC Hardware & Account Status */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                                <div>
                                    <label className="block text-xs font-semibold text-zinc-700 dark:text-[#E5E3DC] mb-1.5">
                                        NFC Smart Card
                                    </label>
                                    <label className="flex items-center gap-3 p-2.5 rounded-xl bg-zinc-50 dark:bg-[#000000] border border-zinc-200 dark:border-[rgba(212,175,90,0.18)] cursor-pointer hover:border-[#D4AF5A]/60 transition">
                                        <input
                                            type="checkbox"
                                            checked={data.nfc_active}
                                            onChange={(e) => setData('nfc_active', e.target.checked)}
                                            className="w-4 h-4 rounded text-[#D4AF5A] focus:ring-[#D4AF5A] bg-white dark:bg-[#050508] border-zinc-300 dark:border-[rgba(212,175,90,0.25)]"
                                        />
                                        <span className="text-xs font-bold text-zinc-900 dark:text-white flex items-center gap-1.5">
                                            <Radio className={`w-3.5 h-3.5 ${data.nfc_active ? 'text-[#D4AF5A]' : 'text-zinc-400 dark:text-[#8E8B82]'}`} />
                                            {data.nfc_active ? 'Paired & Active' : 'Inactive'}
                                        </span>
                                    </label>
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-zinc-700 dark:text-[#E5E3DC] mb-1.5">
                                        Account Access
                                    </label>
                                    <label className="flex items-center gap-3 p-2.5 rounded-xl bg-zinc-50 dark:bg-[#000000] border border-zinc-200 dark:border-[rgba(212,175,90,0.18)] cursor-pointer hover:border-[#D4AF5A]/60 transition">
                                        <input
                                            type="checkbox"
                                            checked={data.is_active}
                                            onChange={(e) => setData('is_active', e.target.checked)}
                                            className="w-4 h-4 rounded text-emerald-500 focus:ring-emerald-500 bg-white dark:bg-[#050508] border-zinc-300 dark:border-[rgba(212,175,90,0.25)]"
                                        />
                                        <span className="text-xs font-bold text-zinc-900 dark:text-white flex items-center gap-1.5">
                                            {data.is_active ? (
                                                <>
                                                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 dark:text-emerald-400" />
                                                    <span className="text-emerald-600 dark:text-emerald-400">Active</span>
                                                </>
                                            ) : (
                                                <>
                                                    <Ban className="w-3.5 h-3.5 text-rose-500 dark:text-rose-400" />
                                                    <span className="text-rose-500 dark:text-rose-400">Suspended</span>
                                                </>
                                            )}
                                        </span>
                                    </label>
                                </div>
                            </div>

                            {/* Buttons */}
                            <div className="flex items-center justify-end gap-3 pt-4 border-t border-zinc-200 dark:border-[rgba(212,175,90,0.16)]">
                                <button
                                    type="button"
                                    onClick={closeModal}
                                    className="px-4 py-2.5 rounded-xl bg-zinc-100 dark:bg-[#000000] hover:bg-zinc-200 dark:hover:bg-[#090A0F] text-zinc-700 dark:text-[#8E8B82] hover:text-black dark:hover:text-white border border-zinc-200 dark:border-[rgba(212,175,90,0.18)] text-xs font-semibold transition cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="px-5 py-2.5 rounded-xl bg-[#D4AF5A] hover:bg-[#F4D58D] text-[#000000] text-xs font-bold shadow-md disabled:opacity-50 transition cursor-pointer"
                                >
                                    {processing ? 'Saving...' : editingUser ? 'Update User' : 'Create User'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* ── Fulfillment QR Studio Modal ─────────────────────────────────── */}
            {qrModalUser && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
                    <div className="relative w-full max-w-sm bg-white dark:bg-[#050508] border border-zinc-200 dark:border-[rgba(212,175,90,0.25)] rounded-2xl shadow-2xl p-6 sm:p-7 text-center">
                        <button
                            onClick={() => setQrModalUser(null)}
                            className="absolute top-4 right-4 p-1.5 rounded-lg text-zinc-400 dark:text-[#8E8B82] hover:text-zinc-900 dark:hover:text-white bg-zinc-100 dark:bg-[#000000] hover:bg-zinc-200 dark:hover:bg-[#090A0F] border border-zinc-200 dark:border-[rgba(212,175,90,0.2)] transition cursor-pointer"
                        >
                            <X className="w-4 h-4" />
                        </button>

                        <div className="w-12 h-12 rounded-2xl bg-[rgba(212,175,90,0.15)] border border-[rgba(212,175,90,0.3)] flex items-center justify-center text-[#D4AF5A] mx-auto mb-3 shadow-md">
                            <QrCode className="w-6 h-6" />
                        </div>

                        <h3 className="text-lg font-bold text-zinc-900 dark:text-white m-0">NFC Fulfillment Studio</h3>
                        <p className="text-xs text-zinc-500 dark:text-[#8E8B82] mt-0.5">
                            Hardware programming & QR pairing for:
                        </p>
                        <div className="inline-block mt-1 font-mono text-xs font-bold text-[#8A6D24] dark:text-[#D4AF5A] px-2.5 py-0.5 rounded-md bg-[rgba(212,175,90,0.12)] border border-[rgba(212,175,90,0.3)]">
                            @{qrModalUser.username}
                        </div>

                        {/* High-Resolution QR Canvas Frame */}
                        <div className="my-5 p-4 bg-white rounded-2xl inline-block shadow-lg border border-zinc-200 dark:border-[rgba(212,175,90,0.2)]">
                            <QRCodeCanvas
                                id="fulfillment-qr-canvas"
                                value={`${window.location.origin}/p/${qrModalUser.username}`}
                                size={220}
                                bgColor="#ffffff"
                                fgColor="#000000"
                                level="Q"
                                includeMargin={false}
                            />
                        </div>

                        {/* Copy URL Pill */}
                        <div className="mb-4 flex items-center justify-between gap-2 p-2 rounded-xl bg-zinc-100 dark:bg-[#000000] border border-zinc-200 dark:border-[rgba(212,175,90,0.18)] text-xs">
                            <span className="truncate text-zinc-700 dark:text-[#E5E3DC] font-mono text-[11px] pl-1">
                                {window.location.origin}/p/{qrModalUser.username}
                            </span>
                            <button
                                onClick={() => copyProfileLink(qrModalUser.username)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[rgba(212,175,90,0.15)] hover:bg-[rgba(212,175,90,0.25)] text-[#8A6D24] dark:text-[#D4AF5A] border border-[rgba(212,175,90,0.3)] font-semibold text-[11px] transition flex-shrink-0 cursor-pointer"
                            >
                                {copiedLink ? (
                                    <>
                                        <Check className="w-3 h-3 text-emerald-400" />
                                        <span>Copied</span>
                                    </>
                                ) : (
                                    <>
                                        <Copy className="w-3 h-3" />
                                        <span>Copy</span>
                                    </>
                                )}
                            </button>
                        </div>

                        {/* Download High-Res PNG Button */}
                        <button
                            onClick={downloadQR}
                            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#D4AF5A] hover:bg-[#F4D58D] text-[#000000] font-bold text-xs shadow-md transition-all cursor-pointer"
                        >
                            <Download className="w-4 h-4" />
                            <span>Download High-Res PNG</span>
                        </button>
                    </div>
                </div>
            )}

            {/* ── Delete Confirmation Dialog ──────────────────────────────────── */}
            {deleteTargetUser && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
                    <div className="relative w-full max-w-md bg-white dark:bg-[#050508] border border-rose-500/30 rounded-2xl shadow-2xl p-6 text-center">
                        <div className="w-12 h-12 rounded-2xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-500 dark:text-rose-400 mx-auto mb-3">
                            <AlertTriangle className="w-6 h-6" />
                        </div>

                        <h3 className="text-lg font-bold text-zinc-900 dark:text-white m-0">Permanently Delete User?</h3>
                        <p className="text-xs text-zinc-600 dark:text-[#E5E3DC] mt-2 leading-relaxed">
                            Are you sure you want to delete <strong className="text-zinc-900 dark:text-white">{deleteTargetUser.name}</strong> (
                            <span className="font-mono text-[#8A6D24] dark:text-[#D4AF5A]">@{deleteTargetUser.username}</span>)?
                            This will irrevocably remove their account, profile data, and card associations.
                        </p>

                        <div className="flex items-center justify-center gap-3 mt-6">
                            <button
                                onClick={() => setDeleteTargetUser(null)}
                                className="px-4 py-2 rounded-xl bg-zinc-100 dark:bg-[#000000] hover:bg-zinc-200 dark:hover:bg-[#090A0F] text-zinc-700 dark:text-[#8E8B82] hover:text-black dark:hover:text-white border border-zinc-200 dark:border-[rgba(212,175,90,0.18)] text-xs font-semibold transition cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={confirmDelete}
                                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow-md transition cursor-pointer"
                            >
                                Yes, Delete Account
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* ── Suspend / Reactivate Confirmation Modal ────────────────────── */}
            {statusTargetUser && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
                    <div className="relative w-full max-w-md bg-white dark:bg-[#050508] border border-zinc-200 dark:border-[rgba(212,175,90,0.25)] rounded-3xl shadow-2xl p-6 sm:p-7 text-left overflow-hidden">
                        <div className="flex items-center gap-3.5 mb-4">
                            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 border ${
                                statusTargetUser.is_active === false
                                    ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-600 dark:text-emerald-400'
                                    : 'bg-rose-500/15 border-rose-500/30 text-rose-500 dark:text-rose-400'
                            }`}>
                                {statusTargetUser.is_active === false ? <CheckCircle2 className="w-6 h-6" /> : <Ban className="w-6 h-6" />}
                            </div>
                            <div>
                                <h3 className="text-lg font-black text-zinc-900 dark:text-white tracking-tight m-0">
                                    {statusTargetUser.is_active === false ? 'Reactivate Account' : 'Suspend Account'}
                                </h3>
                                <p className="text-xs text-zinc-500 dark:text-[#8E8B82] mt-0.5">
                                    @{statusTargetUser.username} • {statusTargetUser.name}
                                </p>
                            </div>
                        </div>

                        <div className={`p-4 rounded-2xl border text-xs leading-relaxed mb-6 ${
                            statusTargetUser.is_active === false
                                ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-800 dark:text-emerald-300'
                                : 'bg-rose-500/10 border-rose-500/20 text-rose-800 dark:text-rose-300'
                        }`}>
                            {statusTargetUser.is_active === false ? (
                                <p className="m-0">
                                    This will restore full system access for <strong>{statusTargetUser.name}</strong>. They will be able to log in, access their dashboard, and show public portfolios and storefront items.
                                </p>
                            ) : (
                                <div className="space-y-1.5">
                                    <p className="font-bold text-rose-800 dark:text-rose-200 m-0">Suspending this account will take effect immediately:</p>
                                    <ul className="list-disc pl-4 space-y-1 text-rose-700 dark:text-rose-300/90 text-[11px] m-0">
                                        <li>The user will be immediately blocked from logging in.</li>
                                        <li>Public portfolio, store, and vCard links will be disabled.</li>
                                        <li>You can reactivate this account at any time.</li>
                                    </ul>
                                </div>
                            )}
                        </div>

                        <div className="flex items-center justify-end gap-3">
                            <button
                                type="button"
                                disabled={statusSubmitting}
                                onClick={() => setStatusTargetUser(null)}
                                className="px-4 py-2.5 rounded-xl bg-zinc-100 dark:bg-[#000000] hover:bg-zinc-200 dark:hover:bg-[#090A0F] text-zinc-700 dark:text-[#8E8B82] hover:text-black dark:hover:text-white border border-zinc-200 dark:border-[rgba(212,175,90,0.18)] text-xs font-bold transition cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                disabled={statusSubmitting}
                                onClick={confirmStatusToggle}
                                className={`px-5 py-2.5 rounded-xl text-white text-xs font-black shadow-lg transition-all cursor-pointer ${
                                    statusTargetUser.is_active === false
                                        ? 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-600/25'
                                        : 'bg-rose-600 hover:bg-rose-500 shadow-rose-600/25'
                                }`}
                            >
                                {statusSubmitting ? 'Processing...' : (statusTargetUser.is_active === false ? 'Yes, Reactivate User' : 'Yes, Suspend Account')}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* ── Universal Error Modal Form ──────────────────────────────────── */}
            <ErrorModal
                isOpen={errorDialog.isOpen}
                title={errorDialog.title}
                message={errorDialog.message}
                details={errorDialog.details}
                onClose={() => setErrorDialog(prev => ({ ...prev, isOpen: false }))}
            />
        </DashboardLayout>
    );
}
