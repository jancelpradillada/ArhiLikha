import { Head, usePage, Link } from '@inertiajs/react';
import DashboardLayout from '@/Layouts/DashboardLayout';
import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import axios from 'axios';
import { Hand, MessageCircle, Search, Send, ArrowLeft, CheckCheck, User as UserIcon, Menu } from 'lucide-react';

interface Message {
    id: number;
    sender_id: number;
    receiver_id: number;
    content: string;
    is_read: boolean;
    created_at: string;
}

interface User {
    id: number;
    name: string;
    username: string;
    profile_data?: any;
    avatar?: string;
    unread_count?: number;
    latest_message_snippet?: string;
    latest_message_at?: string;
    is_online?: boolean;
    last_seen_human?: string;
}

export default function Chat({ connections }: { connections: User[] }) {
    const { auth } = usePage<any>().props;
    const user = auth.user;

    const [connectionsList, setConnectionsList] = useState<User[]>(connections || []);
    const [activeContact, setActiveContact] = useState<User | null>(null);
    const [messages, setMessages] = useState<Message[]>([]);
    const [inputMsg, setInputMsg] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [hasMore, setHasMore] = useState(false);
    const [isLoadingMore, setIsLoadingMore] = useState(false);

    useEffect(() => {
        if (connections) {
            setConnectionsList(connections);
        }
    }, [connections]);
    
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const messagesContainerRef = useRef<HTMLDivElement>(null);
    const messengerContainerRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const frameId = useRef<number | null>(null);
    const [keyboardOffset, setKeyboardOffset] = useState(0);
    const [visualViewportOffsetTop, setVisualViewportOffsetTop] = useState(0);
    const [vvHeight, setVvHeight] = useState(typeof window !== 'undefined' ? window.innerHeight : 0);
    const [topPinOffset, setTopPinOffset] = useState(0);
    const [isMobile, setIsMobile] = useState(false);

    useEffect(() => {
        const checkMobile = () => setIsMobile(window.innerWidth <= 768);
        checkMobile();
        window.addEventListener('resize', checkMobile);
        return () => window.removeEventListener('resize', checkMobile);
    }, []);

    // Lock body scroll when active in mobile chat to prevent WebKit page scroll shift
    useEffect(() => {
        if (isMobile && activeContact) {
            document.body.style.overflow = 'hidden';
            document.body.style.position = 'fixed';
            document.body.style.width = '100%';
            document.body.style.height = '100%';
        } else {
            document.body.style.overflow = '';
            document.body.style.position = '';
            document.body.style.width = '';
            document.body.style.height = '';
        }
        return () => {
            document.body.style.overflow = '';
            document.body.style.position = '';
            document.body.style.width = '';
            document.body.style.height = '';
        };
    }, [isMobile, !!activeContact]);

    // Memoize connection search filtering & unread/recency sorting
    const filteredConnections = useMemo(() => {
        let list = connectionsList;
        if (searchQuery.trim()) {
            const q = searchQuery.toLowerCase();
            list = list.filter(c => 
                c.name.toLowerCase().includes(q) || 
                c.username.toLowerCase().includes(q)
            );
        }
        return [...list].sort((a, b) => {
            const aUnread = (a.unread_count || 0) > 0 ? 1 : 0;
            const bUnread = (b.unread_count || 0) > 0 ? 1 : 0;
            if (aUnread !== bUnread) {
                return bUnread - aUnread;
            }
            const aTime = a.latest_message_at ? new Date(a.latest_message_at).getTime() : 0;
            const bTime = b.latest_message_at ? new Date(b.latest_message_at).getTime() : 0;
            return bTime - aTime;
        });
    }, [connectionsList, searchQuery]);

    // iOS Safari Visual Viewport keyboard height & offsetTop calculation handler (throttled via rAF)
    useEffect(() => {
        if (typeof window === 'undefined') return;

        const updateVisualViewport = () => {
            if (frameId.current) cancelAnimationFrame(frameId.current);

            frameId.current = requestAnimationFrame(() => {
                if (window.innerWidth <= 768) {
                    const vv = window.visualViewport;
                    const sy = window.scrollY || 0;
                    const currentVvHeight = vv ? vv.height : window.innerHeight;
                    const vvTop = vv ? vv.offsetTop : 0;
                    const offset = vv ? Math.max(0, window.innerHeight - vv.height) : 0;
                    const topOffset = sy + vvTop;

                    setKeyboardOffset(prev => (prev === offset ? prev : offset));
                    setVisualViewportOffsetTop(prev => (prev === vvTop ? prev : vvTop));
                    setVvHeight(prev => (prev === currentVvHeight ? prev : currentVvHeight));
                    setTopPinOffset(prev => (prev === topOffset ? prev : topOffset));
                } else {
                    setKeyboardOffset(0);
                    setVisualViewportOffsetTop(0);
                    setVvHeight(window.innerHeight);
                    setTopPinOffset(0);
                }
            });
        };

        window.addEventListener('scroll', updateVisualViewport, { passive: true });
        window.visualViewport?.addEventListener('resize', updateVisualViewport);
        window.visualViewport?.addEventListener('scroll', updateVisualViewport);
        updateVisualViewport();

        return () => {
            if (frameId.current) cancelAnimationFrame(frameId.current);
            window.removeEventListener('scroll', updateVisualViewport);
            window.visualViewport?.removeEventListener('resize', updateVisualViewport);
            window.visualViewport?.removeEventListener('scroll', updateVisualViewport);
        };
    }, [activeContact?.id]);

    const scrollToBottom = () => {
        const doScroll = () => {
            if (messagesContainerRef.current) {
                messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight;
            }
            if (messagesEndRef.current) {
                messagesEndRef.current.scrollIntoView({ behavior: 'auto', block: 'end' });
            }
        };

        doScroll();
        requestAnimationFrame(doScroll);
        setTimeout(doScroll, 50);
        setTimeout(doScroll, 150);
        setTimeout(doScroll, 300);
    };

    // Message fetch logic with optional silent poll flag
    const fetchMessages = (isSilent = false) => {
        if (!activeContact) return;
        axios.get(`/api/chat/${activeContact.id}`).then(res => {
            const newMsgs = res.data.messages;
            let shouldScroll = false;

            setMessages(prev => {
                // If silent poll and count hasn't changed, retain previous state to avoid unnecessary renders
                if (isSilent && prev.length === newMsgs.length && prev.length > 0) {
                    if (prev[prev.length - 1].id === newMsgs[newMsgs.length - 1].id) {
                        return prev;
                    }
                }
                shouldScroll = true;
                return newMsgs;
            });
            setHasMore(res.data.has_more);
            if (shouldScroll) {
                scrollToBottom();
            }
        }).catch(err => {
            console.error("Chat poll error", err);
        });
    };

    const loadMoreMessages = () => {
        if (!activeContact || isLoadingMore) return;
        setIsLoadingMore(true);
        axios.get(`/api/chat/${activeContact.id}?skip=${messages.length}`).then(res => {
            setMessages(prev => [...res.data.messages, ...prev]);
            setHasMore(res.data.has_more);
        }).finally(() => {
            setIsLoadingMore(false);
        });
    };

    const lastMessageId = useMemo(() => {
        return messages.length > 0 ? messages[messages.length - 1].id : null;
    }, [messages]);

    // Initial load when active contact changes
    useEffect(() => {
        if (activeContact) {
            fetchMessages(false);
        } else {
            setMessages([]);
        }
    }, [activeContact?.id]);

    // Ensure viewport automatically snaps to bottom whenever a new message is added/updated
    useEffect(() => {
        if (activeContact && messages.length > 0) {
            scrollToBottom();
        }
    }, [activeContact?.id, messages.length, lastMessageId]);

    // Fast active chat room polling (every 2 seconds) for 100% reliable 1-2s message receipt
    useEffect(() => {
        if (!activeContact) return;

        const interval = setInterval(() => {
            fetchMessages(true);
        }, 2000);

        return () => clearInterval(interval);
    }, [activeContact?.id]);

    // Smart background connections & presence sync (every 6s + instant on window focus)
    const syncConnections = useCallback(() => {
        axios.get('/api/chat-connections').then(res => {
            if (res.data.connections) {
                setConnectionsList(prev => {
                    const newConnections = res.data.connections;
                    return newConnections.map((nc: User) => {
                        if (activeContact && Number(activeContact.id) === Number(nc.id)) {
                            return { ...nc, unread_count: 0 };
                        }
                        return nc;
                    });
                });
            }
        }).catch(() => {});
    }, [activeContact?.id]);

    useEffect(() => {
        const interval = setInterval(syncConnections, 6000);
        window.addEventListener('focus', syncConnections);

        return () => {
            clearInterval(interval);
            window.removeEventListener('focus', syncConnections);
        };
    }, [syncConnections]);

    // Real-Time WebSocket Listener (Laravel Echo & Reverb)
    useEffect(() => {
        if (!user || typeof window === 'undefined' || !window.Echo) return;

        const channel = window.Echo.private(`chat.${user.id}`);

        const handleIncomingMessage = (incomingMsg: Message) => {
            const senderIdNum = Number(incomingMsg.sender_id);

            // If message belongs to active contact room, append directly to chat messages
            if (activeContact && Number(activeContact.id) === senderIdNum) {
                setMessages(prev => {
                    if (prev.some(m => Number(m.id) === Number(incomingMsg.id))) return prev;
                    return [...prev, incomingMsg];
                });
                scrollToBottom();
            }

            // Update contact list recency & unread count in real time
            setConnectionsList(prev => {
                const exists = prev.some(c => Number(c.id) === senderIdNum);
                
                // If message is from a NEW contact not yet in sidebar, refetch connections instantly (0ms)
                if (!exists) {
                    syncConnections();
                    return prev;
                }

                return prev.map(c => {
                    if (Number(c.id) === senderIdNum) {
                        const isCurrentActive = activeContact && Number(activeContact.id) === Number(c.id);
                        return {
                            ...c,
                            latest_message_snippet: incomingMsg.content,
                            latest_message_at: incomingMsg.created_at,
                            unread_count: isCurrentActive ? 0 : ((c.unread_count || 0) + 1)
                        };
                    }
                    return c;
                });
            });
        };

        // Listen for server broadcasts
        channel.listen('MessageSent', (e: { message: Message }) => {
            handleIncomingMessage(e.message);
        });

        // Listen for 0ms-15ms client socket whispers
        channel.listenForWhisper('instant_message', (incomingMsg: Message) => {
            handleIncomingMessage(incomingMsg);
        });

        return () => {
            window.Echo?.leave(`chat.${user.id}`);
        };
    }, [user?.id, activeContact?.id]);

    const selectContact = (contact: User) => {
        setActiveContact(contact);
        setConnectionsList(prev => prev.map(c => Number(c.id) === Number(contact.id) ? { ...c, unread_count: 0 } : c));
    };

    const sendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!inputMsg.trim() || !activeContact) return;

        const optimisticMsg: Message = {
            id: Date.now(),
            sender_id: user.id,
            receiver_id: activeContact.id,
            content: inputMsg,
            is_read: false,
            created_at: new Date().toISOString()
        };

        // 1. INSTANT LOCAL UI RENDER (0ms)
        setMessages(prev => [...prev, optimisticMsg]);
        setConnectionsList(prev => prev.map(c => {
            if (Number(c.id) === Number(activeContact.id)) {
                return {
                    ...c,
                    latest_message_snippet: optimisticMsg.content,
                    latest_message_at: optimisticMsg.created_at,
                    unread_count: 0
                };
            }
            return c;
        }));
        setInputMsg('');
        scrollToBottom();

        // 2. INSTANT CLIENT WEBSOCKET WHISPER TO RECIPIENT (5ms - 15ms SNAP)
        if (typeof window !== 'undefined' && window.Echo) {
            try {
                window.Echo.private(`chat.${activeContact.id}`).whisper('instant_message', optimisticMsg);
            } catch (err) {
                // Whisper fallback
            }
        }

        // Keep input focused after sending so mobile keyboard doesn't close
        setTimeout(() => {
            inputRef.current?.focus();
        }, 10);

        // 3. BACKGROUND PERSISTENCE TO MYSQL (ASYNCHRONOUS)
        try {
            const res = await axios.post('/api/chat', {
                receiver_id: activeContact.id,
                content: optimisticMsg.content
            });
            // Replace optimistic message with the real DB record
            setMessages(prev => prev.map(m => m.id === optimisticMsg.id ? res.data.message : m));
        } catch (error) {
            console.error("Failed to send message", error);
            setMessages(prev => prev.filter(m => m.id !== optimisticMsg.id));
        }
    };

    return (
        <DashboardLayout title="Messages">
            <Head title="Messages — Meta Messenger" />

            <style>{`
                .messenger-container {
                    display: flex;
                    height: calc(100vh - 120px);
                    background: rgba(13, 19, 38, 0.6);
                    backdrop-filter: blur(20px);
                    border: 1px solid rgba(255, 255, 255, 0.08);
                    border-radius: 20px;
                    overflow: hidden;
                    box-shadow: 0 20px 50px rgba(0,0,0,0.4);
                }
                .messenger-sidebar {
                    width: 320px;
                    border-right: 1px solid rgba(255, 255, 255, 0.08);
                    display: flex;
                    flex-direction: column;
                    background: rgba(7, 11, 26, 0.5);
                }
                .messenger-chat {
                    flex: 1;
                    display: flex;
                    flex-direction: column;
                    background: rgba(13, 19, 38, 0.4);
                    position: relative;
                }
                .messenger-item {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    padding: 12px 14px;
                    border-radius: 14px;
                    cursor: pointer;
                    transition: all 0.2s ease;
                    border: none;
                    background: transparent;
                    width: 100%;
                    text-align: left;
                }
                .messenger-item:hover {
                    background: rgba(255, 255, 255, 0.05);
                }
                .messenger-item.active {
                    background: linear-gradient(135deg, rgba(124, 58, 237, 0.25), rgba(76, 29, 149, 0.2));
                    border: 1px solid rgba(139, 92, 246, 0.3);
                }
                .back-btn-mobile {
                    display: none;
                    background: rgba(255,255,255,0.08);
                    border: 1px solid rgba(255,255,255,0.1);
                    color: white;
                    padding: 8px;
                    border-radius: 10px;
                    margin-right: 4px;
                }
                .hamburger-sidebar-btn {
                    display: none;
                    background: rgba(255,255,255,0.08);
                    border: 1px solid rgba(255,255,255,0.1);
                    color: white;
                    padding: 6px;
                    border-radius: 8px;
                    margin-right: 10px;
                    cursor: pointer;
                }

                /* Mobile Messenger Optimization */
                @media (max-width: 768px) {
                    .hamburger-sidebar-btn {
                        display: flex !important;
                        align-items: center;
                        justify-content: center;
                    }
                    .messenger-container {
                        position: fixed;
                        inset: 0;
                        z-index: 45;
                        height: 100dvh;
                        width: 100vw;
                        border-radius: 0;
                        border: none;
                        background: #070b1a;
                    }
                    .messenger-sidebar {
                        width: 100%;
                        display: ${activeContact ? 'none' : 'flex'} !important;
                        height: 100%;
                    }
                    .messenger-chat {
                        width: 100%;
                        display: ${activeContact ? 'flex' : 'none'} !important;
                        height: 100%;
                        min-height: 0;
                        overflow: hidden;
                    }
                    .back-btn-mobile {
                        display: flex !important;
                        align-items: center;
                        justify-content: center;
                    }
                }
            `}</style>

            <div ref={messengerContainerRef} className="messenger-container">
                
                {/* ── MESSENGER LEFT SIDEBAR: SEARCH & CONTACTS LIST ── */}
                <div className="messenger-sidebar">
                    {/* Header */}
                    <div style={{ padding: '16px 20px 12px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                            <div style={{ display: 'flex', alignItems: 'center' }}>
                                <button
                                    onClick={() => window.dispatchEvent(new Event('toggle-sidebar'))}
                                    className="hamburger-sidebar-btn"
                                    title="Open Navigation Menu"
                                >
                                    <Menu className="w-5 h-5" />
                                </button>
                                <h2 style={{ fontSize: '22px', fontWeight: 800, margin: 0, letterSpacing: '-0.02em', color: 'white' }}>Chats</h2>
                            </div>
                            <span style={{ fontSize: '11px', fontWeight: 700, background: 'rgba(124,58,237,0.2)', color: '#c4b5fd', padding: '2px 8px', borderRadius: '99px', border: '1px solid rgba(139,92,246,0.3)' }}>
                                {connectionsList.length} Network
                            </span>
                        </div>

                        {/* Messenger Search Input */}
                        <div style={{ position: 'relative' }}>
                            <Search className="w-4 h-4" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.4)' }} />
                            <input
                                type="text"
                                placeholder="Search Messenger..."
                                value={searchQuery}
                                onChange={e => setSearchQuery(e.target.value)}
                                style={{ width: '100%', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '99px', padding: '8px 14px 8px 36px', color: 'white', fontSize: '13px', outline: 'none' }}
                            />
                        </div>
                    </div>

                    {/* Contacts List */}
                    <div style={{ flex: 1, overflowY: 'auto', padding: '10px' }}>
                        {filteredConnections.length === 0 ? (
                            <div style={{ textAlign: 'center', padding: '50px 20px', color: 'rgba(255,255,255,0.3)', fontSize: '13px' }}>
                                {searchQuery ? 'No conversations matching search.' : 'No network contacts yet.\nConnect with users to message!'}
                            </div>
                        ) : (
                            filteredConnections.map(contact => {
                                const isActive = activeContact?.id === contact.id;
                                const avatarSrc = contact.avatar || contact.profile_data?.avatar;
                                const hasUnread = (contact.unread_count || 0) > 0;
                                return (
                                    <button
                                        key={contact.id}
                                        onClick={() => selectContact(contact)}
                                        className={`messenger-item ${isActive ? 'active' : ''}`}
                                        style={{ position: 'relative' }}
                                    >
                                        <div style={{ position: 'relative', flexShrink: 0 }}>
                                            <div style={{ width: '46px', height: '46px', borderRadius: '50%', background: 'linear-gradient(135deg, #7c3aed, #4c1d95)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '16px', color: 'white', boxShadow: '0 4px 12px rgba(124,58,237,0.3)' }}>
                                                {avatarSrc ? <img src={avatarSrc} alt="" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} /> : contact.name.charAt(0)}
                                            </div>
                                            {hasUnread ? (
                                                <span style={{ position: 'absolute', top: '-2px', right: '-2px', minWidth: '18px', height: '18px', borderRadius: '99px', background: 'linear-gradient(135deg, #ec4899, #7c3aed)', color: 'white', fontSize: '10px', fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 4px', border: '2px solid #0d1326', boxShadow: '0 2px 8px rgba(236,72,153,0.5)' }}>
                                                    {contact.unread_count}
                                                </span>
                                            ) : contact.is_online ? (
                                                <span style={{ position: 'absolute', bottom: '1px', right: '1px', width: '12px', height: '12px', borderRadius: '50%', background: '#34d399', border: '2px solid #0d1326' }} />
                                            ) : (
                                                <span style={{ position: 'absolute', bottom: '1px', right: '1px', width: '10px', height: '10px', borderRadius: '50%', background: 'rgba(255,255,255,0.25)', border: '2px solid #0d1326' }} />
                                            )}
                                        </div>
                                        <div style={{ minWidth: 0, flex: 1 }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                                                <div style={{ fontWeight: hasUnread ? 800 : 700, fontSize: '14px', color: hasUnread ? '#f472b6' : 'white', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                                    {contact.name}
                                                </div>
                                                {hasUnread && (
                                                    <span style={{ fontSize: '10px', fontWeight: 800, background: 'linear-gradient(135deg, #ec4899, #7c3aed)', color: 'white', padding: '2px 8px', borderRadius: '99px', flexShrink: 0, boxShadow: '0 2px 6px rgba(236,72,153,0.4)' }}>
                                                        {contact.unread_count} new
                                                    </span>
                                                )}
                                            </div>
                                            <div style={{ fontSize: '12px', color: hasUnread ? '#f472b6' : 'rgba(255,255,255,0.4)', fontWeight: hasUnread ? 700 : 400, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', marginTop: '2px' }}>
                                                {contact.latest_message_snippet || `@${contact.username}`}
                                            </div>
                                        </div>
                                    </button>
                                );
                            })
                        )}
                    </div>
                </div>

                {/* ── MESSENGER RIGHT CHAT ROOM ── */}
                <div className="messenger-chat" style={isMobile && activeContact ? { position: 'fixed', top: `${visualViewportOffsetTop}px`, height: `${vvHeight}px`, left: 0, right: 0, zIndex: 50, display: 'flex', flexDirection: 'column', overflow: 'hidden' } : undefined}>
                    {activeContact ? (
                        <>
                            {/* Meta Messenger Chat Header */}
                            <div style={isMobile ? {
                                position: 'absolute', top: 0, left: 0, right: 0, height: '64px', zIndex: 50,
                                padding: '12px 16px', borderBottom: '1px solid rgba(255,255,255,0.08)',
                                background: '#0d1326', backdropFilter: 'blur(16px)',
                                display: 'flex', alignItems: 'center', justifyContent: 'space-between'
                            } : {
                                position: 'sticky', top: 0, zIndex: 50, flexShrink: 0,
                                padding: '14px 20px', borderBottom: '1px solid rgba(255,255,255,0.08)',
                                background: 'rgba(13,19,38,0.95)', backdropFilter: 'blur(16px)',
                                display: 'flex', alignItems: 'center', justifyContent: 'space-between'
                            }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                    <button className="back-btn-mobile" onClick={() => setActiveContact(null)}>
                                        <ArrowLeft className="w-5 h-5" />
                                    </button>
                                    <Link
                                        href={`/p/${activeContact.username}`}
                                        target="_blank"
                                        title={`View @${activeContact.username}'s Public Profile`}
                                        style={{ display: 'flex', alignItems: 'center', gap: '12px', textDecoration: 'none', color: 'inherit' }}
                                        className="hover:opacity-85 transition-opacity"
                                    >
                                        <div style={{ position: 'relative' }}>
                                            <div style={{ width: '42px', height: '42px', borderRadius: '50%', background: 'linear-gradient(135deg, #7c3aed, #4c1d95)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '15px', color: 'white' }}>
                                                {(activeContact.avatar || activeContact.profile_data?.avatar) ? <img src={activeContact.avatar || activeContact.profile_data?.avatar} alt="" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} /> : activeContact.name.charAt(0)}
                                            </div>
                                        </div>
                                        <div>
                                            <div style={{ fontWeight: 800, fontSize: '15px', color: 'white', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                                {activeContact.name}
                                                <span style={{ fontSize: '11px', color: '#a78bfa', fontWeight: 600 }}>↗</span>
                                            </div>
                                            {activeContact.is_online ? (
                                                <div style={{ fontSize: '11px', color: '#34d399', display: 'flex', alignItems: 'center', gap: '4px', fontWeight: 600 }}>
                                                    <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#34d399', display: 'inline-block' }} /> Active now
                                                </div>
                                            ) : (
                                                <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.45)', display: 'flex', alignItems: 'center', gap: '4px', fontWeight: 500 }}>
                                                    <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'rgba(255,255,255,0.3)', display: 'inline-block' }} />
                                                    {activeContact.last_seen_human || 'Offline'}
                                                </div>
                                            )}
                                        </div>
                                    </Link>
                                </div>
                            </div>

                            {/* Chat Messages Body */}
                            <div ref={messagesContainerRef} style={isMobile ? {
                                position: 'absolute', top: '64px', bottom: '68px', left: 0, right: 0, zIndex: 40,
                                overflowY: 'auto', padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px',
                                overscrollBehaviorY: 'contain'
                            } : {
                                flex: 1, overflowY: 'auto', padding: '20px', display: 'flex', flexDirection: 'column', gap: '12px'
                            }}>
                                {hasMore && (
                                    <div style={{ textAlign: 'center', marginBottom: '8px' }}>
                                        <button 
                                            onClick={loadMoreMessages} 
                                            disabled={isLoadingMore}
                                            style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: 'white', padding: '6px 16px', borderRadius: '99px', fontSize: '12px', cursor: isLoadingMore ? 'wait' : 'pointer' }}
                                        >
                                            {isLoadingMore ? 'Loading...' : 'Load older messages'}
                                        </button>
                                    </div>
                                )}
                                {messages.length === 0 ? (
                                    <div style={{ margin: 'auto', color: 'rgba(255,255,255,0.35)', fontSize: '14px', textAlign: 'center' }}>
                                        <div style={{ fontSize: '32px', marginBottom: '8px' }}>👋</div>
                                        <div>Say hi to {activeContact.name.split(' ')[0]}!</div>
                                        <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.2)', marginTop: '4px' }}>Messages are encrypted & secure</div>
                                    </div>
                                ) : (
                                    messages.map((msg) => {
                                        const isMe = msg.sender_id === user.id;
                                        return (
                                            <div key={msg.id} style={{ display: 'flex', justifyContent: isMe ? 'flex-end' : 'flex-start', alignItems: 'flex-end', gap: '8px' }}>
                                                {!isMe && (
                                                    <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: 'linear-gradient(135deg, #7c3aed, #4c1d95)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '11px', color: 'white', flexShrink: 0, marginBottom: '2px' }}>
                                                        {activeContact.name.charAt(0)}
                                                    </div>
                                                )}
                                                <div style={{
                                                    maxWidth: '70%', padding: '12px 16px',
                                                    background: isMe ? 'linear-gradient(135deg, #0084ff, #7c3aed)' : 'rgba(255,255,255,0.08)',
                                                    border: isMe ? 'none' : '1px solid rgba(255,255,255,0.06)',
                                                    color: 'white', fontSize: '14px', lineHeight: '1.45',
                                                    borderRadius: '18px',
                                                    borderBottomRightRadius: isMe ? '4px' : '18px',
                                                    borderBottomLeftRadius: !isMe ? '4px' : '18px',
                                                    boxShadow: isMe ? '0 4px 16px rgba(124,58,237,0.35)' : 'none',
                                                    wordBreak: 'break-word'
                                                }}>
                                                    <div>{msg.content}</div>
                                                    <div style={{ fontSize: '10px', color: isMe ? 'rgba(255,255,255,0.75)' : 'rgba(255,255,255,0.4)', textAlign: isMe ? 'right' : 'left', marginTop: '4px', display: 'flex', alignItems: 'center', justifyContent: isMe ? 'flex-end' : 'flex-start', gap: '4px' }}>
                                                        <span>{new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                                        {isMe && <CheckCheck className="w-3 h-3 text-cyan-300" />}
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })
                                )}
                                <div ref={messagesEndRef} />
                            </div>

                            {/* Meta Messenger Bottom Typing Bar */}
                            <div style={isMobile ? {
                                position: 'absolute', bottom: 0, left: 0, right: 0, height: '68px', zIndex: 50,
                                padding: '12px 16px', borderTop: '1px solid rgba(255,255,255,0.08)',
                                background: '#0d1326'
                            } : {
                                padding: '14px 20px', borderTop: '1px solid rgba(255,255,255,0.08)',
                                background: 'rgba(13,19,38,0.95)', flexShrink: 0
                            }}>
                                <form onSubmit={sendMessage} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                    <input 
                                        ref={inputRef}
                                        type="text" 
                                        placeholder={`Message ${activeContact.name.split(' ')[0]}...`} 
                                        value={inputMsg}
                                        onChange={e => setInputMsg(e.target.value)}
                                        onFocus={() => {
                                            window.scrollTo(0, 0);
                                            requestAnimationFrame(() => window.scrollTo(0, 0));
                                            setTimeout(() => window.scrollTo(0, 0), 50);
                                            setTimeout(() => window.scrollTo(0, 0), 150);
                                            scrollToBottom();
                                        }}
                                        onBlur={() => {
                                            setTimeout(() => {
                                                window.scrollTo(0, 0);
                                                setKeyboardOffset(0);
                                                setVisualViewportOffsetTop(0);
                                                setTopPinOffset(0);
                                            }, 100);
                                        }}
                                        autoComplete="off"
                                        autoCorrect="off"
                                        enterKeyHint="send"
                                        style={{ flex: 1, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '99px', padding: '12px 20px', color: 'white', fontSize: '14px', outline: 'none' }}
                                    />
                                    <button 
                                        type="submit" 
                                        disabled={!inputMsg.trim()}
                                        onMouseDown={e => e.preventDefault()}
                                        style={{ background: 'linear-gradient(135deg, #0084ff, #7c3aed)', color: 'white', border: 'none', borderRadius: '50%', width: '44px', height: '44px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: inputMsg.trim() ? 'pointer' : 'not-allowed', opacity: inputMsg.trim() ? 1 : 0.4, transition: 'all 0.2s', flexShrink: 0, boxShadow: '0 4px 12px rgba(124,58,237,0.4)' }}
                                    >
                                        <Send className="w-4 h-4" />
                                    </button>
                                </form>
                            </div>
                        </>
                    ) : (
                        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'rgba(255,255,255,0.3)', padding: '20px' }}>
                            <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: 'linear-gradient(135deg, rgba(124,58,237,0.2), rgba(0,132,255,0.2))', border: '1px solid rgba(139,92,246,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '20px' }}>
                                <MessageCircle className="w-10 h-10 text-purple-400" />
                            </div>
                            <div style={{ fontSize: '20px', fontWeight: 800, color: 'white', marginBottom: '6px' }}>Your Messages</div>
                            <div style={{ fontSize: '14px', textAlign: 'center', maxWidth: '320px', color: 'rgba(255,255,255,0.4)' }}>
                                Select a contact from your network to start messaging in real time.
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </DashboardLayout>
    );
}
