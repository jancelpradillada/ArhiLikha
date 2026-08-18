import { Head, useForm, router } from '@inertiajs/react';
import DashboardLayout from '@/Layouts/DashboardLayout';
import FileUpload from '@/Components/FileUpload';
import { useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { CreditCard } from 'lucide-react';

interface PaymentAccount {
    id: string;
    label: string;
    account_name: string;
    account_number: string;
    qr_image_url: string | null;
}

export default function AdminSettings({ settings }: { settings: any }) {

    // System Config Form
    const { data: configData, setData: setConfigData, patch: patchConfig, processing: configProcessing } = useForm({
        maintenance_mode: settings.maintenance_mode,
    });

    // Content Form
    const { data: contentData, setData: setContentData, patch: patchContent, processing: contentProcessing } = useForm({
        pricing_hero_title: settings.pricing_hero_title || '',
        pricing_hero_desc: settings.pricing_hero_desc || '',
        pricing_hero_subdesc: settings.pricing_hero_subdesc || '',
        pricing_faq: settings.pricing_faq || [],
        offers_hero_title: settings.offers_hero_title || '',
        offers_hero_desc: settings.offers_hero_desc || '',
    });

    // Payment Accounts
    const [paymentAccounts, setPaymentAccounts] = useState<PaymentAccount[]>(
        (settings.payment_accounts || []).map((a: any) => ({ ...a, qr_image_url: a.qr_image_url || null }))
    );
    const [savingPayments, setSavingPayments] = useState(false);

    // Password Update Form
    const { data: passwordData, setData: setPasswordData, patch: patchPassword, processing: passwordProcessing, errors: passwordErrors, reset: passwordReset } = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    const handleConfigSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        patchConfig('/admin/settings', { preserveScroll: true });
    };

    const handleContentSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        patchContent('/admin/settings', { preserveScroll: true });
    };

    const handleAddFaq = () => {
        setContentData('pricing_faq', [...contentData.pricing_faq, { q: '', a: '' }]);
    };

    const handleRemoveFaq = (index: number) => {
        const newFaq = [...contentData.pricing_faq];
        newFaq.splice(index, 1);
        setContentData('pricing_faq', newFaq);
    };

    const handleUpdateFaq = (index: number, key: 'q' | 'a', value: string) => {
        const newFaq = [...contentData.pricing_faq];
        newFaq[index][key] = value;
        setContentData('pricing_faq', newFaq);
    };

    const handlePasswordSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        patchPassword('/admin/settings', {
            preserveScroll: true,
            onSuccess: () => passwordReset(),
        });
    };

    // Payment accounts handlers
    const addPaymentAccount = () => {
        setPaymentAccounts(prev => [...prev, {
            id: uuidv4(),
            label: '',
            account_name: '',
            account_number: '',
            qr_image_url: null,
        }]);
    };

    const updatePaymentAccount = (id: string, field: keyof PaymentAccount, value: string | null) => {
        setPaymentAccounts(prev => prev.map(a => a.id === id ? { ...a, [field]: value } : a));
    };

    const removePaymentAccount = (id: string) => {
        setPaymentAccounts(prev => prev.filter(a => a.id !== id));
    };

    const savePaymentAccounts = (e: React.FormEvent) => {
        e.preventDefault();
        setSavingPayments(true);
        router.patch('/admin/settings', { payment_accounts: paymentAccounts as any }, {
            preserveScroll: true,
            onFinish: () => setSavingPayments(false),
        });
    };

    const inputStyle: React.CSSProperties = {
        width: '100%', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
        borderRadius: '10px', padding: '12px', color: 'white', outline: 'none', boxSizing: 'border-box',
        fontFamily: 'inherit', fontSize: '14px',
    };

    const labelStyle: React.CSSProperties = {
        display: 'block', fontSize: '12px', fontWeight: 600, color: 'rgba(255,255,255,0.6)', marginBottom: '8px'
    };

    return (
        <DashboardLayout title="System Settings">
            <Head title="System Settings — Admin" />

            <div style={{ maxWidth: '800px', margin: '0 auto' }}>
                <div style={{ marginBottom: '32px' }}>
                    <h2 style={{ fontSize: '24px', fontWeight: 800, margin: '0 0 6px' }}>System Configuration</h2>
                    <p style={{ color: 'rgba(255,255,255,0.6)', margin: 0 }}>Manage global platform settings and your administrator security.</p>
                </div>

                {/* ── Config ─────────────────────────────────────────────── */}
                <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px', padding: '24px', marginBottom: '24px' }}>
                    <h3 style={{ fontSize: '18px', fontWeight: 700, margin: '0 0 16px' }}>Site Settings</h3>
                    <form onSubmit={handleConfigSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>

                        {/* Maintenance Mode */}
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '20px', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '20px' }}>
                            <div>
                                <div style={{ fontWeight: 600, fontSize: '15px', marginBottom: '4px' }}>Maintenance Mode</div>
                                <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: '13px', maxWidth: '400px' }}>
                                    While active, normal users will see an "under maintenance" screen and cannot access the site. You (admin) will still be able to browse normally.
                                </div>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexShrink: 0 }}>
                                <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
                                    <input
                                        type="checkbox"
                                        checked={configData.maintenance_mode}
                                        onChange={e => setConfigData('maintenance_mode', e.target.checked)}
                                        style={{ width: '24px', height: '24px', accentColor: '#ef4444', cursor: 'pointer' }}
                                    />
                                    <span style={{ marginLeft: '12px', fontWeight: 600, color: configData.maintenance_mode ? '#f87171' : 'white' }}>
                                        {configData.maintenance_mode ? 'Enabled' : 'Disabled'}
                                    </span>
                                </label>
                            </div>
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                            <button disabled={configProcessing} type="submit" style={{ padding: '8px 24px', background: 'white', color: 'black', border: 'none', borderRadius: '8px', fontWeight: 600, cursor: 'pointer', fontSize: '13px' }}>
                                Save Site Settings
                            </button>
                        </div>
                    </form>
                </div>

                {/* ── Payment Accounts ───────────────────────────────────── */}
                <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px', padding: '24px', marginBottom: '24px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                        <h3 style={{ fontSize: "18px", fontWeight: 700, margin: 0 }}><CreditCard className="inline-block w-5 h-5 mr-1 align-text-bottom" /> Payment Accounts</h3>
                        <span style={{ fontSize: "12px', color: 'rgba(255,255,255,0.4)', background: 'rgba(124,58,237,0.12)', border: '1px solid rgba(124,58,237,0.2)', borderRadius: '6px', padding: '3px 10px", fontWeight: 600 }}>
                            Shown to customers on card order
                        </span>
                    </div>
                    <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '13px', margin: '0 0 24px' }}>
                        Add your GCash, bank transfer, or e-wallet accounts. Customers will see these and select one when paying for their NFC card order.
                    </p>

                    <form onSubmit={savePaymentAccounts}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '20px' }}>
                            {paymentAccounts.length === 0 && (
                                <div style={{ textAlign: 'center', padding: '32px', border: '1px dashed rgba(255,255,255,0.15)', borderRadius: '12px', color: 'rgba(255,255,255,0.3)', fontSize: '14px' }}>
                                    No payment accounts yet. Click "+ Add Account" to add one.
                                </div>
                            )}
                            {paymentAccounts.map((account, idx) => (
                                <div key={account.id} style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '14px', padding: '20px' }}>
                                    {/* Header row */}
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                                        <span style={{ fontSize: '13px', fontWeight: 700, color: '#a78bfa' }}>Account #{idx + 1}</span>
                                        <button
                                            type="button"
                                            onClick={() => removePaymentAccount(account.id)}
                                            style={{ background: 'rgba(239,68,68,0.1)', border: 'none', color: '#f87171', borderRadius: '8px', padding: '6px 12px', cursor: 'pointer', fontSize: '12px', fontWeight: 600 }}
                                        >
                                            Remove
                                        </button>
                                    </div>

                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '14px' }}>
                                        <div>
                                            <label style={labelStyle}>Label (e.g. "GCash", "BPI")</label>
                                            <input
                                                style={inputStyle}
                                                placeholder="GCash"
                                                value={account.label}
                                                onChange={e => updatePaymentAccount(account.id, 'label', e.target.value)}
                                                required
                                            />
                                        </div>
                                        <div>
                                            <label style={labelStyle}>Account Name</label>
                                            <input
                                                style={inputStyle}
                                                placeholder="Juan Dela Cruz"
                                                value={account.account_name}
                                                onChange={e => updatePaymentAccount(account.id, 'account_name', e.target.value)}
                                                required
                                            />
                                        </div>
                                        <div style={{ gridColumn: '1 / -1' }}>
                                            <label style={labelStyle}>Account Number / Phone Number</label>
                                            <input
                                                style={inputStyle}
                                                placeholder="09XX XXX XXXX or account number"
                                                value={account.account_number}
                                                onChange={e => updatePaymentAccount(account.id, 'account_number', e.target.value)}
                                                required
                                            />
                                        </div>
                                    </div>

                                    {/* QR Code Upload */}
                                    <div>
                                        <label style={labelStyle}>QR Code Image (optional)</label>
                                        <FileUpload
                                            endpoint="/upload/payment-account-qr"
                                            fieldName="qr_image"
                                            currentUrl={account.qr_image_url}
                                            onSuccess={url => updatePaymentAccount(account.id, 'qr_image_url', url)}
                                            extraData={{ entry_id: account.id }}
                                        />
                                        {account.qr_image_url && (
                                            <div style={{ marginTop: '10px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                                                <img
                                                    src={account.qr_image_url}
                                                    alt="QR Code"
                                                    style={{ width: '80px', height: '80px', objectFit: 'contain', borderRadius: '8px', background: 'white', padding: '4px' }}
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => updatePaymentAccount(account.id, 'qr_image_url', null)}
                                                    style={{ background: 'transparent', border: '1px solid rgba(239,68,68,0.3)', color: '#f87171', borderRadius: '8px', padding: '6px 12px', cursor: 'pointer', fontSize: '12px' }}
                                                >
                                                    Remove QR
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div style={{ display: 'flex', gap: '12px', justifyContent: 'space-between', alignItems: 'center' }}>
                            <button
                                type="button"
                                onClick={addPaymentAccount}
                                style={{ padding: '10px 20px', background: 'rgba(124,58,237,0.1)', color: '#a78bfa', border: '1px dashed rgba(124,58,237,0.3)', borderRadius: '10px', cursor: 'pointer', fontSize: '13px', fontWeight: 600 }}
                            >
                                + Add Account
                            </button>
                            <button
                                type="submit"
                                disabled={savingPayments}
                                style={{ padding: '10px 24px', background: 'white', color: 'black', border: 'none', borderRadius: '8px', fontWeight: 600, cursor: 'pointer', fontSize: '13px', opacity: savingPayments ? 0.6 : 1 }}
                            >
                                {savingPayments ? 'Saving…' : 'Save Payment Accounts'}
                            </button>
                        </div>
                    </form>
                </div>

                {/* ── Landing Pages Content ──────────────────────────────── */}
                <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px', padding: '24px', marginBottom: '24px' }}>
                    <h3 style={{ fontSize: '18px', fontWeight: 700, margin: '0 0 16px' }}>Landing Pages Content</h3>
                    <form onSubmit={handleContentSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>

                        {/* Pricing Page */}
                        <div style={{ padding: '16px', background: 'rgba(255,255,255,0.03)', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
                            <h4 style={{ fontSize: '16px', fontWeight: 600, margin: '0 0 16px', color: '#a78bfa' }}>Pricing Page</h4>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                <div>
                                    <label style={labelStyle}>Hero Title</label>
                                    <input style={inputStyle} value={contentData.pricing_hero_title} onChange={e => setContentData('pricing_hero_title', e.target.value)} />
                                </div>
                                <div>
                                    <label style={labelStyle}>Hero Description</label>
                                    <textarea style={{ ...inputStyle, minHeight: '80px' }} value={contentData.pricing_hero_desc} onChange={e => setContentData('pricing_hero_desc', e.target.value)} />
                                </div>
                                <div>
                                    <label style={labelStyle}>Hero Sub-description</label>
                                    <input style={inputStyle} value={contentData.pricing_hero_subdesc} onChange={e => setContentData('pricing_hero_subdesc', e.target.value)} />
                                </div>

                                <div style={{ marginTop: '16px' }}>
                                    <label style={labelStyle}>Frequently Asked Questions</label>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                        {contentData.pricing_faq.map((faq: any, i: number) => (
                                            <div key={i} style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                                                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                                    <input style={inputStyle} placeholder="Question" value={faq.q} onChange={e => handleUpdateFaq(i, 'q', e.target.value)} />
                                                    <textarea style={{ ...inputStyle, minHeight: '60px' }} placeholder="Answer" value={faq.a} onChange={e => handleUpdateFaq(i, 'a', e.target.value)} />
                                                </div>
                                                <button type="button" onClick={() => handleRemoveFaq(i)} style={{ padding: '12px', background: 'rgba(239,68,68,0.1)', color: '#f87171', border: 'none', borderRadius: '8px', cursor: 'pointer' }}>✕</button>
                                            </div>
                                        ))}
                                    </div>
                                    <button type="button" onClick={handleAddFaq} style={{ marginTop: '12px', padding: '8px 16px', background: 'rgba(139,92,246,0.1)', color: '#a78bfa', border: '1px dashed rgba(139,92,246,0.3)', borderRadius: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: 600 }}>
                                        + Add FAQ
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Offers Page */}
                        <div style={{ padding: '16px', background: 'rgba(255,255,255,0.03)', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
                            <h4 style={{ fontSize: '16px', fontWeight: 600, margin: '0 0 16px', color: '#a78bfa' }}>Offers Page</h4>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                <div>
                                    <label style={labelStyle}>Hero Title</label>
                                    <input style={inputStyle} value={contentData.offers_hero_title} onChange={e => setContentData('offers_hero_title', e.target.value)} />
                                </div>
                                <div>
                                    <label style={labelStyle}>Hero Description</label>
                                    <textarea style={{ ...inputStyle, minHeight: '80px' }} value={contentData.offers_hero_desc} onChange={e => setContentData('offers_hero_desc', e.target.value)} />
                                </div>
                            </div>
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                            <button disabled={contentProcessing} type="submit" style={{ padding: '8px 24px', background: 'white', color: 'black', border: 'none', borderRadius: '8px', fontWeight: 600, cursor: 'pointer', fontSize: '13px' }}>
                                Save Landing Pages Content
                            </button>
                        </div>
                    </form>
                </div>

                {/* ── Admin Password ─────────────────────────────────────── */}
                <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px', padding: '24px' }}>
                    <h3 style={{ fontSize: '18px', fontWeight: 700, margin: '0 0 8px' }}>Administrator Security</h3>
                    <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '13px', margin: '0 0 24px' }}>Ensure your admin account is using a strong, long, and random password to stay secure.</p>

                    <form onSubmit={handlePasswordSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px', maxWidth: '400px' }}>
                        <div>
                            <label style={labelStyle}>Current Password</label>
                            <input style={inputStyle} type="password" value={passwordData.current_password} onChange={e => setPasswordData('current_password', e.target.value)} />
                            {passwordErrors.current_password && <div style={{ color: '#f87171', fontSize: '12px', marginTop: '6px' }}>{passwordErrors.current_password}</div>}
                        </div>
                        <div>
                            <label style={labelStyle}>New Password</label>
                            <input style={inputStyle} type="password" value={passwordData.password} onChange={e => setPasswordData('password', e.target.value)} />
                            {passwordErrors.password && <div style={{ color: '#f87171', fontSize: '12px', marginTop: '6px' }}>{passwordErrors.password}</div>}
                        </div>
                        <div>
                            <label style={labelStyle}>Confirm New Password</label>
                            <input style={inputStyle} type="password" value={passwordData.password_confirmation} onChange={e => setPasswordData('password_confirmation', e.target.value)} />
                        </div>

                        <div style={{ marginTop: '8px' }}>
                            <button disabled={passwordProcessing} type="submit" style={{ padding: '12px 24px', background: 'linear-gradient(135deg, #7c3aed, #6d28d9)', color: 'white', border: 'none', borderRadius: '10px', fontWeight: 700, cursor: 'pointer' }}>
                                Update Password
                            </button>
                        </div>
                    </form>
                </div>

            </div>
        </DashboardLayout>
    );
}
