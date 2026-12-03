import { Head, usePage, Link } from '@inertiajs/react';
import DashboardLayout from '@/Layouts/DashboardLayout';
import { useTheme } from '@/Contexts/ThemeContext';
import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import axios from 'axios';
import {
    MessageCircle,
    Search,
    Send,
    ArrowLeft,
    CheckCheck,
    User as UserIcon,
    Menu,
    LifeBuoy,
    ShieldCheck,
    Briefcase,
    ExternalLink,
    Sparkles,
    Copy,
    Check,
    Ticket,
    Mail,
    Phone,
    Clock,
    CheckCircle2,
    AlertCircle,
    CornerDownRight,
    Star
} from 'lucide-react';

interface Message {
    id: number;
    sender_id: number;
    receiver_id: number;
    content: string;
    is_read: boolean;
    created_at: string;
    sender?: {
        id: number;
        name: string;
        username: string;
        system_role?: string;
    };
}

interface User {
    id: number;
    name: string;
    username: string;
    email?: string;
    account_type?: 'personal' | 'business';
    system_role?: string;
    profile_data?: any;
    avatar?: string;
    unread_count?: number;
    latest_message_snippet?: string;
    latest_message_at?: string;
    is_online?: boolean;
    last_seen_human?: string;
    is_support?: boolean;
    is_customer_inquiry?: boolean;
}

interface GuestInquiry {
    id: number;
    ticket_number: string;
    name: string;
    email: string;
    phone?: string;
    topic: string;
    message: string;
    status: 'pending' | 'open' | 'in_progress' | 'resolved' | 'closed';
    rating?: number | null;
    rating_feedback?: string | null;
    rated_at?: string | null;
    closed_at?: string | null;
    staff_reply?: string;
    replied_at?: string;
    created_at: string;
    token: string;
    user_id?: number;
    replied_by?: {
        id: number;
        name: string;
        username: string;
    };
    closed_by?: {
        id: number;
        name: string;
        username: string;
    };
    messages?: Array<{
        id: number;
        sender_type: 'guest' | 'staff';
        message: string;
        created_at: string;
        staff?: {
            id: number;
            name: string;
            username: string;
        };
    }>;
}

interface ChatProps {
    connections: User[];
    is_staff?: boolean;
    support_user_id?: number;
    guest_inquiries?: GuestInquiry[];
}

