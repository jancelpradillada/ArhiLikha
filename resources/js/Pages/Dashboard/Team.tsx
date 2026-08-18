import { Head, useForm, router } from '@inertiajs/react';
import DashboardLayout from '@/Layouts/DashboardLayout';
import TextInput from '@/Components/TextInput';
import InputLabel from '@/Components/InputLabel';
import InputError from '@/Components/InputError';
import PrimaryButton from '@/Components/PrimaryButton';
import { FormEventHandler, useState, useRef } from 'react';
import { Building } from 'lucide-react';

interface TeamProps {
    sub_accounts: any[];
    designs: any[];
}

export default function Team({ sub_accounts, designs }: TeamProps) {
    const [showWizard, setShowWizard] = useState(false);
    const [step, setStep] = useState(1);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const emptyMember = {
        name: '',
        username: '',
        email: '',
        password: '',
        card_name: '',
        nfc_design_id: designs.length > 0 ? designs[0].id : '',
    };

    const { data, setData, post, processing, errors, reset } = useForm({
        members: [{ ...emptyMember }],
        shipping_name: '',
        shipping_address: '',
        contact_number: '',
        payment_method: 'gcash',
        payment_proof: null as File | null,
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post('/dashboard/team', {
            onSuccess: () => {
                reset();
                setShowWizard(false);
                setStep(1);
            },
        });
    };

    const removeMember = (memberId: number, memberName: string) => {
        if (confirm(`Are you sure you want to completely remove ${memberName} from your team? This will delete their account.`)) {
            router.delete(`/dashboard/team/${memberId}`);
        }
    };

    const addMemberForm = () => {
        setData('members', [...data.members, { ...emptyMember }]);
    };

    const removeMemberForm = (index: number) => {
        const newMembers = [...data.members];
        newMembers.splice(index, 1);
        setData('members', newMembers);
    };

    const updateMember = (index: number, field: string, value: any) => {
        const newMembers = [...data.members];
        (newMembers[index] as any)[field] = value;
        
        // Auto-fill card_name with name if card_name is empty
        if (field === 'name' && newMembers[index].card_name === '') {
            newMembers[index].card_name = value;
        }
        
        setData('members', newMembers);
    };

    const totalPrice = data.members.reduce((acc, m) => {
        const d = designs.find((design) => design.id == m.nfc_design_id);
        return acc + (d ? parseFloat(d.price) : 0);
    }, 0);

    const nextStep = () => setStep(s => Math.min(4, s + 1));
    const prevStep = () => setStep(s => Math.max(1, s - 1));

    return (
        <DashboardLayout title="Team Management">
            <Head title="Team Management — ArhiLikha" />

            <div style={{ maxWidth: '900px', margin: '0 auto' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' }}>
                    <h2 style={{ fontSize: '24px', fontWeight: 800, margin: 0 }}>Team Management</h2>
                    {!showWizard && (
                        <button
                            onClick={() => setShowWizard(true)}
                            style={{ background: 'linear-gradient(135deg, #7c3aed, #6d28d9)', color: 'white', border: 'none', borderRadius: '8px', padding: '10px 20px', fontWeight: 700, cursor: 'pointer' }}
                        >
                            + Add Team Members
                        </button>
                    )}
                </div>

                {showWizard && (
                    <div style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '24px', padding: '24px', marginBottom: '32px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '16px', flexWrap: 'wrap', gap: '12px' }}>
                            <h3 style={{ fontSize: '20px', fontWeight: 800, margin: 0 }}>Bulk Add & Card Checkout</h3>
                            <div style={{ display: 'flex', gap: '8px', color: 'rgba(255,255,255,0.5)', fontWeight: 600, fontSize: '13px', flexWrap: 'wrap' }}>
                                <span style={{ color: step >= 1 ? '#a78bfa' : 'inherit' }}>1. Accounts</span> →
                                <span style={{ color: step >= 2 ? '#a78bfa' : 'inherit' }}>2. Cards</span> →
                                <span style={{ color: step >= 3 ? '#a78bfa' : 'inherit' }}>3. Payment</span> →
                                <span style={{ color: step >= 4 ? '#a78bfa' : 'inherit' }}>4. Summary</span>
                            </div>
                        </div>

                        <form onSubmit={submit}>
                            {/* STEP 1: ACCOUNT DETAILS */}
                            {step === 1 && (
                                <div>
                                    <h4 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '24px', color: '#a78bfa' }}>Step 1: Account Information</h4>
                                    
                                    {data.members.map((member, index) => (
                                        <div key={index} style={{ background: 'rgba(0,0,0,0.2)', padding: '20px', borderRadius: '16px', marginBottom: '16px', position: 'relative', border: '1px solid rgba(255,255,255,0.05)' }}>
                                            {data.members.length > 1 && (
                                                <button type="button" onClick={() => removeMemberForm(index)} style={{ position: 'absolute', top: '16px', right: '16px', background: 'rgba(239,68,68,0.1)', color: '#f87171', border: 'none', borderRadius: '50%', width: '28px', height: '28px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800 }}>✕</button>
                                            )}
                                            <div style={{ fontWeight: 800, marginBottom: '16px', color: 'rgba(255,255,255,0.6)' }}>Member #{index + 1}</div>
                                            
                                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginBottom: '16px' }}>
                                                <div>
                                                    <InputLabel value="Full Name" />
                                                    <TextInput type="text" className="mt-1 block w-full" value={member.name} onChange={(e) => updateMember(index, 'name', e.target.value)} required />
                                                    {errors[`members.${index}.name` as keyof typeof errors] && <InputError message={errors[`members.${index}.name` as keyof typeof errors]} className="mt-2" />}
                                                </div>
                                                <div>
                                                    <InputLabel value="Username" />
                                                    <TextInput type="text" className="mt-1 block w-full" value={member.username} onChange={(e) => updateMember(index, 'username', e.target.value)} required />
                                                    {errors[`members.${index}.username` as keyof typeof errors] && <InputError message={errors[`members.${index}.username` as keyof typeof errors]} className="mt-2" />}
                                                </div>
                                            </div>
                                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
                                                <div>
                                                    <InputLabel value="Email" />
                                                    <TextInput type="email" className="mt-1 block w-full" value={member.email} onChange={(e) => updateMember(index, 'email', e.target.value)} required />
                                                    {errors[`members.${index}.email` as keyof typeof errors] && <InputError message={errors[`members.${index}.email` as keyof typeof errors]} className="mt-2" />}
                                                </div>
                                                <div>
                                                    <InputLabel value="Password" />
                                                    <TextInput type="password" className="mt-1 block w-full" value={member.password} onChange={(e) => updateMember(index, 'password', e.target.value)} required />
                                                    {errors[`members.${index}.password` as keyof typeof errors] && <InputError message={errors[`members.${index}.password` as keyof typeof errors]} className="mt-2" />}
                                                </div>
                                            </div>
                                        </div>
                                    ))}

                                    <button type="button" onClick={addMemberForm} style={{ width: '100%', padding: '16px', background: 'rgba(255,255,255,0.03)', border: '1px dashed rgba(255,255,255,0.2)', borderRadius: '16px', color: 'rgba(255,255,255,0.8)', fontWeight: 700, cursor: 'pointer', marginBottom: '24px' }}>
                                        + Add Another Member
                                    </button>
                                </div>
                            )}

                            {/* STEP 2: CARD DETAILS */}
                            {step === 2 && (
                                <div>
                                    <h4 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '24px', color: '#a78bfa' }}>Step 2: NFC Card Customization</h4>
                                    
                                    {data.members.map((member, index) => (
                                        <div key={index} style={{ background: 'rgba(0,0,0,0.2)', padding: '20px', borderRadius: '16px', marginBottom: '16px', border: '1px solid rgba(255,255,255,0.05)' }}>
                                            <div style={{ fontWeight: 800, marginBottom: '16px', color: 'rgba(255,255,255,0.9)' }}>{member.name || `Member #${index + 1}`}</div>
                                            
                                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
                                                <div>
                                                    <InputLabel value="Name on Card" />
                                                    <TextInput type="text" className="mt-1 block w-full" value={member.card_name} onChange={(e) => updateMember(index, 'card_name', e.target.value)} required />
                                                    {errors[`members.${index}.card_name` as keyof typeof errors] && <InputError message={errors[`members.${index}.card_name` as keyof typeof errors]} className="mt-2" />}
                                                </div>
                                                <div>
                                                    <InputLabel value="NFC Design Template" />
                                                    <select
                                                        value={member.nfc_design_id}
                                                        onChange={(e) => updateMember(index, 'nfc_design_id', e.target.value)}
                                                        required
                                                        style={{ width: '100%', marginTop: '4px', background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.1)', color: 'white', borderRadius: '8px', padding: '10px' }}
                                                    >
                                                        {designs.map((d) => (
                                                            <option key={d.id} value={d.id} style={{ color: 'black' }}>
                                                                {d.name} — ₱{parseFloat(d.price).toFixed(2)}
                                                            </option>
                                                        ))}
                                                    </select>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {/* STEP 3: PAYMENT & SHIPPING */}
                            {step === 3 && (
                                <div>
                                    <h4 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '24px', color: '#a78bfa' }}>Step 3: Shipping & Payment</h4>
                                    
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '24px' }}>
                                        <div>
                                            <InputLabel value="Recipient / Company Shipping Name" />
                                            <TextInput type="text" className="mt-1 block w-full" value={data.shipping_name} onChange={(e) => setData('shipping_name', e.target.value)} required />
                                        </div>
                                        <div>
                                            <InputLabel value="Contact Number" />
                                            <TextInput type="text" className="mt-1 block w-full" value={data.contact_number} onChange={(e) => setData('contact_number', e.target.value)} required />
                                        </div>
                                        <div>
                                            <InputLabel value="Complete Delivery Address" />
                                            <textarea
                                                className="mt-1 block w-full"
                                                style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', padding: '10px', color: 'white', minHeight: '80px' }}
                                                value={data.shipping_address}
                                                onChange={(e) => setData('shipping_address', e.target.value)}
                                                required
                                            />
                                        </div>
                                        <div>
                                            <InputLabel value="Payment Method" />
                                            <select
                                                value={data.payment_method}
                                                onChange={(e) => setData('payment_method', e.target.value)}
                                                style={{ width: '100%', marginTop: '4px', background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.1)', color: 'white', borderRadius: '8px', padding: '10px' }}
                                            >
                                                <option value="gcash" style={{ color: 'black' }}>GCash</option>
                                                <option value="bank_transfer" style={{ color: 'black' }}>Bank Transfer (BDO / BPI)</option>
                                                <option value="cod" style={{ color: 'black' }}>Cash on Delivery (COD)</option>
                                            </select>
                                        </div>

                                        {data.payment_method !== 'cod' && (
                                            <div>
                                                <InputLabel value="Upload Proof of Payment" />
                                                <input
                                                    type="file"
                                                    ref={fileInputRef}
                                                    onChange={(e) => setData('payment_proof', e.target.files ? e.target.files[0] : null)}
                                                    style={{ width: '100%', marginTop: '4px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', padding: '10px', color: 'white' }}
                                                />
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* STEP 4: SUMMARY */}
                            {step === 4 && (
                                <div>
                                    <h4 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '24px', color: '#a78bfa' }}>Step 4: Order Summary</h4>
                                    
                                    <div style={{ background: 'rgba(0,0,0,0.2)', padding: '20px', borderRadius: '16px', marginBottom: '24px' }}>
                                        <div style={{ overflowX: 'auto' }}>
                                            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '14px' }}>
                                                <thead>
                                                    <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                                                        <th style={{ padding: '8px 0', color: 'rgba(255,255,255,0.5)' }}>Member</th>
                                                        <th style={{ padding: '8px 0', color: 'rgba(255,255,255,0.5)' }}>Card Name</th>
                                                        <th style={{ padding: '8px 0', color: 'rgba(255,255,255,0.5)' }}>Template</th>
                                                        <th style={{ padding: '8px 0', color: 'rgba(255,255,255,0.5)', textAlign: 'right' }}>Price</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {data.members.map((m, idx) => {
                                                        const d = designs.find(design => design.id == m.nfc_design_id);
                                                        return (
                                                            <tr key={idx} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                                                <td style={{ padding: '12px 0', fontWeight: 600 }}>{m.name}</td>
                                                                <td style={{ padding: '12px 0', color: 'rgba(255,255,255,0.7)' }}>{m.card_name}</td>
                                                                <td style={{ padding: '12px 0', color: 'rgba(255,255,255,0.7)' }}>{d?.name}</td>
                                                                <td style={{ padding: '12px 0', fontWeight: 700, textAlign: 'right' }}>₱{d ? parseFloat(d.price).toFixed(2) : '0.00'}</td>
                                                            </tr>
                                                        );
                                                    })}
                                                </tbody>
                                                <tfoot>
                                                    <tr>
                                                        <td colSpan={3} style={{ padding: '24px 0 0 0', fontWeight: 800, fontSize: '18px', textAlign: 'right' }}>Grand Total:</td>
                                                        <td style={{ padding: '24px 0 0 0', fontWeight: 900, fontSize: '24px', color: '#10b981', textAlign: 'right' }}>₱{totalPrice.toFixed(2)}</td>
                                                    </tr>
                                                </tfoot>
                                            </table>
                                        </div>
                                    </div>
                                </div>
                            )}

                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '32px', paddingTop: '24px', borderTop: '1px solid rgba(255,255,255,0.1)', flexWrap: 'wrap', gap: '12px' }}>
                                {step === 1 ? (
                                    <button type="button" onClick={() => { setShowWizard(false); reset(); }} style={{ background: 'transparent', color: 'rgba(255,255,255,0.6)', border: 'none', fontWeight: 700, cursor: 'pointer' }}>Cancel</button>
                                ) : (
                                    <button type="button" onClick={prevStep} style={{ background: 'transparent', color: 'white', border: '1px solid rgba(255,255,255,0.2)', padding: '10px 24px', borderRadius: '8px', fontWeight: 700, cursor: 'pointer' }}>← Back</button>
                                )}
                                
                                {step < 4 ? (
                                    <button type="button" onClick={nextStep} style={{ background: 'white', color: 'black', border: 'none', padding: '10px 32px', borderRadius: '8px', fontWeight: 800, cursor: 'pointer' }}>Next Step →</button>
                                ) : (
                                    <PrimaryButton disabled={processing} style={{ padding: '12px 32px', fontSize: '16px' }}>Complete Checkout & Add Team</PrimaryButton>
                                )}
                            </div>
                        </form>
                    </div>
                )}

                <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '16px', overflow: 'hidden' }}>
                    <table className="responsive-table" style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '14px' }}>
                        <thead>
                            <tr style={{ background: 'rgba(255,255,255,0.05)', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                                <th style={{ padding: '16px', fontWeight: 600, color: 'rgba(255,255,255,0.5)' }}>Name / Username</th>
                                <th style={{ padding: '16px', fontWeight: 600, color: 'rgba(255,255,255,0.5)' }}>Role</th>
                                <th style={{ padding: '16px', fontWeight: 600, color: 'rgba(255,255,255,0.5)' }}>Email</th>
                                <th style={{ padding: '16px', fontWeight: 600, color: 'rgba(255,255,255,0.5)' }}>NFC Status</th>
                                <th style={{ padding: '16px', fontWeight: 600, color: 'rgba(255,255,255,0.5)' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {sub_accounts.length === 0 ? (
                                <tr>
                                    <td colSpan={5} style={{ padding: '32px', textAlign: 'center', color: 'rgba(255,255,255,0.4)' }}>
                                        You don't have any sub-accounts yet.
                                    </td>
                                </tr>
                            ) : (
                                sub_accounts.map((member) => (
                                    <tr key={member.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                        <td data-label="Name / Username" style={{ padding: '16px' }}>
                                            <div style={{ fontWeight: 600 }}>{member.name}</div>
                                            <div style={{ fontSize: '12px', color: '#a78bfa' }}>@{member.username}</div>
                                        </td>
                                        <td data-label="Role" style={{ padding: '16px' }}>
                                            <span style={{ padding: '3px 10px', borderRadius: '99px', fontSize: '11px', fontWeight: 700, background: 'rgba(124,58,237,0.15)', color: '#c4b5fd', border: '1px solid rgba(139,92,246,0.3)' }}>
                                                <Building className="inline-block w-5 h-5 mr-1 align-text-bottom" /> Representative
                                            </span>
                                        </td>
                                        <td data-label="Email" style={{ padding: '16px', color: 'rgba(255,255,255,0.7)' }}>
                                            {member.email}
                                        </td>
                                        <td data-label="NFC Status" style={{ padding: '16px' }}>
                                            {member.nfc_active 
                                                ? <span style={{ color: '#34d399', fontWeight: 600, fontSize: '13px' }}>● Active</span>
                                                : <span style={{ color: '#f87171', fontWeight: 600, fontSize: '13px' }}>○ Inactive</span>}
                                        </td>
                                        <td data-label="Actions" style={{ padding: '16px' }}>
                                            <button 
                                                onClick={() => removeMember(member.id, member.name)}
                                                style={{ background: 'rgba(239,68,68,0.1)', color: '#f87171', border: '1px solid rgba(239,68,68,0.2)', borderRadius: '6px', padding: '6px 12px', fontWeight: 600, cursor: 'pointer', fontSize: '12px' }}
                                            >
                                                Remove
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

            </div>
        </DashboardLayout>
    );
}
