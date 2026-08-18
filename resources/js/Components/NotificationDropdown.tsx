import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, router } from '@inertiajs/react';
import axios from 'axios';

interface Notification {
    id: string;
    data: {
        updater_id?: number;
        updater_name?: string;
        updater_username?: string;
        updater_avatar?: string | null;
        title?: string;
        message?: string;
        action_url?: string;
        [key: string]: any;
    };
    read_at: string | null;
    created_at: string;
}

export default function NotificationDropdown() {
    const [isOpen, setIsOpen] = useState(false);
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [nextPageUrl, setNextPageUrl] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchNotifications('/api/notifications');
    }, []);

    const fetchNotifications = async (url: string) => {
        setLoading(true);
        try {
            const res = await axios.get(url);
            if (url === '/api/notifications') {
                setNotifications(res.data.notifications.data);
            } else {
                setNotifications(prev => [...prev, ...res.data.notifications.data]);
            }
            setUnreadCount(res.data.unread_count);
            setNextPageUrl(res.data.notifications.next_page_url);
        } catch (err) {
            console.error("Failed to load notifications", err);
        } finally {
            setLoading(false);
        }
    };

    const markAsRead = async (id: string, url?: string) => {
        try {
            await axios.post(`/api/notifications/${id}/mark-read`);
            setUnreadCount(prev => Math.max(0, prev - 1));
            setNotifications(prev => prev.map(n => n.id === id ? { ...n, read_at: new Date().toISOString() } : n));
            setIsOpen(false);
            if (url) {
                if (url.startsWith('http://') || url.startsWith('https://')) {
                    window.location.href = url;
                } else {
                    router.visit(url);
                }
            }
        } catch (err) {
            console.error("Failed to mark as read", err);
        }
    };

    const markAllAsRead = async () => {
        try {
            await axios.post('/api/notifications/mark-all-read');
            setUnreadCount(0);
            setNotifications(prev => prev.map(n => ({ ...n, read_at: new Date().toISOString() })));
        } catch (err) {
            console.error("Failed to mark all as read", err);
        }
    };

    return (
        <div className="relative">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="relative p-2 text-gray-500 hover:text-gray-700 transition-colors focus:outline-none rounded-full hover:bg-gray-100"
            >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                </svg>
                {unreadCount > 0 && (
                    <motion.span 
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="absolute top-1 right-1 flex items-center justify-center w-4 h-4 text-[10px] font-bold text-white bg-red-500 rounded-full"
                    >
                        {unreadCount}
                    </motion.span>
                )}
            </button>

            <AnimatePresence>
                {isOpen && (
                    <>
                        <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
                        <motion.div
                            initial={{ opacity: 0, y: 10, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 10, scale: 0.95 }}
                            transition={{ duration: 0.15 }}
                            className="fixed left-1/2 -translate-x-1/2 top-[70px] z-[60] w-[92vw] max-w-sm sm:absolute sm:top-auto sm:left-auto sm:right-0 sm:translate-x-0 sm:mt-2 origin-top sm:origin-top-right bg-white rounded-2xl shadow-xl ring-1 ring-black ring-opacity-5 overflow-hidden border border-gray-100"
                        >
                            <div className="flex items-center justify-between px-4 py-3 bg-gray-50 border-b border-gray-100">
                                <h3 className="text-sm font-bold text-gray-900">Notifications</h3>
                                {unreadCount > 0 && (
                                    <button 
                                        onClick={markAllAsRead}
                                        className="text-[12px] font-semibold text-violet-600 hover:text-violet-800 transition-colors"
                                    >
                                        Mark all as read
                                    </button>
                                )}
                            </div>

                            <div className="max-h-[60vh] overflow-y-auto">
                                {notifications.length === 0 ? (
                                    <div className="p-6 text-center text-sm text-gray-500">
                                        You have no notifications yet.
                                    </div>
                                ) : (
                                    <div className="divide-y divide-gray-100">
                                        {notifications.map((notification) => {
                                            const displayName = notification.data?.updater_name || notification.data?.title || 'System';
                                            const initialChar = (displayName ? displayName.charAt(0) : 'S').toUpperCase();

                                            return (
                                                <button
                                                    key={notification.id}
                                                    onClick={() => markAsRead(notification.id, notification.data?.action_url)}
                                                    className={`w-full text-left flex items-start gap-3 p-4 transition-colors hover:bg-gray-50 ${!notification.read_at ? 'bg-violet-50/30' : ''}`}
                                                >
                                                    <div className="flex-shrink-0 relative">
                                                        {notification.data?.updater_avatar ? (
                                                            <img src={notification.data.updater_avatar} alt="Avatar" className="w-10 h-10 rounded-full object-cover" />
                                                        ) : (
                                                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-600 flex items-center justify-center text-white font-bold text-lg">
                                                                {initialChar}
                                                            </div>
                                                        )}
                                                        {!notification.read_at && (
                                                            <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full border-2 border-white" />
                                                        )}
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <p className={`text-sm ${!notification.read_at ? 'font-bold text-gray-900' : 'font-medium text-gray-600'}`}>
                                                            {notification.data?.message || notification.data?.title || 'New notification'}
                                                        </p>
                                                        <p className="text-xs text-gray-400 mt-1">
                                                            {new Date(notification.created_at).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                                        </p>
                                                    </div>
                                                </button>
                                            );
                                        })}
                                    </div>
                                )}
                                
                                {nextPageUrl && (
                                    <div className="p-3 bg-gray-50 border-t border-gray-100">
                                        <button 
                                            onClick={() => fetchNotifications(nextPageUrl)}
                                            disabled={loading}
                                            className="w-full py-2 text-sm font-semibold text-violet-600 bg-violet-100 rounded-lg hover:bg-violet-200 transition-colors disabled:opacity-50"
                                        >
                                            {loading ? 'Loading...' : 'Load More'}
                                        </button>
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </div>
    );
}
