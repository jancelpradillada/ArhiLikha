import { Head, useForm, router } from '@inertiajs/react';
import DashboardLayout from '@/Layouts/DashboardLayout';
import EmptyState from '@/Components/EmptyState';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Target, Mail, Phone } from 'lucide-react';

interface Lead {
    id: number;
    lead_name: string;
    lead_email: string;
    lead_phone: string | null;
    message: string | null;
    created_at: string;
    business_user?: {
        id: number;
        name: string;
        username: string;
    };
}

interface LeadsProps {
    leads: {
        data: Lead[];
        links: any[];
        current_page: number;
        last_page: number;
        total: number;
    };
    sub_accounts?: any[];
    filter_user_id?: string | number | null;
}

export default function Leads({ leads, sub_accounts = [], filter_user_id }: LeadsProps) {
    const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
    const { delete: destroy, processing } = useForm();

    const handleDelete = (lead: Lead) => {
        if (confirm(`Are you sure you want to delete the lead from ${lead.lead_name}?`)) {
            destroy(route('dashboard.leads.destroy', lead.id), {
                preserveScroll: true,
                onSuccess: () => setSelectedLead(null),
            });
        }
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            month: 'short', day: 'numeric', year: 'numeric',
            hour: '2-digit', minute: '2-digit'
        });
    };

    return (
        <DashboardLayout title="Captured Leads">
            <Head title="Leads — ArhiLikha" />

            <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '16px 12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '32px', flexWrap: 'wrap', gap: '16px' }}>
                    <div>
                        <h1 style={{ fontSize: '28px', fontWeight: 800, margin: '0 0 8px 0', display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <span style={{ padding: '8px', background: 'rgba(124,58,237,0.1)', borderRadius: '12px', color: "#a78bfa" }}><Target className="inline-block w-5 h-5 mr-1 align-text-bottom" /></span>
                            Captured Leads
                        </h1>
                        <p style={{ color: "rgba(255,255,255,0.5)", margin: 0 }}>
                            Manage the prospects who tapped your NFC card and submitted their info.
                        </p>
                    </div>
                    <div style={{ display: 'flex', gap: '16px', alignItems: 'center', flexWrap: 'wrap' }}>
                        {sub_accounts && sub_accounts.length > 0 && (
                            <select
                                value={filter_user_id || ''}
                                onChange={(e) => {
                                    router.get('/dashboard/leads', e.target.value ? { user_id: e.target.value } : {}, { preserveState: true });
                                }}
                                style={{ background: 'rgba(255,255,255,0.05)', color: 'white', border: '1px solid rgba(255,255,255,0.1)', padding: '10px 16px', borderRadius: '12px', fontSize: '14px', outline: 'none' }}
                            >
                                <option value="" style={{ color: 'black' }}>All Team Leads</option>
                                <option value={leads.data[0]?.business_user?.id || ''} style={{ color: 'black' }}>My Leads</option>
                                {sub_accounts.map(sub => (
                                    <option key={sub.id} value={sub.id} style={{ color: 'black' }}>{sub.name}</option>
                                ))}
                            </select>
                        )}
                        <a
                            href={`/dashboard/leads/export${filter_user_id ? `?user_id=${filter_user_id}` : ''}`}
                            download
                            style={{ background: 'linear-gradient(135deg, rgba(139,92,246,0.2), rgba(109,40,217,0.2))', border: '1px solid rgba(139,92,246,0.3)', color: '#c4b5fd', padding: '10px 18px', borderRadius: '14px', fontSize: '13px', fontWeight: 700, textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '8px', transition: 'all 0.2s' }}
                        >
                            <span>⬇</span> Export CSV
                        </a>
                        <div style={{ background: 'rgba(255,255,255,0.05)', padding: '12px 20px', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.5)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Total Leads</div>
                            <div style={{ fontSize: '24px', fontWeight: 900, color: '#a78bfa' }}>{leads.total}</div>
                        </div>
                    </div>
                </div>

                {leads.data.length === 0 ? (
                    <EmptyState
                        icon={<Target className="inline-block w-5 h-5 mr-1 align-text-bottom" />}
                        title="No captured leads yet"
                        description="When visitors view your public NFC profile and submit their contact details, their information will automatically appear here."
                    />
                ) : (
                    <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '24px', overflow: 'hidden' }}>
                        <table className="responsive-table" style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                            <thead>
                                <tr style={{ background: 'rgba(0,0,0,0.2)', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
                                    <th style={{ padding: '16px 24px', fontSize: '12px', fontWeight: 700, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Name</th>
                                    <th style={{ padding: '16px 24px', fontSize: '12px', fontWeight: 700, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Contact Info</th>
                                    {sub_accounts && sub_accounts.length > 0 && (
                                        <th style={{ padding: '16px 24px', fontSize: '12px', fontWeight: 700, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Captured By</th>
                                    )}
                                    <th style={{ padding: '16px 24px', fontSize: '12px', fontWeight: 700, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Date Captured</th>
                                    <th style={{ padding: '16px 24px', fontSize: '12px', fontWeight: 700, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.05em', textAlign: 'right' }}>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {leads.data.map((lead) => (
                                    <tr key={lead.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)', transition: 'all 0.2s' }}>
                                        <td data-label="Name" style={{ padding: '20px 24px' }}>
                                            <div style={{ fontWeight: 700, fontSize: '15px' }}>{lead.lead_name}</div>
                                        </td>
                                        <td data-label="Contact Info" style={{ padding: '20px 24px' }}>
                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                                <a href={`mailto:${lead.lead_email}`} style={{ color: '#a78bfa', textDecoration: 'none', fontSize: '14px', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '6px' }}>
                                                    <span style={{ opacity: 0.5 }}><Mail className="inline-block w-5 h-5 mr-1 align-text-bottom" /></span> {lead.lead_email}
                                                </a>
                                                {lead.lead_phone && (
                                                    <a href={`tel:${lead.lead_phone}`} style={{ color: 'rgba(255,255,255,0.7)', textDecoration: 'none', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                                        <span style={{ opacity: 0.5 }}><Phone className="inline-block w-5 h-5 mr-1 align-text-bottom" /></span> {lead.lead_phone}
                                                    </a>
                                                )}
                                            </div>
                                        </td>
                                        {sub_accounts && sub_accounts.length > 0 && (
                                            <td data-label="Captured By" style={{ padding: '20px 24px', color: 'rgba(255,255,255,0.7)', fontSize: '14px' }}>
                                                {lead.business_user?.name || 'Unknown'}
                                            </td>
                                        )}
                                        <td data-label="Date Captured" style={{ padding: '20px 24px', color: 'rgba(255,255,255,0.5)', fontSize: '13px' }}>
                                            {formatDate(lead.created_at)}
                                        </td>
                                        <td data-label="Actions" style={{ padding: '20px 24px', textAlign: 'right' }}>
                                            <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end', flexWrap: 'wrap' }}>
                                                <button
                                                    onClick={() => setSelectedLead(lead)}
                                                    style={{ background: 'rgba(124,58,237,0.15)', color: '#c4b5fd', border: '1px solid rgba(124,58,237,0.3)', padding: '6px 14px', borderRadius: '8px', fontSize: '13px', fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s' }}
                                                >
                                                    View Message
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(lead)}
                                                    disabled={processing}
                                                    style={{ background: 'rgba(239,68,68,0.1)', color: '#fca5a5', border: '1px solid rgba(239,68,68,0.2)', padding: '6px 14px', borderRadius: '8px', fontSize: '13px', fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s' }}
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* View Message Modal */}
            <AnimatePresence>
                {selectedLead && (
                    <motion.div
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(8px)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}
                        onClick={() => setSelectedLead(null)}
                    >
                        <motion.div
                            initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 20 }}
                            style={{ background: '#0f0f1a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '24px', width: '100%', maxWidth: '500px', overflow: 'hidden', boxShadow: '0 24px 60px rgba(0,0,0,0.5)' }}
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div style={{ padding: '24px', borderBottom: '1px solid rgba(255,255,255,0.08)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <h3 style={{ fontSize: '18px', fontWeight: 800, margin: 0 }}>Lead Details</h3>
                                <button onClick={() => setSelectedLead(null)} style={{ background: 'rgba(255,255,255,0.1)', border: 'none', color: 'white', borderRadius: '50%', width: '28px', height: '28px', cursor: 'pointer' }}>✕</button>
                            </div>
                            <div style={{ padding: '24px' }}>
                                <div style={{ marginBottom: '16px' }}>
                                    <div style={{ fontSize: '11px', fontWeight: 700, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase' }}>From</div>
                                    <div style={{ fontSize: '16px', fontWeight: 700 }}>{selectedLead.lead_name}</div>
                                </div>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '20px' }}>
                                    <div>
                                        <div style={{ fontSize: '11px', fontWeight: 700, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase' }}>Email</div>
                                        <a href={`mailto:${selectedLead.lead_email}`} style={{ color: '#a78bfa', textDecoration: 'none', fontSize: '13px' }}>{selectedLead.lead_email}</a>
                                    </div>
                                    <div>
                                        <div style={{ fontSize: '11px', fontWeight: 700, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase' }}>Phone</div>
                                        <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.8)' }}>{selectedLead.lead_phone || 'N/A'}</div>
                                    </div>
                                </div>
                                <div style={{ marginBottom: '24px' }}>
                                    <div style={{ fontSize: '11px', fontWeight: 700, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', marginBottom: '8px' }}>Message</div>
                                    <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '12px', padding: '16px', fontSize: '14px', lineHeight: 1.6, color: 'rgba(255,255,255,0.9)', whiteSpace: 'pre-wrap' }}>
                                        {selectedLead.message || 'No message attached.'}
                                    </div>
                                </div>
                                <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)', textAlign: 'right' }}>
                                    Captured on {formatDate(selectedLead.created_at)}
                                </div>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </DashboardLayout>
    );
}
