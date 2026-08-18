import { Head, usePage, Link } from '@inertiajs/react';
import DashboardLayout from '@/Layouts/DashboardLayout';
import { useState, useEffect, useRef } from 'react';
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
}

export default function Chat({ connections }: { connections: User[] }) {
    const { auth } = usePage<any>().props;
    const user = auth.user;

    const [activeContact, setActiveContact] = useState<User | null>(null);
    const [messages, setMessages] = useState<Message[]>([]);
    const [inputMsg, setInputMsg] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [hasMore, setHasMore] = useState(false);
    const [isLoadingMore, setIsLoadingMore] = useState(false);
    
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const messagesContainerRef = useRef<HTMLDivElement>(null);
    const messengerContainerRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    // iOS Safari Visual Viewport height handler to prevent header clipping when soft keyboard pops up
    useEffect(() => {
        if (typeof window === 'undefined' || !window.visualViewport) return;

        const updateVisualViewport = () => {
            if (window.innerWidth <= 768) {
                const vv = window.visualViewport;
                if (vv && messengerContainerRef.current) {
                    const top = vv.offsetTop;
                    const height = vv.height;
                    messengerContainerRef.current.style.position = 'fixed';
                    messengerContainerRef.current.style.top = `${top}px`;
                    messengerContainerRef.current.style.height = `${height}px`;
                    messengerContainerRef.current.style.left = '0';
                    messengerContainerRef.current.style.width = '100vw';
                    window.scrollTo(0, 0);
                }
            } else if (messengerContainerRef.current) {
                messengerContainerRef.current.style.position = '';
                messengerContainerRef.current.style.top = '';
                messengerContainerRef.current.style.height = '';
                messengerContainerRef.current.style.left = '';
                messengerContainerRef.current.style.width = '';
            }
        };

        window.visualViewport.addEventListener('resize', updateVisualViewport);
        window.visualViewport.addEventListener('scroll', updateVisualViewport);
        updateVisualViewport();

        return () => {
            window.visualViewport?.removeEventListener('resize', updateVisualViewport);
            window.visualViewport?.removeEventListener('scroll', updateVisualViewport);
        };
    }, [activeContact?.id]);

    const scrollToBottom = () => {
        setTimeout(() => {
            if (messagesContainerRef.current) {
                messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight;
            } else {
                messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
            }
        }, 50);
    };

    // Message fetch logic with optional silent poll flag
    const fetchMessages = (isSilent = false) => {
        if (!activeContact) return;
        axios.get(`/api/chat/${activeContact.id}`).then(res => {
            const newMsgs = res.data.messages;
            setMessages(prev => {
                // If silent poll and count hasn't changed, retain previous state to avoid unnecessary renders
                if (isSilent && prev.length === newMsgs.length && prev.length > 0) {
                    if (prev[prev.length - 1].id === newMsgs[newMsgs.length - 1].id) {
                        return prev;
                    }
                }
                scrollToBottom();
                return newMsgs;
            });
            setHasMore(res.data.has_more);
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

    // Initial load when active contact changes
    useEffect(() => {
        if (activeContact) {
            fetchMessages(false);
        } else {
            setMessages([]);
        }
    }, [activeContact?.id]);

    // Silent background AJAX polling (every 3 seconds) for real-time live chat feel
    useEffect(() => {
        if (!activeContact) return;

        const interval = setInterval(() => {
            fetchMessages(true);
        }, 3000);

        return () => clearInterval(interval);
    }, [activeContact?.id]);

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

        setMessages(prev => [...prev, optimisticMsg]);
        setInputMsg('');
        scrollToBottom();

        // Keep input focused after sending so mobile keyboard doesn't close
        setTimeout(() => {
            inputRef.current?.focus();
        }, 10);

        try {
            const res = await axios.post('/api/chat', {
                receiver_id: activeContact.id,
                content: optimisticMsg.content
            });
            // Replace optimistic message with the real DB record
            setMessages(prev => prev.map(m => m.id === optimisticMsg.id ? res.data.message : m));
            scrollToBottom();
        } catch (error) {
            console.error("Failed to send message", error);
            setMessages(prev => prev.filter(m => m.id !== optimisticMsg.id));
        }
    };

    const filteredConnections = connections.filter(c => 
        c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.username.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <DashboardLayout title="Messages">
            <Head title="Messages — Meta Messenger" />            <style>{`
                .messenger-container { display: flex; flex: 1; height: 100%; gap: 0; width: 100%; max-width: 1400px; margin: 0 auto; background: rgba(7,11,26,0.95); border-radius: 0; overflow: hidden; }
                .messenger-sidebar { width: 340px; background: rgba(13,19,38,0.95); border-right: 1px solid rgba(255,255,255,0.08); display: flex; flex-direction: column; overflow: hidden; flex-shrink: 0; }
                .messenger-chat { flex: 1; min-height: 0; height: 100%; display: flex; flex-direction: column; background: radial-gradient(ellipse at 50% 0%, rgba(124,58,237,0.08) 0%, transparent 60%), #070b1a; overflow: hidden; position: relative; overscroll-behavior-y: contain; }
                .messenger-item { display: flex; align-items: center; gap: 12px; padding: 12px 14px; border-radius: 14px; cursor: pointer; transition: all 0.2s ease; text-align: left; width: 100%; border: 1px solid transparent; }
                .messenger-item:hover { background: rgba(255,255,255,0.04); }
                .messenger-item.active { background: linear-gradient(135deg, rgba(124,58,237,0.2), rgba(109,40,217,0.12)); border-color: rgba(139,92,246,0.3); }
                .hamburger-sidebar-btn { display: none; }

                @media (max-width: 768px) {
                    .hamburger-sidebar-btn { display: flex !important; align-items: center; justify-content: center; width: 38px; height: 38px; border-radius: 12px; background: rgba(139,92,246,0.12); border: 1px solid rgba(139,92,246,0.25); color: #c4b5fd; cursor: pointer; flex-shrink: 0; margin-right: 10px; }
                    .messenger-container { position: fixed; inset: 0; z-index: 45; height: 100dvh; width: 100vw; margin: 0; padding: 0; background: #070b1a; }
                    .messenger-sidebar { width: 100%; height: 100%; display: ${activeContact ? 'none' : 'flex'} !important; border-right: none; }
                    .messenger-chat { width: 100%; display: ${activeContact ? 'flex' : 'none'} !important; height: 100%; min-height: 0; overflow: hidden; position: fixed; inset: 0; z-index: 50; flex-direction: column; overscroll-behavior-y: contain; }
                    .back-btn-mobile { display: flex; align-items: center; justify-content: center; width: 38px; height: 38px; border-radius: 12px; background: rgba(255,255,255,0.08); color: white; cursor: pointer; border: none; margin-right: 8px; flex-shrink: 0; }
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
                                {connections.length} Network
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
                                return (
                                    <button
                                        key={contact.id}
                                        onClick={() => setActiveContact(contact)}
                                        className={`messenger-item ${isActive ? 'active' : ''}`}
                                    >
                                        <div style={{ position: 'relative', flexShrink: 0 }}>
                                            <div style={{ width: '46px', height: '46px', borderRadius: '50%', background: 'linear-gradient(135deg, #7c3aed, #4c1d95)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '16px', color: 'white', boxShadow: '0 4px 12px rgba(124,58,237,0.3)' }}>
                                                {contact.avatar ? <img src={contact.avatar} alt="" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} /> : contact.name.charAt(0)}
                                            </div>
                                            <span style={{ position: 'absolute', bottom: '1px', right: '1px', width: '12px', height: '12px', borderRadius: '50%', background: '#34d399', border: '2px solid #0d1326' }} />
                                        </div>
                                        <div style={{ minWidth: 0, flex: 1 }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                <div style={{ fontWeight: 700, fontSize: '14px', color: 'white', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{contact.name}</div>
                                            </div>
                                            <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', marginTop: '2px' }}>
                                                @{contact.username}
                                            </div>
                                        </div>
                                    </button>
                                );
                            })
                        )}
                    </div>
                </div>

                {/* ── MESSENGER RIGHT CHAT ROOM ── */}
                <div className="messenger-chat">
                    {activeContact ? (
                        <>
                            {/* Meta Messenger Chat Header */}
                            <div style={{ position: 'sticky', top: 0, zIndex: 50, flexShrink: 0, padding: '14px 20px', borderBottom: '1px solid rgba(255,255,255,0.08)', background: 'rgba(13,19,38,0.95)', backdropFilter: 'blur(16px)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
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
                                                {activeContact.avatar ? <img src={activeContact.avatar} alt="" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} /> : activeContact.name.charAt(0)}
                                            </div>
                                            <span style={{ position: 'absolute', bottom: '0', right: '0', width: '11px', height: '11px', borderRadius: '50%', background: '#34d399', border: '2px solid #0d1326' }} />
                                        </div>
                                        <div>
                                            <div style={{ fontWeight: 800, fontSize: '15px', color: 'white', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                                {activeContact.name}
                                                <span style={{ fontSize: '11px', color: '#a78bfa', fontWeight: 600 }}>↗</span>
                                            </div>
                                            <div style={{ fontSize: '11px', color: '#34d399', display: 'flex', alignItems: 'center', gap: '4px', fontWeight: 600 }}>
                                                <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#34d399', display: 'inline-block' }} /> Active now
                                            </div>
                                        </div>
                                    </Link>
                                </div>
                            </div>

                            {/* Chat Messages Body */}
                            <div ref={messagesContainerRef} style={{ flex: 1, overflowY: 'auto', padding: '20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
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
                            <div style={{ padding: '14px 20px', borderTop: '1px solid rgba(255,255,255,0.08)', background: 'rgba(13,19,38,0.95)', flexShrink: 0 }}>
                                <form onSubmit={sendMessage} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                    <input 
                                        ref={inputRef}
                                        type="text" 
                                        placeholder={`Message ${activeContact.name.split(' ')[0]}...`} 
                                        value={inputMsg}
                                        onChange={e => setInputMsg(e.target.value)}
                                        onFocus={() => {
                                            setTimeout(() => {
                                                window.scrollTo(0, 0);
                                                scrollToBottom();
                                            }, 50);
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
