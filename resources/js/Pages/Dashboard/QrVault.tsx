import { Head } from '@inertiajs/react';
import { useState, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import DashboardLayout from '@/Layouts/DashboardLayout';
import FileUpload from '@/Components/FileUpload';
import { PaymentMethod } from '@/types';
import axios from 'axios';
import { CreditCard, Save, Star } from 'lucide-react';

interface QrVaultProps {
    payment_details: PaymentMethod[];
}

const POPULAR_BANKS = [
    'GCash', 'Maya', 'BPI', 'BDO', 'Metrobank', 'UnionBank',
    'Security Bank', 'RCBC', 'PNB', 'LandBank', 'Seabank', 'GoTyme',
];

function emptyEntry(): PaymentMethod {
    return { id: uuidv4(), label: '', bank_name: '', account_number: '', qr_image_url: '' };
}

export default function QrVault({ payment_details }: QrVaultProps) {
    const [entries, setEntries]       = useState<PaymentMethod[]>(
        payment_details.length ? payment_details : [emptyEntry()]
    );
    const [saving, setSaving]         = useState(false);
    const [saved, setSaved]           = useState(false);
    const [error, setError]           = useState('');
    const [expandedId, setExpandedId] = useState<string | null>(entries[0]?.id ?? null);

    // ── Field update ────────────────────────────────────────────────────────
    const updateEntry = useCallback((id: string, field: keyof PaymentMethod, value: string) => {
        setEntries(prev => prev.map(e => e.id === id ? { ...e, [field]: value } : e));
        setSaved(false);
    }, []);

    // ── QR URL from upload ───────────────────────────────────────────────────
    const handleQrUpload = useCallback((id: string, url: string) => {
        setEntries(prev => prev.map(e => e.id === id ? { ...e, qr_image_url: url } : e));
        setSaved(false);
    }, []);

    // ── Add new entry ────────────────────────────────────────────────────────
    const addEntry = () => {
        if (entries.length >= 10) return;
        const newEntry = emptyEntry();
        setEntries(prev => [...prev, newEntry]);
        setExpandedId(newEntry.id);
        setSaved(false);
    };

    // ── Remove entry ─────────────────────────────────────────────────────────
    const removeEntry = (id: string) => {
        setEntries(prev => {
            const next = prev.filter(e => e.id !== id);
            if (next.length === 0) return [emptyEntry()];
            return next;
        });
        setSaved(false);
    };

    // ── Save to server ───────────────────────────────────────────────────────
    async function save() {
        setSaving(true);
        setError('');
        try {
            await axios.patch('/profile/payment-details', { payment_details: entries });
            setSaved(true);
            setTimeout(() => setSaved(false), 3000);
        } catch (err: any) {
            const msg = err?.response?.data?.message
                ?? Object.values(err?.response?.data?.errors ?? {})[0]
                ?? 'Failed to save. Please try again.';
            setError(Array.isArray(msg) ? msg[0] : msg);
        } finally {
            setSaving(false);
        }
    }

    return (
        <DashboardLayout title="QR Vault">
            <Head title="QR Vault — ArhiLikha" />

            <style>{`
                .vault-card {
                    background: rgba(255,255,255,0.04);
                    border: 1px solid rgba(255,255,255,0.08);
                    border-radius: 18px;
                    transition: all 0.2s;
                    overflow: hidden;
                }
                .vault-card.expanded { border-color: rgba(124,58,237,0.35); background: rgba(124,58,237,0.05); }
                .vault-card-header {
                    display: flex; align-items: center; gap: 14px;
                    padding: 16px 18px; cursor: pointer;
                }
                .vault-card-header:hover { background: rgba(255,255,255,0.03); }
                .field-label { font-size: 11px; font-weight: 600; color: rgba(255,255,255,0.35); text-transform: uppercase; letter-spacing: 0.08em; margin-bottom: 6px; display: block; }
                .field-input {
                    width: 100%; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1);
                    border-radius: 12px; padding: 10px 14px; font-size: 14px; color: white;
                    outline: none; transition: border-color 0.2s; font-family: inherit; box-sizing: border-box;
                }
                .field-input:focus { border-color: rgba(124,58,237,0.6); }
                .field-input::placeholder { color: rgba(255,255,255,0.2); }
                .bank-chip {
                    font-size: 12px; padding: 5px 12px; border-radius: 99px; cursor: pointer;
                    border: 1px solid rgba(255,255,255,0.1); background: rgba(255,255,255,0.04); color: rgba(255,255,255,0.6);
                    transition: all 0.15s; font-family: inherit;
                }
                .bank-chip:hover, .bank-chip.selected {
                    background: rgba(124,58,237,0.2); border-color: rgba(124,58,237,0.4); color: #a78bfa;
                }
                .btn-save {
                    background: linear-gradient(135deg, #7c3aed, #6d28d9);
                    color: white; border: none; border-radius: 14px; padding: 12px 32px;
                    font-size: 15px; font-weight: 700; cursor: pointer; font-family: inherit;
                    transition: all 0.2s; display: flex; align-items: center; gap: 8px;
                }
                .btn-save:hover:not(:disabled) { filter: brightness(1.15); transform: translateY(-1px); }
                .btn-save:disabled { opacity: 0.6; cursor: not-allowed; }
                .btn-add {
                    background: rgba(255,255,255,0.04); border: 2px dashed rgba(255,255,255,0.15);
                    border-radius: 18px; padding: 18px; width: 100%; cursor: pointer;
                    color: rgba(255,255,255,0.4); font-size: 14px; font-family: inherit;
                    transition: all 0.2s; display: flex; align-items: center; justify-content: center; gap: 8px;
                }
                .btn-add:hover:not(:disabled) { border-color: rgba(124,58,237,0.4); color: #a78bfa; background: rgba(124,58,237,0.05); }
                .btn-add:disabled { opacity: 0.4; cursor: not-allowed; }
            `}</style>

            {/* Header */}
            <div style={{ marginBottom: '24px' }}>
                <h2 style={{ fontSize: '24px', fontWeight: 800, margin: "0 0 6px 0" }}><CreditCard className="inline-block w-5 h-5 mr-1 align-text-bottom" /> Bank QR Vault</h2>
                <p style={{ color: "rgba(255,255,255,0.4)', fontSize: '14px", margin: 0 }}>
                    Add your e-wallet and bank QR codes. Visitors can scan these directly from your profile.
                </p>
            </div>

            {/* Entries */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '16px' }}>
                {entries.map((entry, index) => {
                    const isExpanded = expandedId === entry.id;
                    const displayName = entry.label || entry.bank_name || `Payment Method ${index + 1}`;

                    return (
                        <div key={entry.id} className={`vault-card ${isExpanded ? 'expanded' : ''}`}>
                            {/* Header row */}
                            <div className="vault-card-header" onClick={() => setExpandedId(isExpanded ? null : entry.id)}>
                                {/* Bank initial */}
                                <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'linear-gradient(135deg, #7c3aed, #6d28d9)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: "16px", flexShrink: 0 }}>
                                    {entry.bank_name?.[0] || <CreditCard className="inline-block w-5 h-5 mr-1 align-text-bottom" />}
                                </div>
                                <div style={{ flex: 1, minWidth: 0 }}>
                                    <div style={{ fontWeight: 600, fontSize: "14px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis" }}>{displayName}</div>
                                    {entry.account_number && (
                                        <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.35)', marginTop: '2px' }}>{entry.account_number}</div>
                                    )}
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    {entry.qr_image_url && (
                                        <span style={{ fontSize: '11px', background: 'rgba(5,150,105,0.15)', color: '#34d399', border: '1px solid rgba(5,150,105,0.25)', borderRadius: '99px', padding: '2px 8px', fontWeight: 600 }}>QR ✓</span>
                                    )}
                                    <button
                                        onClick={e => { e.stopPropagation(); removeEntry(entry.id); }}
                                        style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', color: '#f87171', borderRadius: '8px', padding: '4px 8px', fontSize: '12px', cursor: 'pointer', fontFamily: 'inherit' }}
                                    >✕</button>
                                    <span style={{ color: 'rgba(255,255,255,0.3)', fontSize: '18px', transform: isExpanded ? 'rotate(90deg)' : 'none', transition: 'transform 0.2s' }}>›</span>
                                </div>
                            </div>

                            {/* Expanded form */}
                            {isExpanded && (
                                <div style={{ padding: '0 18px 20px 18px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                                    <div style={{ paddingTop: '18px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                                        {/* Label */}
                                        <div style={{ gridColumn: '1 / -1' }}>
                                            <label className="field-label">Display Label *</label>
                                            <input className="field-input" placeholder="e.g. GCash Personal" value={entry.label}
                                                onChange={e => updateEntry(entry.id, 'label', e.target.value)} />
                                        </div>

                                        {/* Bank/Wallet name */}
                                        <div style={{ gridColumn: '1 / -1' }}>
                                            <label className="field-label">Bank / E-Wallet *</label>
                                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '10px' }}>
                                                {POPULAR_BANKS.map(bank => (
                                                    <button key={bank} type="button" className={`bank-chip ${entry.bank_name === bank ? 'selected' : ''}`}
                                                        onClick={() => updateEntry(entry.id, 'bank_name', bank)}>
                                                        {bank}
                                                    </button>
                                                ))}
                                            </div>
                                            <input className="field-input" placeholder="Or type a custom bank name" value={entry.bank_name}
                                                onChange={e => updateEntry(entry.id, 'bank_name', e.target.value)} />
                                        </div>

                                        {/* Account number */}
                                        <div style={{ gridColumn: '1 / -1' }}>
                                            <label className="field-label">Account / Phone Number</label>
                                            <input className="field-input" placeholder="e.g. 09xx xxx xxxx" value={entry.account_number ?? ''}
                                                onChange={e => updateEntry(entry.id, 'account_number', e.target.value)} />
                                        </div>

                                        {/* QR Upload */}
                                        <div style={{ gridColumn: '1 / -1' }}>
                                            <label className="field-label">QR Code Image</label>
                                            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '16px' }}>
                                                <FileUpload
                                                    variant="qr"
                                                    endpoint="/upload/bank-qr"
                                                    fieldName="qr_image"
                                                    extraData={{ entry_id: entry.id }}
                                                    accept="image/jpeg,image/png,image/webp"
                                                    currentUrl={entry.qr_image_url || null}
                                                    onSuccess={url => handleQrUpload(entry.id, url)}
                                                />
                                                <div style={{ flex: 1, fontSize: '12px', color: 'rgba(255,255,255,0.35)', lineHeight: 1.6, paddingTop: '4px' }}>
                                                    Upload a screenshot of your QR code from your banking app.
                                                    <br /><br />
                                                    Supported: JPG, PNG, WebP
                                                    <br />Max size: 3 MB
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>

            {/* Add entry button */}
            <button className="btn-add" onClick={addEntry} disabled={entries.length >= 10} style={{ marginBottom: '24px' }}>
                <span style={{ fontSize: '18px' }}>+</span>
                {entries.length >= 10 ? 'Maximum 10 payment methods reached' : 'Add Payment Method'}
            </button>

            {/* Save */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
                <button className="btn-save" onClick={save} disabled={saving}>
                    {saving ? (
                        <><span style={{ width: '16px', height: '16px', border: '2px solid rgba(255,255,255,0.3)', borderTop: '2px solid white', borderRadius: '50%', display: 'inline-block', animation: 'spin 0.7s linear infinite' }} /> Saving…</>
                    ) : saved ? (
                        <>✓ Saved!</>
                    ) : (
                        <><Save className="inline-block w-5 h-5 mr-1 align-text-bottom" /> Save QR Vault</>
                    )}
                </button>
                {error && <span style={{ color: '#f87171', fontSize: '13px' }}><Star className="inline-block w-5 h-5 mr-1 align-text-bottom" /> {error}</span>}
                {saved && <span style={{ color: '#34d399', fontSize: '13px' }}>✓ Your QR vault has been updated.</span>}
                <span style={{ color: 'rgba(255,255,255,0.25)', fontSize: '12px', marginLeft: 'auto' }}>
                    {entries.length}/10 methods
                </span>
            </div>

            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </DashboardLayout>
    );
}
