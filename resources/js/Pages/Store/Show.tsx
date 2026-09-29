import { Head, Link } from '@inertiajs/react';
import { useState, useMemo, useEffect, useCallback } from 'react';
import axios from 'axios';
import { Star, CheckCircle, FileText, ShoppingCart, ShoppingBag, Target, Search, X, Sparkles, User, FolderOpen, Flame, Zap, Check, MessageSquare, SlidersHorizontal, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import PublicCardPromoModal from '@/Components/PublicCardPromoModal';
import NfcTapBadge from '@/Components/NfcTapBadge';

/* ─────────────────────────────────────────────
   Star helpers
───────────────────────────────────────────── */
function Stars({ rating, size = 16 }: { rating: number; size?: number }) {
    return (
        <span style={{ display: 'inline-flex', gap: '2px' }}>
            {[1, 2, 3, 4, 5].map(n => (
                <svg key={n} width={size} height={size} viewBox="0 0 24 24" fill={n <= Math.round(rating) ? '#f59e0b' : "none"} stroke="#f59e0b" strokeWidth="1.5">
                    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                </svg>
            ))}
        </span>
    );
}

function StarPicker({ value, onChange }: { value: number; onChange: (v: number) => void }) {
    const [hover, setHover] = useState(0);
    return (
        <span style={{ display: 'inline-flex', gap: '4px', cursor: 'pointer' }}>
            {[1, 2, 3, 4, 5].map(n => (
                <svg key={n} width={28} height={28} viewBox="0 0 24 24"
                    fill={(hover || value) >= n ? '#f59e0b' : 'none'}
                    stroke="#f59e0b" strokeWidth="1.5"
                    onMouseEnter={() => setHover(n)}
                    onMouseLeave={() => setHover(0)}
                    onClick={() => onChange(n)}
                    style={{ transition: 'fill 0.15s' }}
                >
                    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                </svg>
            ))}
        </span>
    );
}

/* ─────────────────────────────────────────────
   Review Section per product
───────────────────────────────────────────── */
function ReviewSection({ productId, username }: { productId: number; username: string }) {
    const [reviews, setReviews]           = useState<any[]>([]);
    const [page, setPage]                 = useState<any>(null);
    const [loading, setLoading]           = useState(false);
    const [showForm, setShowForm]         = useState(false);
    const [submitting, setSubmitting]     = useState(false);
    const [success, setSuccess]           = useState(false);
    const [formErr, setFormErr]           = useState('');
    const [form, setForm]                 = useState({ reviewer_name: '', reviewer_email: '', rating: 0, comment: '' });

    const load = useCallback(async () => {
        setLoading(true);
        try {
            const res = await axios.get(`/p/${username}/store/reviews/${productId}`);
            setReviews(res.data.data);
            setPage(res.data);
        } finally {
            setLoading(false);
        }
    }, [username, productId]);

    useEffect(() => { load(); }, [load]);

    const submit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!form.rating) { setFormErr('Please pick a star rating.'); return; }
        setSubmitting(true); setFormErr('');
        try {
            const res = await axios.post(`/p/${username}/store/reviews/${productId}`, form);
            setReviews(prev => [res.data.review, ...prev]);
            setSuccess(true);
            setShowForm(false);
            setForm({ reviewer_name: '', reviewer_email: '', rating: 0, comment: '' });
        } catch (err: any) {
            setFormErr(err?.response?.data?.message || 'Could not submit. Try again.');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div style={{ marginTop: '24px', borderTop: '1px solid rgba(255,255,255,0.07)', paddingTop: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <span style={{ fontWeight: 800, fontSize: '14px', color: 'rgba(255,255,255,0.7)', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
                    Reviews {page ? `(${page.total})` : ''}
                </span>
                {!showForm && (
                    <button onClick={() => { setShowForm(true); setSuccess(false); }}
                        style={{ background: 'rgba(124,58,237,0.2)', border: '1px solid rgba(124,58,237,0.4)', color: '#a78bfa', padding: '6px 14px', borderRadius: '99px', fontSize: '12px', fontWeight: 700, cursor: "pointer" }}>
                        <Star className="inline-block w-5 h-5 mr-1 align-text-bottom" /> Write a Review
                    </button>
                )}
            </div>

            {success && (
                <div style={{ background: 'rgba(5,150,105,0.1)', border: '1px solid rgba(5,150,105,0.3)', color: '#34d399', padding: '10px 14px', borderRadius: '12px', fontSize: '13px', fontWeight: 600, marginBottom: '16px' }}>
                    ✓ Thanks for your review!
                </div>
            )}

            {/* Review Form */}
            {showForm && (
                <form onSubmit={submit} style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px', padding: '20px', marginBottom: '20px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        <label style={{ fontSize: '12px', fontWeight: 700, color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Your Rating *</label>
                        <StarPicker value={form.rating} onChange={v => setForm(f => ({ ...f, rating: v }))} />
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                            <label style={{ fontSize: '12px', fontWeight: 700, color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Name *</label>
                            <input required value={form.reviewer_name} onChange={e => setForm(f => ({ ...f, reviewer_name: e.target.value }))}
                                placeholder="Your name"
                                style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px', padding: '10px 14px', color: 'white', fontSize: '14px', outline: 'none', width: '100%', boxSizing: 'border-box' }} />
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                            <label style={{ fontSize: '12px', fontWeight: 700, color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Email *</label>
                            <input required type="email" value={form.reviewer_email} onChange={e => setForm(f => ({ ...f, reviewer_email: e.target.value }))}
                                placeholder="your@email.com"
                                style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px', padding: '10px 14px', color: 'white', fontSize: '14px', outline: 'none', width: '100%', boxSizing: 'border-box' }} />
                        </div>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        <label style={{ fontSize: '12px', fontWeight: 700, color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Comment</label>
                        <textarea value={form.comment} onChange={e => setForm(f => ({ ...f, comment: e.target.value }))}
                            placeholder="Share your experience..."
                            rows={3}
                            style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px', padding: '10px 14px', color: 'white', fontSize: '14px', outline: 'none', width: '100%', boxSizing: 'border-box', resize: 'vertical' }} />
                    </div>
                    {formErr && <div style={{ color: '#f87171', fontSize: '13px' }}>{formErr}</div>}
                    <div style={{ display: 'flex', gap: '10px' }}>
                        <button type="submit" disabled={submitting}
                            style={{ flex: 1, background: 'linear-gradient(135deg, #D4AF5A, #A98225)', color: 'white', border: 'none', padding: '12px', borderRadius: '12px', fontWeight: 700, fontSize: '14px', cursor: submitting ? 'not-allowed' : 'pointer', opacity: submitting ? 0.7 : 1 }}>
                            {submitting ? 'Submitting…' : '⭐ Submit Review'}
                        </button>
                        <button type="button" onClick={() => setShowForm(false)}
                            style={{ background: 'rgba(255,255,255,0.05)', color: 'rgba(255,255,255,0.5)', border: '1px solid rgba(255,255,255,0.1)', padding: '12px 16px', borderRadius: '12px', fontWeight: 700, fontSize: '13px', cursor: 'pointer' }}>
                            Cancel
                        </button>
                    </div>
                </form>
            )}

            {/* Reviews list */}
            {loading ? (
                <div style={{ textAlign: 'center', color: 'rgba(255,255,255,0.3)', padding: '20px', fontSize: '13px' }}>Loading reviews…</div>
            ) : reviews.length === 0 ? (
                <div style={{ textAlign: 'center', color: 'rgba(255,255,255,0.25)', padding: '16px', fontSize: '13px' }}>No reviews yet. Be the first!</div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                    {reviews.map((r: any) => (
                        <div key={r.id} style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '14px', padding: '14px 16px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '6px' }}>
                                <div>
                                    <span style={{ fontWeight: 700, fontSize: '14px', color: 'rgba(255,255,255,0.9)' }}>{r.reviewer_name}</span>
                                    <div style={{ marginTop: '4px' }}><Stars rating={r.rating} size={13} /></div>
                                </div>
                                <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.3)' }}>
                                    {new Date(r.created_at).toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' })}
                                </span>
                            </div>
                            {r.comment && <p style={{ margin: 0, fontSize: '13px', color: 'rgba(255,255,255,0.6)', lineHeight: 1.6 }}>{r.comment}</p>}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

/* ─────────────────────────────────────────────
   Lightbox
───────────────────────────────────────────── */
function Lightbox({ src, onClose }: { src: string; onClose: () => void }) {
    useEffect(() => {
        const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
        document.addEventListener('keydown', handler);
        return () => document.removeEventListener('keydown', handler);
    }, [onClose]);

    return (
        <div onClick={onClose}
            style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.92)', backdropFilter: 'blur(12px)', zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
            <button onClick={onClose}
                style={{ position: 'absolute', top: '20px', right: '20px', background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)', color: 'white', width: '40px', height: '40px', borderRadius: '50%', fontSize: '20px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 201 }}>
                ✕
            </button>
            <img src={src} alt="Full view" onClick={e => e.stopPropagation()}
                style={{ maxWidth: '100%', maxHeight: '90vh', borderRadius: '16px', objectFit: 'contain', boxShadow: '0 40px 80px rgba(0,0,0,0.6)' }} />
        </div>
    );
}

/* ─────────────────────────────────────────────
   Quote Request Modal
───────────────────────────────────────────── */
function QuoteModal({ product, username, onClose }: { product: any; username: string; onClose: () => void }) {
    const [form, setForm]         = useState({ customer_name: '', customer_email: '', customer_phone: '', requirements: '', quantity_or_budget: '' });
    const [submitting, setSubmitting] = useState(false);
    const [success, setSuccess]   = useState(false);
    const [error, setError]       = useState('');

    useEffect(() => {
        const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
        document.addEventListener('keydown', handler);
        return () => document.removeEventListener('keydown', handler);
    }, [onClose]);

    const submit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true); setError('');
        try {
            await axios.post(`/p/${username}/store/quote/${product.id}`, form);
            setSuccess(true);
        } catch (err: any) {
            const errors = err?.response?.data?.errors;
            if (errors) {
                setError(Object.values(errors).flat().join(' '));
            } else {
                setError(err?.response?.data?.message || 'Could not submit. Please try again.');
            }
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div onClick={onClose}
            style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(10px)', zIndex: 200, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', padding: '0' }}>
            <div onClick={e => e.stopPropagation()}
                style={{ background: '#0f111a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '28px 28px 0 0', width: '100%', maxWidth: '520px', padding: '32px 28px 40px', maxHeight: '92vh', overflowY: 'auto', boxShadow: '0 -24px 60px rgba(0,0,0,0.4)' }}>

                {success ? (
                    <div style={{ textAlign: 'center', padding: '20px 0' }}>
                        <div style={{ fontSize: '52px', marginBottom: "16px" }}><CheckCircle className="inline-block w-5 h-5 mr-1 align-text-bottom" /></div>
                        <h2 style={{ fontWeight: 900, fontSize: "22px', margin: '0 0 10px" }}>Quote Sent!</h2>
                        <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '15px', margin: '0 0 28px', lineHeight: 1.6 }}>
                            Your request for <strong style={{ color: 'white' }}>{product.name}</strong> has been sent to the seller. They'll get back to you via email.
                        </p>
                        <button onClick={onClose}
                            style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)', color: 'white', padding: '12px 28px', borderRadius: '12px', fontWeight: 700, cursor: 'pointer', fontSize: '14px' }}>
                            Close
                        </button>
                    </div>
                ) : (
                    <>
                        {/* Header */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' }}>
                            <div>
                                <div style={{ fontSize: '11px', fontWeight: 700, color: '#a78bfa', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '6px' }}>Request a Quote</div>
                                <h2 style={{ fontWeight: 900, fontSize: '20px', margin: 0, lineHeight: 1.3 }}>{product.name}</h2>
                                {product.service_delivery && (
                                    <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)', marginTop: '4px' }}>⏱ {product.service_delivery}</div>
                                )}
                            </div>
                            <button onClick={onClose} style={{ background: 'rgba(255,255,255,0.07)', border: 'none', color: 'white', width: '36px', height: '36px', borderRadius: '50%', fontSize: '18px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>✕</button>
                        </div>

                        <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                            {/* Name + Email */}
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))', gap: '12px' }}>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                    <label style={{ fontSize: '11px', fontWeight: 700, color: 'rgba(255,255,255,0.45)', textTransform: 'uppercase', letterSpacing: '0.07em' }}>Your Name *</label>
                                    <input required value={form.customer_name} onChange={e => setForm(f => ({ ...f, customer_name: e.target.value }))}
                                        placeholder="Juan Dela Cruz"
                                        style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', padding: '11px 14px', color: 'white', fontSize: '14px', outline: 'none', width: '100%', boxSizing: 'border-box' }} />
                                </div>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                    <label style={{ fontSize: '11px', fontWeight: 700, color: 'rgba(255,255,255,0.45)', textTransform: 'uppercase', letterSpacing: '0.07em' }}>Email *</label>
                                    <input required type="email" value={form.customer_email} onChange={e => setForm(f => ({ ...f, customer_email: e.target.value }))}
                                        placeholder="you@example.com"
                                        style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', padding: '11px 14px', color: 'white', fontSize: '14px', outline: 'none', width: '100%', boxSizing: 'border-box' }} />
                                </div>
                            </div>

                            {/* Phone + Budget row */}
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))', gap: '12px' }}>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                    <label style={{ fontSize: '11px', fontWeight: 700, color: 'rgba(255,255,255,0.45)', textTransform: 'uppercase', letterSpacing: '0.07em' }}>Phone</label>
                                    <input value={form.customer_phone} onChange={e => setForm(f => ({ ...f, customer_phone: e.target.value }))}
                                        placeholder="+63 9XX XXX XXXX"
                                        style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', padding: '11px 14px', color: 'white', fontSize: '14px', outline: 'none', width: '100%', boxSizing: 'border-box' }} />
                                </div>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                    <label style={{ fontSize: '11px', fontWeight: 700, color: 'rgba(255,255,255,0.45)', textTransform: 'uppercase', letterSpacing: '0.07em' }}>Qty / Budget</label>
                                    <input value={form.quantity_or_budget} onChange={e => setForm(f => ({ ...f, quantity_or_budget: e.target.value }))}
                                        placeholder="e.g. 2 units, ~₱5,000"
                                        style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', padding: '11px 14px', color: 'white', fontSize: '14px', outline: 'none', width: '100%', boxSizing: 'border-box' }} />
                                </div>
                            </div>

                            {/* Requirements */}
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                <label style={{ fontSize: '11px', fontWeight: 700, color: 'rgba(255,255,255,0.45)', textTransform: 'uppercase', letterSpacing: '0.07em' }}>What do you need? *</label>
                                <textarea required value={form.requirements} onChange={e => setForm(f => ({ ...f, requirements: e.target.value }))}
                                    placeholder="Describe your requirements, specifications, timeline, or any special requests…"
                                    rows={4}
                                    style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', padding: '11px 14px', color: 'white', fontSize: '14px', outline: 'none', width: '100%', boxSizing: 'border-box', resize: 'vertical', lineHeight: 1.6 }} />
                            </div>

                            {error && (
                                <div style={{ background: 'rgba(248,113,113,0.1)', border: '1px solid rgba(248,113,113,0.3)', color: '#f87171', padding: '10px 14px', borderRadius: '10px', fontSize: '13px' }}>
                                    {error}
                                </div>
                            )}

                            <button type="submit" disabled={submitting}
                                style={{ background: 'linear-gradient(135deg, #D4AF5A, #A98225)', color: 'white', border: 'none', padding: '15px', borderRadius: '14px', fontWeight: 800, fontSize: '15px', cursor: submitting ? 'not-allowed' : 'pointer', opacity: submitting ? 0.7 : 1, transition: 'all 0.2s', marginTop: '4px' }}>
                                {submitting ? "Sending…" : <><FileText className="inline-block w-5 h-5 mr-1 align-text-bottom" /> Send Quote Request</>}
                            </button>
                        </form>
                    </>
                )}
            </div>
        </div>
    );
}

/* ─────────────────────────────────────────────
   Report Issue Modal
───────────────────────────────────────────── */
function ReportIssueModal({ product, username, onClose }: { product?: any; username: string; onClose: () => void }) {
    const [form, setForm] = useState({
        reporter_name: '',
        reporter_email: '',
        reason: 'Defective Product / Service',
        details: '',
    });
    const [submitting, setSubmitting] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        setError('');
        try {
            await axios.post(`/p/${username}/store/report`, {
                ...form,
                product_id: product?.id || null,
            });
            setSuccess(true);
        } catch (err: any) {
            setError(err?.response?.data?.message || 'Could not submit report. Please try again.');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(10px)', zIndex: 220, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
            <div onClick={e => e.stopPropagation()} style={{ background: '#0f111a', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '24px', width: '100%', maxWidth: '480px', padding: '32px', position: 'relative', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.7)' }}>
                <button onClick={onClose} style={{ position: 'absolute', top: '16px', right: '16px', background: 'rgba(255,255,255,0.1)', border: 'none', color: 'white', width: '32px', height: '32px', borderRadius: '50%', fontSize: '16px', cursor: 'pointer' }}>✕</button>

                {success ? (
                    <div style={{ textAlign: 'center', padding: '20px 0' }}>
                        <div style={{ fontSize: '48px', color: '#10b981', marginBottom: '12px' }}>✓</div>
                        <h3 style={{ fontSize: '20px', fontWeight: 900, color: 'white', margin: '0 0 8px' }}>Report Submitted</h3>
                        <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '14px', lineHeight: 1.5, margin: '0 0 24px' }}>
                            Thank you for letting us know. Your report has been dispatched to store management and system admins for investigation.
                        </p>
                        <button onClick={onClose} style={{ background: 'rgba(255,255,255,0.1)', color: 'white', border: 'none', padding: '12px 24px', borderRadius: '10px', fontWeight: 700, cursor: 'pointer' }}>
                            Close
                        </button>
                    </div>
                ) : (
                    <>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
                            <span style={{ fontSize: '20px' }}>🚩</span>
                            <div>
                                <h3 style={{ fontSize: '18px', fontWeight: 900, color: 'white', margin: 0 }}>Report Issue</h3>
                                <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)', margin: 0 }}>
                                    {product ? `Item: ${product.name}` : 'Store Management Issue'}
                                </p>
                            </div>
                        </div>

                        {error && <div style={{ background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.3)', color: '#f87171', padding: '10px', borderRadius: '10px', fontSize: '13px', marginBottom: '16px' }}>{error}</div>}

                        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                            <div>
                                <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', marginBottom: '4px' }}>Reason for Report</label>
                                <select value={form.reason} onChange={e => setForm(f => ({ ...f, reason: e.target.value }))} style={{ width: '100%', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '10px', padding: '10px 12px', color: 'white', fontSize: '13px', outline: 'none' }}>
                                    <option value="Defective Product / Service" style={{ background: '#0f111a' }}>Defective Product / Service</option>
                                    <option value="Inaccurate Information / Specs" style={{ background: '#0f111a' }}>Inaccurate Information / Specs</option>
                                    <option value="Prohibited or Counterfeit Item" style={{ background: '#0f111a' }}>Prohibited or Counterfeit Item</option>
                                    <option value="Scam or Fraudulent Activity" style={{ background: '#0f111a' }}>Scam or Fraudulent Activity</option>
                                    <option value="Other Issue" style={{ background: '#0f111a' }}>Other Issue</option>
                                </select>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                                <div>
                                    <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', marginBottom: '4px' }}>Your Name *</label>
                                    <input required type="text" value={form.reporter_name} onChange={e => setForm(f => ({ ...f, reporter_name: e.target.value }))} placeholder="Name" style={{ width: '100%', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '10px', padding: '10px', color: 'white', fontSize: '13px', outline: 'none', boxSizing: 'border-box' }} />
                                </div>
                                <div>
                                    <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', marginBottom: '4px' }}>Your Email *</label>
                                    <input required type="email" value={form.reporter_email} onChange={e => setForm(f => ({ ...f, reporter_email: e.target.value }))} placeholder="Email" style={{ width: '100%', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '10px', padding: '10px', color: 'white', fontSize: '13px', outline: 'none', boxSizing: 'border-box' }} />
                                </div>
                            </div>

                            <div>
                                <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', marginBottom: '4px' }}>Describe the Issue *</label>
                                <textarea required rows={4} value={form.details} onChange={e => setForm(f => ({ ...f, details: e.target.value }))} placeholder="Provide details about what went wrong..." style={{ width: '100%', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '10px', padding: '10px', color: 'white', fontSize: '13px', outline: 'none', boxSizing: 'border-box', resize: 'vertical' }} />
                            </div>

                            <button type="submit" disabled={submitting} style={{ background: 'linear-gradient(135deg, #ef4444, #dc2626)', color: 'white', border: 'none', padding: '12px', borderRadius: '12px', fontWeight: 800, fontSize: '14px', cursor: 'pointer', marginTop: '6px', opacity: submitting ? 0.6 : 1 }}>
                                {submitting ? 'Submitting Report...' : 'Submit Issue Report'}
                            </button>
                        </form>
                    </>
                )}
            </div>
        </div>
    );
}

/* ─────────────────────────────────────────────
   Shopee Product Detail Modal
───────────────────────────────────────────── */
function ShopeeProductModal({ product, username, onClose, onAddToCart, onBuyNow, onQuote, onReport }: any) {
    const rawImages = typeof product.images === 'string'
        ? (function() { try { return JSON.parse(product.images); } catch { return []; } })()
        : product.images;
    const images: string[] = Array.isArray(rawImages) && rawImages.length > 0 
        ? rawImages 
        : (product.image_path ? [product.image_path] : []);

    const [activeImgIndex, setActiveImgIndex] = useState(0);
    const [quantity, setQuantity] = useState(1);
    const isService = product.listing_type === 'service';

    // ── Variant Selection ──────────────────────────────────────────────────────
    const rawAttributes = typeof product.attributes === 'string'
        ? (function() { try { return JSON.parse(product.attributes); } catch { return []; } })()
        : (product.attributes || []);
    
    const variantGroups: { name: string; options: string[] }[] = Array.isArray(rawAttributes)
        ? rawAttributes.map((g: any) => {
            const rawOpts = g?.options;
            let options: string[] = [];
            if (Array.isArray(rawOpts)) {
                options = rawOpts.map(o => String(o));
            } else if (typeof rawOpts === 'string') {
                options = rawOpts.split(',').map(s => s.trim()).filter(Boolean);
            }
            return {
                name: String(g?.name || ''),
                options: options,
            };
        }).filter(g => g.name && g.options.length > 0)
        : [];

    const rawCombinations = typeof product.variant_combinations === 'string'
        ? (function() { try { return JSON.parse(product.variant_combinations); } catch { return []; } })()
        : (product.variant_combinations || []);

    const variantCombinations: { combination: Record<string, string>; price: number; stock: number | null; sku?: string }[] = Array.isArray(rawCombinations)
        ? rawCombinations.map((c: any) => {
            let comboObj: Record<string, string> = {};
            if (typeof c?.combination === 'string') {
                try { comboObj = JSON.parse(c.combination); } catch { comboObj = {}; }
            } else if (c?.combination && typeof c.combination === 'object') {
                comboObj = c.combination;
            }
            return {
                combination: comboObj,
                price: Number(c?.price ?? 0),
                stock: c?.stock !== null && c?.stock !== undefined ? Number(c.stock) : null,
                sku: c?.sku ? String(c.sku) : undefined,
            };
        })
        : [];

    const hasVariants = variantGroups.length > 0 && variantCombinations.length > 0;

    const [selectedVariants, setSelectedVariants] = useState<Record<string, string>>({});

    // Find the matching combination for the current selection
    const matchedCombo = hasVariants
        ? variantCombinations.find(c => {
            const keys = Object.keys(c.combination);
            return keys.every(k => selectedVariants[k] === c.combination[k]);
        }) ?? null
        : null;

    const allVariantsSelected = hasVariants
        ? variantGroups.every(g => selectedVariants[g.name])
        : true;

    // Derive effective price and stock from the matched combination (or fall back to product)
    const effectivePrice = hasVariants && matchedCombo ? Number(matchedCombo.price) : Number(product.price);
    const effectiveStock = hasVariants && matchedCombo
        ? matchedCombo.stock
        : product.stock;

    const isOutOfStock = !isService && (
        allVariantsSelected
            ? effectiveStock === 0
            : false // don't show out-of-stock until all selected
    );
    // ─────────────────────────────────────────────────────────────────────────

    const avgRating = product.reviews_avg_rating ? Number(product.reviews_avg_rating) : 0;
    const reviewCount = product.reviews_count ?? 0;

    const currentImg = images[activeImgIndex] ? `/storage/${images[activeImgIndex]}` : null;

    useEffect(() => {
        const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
        document.addEventListener('keydown', handler);
        return () => document.removeEventListener('keydown', handler);
    }, [onClose]);

    return (
        <div
            onClick={onClose}
            style={{
                position: 'fixed',
                inset: 0,
                background: 'rgba(0,0,0,0.85)',
                backdropFilter: 'blur(10px)',
                zIndex: 180,
                display: 'flex',
                alignItems: 'flex-end',
                justifyContent: 'center',
                padding: 0,
            }}
            className="sm:items-center sm:p-4"
        >
            <motion.div
                initial={{ y: '100%', opacity: 0.5 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: '100%', opacity: 0 }}
                transition={{ type: 'spring', damping: 28, stiffness: 320 }}
                onClick={e => e.stopPropagation()}
                style={{
                    background: '#0b0f19',
                    border: '1px solid rgba(255,255,255,0.12)',
                    width: '100%',
                    maxWidth: '860px',
                    maxHeight: '92vh',
                    display: 'flex',
                    flexDirection: 'column',
                    boxShadow: '0 25px 60px -15px rgba(0,0,0,0.85)',
                    position: 'relative',
                    overflow: 'hidden',
                }}
                className="rounded-t-[28px] sm:rounded-[24px]"
            >
                {/* Mobile Drag Indicator Handle */}
                <div className="sm:hidden flex justify-center pt-3 pb-1 shrink-0">
                    <div style={{ width: '48px', height: '5px', borderRadius: '999px', background: 'rgba(255,255,255,0.25)' }} />
                </div>

                {/* Close Button */}
                <button
                    onClick={onClose}
                    style={{
                        position: 'absolute',
                        top: '16px',
                        right: '16px',
                        background: 'rgba(255,255,255,0.08)',
                        border: 'none',
                        color: 'white',
                        width: '32px',
                        height: '32px',
                        borderRadius: '50%',
                        fontSize: '16px',
                        cursor: 'pointer',
                        zIndex: 20,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                    }}
                >
                    ✕
                </button>

                {/* Mobile Sticky Quick-Header (Visible on small screens) */}
                <div className="sm:hidden p-4 border-b border-white/10 flex gap-3.5 items-center shrink-0 bg-[#0d1322]">
                    <div style={{ width: '64px', height: '64px', borderRadius: '12px', overflow: 'hidden', background: 'rgba(0,0,0,0.4)', flexShrink: 0, border: '1px solid rgba(255,255,255,0.1)' }}>
                        {currentImg ? (
                            <img src={currentImg} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        ) : (
                            <div className="w-full h-full flex items-center justify-center text-emerald-400">
                                {isService ? <Target className="w-6 h-6" /> : <ShoppingBag className="w-6 h-6" />}
                            </div>
                        )}
                    </div>
                    <div className="min-w-0 flex-1 pr-6">
                        <div style={{ fontSize: '18px', fontWeight: 900, color: '#10b981', lineHeight: 1.2 }}>
                            {product.is_price_variable
                                ? 'Custom Quote'
                                : hasVariants && !allVariantsSelected
                                    ? (() => {
                                        const prices = (product.variant_combinations || []).map((c: any) => Number(c.price));
                                        const min = Math.min(...prices), max = Math.max(...prices);
                                        return min === max ? `₱${min.toLocaleString()}` : `₱${min.toLocaleString()} – ₱${max.toLocaleString()}`;
                                    })()
                                    : `₱${effectivePrice.toLocaleString()}`}
                        </div>
                        <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.5)', marginTop: '2px' }}>
                            {!isService && product.stock !== null ? (
                                isOutOfStock ? (
                                    <span style={{ color: '#f87171', fontWeight: 700 }}>Out of Stock</span>
                                ) : effectiveStock !== null && effectiveStock <= 5 ? (
                                    <span style={{ color: '#fbbf24', fontWeight: 700 }}>🔥 Only {effectiveStock} left!</span>
                                ) : (
                                    <span>Stock: {effectiveStock} available</span>
                                )
                            ) : (
                                <span>⭐ {avgRating > 0 ? avgRating.toFixed(1) : '5.0'} ({reviewCount} reviews)</span>
                            )}
                        </div>
                        {hasVariants && (
                            <div style={{ fontSize: '11px', color: '#a78bfa', marginTop: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                {allVariantsSelected
                                    ? `Selected: ${Object.values(selectedVariants).join(', ')}`
                                    : 'Please select variations'}
                            </div>
                        )}
                    </div>
                </div>

                {/* Main Scrollable Content */}
                <div style={{ flex: 1, overflowY: 'auto', padding: '24px 20px' }} className="sm:p-8">
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px' }}>
                        {/* Left Column: Gallery Slider (On Desktop & Tablet) */}
                        <div>
                            <div style={{ position: 'relative', borderRadius: '16px', overflow: 'hidden', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.08)', marginBottom: '12px', height: '260px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                {currentImg ? (
                                    <img src={currentImg} alt={product.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                ) : (
                                    <div style={{ fontSize: '48px', opacity: 0.3 }}>{isService ? <Target className="w-12 h-12" /> : <ShoppingBag className="w-12 h-12" />}</div>
                                )}
                                <span style={{ position: 'absolute', top: '12px', left: '12px', background: isService ? 'linear-gradient(135deg, #D4AF5A, #A98225)' : 'linear-gradient(135deg, #10b981, #059669)', color: 'white', fontWeight: 900, fontSize: '10px', textTransform: 'uppercase', padding: '4px 10px', borderRadius: '4px', letterSpacing: '0.05em' }}>
                                    {isService ? 'Service' : 'Official Listing'}
                                </span>
                            </div>

                            {/* Thumbnail Bar */}
                            {images.length > 1 && (
                                <div style={{ display: 'flex', gap: '10px', overflowX: 'auto', paddingBottom: '4px' }}>
                                    {images.map((img: string, idx: number) => (
                                        <div
                                            key={idx}
                                            onClick={() => setActiveImgIndex(idx)}
                                            onMouseEnter={() => setActiveImgIndex(idx)}
                                            style={{ width: '60px', height: '60px', borderRadius: '10px', overflow: 'hidden', cursor: 'pointer', border: activeImgIndex === idx ? '2px solid #10b981' : '1px solid rgba(255,255,255,0.1)', opacity: activeImgIndex === idx ? 1 : 0.6, transition: 'all 0.15s', flexShrink: 0 }}
                                        >
                                            <img src={`/storage/${img}`} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Right Column: Title, Rating, Price Banner, Variants & Quantity */}
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                            <div style={{ fontSize: '11px', fontWeight: 800, color: '#10b981', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '4px' }}>
                                {isService ? 'Professional Service' : 'Official Product'}
                            </div>
                            <h2 style={{ fontSize: '20px', fontWeight: 900, margin: '0 0 10px', lineHeight: 1.3 }}>{product.name}</h2>

                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px', flexWrap: 'wrap' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.3)', color: '#10b981', padding: '2px 8px', borderRadius: '6px', fontSize: '12px', fontWeight: 800 }}>
                                    <span>⭐ {avgRating > 0 ? avgRating.toFixed(1) : '5.0'}</span>
                                </div>
                                <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)' }}>| {reviewCount} Ratings</span>
                                {!isService && product.stock !== null && (
                                    <span style={{ fontSize: '12px', color: (effectiveStock ?? 1) > 0 ? (effectiveStock <= 5 ? '#fbbf24' : '#34d399') : '#f87171', fontWeight: 700 }}>
                                        | {allVariantsSelected
                                            ? ((effectiveStock ?? 1) > 0 ? (effectiveStock <= 5 ? `🔥 Only ${effectiveStock} left!` : `${effectiveStock} in stock`) : 'Out of Stock')
                                            : 'Select variation'}
                                    </span>
                                )}
                            </div>

                            {/* Desktop/Tablet Price Banner */}
                            <div className="hidden sm:block" style={{ background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.2)', padding: '14px 18px', borderRadius: '16px', marginBottom: '16px' }}>
                                <div style={{ fontSize: '11px', textTransform: 'uppercase', color: 'rgba(255,255,255,0.4)', fontWeight: 700, letterSpacing: '0.08em', marginBottom: '4px' }}>
                                    {product.is_price_variable ? 'Price Quote' : (hasVariants && !allVariantsSelected ? 'Price Range' : 'Price')}
                                </div>
                                <div style={{ fontSize: '26px', fontWeight: 900, color: '#10b981' }}>
                                    {product.is_price_variable
                                        ? 'Custom Quote'
                                        : hasVariants && !allVariantsSelected
                                            ? (() => {
                                                const prices = (product.variant_combinations || []).map((c: any) => Number(c.price));
                                                const min = Math.min(...prices), max = Math.max(...prices);
                                                return min === max ? `₱${min.toLocaleString()}` : `₱${min.toLocaleString()} – ₱${max.toLocaleString()}`;
                                            })()
                                            : `₱${effectivePrice.toLocaleString()}`}
                                </div>
                                {isService && product.service_delivery && (
                                    <div style={{ fontSize: '12px', color: '#a78bfa', marginTop: '4px', fontWeight: 600 }}>⏱ Turnaround: {product.service_delivery}</div>
                                )}
                            </div>

                            {/* Variant Picker Matrix */}
                            {hasVariants && (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '18px' }}>
                                    {variantGroups.map(group => (
                                        <div key={group.name}>
                                            <div style={{ fontSize: '11px', fontWeight: 800, color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '8px' }}>
                                                {group.name}:
                                                {selectedVariants[group.name] && (
                                                    <span style={{ color: '#a78bfa', marginLeft: '6px', textTransform: 'none', letterSpacing: 0, fontWeight: 700 }}>{selectedVariants[group.name]}</span>
                                                )}
                                            </div>
                                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                                                {group.options.filter(o => o.trim()).map(opt => {
                                                    const isSelected = selectedVariants[group.name] === opt;
                                                    const isAvailable = variantCombinations.some(c => {
                                                        const testSelection = { ...selectedVariants, [group.name]: opt };
                                                        return Object.keys(c.combination).every(k =>
                                                            !testSelection[k] || testSelection[k] === c.combination[k]
                                                        ) && (c.stock === null || c.stock > 0);
                                                    });
                                                    return (
                                                        <button
                                                            key={opt}
                                                            type="button"
                                                            disabled={!isAvailable}
                                                            onClick={() => setSelectedVariants(prev => ({ ...prev, [group.name]: opt }))}
                                                            style={{
                                                                padding: '6px 16px',
                                                                borderRadius: '99px',
                                                                fontSize: '12px',
                                                                fontWeight: 700,
                                                                cursor: isAvailable ? 'pointer' : 'not-allowed',
                                                                opacity: isAvailable ? 1 : 0.35,
                                                                textDecoration: !isAvailable ? 'line-through' : 'none',
                                                                border: isSelected ? '2px solid #a78bfa' : '1px solid rgba(255,255,255,0.15)',
                                                                background: isSelected ? 'rgba(124,58,237,0.25)' : 'rgba(255,255,255,0.05)',
                                                                color: isSelected ? '#c4b5fd' : 'rgba(255,255,255,0.8)',
                                                                boxShadow: isSelected ? '0 0 14px rgba(124,58,237,0.35)' : 'none',
                                                                transition: 'all 0.15s ease',
                                                            }}
                                                        >
                                                            {opt}
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    ))}
                                    {!allVariantsSelected && (
                                        <p style={{ fontSize: '11px', color: '#f59e0b', margin: 0, fontWeight: 700 }}>
                                            ⚠ Select all variation options above to unlock Buy Now & Add to Cart.
                                        </p>
                                    )}
                                </div>
                            )}

                            {/* Description & Service Deliverable Details */}
                            {isService && (
                                <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '12px', padding: '10px 14px', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <Clock className="w-4 h-4 text-purple-400 shrink-0" />
                                    <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.7)' }}>
                                        Estimated turnaround: <strong className="text-white">{product.service_delivery || 'Standard Project Timeline'}</strong>
                                    </span>
                                </div>
                            )}

                            <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '13px', lineHeight: 1.5, margin: '0 0 16px' }}>{product.description}</p>

                            {/* Quantity Counter */}
                            {!product.is_price_variable && !isOutOfStock && allVariantsSelected && (
                                <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '16px' }}>
                                    <span style={{ fontSize: '12px', fontWeight: 700, color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase' }}>Quantity:</span>
                                    <div style={{ display: 'flex', alignItems: 'center', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '10px', overflow: 'hidden', background: 'rgba(255,255,255,0.05)' }}>
                                        <button type="button" onClick={() => setQuantity(q => Math.max(1, q - 1))} style={{ background: 'transparent', border: 'none', color: 'white', width: '34px', height: '34px', fontSize: '16px', fontWeight: 700, cursor: 'pointer' }}>-</button>
                                        <span style={{ width: '38px', textAlign: 'center', fontWeight: 800, fontSize: '13px' }}>{quantity}</span>
                                        <button type="button" onClick={() => setQuantity(q => (effectiveStock !== null && q >= effectiveStock) ? q : q + 1)} style={{ background: 'transparent', border: 'none', color: 'white', width: '34px', height: '34px', fontSize: '16px', fontWeight: 700, cursor: 'pointer' }}>+</button>
                                    </div>
                                    {effectiveStock !== null && (
                                        <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)' }}>({effectiveStock} available)</span>
                                    )}
                                </div>
                            )}

                            {/* Report Item Issue Trigger */}
                            <div style={{ marginTop: 'auto', paddingTop: '8px' }}>
                                <button
                                    type="button"
                                    onClick={() => { onClose(); onReport(product); }}
                                    style={{ background: 'transparent', border: 'none', color: 'rgba(255,255,255,0.35)', fontSize: '11px', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
                                >
                                    <span>🚩</span> Report Item Issue
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Integrated Reviews Section */}
                    <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', marginTop: '28px', paddingTop: '20px' }}>
                        <ReviewSection productId={product.id} username={username} />
                    </div>
                </div>

                {/* Sticky Bottom Action Bar */}
                <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', background: 'rgba(10,14,24,0.95)', backdropFilter: 'blur(16px)', padding: '14px 20px', display: 'flex', alignItems: 'center', gap: '12px', zIndex: 10 }}>
                    {product.is_price_variable ? (
                        <button
                            type="button"
                            onClick={() => { onClose(); onQuote(product); }}
                            style={{ flex: 1, background: 'linear-gradient(135deg, #D4AF5A, #A98225)', color: 'white', border: 'none', padding: '14px', borderRadius: '14px', fontWeight: 800, fontSize: '14px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', boxShadow: '0 8px 24px rgba(124,58,237,0.3)' }}
                        >
                            <FileText className="w-5 h-5" /> Request Custom Quote
                        </button>
                    ) : (
                        <>
                            {/* Inquire / Chat Icon Button */}
                            <button
                                type="button"
                                onClick={() => {
                                    window.location.href = `/dashboard/chat?contact=${username}`;
                                }}
                                title="Chat with Seller"
                                style={{
                                    width: '46px',
                                    height: '46px',
                                    borderRadius: '12px',
                                    background: 'rgba(255,255,255,0.06)',
                                    border: '1px solid rgba(255,255,255,0.12)',
                                    color: 'rgba(255,255,255,0.8)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    cursor: 'pointer',
                                    flexShrink: 0,
                                }}
                            >
                                <MessageSquare className="w-5 h-5 text-emerald-400" />
                            </button>

                            {/* Add to Cart Button */}
                            <button
                                type="button"
                                disabled={isOutOfStock || !allVariantsSelected}
                                onClick={() => {
                                    onAddToCart({ ...product, selected_variants: selectedVariants, price: effectivePrice }, quantity);
                                    onClose();
                                }}
                                style={{
                                    flex: 1,
                                    background: 'rgba(16,185,129,0.12)',
                                    border: '1px solid rgba(16,185,129,0.5)',
                                    color: '#34d399',
                                    padding: '12px 16px',
                                    borderRadius: '12px',
                                    fontWeight: 800,
                                    fontSize: '13px',
                                    cursor: (isOutOfStock || !allVariantsSelected) ? 'not-allowed' : 'pointer',
                                    opacity: (isOutOfStock || !allVariantsSelected) ? 0.45 : 1,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    gap: '6px',
                                    transition: 'all 0.2s',
                                }}
                            >
                                <ShoppingCart className="w-4 h-4" /> Add to Cart
                            </button>

                            {/* Buy Now Button */}
                            <button
                                type="button"
                                disabled={isOutOfStock || !allVariantsSelected}
                                onClick={() => {
                                    onBuyNow({ ...product, selected_variants: selectedVariants, price: effectivePrice }, quantity);
                                }}
                                style={{
                                    flex: 1.2,
                                    background: 'linear-gradient(135deg, #10b981, #059669)',
                                    color: 'white',
                                    border: 'none',
                                    padding: '12px 18px',
                                    borderRadius: '12px',
                                    fontWeight: 800,
                                    fontSize: '13px',
                                    cursor: (isOutOfStock || !allVariantsSelected) ? 'not-allowed' : 'pointer',
                                    opacity: (isOutOfStock || !allVariantsSelected) ? 0.45 : 1,
                                    boxShadow: '0 8px 24px rgba(16,185,129,0.3)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    gap: '6px',
                                }}
                            >
                                <Zap className="w-4 h-4" />
                                {isOutOfStock ? 'Out of Stock' : !allVariantsSelected ? 'Select Variants' : `Buy Now (₱${(effectivePrice * quantity).toLocaleString()})`}
                            </button>
                        </>
                    )}
                </div>
            </motion.div>
        </div>
    );
}

/* ─────────────────────────────────────────────
   Main Store Page
───────────────────────────────────────────── */
export default function StoreShow({ profile }: any) {
    const products = profile.products || [];
    const [activeTab, setActiveTab]       = useState<'all' | 'products' | 'services' | 'in_stock' | 'top_rated'>('all');
    const [sortBy, setSortBy]             = useState<'default' | 'price_asc' | 'price_desc' | 'rating'>('default');
    const [searchQuery, setSearchQuery]   = useState('');
    const [cart, setCart]                 = useState<any[]>([]);
    const [isCartOpen, setIsCartOpen]     = useState(false);
    const [cartBouncing, setCartBouncing] = useState(false);
    const [toastMessage, setToastMessage] = useState<{ title: string; subtitle?: string } | null>(null);
    const [lightboxSrc, setLightboxSrc]   = useState<string | null>(null);
    const [expandedId, setExpandedId]     = useState<number | null>(null);
    const [quoteTarget, setQuoteTarget]   = useState<any | null>(null);
    const [reportTarget, setReportTarget] = useState<any | null>(null);
    const [isReportOpen, setIsReportOpen] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState<any | null>(null);
    const [promoOpen, setPromoOpen]       = useState(false);

    useEffect(() => {
        const saved = localStorage.getItem(`cart_${profile.username}`);
        if (saved) setCart(JSON.parse(saved));
    }, [profile.username]);

    useEffect(() => {
        localStorage.setItem(`cart_${profile.username}`, JSON.stringify(cart));
    }, [cart, profile.username]);

    useEffect(() => {
        if (!toastMessage) return;
        const timer = setTimeout(() => setToastMessage(null), 3500);
        return () => clearTimeout(timer);
    }, [toastMessage]);

    const addToCartWithQty = (product: any, qty: number = 1, openDrawer: boolean = false) => {
        setCart(prev => {
            const existing = prev.find(item => item.id === product.id);
            const currentQ = existing ? existing.quantity : 0;
            const newQ = currentQ + qty;

            if (product.stock !== null && newQ > product.stock) {
                setToastMessage({ title: 'Stock limit reached', subtitle: `Only ${product.stock} available in stock.` });
                return prev;
            }

            if (existing) {
                return prev.map(item => item.id === product.id ? { ...item, quantity: newQ } : item);
            }
            return [...prev, { ...product, quantity: qty }];
        });

        // Trigger cart bounce
        setCartBouncing(true);
        setTimeout(() => setCartBouncing(false), 800);

        // Show non-intrusive toast
        setToastMessage({
            title: `Added ${qty} × ${product.name}`,
            subtitle: 'Tap to view cart and checkout'
        });

        if (openDrawer) {
            setIsCartOpen(true);
        }
    };

    const buyNow = (product: any, qty: number = 1) => {
        addToCartWithQty(product, qty, false);
        window.location.href = `/p/${profile.username}/store/checkout`;
    };

    const addToCart = (product: any) => addToCartWithQty(product, 1, false);

    const removeFromCart = (id: number) => setCart(prev => prev.filter(item => item.id !== id));

    const updateQuantity = (id: number, delta: number) => {
        setCart(prev => prev.map(item => {
            if (item.id === id) {
                const newQ = item.quantity + delta;
                if (item.stock !== null && newQ > item.stock) {
                    setToastMessage({ title: 'Stock limit reached', subtitle: `Only ${item.stock} available in stock.` });
                    return item;
                }
                return newQ > 0 ? { ...item, quantity: newQ } : item;
            }
            return item;
        }));
    };

    const cartTotal = cart.reduce((sum, item) => sum + (Number(item.price) * item.quantity), 0);
    const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

    const filteredItems = useMemo(() => {
        let base = [...products];
        if (activeTab === 'products') {
            base = base.filter((p: any) => (p.listing_type || 'product') === 'product');
        } else if (activeTab === 'services') {
            base = base.filter((p: any) => p.listing_type === 'service');
        } else if (activeTab === 'in_stock') {
            base = base.filter((p: any) => p.listing_type === 'service' || (p.stock !== null && p.stock > 0));
        } else if (activeTab === 'top_rated') {
            base = base.filter((p: any) => (Number(p.reviews_avg_rating) || 0) >= 4);
        }

        if (searchQuery.trim()) {
            const q = searchQuery.trim().toLowerCase();
            base = base.filter((p: any) =>
                (p.name || '').toLowerCase().includes(q) ||
                (p.description || '').toLowerCase().includes(q)
            );
        }

        if (sortBy === 'price_asc') {
            base.sort((a: any, b: any) => Number(a.price) - Number(b.price));
        } else if (sortBy === 'price_desc') {
            base.sort((a: any, b: any) => Number(b.price) - Number(a.price));
        } else if (sortBy === 'rating') {
            base.sort((a: any, b: any) => (Number(b.reviews_avg_rating) || 0) - (Number(a.reviews_avg_rating) || 0));
        }

        return base;
    }, [products, activeTab, searchQuery, sortBy]);

    const initials = profile.name.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase();

    return (
        <>
            <Head title={`${profile.name} — Store & Services`} />
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;600;700;800;900&display=swap');
                * { font-family: 'Outfit', sans-serif; box-sizing: border-box; }
                body { background: #0D0D0F; color: white; margin: 0; }
                .mesh-bg {
                    background-color: #0D0D0F;
                    background-image:
                        radial-gradient(ellipse at 80% 20%, rgba(212,175,106,0.1) 0%, transparent 55%),
                        radial-gradient(ellipse at 20% 80%, rgba(212,175,90,0.12) 0%, transparent 55%);
                    min-height: 100vh; padding-bottom: 100px;
                }
                .btn-emerald { background: linear-gradient(135deg, #059669, #047857); transition: all 0.2s; color: white; border: none; font-weight: 700; cursor: pointer; }
                .btn-emerald:hover { filter: brightness(1.15); transform: translateY(-1px); }
                .btn-brand { background: linear-gradient(135deg, #D4AF5A, #A98225); transition: all 0.2s; color: white; border: 1px solid rgba(212,175,106,0.3); font-weight: 700; cursor: pointer; box-shadow: 0 4px 14px rgba(124,58,237,0.3); }
                .btn-brand:hover { filter: brightness(1.1); transform: translateY(-1px); }
                .btn-violet  { background: linear-gradient(135deg, #D4AF5A, #A98225); transition: all 0.2s; color: white; border: none; font-weight: 700; cursor: pointer; }
                .btn-violet:hover  { filter: brightness(1.15); transform: translateY(-1px); }
                .product-card { background: #1B1B1F; border: 1px solid #2A2A2F; border-radius: 20px; overflow: hidden; transition: all 0.25s; display: flex; flex-direction: column; cursor: pointer; position: relative; }
                .product-card:hover { border-color: rgba(212,175,106,0.5); transform: translateY(-4px); box-shadow: 0 16px 40px rgba(0,0,0,0.6); }
                .tab-btn { padding: 8px 18px; border-radius: 99px; font-size: 13px; font-weight: 700; cursor: pointer; transition: all 0.2s; border: 1px solid transparent; white-space: nowrap; display: inline-flex; align-items: center; gap: 4px; flex-shrink: 0; }
                .tab-btn.active { background: linear-gradient(135deg, #10b981, #059669); color: white; border-color: #10b981; box-shadow: 0 4px 14px rgba(16,185,129,0.3); }
                .tab-btn:not(.active) { background: rgba(255,255,255,0.06); color: rgba(255,255,255,0.65); border-color: rgba(255,255,255,0.08); }
                .tab-btn:not(.active):hover { color: white; background: rgba(255,255,255,0.12); border-color: rgba(255,255,255,0.2); }
                .category-scroll::-webkit-scrollbar { display: none; }
                .cart-drawer { position: fixed; top: 0; right: 0; bottom: 0; width: 100%; max-width: 400px; background: #0f111a; border-left: 1px solid rgba(255,255,255,0.1); z-index: 100; transform: translateX(100%); transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1); display: flex; flex-direction: column; }
                .cart-drawer.open { transform: translateX(0); }
                .cart-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.6); backdrop-filter: blur(4px); z-index: 99; opacity: 0; pointer-events: none; transition: opacity 0.3s; }
                .cart-overlay.open { opacity: 1; pointer-events: auto; }
                .img-zoom { transition: transform 0.3s ease; }
                .product-card:hover .img-zoom { transform: scale(1.05); }
                input::placeholder, textarea::placeholder { color: rgba(255,255,255,0.25); }
                input:focus, textarea:focus { border-color: rgba(16,185,129,0.5) !important; box-shadow: 0 0 0 3px rgba(16,185,129,0.15); }

                /* Floating Dock Navigation */
                .floating-dock {
                    position: fixed; bottom: 24px; left: 50%; transform: translateX(-50%);
                    background: rgba(15,23,42,0.85);
                    backdrop-filter: blur(24px); -webkit-backdrop-filter: blur(24px);
                    border: 1px solid rgba(255,255,255,0.1);
                    border-radius: 99px; padding: 6px; display: flex; gap: 4px; z-index: 90;
                    box-shadow: 0 20px 40px rgba(0,0,0,0.5);
                }
                .dock-item {
                    display: flex; align-items: center; justify-content: center; gap: 8px;
                    padding: 10px 20px; border-radius: 99px; font-size: 13px; font-weight: 700;
                    color: rgba(255,255,255,0.5);
                    cursor: pointer; transition: all 0.3s cubic-bezier(0.4,0,0.2,1);
                    position: relative; background: transparent; border: none;
                }
                .dock-item:hover { color: white; }
                .dock-item.active { color: white; }
                .dock-indicator {
                    position: absolute; inset: 0; border-radius: 99px; z-index: -1;
                    background: rgba(255,255,255,0.1);
                    box-shadow: inset 0 1px 1px rgba(255,255,255,0.1);
                }
            `}</style>

            {lightboxSrc && <Lightbox src={lightboxSrc} onClose={() => setLightboxSrc(null)} />}
            {quoteTarget && <QuoteModal product={quoteTarget} username={profile.username} onClose={() => setQuoteTarget(null)} />}
            <AnimatePresence>
                {selectedProduct && (
                    <ShopeeProductModal
                        product={selectedProduct}
                        username={profile.username}
                        onClose={() => setSelectedProduct(null)}
                        onAddToCart={addToCartWithQty}
                        onBuyNow={buyNow}
                        onQuote={setQuoteTarget}
                        onReport={(p: any) => setReportTarget(p)}
                    />
                )}
            </AnimatePresence>
            {(reportTarget || isReportOpen) && <ReportIssueModal product={reportTarget} username={profile.username} onClose={() => { setReportTarget(null); setIsReportOpen(false); }} />}

            <div className="mesh-bg">
                {/* Floating Top NFC Tap Badge */}
                <NfcTapBadge onOpenModal={() => setPromoOpen(true)} cardholderName={profile.name} theme="dark" />

                {/* ── PROFILE CONTEXT BAR ─────────────────── */}
                <div style={{ position: 'sticky', top: 0, zIndex: 50, background: 'rgba(3,7,18,0.92)', backdropFilter: 'blur(20px)', borderBottom: '1px solid rgba(255,255,255,0.07)', padding: '10px 20px' }}>
                    <div style={{ maxWidth: '720px', margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <Link href={`/p/${profile.username}`} style={{ display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none' }}>
                            <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'linear-gradient(135deg, #10b981, #059669)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: '13px', color: 'white', overflow: 'hidden', flexShrink: 0 }}>
                                {profile.avatar ? <img src={profile.avatar} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : initials}
                            </div>
                            <div>
                                <div style={{ fontWeight: 800, fontSize: '14px', color: 'white' }}>{profile.name}</div>
                                <div style={{ fontSize: '11px', color: '#10b981', fontWeight: 600 }}>← Back to Profile</div>
                            </div>
                        </Link>

                        <motion.button
                            animate={cartBouncing ? { scale: [1, 1.25, 0.95, 1], rotate: [0, -6, 6, 0] } : {}}
                            transition={{ duration: 0.4 }}
                            onClick={() => setIsCartOpen(true)}
                            style={{ background: 'rgba(16,185,129,0.15)', border: '1px solid rgba(16,185,129,0.3)', color: '#10b981', padding: '8px 16px', borderRadius: '99px', fontSize: '13px', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: "8px" }}
                        >
                            <ShoppingCart className="w-4 h-4" /> Cart
                            {cartCount > 0 && <span style={{ background: "#10b981", color: 'white', padding: '2px 6px', borderRadius: '99px', fontSize: '10px' }}>{cartCount}</span>}
                        </motion.button>
                    </div>
                </div>

                <div style={{ maxWidth: '720px', margin: '0 auto', padding: '40px 16px' }}>
                    {/* Header */}
                    <div style={{ textAlign: 'center', marginBottom: '32px' }}>
                        <h1 style={{ fontSize: 'clamp(1.8rem, 5vw, 2.8rem)', fontWeight: 900, margin: '0 0 8px', letterSpacing: '-0.02em' }}>Store & Services</h1>
                        <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '14px', margin: '0 0 16px' }}>Browse official listings from {profile.name.split(' ')[0]}</p>
                        
                        {/* Merchant Trust Bar */}
                        <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap', gap: '8px', padding: '6px 16px', borderRadius: '99px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', fontSize: '11px', color: 'rgba(255,255,255,0.6)' }}>
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: '#34d399', fontWeight: 700 }}>
                                <CheckCircle style={{ width: '13px', height: '13px' }} /> Verified Seller
                            </span>
                            <span style={{ opacity: 0.3 }}>•</span>
                            <span>⚡ Instant Delivery & Quotes</span>
                            <span style={{ opacity: 0.3 }}>•</span>
                            <span>💳 GCash, Maya & Bank QR</span>
                        </div>
                    </div>

                    {/* Search Bar */}
                    <div style={{ position: 'relative', marginBottom: '24px' }}>
                        <Search
                            style={{
                                position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)',
                                width: '18px', height: '18px',
                                color: searchQuery ? '#10b981' : 'rgba(255,255,255,0.3)',
                                transition: 'color 0.2s', pointerEvents: 'none',
                            }}
                        />
                        <input
                            id="store-search"
                            type="text"
                            value={searchQuery}
                            onChange={e => setSearchQuery(e.target.value)}
                            placeholder="Search products & services…"
                            style={{
                                width: '100%', boxSizing: 'border-box',
                                background: 'rgba(255,255,255,0.05)',
                                border: searchQuery ? '1px solid rgba(16,185,129,0.5)' : '1px solid rgba(255,255,255,0.1)',
                                borderRadius: '14px',
                                padding: '14px 48px',
                                color: 'white', fontSize: '15px', outline: 'none',
                                transition: 'border-color 0.2s, box-shadow 0.2s',
                                boxShadow: searchQuery ? '0 0 0 3px rgba(16,185,129,0.12)' : 'none',
                            }}
                        />
                        {searchQuery && (
                            <button
                                onClick={() => setSearchQuery('')}
                                style={{
                                    position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)',
                                    background: 'rgba(255,255,255,0.1)', border: 'none', color: 'rgba(255,255,255,0.6)',
                                    width: '24px', height: '24px', borderRadius: '50%', cursor: 'pointer',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                }}
                                aria-label="Clear search"
                            >
                                <X style={{ width: '13px', height: '13px' }} />
                            </button>
                        )}
                    </div>

                    {/* Shopee-style Horizontal Category Navigation & Controls */}
                    <div style={{ marginBottom: searchQuery.trim() ? '16px' : '28px' }}>
                        {/* Row 1: Full-Width Horizontal Category Scroller */}
                        <div
                            className="category-scroll"
                            style={{
                                display: 'flex',
                                gap: '8px',
                                overflowX: 'auto',
                                paddingBottom: '8px',
                                width: '100%',
                                scrollbarWidth: 'none',
                                WebkitOverflowScrolling: 'touch',
                            }}
                        >
                            <button
                                type="button"
                                className={`tab-btn ${activeTab === 'all' ? 'active' : ''}`}
                                onClick={() => setActiveTab('all')}
                            >
                                🔥 All Items
                            </button>
                            <button
                                type="button"
                                className={`tab-btn ${activeTab === 'products' ? 'active' : ''}`}
                                onClick={() => setActiveTab('products')}
                            >
                                <ShoppingBag className="inline-block w-3.5 h-3.5 mr-1 align-text-bottom" /> Products
                            </button>
                            <button
                                type="button"
                                className={`tab-btn ${activeTab === 'services' ? 'active' : ''}`}
                                onClick={() => setActiveTab('services')}
                            >
                                <Target className="inline-block w-3.5 h-3.5 mr-1 align-text-bottom" /> Services & Gigs
                            </button>
                            <button
                                type="button"
                                className={`tab-btn ${activeTab === 'in_stock' ? 'active' : ''}`}
                                onClick={() => setActiveTab('in_stock')}
                            >
                                ⚡ In Stock
                            </button>
                            <button
                                type="button"
                                className={`tab-btn ${activeTab === 'top_rated' ? 'active' : ''}`}
                                onClick={() => setActiveTab('top_rated')}
                            >
                                ⭐ Top Rated
                            </button>
                        </div>

                        {/* Row 2: Secondary Controls Bar (Item Count & Sort Filter) */}
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '6px', paddingTop: '6px' }}>
                            <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.45)', fontWeight: 600 }}>
                                {filteredItems.length} {filteredItems.length === 1 ? 'item' : 'items'} available
                            </span>

                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                <SlidersHorizontal className="w-3.5 h-3.5 text-white/40" />
                                <select
                                    value={sortBy}
                                    onChange={e => setSortBy(e.target.value as any)}
                                    style={{
                                        background: 'rgba(255,255,255,0.06)',
                                        border: '1px solid rgba(255,255,255,0.12)',
                                        borderRadius: '99px',
                                        color: 'white',
                                        fontSize: '12px',
                                        padding: '5px 12px',
                                        outline: 'none',
                                        cursor: 'pointer',
                                    }}
                                >
                                    <option value="default" style={{ background: '#0b0f19' }}>Sort: Featured</option>
                                    <option value="price_asc" style={{ background: '#0b0f19' }}>Price: Low to High</option>
                                    <option value="price_desc" style={{ background: '#0b0f19' }}>Price: High to Low</option>
                                    <option value="rating" style={{ background: '#0b0f19' }}>Highest Rated</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* Search result count */}
                    {searchQuery.trim() && (
                        <div style={{ textAlign: 'center', marginBottom: '28px', fontSize: '13px', color: 'rgba(255,255,255,0.45)', fontWeight: 600 }}>
                            {filteredItems.length === 0
                                ? <span>No results for <em style={{ color: '#10b981', fontStyle: 'normal' }}>"{searchQuery}"</em></span>
                                : <span><strong style={{ color: '#10b981' }}>{filteredItems.length}</strong> result{filteredItems.length !== 1 ? 's' : ''} for <em style={{ color: '#10b981', fontStyle: 'normal' }}>"{searchQuery}"</em></span>
                            }
                        </div>
                    )}

                    {/* Store Grid */}
                    {filteredItems.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '60px 20px', color: 'rgba(255,255,255,0.3)' }}>
                            <div style={{ marginBottom: '16px', display: 'flex', justifyContent: 'center' }}>
                                {searchQuery ? <Search style={{ width: '48px', height: '48px', opacity: 0.3 }} /> : <ShoppingBag style={{ width: '48px', height: '48px', opacity: 0.3 }} />}
                            </div>
                            {searchQuery
                                ? <span>No items match <em style={{ color: 'rgba(255,255,255,0.5)', fontStyle: 'normal' }}>"{searchQuery}"</em>. Try a different keyword.</span>
                                : 'No items found in this category.'}
                        </div>
                    ) : (
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(220px, 100%), 1fr))', gap: '20px' }}>
                            {filteredItems.map((p: any) => {
                                const isService     = p.listing_type === 'service';
                                const avgRating     = p.reviews_avg_rating ? Number(p.reviews_avg_rating) : 0;
                                const reviewCount   = p.reviews_count ?? 0;

                                return (
                                    <div
                                        key={p.id}
                                        className="product-card"
                                        onClick={() => setSelectedProduct(p)}
                                    >
                                        {/* Product Image + Badge */}
                                        {p.image_path ? (
                                            <div style={{ overflow: 'hidden', height: '180px', position: 'relative' }}>
                                                <img
                                                    src={`/storage/${p.image_path}`}
                                                    alt={p.name}
                                                    className="img-zoom"
                                                    style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                                                />
                                                <span style={{ position: 'absolute', top: '8px', left: '8px', background: isService ? 'linear-gradient(135deg, #D4AF5A, #A98225)' : 'linear-gradient(135deg, #10b981, #059669)', color: 'white', fontSize: '9px', fontWeight: 900, textTransform: 'uppercase', padding: '3px 7px', borderRadius: '4px' }}>
                                                    {isService ? 'Service' : 'Official'}
                                                </span>
                                                {/* Low stock alert */}
                                                {!isService && p.stock !== null && p.stock <= 5 && p.stock > 0 && (
                                                    <span style={{ position: 'absolute', top: '8px', right: '8px', background: 'rgba(245,158,11,0.9)', color: '#000', fontSize: '9px', fontWeight: 900, textTransform: 'uppercase', padding: '3px 7px', borderRadius: '4px', display: 'flex', alignItems: 'center', gap: '2px' }}>
                                                        <Flame className="w-3 h-3 text-black fill-black" /> Only {p.stock} Left
                                                    </span>
                                                )}
                                                {!isService && p.stock === 0 && (
                                                    <span style={{ position: 'absolute', top: '8px', right: '8px', background: 'rgba(239,68,68,0.9)', color: 'white', fontSize: '9px', fontWeight: 900, textTransform: 'uppercase', padding: '3px 7px', borderRadius: '4px' }}>
                                                        Sold Out
                                                    </span>
                                                )}
                                            </div>
                                        ) : (
                                            <div style={{ width: '100%', height: '180px', background: 'rgba(255,255,255,0.02)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: "40px", position: 'relative' }}>
                                                {isService ? <Target className="w-10 h-10 opacity-30" /> : <ShoppingBag className="w-10 h-10 opacity-30" />}
                                                <span style={{ position: 'absolute', top: '8px', left: '8px', background: 'rgba(255,255,255,0.1)', color: 'white', fontSize: '9px', fontWeight: 900, textTransform: 'uppercase', padding: '3px 7px', borderRadius: '4px' }}>
                                                    {isService ? 'Service' : 'Item'}
                                                </span>
                                            </div>
                                        )}

                                        <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', flex: 1 }}>
                                            <h3 style={{ fontWeight: 700, fontSize: '14px', margin: '0 0 6px', lineHeight: 1.4, height: '40px', overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
                                                {p.name}
                                            </h3>

                                            {/* Service Delivery turnaround tag */}
                                            {isService && p.service_delivery && (
                                                <div style={{ fontSize: '11px', color: '#c084fc', fontWeight: 700, marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                                    <span>⏱</span> <span>{p.service_delivery}</span>
                                                </div>
                                            )}

                                            {/* Price & Quick Add Button */}
                                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '4px', marginBottom: '8px', marginTop: 'auto' }}>
                                                <span style={{ fontSize: '18px', fontWeight: 900, color: p.is_price_variable ? '#a78bfa' : '#10b981' }}>
                                                    {p.is_price_variable ? 'Custom Quote' : `₱${Number(p.price).toLocaleString()}`}
                                                </span>

                                                {/* 1-Tap Quick Action Button */}
                                                <button
                                                    type="button"
                                                    title={p.is_price_variable ? 'Inquire' : 'Quick Add to Cart'}
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        if (p.is_price_variable || (p.attributes && p.attributes.length > 0)) {
                                                            setSelectedProduct(p);
                                                        } else {
                                                            addToCart(p);
                                                        }
                                                    }}
                                                    style={{
                                                        width: '32px',
                                                        height: '32px',
                                                        borderRadius: '50%',
                                                        background: 'rgba(16,185,129,0.15)',
                                                        border: '1px solid rgba(16,185,129,0.3)',
                                                        color: '#10b981',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        cursor: 'pointer',
                                                        transition: 'all 0.15s',
                                                    }}
                                                >
                                                    {p.is_price_variable ? <FileText className="w-3.5 h-3.5" /> : <ShoppingCart className="w-3.5 h-3.5" />}
                                                </button>
                                            </div>

                                            {/* Rating & Sold count */}
                                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '11px', color: 'rgba(255,255,255,0.45)', paddingTop: '6px', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
                                                    <span style={{ color: '#f59e0b' }}>⭐</span>
                                                    <span>{avgRating > 0 ? avgRating.toFixed(1) : '5.0'}</span>
                                                    {reviewCount > 0 && <span>({reviewCount})</span>}
                                                </div>
                                                <span>
                                                    {!isService && p.stock !== null ? (
                                                        p.stock > 0 ? (p.stock <= 5 ? `🔥 ${p.stock} left` : `${p.stock} in stock`) : 'Sold Out'
                                                    ) : (
                                                        '⚡ Ready to Order'
                                                    )}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}

                    {/* ArhiLikha Card Conversion Banner for Storefront */}
                    <div style={{ textAlign: 'center', marginTop: '48px', padding: '36px 24px', background: 'rgba(255,255,255,0.02)', borderRadius: '24px', border: '1px solid rgba(255,255,255,0.07)', position: 'relative', overflow: 'hidden' }}>
                        <div style={{ position: 'absolute', top: 0, left: '50%', transform: 'translateX(-50%)', width: '220px', height: '80px', background: 'radial-gradient(ellipse, rgba(16,185,129,0.25) 0%, transparent 70%)', pointerEvents: 'none' }} />
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '6px 14px', borderRadius: '99px', background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.3)', color: '#34d399', fontSize: '12px', fontWeight: 700, marginBottom: '14px' }}>
                            <Sparkles style={{ width: '14px', height: '14px' }} />
                            <span>Sell products & services in 1 tap</span>
                        </div>
                        <h3 style={{ fontSize: '20px', fontWeight: 900, margin: '0 0 10px', color: 'white', letterSpacing: '-0.01em' }}>
                            Want your own 1-tap mobile storefront?
                        </h3>
                        <p style={{ fontSize: '14px', color: 'rgba(255,255,255,0.55)', maxWidth: '480px', margin: '0 auto 22px', lineHeight: 1.6 }}>
                            Get an ArhiLikha Smart Card. Showcase your inventory, collect quote requests, and connect bank QR codes—with no app needed for your buyers.
                        </p>
                        <button
                            onClick={() => setPromoOpen(true)}
                            style={{ background: 'linear-gradient(135deg, #10b981, #059669)', color: 'white', border: 'none', padding: '12px 30px', borderRadius: '99px', fontSize: '14px', fontWeight: 800, cursor: 'pointer', boxShadow: '0 8px 24px rgba(16,185,129,0.3)', display: 'inline-flex', alignItems: 'center', gap: '8px', transition: 'transform 0.2s' }}
                            onMouseOver={e => e.currentTarget.style.transform = 'translateY(-2px)'}
                            onMouseOut={e => e.currentTarget.style.transform = 'translateY(0)'}
                        >
                            <Sparkles style={{ width: '16px', height: '16px' }} />
                            <span>Get an ArhiLikha Smart Card</span>
                        </button>
                    </div>

                    <div style={{ textAlign: 'center', marginTop: '32px', paddingTop: '20px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                        <button
                            type="button"
                            onClick={() => setIsReportOpen(true)}
                            style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.5)', padding: '10px 18px', borderRadius: '99px', fontSize: '12px', fontWeight: 600, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                        >
                            <span>🚩</span> Report an Issue with this Store
                        </button>
                    </div>
                </div>
            </div>

            {/* ── CART DRAWER ─────────────────────────────────────────── */}
            <div className={`cart-overlay ${isCartOpen ? 'open' : ''}`} onClick={() => setIsCartOpen(false)} />
            <div className={`cart-drawer ${isCartOpen ? 'open' : ''}`}>
                <div style={{ padding: '20px 24px', borderBottom: '1px solid rgba(255,255,255,0.1)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h2 style={{ fontSize: '20px', fontWeight: 800, margin: 0 }}>Your Cart</h2>
                    <button onClick={() => setIsCartOpen(false)} style={{ background: 'transparent', border: 'none', color: 'white', fontSize: '24px', cursor: 'pointer' }}>✕</button>
                </div>

                <div style={{ flex: 1, overflowY: 'auto', padding: '24px' }}>
                    {cart.length === 0 ? (
                        <div style={{ textAlign: 'center', color: 'rgba(255,255,255,0.4)', marginTop: '40px' }}>
                            <div style={{ fontSize: '48px', marginBottom: "16px" }}><ShoppingCart className="inline-block w-5 h-5 mr-1 align-text-bottom" /></div>
                            Your cart is empty
                        </div>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                            {cart.map(item => (
                                <div key={item.id} style={{ display: 'flex', gap: '16px', background: 'rgba(255,255,255,0.03)', padding: '12px', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.05)' }}>
                                    {item.image_path ? (
                                        <img src={`/storage/${item.image_path}`} style={{ width: '64px', height: '64px', borderRadius: '10px', objectFit: 'cover', flexShrink: 0 }} />
                                    ) : (
                                        <div style={{ width: '64px', height: '64px', borderRadius: '10px', background: 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px', flexShrink: 0 }}>
                                            {item.listing_type === "service" ? <Target className="inline-block w-5 h-5 mr-1 align-text-bottom" /> : <ShoppingBag className="inline-block w-5 h-5 mr-1 align-text-bottom" />}
                                        </div>
                                    )}
                                    <div style={{ flex: 1 }}>
                                        <div style={{ fontWeight: 700, fontSize: '14px', marginBottom: '4px' }}>{item.name}</div>
                                        <div style={{ color: item.is_price_variable ? '#a78bfa' : '#10b981', fontWeight: 800, fontSize: '13px', marginBottom: '8px' }}>
                                            {item.is_price_variable ? 'TBD (Quote)' : `₱${Number(item.price).toLocaleString()}`}
                                        </div>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            {item.listing_type === 'service' ? (
                                                <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)' }}>Qty fixed to 1</span>
                                            ) : (
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(255,255,255,0.1)', borderRadius: '6px', padding: '2px' }}>
                                                    <button onClick={() => updateQuantity(item.id, -1)} style={{ background: 'transparent', border: 'none', color: 'white', width: '24px', height: '24px', cursor: 'pointer', fontSize: '16px' }}>-</button>
                                                    <span style={{ fontSize: '12px', fontWeight: 700, minWidth: '16px', textAlign: 'center' }}>{item.quantity}</span>
                                                    <button onClick={() => updateQuantity(item.id, 1)} style={{ background: 'transparent', border: 'none', color: 'white', width: '24px', height: '24px', cursor: 'pointer', fontSize: '16px' }}>+</button>
                                                </div>
                                            )}
                                            <button onClick={() => removeFromCart(item.id)} style={{ background: 'transparent', border: 'none', color: '#f87171', fontSize: '12px', cursor: 'pointer', fontWeight: 600 }}>Remove</button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {cart.length > 0 && (
                    <div style={{ padding: '24px', borderTop: '1px solid rgba(255,255,255,0.1)', background: 'rgba(0,0,0,0.2)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px', fontSize: '18px', fontWeight: 800 }}>
                            <span>Total</span>
                            <span style={{ color: '#10b981' }}>₱{cartTotal.toLocaleString()}</span>
                        </div>
                        <Link href={`/p/${profile.username}/store/checkout`} className="btn-brand" style={{ display: 'block', textAlign: 'center', width: '100%', padding: '16px', borderRadius: '14px', textDecoration: 'none', fontSize: '15px' }}>
                            Checkout Now →
                        </Link>
                    </div>
                )}
            </div>
            {/* ── DYNAMIC FLOATING CART PILL (MOBILE) ─────────── */}
            <AnimatePresence>
                {cart.length > 0 && (
                    <motion.div
                        initial={{ y: 20, opacity: 0 }}
                        animate={cartBouncing ? { y: 0, opacity: 1, scale: [1, 1.04, 0.98, 1] } : { y: 0, opacity: 1 }}
                        exit={{ y: 20, opacity: 0 }}
                        className="fixed bottom-[88px] inset-x-4 max-w-[440px] mx-auto z-[85] pointer-events-auto"
                    >
                        <button
                            onClick={() => setIsCartOpen(true)}
                            className="w-full flex items-center justify-between px-4 py-3 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-700 text-white font-bold text-sm shadow-[0_10px_30px_rgba(5,150,105,0.4)] border border-emerald-400/30 backdrop-blur-xl cursor-pointer hover:brightness-110 active:scale-[0.99] transition-all"
                        >
                            <div className="flex items-center gap-2">
                                <ShoppingCart className="w-4 h-4" />
                                <span>{cartCount} {cartCount === 1 ? 'item' : 'items'} in Cart</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="text-emerald-200 font-extrabold">₱{cartTotal.toLocaleString()}</span>
                                <span className="bg-white/20 px-2 py-0.5 rounded-lg text-xs font-black">View →</span>
                            </div>
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* ── SHOPEE TOAST NOTIFICATION ─────────────────────────── */}
            <AnimatePresence>
                {toastMessage && (
                    <motion.div
                        initial={{ opacity: 0, y: 50, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 20, scale: 0.95 }}
                        className="fixed bottom-24 sm:bottom-6 left-1/2 -translate-x-1/2 z-[250] max-w-[92vw] sm:max-w-md w-full px-4"
                    >
                        <div
                            onClick={() => { setIsCartOpen(true); setToastMessage(null); }}
                            className="bg-[#0b1424]/95 border border-emerald-500/40 text-white px-4 py-3 rounded-2xl shadow-[0_16px_40px_rgba(0,0,0,0.8)] backdrop-blur-xl flex items-center justify-between gap-3 cursor-pointer hover:border-emerald-400 transition-all"
                        >
                            <div className="flex items-center gap-3 min-w-0">
                                <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-300 flex items-center justify-center shrink-0">
                                    <Check className="w-4 h-4" />
                                </div>
                                <div className="min-w-0">
                                    <div className="font-bold text-sm truncate text-white">{toastMessage.title}</div>
                                    {toastMessage.subtitle && (
                                        <div className="text-xs text-emerald-300/70 truncate">{toastMessage.subtitle}</div>
                                    )}
                                </div>
                            </div>
                            <span className="shrink-0 text-xs font-black px-3 py-1.5 rounded-lg bg-emerald-500/25 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500 hover:text-white transition-colors">
                                View Cart →
                            </span>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* ── CARD PROMO MODAL ────────────────────────────────────── */}
            <PublicCardPromoModal
                isOpen={promoOpen}
                onClose={() => setPromoOpen(false)}
                cardholderName={profile.name}
            />

            {/* ── FLOATING DOCK NAVIGATION ──────────────────────────── */}
            <motion.div initial={{ y: 100, opacity: 0, x: '-50%' }} animate={{ y: 0, opacity: 1, x: '-50%' }} transition={{ delay: 0.5, type: 'spring', damping: 20 }} className="floating-dock">
                <button className="dock-item" onClick={() => window.location.href = `/p/${profile.username}`}>
                    <span style={{ fontSize: '18px' }}><User className="inline-block w-5 h-5 mr-1 align-text-bottom" /></span>
                </button>
                <button className="dock-item active">
                    <span style={{ fontSize: '18px' }}><ShoppingBag className="inline-block w-5 h-5 mr-1 align-text-bottom" /></span>
                    <span>Store</span>
                    <motion.div layoutId="dock-indicator" className="dock-indicator" transition={{ type: 'spring', stiffness: 400, damping: 30 }} />
                </button>
                <button className="dock-item" onClick={() => window.location.href = `/p/${profile.username}/portfolio`}>
                    <span style={{ fontSize: '18px' }}><FolderOpen className="inline-block w-5 h-5 mr-1 align-text-bottom" /></span>
                </button>
                <button className="dock-item" onClick={() => setPromoOpen(true)} title="Get Your Smart Card">
                    <span style={{ fontSize: '18px', color: '#f59e0b' }}><Sparkles className="inline-block w-5 h-5 mr-1 align-text-bottom" /></span>
                </button>
            </motion.div>
        </>
    );
}
