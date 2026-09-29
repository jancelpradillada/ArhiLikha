import { Head, router, useForm } from '@inertiajs/react';
import DashboardLayout from '@/Layouts/DashboardLayout';
import Pagination from '@/Components/Pagination';
import { useState, useMemo, FormEventHandler } from 'react';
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
    UserCheck,
    X,
    AlertTriangle,
    Key,
    Sparkles,
    Smartphone,
    User as UserIcon,
    ChevronRight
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
    };
    filters?: {
        search?: string;
        account_type?: string;
        nfc_active?: string;
    };
}

export default function AdminUsers({ users, stats, filters }: AdminUsersProps) {
    const [qrModalUser, setQrModalUser] = useState<UserData | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingUser, setEditingUser] = useState<UserData | null>(null);
    const [deleteTargetUser, setDeleteTargetUser] = useState<UserData | null>(null);
    const [copiedLink, setCopiedLink] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    // Filter states
    const [search, setSearch] = useState(filters?.search || '');
    const [accountFilter, setAccountFilter] = useState<'all' | 'personal' | 'business' | 'nfc_active' | 'online'>(
        (filters?.account_type as any) || (filters?.nfc_active === '1' ? 'nfc_active' : 'all')
    );

    // Client-side filtering across current dataset for instantaneous response
    const filteredUsers = useMemo(() => {
        const list = users?.data || [];
        const query = search.toLowerCase().trim();

        return list.filter((u) => {
            const matchesSearch =
                !query ||
                (u.name && u.name.toLowerCase().includes(query)) ||
                (u.email && u.email.toLowerCase().includes(query)) ||
                (u.username && u.username.toLowerCase().includes(query));

            if (!matchesSearch) return false;

            if (accountFilter === 'personal') return u.account_type === 'personal';
            if (accountFilter === 'business') return u.account_type === 'business';
            if (accountFilter === 'nfc_active') return Boolean(u.nfc_active);
            if (accountFilter === 'online') return Boolean(u.is_online);

            return true;
        });
    }, [users?.data, search, accountFilter]);

    // Computed or server-provided KPI telemetry
    const telemetry = useMemo(() => {
        if (stats) return stats;
        const all = users?.data || [];
        return {
            total: users?.total ?? all.length,
            business: all.filter((u) => u.account_type === 'business').length,
            personal: all.filter((u) => u.account_type === 'personal').length,
            nfc_active: all.filter((u) => Boolean(u.nfc_active)).length,
            online: all.filter((u) => Boolean(u.is_online)).length,
        };
    }, [stats, users]);

    // Form handling for Add / Edit User
    const { data, setData, post, patch, processing, errors, reset, clearErrors } = useForm({
        name: '',
        username: '',
        email: '',
        password: '',
        account_type: 'personal',
        nfc_active: false,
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
                nfc_active: Boolean(user.nfc_active),
            });
        } else {
            setEditingUser(null);
            setData({
                name: '',
                username: '',
                email: '',
                password: '',
                account_type: 'personal',
                nfc_active: false,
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
            });
        } else {
            post('/admin/users', {
                preserveScroll: true,
                onSuccess: () => closeModal(),
            });
        }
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
            <Head title="Admin Users & CRM — ArhiLikha" />

            <div className="max-w-7xl mx-auto space-y-6 pb-12">
                {/* ── Top Header & Actions ── */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#D4AF5A]/10 border border-[#D4AF5A]/30 text-[#D4AF5A] text-xs font-semibold mb-2">
                            <ShieldCheck className="w-3.5 h-3.5 text-[#D4AF5A]" />
                            <span>Enterprise Admin Directory</span>
                        </div>
                        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight t-text-primary">
                            User CRM & Identity Hub
                        </h1>
                        <p className="text-sm t-text-muted mt-1">
                            Oversee registered platform accounts, tier privileges, hardware NFC pairings, and direct fulfillment.
                        </p>
                    </div>

                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => router.reload({ only: ['users', 'stats'] })}
                            title="Refresh user data"
                            className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl t-bg-surface hover:t-bg-subtle t-text-secondary hover:t-text-primary border t-border text-xs font-semibold transition"
                        >
                            <RefreshCw className="w-4 h-4" />
                            <span className="hidden sm:inline">Refresh</span>
                        </button>

                        <button
                            onClick={() => openModal()}
                            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#D4AF5A] hover:bg-[#F4D58D] text-[#0D0D0F] font-bold text-xs tracking-wide shadow-md transition-all transform hover:-translate-y-0.5 active:translate-y-0"
                        >
                            <Plus className="w-4 h-4" />
                            <span>Add New User</span>
                        </button>
                    </div>
                </div>

                {/* ── 4-Metric Operations Telemetry Strip ── */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {/* Total Users */}
                    <button
                        type="button"
                        onClick={() => setAccountFilter('all')}
                        className={`text-left relative group overflow-hidden rounded-2xl t-bg-card border p-5 shadow-sm transition-all hover:scale-[1.01] cursor-pointer ${
                            accountFilter === 'all' ? 'border-[#D4AF5A] ring-1 ring-[#D4AF5A]/50' : 't-border hover:border-[#D4AF5A]/40'
                        }`}
                    >
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold uppercase tracking-wider t-text-muted group-hover:text-[#D4AF5A] transition-colors">Total Users</span>
                            <div className="w-9 h-9 rounded-xl bg-[#D4AF5A]/15 border border-[#D4AF5A]/30 flex items-center justify-center text-[#D4AF5A] shadow-sm group-hover:bg-[#D4AF5A]/25 transition-colors">
                                <Users className="w-4 h-4" />
                            </div>
                        </div>
                        <div className="mt-3 flex items-baseline gap-2">
                            <span className="text-2xl font-black t-text-primary tracking-tight">{telemetry.total}</span>
                            <span className="text-xs t-text-muted font-medium">accounts</span>
                        </div>
                        <div className="mt-2 text-xs t-text-muted flex items-center justify-between">
                            <div className="flex items-center gap-1.5">
                                <Sparkles className="w-3.5 h-3.5 text-[#D4AF5A]" />
                                <span>Platform directory</span>
                            </div>
                            <span className="text-[11px] text-[#D4AF5A] opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-0.5">
                                View <ChevronRight className="w-3 h-3" />
                            </span>
                        </div>
                    </button>

                    {/* Business Accounts */}
                    <button
                        type="button"
                        onClick={() => setAccountFilter('business')}
                        className={`text-left relative group overflow-hidden rounded-2xl t-bg-card border p-5 shadow-sm transition-all hover:scale-[1.01] cursor-pointer ${
                            accountFilter === 'business' ? 'border-amber-500 ring-1 ring-amber-500/50' : 't-border hover:border-amber-500/40'
                        }`}
                    >
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold uppercase tracking-wider t-text-muted group-hover:text-amber-400 transition-colors">Business Tier</span>
                            <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 shadow-sm group-hover:bg-amber-500/25 transition-colors">
                                <Briefcase className="w-4 h-4" />
                            </div>
                        </div>
                        <div className="mt-3 flex items-baseline gap-2">
                            <span className="text-2xl font-black t-text-primary tracking-tight">{telemetry.business}</span>
                            <span className="text-xs text-amber-400/80 font-medium">
                                ({telemetry.total ? Math.round((telemetry.business / telemetry.total) * 100) : 0}%)
                            </span>
                        </div>
                        <div className="mt-2 text-xs t-text-muted flex items-center justify-between">
                            <div className="flex items-center gap-1.5">
                                <UserCheck className="w-3.5 h-3.5 text-amber-400" />
                                <span>Commercial entities</span>
                            </div>
                            <span className="text-[11px] text-amber-400 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-0.5">
                                Filter <ChevronRight className="w-3 h-3" />
                            </span>
                        </div>
                    </button>

                    {/* NFC Hardware Active */}
                    <button
                        type="button"
                        onClick={() => setAccountFilter('nfc_active')}
                        className={`text-left relative group overflow-hidden rounded-2xl t-bg-card border p-5 shadow-sm transition-all hover:scale-[1.01] cursor-pointer ${
                            accountFilter === 'nfc_active' ? 'border-[#D4AF5A] ring-1 ring-[#D4AF5A]/50' : 't-border hover:border-[#D4AF5A]/40'
                        }`}
                    >
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold uppercase tracking-wider t-text-muted group-hover:text-[#D4AF5A] transition-colors">NFC Active</span>
                            <div className="w-9 h-9 rounded-xl bg-[#D4AF5A]/15 border border-[#D4AF5A]/30 flex items-center justify-center text-[#D4AF5A] shadow-sm group-hover:bg-[#D4AF5A]/25 transition-colors">
                                <Radio className="w-4 h-4" />
                            </div>
                        </div>
                        <div className="mt-3 flex items-baseline gap-2">
                            <span className="text-2xl font-black t-text-primary tracking-tight">{telemetry.nfc_active}</span>
                            <span className="text-xs text-[#D4AF5A] font-medium">cards paired</span>
                        </div>
                        <div className="mt-2 text-xs t-text-muted flex items-center justify-between">
                            <div className="flex items-center gap-1.5">
                                <Smartphone className="w-3.5 h-3.5 text-[#D4AF5A]" />
                                <span>Smart cards paired</span>
                            </div>
                            <span className="text-[11px] text-[#D4AF5A] opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-0.5">
                                Filter <ChevronRight className="w-3 h-3" />
                            </span>
                        </div>
                    </button>

                    {/* Active Online Now */}
                    <button
                        type="button"
                        onClick={() => setAccountFilter('online')}
                        className={`text-left relative group overflow-hidden rounded-2xl t-bg-card border p-5 shadow-sm transition-all hover:scale-[1.01] cursor-pointer ${
                            accountFilter === 'online' ? 'border-cyan-500 ring-1 ring-cyan-500/50' : 't-border hover:border-cyan-500/40'
                        }`}
                    >
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold uppercase tracking-wider t-text-muted group-hover:text-cyan-400 transition-colors">Live Presence</span>
                            <div className="w-9 h-9 rounded-xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-400 shadow-sm group-hover:bg-cyan-500/25 transition-colors">
                                <Activity className="w-4 h-4" />
                            </div>
                        </div>
                        <div className="mt-3 flex items-baseline gap-2">
                            <span className="text-2xl font-black t-text-primary tracking-tight">{telemetry.online}</span>
                            <span className="text-xs text-cyan-400 font-medium flex items-center gap-1">
                                <span className="inline-block w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
                                online now
                            </span>
                        </div>
                        <div className="mt-2 text-xs t-text-muted flex items-center justify-between">
                            <span>Active in past 3m</span>
                            <span className="text-[11px] text-cyan-400 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-0.5">
                                Filter <ChevronRight className="w-3 h-3" />
                            </span>
                        </div>
                    </button>
                </div>

                {/* ── Control, Search & Segmentation Bar ── */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 p-3 rounded-2xl t-bg-card border t-border shadow-sm">
                    {/* Search Input */}
                    <div className="relative flex-1 max-w-md">
                        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 t-text-muted" />
                        <input
                            type="text"
                            placeholder="Search by name, @username, or email..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full pl-10 pr-9 py-2.5 rounded-xl t-bg-surface hover:t-bg-subtle focus:t-bg-surface border t-border focus:border-[#D4AF5A] t-text-primary placeholder:t-text-muted text-xs sm:text-sm focus:outline-none focus:ring-1 focus:ring-[#D4AF5A]/50 transition"
                        />
                        {search && (
                            <button
                                onClick={() => setSearch('')}
                                className="absolute right-3 top-1/2 -translate-y-1/2 t-text-muted hover:t-text-primary transition"
                            >
                                <X className="w-3.5 h-3.5" />
                            </button>
                        )}
                    </div>

                    {/* Segmented Filter Pills */}
                    <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0 scrollbar-none">
                        <button
                            onClick={() => setAccountFilter('all')}
                            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                                accountFilter === 'all'
                                    ? 'bg-[#D4AF5A] text-[#0D0D0F] shadow-sm'
                                    : 't-bg-surface t-text-secondary hover:t-text-primary hover:t-bg-subtle border t-border'
                            }`}
                        >
                            All ({users?.data?.length || 0})
                        </button>

                        <button
                            onClick={() => setAccountFilter('personal')}
                            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                                accountFilter === 'personal'
                                    ? 'bg-blue-600 text-white shadow-sm'
                                    : 't-bg-surface t-text-secondary hover:t-text-primary hover:t-bg-subtle border t-border'
                            }`}
                        >
                            Personal
                        </button>

                        <button
                            onClick={() => setAccountFilter('business')}
                            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                                accountFilter === 'business'
                                    ? 'bg-amber-500 text-[#0D0D0F] shadow-sm'
                                    : 't-bg-surface t-text-secondary hover:t-text-primary hover:t-bg-subtle border t-border'
                            }`}
                        >
                            Business
                        </button>

                        <button
                            onClick={() => setAccountFilter('nfc_active')}
                            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                                accountFilter === 'nfc_active'
                                    ? 'bg-[#D4AF5A] text-[#0D0D0F] shadow-sm'
                                    : 't-bg-surface t-text-secondary hover:t-text-primary hover:t-bg-subtle border t-border'
                            }`}
                        >
                            NFC Active
                        </button>

                        <button
                            onClick={() => setAccountFilter('online')}
                            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                                accountFilter === 'online'
                                    ? 'bg-cyan-500 text-[#0D0D0F] shadow-sm'
                                    : 't-bg-surface t-text-secondary hover:t-text-primary hover:t-bg-subtle border t-border'
                            }`}
                        >
                            Online
                        </button>
                    </div>
                </div>

                {/* ── User CRM Table ── */}
                <div className="rounded-2xl t-bg-card border t-border shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse text-xs sm:text-sm">
                            <thead>
                                <tr className="border-b t-border t-bg-subtle">
                                    <th className="py-4 px-5 font-bold t-text-muted uppercase tracking-wider text-[11px]">User Identity</th>
                                    <th className="py-4 px-5 font-bold t-text-muted uppercase tracking-wider text-[11px]">Username & Role</th>
                                    <th className="py-4 px-5 font-bold t-text-muted uppercase tracking-wider text-[11px]">Account Tier</th>
                                    <th className="py-4 px-5 font-bold t-text-muted uppercase tracking-wider text-[11px]">NFC Hardware</th>
                                    <th className="py-4 px-5 font-bold t-text-muted uppercase tracking-wider text-[11px]">Presence & Last Seen</th>
                                    <th className="py-4 px-5 font-bold t-text-muted uppercase tracking-wider text-[11px] text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y t-border">
                                {filteredUsers.length === 0 ? (
                                    <tr>
                                        <td colSpan={6} className="py-16 text-center">
                                            <div className="flex flex-col items-center justify-center max-w-sm mx-auto">
                                                <div className="w-14 h-14 rounded-2xl t-bg-surface border t-border flex items-center justify-center t-text-muted mb-3">
                                                    <Users className="w-7 h-7" />
                                                </div>
                                                <h3 className="text-base font-bold t-text-primary">No matching users found</h3>
                                                <p className="text-xs t-text-muted mt-1">
                                                    {search
                                                        ? `No users match "${search}" with current filter.`
                                                        : 'No users registered under this segmentation.'}
                                                </p>
                                                {(search || accountFilter !== 'all') && (
                                                    <button
                                                        onClick={() => {
                                                            setSearch('');
                                                            setAccountFilter('all');
                                                        }}
                                                        className="mt-4 px-4 py-1.5 rounded-xl bg-[#D4AF5A]/15 hover:bg-[#D4AF5A]/25 text-[#D4AF5A] border border-[#D4AF5A]/30 text-xs font-semibold transition"
                                                    >
                                                        Clear all filters
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    filteredUsers.map((u) => {
                                        const avatarUrl = u.avatar || u.profile_data?.avatar;
                                        const isOnline = Boolean(u.is_online);

                                        return (
                                            <tr
                                                key={u.id}
                                                className="group hover:t-bg-surface transition-colors"
                                            >
                                                {/* User Identity Column */}
                                                <td className="py-4 px-5">
                                                    <div className="flex items-center gap-3">
                                                        {/* Avatar with Presence Ring */}
                                                        <div className="relative flex-shrink-0">
                                                            {avatarUrl ? (
                                                                <img
                                                                    src={avatarUrl}
                                                                    alt={u.name}
                                                                    className="w-10 h-10 rounded-full object-cover border t-border shadow-sm"
                                                                />
                                                            ) : (
                                                                <div className="w-10 h-10 rounded-full bg-[#D4AF5A]/15 border border-[#D4AF5A]/30 flex items-center justify-center text-[#D4AF5A] font-extrabold text-xs shadow-sm">
                                                                    {getInitials(u.name)}
                                                                </div>
                                                            )}
                                                            {/* Presence Indicator */}
                                                            <span
                                                                className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 t-border ${
                                                                    isOnline ? 'bg-emerald-400' : 'bg-slate-500'
                                                                }`}
                                                                title={isOnline ? 'Active now' : 'Offline'}
                                                            />
                                                        </div>

                                                        <div>
                                                            <div className="flex items-center gap-2">
                                                                <span className="font-bold t-text-primary text-sm group-hover:text-[#D4AF5A] transition">
                                                                    {u.name}
                                                                </span>
                                                                {u.system_role === 'admin' && (
                                                                    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-rose-500/15 border border-rose-500/30 text-rose-400 text-[10px] font-bold">
                                                                        <ShieldCheck className="w-2.5 h-2.5" />
                                                                        Admin
                                                                    </span>
                                                                )}
                                                            </div>
                                                            <a
                                                                href={`mailto:${u.email}`}
                                                                className="text-xs t-text-muted hover:text-[#D4AF5A] transition flex items-center gap-1 mt-0.5"
                                                            >
                                                                <Mail className="w-3 h-3 t-text-muted" />
                                                                <span>{u.email}</span>
                                                            </a>
                                                        </div>
                                                    </div>
                                                </td>

                                                {/* Username & Public Profile */}
                                                <td className="py-4 px-5">
                                                    <div className="flex flex-col gap-1">
                                                        <span className="font-mono text-xs font-semibold text-[#D4AF5A]">
                                                            @{u.username}
                                                        </span>
                                                        <a
                                                            href={`/p/${u.username}`}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="inline-flex items-center gap-1 text-[11px] t-text-muted hover:text-[#D4AF5A] transition group/link"
                                                        >
                                                            <span>Preview vCard</span>
                                                            <ExternalLink className="w-3 h-3 opacity-60 group-hover/link:opacity-100" />
                                                        </a>
                                                    </div>
                                                </td>

                                                {/* Account Tier & Switch */}
                                                <td className="py-4 px-5">
                                                    <div className="flex items-center gap-2">
                                                        <span
                                                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold capitalize border ${
                                                                u.account_type === 'business'
                                                                    ? 'bg-amber-500/15 border-amber-500/30 text-amber-400'
                                                                    : 'bg-blue-500/15 border-blue-500/30 text-blue-400'
                                                            }`}
                                                        >
                                                            {u.account_type === 'business' ? (
                                                                <Briefcase className="w-3 h-3" />
                                                            ) : (
                                                                <UserIcon className="w-3 h-3" />
                                                            )}
                                                            {u.account_type}
                                                        </span>

                                                        <button
                                                            onClick={() => toggleAccountType(u)}
                                                            title={`Switch to ${u.account_type === 'business' ? 'Personal' : 'Business'}`}
                                                            className="text-[11px] font-semibold t-text-muted hover:t-text-primary px-2 py-0.5 rounded-md t-bg-surface hover:t-bg-subtle border t-border transition"
                                                        >
                                                            Set {u.account_type === 'business' ? 'Personal' : 'Business'}
                                                        </button>
                                                    </div>
                                                </td>

                                                {/* NFC Hardware Status */}
                                                <td className="py-4 px-5">
                                                    {Boolean(u.nfc_active) ? (
                                                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#D4AF5A]/15 border border-[#D4AF5A]/30 text-[#D4AF5A] text-xs font-bold">
                                                            <Radio className="w-3 h-3" />
                                                            <span>Active Paired</span>
                                                        </span>
                                                    ) : (
                                                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-500/10 border border-slate-500/20 t-text-muted text-xs font-semibold">
                                                            <XCircle className="w-3 h-3 text-slate-400" />
                                                            <span>Inactive</span>
                                                        </span>
                                                    )}
                                                </td>

                                                {/* Presence & Last Seen */}
                                                <td className="py-4 px-5">
                                                    <div className="flex flex-col text-xs">
                                                        <span
                                                            className={`font-semibold ${
                                                                isOnline ? 'text-emerald-400' : 't-text-secondary'
                                                            }`}
                                                        >
                                                            {u.last_seen_human || (isOnline ? 'Active now' : 'Offline')}
                                                        </span>
                                                        {u.created_at && (
                                                            <span className="text-[11px] t-text-muted">
                                                                Joined {new Date(u.created_at).toLocaleDateString()}
                                                            </span>
                                                        )}
                                                    </div>
                                                </td>

                                                {/* Actions Suite */}
                                                <td className="py-4 px-5 text-right">
                                                    <div className="flex items-center justify-end gap-1.5">
                                                        {/* QR Studio */}
                                                        <button
                                                            onClick={() => setQrModalUser(u)}
                                                            title="Generate Fulfillment QR"
                                                            className="p-2 rounded-xl bg-[#D4AF5A]/10 hover:bg-[#D4AF5A]/20 text-[#D4AF5A] border border-[#D4AF5A]/30 transition"
                                                        >
                                                            <QrCode className="w-4 h-4" />
                                                        </button>

                                                        {/* Edit User */}
                                                        <button
                                                            onClick={() => openModal(u)}
                                                            title="Edit User Info"
                                                            className="p-2 rounded-xl t-bg-surface hover:t-bg-subtle t-text-secondary hover:t-text-primary border t-border transition"
                                                        >
                                                            <Pencil className="w-4 h-4" />
                                                        </button>

                                                        {/* Delete User */}
                                                        <button
                                                            onClick={() => setDeleteTargetUser(u)}
                                                            title="Delete User"
                                                            className="p-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 hover:text-rose-300 border border-rose-500/20 hover:border-rose-500/30 transition"
                                                        >
                                                            <Trash2 className="w-4 h-4" />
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
                    {users?.links && users.links.length > 3 && (
                        <div className="p-4 border-t t-border t-bg-subtle">
                            <Pagination links={users.links} />
                        </div>
                    )}
                </div>
            </div>

            {/* ── Add / Edit User Modal ────────────────────────────────────────── */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
                    <div className="relative w-full max-w-lg t-bg-card border t-border rounded-2xl shadow-2xl p-6 sm:p-8 max-h-[90vh] overflow-y-auto scrollbar-thin">
                        <button
                            onClick={closeModal}
                            className="absolute top-5 right-5 p-1.5 rounded-lg t-text-muted hover:t-text-primary t-bg-surface hover:t-bg-subtle border t-border transition"
                        >
                            <X className="w-4 h-4" />
                        </button>

                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-10 h-10 rounded-xl bg-[#D4AF5A]/15 border border-[#D4AF5A]/30 flex items-center justify-center text-[#D4AF5A] shadow-md">
                                {editingUser ? <Pencil className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
                            </div>
                            <div>
                                <h3 className="text-lg font-bold t-text-primary">
                                    {editingUser ? 'Edit User Credentials' : 'Add New Platform User'}
                                </h3>
                                <p className="text-xs t-text-muted">
                                    {editingUser
                                        ? `Modifying profile identity for @${editingUser.username}`
                                        : 'Provision a new customer or team account'}
                                </p>
                            </div>
                        </div>

                        <form onSubmit={submitForm} className="space-y-4">
                            {/* Full Name */}
                            <div>
                                <label className="block text-xs font-semibold t-text-secondary mb-1.5">
                                    Full Name <span className="text-rose-400">*</span>
                                </label>
                                <div className="relative">
                                    <UserIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 t-text-muted" />
                                    <input
                                        type="text"
                                        value={data.name}
                                        onChange={(e) => setData('name', e.target.value)}
                                        placeholder="e.g. Maria Clara Santos"
                                        required
                                        className="w-full pl-10 pr-4 py-2.5 rounded-xl t-bg-surface border t-border focus:border-[#D4AF5A] t-text-primary placeholder:t-text-muted text-sm focus:outline-none focus:ring-1 focus:ring-[#D4AF5A]/50 transition"
                                    />
                                </div>
                                {errors.name && <div className="text-rose-400 text-xs mt-1">{errors.name}</div>}
                            </div>

                            {/* Username */}
                            <div>
                                <label className="block text-xs font-semibold t-text-secondary mb-1.5">
                                    Username <span className="text-rose-400">*</span>
                                </label>
                                <div className="relative">
                                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-[#D4AF5A]">@</span>
                                    <input
                                        type="text"
                                        value={data.username}
                                        onChange={(e) => setData('username', e.target.value.toLowerCase().replace(/[^a-z0-9_.-]/g, ''))}
                                        placeholder="mariaclara"
                                        required
                                        className="w-full pl-9 pr-4 py-2.5 rounded-xl t-bg-surface border t-border focus:border-[#D4AF5A] t-text-primary placeholder:t-text-muted text-sm font-mono focus:outline-none focus:ring-1 focus:ring-[#D4AF5A]/50 transition"
                                    />
                                </div>
                                {errors.username && <div className="text-rose-400 text-xs mt-1">{errors.username}</div>}
                            </div>

                            {/* Email */}
                            <div>
                                <label className="block text-xs font-semibold t-text-secondary mb-1.5">
                                    Email Address <span className="text-rose-400">*</span>
                                </label>
                                <div className="relative">
                                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 t-text-muted" />
                                    <input
                                        type="email"
                                        value={data.email}
                                        onChange={(e) => setData('email', e.target.value)}
                                        placeholder="maria@example.com"
                                        required
                                        className="w-full pl-10 pr-4 py-2.5 rounded-xl t-bg-surface border t-border focus:border-[#D4AF5A] t-text-primary placeholder:t-text-muted text-sm focus:outline-none focus:ring-1 focus:ring-[#D4AF5A]/50 transition"
                                    />
                                </div>
                                {errors.email && <div className="text-rose-400 text-xs mt-1">{errors.email}</div>}
                            </div>

                            {/* Password */}
                            <div>
                                <label className="block text-xs font-semibold t-text-secondary mb-1.5">
                                    Password {editingUser && <span className="t-text-muted font-normal">(Leave blank to keep unchanged)</span>}
                                </label>
                                <div className="relative">
                                    <Key className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 t-text-muted" />
                                    <input
                                        type={showPassword ? 'text' : 'password'}
                                        value={data.password}
                                        onChange={(e) => setData('password', e.target.value)}
                                        placeholder={editingUser ? '••••••••' : 'Minimum 8 characters'}
                                        required={!editingUser}
                                        className="w-full pl-10 pr-10 py-2.5 rounded-xl t-bg-surface border t-border focus:border-[#D4AF5A] t-text-primary placeholder:t-text-muted text-sm focus:outline-none focus:ring-1 focus:ring-[#D4AF5A]/50 transition"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 t-text-muted hover:t-text-primary transition"
                                    >
                                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                    </button>
                                </div>
                                {errors.password && <div className="text-rose-400 text-xs mt-1">{errors.password}</div>}
                            </div>

                            {/* Account Tier & NFC Status */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                                <div>
                                    <label className="block text-xs font-semibold t-text-secondary mb-1.5">
                                        Account Tier
                                    </label>
                                    <select
                                        value={data.account_type}
                                        onChange={(e) => setData('account_type', e.target.value as any)}
                                        className="w-full px-3 py-2.5 rounded-xl t-bg-surface border t-border focus:border-[#D4AF5A] t-text-primary text-sm focus:outline-none focus:ring-1 focus:ring-[#D4AF5A]/50 transition"
                                    >
                                        <option value="personal">Personal Plan</option>
                                        <option value="business">Business Plan</option>
                                    </select>
                                    {errors.account_type && <div className="text-rose-400 text-xs mt-1">{errors.account_type}</div>}
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold t-text-secondary mb-1.5">
                                        NFC Smart Card
                                    </label>
                                    <label className="flex items-center gap-3 p-2.5 rounded-xl t-bg-surface border t-border cursor-pointer hover:t-bg-subtle transition">
                                        <input
                                            type="checkbox"
                                            checked={data.nfc_active}
                                            onChange={(e) => setData('nfc_active', e.target.checked)}
                                            className="w-4 h-4 rounded text-[#D4AF5A] focus:ring-[#D4AF5A] t-bg-soft t-border"
                                        />
                                        <span className="text-xs font-bold t-text-primary flex items-center gap-1.5">
                                            <Radio className={`w-3.5 h-3.5 ${data.nfc_active ? 'text-[#D4AF5A]' : 't-text-muted'}`} />
                                            {data.nfc_active ? 'Paired & Active' : 'Inactive'}
                                        </span>
                                    </label>
                                </div>
                            </div>

                            {/* Buttons */}
                            <div className="flex items-center justify-end gap-3 pt-4 border-t t-border">
                                <button
                                    type="button"
                                    onClick={closeModal}
                                    className="px-4 py-2.5 rounded-xl t-bg-surface hover:t-bg-subtle t-text-secondary hover:t-text-primary border t-border text-xs font-semibold transition"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="px-5 py-2.5 rounded-xl bg-[#D4AF5A] hover:bg-[#F4D58D] text-[#0D0D0F] text-xs font-bold shadow-md disabled:opacity-50 transition"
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
                    <div className="relative w-full max-w-sm t-bg-card border t-border rounded-2xl shadow-2xl p-6 sm:p-7 text-center">
                        <button
                            onClick={() => setQrModalUser(null)}
                            className="absolute top-4 right-4 p-1.5 rounded-lg t-text-muted hover:t-text-primary t-bg-surface hover:t-bg-subtle border t-border transition"
                        >
                            <X className="w-4 h-4" />
                        </button>

                        <div className="w-12 h-12 rounded-2xl bg-[#D4AF5A]/15 border border-[#D4AF5A]/30 flex items-center justify-center text-[#D4AF5A] mx-auto mb-3 shadow-md">
                            <QrCode className="w-6 h-6" />
                        </div>

                        <h3 className="text-lg font-bold t-text-primary">NFC Fulfillment Studio</h3>
                        <p className="text-xs t-text-muted mt-0.5">
                            Hardware programming & QR pairing for:
                        </p>
                        <div className="inline-block mt-1 font-mono text-xs font-bold text-[#D4AF5A] px-2.5 py-0.5 rounded-md bg-[#D4AF5A]/10 border border-[#D4AF5A]/30">
                            @{qrModalUser.username}
                        </div>

                        {/* High-Resolution QR Canvas Frame */}
                        <div className="my-5 p-4 bg-white rounded-2xl inline-block shadow-2xl border t-border">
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
                        <div className="mb-4 flex items-center justify-between gap-2 p-2 rounded-xl t-bg-surface border t-border text-xs">
                            <span className="truncate t-text-secondary font-mono text-[11px] pl-1">
                                {window.location.origin}/p/{qrModalUser.username}
                            </span>
                            <button
                                onClick={() => copyProfileLink(qrModalUser.username)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#D4AF5A]/15 hover:bg-[#D4AF5A]/25 text-[#D4AF5A] border border-[#D4AF5A]/30 font-semibold text-[11px] transition flex-shrink-0"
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
                            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#D4AF5A] hover:bg-[#F4D58D] text-[#0D0D0F] font-bold text-xs shadow-md transition-all"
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
                    <div className="relative w-full max-w-md t-bg-card border border-rose-500/30 rounded-2xl shadow-2xl p-6 text-center">
                        <div className="w-12 h-12 rounded-2xl bg-rose-500/20 border border-rose-500/40 flex items-center justify-center text-rose-400 mx-auto mb-3">
                            <AlertTriangle className="w-6 h-6" />
                        </div>

                        <h3 className="text-lg font-bold t-text-primary">Permanently Delete User?</h3>
                        <p className="text-xs t-text-secondary mt-2 leading-relaxed">
                            Are you sure you want to delete <strong className="t-text-primary">{deleteTargetUser.name}</strong> (
                            <span className="font-mono text-[#D4AF5A]">@{deleteTargetUser.username}</span>)?
                            This will irrevocably remove their account, profile data, and card associations.
                        </p>

                        <div className="flex items-center justify-center gap-3 mt-6">
                            <button
                                onClick={() => setDeleteTargetUser(null)}
                                className="px-4 py-2 rounded-xl t-bg-surface hover:t-bg-subtle t-text-secondary hover:t-text-primary border t-border text-xs font-semibold transition"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={confirmDelete}
                                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow-md transition"
                            >
                                Yes, Delete Account
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </DashboardLayout>
    );
}
