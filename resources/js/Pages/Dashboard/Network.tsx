import React, { useState, useMemo } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import DashboardLayout from '@/Layouts/DashboardLayout';
import { PageProps } from '@/types';
import { 
    Search, 
    Globe, 
    MapPin, 
    Users, 
    Handshake, 
    ArrowDownLeft, 
    ArrowUpRight, 
    Check, 
    UserPlus, 
    MessageSquare, 
    Trash2,
    ShieldCheck,
    Sparkles,
    ExternalLink,
    Copy,
    X,
    ChevronRight,
    Wifi,
    UserCheck,
    Share2,
    AlertTriangle,
    CreditCard
} from 'lucide-react';
import axios from 'axios';

interface NetworkContact {
    id: number;
    name: string;
    username: string;
    account_type: string;
    tagline?: string | null;
    avatar?: string | null;
    location?: string | null;
    saved_at?: string | null;
    nfc_active?: boolean;
    is_mutual?: boolean;
    direction?: 'following' | 'follower';
}

interface NetworkProps {
    connections?: NetworkContact[];
    following?: NetworkContact[];
    followers?: NetworkContact[];
    total_following?: number;
    total_followers?: number;
    mutual_count?: number;
}

export default function Network({ 
    connections = [],
    following = [], 
    followers = [], 
    total_following = 0, 
    total_followers = 0, 
    mutual_count = 0 
}: NetworkProps) {
    const { auth } = usePage<PageProps>().props as any;
    const currentUser = auth?.user;

    const [activeTab, setActiveTab] = useState<'all' | 'followers' | 'following' | 'mutual'>('all');
    const [search, setSearch] = useState('');
    const [removing, setRemoving] = useState<number | null>(null);
    const [connectingBack, setConnectingBack] = useState<number | null>(null);
    const [contactToDelete, setContactToDelete] = useState<NetworkContact | null>(null);
    const [copiedLink, setCopiedLink] = useState(false);

    // Maintain local state for responsive UI
    const [localFollowing, setLocalFollowing] = useState<NetworkContact[]>(following.length ? following : connections);
    const [localFollowers, setLocalFollowers] = useState<NetworkContact[]>(followers);

    // Merge for 'all' tab (unique by id)
    const allContactsMap = useMemo(() => {
        const map = new Map<number, NetworkContact>();
        localFollowers.forEach(f => map.set(f.id, f));
        localFollowing.forEach(f => {
            const existing = map.get(f.id);
            if (existing) {
                map.set(f.id, { ...f, is_mutual: true });
            } else {
                map.set(f.id, f);
            }
        });
        return map;
    }, [localFollowers, localFollowing]);

    const allContacts = useMemo(() => Array.from(allContactsMap.values()), [allContactsMap]);

    // Calculate dynamic mutual contacts count
    const mutualContacts = useMemo(() => {
        return allContacts.filter(c => {
            const isFollowing = localFollowing.some(f => f.id === c.id);
            const isFollower = localFollowers.some(f => f.id === c.id);
            return c.is_mutual || (isFollowing && isFollower);
        });
    }, [allContacts, localFollowing, localFollowers]);

    // Current list based on active tab
    const currentList = useMemo(() => {
        switch (activeTab) {
            case 'followers':
                return localFollowers;
            case 'following':
                return localFollowing;
            case 'mutual':
                return mutualContacts;
            case 'all':
            default:
                return allContacts;
        }
    }, [activeTab, localFollowers, localFollowing, mutualContacts, allContacts]);

    const filtered = useMemo(() => {
        const q = search.trim().toLowerCase();
        if (!q) return currentList;
        return currentList.filter(c =>
            c.name.toLowerCase().includes(q) ||
            (c.tagline ?? '').toLowerCase().includes(q) ||
            (c.username ?? '').toLowerCase().includes(q) ||
            (c.location ?? '').toLowerCase().includes(q)
        );
    }, [currentList, search]);

    async function executeRemoveConnection(userId: number) {
        setRemoving(userId);
        try {
            await axios.delete(`/connections/${userId}`);
            setLocalFollowing(prev => prev.filter(c => c.id !== userId));
            setLocalFollowers(prev => prev.map(c => c.id === userId ? { ...c, is_mutual: false } : c));
            setContactToDelete(null);
        } catch (err) {
            console.error('Failed to remove connection', err);
        } finally {
            setRemoving(null);
        }
    }

    async function handleConnectBack(contact: NetworkContact, e: React.MouseEvent) {
        e.stopPropagation();
        setConnectingBack(contact.id);
        try {
            await axios.post('/connections', { connected_user_id: contact.id });
            setLocalFollowers(prev => prev.map(c => c.id === contact.id ? { ...c, is_mutual: true } : c));
            setLocalFollowing(prev => [...prev, { ...contact, is_mutual: true, direction: 'following' }]);
        } catch (err) {
            console.error('Failed to connect back', err);
        } finally {
            setConnectingBack(null);
        }
    }

    const copyMyProfileLink = () => {
        if (!currentUser?.username) return;
        const url = `${window.location.origin}/p/${currentUser.username}`;
        navigator.clipboard.writeText(url);
        setCopiedLink(true);
        setTimeout(() => setCopiedLink(false), 2500);
    };

    const initials = (name: string) => name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();

    const scrollToContacts = (tab: 'all' | 'followers' | 'following' | 'mutual') => {
        setActiveTab(tab);
        if (typeof window !== 'undefined') {
            setTimeout(() => {
                const target = document.getElementById('network-contacts-section');
                if (target) {
                    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
            }, 60);
        }
    };

    return (
        <DashboardLayout title="My Network">
            <Head title="My Network — ArhiLikha" />

            <div className="space-y-8">
                {/* ── HEADER BANNER ─────────────────────────────────────────── */}
                <div className="relative overflow-hidden rounded-3xl t-bg-card border t-border p-6 md:p-8 shadow-2xl">
                    <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 rounded-full bg-[#D4AF5A]/10 blur-3xl pointer-events-none" />
                    <div className="absolute bottom-0 left-1/3 -mb-20 w-80 h-80 rounded-full bg-[#A98225]/5 blur-3xl pointer-events-none" />

                    <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                        <div>
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#D4AF5A]/10 border border-[#D4AF5A]/25 t-text-gold-label text-xs font-semibold mb-3">
                                <Sparkles className="w-3.5 h-3.5 text-[#D4AF5A]" />
                                Digital Address Book & Contact CRM
                            </div>
                            <h1 className="text-2xl md:text-3xl font-extrabold t-text-primary tracking-tight">
                                My Digital <span className="bg-gradient-to-r from-[#D4AF5A] via-[#F4D58D] to-[#D4AF5A] bg-clip-text text-transparent">Network</span>
                            </h1>
                            <p className="t-text-secondary text-sm mt-1.5 max-w-xl leading-relaxed">
                                Seamlessly manage cards you've collected, professionals who scanned your NFC card, and your bidirectional business network.
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                            <button
                                onClick={copyMyProfileLink}
                                className="px-4 py-2.5 rounded-xl t-bg-surface t-hover-bg-elevated border t-border hover:border-[#D4AF5A]/40 t-text-primary text-xs font-bold transition-all flex items-center gap-2 shadow-sm"
                            >
                                {copiedLink ? (
                                    <>
                                        <Check className="w-4 h-4 text-emerald-400" />
                                        <span className="text-emerald-400">Card Link Copied!</span>
                                    </>
                                ) : (
                                    <>
                                        <Share2 className="w-4 h-4 text-[#D4AF5A]" />
                                        <span>Share My Digital Card</span>
                                    </>
                                )}
                            </button>

                            <Link
                                href="/dashboard/chat"
                                className="px-4 py-2.5 rounded-xl bg-[#D4AF5A] hover:bg-[#F4D58D] text-[#0D0D0F] text-xs font-bold transition-all flex items-center gap-2 shadow-lg shadow-[#D4AF5A]/20"
                            >
                                <MessageSquare className="w-4 h-4" />
                                <span>Open Messages</span>
                            </Link>
                        </div>
                    </div>
                </div>

                {/* ── 4-METRIC KPI TELEMETRY STRIP (INTERACTIVE FILTER TABS) ── */}
                <div className="hidden sm:grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {/* Card 1: All Contacts */}
                    <div
                        onClick={() => scrollToContacts('all')}
                        className={`rounded-2xl p-5 border cursor-pointer transition-all duration-200 relative overflow-hidden group ${
                            activeTab === 'all'
                                ? 't-bg-elevated border-[#D4AF5A] shadow-[0_0_25px_rgba(212,175,90,0.2)] ring-1 ring-[var(--color-gold)]/50'
                                : 't-bg-surface/70 hover:t-bg-surface t-border hover:t-border-strong'
                        }`}
                    >
                        <div className="flex items-center justify-between mb-3">
                            <span className="text-xs font-bold tracking-wider uppercase t-text-secondary">Total Network</span>
                            <div className="w-9 h-9 rounded-xl bg-[#D4AF5A]/15 border border-[#D4AF5A]/25 flex items-center justify-center text-[#D4AF5A]">
                                <Users className="w-4 h-4" />
                            </div>
                        </div>
                        <div className="text-3xl font-black t-text-primary tracking-tight mb-1">{allContacts.length}</div>
                        <div className="text-xs t-text-secondary flex items-center justify-between">
                            <span>All connected individuals</span>
                            <ChevronRight className="w-3.5 h-3.5 text-[#D4AF5A] opacity-70 group-hover:translate-x-1 group-hover:opacity-100 transition-all" />
                        </div>
                        {activeTab === 'all' && (
                            <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-[#D4AF5A] to-[#F4D58D]" />
                        )}
                    </div>

                    {/* Card 2: Inbound Followers */}
                    <div
                        onClick={() => scrollToContacts('followers')}
                        className={`rounded-2xl p-5 border cursor-pointer transition-all duration-200 relative overflow-hidden group ${
                            activeTab === 'followers'
                                ? 't-bg-elevated border-[#D4AF5A] shadow-[0_0_25px_rgba(212,175,90,0.2)] ring-1 ring-[var(--color-gold)]/50'
                                : 't-bg-surface/70 hover:t-bg-surface t-border hover:t-border-strong'
                        }`}
                    >
                        <div className="flex items-center justify-between mb-3">
                            <span className="text-xs font-bold tracking-wider uppercase t-text-secondary">Card Followers</span>
                            <div className="w-9 h-9 rounded-xl bg-[#7C3AED]/15 border border-[#7C3AED]/25 flex items-center justify-center text-[#C4B5FD]">
                                <ArrowDownLeft className="w-4 h-4" />
                            </div>
                        </div>
                        <div className="text-3xl font-black t-text-primary tracking-tight mb-1">{localFollowers.length}</div>
                        <div className="text-xs t-text-secondary flex items-center justify-between">
                            <span>Scanned & saved your card</span>
                            <ChevronRight className="w-3.5 h-3.5 text-[#C4B5FD] opacity-70 group-hover:translate-x-1 group-hover:opacity-100 transition-all" />
                        </div>
                        {activeTab === 'followers' && (
                            <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-[#D4AF5A] to-[#F4D58D]" />
                        )}
                    </div>

                    {/* Card 3: Outbound Following */}
                    <div
                        onClick={() => scrollToContacts('following')}
                        className={`rounded-2xl p-5 border cursor-pointer transition-all duration-200 relative overflow-hidden group ${
                            activeTab === 'following'
                                ? 't-bg-elevated border-emerald-500 shadow-[0_0_25px_rgba(16,185,129,0.25)] ring-1 ring-emerald-500/50'
                                : 't-bg-surface/70 hover:t-bg-surface t-border hover:t-border-strong'
                        }`}
                    >
                        <div className="flex items-center justify-between mb-3">
                            <span className="text-xs font-bold tracking-wider uppercase t-text-secondary">Saved Profiles</span>
                            <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                                <ArrowUpRight className="w-4 h-4" />
                            </div>
                        </div>
                        <div className="text-3xl font-black t-text-primary tracking-tight mb-1">{localFollowing.length}</div>
                        <div className="text-xs text-emerald-300/80 flex items-center justify-between">
                            <span>Cards you personally collected</span>
                            <ChevronRight className="w-3.5 h-3.5 text-emerald-400 opacity-70 group-hover:translate-x-1 group-hover:opacity-100 transition-all" />
                        </div>
                        {activeTab === 'following' && (
                            <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-500 to-teal-500" />
                        )}
                    </div>

                    {/* Card 4: Mutual Connections */}
                    <div
                        onClick={() => scrollToContacts('mutual')}
                        className={`rounded-2xl p-5 border cursor-pointer transition-all duration-200 relative overflow-hidden group ${
                            activeTab === 'mutual'
                                ? 't-bg-elevated border-[#D4AF5A] shadow-[0_0_25px_rgba(212,175,90,0.2)] ring-1 ring-[var(--color-gold)]/50'
                                : 't-bg-surface/70 hover:t-bg-surface t-border hover:t-border-strong'
                        }`}
                    >
                        <div className="flex items-center justify-between mb-3">
                            <span className="text-xs font-bold tracking-wider uppercase t-text-secondary">Mutual Contacts</span>
                            <div className="w-9 h-9 rounded-xl bg-[#D4AF5A]/15 border border-[#D4AF5A]/25 flex items-center justify-center text-[#D4AF5A]">
                                <Handshake className="w-4 h-4" />
                            </div>
                        </div>
                        <div className="text-3xl font-black t-text-primary tracking-tight mb-1">{mutualContacts.length}</div>
                        <div className="text-xs t-text-gold-label/80 flex items-center justify-between">
                            <span>Connected in both directions</span>
                            <ChevronRight className="w-3.5 h-3.5 text-[#D4AF5A] opacity-70 group-hover:translate-x-1 group-hover:opacity-100 transition-all" />
                        </div>
                        {activeTab === 'mutual' && (
                            <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-[#D4AF5A] to-[#F4D58D]" />
                        )}
                    </div>
                </div>

                {/* ── TOOLBAR: TABS & SEARCH ─────────────────────────────────── */}
                <div id="network-contacts-section" className="scroll-mt-24 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 t-bg-surface p-3 rounded-2xl border t-border">
                    {/* Tab Buttons */}
                    <div className="flex flex-wrap items-center gap-1.5">
                        <button
                            onClick={() => setActiveTab('all')}
                            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                                activeTab === 'all'
                                    ? 'bg-[#D4AF5A] text-[#0D0D0F] shadow-lg shadow-[#D4AF5A]/20'
                                    : 't-text-secondary hover:t-text-primary hover:bg-white/5'
                            }`}
                        >
                            <Users className="w-3.5 h-3.5" />
                            <span>All Contacts</span>
                            <span className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                                activeTab === 'all' ? 't-bg-canvas/20 text-[#0D0D0F]' : 't-bg-soft t-text-secondary'
                            }`}>
                                {allContacts.length}
                            </span>
                        </button>

                        <button
                            onClick={() => setActiveTab('followers')}
                            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                                activeTab === 'followers'
                                    ? 'bg-[#D4AF5A] text-[#0D0D0F] shadow-lg shadow-[#D4AF5A]/20'
                                    : 't-text-secondary hover:t-text-primary hover:bg-white/5'
                            }`}
                        >
                            <ArrowDownLeft className="w-3.5 h-3.5" />
                            <span>Followers</span>
                            <span className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                                activeTab === 'followers' ? 't-bg-canvas/20 text-[#0D0D0F]' : 't-bg-soft t-text-secondary'
                            }`}>
                                {localFollowers.length}
                            </span>
                        </button>

                        <button
                            onClick={() => setActiveTab('following')}
                            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                                activeTab === 'following'
                                    ? 'bg-[#D4AF5A] text-[#0D0D0F] shadow-lg shadow-[#D4AF5A]/20'
                                    : 't-text-secondary hover:t-text-primary hover:bg-white/5'
                            }`}
                        >
                            <ArrowUpRight className="w-3.5 h-3.5" />
                            <span>Saved</span>
                            <span className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                                activeTab === 'following' ? 't-bg-canvas/20 text-[#0D0D0F]' : 't-bg-soft t-text-secondary'
                            }`}>
                                {localFollowing.length}
                            </span>
                        </button>

                        <button
                            onClick={() => setActiveTab('mutual')}
                            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                                activeTab === 'mutual'
                                    ? 'bg-[#D4AF5A] text-[#0D0D0F] shadow-lg shadow-[#D4AF5A]/20'
                                    : 't-text-secondary hover:t-text-primary hover:bg-white/5'
                            }`}
                        >
                            <Handshake className="w-3.5 h-3.5" />
                            <span>Mutual</span>
                            <span className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                                activeTab === 'mutual' ? 't-bg-canvas/20 text-[#0D0D0F]' : 't-bg-soft t-text-secondary'
                            }`}>
                                {mutualContacts.length}
                            </span>
                        </button>
                    </div>

                    {/* Search Field */}
                    <div className="relative w-full md:w-80">
                        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 t-text-muted" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search by name, handle, role, location..."
                            className="w-full t-bg-canvas t-text-primary text-xs rounded-xl pl-10 pr-9 py-2.5 border t-border focus:border-[#D4AF5A] focus:outline-none focus:ring-1 focus:ring-[#D4AF5A] transition-all placeholder:t-text-muted"
                        />
                        {search && (
                            <button
                                onClick={() => setSearch('')}
                                className="absolute right-3 top-1/2 -translate-y-1/2 t-text-muted hover:t-text-primary transition-colors"
                            >
                                <X className="w-3.5 h-3.5" />
                            </button>
                        )}
                    </div>
                </div>

                {/* ── EMPTY STATE ───────────────────────────────────────────── */}
                {filtered.length === 0 && (
                    <div className="rounded-3xl t-bg-surface border t-border p-12 text-center max-w-xl mx-auto shadow-2xl">
                        <div className="w-16 h-16 rounded-2xl bg-[#D4AF5A]/10 border border-[#D4AF5A]/20 flex items-center justify-center text-[#D4AF5A] mx-auto mb-4 shadow-inner">
                            <Globe className="w-8 h-8" />
                        </div>
                        <h3 className="text-lg font-bold t-text-primary mb-2">
                            {search 
                                ? `No contacts matching "${search}"` 
                                : activeTab === 'followers'
                                    ? 'No Card Followers Yet'
                                    : activeTab === 'following'
                                        ? 'No Saved Profiles Yet'
                                        : activeTab === 'mutual'
                                            ? 'No Mutual Connections Yet'
                                            : 'Your Digital Network is Empty'}
                        </h3>
                        <p className="t-text-secondary text-xs leading-relaxed mb-6">
                            {search
                                ? 'Try refining your search keyword or clearing the search filter.'
                                : activeTab === 'followers'
                                    ? 'When someone scans your physical NFC business card or dynamic QR code and saves your contact, they automatically appear here.'
                                    : activeTab === 'following'
                                        ? 'Start scanning ArhiLikha digital cards and save them to build your personal Rolodex.'
                                        : 'Connect with other professionals or order a smart card to accelerate inbound connection leads.'}
                        </p>
                        <div className="flex flex-wrap items-center justify-center gap-3">
                            {search ? (
                                <button
                                    onClick={() => setSearch('')}
                                    className="px-4 py-2 rounded-xl t-bg-soft hover:t-bg-subtle t-text-primary text-xs font-bold transition-all"
                                >
                                    Clear Search
                                </button>
                            ) : (
                                <>
                                    <Link
                                        href="/dashboard/card-orders"
                                        className="px-4 py-2 rounded-xl bg-[#D4AF5A] hover:bg-[#F4D58D] text-[#0D0D0F] text-xs font-bold transition-all shadow-md shadow-[#D4AF5A]/20 flex items-center gap-2"
                                    >
                                        <CreditCard className="w-3.5 h-3.5" />
                                        Get Smart NFC Card
                                    </Link>
                                    {currentUser?.username && (
                                        <Link
                                            href={`/p/${currentUser.username}`}
                                            className="px-4 py-2 rounded-xl t-bg-card t-hover-bg-elevated border t-border t-text-primary text-xs font-bold transition-all flex items-center gap-1.5"
                                        >
                                            <ExternalLink className="w-3.5 h-3.5 text-[#D4AF5A]" />
                                            View My Public Card
                                        </Link>
                                    )}
                                </>
                            )}
                        </div>
                    </div>
                )}

                {/* ── CONTACTS GRID (FULLY CLICKABLE CARDS) ──────────────────── */}
                {filtered.length > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                        {filtered.map((c) => {
                            const isFollowingThisContact = localFollowing.some(f => f.id === c.id);
                            const isFollowerThisContact = localFollowers.some(f => f.id === c.id);
                            const isMutual = c.is_mutual || (isFollowingThisContact && isFollowerThisContact);
                            const isFollowerOnly = !isFollowingThisContact && isFollowerThisContact;

                            return (
                                <div
                                    key={`${c.id}-${c.direction || 'net'}`}
                                    onClick={() => router.visit(`/p/${c.username}`)}
                                    role="button"
                                    tabIndex={0}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter' || e.key === ' ') {
                                            router.visit(`/p/${c.username}`);
                                        }
                                    }}
                                    className="t-bg-surface t-hover-bg-card backdrop-blur-xl border t-border hover:border-[#D4AF5A]/50 hover:shadow-[0_12px_36px_rgba(212,175,90,0.15)] hover:-translate-y-1 transition-all duration-200 cursor-pointer rounded-2xl p-5 flex flex-col justify-between group relative overflow-hidden text-left"
                                >
                                    {/* Top Ambient Glow on Hover */}
                                    <div className="absolute top-0 right-0 w-36 h-36 bg-gradient-to-br from-[#D4AF5A]/10 to-[#A98225]/5 rounded-full blur-2xl group-hover:scale-125 transition-transform duration-500 pointer-events-none" />

                                    <div>
                                        {/* Header Row: Avatar, Identity, Status Badges */}
                                        <div className="flex items-start justify-between gap-3 mb-3 relative z-10">
                                            <div className="flex items-center gap-3">
                                                <div className="relative flex-shrink-0">
                                                    <div className="w-13 h-13 rounded-2xl bg-gradient-to-br from-[#1B1B1F] via-[#222226] to-[#151518] flex items-center justify-center font-black text-[#D4AF5A] text-base shadow-lg overflow-hidden border t-border group-hover:border-[#D4AF5A]/50 transition-colors">
                                                        {c.avatar ? (
                                                            <img 
                                                                src={c.avatar} 
                                                                alt={c.name} 
                                                                className="w-full h-full object-cover" 
                                                            />
                                                        ) : (
                                                            <span>{initials(c.name)}</span>
                                                        )}
                                                    </div>
                                                    {c.nfc_active && (
                                                        <span 
                                                            title="Active NFC Smart Card"
                                                            className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full t-bg-canvas border-2 border-[#151518] flex items-center justify-center text-[#D4AF5A] shadow-md"
                                                        >
                                                            <Wifi className="w-2.5 h-2.5" />
                                                        </span>
                                                    )}
                                                </div>

                                                <div className="min-w-0">
                                                    <div className="flex items-center gap-1.5">
                                                        <span className="font-black text-sm t-text-primary group-hover:t-text-gold-label transition-colors truncate">
                                                            {c.name}
                                                        </span>
                                                        <ChevronRight className="w-3.5 h-3.5 t-text-on-dark-faint group-hover:text-[#D4AF5A] group-hover:translate-x-0.5 transition-all flex-shrink-0" />
                                                    </div>
                                                    <div className="text-xs text-[#D4AF5A] font-semibold truncate">
                                                        @{c.username}
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Badges: Direction & Plan */}
                                            <div className="flex flex-col items-end gap-1 flex-shrink-0">
                                                {isMutual ? (
                                                    <span className="inline-flex items-center gap-1 text-[10px] font-extrabold px-2.5 py-1 rounded-full bg-[#D4AF5A]/15 t-text-gold-label border border-[#D4AF5A]/30 shadow-sm">
                                                        <Handshake className="w-3 h-3 text-[#D4AF5A]" />
                                                        Mutual
                                                    </span>
                                                ) : isFollowerOnly ? (
                                                    <span className="inline-flex items-center gap-1 text-[10px] font-extrabold px-2.5 py-1 rounded-full bg-[#7C3AED]/15 text-[#C4B5FD] border border-[#7C3AED]/30 shadow-sm">
                                                        <ArrowDownLeft className="w-3 h-3 text-[#C4B5FD]" />
                                                        Scanned You
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center gap-1 text-[10px] font-extrabold px-2.5 py-1 rounded-full bg-blue-500/15 text-blue-300 border border-blue-500/30 shadow-sm">
                                                        <ArrowUpRight className="w-3 h-3 text-blue-400" />
                                                        Saved
                                                    </span>
                                                )}

                                                {c.account_type && (
                                                    <span className="text-[9px] font-extrabold uppercase tracking-wider px-1.5 py-0.5 rounded t-bg-subtle t-text-secondary border t-border-faint">
                                                        {c.account_type}
                                                    </span>
                                                )}
                                            </div>
                                        </div>

                                        {/* Bio / Tagline */}
                                        <div className="my-3 min-h-[36px]">
                                            {c.tagline ? (
                                                <p className="t-text-secondary text-xs line-clamp-2 leading-relaxed">
                                                    {c.tagline}
                                                </p>
                                            ) : (
                                                <p className="t-text-muted text-xs italic">
                                                    ArhiLikha Verified Professional
                                                </p>
                                            )}
                                        </div>

                                        {/* Location & Metadata Row */}
                                        <div className="flex flex-wrap items-center gap-2 mb-4 text-[11px] t-text-muted">
                                            {c.location && (
                                                <span className="inline-flex items-center gap-1 t-bg-card px-2 py-0.5 rounded-md border t-border truncate max-w-[180px] t-text-secondary">
                                                    <MapPin className="w-3 h-3 text-[#D4AF5A] flex-shrink-0" />
                                                    <span className="truncate">{c.location}</span>
                                                </span>
                                            )}
                                            {c.saved_at && (
                                                <span className="text-[10px] t-text-muted">
                                                    Connected {c.saved_at}
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    {/* Card Footer Actions (Event-Isolated) */}
                                    <div 
                                        className="pt-3 border-t t-border flex items-center justify-between gap-2 relative z-10"
                                        onClick={(e) => e.stopPropagation()}
                                    >
                                        <div className="flex items-center gap-2">
                                            <Link
                                                href={`/p/${c.username}`}
                                                className="text-xs font-bold t-text-secondary hover:t-text-primary t-bg-card t-hover-bg-elevated px-3 py-1.5 rounded-xl border t-border transition-all flex items-center gap-1.5 shadow-sm"
                                            >
                                                <span>Profile</span>
                                                <ExternalLink className="w-3 h-3 t-text-muted" />
                                            </Link>

                                            <Link
                                                href={`/dashboard/chat?user=${c.id}`}
                                                className="text-xs font-bold t-text-gold-label hover:t-text-primary bg-[#D4AF5A]/15 hover:bg-[#D4AF5A]/25 px-3 py-1.5 rounded-xl border border-[#D4AF5A]/30 transition-all flex items-center gap-1.5 shadow-sm"
                                            >
                                                <MessageSquare className="w-3.5 h-3.5 text-[#D4AF5A]" />
                                                <span>Message</span>
                                            </Link>
                                        </div>

                                        <div className="flex items-center gap-1.5">
                                            {isFollowerOnly ? (
                                                <button
                                                    onClick={(e) => handleConnectBack(c, e)}
                                                    disabled={connectingBack === c.id}
                                                    className="text-xs font-bold text-[#0D0D0F] bg-[#D4AF5A] hover:bg-[#F4D58D] px-3 py-1.5 rounded-xl transition-all flex items-center gap-1.5 shadow-md shadow-[#D4AF5A]/20 disabled:opacity-50"
                                                >
                                                    {connectingBack === c.id ? (
                                                        <span className="inline-block animate-spin w-3 h-3 border-2 border-[#0D0D0F] border-t-transparent rounded-full" />
                                                    ) : (
                                                        <UserPlus className="w-3.5 h-3.5" />
                                                    )}
                                                    <span>Connect Back</span>
                                                </button>
                                            ) : isFollowingThisContact ? (
                                                <button
                                                    onClick={() => setContactToDelete(c)}
                                                    className="t-text-on-dark-faint hover:text-rose-400 p-2 rounded-xl hover:bg-rose-500/10 border border-transparent hover:border-rose-500/20 transition-all"
                                                    title="Remove from saved network"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            ) : null}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* ── SLEEK CONFIRMATION MODAL FOR REMOVAL ──────────────────────── */}
            {contactToDelete && (
                <div 
                    className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-in fade-in duration-200"
                    onClick={() => setContactToDelete(null)}
                >
                    <div 
                        className="t-bg-surface border t-border rounded-3xl p-6 md:p-8 max-w-md w-full shadow-2xl relative overflow-hidden"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="w-12 h-12 rounded-2xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-400 mb-4">
                            <AlertTriangle className="w-6 h-6" />
                        </div>

                        <h3 className="text-xl font-black t-text-primary mb-2">Remove Contact?</h3>
                        <p className="t-text-secondary text-xs leading-relaxed mb-6">
                            Are you sure you want to remove <span className="font-bold t-text-primary">{contactToDelete.name}</span> (@{contactToDelete.username}) from your saved digital network? You can reconnect with them anytime by scanning their card or visiting their profile.
                        </p>

                        <div className="flex items-center justify-end gap-3">
                            <button
                                type="button"
                                onClick={() => setContactToDelete(null)}
                                className="px-4 py-2.5 rounded-xl t-bg-card t-hover-bg-elevated t-text-secondary hover:t-text-primary text-xs font-bold transition-all border t-border"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={() => executeRemoveConnection(contactToDelete.id)}
                                disabled={removing === contactToDelete.id}
                                className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 t-text-primary text-xs font-bold transition-all shadow-lg shadow-rose-600/30 flex items-center gap-2 disabled:opacity-50"
                            >
                                {removing === contactToDelete.id ? (
                                    <span className="inline-block animate-spin w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full" />
                                ) : (
                                    <Trash2 className="w-3.5 h-3.5" />
                                )}
                                <span>Remove Connection</span>
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </DashboardLayout>
    );
}