export default function Chat({ connections, is_staff, support_user_id, guest_inquiries }: ChatProps) {
    const { auth } = usePage<any>().props;
    const { resolvedTheme } = useTheme();
    const isDark = resolvedTheme === 'dark';
    const pageUrl = usePage().url;
    const user = auth.user;
    const isStaffUser = Boolean(is_staff || user?.system_role === 'admin' || user?.system_role === 'staff');

    const [connectionsList, setConnectionsList] = useState<User[]>(connections || []);
    const [guestInquiriesList, setGuestInquiriesList] = useState<GuestInquiry[]>(guest_inquiries || []);
    const [activeContact, setActiveContact] = useState<User | null>(null);
    const [activeGuestTicket, setActiveGuestTicket] = useState<GuestInquiry | null>(null);
    const [messages, setMessages] = useState<Message[]>([]);
    const [inputMsg, setInputMsg] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [staffFilter, setStaffFilter] = useState<'all' | 'unread' | 'business' | 'guests'>('all');
    const [staffReplyText, setStaffReplyText] = useState('');
    const [replyStatus, setReplyStatus] = useState<'pending' | 'in_progress' | 'closed' | 'open' | 'resolved'>('in_progress');
    const [replySubmitting, setReplySubmitting] = useState(false);
    const [replySuccessMessage, setReplySuccessMessage] = useState<string | null>(null);
    const [hasMore, setHasMore] = useState(false);
    const [isLoadingMore, setIsLoadingMore] = useState(false);
    const [copiedEmail, setCopiedEmail] = useState(false);
    const [copiedGuestEmail, setCopiedGuestEmail] = useState(false);

    useEffect(() => {
        if (connections) {
            setConnectionsList(connections);
        }
    }, [connections]);

    useEffect(() => {
        if (guest_inquiries) {
            setGuestInquiriesList(guest_inquiries);
        }
    }, [guest_inquiries]);

    // Handle URL parameters (e.g. /dashboard/chat?support=1 or ?contact=support or ?tab=guests or ?inquiry=TOKEN)
    useEffect(() => {
        if (typeof window === 'undefined') return;
        const currentSearch = pageUrl.includes('?') ? pageUrl.substring(pageUrl.indexOf('?')) : window.location.search;
        const urlParams = new URLSearchParams(currentSearch);
        const isSupportRequested = urlParams.get('support') === '1' || urlParams.get('contact') === 'support';
        const tabRequested = urlParams.get('tab');
        const inquiryRequested = urlParams.get('inquiry') || urlParams.get('ticket');

        if (tabRequested === 'guests' && isStaffUser) {
            setStaffFilter('guests');
        }

        if (inquiryRequested && isStaffUser && guestInquiriesList.length > 0) {
            const foundTicket = guestInquiriesList.find(i => i.token === inquiryRequested || i.ticket_number === inquiryRequested);
            if (foundTicket) {
                setActiveContact(null);
                setActiveGuestTicket(foundTicket);
                setStaffReplyText(foundTicket.staff_reply || '');
                setReplyStatus(foundTicket.status === 'closed' ? 'closed' : 'in_progress');
                setStaffFilter('guests');
                return;
            }
        }

        if (isSupportRequested && connectionsList.length > 0) {
            const supportContact = connectionsList.find(c => c.is_support || c.username === 'support' || (support_user_id && Number(c.id) === Number(support_user_id)));
            if (supportContact) {
                setActiveContact(supportContact);
                setActiveGuestTicket(null);
                return;
            }
        }

        // On desktop, auto-select the first conversation if none is active
        if (!activeContact && !activeGuestTicket && window.innerWidth > 768 && connectionsList.length > 0) {
            setActiveContact(connectionsList[0]);
        }
    }, [pageUrl, connectionsList, guestInquiriesList, isStaffUser]);

    const messagesEndRef = useRef<HTMLDivElement>(null);
    const messagesContainerRef = useRef<HTMLDivElement>(null);
    const guestMessagesEndRef = useRef<HTMLDivElement>(null);
    const guestMessagesContainerRef = useRef<HTMLDivElement>(null);
    const messengerContainerRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const frameId = useRef<number | null>(null);
    const [visualViewportOffsetTop, setVisualViewportOffsetTop] = useState(0);
    const [vvHeight, setVvHeight] = useState(typeof window !== 'undefined' ? window.innerHeight : 0);
    const [isMobile, setIsMobile] = useState(false);

    useEffect(() => {
        const checkMobile = () => setIsMobile(window.innerWidth <= 768);
        checkMobile();
        window.addEventListener('resize', checkMobile);
        return () => window.removeEventListener('resize', checkMobile);
    }, []);

    // Filter connections list (by search query & staff tabs)
    const filteredConnections = useMemo(() => {
        let list = connectionsList;

        if (isStaffUser) {
            if (staffFilter === 'unread') {
                list = list.filter(c => (c.unread_count || 0) > 0);
            } else if (staffFilter === 'business') {
                list = list.filter(c => c.account_type === 'business');
            }
        }

        if (searchQuery.trim()) {
            const q = searchQuery.toLowerCase();
            list = list.filter(c =>
                c.name.toLowerCase().includes(q) ||
                c.username.toLowerCase().includes(q) ||
                (c.email && c.email.toLowerCase().includes(q))
            );
        }

        return [...list].sort((a, b) => {
            // Pinned support contact always stays on top for customers
            if (a.is_support && !b.is_support) return -1;
            if (!a.is_support && b.is_support) return 1;

            const aUnread = (a.unread_count || 0) > 0 ? 1 : 0;
            const bUnread = (b.unread_count || 0) > 0 ? 1 : 0;
            if (aUnread !== bUnread) {
                return bUnread - aUnread;
            }
            const aTime = a.latest_message_at ? new Date(a.latest_message_at).getTime() : 0;
            const bTime = b.latest_message_at ? new Date(b.latest_message_at).getTime() : 0;
            return bTime - aTime;
        });
    }, [connectionsList, searchQuery, isStaffUser, staffFilter]);

    // Filter guest inquiries list
    const filteredGuestInquiries = useMemo(() => {
        let list = guestInquiriesList;

        if (searchQuery.trim()) {
            const q = searchQuery.toLowerCase();
            list = list.filter(i =>
                i.name.toLowerCase().includes(q) ||
                i.email.toLowerCase().includes(q) ||
                i.ticket_number.toLowerCase().includes(q) ||
                i.topic.toLowerCase().includes(q) ||
                i.message.toLowerCase().includes(q)
            );
        }

        return [...list].sort((a, b) => {
            const aLastMsg = a.messages && a.messages.length > 0 ? a.messages[a.messages.length - 1] : null;
            const bLastMsg = b.messages && b.messages.length > 0 ? b.messages[b.messages.length - 1] : null;
            const aNeedsReply = a.status !== 'closed' && (aLastMsg ? aLastMsg.sender_type === 'guest' : true) ? 1 : 0;
            const bNeedsReply = b.status !== 'closed' && (bLastMsg ? bLastMsg.sender_type === 'guest' : true) ? 1 : 0;
            if (aNeedsReply !== bNeedsReply) return bNeedsReply - aNeedsReply;

            const aActive = a.status !== 'closed' ? 1 : 0;
            const bActive = b.status !== 'closed' ? 1 : 0;
            if (aActive !== bActive) return bActive - aActive;

            const aTime = aLastMsg ? new Date(aLastMsg.created_at).getTime() : new Date(a.created_at).getTime();
            const bTime = bLastMsg ? new Date(bLastMsg.created_at).getTime() : new Date(b.created_at).getTime();
            return bTime - aTime;
        });
    }, [guestInquiriesList, searchQuery]);

    // Count of guest tickets awaiting staff reply
    const unrepliedGuestsCount = useMemo(() => {
        return guestInquiriesList.filter(i => {
            if (i.status === 'closed') return false;
            const msgs = i.messages || [];
            if (msgs.length === 0) return true;
            return msgs[msgs.length - 1].sender_type === 'guest';
        }).length;
    }, [guestInquiriesList]);

    // Viewport keyboard handler
    useEffect(() => {
        if (typeof window === 'undefined') return;

        const updateVisualViewport = () => {
            if (frameId.current) cancelAnimationFrame(frameId.current);

            frameId.current = requestAnimationFrame(() => {
                if (window.innerWidth <= 768) {
                    const vv = window.visualViewport;
                    const currentVvHeight = vv ? vv.height : window.innerHeight;
                    const vvTop = vv ? vv.offsetTop : 0;

                    setVisualViewportOffsetTop(vvTop);
                    setVvHeight(currentVvHeight);
                } else {
                    setVisualViewportOffsetTop(0);
                    setVvHeight(window.innerHeight);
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
    };

    const scrollToGuestBottom = (smooth = false) => {
        const doScroll = () => {
            if (guestMessagesContainerRef.current) {
                guestMessagesContainerRef.current.scrollTop = guestMessagesContainerRef.current.scrollHeight;
            }
            if (guestMessagesEndRef.current) {
                guestMessagesEndRef.current.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'end' });
            }
        };

        doScroll();
        requestAnimationFrame(doScroll);
        setTimeout(doScroll, 40);
        setTimeout(doScroll, 120);
        setTimeout(doScroll, 250);
    };

    // Message fetch logic with optional silent poll flag and cache-busting
    const fetchMessages = (isSilent = false) => {
        if (!activeContact) return;
        axios.get(`/api/chat/${activeContact.id}?_t=${Date.now()}`).then(res => {
            const newMsgs = res.data.messages;
            let shouldScroll = false;

            setMessages(prev => {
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
        axios.get(`/api/chat/${activeContact.id}?skip=${messages.length}&_t=${Date.now()}`).then(res => {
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

    useEffect(() => {
        if (activeContact && messages.length > 0) {
            scrollToBottom();
        }
    }, [activeContact?.id, messages.length, lastMessageId]);

    useEffect(() => {
        if (activeGuestTicket) {
            scrollToGuestBottom(false);
        }
    }, [activeGuestTicket?.id, activeGuestTicket?.messages?.length]);

    // Fast polling for active registered contact (every 2 seconds)
    useEffect(() => {
        if (!activeContact) return;

        const interval = setInterval(() => {
            fetchMessages(true);
        }, 2000);

        return () => clearInterval(interval);
    }, [activeContact?.id]);

    // Fast polling for active guest ticket (every 2 seconds)
    useEffect(() => {
        if (!activeGuestTicket?.token) return;

        let isMounted = true;
        const pollGuestMessages = async () => {
            try {
                const res = await axios.get(`/api/inquiry/${activeGuestTicket.token}/messages?_t=${Date.now()}`);
                if (!isMounted) return;

                if (res.data?.success && res.data.inquiry) {
                    setActiveGuestTicket(prev => {
                        if (!prev || prev.id !== res.data.inquiry.id) return prev;
                        const freshMsgs = res.data.messages || res.data.inquiry.messages || [];
                        if (
                            prev.status !== res.data.inquiry.status ||
                            prev.rating !== res.data.inquiry.rating ||
                            JSON.stringify(prev.messages || []) !== JSON.stringify(freshMsgs)
                        ) {
                            setTimeout(() => scrollToGuestBottom(true), 50);
                            return {
                                ...prev,
                                ...res.data.inquiry,
                                messages: freshMsgs,
                            };
                        }
                        return prev;
                    });
                }
            } catch (err) {
                // Ignore silent poll error
            }
        };

        const interval = setInterval(pollGuestMessages, 2000);
        return () => {
            isMounted = false;
            clearInterval(interval);
        };
    }, [activeGuestTicket?.token, activeGuestTicket?.id]);

    // Smart background sync (every 3 seconds)
    const syncConnections = useCallback(() => {
        axios.get(`/api/chat-connections?_t=${Date.now()}`).then(res => {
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
            if (res.data.guest_inquiries) {
                setGuestInquiriesList(res.data.guest_inquiries);
                if (activeGuestTicket) {
                    const freshActive = res.data.guest_inquiries.find((g: GuestInquiry) => g.id === activeGuestTicket.id);
                    if (freshActive) {
                        setActiveGuestTicket(prev => prev ? { ...prev, ...freshActive } : freshActive);
                    }
                }
            }
        }).catch(() => {});
    }, [activeContact?.id, activeGuestTicket?.id]);

    useEffect(() => {
        const interval = setInterval(syncConnections, 3000);
        window.addEventListener('focus', syncConnections);

        return () => {
            clearInterval(interval);
            window.removeEventListener('focus', syncConnections);
        };
    }, [syncConnections]);

    // Real-Time WebSocket Listener
    useEffect(() => {
        if (!user || typeof window === 'undefined' || !window.Echo) return;

        const channel = window.Echo.private(`chat.${user.id}`);

        const handleIncomingMessage = (incomingMsg: Message) => {
            const senderIdNum = Number(incomingMsg.sender_id);

            const isFromStaff = ['admin', 'staff'].includes(incomingMsg.sender?.system_role || '');
            if (activeContact && (Number(activeContact.id) === senderIdNum || (activeContact.is_support && isFromStaff))) {
                setMessages(prev => {
                    if (prev.some(m => Number(m.id) === Number(incomingMsg.id))) return prev;
                    return [...prev, incomingMsg];
                });
                scrollToBottom();
            }

            syncConnections();
        };

        channel.listen('MessageSent', (e: { message: Message }) => {
            handleIncomingMessage(e.message);
        });

        channel.listenForWhisper('instant_message', (incomingMsg: Message) => {
            handleIncomingMessage(incomingMsg);
        });

        return () => {
            window.Echo?.leave(`chat.${user.id}`);
        };
    }, [user?.id, activeContact?.id, syncConnections]);

    const selectContact = (contact: User) => {
        setActiveGuestTicket(null);
        setActiveContact(contact);
        setConnectionsList(prev => prev.map(c => Number(c.id) === Number(contact.id) ? { ...c, unread_count: 0 } : c));
        scrollToBottom();
    };

    const selectGuestTicket = (ticket: GuestInquiry) => {
        setActiveContact(null);
        setActiveGuestTicket(ticket);
        setStaffReplyText(ticket.staff_reply || '');
        setReplyStatus(ticket.status === 'closed' ? 'closed' : 'in_progress');
        setReplySuccessMessage(null);
        scrollToGuestBottom(false);
    };

    const submitStaffReply = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!activeGuestTicket || !staffReplyText.trim() || replySubmitting) return;

        setReplySubmitting(true);
        setReplySuccessMessage(null);

        try {
            const res = await axios.post(`/admin/support-inquiries/${activeGuestTicket.id}/reply`, {
                reply: staffReplyText.trim(),
                status: replyStatus,
            });

            const updatedInquiry: GuestInquiry = res.data?.inquiry || {
                ...activeGuestTicket,
                staff_reply: staffReplyText.trim(),
                status: replyStatus,
                replied_at: new Date().toISOString(),
                replied_by: {
                    id: user.id,
                    name: user.name,
                    username: user.username,
                },
            };

            setActiveGuestTicket(updatedInquiry);
            setGuestInquiriesList(prev => prev.map(item => item.id === updatedInquiry.id ? updatedInquiry : item));
            setStaffReplyText('');
            setReplySuccessMessage(`Reply saved and dispatched for ticket ${updatedInquiry.ticket_number}!`);
            setTimeout(() => setReplySuccessMessage(null), 4000);
            scrollToGuestBottom(true);
        } catch (err: any) {
            console.error("Failed to submit staff reply", err);
            alert(err.response?.data?.message || 'Failed to submit reply. Please try again.');
        } finally {
            setReplySubmitting(false);
        }
    };

    const handleCloseGuestTicket = async () => {
        if (!activeGuestTicket || activeGuestTicket.status === 'closed') return;
        if (!confirm(`Mark ticket #${activeGuestTicket.ticket_number} as resolved and close the live session? This will invite the guest to rate their experience.`)) return;

        try {
            const res = await axios.post(`/admin/support-inquiries/${activeGuestTicket.id}/close`);
            if (res.data?.inquiry) {
                const updated = res.data.inquiry;
                setActiveGuestTicket(updated);
                setGuestInquiriesList(prev => prev.map(item => item.id === updated.id ? updated : item));
                setReplySuccessMessage(`Ticket #${updated.ticket_number} closed. Guest invited to rate session.`);
                setTimeout(() => setReplySuccessMessage(null), 4000);
            }
        } catch (err: any) {
            alert(err.response?.data?.message || 'Failed to close inquiry.');
        }
    };

    const copyGuestEmail = (email?: string) => {
        if (!email) return;
        navigator.clipboard.writeText(email);
        setCopiedGuestEmail(true);
        setTimeout(() => setCopiedGuestEmail(false), 2000);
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
            created_at: new Date().toISOString(),
            sender: {
                id: user.id,
                name: user.name,
                username: user.username,
                system_role: user.system_role
            }
        };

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

        if (typeof window !== 'undefined' && window.Echo) {
            try {
                window.Echo.private(`chat.${activeContact.id}`).whisper('instant_message', optimisticMsg);
            } catch (err) {}
        }

        setTimeout(() => {
            inputRef.current?.focus();
        }, 10);

        try {
            const res = await axios.post('/api/chat', {
                receiver_id: activeContact.id,
                content: optimisticMsg.content
            });
            setMessages(prev => prev.map(m => m.id === optimisticMsg.id ? res.data.message : m));
        } catch (error) {
            console.error("Failed to send message", error);
            setMessages(prev => prev.filter(m => m.id !== optimisticMsg.id));
        }
    };

    const copyContactEmail = (email?: string) => {
        if (!email) return;
        navigator.clipboard.writeText(email);
        setCopiedEmail(true);
        setTimeout(() => setCopiedEmail(false), 2000);
    };

    return (
        <DashboardLayout title={isStaffUser ? "Support Desk" : "Messages"}>
            <Head title={isStaffUser ? "Customer Support Desk — ArhiLikha" : "Customer Support & Messages — ArhiLikha"} />

            <style>{`
                .messenger-container {
                    display: flex;
                    height: calc(100vh - 120px);
                    background: ${isDark ? '#050508' : '#FFFFFF'};
                    border: 1px solid ${isDark ? 'rgba(212, 175, 90, 0.18)' : '#DDD9D0'};
                    border-radius: 20px;
                    overflow: hidden;
                    box-shadow: ${isDark ? '0 20px 50px rgba(0,0,0,0.85)' : '0 10px 30px rgba(0,0,0,0.06)'};
                }
                .messenger-sidebar {
                    width: 340px;
                    border-right: 1px solid ${isDark ? 'rgba(212, 175, 90, 0.16)' : '#DDD9D0'};
                    display: flex;
                    flex-direction: column;
                    background: ${isDark ? '#020203' : '#FBF9F5'};
                }
                .messenger-chat {
                    flex: 1;
                    display: flex;
                    flex-direction: column;
                    background: ${isDark ? '#050508' : '#FFFFFF'};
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
                    border: 1px solid transparent;
                    background: transparent;
                    width: 100%;
                    text-align: left;
                }
                .messenger-item:hover {
                    background: ${isDark ? 'rgba(212, 175, 90, 0.06)' : 'rgba(212, 175, 90, 0.08)'};
                    border-color: ${isDark ? 'rgba(212, 175, 90, 0.15)' : 'rgba(212, 175, 90, 0.25)'};
                }
                .messenger-item.active {
                    background: ${isDark ? 'rgba(212, 175, 90, 0.12)' : 'rgba(212, 175, 90, 0.14)'};
                    border: 1px solid ${isDark ? 'rgba(212, 175, 90, 0.35)' : 'rgba(212, 175, 90, 0.45)'};
                    box-shadow: ${isDark ? '0 4px 16px rgba(0,0,0,0.5)' : '0 2px 8px rgba(0,0,0,0.05)'};
                }
                .back-btn-mobile {
                    display: none;
                    background: ${isDark ? '#050508' : '#F4F1EA'};
                    border: 1px solid ${isDark ? 'rgba(212, 175, 90, 0.25)' : '#DDD9D0'};
                    color: ${isDark ? '#D4AF5A' : '#8A6D24'};
                    padding: 8px;
                    border-radius: 10px;
                    margin-right: 4px;
                    cursor: pointer;
                }
                .hamburger-sidebar-btn {
                    display: none;
                    background: ${isDark ? '#050508' : '#F4F1EA'};
                    border: 1px solid ${isDark ? 'rgba(212, 175, 90, 0.25)' : '#DDD9D0'};
                    color: ${isDark ? '#D4AF5A' : '#8A6D24'};
                    padding: 6px;
                    border-radius: 8px;
                    margin-right: 10px;
                    cursor: pointer;
                }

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
                        background: ${isDark ? '#000000' : '#FFFFFF'};
                    }
                    .messenger-sidebar {
                        width: 100%;
                        display: ${(activeContact || activeGuestTicket) ? 'none' : 'flex'} !important;
                        height: 100%;
                    }
                    .messenger-chat {
                        width: 100%;
                        display: ${(activeContact || activeGuestTicket) ? 'flex' : 'none'} !important;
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
                
                {/* ── LEFT SIDEBAR: CONTACTS & SUPPORT INQUIRIES ── */}
                <div className="messenger-sidebar">
                    {/* Header */}
                    <div style={{ padding: '16px 18px 12px', borderBottom: isDark ? '1px solid rgba(212, 175, 90, 0.16)' : '1px solid #DDD9D0' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                            <div style={{ display: 'flex', alignItems: 'center' }}>
                                <button
                                    onClick={() => window.dispatchEvent(new Event('toggle-sidebar'))}
                                    className="hamburger-sidebar-btn"
                                    title="Open Navigation Menu"
                                >
                                    <Menu className="w-5 h-5" />
                                </button>
                                <div>
                                    <h2 style={{ fontSize: '18px', fontWeight: 800, margin: 0, letterSpacing: '-0.02em', color: isDark ? 'white' : '#171717', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        {isStaffUser ? (
                                            <>
                                                <LifeBuoy className="w-5 h-5 text-[#D4AF5A]" />
                                                <span>Support Desk</span>
                                            </>
                                        ) : (
                                            <>
                                                <MessageCircle className="w-5 h-5 text-[#D4AF5A]" />
                                                <span>Conversations</span>
                                            </>
                                        )}
                                    </h2>
                                </div>
                            </div>
                            <span style={{ fontSize: '11px', fontWeight: 800, background: isDark ? 'rgba(212, 175, 90, 0.14)' : 'rgba(212, 175, 90, 0.2)', color: isDark ? '#F4D58D' : '#8A6D24', padding: '3px 8px', borderRadius: '99px', border: isDark ? '1px solid rgba(212, 175, 90, 0.3)' : '1px solid rgba(212, 175, 90, 0.4)' }}>
                                {isStaffUser ? `${connectionsList.length + guestInquiriesList.length} Inquiries` : 'Support Active'}
                            </span>
                        </div>

                        {/* Search Input */}
                        <div style={{ position: 'relative', marginBottom: isStaffUser ? '10px' : '0' }}>
                            <Search className="w-4 h-4" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: isDark ? '#8E8B82' : '#77746D' }} />
                            <input
                                type="text"
                                placeholder={isStaffUser ? "Search customer name, email, ticket #..." : "Search messages & support..."}
                                value={searchQuery}
                                onChange={e => setSearchQuery(e.target.value)}
                                style={{ width: '100%', background: isDark ? '#000000' : '#FFFFFF', border: isDark ? '1px solid rgba(212, 175, 90, 0.18)' : '1px solid #DDD9D0', borderRadius: '12px', padding: '8px 14px 8px 36px', color: isDark ? 'white' : '#171717', fontSize: '13px', outline: 'none' }}
                            />
                        </div>

                        {/* Staff Filter Tabs */}
                        {isStaffUser && (
                            <div style={{ display: 'flex', gap: '6px', overflowX: 'auto', paddingBottom: '2px' }}>
                                <button
                                    onClick={() => setStaffFilter('all')}
                                    style={{
                                        fontSize: '11px', fontWeight: 700, padding: '4px 10px', borderRadius: '8px', border: 'none', cursor: 'pointer', transition: 'all 0.2s',
                                        background: staffFilter === 'all' ? '#D4AF5A' : (isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.05)'),
                                        color: staffFilter === 'all' ? '#000000' : (isDark ? '#8E8B82' : '#5F5D57')
                                    }}
                                >
                                    All ({connectionsList.length})
                                </button>
                                <button
                                    onClick={() => setStaffFilter('unread')}
                                    style={{
                                        fontSize: '11px', fontWeight: 700, padding: '4px 10px', borderRadius: '8px', border: 'none', cursor: 'pointer', transition: 'all 0.2s',
                                        background: staffFilter === 'unread' ? '#D4AF5A' : (isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.05)'),
                                        color: staffFilter === 'unread' ? '#000000' : (isDark ? '#8E8B82' : '#5F5D57')
                                    }}
                                >
                                    Unread ({connectionsList.filter(c => (c.unread_count || 0) > 0).length + unrepliedGuestsCount})
                                </button>
                                <button
                                    onClick={() => setStaffFilter('business')}
                                    style={{
                                        fontSize: '11px', fontWeight: 700, padding: '4px 10px', borderRadius: '8px', border: 'none', cursor: 'pointer', transition: 'all 0.2s',
                                        background: staffFilter === 'business' ? '#D4AF5A' : (isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.05)'),
                                        color: staffFilter === 'business' ? '#000000' : (isDark ? '#8E8B82' : '#5F5D57')
                                    }}
                                >
                                    Business
                                </button>
                                <button
                                    onClick={() => {
                                        setStaffFilter('guests');
                                        if (!activeGuestTicket && filteredGuestInquiries.length > 0 && window.innerWidth > 768) {
                                            selectGuestTicket(filteredGuestInquiries[0]);
                                        }
                                    }}
                                    style={{
                                        fontSize: '11px', fontWeight: 700, padding: '4px 10px', borderRadius: '8px', border: 'none', cursor: 'pointer', transition: 'all 0.2s',
                                        background: staffFilter === 'guests' ? '#D4AF5A' : (isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.05)'),
                                        color: staffFilter === 'guests' ? '#000000' : (isDark ? '#8E8B82' : '#5F5D57'),
                                        display: 'flex', alignItems: 'center', gap: '5px'
                                    }}
                                >
                                    <span>Guests</span>
                                    {unrepliedGuestsCount > 0 && (
                                        <span style={{
                                            fontSize: '9px', fontWeight: 800, padding: '1px 6px', borderRadius: '99px',
                                            background: '#10B981',
                                            color: '#FFFFFF'
                                        }}>
                                            {unrepliedGuestsCount} new
                                        </span>
                                    )}
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Contacts & Tickets List */}
                    <div style={{ flex: 1, overflowY: 'auto', padding: '10px' }}>
                        {staffFilter === 'guests' ? (
                            filteredGuestInquiries.length === 0 ? (
                                <div style={{ textAlign: 'center', padding: '50px 20px', color: '#8E8B82', fontSize: '13px' }}>
                                    {searchQuery ? 'No guest inquiries match search.' : 'No guest tickets yet.\nPublic inquiry submissions appear here.'}
                                </div>
                            ) : (
                                filteredGuestInquiries.map(inquiry => {
                                    const isActive = activeGuestTicket?.id === inquiry.id;
                                    const isPending = inquiry.status === 'pending';
                                    const isInProgress = inquiry.status === 'in_progress';
                                    const isOpen = inquiry.status === 'open';
                                    const isClosed = inquiry.status === 'closed';

                                    const msgs = inquiry.messages || [];
                                    const latestMsg = msgs.length > 0 ? msgs[msgs.length - 1] : null;
                                    const isCustomerReplied = !isClosed && (latestMsg ? latestMsg.sender_type === 'guest' : true);
                                    const snippetText = latestMsg 
                                        ? `${latestMsg.sender_type === 'guest' ? 'Guest' : 'Staff'}: ${latestMsg.message}`
                                        : inquiry.message;

                                    const badgeColor = isPending ? '#F59E0B' : (isInProgress ? '#38BDF8' : (isOpen ? '#EF4444' : '#22C55E'));
                                    const badgeBg = isPending ? 'rgba(245, 158, 11, 0.16)' : (isInProgress ? 'rgba(56, 189, 248, 0.16)' : (isOpen ? 'rgba(239, 68, 68, 0.16)' : 'rgba(34, 197, 94, 0.16)'));
                                    const badgeBorder = isPending ? 'rgba(245, 158, 11, 0.35)' : (isInProgress ? 'rgba(56, 189, 248, 0.35)' : (isOpen ? 'rgba(239, 68, 68, 0.35)' : 'rgba(34, 197, 94, 0.35)'));

                                    return (
                                        <button
                                            key={inquiry.id}
                                            onClick={() => selectGuestTicket(inquiry)}
                                            className={`messenger-item ${isActive ? 'active' : ''}`}
                                            style={{
                                                position: 'relative',
                                                borderLeft: isCustomerReplied ? '3px solid #10B981' : undefined
                                            }}
                                        >
                                            <div style={{ position: 'relative', flexShrink: 0 }}>
                                                <div style={{
                                                    width: '46px', height: '46px', borderRadius: '14px',
                                                    background: badgeBg,
                                                    border: `1px solid ${badgeBorder}`,
                                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                    color: badgeColor,
                                                    boxShadow: '0 4px 12px rgba(0,0,0,0.5)'
                                                }}>
                                                    <Ticket className="w-5 h-5" />
                                                </div>
                                                {isCustomerReplied ? (
                                                    <span
                                                        title="Customer replied — awaiting staff"
                                                        style={{
                                                            position: 'absolute', top: '-2px', right: '-2px',
                                                            width: '11px', height: '11px', borderRadius: '50%',
                                                            background: '#10B981', border: '2px solid #050508',
                                                            boxShadow: '0 0 8px rgba(16, 185, 129, 0.9)'
                                                        }}
                                                    />
                                                ) : isPending ? (
                                                    <span style={{ position: 'absolute', top: '-2px', right: '-2px', width: '10px', height: '10px', borderRadius: '50%', background: '#F59E0B', border: '2px solid #050508' }} />
                                                ) : isOpen ? (
                                                    <span style={{ position: 'absolute', top: '-2px', right: '-2px', width: '10px', height: '10px', borderRadius: '50%', background: '#EF4444', border: '2px solid #050508' }} />
                                                ) : null}
                                            </div>

                                            <div style={{ minWidth: 0, flex: 1 }}>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                                                    <span style={{ fontWeight: (isCustomerReplied || isPending || isOpen) ? 800 : 700, fontSize: '13.5px', color: (isCustomerReplied || isPending || isOpen) ? (isDark ? '#FFFFFF' : '#171717') : (isDark ? '#E5E3DC' : '#2D2B26'), whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                                        {inquiry.name}
                                                    </span>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexShrink: 0 }}>
                                                        {isCustomerReplied && (
                                                            <span style={{
                                                                fontSize: '8.5px', fontWeight: 800, padding: '1px 5px', borderRadius: '4px',
                                                                textTransform: 'uppercase', background: 'rgba(16, 185, 129, 0.2)',
                                                                color: '#10B981', border: '1px solid rgba(16, 185, 129, 0.45)'
                                                            }}>
                                                                Replied
                                                            </span>
                                                        )}
                                                        <span style={{
                                                            fontSize: '9px', fontWeight: 800, padding: '1px 6px', borderRadius: '4px', textTransform: 'uppercase', flexShrink: 0,
                                                            background: badgeBg,
                                                            color: badgeColor,
                                                            border: `1px solid ${badgeBorder}`
                                                        }}>
                                                            {inquiry.status.replace('_', ' ')}
                                                        </span>
                                                    </div>
                                                </div>

                                                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '2px' }}>
                                                    <span style={{ fontSize: '11px', color: '#D4AF5A', fontFamily: 'monospace', fontWeight: 600 }}>
                                                        {inquiry.ticket_number}
                                                    </span>
                                                    <span style={{ fontSize: '10px', color: isDark ? '#8E8B82' : '#6F6B63' }}>• {inquiry.topic}</span>
                                                </div>

                                                <div style={{
                                                    fontSize: '12px',
                                                    color: isCustomerReplied ? (isDark ? '#FFFFFF' : '#111827') : (isDark ? '#8E8B82' : '#6F6B63'),
                                                    fontWeight: isCustomerReplied ? 700 : 400,
                                                    whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', marginTop: '3px'
                                                }}>
                                                    {snippetText}
                                                </div>
                                            </div>
                                        </button>
                                    );
                                })
                            )
                        ) : filteredConnections.length === 0 ? (
                            <div style={{ textAlign: 'center', padding: '50px 20px', color: isDark ? '#8E8B82' : '#6F6B63', fontSize: '13px' }}>
                                {searchQuery ? 'No customer inquiries match search.' : (isStaffUser ? 'No customer tickets right now.\nAll caught up!' : 'No conversations yet.')}
                            </div>
                        ) : (
                            filteredConnections.map(contact => {
                                const isActive = activeContact?.id === contact.id;
                                const avatarSrc = contact.avatar || contact.profile_data?.avatar;
                                const hasUnread = (contact.unread_count || 0) > 0;
                                const isSupport = Boolean(contact.is_support);

                                return (
                                    <button
                                        key={contact.id}
                                        onClick={() => selectContact(contact)}
                                        className={`messenger-item ${isActive ? 'active' : ''}`}
                                        style={{ position: 'relative' }}
                                    >
                                        <div style={{ position: 'relative', flexShrink: 0 }}>
                                            {isSupport ? (
                                                <div style={{ width: '46px', height: '46px', borderRadius: '14px', background: 'rgba(212, 175, 90, 0.15)', border: '1px solid rgba(212, 175, 90, 0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#D4AF5A', boxShadow: isDark ? '0 4px 14px rgba(0,0,0,0.5), 0 0 10px rgba(212, 175, 90, 0.2)' : '0 2px 8px rgba(0,0,0,0.08)' }}>
                                                    <LifeBuoy className="w-6 h-6 stroke-[2]" />
                                                </div>
                                            ) : (
                                                <div style={{ width: '46px', height: '46px', borderRadius: '50%', background: isDark ? '#000000' : '#EFECE6', border: isDark ? '1px solid rgba(212, 175, 90, 0.25)' : '1px solid #DDD9D0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '15px', color: '#D4AF5A', boxShadow: isDark ? '0 4px 12px rgba(0,0,0,0.6)' : '0 1px 4px rgba(0,0,0,0.06)' }}>
                                                    {avatarSrc ? <img src={avatarSrc} alt="" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} /> : contact.name.charAt(0)}
                                                </div>
                                            )}

                                            {hasUnread ? (
                                                <span style={{ position: 'absolute', top: '-2px', right: '-2px', minWidth: '18px', height: '18px', borderRadius: '99px', background: '#EF4444', color: 'white', fontSize: '10px', fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 4px', border: `2px solid ${isDark ? '#050508' : '#FFFFFF'}`, boxShadow: '0 2px 8px rgba(239,68,68,0.5)' }}>
                                                    {contact.unread_count}
                                                </span>
                                            ) : contact.is_online ? (
                                                <span style={{ position: 'absolute', bottom: '1px', right: '1px', width: '11px', height: '11px', borderRadius: '50%', background: '#22C55E', border: `2px solid ${isDark ? '#050508' : '#FFFFFF'}` }} />
                                            ) : null}
                                        </div>

                                        <div style={{ minWidth: 0, flex: 1 }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', minWidth: 0 }}>
                                                    <span style={{ fontWeight: hasUnread ? 800 : 700, fontSize: '14px', color: hasUnread ? (isDark ? '#F4D58D' : '#8A6D24') : (isDark ? 'white' : '#171717'), whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                                        {contact.name}
                                                    </span>
                                                    {isSupport && (
                                                        <span style={{ fontSize: '9px', fontWeight: 800, background: '#D4AF5A', color: '#000000', padding: '1px 5px', borderRadius: '4px', letterSpacing: '0.04em' }}>
                                                            SUPPORT
                                                        </span>
                                                    )}
                                                    {isStaffUser && contact.account_type === 'business' && (
                                                        <span style={{ fontSize: '9px', fontWeight: 700, background: 'rgba(212, 175, 90, 0.15)', color: '#D4AF5A', padding: '1px 5px', borderRadius: '4px', border: '1px solid rgba(212, 175, 90, 0.3)' }}>
                                                            PRO
                                                        </span>
                                                    )}
                                                </div>
                                                {hasUnread && (
                                                    <span style={{ fontSize: '10px', fontWeight: 800, background: '#EF4444', color: 'white', padding: '1px 6px', borderRadius: '99px', flexShrink: 0 }}>
                                                        {contact.unread_count} new
                                                    </span>
                                                )}
                                            </div>

                                            <div style={{ fontSize: '12px', color: hasUnread ? (isDark ? '#FFFFFF' : '#171717') : (isDark ? '#8E8B82' : '#6F6B63'), fontWeight: hasUnread ? 600 : 400, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', marginTop: '3px' }}>
                                                {contact.latest_message_snippet || (isSupport ? 'Ask for support assistance...' : `@${contact.username}`)}
                                            </div>
                                        </div>
                                    </button>
                                );
                            })
                        )}
                    </div>
                </div>

                {/* ── RIGHT CHAT ROOM / SUPPORT CONVERSATION ── */}
                <div className="messenger-chat" style={isMobile && (activeContact || activeGuestTicket) ? { position: 'fixed', top: `${visualViewportOffsetTop}px`, height: `${vvHeight}px`, left: 0, right: 0, zIndex: 50, display: 'flex', flexDirection: 'column', overflow: 'hidden' } : undefined}>
                    {activeContact ? (
                        <>
                            {/* Chat Header */}
                            <div style={isMobile ? {
                                position: 'absolute', top: 0, left: 0, right: 0, height: '68px', zIndex: 50,
                                padding: '12px 16px', borderBottom: isDark ? '1px solid rgba(212, 175, 90, 0.16)' : '1px solid #DDD9D0',
                                background: isDark ? '#020203' : '#FFFFFF', backdropFilter: 'blur(16px)',
                                display: 'flex', alignItems: 'center', justifyContent: 'space-between'
                            } : {
                                position: 'sticky', top: 0, zIndex: 50, flexShrink: 0,
                                padding: '14px 22px', borderBottom: isDark ? '1px solid rgba(212, 175, 90, 0.16)' : '1px solid #DDD9D0',
                                background: isDark ? 'rgba(5, 5, 8, 0.96)' : 'rgba(255, 255, 255, 0.96)', backdropFilter: 'blur(16px)',
                                display: 'flex', alignItems: 'center', justifyContent: 'space-between'
                            }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
                                    {(!isStaffUser || activeContact.is_support) ? (
                                        <button 
                                            className="back-btn-mobile" 
                                            onClick={() => window.dispatchEvent(new Event('toggle-sidebar'))}
                                            title="Open Navigation Menu"
                                        >
                                            <Menu className="w-5 h-5" />
                                        </button>
                                    ) : (
                                        <button 
                                            className="back-btn-mobile" 
                                            onClick={() => { setActiveContact(null); setActiveGuestTicket(null); }}
                                            title="Back to Inquiries"
                                        >
                                            <ArrowLeft className="w-5 h-5" />
                                        </button>
                                    )}

                                    {/* Avatar & Title */}
                                    <div style={{ position: 'relative', flexShrink: 0 }}>
                                        {activeContact.is_support ? (
                                            <div style={{ width: '42px', height: '42px', borderRadius: '12px', background: 'rgba(212, 175, 90, 0.15)', border: '1px solid rgba(212, 175, 90, 0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#D4AF5A' }}>
                                                <LifeBuoy className="w-5 h-5" />
                                            </div>
                                        ) : (
                                            <div style={{ width: '42px', height: '42px', borderRadius: '50%', background: isDark ? '#000000' : '#EFECE6', border: isDark ? '1px solid rgba(212, 175, 90, 0.3)' : '1px solid #DDD9D0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '15px', color: '#D4AF5A' }}>
                                                {(activeContact.avatar || activeContact.profile_data?.avatar) ? <img src={activeContact.avatar || activeContact.profile_data?.avatar} alt="" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} /> : activeContact.name.charAt(0)}
                                            </div>
                                        )}
                                    </div>

                                    <div style={{ minWidth: 0 }}>
                                        <div style={{ fontWeight: 800, fontSize: '15px', color: isDark ? 'white' : '#171717', display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                                            <span>{activeContact.name}</span>
                                            {activeContact.is_support ? (
                                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px', fontSize: '11px', fontWeight: 700, color: isDark ? '#D4AF5A' : '#8A6D24', background: 'rgba(212, 175, 90, 0.15)', padding: '2px 8px', borderRadius: '99px', border: '1px solid rgba(212, 175, 90, 0.3)' }}>
                                                    <ShieldCheck className="w-3.5 h-3.5" />
                                                    <span>Official Support</span>
                                                </span>
                                            ) : (
                                                <>
                                                    <span style={{ fontSize: '12px', color: isDark ? '#D4AF5A' : '#8A6D24', fontFamily: 'monospace' }}>@{activeContact.username}</span>
                                                    {activeContact.account_type && (
                                                        <span style={{ fontSize: '10px', fontWeight: 700, padding: '1px 6px', borderRadius: '4px', textTransform: 'uppercase', background: activeContact.account_type === 'business' ? 'rgba(212, 175, 90, 0.15)' : (isDark ? 'rgba(255, 255, 255, 0.08)' : '#EFECE6'), color: activeContact.account_type === 'business' ? (isDark ? '#D4AF5A' : '#8A6D24') : (isDark ? '#E5E3DC' : '#5F5D57'), border: isDark ? '1px solid rgba(212, 175, 90, 0.2)' : '1px solid #DDD9D0' }}>
                                                            {activeContact.account_type}
                                                        </span>
                                                    )}
                                                </>
                                            )}
                                        </div>

                                        <div style={{ fontSize: '11px', color: isDark ? '#8E8B82' : '#6F6B63', display: 'flex', alignItems: 'center', gap: '8px', marginTop: '2px', flexWrap: 'wrap' }}>
                                            {activeContact.is_online ? (
                                                <span style={{ color: '#22C55E', display: 'inline-flex', alignItems: 'center', gap: '4px', fontWeight: 600 }}>
                                                    <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#22C55E', display: 'inline-block' }} />
                                                    Active now
                                                </span>
                                            ) : (
                                                <span>{activeContact.last_seen_human || 'Offline'}</span>
                                            )}

                                            {isStaffUser && activeContact.email && (
                                                <>
                                                    <span>•</span>
                                                    <button
                                                        onClick={() => copyContactEmail(activeContact.email)}
                                                        title="Copy customer email"
                                                        style={{ background: 'none', border: 'none', color: isDark ? '#8E8B82' : '#6F6B63', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '4px', padding: 0 }}
                                                        className="hover:text-[#D4AF5A]"
                                                    >
                                                        <span>{activeContact.email}</span>
                                                        {copiedEmail ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                                                    </button>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* External profile or CRM link */}
                                {!activeContact.is_support && (
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
                                        {isStaffUser && (
                                            <Link
                                                href={`/admin/users?search=${encodeURIComponent(activeContact.username)}`}
                                                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-100 dark:bg-[#000000] border border-zinc-200 dark:border-[rgba(212,175,90,0.2)] text-[11px] font-semibold text-[#8A6D24] dark:text-[#D4AF5A] hover:border-[#D4AF5A] transition"
                                                title="Open in User CRM"
                                            >
                                                <span>CRM Entry</span>
                                                <ExternalLink className="w-3 h-3" />
                                            </Link>
                                        )}
                                        <a
                                            href={`/p/${activeContact.username}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-100 dark:bg-[#000000] border border-zinc-200 dark:border-[rgba(212,175,90,0.2)] text-[11px] font-semibold text-zinc-700 dark:text-white hover:text-[#D4AF5A] dark:hover:text-[#D4AF5A] hover:border-[#D4AF5A] transition"
                                            title="View Public Profile"
                                        >
                                            <span>vCard</span>
                                            <ExternalLink className="w-3 h-3" />
                                        </a>
                                    </div>
                                )}
                            </div>

                            {/* Chat Messages Body */}
                            <div ref={messagesContainerRef} style={isMobile ? {
                                position: 'absolute', top: '68px', bottom: '70px', left: 0, right: 0, zIndex: 40,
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
                                            style={{ background: isDark ? '#000000' : '#FFFFFF', border: isDark ? '1px solid rgba(212, 175, 90, 0.25)' : '1px solid #DDD9D0', color: isDark ? '#D4AF5A' : '#8A6D24', padding: '6px 16px', borderRadius: '99px', fontSize: '12px', cursor: isLoadingMore ? 'wait' : 'pointer' }}
                                        >
                                            {isLoadingMore ? 'Loading older messages...' : 'Load older messages'}
                                        </button>
                                    </div>
                                )}

                                {messages.length === 0 ? (
                                    <div style={{ margin: 'auto', color: isDark ? '#8E8B82' : '#6F6B63', fontSize: '14px', textAlign: 'center', padding: '20px' }}>
                                        <div style={{ width: '60px', height: '60px', borderRadius: '18px', background: 'rgba(212, 175, 90, 0.12)', border: '1px solid rgba(212, 175, 90, 0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#D4AF5A', margin: '0 auto 14px' }}>
                                            <LifeBuoy className="w-7 h-7" />
                                        </div>
                                        <div style={{ fontWeight: 800, fontSize: '16px', color: isDark ? 'white' : '#171717', marginBottom: '4px' }}>
                                            {activeContact.is_support ? 'Contact ArhiLikha Support' : `Inquiry with ${activeContact.name}`}
                                        </div>
                                        <div style={{ fontSize: '12px', maxWidth: '320px', margin: '0 auto', color: isDark ? '#8E8B82' : '#6F6B63', lineHeight: '1.5' }}>
                                            {activeContact.is_support
                                                ? 'Send your questions regarding hardware NFC cards, portfolio customization, orders, or billing.'
                                                : 'Send a message to assist this customer with their platform inquiries.'}
                                        </div>
                                    </div>
                                ) : (
                                    messages.map((msg) => {
                                        const isMe = msg.sender_id === user.id;
                                        const isStaffSender = msg.sender?.system_role === 'admin' || msg.sender?.system_role === 'staff';

                                        return (
                                            <div key={msg.id} style={{ display: 'flex', justifyContent: isMe ? 'flex-end' : 'flex-start', alignItems: 'flex-end', gap: '8px' }}>
                                                {!isMe && (
                                                    <div style={{ width: '30px', height: '30px', borderRadius: '50%', background: isDark ? '#000000' : '#EFECE6', border: isDark ? '1px solid rgba(212, 175, 90, 0.3)' : '1px solid #DDD9D0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '11px', color: '#D4AF5A', flexShrink: 0, marginBottom: '2px' }}>
                                                        {activeContact.is_support ? 'A' : activeContact.name.charAt(0)}
                                                    </div>
                                                )}

                                                <div style={{
                                                    maxWidth: '72%', padding: '12px 16px',
                                                    background: isMe
                                                        ? 'linear-gradient(135deg, #D4AF5A, #AA8336)'
                                                        : (isDark ? '#090A0F' : '#F4F1EA'),
                                                    border: isMe ? 'none' : (isDark ? '1px solid rgba(212, 175, 90, 0.18)' : '1px solid #DDD9D0'),
                                                    color: isMe ? '#000000' : (isDark ? '#FFFFFF' : '#171717'),
                                                    fontSize: '13.5px', lineHeight: '1.45',
                                                    borderRadius: '16px',
                                                    borderBottomRightRadius: isMe ? '2px' : '16px',
                                                    borderBottomLeftRadius: !isMe ? '2px' : '16px',
                                                    boxShadow: isMe ? '0 4px 16px rgba(0,0,0,0.2)' : 'none',
                                                    wordBreak: 'break-word'
                                                }}>
                                                    {/* Staff response label if customer is viewing reply from staff */}
                                                    {!isMe && isStaffSender && !isStaffUser && (
                                                        <div style={{ fontSize: '10px', fontWeight: 800, color: isDark ? '#D4AF5A' : '#8A6D24', marginBottom: '4px', letterSpacing: '0.03em' }}>
                                                            🛡️ ArhiLikha Support Staff
                                                        </div>
                                                    )}

                                                    <div style={{ fontWeight: isMe ? 600 : 400 }}>{msg.content}</div>

                                                    <div style={{ fontSize: '10px', color: isMe ? 'rgba(0,0,0,0.7)' : (isDark ? '#8E8B82' : '#6F6B63'), textAlign: isMe ? 'right' : 'left', marginTop: '4px', display: 'flex', alignItems: 'center', justifyContent: isMe ? 'flex-end' : 'flex-start', gap: '4px' }}>
                                                        <span>{new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                                        {isMe && <CheckCheck className="w-3 h-3 text-black/70" />}
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })
                                )}
                                <div ref={messagesEndRef} />
                            </div>

                            {/* Bottom Typing Bar */}
                            <div style={isMobile ? {
                                position: 'absolute', bottom: 0, left: 0, right: 0, height: '70px', zIndex: 50,
                                padding: '12px 16px', borderTop: isDark ? '1px solid rgba(212, 175, 90, 0.16)' : '1px solid #DDD9D0',
                                background: isDark ? '#020203' : '#FFFFFF'
                            } : {
                                padding: '14px 20px', borderTop: isDark ? '1px solid rgba(212, 175, 90, 0.16)' : '1px solid #DDD9D0',
                                background: isDark ? '#050508' : '#FFFFFF', flexShrink: 0
                            }}>
                                <form onSubmit={sendMessage} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                    <div style={{ position: 'relative', flex: 1 }}>
                                        <input 
                                            ref={inputRef}
                                            type="text" 
                                            placeholder={
                                                isStaffUser
                                                    ? `Reply to @${activeContact.username} as Support Staff...`
                                                    : (activeContact.is_support ? "Describe your question or issue for Customer Support..." : `Message ${activeContact.name.split(' ')[0]}...`)
                                            } 
                                            value={inputMsg}
                                            onChange={e => setInputMsg(e.target.value)}
                                            autoComplete="off"
                                            autoCorrect="off"
                                            enterKeyHint="send"
                                            style={{ width: '100%', background: isDark ? '#000000' : '#F4F1EA', border: isDark ? '1px solid rgba(212, 175, 90, 0.22)' : '1px solid #DDD9D0', borderRadius: '14px', padding: '11px 18px', color: isDark ? 'white' : '#171717', fontSize: '13.5px', outline: 'none' }}
                                        />
                                    </div>

                                    <button 
                                        type="submit" 
                                        disabled={!inputMsg.trim()}
                                        onMouseDown={e => e.preventDefault()}
                                        style={{ background: '#D4AF5A', color: '#000000', border: 'none', borderRadius: '12px', width: '42px', height: '42px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: inputMsg.trim() ? 'pointer' : 'not-allowed', opacity: inputMsg.trim() ? 1 : 0.4, transition: 'all 0.2s', flexShrink: 0, boxShadow: '0 4px 14px rgba(212, 175, 90, 0.25)' }}
                                    >
                                        <Send className="w-4 h-4 stroke-[2.5]" />
                                    </button>
                                </form>
                            </div>
                        </>
                    ) : activeGuestTicket ? (
                        <>
                            {/* ── GUEST TICKET DESK HEADER ── */}
                            <div style={isMobile ? {
                                position: 'absolute', top: 0, left: 0, right: 0, height: '76px', zIndex: 50,
                                padding: '12px 16px', borderBottom: isDark ? '1px solid rgba(212, 175, 90, 0.16)' : '1px solid #DDD9D0',
                                background: isDark ? '#020203' : '#FFFFFF', backdropFilter: 'blur(16px)',
                                display: 'flex', alignItems: 'center', justifyContent: 'space-between'
                            } : {
                                position: 'sticky', top: 0, zIndex: 50, flexShrink: 0,
                                padding: '14px 22px', borderBottom: isDark ? '1px solid rgba(212, 175, 90, 0.16)' : '1px solid #DDD9D0',
                                background: isDark ? 'rgba(5, 5, 8, 0.96)' : 'rgba(255, 255, 255, 0.96)', backdropFilter: 'blur(16px)',
                                display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px'
                            }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
                                    <button className="back-btn-mobile" onClick={() => { setActiveContact(null); setActiveGuestTicket(null); }}>
                                        <ArrowLeft className="w-5 h-5" />
                                    </button>

                                    <div style={{ width: '42px', height: '42px', borderRadius: '12px', background: 'rgba(212, 175, 90, 0.12)', border: '1px solid rgba(212, 175, 90, 0.35)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#D4AF5A', flexShrink: 0 }}>
                                        <Ticket className="w-5 h-5" />
                                    </div>

                                    <div style={{ minWidth: 0 }}>
                                        <div style={{ fontWeight: 800, fontSize: '15px', color: isDark ? 'white' : '#171717', display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                                            <span>{activeGuestTicket.name}</span>
                                            <span style={{ fontSize: '11px', fontFamily: 'monospace', color: isDark ? '#D4AF5A' : '#8A6D24', background: 'rgba(212, 175, 90, 0.12)', padding: '2px 8px', borderRadius: '6px', border: '1px solid rgba(212, 175, 90, 0.25)' }}>
                                                {activeGuestTicket.ticket_number}
                                            </span>
                                            <span style={{
                                                fontSize: '10px', fontWeight: 800, padding: '2px 8px', borderRadius: '99px', textTransform: 'uppercase',
                                                background: activeGuestTicket.status === 'pending' ? 'rgba(245, 158, 11, 0.2)' : (activeGuestTicket.status === 'in_progress' ? 'rgba(56, 189, 248, 0.2)' : (activeGuestTicket.status === 'open' ? 'rgba(239, 68, 68, 0.2)' : 'rgba(34, 197, 94, 0.2)')),
                                                color: activeGuestTicket.status === 'pending' ? '#F59E0B' : (activeGuestTicket.status === 'in_progress' ? '#38BDF8' : (activeGuestTicket.status === 'open' ? '#EF4444' : '#22C55E')),
                                                border: `1px solid ${activeGuestTicket.status === 'pending' ? 'rgba(245, 158, 11, 0.4)' : (activeGuestTicket.status === 'in_progress' ? 'rgba(56, 189, 248, 0.4)' : (activeGuestTicket.status === 'open' ? 'rgba(239, 68, 68, 0.4)' : 'rgba(34, 197, 94, 0.4)'))}`
                                            }}>
                                                {activeGuestTicket.status.replace('_', ' ')}
                                            </span>
                                        </div>

                                        <div style={{ fontSize: '11.5px', color: isDark ? '#8E8B82' : '#6F6B63', display: 'flex', alignItems: 'center', gap: '10px', marginTop: '2px', flexWrap: 'wrap' }}>
                                            <button
                                                onClick={() => copyGuestEmail(activeGuestTicket.email)}
                                                style={{ background: 'none', border: 'none', color: isDark ? '#8E8B82' : '#6F6B63', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '4px', padding: 0 }}
                                                className="hover:text-[#D4AF5A]"
                                                title="Copy email"
                                            >
                                                <Mail className="w-3.5 h-3.5 text-[#D4AF5A]" />
                                                <span>{activeGuestTicket.email}</span>
                                                {copiedGuestEmail ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                                            </button>

                                            {activeGuestTicket.phone && (
                                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                                                    <Phone className="w-3.5 h-3.5 text-[#D4AF5A]" />
                                                    <span>{activeGuestTicket.phone}</span>
                                                </span>
                                            )}

                                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                                                <Clock className="w-3.5 h-3.5 text-[#D4AF5A]" />
                                                <span>{new Date(activeGuestTicket.created_at).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}</span>
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
                                    <button
                                        type="button"
                                        onClick={handleCloseGuestTicket}
                                        disabled={activeGuestTicket.status === 'closed'}
                                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                                            activeGuestTicket.status === 'closed'
                                                ? 'bg-zinc-200 dark:bg-zinc-800 text-zinc-500 cursor-not-allowed border border-zinc-300 dark:border-zinc-700'
                                                : 'bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400'
                                        }`}
                                        title="Mark conversation as resolved and close it, prompting the customer to rate their experience"
                                    >
                                        <CheckCircle2 className="w-3.5 h-3.5" />
                                        <span>{activeGuestTicket.status === 'closed' ? 'Closed' : 'Resolve & Close'}</span>
                                    </button>
                                </div>
                            </div>

                            {/* ── GUEST TICKET BODY ── */}
                            <div 
                                ref={guestMessagesContainerRef}
                                style={isMobile ? {
                                position: 'absolute', top: '76px', bottom: '260px', left: 0, right: 0, zIndex: 40,
                                overflowY: 'auto', padding: '16px', display: 'flex', flexDirection: 'column', gap: '16px'
                            } : {
                                flex: 1, overflowY: 'auto', padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px'
                            }}>
                                {/* Customer CSAT Rating Ribbon (if rated) */}
                                {activeGuestTicket.rating && (
                                    <div style={{ background: 'rgba(245, 158, 11, 0.12)', border: '1px solid rgba(245, 158, 11, 0.35)', borderRadius: '12px', padding: '12px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                                            <span style={{ fontSize: '12px', color: isDark ? '#FDE68A' : '#8A6D24', fontWeight: 700 }}>
                                                Customer CSAT Rating: {activeGuestTicket.rating} / 5 Stars {activeGuestTicket.rating_feedback ? `— "${activeGuestTicket.rating_feedback}"` : ''}
                                            </span>
                                        </div>
                                        {activeGuestTicket.rated_at && (
                                            <span style={{ fontSize: '11px', color: isDark ? '#D4AF5A' : '#8A6D24', fontWeight: 600 }}>
                                                Rated on {new Date(activeGuestTicket.rated_at).toLocaleDateString()}
                                            </span>
                                        )}
                                    </div>
                                )}

                                {/* Meta Pill Banner */}
                                <div style={{ background: isDark ? 'rgba(212, 175, 90, 0.06)' : 'rgba(212, 175, 90, 0.12)', border: isDark ? '1px solid rgba(212, 175, 90, 0.18)' : '1px solid rgba(212, 175, 90, 0.35)', borderRadius: '12px', padding: '12px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <ShieldCheck className="w-4 h-4 text-[#D4AF5A]" />
                                        <span style={{ fontSize: '12px', color: isDark ? '#E5E3DC' : '#171717', fontWeight: 600 }}>
                                            Inquiry Topic: <strong style={{ color: isDark ? '#D4AF5A' : '#8A6D24' }}>{activeGuestTicket.topic}</strong>
                                        </span>
                                    </div>
                                    <span style={{ fontSize: '11px', color: isDark ? '#8E8B82' : '#6F6B63' }}>
                                        Status: <strong className="capitalize">{activeGuestTicket.status.replace('_', ' ')}</strong>
                                    </span>
                                </div>

                                {/* Multi-message stream */}
                                {activeGuestTicket.messages && activeGuestTicket.messages.length > 0 ? (
                                    activeGuestTicket.messages.map((msg, index, arr) => {
                                        const isGuest = msg.sender_type === 'guest';
                                        const isLastMessage = index === arr.length - 1;
                                        const isLatestCustomerReply = isGuest && isLastMessage && activeGuestTicket.status !== 'closed';

                                        return (
                                            <div
                                                key={msg.id}
                                                style={{
                                                    background: isGuest 
                                                        ? (isLatestCustomerReply ? (isDark ? '#09130E' : '#F0FDF4') : (isDark ? '#090A0F' : '#FBF9F5'))
                                                        : (isDark ? 'linear-gradient(135deg, rgba(212, 175, 90, 0.12), rgba(212, 175, 90, 0.04))' : 'linear-gradient(135deg, rgba(212, 175, 90, 0.18), rgba(212, 175, 90, 0.08))'),
                                                    border: isLatestCustomerReply
                                                        ? '1.5px solid #10B981'
                                                        : (isGuest ? (isDark ? '1px solid rgba(212, 175, 90, 0.2)' : '1px solid #DDD9D0') : '1px solid rgba(212, 175, 90, 0.35)'),
                                                    borderRadius: '16px',
                                                    padding: '16px 20px',
                                                    boxShadow: isLatestCustomerReply
                                                        ? (isDark ? '0 0 20px rgba(16, 185, 129, 0.25)' : '0 2px 12px rgba(16, 185, 129, 0.18)')
                                                        : (isDark ? '0 4px 16px rgba(0,0,0,0.4)' : '0 2px 8px rgba(0,0,0,0.04)')
                                                }}
                                            >
                                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px', borderBottom: isDark ? '1px solid rgba(212, 175, 90, 0.1)' : '1px solid #EFECE6', paddingBottom: '8px' }}>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                                                        <div style={{
                                                            width: '26px', height: '26px', borderRadius: isGuest ? '50%' : '6px',
                                                            background: isGuest ? (isLatestCustomerReply ? '#10B981' : (isDark ? '#000000' : '#EFECE6')) : '#D4AF5A',
                                                            border: isGuest ? (isLatestCustomerReply ? 'none' : (isDark ? '1px solid rgba(212, 175, 90, 0.3)' : '1px solid #DDD9D0')) : 'none',
                                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                            color: isGuest ? (isLatestCustomerReply ? '#FFFFFF' : '#D4AF5A') : '#000000', fontWeight: 800, fontSize: '11px'
                                                        }}>
                                                            {isGuest ? activeGuestTicket.name.charAt(0) : <ShieldCheck className="w-3.5 h-3.5 stroke-[2.5]" />}
                                                        </div>
                                                        <span style={{ fontSize: '13px', fontWeight: 800, color: isGuest ? (isDark ? 'white' : '#171717') : (isDark ? '#F4D58D' : '#8A6D24') }}>
                                                            {isGuest ? `${activeGuestTicket.name} (Guest)` : (msg.staff?.name || 'Support Staff')}
                                                        </span>
                                                        {isLatestCustomerReply && (
                                                            <span style={{
                                                                fontSize: '9px', fontWeight: 800, padding: '2px 8px', borderRadius: '99px',
                                                                textTransform: 'uppercase', background: 'rgba(16, 185, 129, 0.2)',
                                                                color: '#10B981', border: '1px solid rgba(16, 185, 129, 0.45)',
                                                                display: 'inline-flex', alignItems: 'center', gap: '4px'
                                                            }}>
                                                                <span style={{ width: '5px', height: '5px', borderRadius: '50%', background: '#10B981' }} />
                                                                Customer Replied (Latest)
                                                            </span>
                                                        )}
                                                    </div>
                                                    <span style={{ fontSize: '11px', color: isDark ? '#8E8B82' : '#6F6B63' }}>
                                                        {new Date(msg.created_at).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                                                    </span>
                                                </div>
                                                <div style={{ fontSize: '13.5px', lineHeight: '1.6', color: isDark ? '#F3F4F6' : '#171717', whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                                                    {msg.message}
                                                </div>
                                            </div>
                                        );
                                    })
                                ) : (
                                    <>
                                        {/* Guest Original Message Card Fallback */}
                                        <div style={{ background: isDark ? '#090A0F' : '#FBF9F5', border: isDark ? '1px solid rgba(212, 175, 90, 0.2)' : '1px solid #DDD9D0', borderRadius: '16px', padding: '18px 20px', boxShadow: isDark ? '0 8px 24px rgba(0,0,0,0.5)' : '0 4px 16px rgba(0,0,0,0.04)' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px', borderBottom: isDark ? '1px solid rgba(212, 175, 90, 0.1)' : '1px solid #EFECE6', paddingBottom: '10px' }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                    <div style={{ width: '34px', height: '34px', borderRadius: '50%', background: isDark ? '#000000' : '#EFECE6', border: isDark ? '1px solid rgba(212, 175, 90, 0.3)' : '1px solid #DDD9D0', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#D4AF5A', fontWeight: 800, fontSize: '13px' }}>
                                                        {activeGuestTicket.name.charAt(0)}
                                                    </div>
                                                    <div>
                                                        <div style={{ fontSize: '13.5px', fontWeight: 800, color: isDark ? 'white' : '#171717' }}>{activeGuestTicket.name} (Guest)</div>
                                                        <div style={{ fontSize: '11px', color: isDark ? '#8E8B82' : '#6F6B63' }}>{activeGuestTicket.email}</div>
                                                    </div>
                                                </div>
                                                <span style={{ fontSize: '11px', color: isDark ? '#8E8B82' : '#6F6B63' }}>
                                                    {new Date(activeGuestTicket.created_at).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                                                </span>
                                            </div>

                                            <div style={{ fontSize: '14px', lineHeight: '1.6', color: isDark ? '#F3F4F6' : '#171717', whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                                                {activeGuestTicket.message}
                                            </div>
                                        </div>

                                        {/* Previous Staff Reply (if exists) */}
                                        {activeGuestTicket.staff_reply && (
                                            <div style={{ background: isDark ? 'linear-gradient(135deg, rgba(212, 175, 90, 0.12), rgba(212, 175, 90, 0.04))' : 'linear-gradient(135deg, rgba(212, 175, 90, 0.18), rgba(212, 175, 90, 0.08))', border: '1px solid rgba(212, 175, 90, 0.35)', borderRadius: '16px', padding: '18px 20px', boxShadow: isDark ? '0 8px 24px rgba(0,0,0,0.6)' : '0 4px 16px rgba(0,0,0,0.04)' }}>
                                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px', borderBottom: '1px solid rgba(212, 175, 90, 0.15)', paddingBottom: '10px' }}>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                        <div style={{ width: '28px', height: '28px', borderRadius: '8px', background: '#D4AF5A', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#000000' }}>
                                                            <ShieldCheck className="w-4 h-4 stroke-[2.5]" />
                                                        </div>
                                                        <div>
                                                            <span style={{ fontSize: '13px', fontWeight: 800, color: isDark ? '#F4D58D' : '#8A6D24' }}>
                                                                Staff Reply Dispatched
                                                            </span>
                                                            {activeGuestTicket.replied_by && (
                                                                <span style={{ fontSize: '11px', color: isDark ? '#8E8B82' : '#6F6B63', marginLeft: '6px' }}>
                                                                    by @{activeGuestTicket.replied_by.username}
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>
                                                    {activeGuestTicket.replied_at && (
                                                        <span style={{ fontSize: '11px', color: isDark ? '#8E8B82' : '#6F6B63' }}>
                                                            {new Date(activeGuestTicket.replied_at).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                                                        </span>
                                                    )}
                                                </div>
                                                <div style={{ fontSize: '13.5px', lineHeight: '1.6', color: isDark ? '#FFFFFF' : '#171717', whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                                                    {activeGuestTicket.staff_reply}
                                                </div>
                                            </div>
                                        )}
                                    </>
                                )}
                                <div ref={guestMessagesEndRef} />
                            </div>

                            {/* ── STAFF REPLY COMPOSER ── */}
                            <div style={isMobile ? {
                                position: 'absolute', bottom: 0, left: 0, right: 0, height: '260px', zIndex: 50,
                                padding: '14px 16px', borderTop: isDark ? '1px solid rgba(212, 175, 90, 0.16)' : '1px solid #DDD9D0',
                                background: isDark ? '#020203' : '#FFFFFF', display: 'flex', flexDirection: 'column', gap: '10px'
                            } : {
                                padding: '16px 22px', borderTop: isDark ? '1px solid rgba(212, 175, 90, 0.16)' : '1px solid #DDD9D0',
                                background: isDark ? '#050508' : '#FFFFFF', flexShrink: 0, display: 'flex', flexDirection: 'column', gap: '10px'
                            }}>
                                {(() => {
                                    const tMsgs = activeGuestTicket.messages || [];
                                    const lastTMsg = tMsgs.length > 0 ? tMsgs[tMsgs.length - 1] : null;
                                    const isAwaitingReply = activeGuestTicket.status !== 'closed' && (lastTMsg ? lastTMsg.sender_type === 'guest' : true);
                                    if (!isAwaitingReply) return null;

                                    return (
                                        <div style={{
                                            background: isDark ? 'rgba(16, 185, 129, 0.12)' : '#ECFDF5',
                                            border: '1px solid rgba(16, 185, 129, 0.35)',
                                            borderRadius: '10px',
                                            padding: '8px 14px',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'space-between',
                                            gap: '10px'
                                        }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10B981', display: 'inline-block', boxShadow: '0 0 8px rgba(16, 185, 129, 0.8)' }} />
                                                <span style={{ fontSize: '12px', fontWeight: 800, color: isDark ? '#34D399' : '#065F46' }}>
                                                    {activeGuestTicket.name} replied in this thread
                                                </span>
                                                <span style={{ fontSize: '11px', color: isDark ? '#A7F3D0' : '#047857' }}>
                                                    — awaiting your response
                                                </span>
                                            </div>
                                            {lastTMsg && (
                                                <span style={{ fontSize: '11px', color: isDark ? '#9CA3AF' : '#6B7280', fontFamily: 'monospace' }}>
                                                    {new Date(lastTMsg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                </span>
                                            )}
                                        </div>
                                    );
                                })()}

                                {replySuccessMessage && (
                                    <div style={{ background: 'rgba(34, 197, 94, 0.15)', border: '1px solid rgba(34, 197, 94, 0.4)', borderRadius: '10px', padding: '8px 14px', color: '#4ADE80', fontSize: '12px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <CheckCircle2 className="w-4 h-4" />
                                        <span>{replySuccessMessage}</span>
                                    </div>
                                )}

                                <form onSubmit={submitStaffReply} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', flexWrap: 'wrap' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                            <span style={{ fontSize: '11px', fontWeight: 800, color: isDark ? '#D4AF5A' : '#8A6D24', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                                                Ticket Status:
                                            </span>
                                            <select
                                                value={replyStatus}
                                                onChange={e => setReplyStatus(e.target.value as any)}
                                                style={{ background: isDark ? '#000000' : '#F4F1EA', border: isDark ? '1px solid rgba(212, 175, 90, 0.3)' : '1px solid #DDD9D0', borderRadius: '8px', color: isDark ? 'white' : '#171717', fontSize: '12px', fontWeight: 700, padding: '4px 10px', outline: 'none', cursor: 'pointer' }}
                                            >
                                                <option value="in_progress">In Progress (Active)</option>
                                                <option value="pending">Pending (Awaiting Staff)</option>
                                                <option value="open">Keep Open</option>
                                                <option value="resolved">Resolved</option>
                                                <option value="closed">Closed</option>
                                            </select>
                                        </div>

                                        {/* Quick Response Templates */}
                                        <div style={{ display: 'flex', gap: '6px', overflowX: 'auto' }}>
                                            <button
                                                type="button"
                                                onClick={() => setStaffReplyText(`Hello ${activeGuestTicket.name.split(' ')[0]},\n\nThank you for reaching out to ArhiLikha Support! We are reviewing your inquiry and will gladly assist you.`)}
                                                style={{ background: isDark ? '#000000' : '#F4F1EA', border: isDark ? '1px solid rgba(212, 175, 90, 0.2)' : '1px solid #DDD9D0', color: isDark ? '#D4AF5A' : '#8A6D24', borderRadius: '6px', padding: '3px 8px', fontSize: '10.5px', cursor: 'pointer' }}
                                            >
                                                + Greeting
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setStaffReplyText(prev => prev + `\n\nCould you please share your order number or delivery details so we can investigate further?`)}
                                                style={{ background: isDark ? '#000000' : '#F4F1EA', border: isDark ? '1px solid rgba(212, 175, 90, 0.2)' : '1px solid #DDD9D0', color: isDark ? '#D4AF5A' : '#8A6D24', borderRadius: '6px', padding: '3px 8px', fontSize: '10.5px', cursor: 'pointer' }}
                                            >
                                                + Ask Details
                                            </button>
                                        </div>
                                    </div>

                                    <textarea
                                        rows={isMobile ? 3 : 4}
                                        placeholder={`Write official support reply to ${activeGuestTicket.name}... (Appears on guest's tracking page)`}
                                        value={staffReplyText}
                                        onChange={e => setStaffReplyText(e.target.value)}
                                        style={{ width: '100%', background: isDark ? '#000000' : '#F4F1EA', border: isDark ? '1px solid rgba(212, 175, 90, 0.22)' : '1px solid #DDD9D0', borderRadius: '12px', padding: '10px 14px', color: isDark ? 'white' : '#171717', fontSize: '13px', outline: 'none', resize: 'none' }}
                                    />

                                    <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '10px' }}>
                                        <button
                                            type="submit"
                                            disabled={replySubmitting || !staffReplyText.trim()}
                                            style={{
                                                background: '#D4AF5A', color: '#000000', fontWeight: 800, fontSize: '13px',
                                                border: 'none', borderRadius: '10px', padding: '8px 18px',
                                                display: 'inline-flex', alignItems: 'center', gap: '6px',
                                                cursor: replySubmitting || !staffReplyText.trim() ? 'not-allowed' : 'pointer',
                                                opacity: replySubmitting || !staffReplyText.trim() ? 0.4 : 1,
                                                transition: 'all 0.2s', boxShadow: '0 4px 14px rgba(212, 175, 90, 0.25)'
                                            }}
                                        >
                                            {replySubmitting ? (
                                                <span>Sending...</span>
                                            ) : (
                                                <>
                                                    <span>{activeGuestTicket.staff_reply ? 'Update Reply & Status' : 'Send Official Staff Reply'}</span>
                                                    <Send className="w-3.5 h-3.5 stroke-[2.5]" />
                                                </>
                                            )}
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </>
                    ) : (
                        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: isDark ? '#8E8B82' : '#6F6B63', padding: '20px' }}>
                            <div style={{ width: '70px', height: '70px', borderRadius: '20px', background: 'rgba(212, 175, 90, 0.12)', border: '1px solid rgba(212, 175, 90, 0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px', color: '#D4AF5A' }}>
                                <LifeBuoy className="w-8 h-8" />
                            </div>
                            <div style={{ fontSize: '18px', fontWeight: 800, color: isDark ? 'white' : '#171717', marginBottom: '6px' }}>
                                {isStaffUser ? 'Support Inquiry Queue' : 'Customer Support & Messages'}
                            </div>
                            <div style={{ fontSize: '13px', textAlign: 'center', maxWidth: '340px', color: isDark ? '#8E8B82' : '#6F6B63', lineHeight: '1.5' }}>
                                {isStaffUser
                                    ? 'Select a customer inquiry or guest ticket from the left to view conversation history and reply as support staff.'
                                    : 'Select ArhiLikha Customer Support to ask questions, report issues, or get immediate help.'}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </DashboardLayout>
    );
}
