import { Head, router, useForm } from '@inertiajs/react';
import DashboardLayout from '@/Layouts/DashboardLayout';
import { useState, FormEventHandler } from 'react';
import { QRCodeCanvas } from 'qrcode.react';

interface AdminUsersProps {
    users: any;
}

export default function AdminUsers({ users }: AdminUsersProps) {
    const [qrModalUser, setQrModalUser] = useState<any | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingUser, setEditingUser] = useState<any | null>(null);

    const { data, setData, post, patch, processing, errors, reset, clearErrors } = useForm({
        name: '',
        username: '',
        email: '',
        password: '',
        account_type: 'personal',
        nfc_active: false,
    });

    const downloadQR = () => {
        if (!qrModalUser) return;
        const canvas = document.getElementById('fulfillment-qr-canvas') as HTMLCanvasElement;
        if (canvas) {
            const url = canvas.toDataURL('image/png');
            const a = document.createElement('a');
            a.href = url;
            a.download = `ArhiLikha_QR_${qrModalUser.username}.png`;
            a.click();
        }
    };

    const toggleAccountType = (user: any) => {
        if (!confirm(`Are you sure you want to change ${user.name}'s account to ${user.account_type === 'business' ? 'Personal' : 'Business'}?`)) return;
        
        router.patch(`/admin/users/${user.id}/account-type`, {
            account_type: user.account_type === 'business' ? 'personal' : 'business'
        }, {
            preserveScroll: true
        });
    };

    const deleteUser = (user: any) => {
        if (!confirm(`Are you sure you want to completely delete user ${user.name}? This action cannot be undone.`)) return;
        
        router.delete(`/admin/users/${user.id}`, {
            preserveScroll: true
        });
    };

    const openModal = (user: any = null) => {
        clearErrors();
        if (user) {
            setEditingUser(user);
            setData({
                name: user.name,
                username: user.username,
                email: user.email,
                password: '',
                account_type: user.account_type,
                nfc_active: user.nfc_active ? true : false,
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
        reset();
    };

    const submitForm: FormEventHandler = (e) => {
        e.preventDefault();

        if (editingUser) {
            patch(`/admin/users/${editingUser.id}`, {
                onSuccess: () => closeModal(),
            });
        } else {
            post('/admin/users', {
                onSuccess: () => closeModal(),
            });
        }
    };

    return (
        <DashboardLayout title="User CRM">
            <Head title="Admin Users — ArhiLikha" />

            <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
                    <h2 style={{ fontSize: '24px', fontWeight: 800, margin: 0 }}>Manage Users</h2>
                    <button 
                        onClick={() => openModal()}
                        style={{ background: 'linear-gradient(135deg, #10b981, #059669)', color: 'white', border: 'none', borderRadius: '12px', padding: '10px 20px', fontWeight: 700, cursor: 'pointer', fontSize: '14px', boxShadow: '0 4px 6px -1px rgba(16, 185, 129, 0.2)' }}
                    >
                        + Add User
                    </button>
                </div>

                <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '16px', overflow: 'hidden' }}>
                    <table className="responsive-table" style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '14px' }}>
                        <thead>
                            <tr style={{ background: 'rgba(255,255,255,0.05)', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                                <th style={{ padding: '16px', fontWeight: 600, color: 'rgba(255,255,255,0.5)' }}>User</th>
                                <th style={{ padding: '16px', fontWeight: 600, color: 'rgba(255,255,255,0.5)' }}>Username</th>
                                <th style={{ padding: '16px', fontWeight: 600, color: 'rgba(255,255,255,0.5)' }}>Account Type</th>
                                <th style={{ padding: '16px', fontWeight: 600, color: 'rgba(255,255,255,0.5)' }}>NFC Status</th>
                                <th style={{ padding: '16px', fontWeight: 600, color: 'rgba(255,255,255,0.5)' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.data.length === 0 ? (
                                <tr>
                                    <td colSpan={5} style={{ padding: '32px', textAlign: 'center', color: 'rgba(255,255,255,0.4)' }}>
                                        No users found.
                                    </td>
                                </tr>
                            ) : (
                                users.data.map((u: any) => (
                                    <tr key={u.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                        <td data-label="User" style={{ padding: '16px' }}>
                                            <div style={{ fontWeight: 600 }}>{u.name}</div>
                                            <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)' }}>{u.email}</div>
                                        </td>
                                        <td data-label="Username" style={{ padding: '16px', fontWeight: 600, color: '#a78bfa' }}>
                                            @{u.username}
                                        </td>
                                        <td data-label="Account Type" style={{ padding: '16px', textTransform: 'capitalize' }}>
                                            <span style={{ padding: '4px 10px', borderRadius: '8px', background: u.account_type === 'business' ? 'rgba(245,158,11,0.2)' : 'rgba(255,255,255,0.1)', color: u.account_type === 'business' ? '#fbbf24' : 'white', fontSize: '12px', fontWeight: 700 }}>
                                                {u.account_type}
                                            </span>
                                        </td>
                                        <td data-label="NFC Status" style={{ padding: '16px' }}>
                                            {u.nfc_active 
                                                ? <span style={{ color: '#34d399', fontWeight: 600, fontSize: '13px' }}>● Active</span>
                                                : <span style={{ color: '#f87171', fontWeight: 600, fontSize: '13px' }}>○ Inactive</span>}
                                        </td>
                                        <td data-label="Actions" style={{ padding: '16px' }}>
                                            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                                                <button 
                                                    onClick={() => openModal(u)}
                                                    style={{ background: 'rgba(255,255,255,0.1)', color: 'white', border: 'none', borderRadius: '8px', padding: '6px 12px', fontWeight: 600, cursor: 'pointer', fontSize: '12px' }}
                                                >
                                                    Edit
                                                </button>
                                                <button 
                                                    onClick={() => toggleAccountType(u)}
                                                    style={{ background: u.account_type === 'business' ? 'rgba(255,255,255,0.05)' : 'rgba(245,158,11,0.15)', color: u.account_type === 'business' ? 'rgba(255,255,255,0.6)' : '#fbbf24', border: 'none', borderRadius: '8px', padding: '6px 12px', fontWeight: 600, cursor: 'pointer', fontSize: '12px' }}
                                                >
                                                    {u.account_type === 'business' ? 'Set Personal' : 'Set Business'}
                                                </button>
                                                <button 
                                                    onClick={() => setQrModalUser(u)}
                                                    style={{ background: 'linear-gradient(135deg, #7c3aed, #6d28d9)', color: 'white', border: 'none', borderRadius: '8px', padding: '6px 12px', fontWeight: 600, cursor: 'pointer', fontSize: '12px' }}
                                                >
                                                    QR
                                                </button>
                                                <button 
                                                    onClick={() => deleteUser(u)}
                                                    style={{ background: 'rgba(239,68,68,0.1)', color: '#ef4444', border: 'none', borderRadius: '8px', padding: '6px 12px', fontWeight: 600, cursor: 'pointer', fontSize: '12px' }}
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* ── Add/Edit User Modal ────────────────────────────────────────── */}
            {isModalOpen && (
                <div style={{ position: 'fixed', inset: 0, zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px', background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(8px)' }}>
                    <div style={{ background: '#0b1120', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '24px', width: '100%', maxWidth: '500px', padding: '32px', position: 'relative', maxHeight: '90vh', overflowY: 'auto' }}>
                        <button 
                            onClick={closeModal}
                            style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', color: 'rgba(255,255,255,0.5)', cursor: 'pointer', fontSize: '20px' }}
                        >✕</button>
                        
                        <h3 style={{ fontSize: '20px', fontWeight: 800, margin: '0 0 24px 0', color: 'white' }}>
                            {editingUser ? 'Edit User' : 'Add New User'}
                        </h3>

                        <form onSubmit={submitForm}>
                            <div style={{ marginBottom: '16px' }}>
                                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px', color: 'rgba(255,255,255,0.7)' }}>Name</label>
                                <input 
                                    type="text" 
                                    value={data.name} 
                                    onChange={e => setData('name', e.target.value)}
                                    style={{ width: '100%', padding: '12px', borderRadius: '10px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: 'white', outline: 'none' }}
                                    required
                                />
                                {errors.name && <div style={{ color: '#ef4444', fontSize: '12px', marginTop: '4px' }}>{errors.name}</div>}
                            </div>

                            <div style={{ marginBottom: '16px' }}>
                                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px', color: 'rgba(255,255,255,0.7)' }}>Username</label>
                                <input 
                                    type="text" 
                                    value={data.username} 
                                    onChange={e => setData('username', e.target.value)}
                                    style={{ width: '100%', padding: '12px', borderRadius: '10px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: 'white', outline: 'none' }}
                                    required
                                />
                                {errors.username && <div style={{ color: '#ef4444', fontSize: '12px', marginTop: '4px' }}>{errors.username}</div>}
                            </div>

                            <div style={{ marginBottom: '16px' }}>
                                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px', color: 'rgba(255,255,255,0.7)' }}>Email Address</label>
                                <input 
                                    type="email" 
                                    value={data.email} 
                                    onChange={e => setData('email', e.target.value)}
                                    style={{ width: '100%', padding: '12px', borderRadius: '10px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: 'white', outline: 'none' }}
                                    required
                                />
                                {errors.email && <div style={{ color: '#ef4444', fontSize: '12px', marginTop: '4px' }}>{errors.email}</div>}
                            </div>

                            <div style={{ marginBottom: '16px' }}>
                                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px', color: 'rgba(255,255,255,0.7)' }}>Password {editingUser && <span style={{ fontWeight: 400, opacity: 0.5 }}>(Leave blank to keep current)</span>}</label>
                                <input 
                                    type="password" 
                                    value={data.password} 
                                    onChange={e => setData('password', e.target.value)}
                                    style={{ width: '100%', padding: '12px', borderRadius: '10px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: 'white', outline: 'none' }}
                                    required={!editingUser}
                                />
                                {errors.password && <div style={{ color: '#ef4444', fontSize: '12px', marginTop: '4px' }}>{errors.password}</div>}
                            </div>

                            <div style={{ marginBottom: '24px', display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                                <div style={{ flex: 1, minWidth: '150px' }}>
                                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px', color: 'rgba(255,255,255,0.7)' }}>Account Type</label>
                                    <select 
                                        value={data.account_type} 
                                        onChange={e => setData('account_type', e.target.value)}
                                        style={{ width: '100%', padding: '12px', borderRadius: '10px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: 'white', outline: 'none' }}
                                    >
                                        <option value="personal">Personal</option>
                                        <option value="business">Business</option>
                                    </select>
                                    {errors.account_type && <div style={{ color: '#ef4444', fontSize: '12px', marginTop: '4px' }}>{errors.account_type}</div>}
                                </div>
                                <div style={{ flex: 1, minWidth: '150px', display: 'flex', flexDirection: 'column', justifyContent: 'flex-start' }}>
                                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '16px', color: 'rgba(255,255,255,0.7)' }}>NFC Active Status</label>
                                    <label style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }}>
                                        <input 
                                            type="checkbox" 
                                            checked={data.nfc_active} 
                                            onChange={e => setData('nfc_active', e.target.checked)}
                                            style={{ width: '20px', height: '20px', cursor: 'pointer', accentColor: '#7c3aed' }}
                                        />
                                        <span style={{ fontSize: '14px', fontWeight: 600, color: data.nfc_active ? '#34d399' : 'rgba(255,255,255,0.5)' }}>
                                            {data.nfc_active ? 'Active' : 'Inactive'}
                                        </span>
                                    </label>
                                </div>
                            </div>

                            <button 
                                type="submit"
                                disabled={processing}
                                style={{ background: 'linear-gradient(135deg, #7c3aed, #db2777)', color: 'white', border: 'none', padding: '12px 24px', borderRadius: '12px', fontSize: '15px', fontWeight: 700, cursor: 'pointer', width: '100%', display: 'block', transition: 'all 0.2s', opacity: processing ? 0.7 : 1 }}
                            >
                                {processing ? 'Saving...' : 'Save User'}
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* ── Fulfillment QR Modal ────────────────────────────────────────── */}
            {qrModalUser && (
                <div style={{ position: 'fixed', inset: 0, zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px', background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(8px)' }}>
                    <div style={{ background: '#0b1120', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '24px', width: '100%', maxWidth: '400px', padding: '32px', textAlign: 'center', position: 'relative' }}>
                        <button 
                            onClick={() => setQrModalUser(null)}
                            style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', color: 'rgba(255,255,255,0.5)', cursor: 'pointer', fontSize: '20px' }}
                        >✕</button>
                        
                        <h3 style={{ fontSize: '20px', fontWeight: 800, margin: '0 0 8px 0' }}>Fulfillment QR</h3>
                        <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '13px', margin: '0 0 24px 0' }}>
                            Card mapping for: <strong>@{qrModalUser.username}</strong>
                        </p>

                        <div style={{ background: 'white', padding: '16px', borderRadius: '16px', display: 'inline-block', marginBottom: '24px' }}>
                            <QRCodeCanvas 
                                id="fulfillment-qr-canvas"
                                value={`${window.location.origin}/p/${qrModalUser.username}`} 
                                size={250}
                                bgColor={"#ffffff"}
                                fgColor={"#000000"}
                                level={"Q"}
                                includeMargin={false}
                            />
                        </div>

                        <button 
                            onClick={downloadQR}
                            style={{ background: 'linear-gradient(135deg, #7c3aed, #db2777)', color: 'white', border: 'none', padding: '12px 24px', borderRadius: '12px', fontSize: '14px', fontWeight: 700, cursor: 'pointer', width: '100%', display: 'block', transition: 'all 0.2s' }}
                            onMouseOver={e => e.currentTarget.style.filter = 'brightness(1.15)'}
                            onMouseOut={e => e.currentTarget.style.filter = 'none'}
                        >
                            Download High-Res PNG
                        </button>
                    </div>
                </div>
            )}
        </DashboardLayout>
    );
}
