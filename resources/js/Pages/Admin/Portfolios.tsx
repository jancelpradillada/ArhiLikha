import { Head, router } from '@inertiajs/react';
import DashboardLayout from '@/Layouts/DashboardLayout';

export default function AdminPortfolios({ users }: { users: any }) {
    
    const handleDelete = (userId: number) => {
        if (confirm('Are you sure you want to delete the portfolio data for this user? This cannot be undone.')) {
            router.delete(`/admin/portfolios/${userId}`, { preserveScroll: true });
        }
    };

    return (
        <DashboardLayout title="Portfolios CRM">
            <Head title="Portfolios CRM — Admin" />
            
            <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
                <div style={{ marginBottom: '32px' }}>
                    <h2 style={{ fontSize: '24px', fontWeight: 800, margin: '0 0 6px' }}>User Portfolios</h2>
                    <p style={{ color: 'rgba(255,255,255,0.6)', margin: 0 }}>Manage and moderate portfolios created by users on the platform.</p>
                </div>
                
                <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px', overflow: 'hidden' }}>
                    <div style={{ overflowX: 'auto' }}>
                        <table className="responsive-table" style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                            <thead>
                                <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.08)', background: 'rgba(255,255,255,0.03)' }}>
                                    <th style={{ padding: '16px', fontSize: '12px', color: 'rgba(255,255,255,0.5)', fontWeight: 600, textTransform: 'uppercase' }}>User</th>
                                    <th style={{ padding: '16px', fontSize: '12px', color: 'rgba(255,255,255,0.5)', fontWeight: 600, textTransform: 'uppercase' }}>Hero Statement</th>
                                    <th style={{ padding: '16px', fontSize: '12px', color: 'rgba(255,255,255,0.5)', fontWeight: 600, textTransform: 'uppercase' }}>Projects</th>
                                    <th style={{ padding: '16px', fontSize: '12px', color: 'rgba(255,255,255,0.5)', fontWeight: 600, textTransform: 'uppercase', textAlign: 'right' }}>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {users.data.map((u: any) => (
                                    <tr key={u.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                                        <td data-label="User" style={{ padding: '16px' }}>
                                            <div style={{ fontWeight: 600 }}>{u.name}</div>
                                            <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)' }}>@{u.username}</div>
                                        </td>
                                        <td data-label="Hero Statement" style={{ padding: '16px', color: 'rgba(255,255,255,0.7)', fontSize: '14px', maxWidth: '300px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                            {u.hero_statement || '-'}
                                        </td>
                                        <td data-label="Projects" style={{ padding: '16px' }}>
                                            <span style={{ background: 'rgba(124,58,237,0.15)', color: '#a78bfa', padding: '4px 10px', borderRadius: '99px', fontSize: '12px', fontWeight: 700 }}>
                                                {u.projects_count} projects
                                            </span>
                                        </td>
                                        <td data-label="Actions" style={{ padding: '16px', textAlign: 'right' }}>
                                            <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                                                <a href={`/p/${u.username}/portfolio`} target="_blank" rel="noreferrer" style={{ padding: '6px 12px', background: 'rgba(255,255,255,0.08)', color: 'white', borderRadius: '8px', fontSize: '12px', textDecoration: 'none', fontWeight: 600 }}>
                                                    View
                                                </a>
                                                <button onClick={() => handleDelete(u.id)} style={{ padding: '6px 12px', background: 'rgba(239,68,68,0.15)', color: '#f87171', border: 'none', borderRadius: '8px', fontSize: '12px', cursor: 'pointer', fontWeight: 600 }}>
                                                    Delete
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                {users.data.length === 0 && (
                                    <tr>
                                        <td colSpan={4} style={{ padding: '32px', textAlign: 'center', color: 'rgba(255,255,255,0.4)' }}>
                                            No portfolios found.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
}
