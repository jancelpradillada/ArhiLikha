import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';
import { NetworkContact, PageProps } from '@/types';
import { Search, Globe, MapPin } from 'lucide-react';

interface NetworkProps {
    connections: NetworkContact[];
}

export default function Network({ connections }: NetworkProps) {
    const [removing, setRemoving]       = useState<number | null>(null);
    const [localConns, setLocalConns]   = useState<NetworkContact[]>(connections);
    const [search, setSearch]           = useState('');

    const filtered = localConns.filter(c =>
        c.name.toLowerCase().includes(search.toLowerCase()) ||
        (c.tagline ?? '').toLowerCase().includes(search.toLowerCase()) ||
        (c.username ?? '').toLowerCase().includes(search.toLowerCase())
    );

    async function removeConnection(userId: number) {
        setRemoving(userId);
        try {
            await fetch(`/connections/${userId}`, {
                method: 'DELETE',
                headers: {
                    'X-CSRF-TOKEN': (document.querySelector('meta[name="csrf-token"]') as HTMLMetaElement)?.content ?? '',
                    'Accept': 'application/json',
                },
            });
            setLocalConns(prev => prev.filter(c => c.id !== userId));
        } finally {
            setRemoving(null);
        }
    }

    const initials = (name: string) => name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();

    const gradients = [
        'from-violet-500 to-purple-700',
        'from-rose-500 to-pink-700',
        'from-emerald-500 to-teal-700',
        'from-sky-500 to-blue-700',
        'from-amber-500 to-orange-600',
        'from-indigo-500 to-violet-700',
    ];

    return (
        <>
            <Head title="My Network — ArhiLikha" />

            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&display=swap');
                * { font-family: 'Outfit', sans-serif; }
                body { background: #030712; color: white; }
                .glass {
                    background: rgba(255,255,255,0.05);
                    backdrop-filter: blur(16px);
                    border: 1px solid rgba(255,255,255,0.08);
                }
                .glass-hover { transition: all 0.2s; }
                .glass-hover:hover {
                    background: rgba(255,255,255,0.08);
                    border-color: rgba(255,255,255,0.14);
                    transform: translateY(-3px);
                }
                .card-remove-btn {
                    opacity: 0;
                    transition: opacity 0.2s;
                }
                .contact-card:hover .card-remove-btn { opacity: 1; }
                .mesh-bg {
                    background-color: #030712;
                    background-image:
                        radial-gradient(ellipse at 20% 20%, rgba(109,40,217,0.12) 0%, transparent 50%),
                        radial-gradient(ellipse at 80% 80%, rgba(219,39,119,0.08) 0%, transparent 50%);
                    min-height: 100vh;
                }
                @keyframes fadeIn {
                    from { opacity: 0; transform: translateY(10px); }
                    to   { opacity: 1; transform: translateY(0); }
                }
                .fade-in { animation: fadeIn 0.4s ease forwards; }
            `}</style>

            <div className="mesh-bg">
                {/* ── TOP NAV ──────────────────────────────────────────────── */}
                <nav className="sticky top-0 z-40 px-6 py-4 flex items-center justify-between" style={{ background: 'rgba(3,7,18,0.8)', backdropFilter: 'blur(20px)', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                    <div className="flex items-center gap-4">
                        <Link href="/dashboard" className="text-white/40 hover:text-white transition-colors text-sm flex items-center gap-1.5">
                            ← Dashboard
                        </Link>
                        <div className="w-px h-4 bg-white/10" />
                        <span className="font-bold text-lg">My Network</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="glass rounded-full px-4 py-1.5 text-sm text-white/50">
                            {localConns.length} {localConns.length === 1 ? 'contact' : 'contacts'}
                        </div>
                    </div>
                </nav>

                <div className="max-w-5xl mx-auto px-6 py-10">
                    {/* ── HEADER ───────────────────────────────────────────── */}
                    <div className="mb-10">
                        <h1 className="text-4xl font-black mb-2">
                            Your Digital{' '}
                            <span style={{ background: 'linear-gradient(135deg, #a78bfa, #ec4899)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                                Address Book
                            </span>
                        </h1>
                        <p className="text-white/40 text-sm">Everyone you"ve connected with across ArhiLikha.</p>
                    </div>

                    {/* ── SEARCH ───────────────────────────────────────────── */}
                    <div className="relative mb-8">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30 text-lg"><Search className="inline-block w-5 h-5 mr-1 align-text-bottom" /></span>
                        <input
                            type="text"
                            placeholder="Search by name, title, or username…"
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            className="w-full glass rounded-2xl pl-11 pr-4 py-3.5 text-sm focus:outline-none focus:border-violet-500 text-white placeholder-white/20 transition-all"
                        />
                    </div>

                    {/* ── EMPTY STATE ───────────────────────────────────────── */}
                    {localConns.length === 0 && (
                        <div className="text-center py-24">
                            <div className="text-6xl mb-5"><Globe className="inline-block w-5 h-5 mr-1 align-text-bottom" /></div>
                            <h2 className="text-2xl font-bold mb-3">Your network is empty</h2>
                            <p className="text-white/40 text-sm mb-8 max-w-xs mx-auto">
                                Tap someone"s ArhiLikha NFC card and hit "Save to Network" to add them here.
                            </p>
                            <a href="/" className="inline-block glass text-white/60 hover:text-white px-6 py-3 rounded-xl text-sm font-semibold transition-all">
                                Explore ArhiLikha →
                            </a>
                        </div>
                    )}

                    {/* ── SEARCH EMPTY STATE ───────────────────────────────── */}
                    {localConns.length > 0 && filtered.length === 0 && (
                        <div className="text-center py-16">
                            <div className="text-4xl mb-4"><Search className="inline-block w-5 h-5 mr-1 align-text-bottom" /></div>
                            <p className="text-white/40 text-sm">No contacts match "{search}"</p>
                        </div>
                    )}

                    {/* ── CONNECTIONS GRID ─────────────────────────────────── */}
                    {filtered.length > 0 && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                            {filtered.map((contact, i) => (
                                <div key={contact.id} className="contact-card glass glass-hover rounded-2xl p-5 relative fade-in" style={{ animationDelay: `${i * 0.05}s` }}>
                                    {/* Remove button */}
                                    <button
                                        onClick={() => removeConnection(contact.id)}
                                        disabled={removing === contact.id}
                                        className="card-remove-btn absolute top-3 right-3 w-7 h-7 rounded-full bg-white/10 hover:bg-rose-500/30 hover:text-rose-300 flex items-center justify-center text-xs text-white/40 transition-all disabled:opacity-50"
                                        title="Remove from network"
                                    >
                                        {removing === contact.id ? (
                                            <span className="w-3 h-3 border border-white/30 border-t-white rounded-full animate-spin" />
                                        ) : '✕'}
                                    </button>

                                    {/* Avatar */}
                                    <div className="flex items-center gap-4 mb-4">
                                        {contact.avatar ? (
                                            <img src={contact.avatar} alt={contact.name} className="w-14 h-14 rounded-xl object-cover flex-shrink-0" />
                                        ) : (
                                            <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${gradients[i % gradients.length]} flex items-center justify-center text-xl font-black flex-shrink-0 shadow-lg`}>
                                                {initials(contact.name)}
                                            </div>
                                        )}
                                        <div className="min-w-0 flex-1">
                                            <div className="flex items-center gap-2 flex-wrap">
                                                <h3 className="font-bold text-base truncate">{contact.name}</h3>
                                                {contact.account_type === "business" && (
                                                    <span className="text-xs bg-amber-500/20 text-amber-300 px-1.5 py-0.5 rounded-full font-semibold flex-shrink-0">BIZ</span>
                                                )}
                                            </div>
                                            {contact.tagline && <p className="text-violet-400 text-xs truncate">{contact.tagline}</p>}
                                            {contact.location && <p className="text-white/30 text-xs mt-0.5"><MapPin className="inline-block w-5 h-5 mr-1 align-text-bottom" /> {contact.location}</p>}
                                        </div>
                                    </div>

                                    {/* Username */}
                                    {contact.username && (
                                        <div className="text-xs text-white/30 mb-4 font-mono">
                                            @{contact.username}
                                        </div>
                                    )}

                                    {/* Actions */}
                                    <div className="flex gap-2">
                                        {contact.nfc_active ? (
                                            <a href={`/p/${contact.username}`}
                                                className="flex-1 text-center py-2.5 rounded-xl text-xs font-bold transition-all text-white"
                                                style={{ background: "linear-gradient(135deg, #7c3aed, #6d28d9)" }}>
                                                View Profile
                                            </a>
                                        ) : (
                                            <div className="flex-1 text-center py-2.5 rounded-xl text-xs font-bold text-white/20 bg-white/5 cursor-not-allowed">
                                                Profile Offline
                                            </div>
                                        )}
                                    </div>

                                    {/* Saved timestamp */}
                                    <div className="mt-3 text-xs text-white/20 text-right">
                                        Saved {contact.saved_at}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}
