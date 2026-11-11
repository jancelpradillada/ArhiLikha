import { Head, useForm, router } from '@inertiajs/react';
import DashboardLayout from '@/Layouts/DashboardLayout';
import TextInput from '@/Components/TextInput';
import InputLabel from '@/Components/InputLabel';
import InputError from '@/Components/InputError';
import PrimaryButton from '@/Components/PrimaryButton';
import EmptyState from '@/Components/EmptyState';
import { useTheme } from '@/Contexts/ThemeContext';
import { FormEventHandler, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    Building, 
    CreditCard, 
    Edit, 
    UserMinus, 
    ShieldAlert, 
    CheckCircle, 
    Plus, 
    Phone, 
    Briefcase, 
    Layers, 
    Lock, 
    Mail, 
    User as UserIcon,
    Users,
    AlertTriangle,
    RotateCcw,
    X,
    UserCheck,
    UserX,
    Eye,
    Truck,
    Check,
    Copy,
    QrCode,
    Upload,
    Image as ImageIcon
} from 'lucide-react';

const METRO_MANILA_KEYWORDS = [
    'metro manila', 'national capital region', 'ncr', 'bgc', 'bonifacio global city',
    'caloocan', 'las pinas', 'las piñas', 'makati', 'malabon', 'mandaluyong',
    'manila', 'marikina', 'muntinlupa', 'navotas', 'paranaque', 'parañaque',
    'pasay', 'pasig', 'pateros', 'quezon city', 'qc', 'san juan', 'taguig', 'valenzuela'
];

const PROVINCIAL_KEYWORDS = [
    'abra', 'agusan', 'aklan', 'albay', 'antique', 'apayao', 'aurora', 'bacolod', 'baguio',
    'basilan', 'bataan', 'batanes', 'batangas', 'benguet', 'biliran', 'bohol', 'boracay',
    'bukidnon', 'bulacan', 'cagayan', 'cagayan de oro', 'cdo', 'camarines', 'camiguin',
    'capiz', 'catanduanes', 'cavite', 'cebu', 'compostela', 'cotabato', 'davao', 'dinagat',
    'general santos', 'gensan', 'guimaras', 'ifugao', 'ilocos', 'iloilo', 'isabela',
    'kalinga', 'la union', 'laguna', 'lanao', 'leyte', 'lucena', 'maguindanao', 'marinduque',
    'masbate', 'mindoro', 'misamis', 'mountain province', 'negros', 'nueva ecija',
    'nueva vizcaya', 'palawan', 'pampanga', 'pangasinan', 'puerto princesa', 'quezon province',
    'quirino', 'rizal', 'romblon', 'samar', 'sarangani', 'siquijor', 'sorsogon', 'south cotabato',
    'sultan kudarat', 'sulu', 'surigao', 'tacloban', 'tarlac', 'tawi-tawi', 'zambales', 'zamboanga'
];

function detectShippingRegion(address: string): 'metro_manila' | 'provincial' {
    if (!address || !address.trim()) return 'metro_manila';
    const clean = ' ' + address.toLowerCase().replace(/[^a-z0-9\s]/gi, ' ') + ' ';

    for (const prov of PROVINCIAL_KEYWORDS) {
        const regex = new RegExp(`\\b${prov}\\b`, 'i');
        if (regex.test(clean)) {
            return 'provincial';
        }
    }

    for (const metro of METRO_MANILA_KEYWORDS) {
        const regex = new RegExp(`\\b${metro}\\b`, 'i');
        if (regex.test(clean)) {
            return 'metro_manila';
        }
    }

    return 'provincial';
}

interface TeamMember {
    id: number;
    name: string;
    username: string;
    email: string;
    is_active: boolean;
    nfc_active: boolean;
    profile_data?: {
        avatar?: string;
        job_title?: string;
        department?: string;
        phone?: string;
    };
    nfc_cards?: Array<{
        id: number;
        activation_code: string;
        status: string;
        card_label?: string;
    }>;
}

interface NfcCardItem {
    id: number;
    activation_code: string;
    status: string;
    card_label?: string;
}

interface PaymentAccount {
    id: string;
    label: string;
    account_name: string;
    account_number: string;
    qr_image_url: string | null;
}

interface ShippingRates {
    metro_manila: number;
    provincial: number;
    free_shipping_threshold: number;
    currency_symbol?: string;
}

interface TeamProps {
    sub_accounts: TeamMember[];
    designs: any[];
    unassigned_cards: NfcCardItem[];
    payment_accounts?: PaymentAccount[];
    shipping_rates?: ShippingRates;
}

export default function Team({
    sub_accounts = [],
    designs = [],
    unassigned_cards = [],
    payment_accounts = [],
    shipping_rates = {
        metro_manila: 100,
        provincial: 180,
        free_shipping_threshold: 2000,
        currency_symbol: 'PHP',
    },
}: TeamProps) {
    const { resolvedTheme } = useTheme();
    const isDark = resolvedTheme === 'dark';
    const [showWizard, setShowWizard] = useState(false);
    const [step, setStep] = useState(1);
    const [previewDesign, setPreviewDesign] = useState<any>(null);
    const [copiedAccount, setCopiedAccount] = useState(false);
    const [designCategoryFilter, setDesignCategoryFilter] = useState<'all' | 'business' | 'personal'>('all');
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Modal States
    const [editingMember, setEditingMember] = useState<TeamMember | null>(null);
    const [offboardingMember, setOffboardingMember] = useState<TeamMember | null>(null);
    const [offboardAction, setOffboardAction] = useState<'deactivate' | 'convert_to_personal'>('deactivate');
    const [reclaimCard, setReclaimCard] = useState(true);
    const [assigningMember, setAssigningMember] = useState<TeamMember | null>(null);
    const [selectedPoolCardId, setSelectedPoolCardId] = useState<string>('');

    // Add Member Wizard State
    const emptyMember = {
        name: '',
        username: '',
        email: '',
        password: '',
        job_title: '',
        department: '',
        phone: '',
        card_source: 'new', // 'new' | 'existing'
        existing_nfc_card_id: unassigned_cards.length > 0 ? String(unassigned_cards[0].id) : '',
        card_name: '',
        nfc_design_id: designs.length > 0 ? designs[0].id : '',
        card_logo: null as File | null,
    };

    const { data, setData, post, processing, errors, reset } = useForm({
        members: [{ ...emptyMember }],
        shipping_name: '',
        shipping_address: '',
        contact_number: '',
        shipping_region: 'metro_manila' as 'metro_manila' | 'provincial',
        payment_method: payment_accounts.length > 0 ? payment_accounts[0].label : 'gcash',
        payment_account_id: payment_accounts.length > 0 ? payment_accounts[0].id : '',
        payment_proof: null as File | null,
    });

    const selectedAccount = payment_accounts.find(a => a.id === data.payment_account_id) 
        || (payment_accounts.length > 0 ? payment_accounts[0] : null);

    // Edit Member Form State
    const [editForm, setEditForm] = useState({
        name: '',
        username: '',
        email: '',
        job_title: '',
        department: '',
        phone: '',
        password: '',
    });
    const [editErrors, setEditErrors] = useState<Record<string, string>>({});
    const [editSaving, setEditSaving] = useState(false);

    // Filter available pool cards
    const availablePoolCards = unassigned_cards;

    // Check if any member in the wizard is purchasing a new card
    const hasNewCardOrders = data.members.some(m => m.card_source === 'new');

    const submitWizard: FormEventHandler = (e) => {
        e.preventDefault();
        post('/dashboard/team', {
            onSuccess: () => {
                reset();
                setShowWizard(false);
                setStep(1);
            },
        });
    };

    const openEditModal = (member: TeamMember) => {
        setEditingMember(member);
        setEditForm({
            name: member.name || '',
            username: member.username || '',
            email: member.email || '',
            job_title: member.profile_data?.job_title || '',
            department: member.profile_data?.department || '',
            phone: member.profile_data?.phone || '',
            password: '',
        });
        setEditErrors({});
    };

    const submitEdit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingMember) return;

        setEditSaving(true);
        setEditErrors({});

        router.put(`/dashboard/team/${editingMember.id}`, editForm, {
            onSuccess: () => {
                setEditingMember(null);
            },
            onError: (errs) => {
                setEditErrors(errs);
            },
            onFinish: () => {
                setEditSaving(false);
            },
        });
    };

    const toggleStatus = (member: TeamMember) => {
        const actionLabel = member.is_active ? 'deactivate' : 'activate';
        if (confirm(`Are you sure you want to ${actionLabel} ${member.name}?`)) {
            router.patch(`/dashboard/team/${member.id}/status`);
        }
    };

    const submitOffboard = () => {
        if (!offboardingMember) return;

        router.post(`/dashboard/team/${offboardingMember.id}/offboard`, {
            action: offboardAction,
            reclaim_card: reclaimCard,
        }, {
            onSuccess: () => {
                setOffboardingMember(null);
            },
        });
    };

    const submitAssignCard = () => {
        if (!assigningMember || !selectedPoolCardId) return;

        router.post(`/dashboard/team/${assigningMember.id}/assign-card`, {
            nfc_card_id: selectedPoolCardId,
        }, {
            onSuccess: () => {
                setAssigningMember(null);
                setSelectedPoolCardId('');
            },
        });
    };

    const addMemberForm = () => {
        setData('members', [...data.members, { ...emptyMember }]);
    };

    const removeMemberForm = (index: number) => {
        const newMembers = [...data.members];
        newMembers.splice(index, 1);
        setData('members', newMembers);
    };

    const updateMemberField = (index: number, field: string, value: any) => {
        const newMembers = [...data.members];
        (newMembers[index] as any)[field] = value;

        if (field === 'name' && newMembers[index].card_name === '') {
            newMembers[index].card_name = value;
        }

        setData('members', newMembers);
    };

    const cardsTotal = data.members.reduce((acc, m) => {
        if (m.card_source === 'existing') return acc;
        const d = designs.find((design) => design.id == m.nfc_design_id);
        return acc + (d ? parseFloat(d.price) : 0);
    }, 0);

    const rawShippingFee = data.shipping_region === 'metro_manila'
        ? Number(shipping_rates?.metro_manila ?? 100)
        : Number(shipping_rates?.provincial ?? 180);

    const isFreeShipping = Number(shipping_rates?.free_shipping_threshold ?? 0) > 0 && cardsTotal >= Number(shipping_rates?.free_shipping_threshold ?? 0);
    const shippingFee = (hasNewCardOrders && !isFreeShipping) ? rawShippingFee : 0;
    const totalPrice = cardsTotal + shippingFee;

    // Step validation helpers for Team Provisioning Wizard
    const isStep1Valid = data.members.length > 0 && data.members.every(m =>
        m.name.trim().length > 0 &&
        m.username.trim().length > 0 &&
        m.email.trim().length > 0 &&
        m.password.trim().length >= 8
    );

    const isStep2Valid = data.members.every(m => {
        if (m.card_source === 'existing') {
            return !!m.existing_nfc_card_id;
        }
        return !!m.nfc_design_id && (m.card_name || '').trim().length > 0;
    });

    const isStep3Valid = !hasNewCardOrders || (
        data.shipping_name.trim().length > 0 &&
        data.contact_number.trim().length > 0 &&
        data.shipping_address.trim().length > 0 &&
        data.payment_proof !== null
    );

    const isCurrentStepValid = (
        step === 1 ? isStep1Valid :
        step === 2 ? isStep2Valid :
        step === 3 ? isStep3Valid :
        true
    );

    const isAllDataValid = isStep1Valid && isStep2Valid && isStep3Valid;

    const nextStep = () => {
        if (!isCurrentStepValid) return;
        if (step === 2 && !hasNewCardOrders) {
            setStep(4); // Skip payment step if all using free pool cards
        } else {
            setStep(s => Math.min(4, s + 1));
        }
    };
    const prevStep = () => {
        if (step === 4 && !hasNewCardOrders) {
            setStep(2);
        } else {
            setStep(s => Math.max(1, s - 1));
        }
    };

    return (
        <DashboardLayout title="Team Management">
            <Head title="Team Management — ArhiLikha" />

            <style>{`
                @keyframes auto-flip {
                    0%, 30% { transform: rotateY(0deg); }
                    50%, 80% { transform: rotateY(180deg); }
                    100% { transform: rotateY(360deg); }
                }
                .auto-flipping { animation: auto-flip 6s infinite cubic-bezier(0.4, 0.0, 0.2, 1); }
            `}</style>

            {/* FULL SCREEN 3D PREVIEW MODAL */}
            <AnimatePresence>
                {previewDesign && (
                    <motion.div
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.92)', backdropFilter: 'blur(10px)', zIndex: 9999, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '24px', overflowY: 'auto' }}
                        onClick={() => setPreviewDesign(null)}
                    >
                        <button
                            type="button"
                            style={{ position: 'absolute', top: '24px', right: '24px', background: 'rgba(255,255,255,0.1)', border: 'none', color: 'white', width: '40px', height: '40px', borderRadius: '50%', fontSize: '20px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                            onClick={() => setPreviewDesign(null)}
                        >✕</button>

                        <h3 style={{ color: 'white', fontSize: '22px', fontWeight: 800, marginBottom: '6px', textAlign: 'center' }}>{previewDesign.name}</h3>
                        <p style={{ color: '#D4AF5A', fontSize: '16px', fontWeight: 700, marginBottom: '32px' }}>PHP {Number(previewDesign.price).toLocaleString()}</p>

                        <div style={{ position: 'relative', width: '100%', maxWidth: '340px', aspectRatio: '1.586 / 1', perspective: '1200px' }}>
                            <div className={previewDesign.back_image_path ? 'auto-flipping' : ''} style={{ width: '100%', height: '100%', position: 'relative', transformStyle: 'preserve-3d', transition: 'transform 0.6s' }}>
                                <div style={{ position: 'absolute', width: '100%', height: '100%', borderRadius: '16px', overflow: 'hidden', boxShadow: '0 20px 40px rgba(0,0,0,0.5)', backfaceVisibility: 'hidden' }}>
                                    <img src={previewDesign.image_path} alt={previewDesign.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                </div>
                                {previewDesign.back_image_path && (
                                    <div style={{ position: 'absolute', width: '100%', height: '100%', borderRadius: '16px', overflow: 'hidden', boxShadow: '0 20px 40px rgba(0,0,0,0.5)', backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}>
                                        <img src={previewDesign.back_image_path} alt={`${previewDesign.name} Back`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                    </div>
                                )}
                            </div>
                        </div>

                        <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '13px', marginTop: '30px', textAlign: 'center' }}>
                            {previewDesign.back_image_path ? 'Showing interactive front and back view' : 'Standard front card view'}
                        </p>

                        <button
                            type="button"
                            style={{ marginTop: '20px', background: 'linear-gradient(135deg, #D4AF5A 0%, #C9A227 100%)', color: '#0D0D0F', border: 'none', padding: '12px 28px', borderRadius: '12px', fontWeight: 800, cursor: 'pointer', boxShadow: '0 4px 16px rgba(212,175,90,0.3)' }}
                            onClick={(e) => { e.stopPropagation(); setPreviewDesign(null); }}
                        >
                            Close Preview
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>

            <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
                
                {/* Header & Quick Action */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
                    <div>
                        <h2 style={{ fontSize: 'clamp(20px, 4.5vw, 24px)', fontWeight: 800, margin: '0 0 4px', color: isDark ? '#F8F7F2' : '#17171A' }}>Team Representatives</h2>
                        <p style={{ margin: 0, fontSize: '13px', color: isDark ? '#B5B1A8' : '#5F5D57' }}>
                            Manage your organization's representatives, digital business cards, and hardware assignments.
                        </p>
                    </div>
                    {!showWizard && (
                        <button
                            onClick={() => setShowWizard(true)}
                            style={{ 
                                background: 'linear-gradient(135deg, #D4AF5A 0%, #C9A227 100%)', 
                                color: '#0D0D0F', 
                                border: 'none', 
                                borderRadius: '12px', 
                                padding: '10px 20px', 
                                fontWeight: 800, 
                                cursor: 'pointer',
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '8px',
                                boxShadow: '0 4px 16px rgba(212,175,90,0.25)',
                                fontSize: '14px',
                                width: 'auto'
                            }}
                        >
                            <Plus className="w-4 h-4" /> Add Team Members
                        </button>
                    )}
                </div>

                {/* Company Hardware Card Inventory Pool Banner */}
                <div style={{ 
                    background: isDark ? '#151518' : '#FFFFFF', 
                    border: isDark ? '1px solid #2A2A2F' : '1px solid #E5E1D8', 
                    borderRadius: '16px', 
                    padding: '16px 20px', 
                    marginBottom: '28px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '14px',
                    boxShadow: isDark ? 'none' : '0 4px 20px rgba(0,0,0,0.04)'
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '14px', minWidth: '220px', flex: '1 1 240px' }}>
                        <div style={{ width: '42px', height: '42px', borderRadius: '10px', background: isDark ? 'rgba(212,175,90,0.15)' : 'rgba(201,162,39,0.1)', border: isDark ? '1px solid rgba(212,175,90,0.3)' : '1px solid rgba(201,162,39,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: isDark ? '#D4AF5A' : '#A98225', flexShrink: 0 }}>
                            <CreditCard className="w-5 h-5" />
                        </div>
                        <div>
                            <div style={{ fontSize: '14px', fontWeight: 700, color: isDark ? '#F8F7F2' : '#17171A' }}>
                                Company Hardware Card Pool
                            </div>
                            <div style={{ fontSize: '12px', color: isDark ? '#B5B1A8' : '#5F5D57' }}>
                                {availablePoolCards.length > 0 
                                    ? `${availablePoolCards.length} physical NFC cards available in company inventory for immediate assignment (₱0 checkout).`
                                    : 'No unassigned cards in company inventory. New cards can be ordered below.'}
                            </div>
                        </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
                        <span style={{ 
                            padding: '4px 12px', 
                            borderRadius: '99px', 
                            fontSize: '12px', 
                            fontWeight: 800, 
                            background: availablePoolCards.length > 0 ? (isDark ? 'rgba(52,211,153,0.15)' : 'rgba(52,168,120,0.12)') : (isDark ? 'rgba(255,255,255,0.06)' : '#EAE7DF'),
                            color: availablePoolCards.length > 0 ? (isDark ? '#34d399' : '#1e7e53') : (isDark ? '#77746D' : '#858179'),
                            border: `1px solid ${availablePoolCards.length > 0 ? (isDark ? 'rgba(52,211,153,0.3)' : 'rgba(52,168,120,0.3)') : (isDark ? '#34343A' : '#D8D3C8')}`
                        }}>
                            {availablePoolCards.length} Ready in Pool
                        </span>
                    </div>
                </div>

                {/* BULK ADD WIZARD */}
                {showWizard && (
                    <div style={{ 
                        background: isDark ? '#151518' : '#FFFFFF', 
                        border: isDark ? '1px solid #2A2A2F' : '1px solid #E5E1D8', 
                        borderRadius: '24px', 
                        padding: '28px', 
                        marginBottom: '32px',
                        boxShadow: isDark ? 'none' : '0 10px 30px rgba(0,0,0,0.05)'
                    }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', borderBottom: isDark ? '1px solid #2A2A2F' : '1px solid #E5E1D8', paddingBottom: '16px', flexWrap: 'wrap', gap: '12px' }}>
                            <h3 style={{ fontSize: '18px', fontWeight: 800, margin: 0, color: isDark ? '#F8F7F2' : '#17171A' }}>Provision Team Members</h3>
                            <div style={{ display: 'flex', gap: '8px', color: isDark ? '#77746D' : '#858179', fontWeight: 600, fontSize: '13px', flexWrap: 'wrap' }}>
                                <span style={{ color: step >= 1 ? (isDark ? '#D4AF5A' : '#C9A227') : 'inherit' }}>1. Credentials</span> →
                                <span style={{ color: step >= 2 ? (isDark ? '#D4AF5A' : '#C9A227') : 'inherit' }}>2. Smart Cards</span> →
                                {hasNewCardOrders && <><span style={{ color: step >= 3 ? (isDark ? '#D4AF5A' : '#C9A227') : 'inherit' }}>3. Payment & Delivery</span> →</>}
                                <span style={{ color: step >= 4 ? (isDark ? '#D4AF5A' : '#C9A227') : 'inherit' }}>4. Summary</span>
                            </div>
                        </div>

                        <form onSubmit={submitWizard}>
                            {/* STEP 1: ACCOUNT DETAILS */}
                            {step === 1 && (
                                <div>
                                    <h4 style={{ fontSize: '15px', fontWeight: 700, marginBottom: '20px', color: isDark ? '#D4AF5A' : '#A98225' }}>Step 1: Representative Credentials & Roles</h4>
                                    
                                    {data.members.map((member, index) => (
                                        <div key={index} style={{ 
                                            background: isDark ? '#1B1B1F' : '#F8F6F1', 
                                            border: isDark ? '1px solid #2A2A2F' : '1px solid #E5E1D8', 
                                            borderRadius: '16px', 
                                            padding: '20px', 
                                            marginBottom: '16px', 
                                            position: 'relative' 
                                        }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                                                <span style={{ fontSize: '13px', fontWeight: 800, color: isDark ? '#D4AF5A' : '#A98225' }}>Member #{index + 1}</span>
                                                {data.members.length > 1 && (
                                                    <button type="button" onClick={() => removeMemberForm(index)} style={{ background: 'rgba(239,68,68,0.1)', color: '#f87171', border: 'none', borderRadius: '6px', padding: '4px 10px', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}>
                                                        Remove
                                                    </button>
                                                )}
                                            </div>

                                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px', marginBottom: '14px' }}>
                                                <div>
                                                    <InputLabel value="Full Name" />
                                                    <TextInput className="w-full mt-1" value={member.name} onChange={(e) => updateMemberField(index, 'name', e.target.value)} required placeholder="e.g. Maria Santos" />
                                                </div>
                                                <div>
                                                    <InputLabel value="Username (Card URL)" />
                                                    <TextInput className="w-full mt-1" value={member.username} onChange={(e) => updateMemberField(index, 'username', e.target.value)} required placeholder="e.g. mariasantos" />
                                                </div>
                                                <div>
                                                    <InputLabel value="Login Email" />
                                                    <TextInput type="email" className="w-full mt-1" value={member.email} onChange={(e) => updateMemberField(index, 'email', e.target.value)} required placeholder="e.g. maria@company.com" />
                                                </div>
                                                <div>
                                                    <InputLabel value="Initial Password" />
                                                    <TextInput type="password" className="w-full mt-1" value={member.password} onChange={(e) => updateMemberField(index, 'password', e.target.value)} required placeholder="Min. 8 characters" />
                                                </div>
                                            </div>

                                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px' }}>
                                                <div>
                                                    <InputLabel value="Job Title / Role" />
                                                    <TextInput className="w-full mt-1" value={member.job_title} onChange={(e) => updateMemberField(index, 'job_title', e.target.value)} placeholder="e.g. Senior Architect" />
                                                </div>
                                                <div>
                                                    <InputLabel value="Department" />
                                                    <TextInput className="w-full mt-1" value={member.department} onChange={(e) => updateMemberField(index, 'department', e.target.value)} placeholder="e.g. Design & Planning" />
                                                </div>
                                                <div>
                                                    <InputLabel value="Direct Contact Phone" />
                                                    <TextInput className="w-full mt-1" value={member.phone} onChange={(e) => updateMemberField(index, 'phone', e.target.value)} placeholder="e.g. +63 917 123 4567" />
                                                </div>
                                            </div>
                                        </div>
                                    ))}

                                    <button 
                                        type="button" 
                                        onClick={addMemberForm} 
                                        style={{ 
                                            width: '100%', 
                                            padding: '12px', 
                                            background: isDark ? '#1B1B1F' : '#F8F6F1', 
                                            border: isDark ? '1px dashed #34343A' : '1px dashed #D8D3C8', 
                                            borderRadius: '12px', 
                                            color: isDark ? '#B5B1A8' : '#5F5D57', 
                                            cursor: 'pointer', 
                                            fontWeight: 600, 
                                            fontSize: '13px' 
                                        }}
                                    >
                                        + Add Another Member
                                    </button>
                                </div>
                            )}

                            {/* STEP 2: HARDWARE CARDS */}
                            {step === 2 && (
                                <div>
                                    <h4 style={{ fontSize: '15px', fontWeight: 700, marginBottom: '20px', color: isDark ? '#D4AF5A' : '#A98225' }}>Step 2: Smart Card Assignment</h4>

                                    {data.members.map((member, index) => (
                                        <div key={index} style={{ 
                                            background: isDark ? '#1B1B1F' : '#F8F6F1', 
                                            border: isDark ? '1px solid #2A2A2F' : '1px solid #E5E1D8', 
                                            borderRadius: '16px', 
                                            padding: '20px', 
                                            marginBottom: '16px' 
                                        }}>
                                            <div style={{ fontWeight: 700, fontSize: '14px', marginBottom: '12px', color: isDark ? '#F8F7F2' : '#17171A' }}>
                                                {member.name || `Member #${index + 1}`}
                                            </div>

                                            {/* Choice between Company Inventory vs New Card */}
                                            {availablePoolCards.length > 0 && (
                                                <div style={{ display: 'flex', gap: '12px', marginBottom: '16px', flexWrap: 'wrap' }}>
                                                    <label style={{ 
                                                        flex: '1 1 200px', 
                                                        padding: '12px', 
                                                        borderRadius: '10px', 
                                                        background: member.card_source === 'existing' 
                                                            ? (isDark ? 'rgba(212,175,90,0.12)' : 'rgba(201,162,39,0.08)') 
                                                            : (isDark ? '#151518' : '#FFFFFF'),
                                                        border: `1px solid ${member.card_source === 'existing' ? (isDark ? '#D4AF5A' : '#C9A227') : (isDark ? '#2A2A2F' : '#E5E1D8')}`,
                                                        cursor: 'pointer',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        gap: '10px'
                                                    }}>
                                                        <input 
                                                            type="radio" 
                                                            name={`card_source_${index}`} 
                                                            checked={member.card_source === 'existing'} 
                                                            onChange={() => updateMemberField(index, 'card_source', 'existing')} 
                                                        />
                                                        <div>
                                                            <div style={{ fontSize: '13px', fontWeight: 700, color: isDark ? '#F8F7F2' : '#17171A' }}>Use Existing Card from Pool</div>
                                                            <div style={{ fontSize: '11px', color: isDark ? '#34d399' : '#1e7e53', fontWeight: 600 }}>₱0 Free • Instant Activation</div>
                                                        </div>
                                                    </label>

                                                    <label style={{ 
                                                        flex: '1 1 200px', 
                                                        padding: '12px', 
                                                        borderRadius: '10px', 
                                                        background: member.card_source === 'new' 
                                                            ? (isDark ? 'rgba(212,175,90,0.12)' : 'rgba(201,162,39,0.08)') 
                                                            : (isDark ? '#151518' : '#FFFFFF'),
                                                        border: `1px solid ${member.card_source === 'new' ? (isDark ? '#D4AF5A' : '#C9A227') : (isDark ? '#2A2A2F' : '#E5E1D8')}`,
                                                        cursor: 'pointer',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        gap: '10px'
                                                    }}>
                                                        <input 
                                                            type="radio" 
                                                            name={`card_source_${index}`} 
                                                            checked={member.card_source === 'new'} 
                                                            onChange={() => updateMemberField(index, 'card_source', 'new')} 
                                                        />
                                                        <div>
                                                            <div style={{ fontSize: '13px', fontWeight: 700, color: isDark ? '#F8F7F2' : '#17171A' }}>Order New Printed Card</div>
                                                            <div style={{ fontSize: '11px', color: isDark ? '#B5B1A8' : '#5F5D57' }}>Custom printed & shipped</div>
                                                        </div>
                                                    </label>
                                                </div>
                                            )}

                                            {member.card_source === 'existing' && (
                                                <div>
                                                    <InputLabel value="Select Available Card from Inventory" />
                                                    <select 
                                                        value={member.existing_nfc_card_id} 
                                                        onChange={(e) => updateMemberField(index, 'existing_nfc_card_id', e.target.value)}
                                                        className="w-full mt-1 bg-[#FFFFFF] border border-[#D8D3C8] rounded-xl px-4 py-2.5 text-sm text-[#17171A] focus:outline-none focus:border-[#C9A227] dark:bg-[#151518] dark:border-[#303036] dark:text-[#F8F7F2] dark:focus:border-[#D4AF5A] transition-all"
                                                    >
                                                        {availablePoolCards.map(c => (
                                                            <option key={c.id} value={c.id}>
                                                                Card #{c.activation_code} {c.card_label ? `(${c.card_label})` : ''}
                                                            </option>
                                                        ))}
                                                    </select>
                                                </div>
                                            )}

                                            {member.card_source === 'new' && (
                                                <div>
                                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px', marginBottom: '16px' }}>
                                                        <div>
                                                            <InputLabel value="Name to Print on Card" />
                                                            <TextInput className="w-full mt-1" value={member.card_name} onChange={(e) => updateMemberField(index, 'card_name', e.target.value)} placeholder="e.g. Maria Santos" required />
                                                        </div>
                                                        <div>
                                                            <InputLabel value="Custom Card Logo / Photo (Optional)" />
                                                            <div style={{ marginTop: '4px' }}>
                                                                {member.card_logo ? (
                                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', background: isDark ? 'rgba(212,175,90,0.12)' : 'rgba(201,162,39,0.08)', border: `1px solid ${isDark ? 'rgba(212,175,90,0.3)' : 'rgba(201,162,39,0.25)'}`, padding: '6px 12px', borderRadius: '10px' }}>
                                                                        <img
                                                                            src={URL.createObjectURL(member.card_logo)}
                                                                            alt="Logo Preview"
                                                                            style={{ width: '32px', height: '32px', objectFit: 'contain', borderRadius: '6px', background: 'rgba(0,0,0,0.5)', padding: '2px' }}
                                                                        />
                                                                        <div style={{ flex: 1, minWidth: 0 }}>
                                                                            <div style={{ fontSize: '12px', fontWeight: 700, color: isDark ? '#F8F7F2' : '#17171A', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                                                                {member.card_logo.name}
                                                                            </div>
                                                                            <div style={{ fontSize: '10px', color: isDark ? '#34d399' : '#1e7e53', fontWeight: 600 }}>Logo ready for card printing</div>
                                                                        </div>
                                                                        <button
                                                                            type="button"
                                                                            onClick={() => updateMemberField(index, 'card_logo', null)}
                                                                            style={{ background: 'rgba(239,68,68,0.2)', border: 'none', color: '#f87171', borderRadius: '6px', padding: '4px', cursor: 'pointer', display: 'flex' }}
                                                                            title="Remove Logo"
                                                                        >
                                                                            <X className="w-3.5 h-3.5" />
                                                                        </button>
                                                                    </div>
                                                                ) : (
                                                                    <label style={{
                                                                        display: 'flex',
                                                                        alignItems: 'center',
                                                                        gap: '8px',
                                                                        padding: '9px 14px',
                                                                        borderRadius: '10px',
                                                                        background: isDark ? '#151518' : '#FFFFFF',
                                                                        border: isDark ? '1px dashed rgba(255,255,255,0.2)' : '1px dashed #D8D3C8',
                                                                        color: isDark ? '#B5B1A8' : '#5F5D57',
                                                                        fontSize: '12px',
                                                                        fontWeight: 600,
                                                                        cursor: 'pointer',
                                                                        transition: 'all 0.2s'
                                                                    }}>
                                                                        <Upload className="w-4 h-4 text-[#D4AF5A] shrink-0" />
                                                                        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>Upload Logo or Photo (PNG/JPG)</span>
                                                                        <input
                                                                            type="file"
                                                                            accept="image/*"
                                                                            className="hidden"
                                                                            onChange={(e) => {
                                                                                if (e.target.files && e.target.files[0]) {
                                                                                    updateMemberField(index, 'card_logo', e.target.files[0]);
                                                                                }
                                                                            }}
                                                                        />
                                                                    </label>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>

                                                    {/* Visual Card Design Gallery (No select dropdown) */}
                                                    <div style={{ marginBottom: '10px' }}>
                                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', flexWrap: 'wrap', gap: '8px' }}>
                                                            <div>
                                                                <InputLabel value="Select Card Design" />
                                                                <div style={{ fontSize: '11px', color: isDark ? '#B5B1A8' : '#5F5D57' }}>
                                                                    Click any template to select for this team member:
                                                                </div>
                                                            </div>

                                                            {/* Filter Tabs for Business vs Personal Designs */}
                                                            <div style={{ display: 'flex', gap: '6px' }}>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => setDesignCategoryFilter('all')}
                                                                    style={{
                                                                        padding: '4px 12px',
                                                                        borderRadius: '8px',
                                                                        fontSize: '11px',
                                                                        fontWeight: 700,
                                                                        border: designCategoryFilter === 'all' 
                                                                            ? `1px solid ${isDark ? '#D4AF5A' : '#C9A227'}` 
                                                                            : `1px solid ${isDark ? '#2A2A2F' : '#E5E1D8'}`,
                                                                        background: designCategoryFilter === 'all' 
                                                                            ? (isDark ? 'rgba(212,175,90,0.15)' : 'rgba(201,162,39,0.1)') 
                                                                            : (isDark ? '#151518' : '#FFFFFF'),
                                                                        color: designCategoryFilter === 'all' 
                                                                            ? (isDark ? '#D4AF5A' : '#A98225') 
                                                                            : (isDark ? '#77746D' : '#858179'),
                                                                        cursor: 'pointer'
                                                                    }}
                                                                >
                                                                    All ({designs.length})
                                                                </button>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => setDesignCategoryFilter('business')}
                                                                    style={{
                                                                        padding: '4px 12px',
                                                                        borderRadius: '8px',
                                                                        fontSize: '11px',
                                                                        fontWeight: 700,
                                                                        border: designCategoryFilter === 'business' 
                                                                            ? `1px solid ${isDark ? '#D4AF5A' : '#C9A227'}` 
                                                                            : `1px solid ${isDark ? '#2A2A2F' : '#E5E1D8'}`,
                                                                        background: designCategoryFilter === 'business' 
                                                                            ? (isDark ? 'rgba(212,175,90,0.15)' : 'rgba(201,162,39,0.1)') 
                                                                            : (isDark ? '#151518' : '#FFFFFF'),
                                                                        color: designCategoryFilter === 'business' 
                                                                            ? (isDark ? '#D4AF5A' : '#A98225') 
                                                                            : (isDark ? '#77746D' : '#858179'),
                                                                        cursor: 'pointer'
                                                                    }}
                                                                >
                                                                    🏢 Business ({designs.filter(d => d.account_type === 'business').length})
                                                                </button>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => setDesignCategoryFilter('personal')}
                                                                    style={{
                                                                        padding: '4px 12px',
                                                                        borderRadius: '8px',
                                                                        fontSize: '11px',
                                                                        fontWeight: 700,
                                                                        border: designCategoryFilter === 'personal' 
                                                                            ? `1px solid ${isDark ? '#60A5FA' : '#3B82F6'}` 
                                                                            : `1px solid ${isDark ? '#2A2A2F' : '#E5E1D8'}`,
                                                                        background: designCategoryFilter === 'personal' 
                                                                            ? 'rgba(59,130,246,0.15)' 
                                                                            : (isDark ? '#151518' : '#FFFFFF'),
                                                                        color: designCategoryFilter === 'personal' 
                                                                            ? (isDark ? '#93C5FD' : '#2563EB') 
                                                                            : (isDark ? '#77746D' : '#858179'),
                                                                        cursor: 'pointer'
                                                                    }}
                                                                >
                                                                    👤 Personal ({designs.filter(d => d.account_type === 'personal').length})
                                                                </button>
                                                            </div>
                                                        </div>

                                                        {/* Grid of Card Designs */}
                                                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))', gap: '14px' }}>
                                                            {designs
                                                                .filter(d => {
                                                                    if (designCategoryFilter === 'business') return d.account_type === 'business';
                                                                    if (designCategoryFilter === 'personal') return d.account_type === 'personal';
                                                                    return true;
                                                                })
                                                                .map(d => {
                                                                    const isSelected = member.nfc_design_id == d.id;
                                                                    return (
                                                                        <div
                                                                            key={d.id}
                                                                            onClick={() => updateMemberField(index, 'nfc_design_id', d.id)}
                                                                            style={{
                                                                                cursor: 'pointer',
                                                                                borderRadius: '14px',
                                                                                border: isSelected 
                                                                                    ? `2px solid ${isDark ? '#D4AF5A' : '#C9A227'}` 
                                                                                    : `1px solid ${isDark ? '#2A2A2F' : '#E5E1D8'}`,
                                                                                background: isSelected 
                                                                                    ? (isDark ? 'rgba(212,175,90,0.12)' : 'rgba(201,162,39,0.08)') 
                                                                                    : (isDark ? '#151518' : '#FFFFFF'),
                                                                                boxShadow: isSelected ? `0 0 0 2px ${isDark ? 'rgba(212,175,90,0.3)' : 'rgba(201,162,39,0.2)'}, 0 8px 20px rgba(0,0,0,0.06)` : 'none',
                                                                                padding: '12px',
                                                                                transition: 'all 0.2s',
                                                                                position: 'relative'
                                                                            }}
                                                                        >
                                                                            {/* Selected Checkmark Badge */}
                                                                            {isSelected && (
                                                                                <div style={{
                                                                                    position: 'absolute',
                                                                                    top: '8px',
                                                                                    right: '8px',
                                                                                    background: isDark ? '#D4AF5A' : '#C9A227',
                                                                                    color: '#0D0D0F',
                                                                                    width: '22px',
                                                                                    height: '22px',
                                                                                    borderRadius: '50%',
                                                                                    display: 'flex',
                                                                                    alignItems: 'center',
                                                                                    justifyContent: 'center',
                                                                                    fontSize: '12px',
                                                                                    fontWeight: 900,
                                                                                    zIndex: 10,
                                                                                    boxShadow: '0 2px 8px rgba(0,0,0,0.3)'
                                                                                }}>
                                                                                    ✓
                                                                                </div>
                                                                            )}

                                                                            {/* Card Image Thumbnail */}
                                                                            <div style={{
                                                                                width: '100%',
                                                                                aspectRatio: '1.586 / 1',
                                                                                borderRadius: '10px',
                                                                                overflow: 'hidden',
                                                                                background: isDark ? '#090d16' : '#F5F3EE',
                                                                                border: isDark ? '1px solid #2A2A2F' : '1px solid #E5E1D8',
                                                                                marginBottom: '10px'
                                                                            }}>
                                                                                <img
                                                                                    src={d.image_path}
                                                                                    alt={d.name}
                                                                                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                                                                />
                                                                            </div>

                                                                            {/* Card Details */}
                                                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px', marginBottom: '8px' }}>
                                                                                <div>
                                                                                    <div style={{ fontSize: '13px', fontWeight: 700, color: isDark ? '#F8F7F2' : '#17171A' }}>
                                                                                        {d.name}
                                                                                    </div>
                                                                                    <div style={{ fontSize: '10px', color: d.account_type === 'business' ? (isDark ? '#D4AF5A' : '#A98225') : (isDark ? '#93c5fd' : '#2563eb'), textTransform: 'uppercase', fontWeight: 700, marginTop: '2px' }}>
                                                                                        {d.account_type || 'standard'}
                                                                                    </div>
                                                                                </div>
                                                                                <div style={{ fontSize: '13px', fontWeight: 800, color: isDark ? '#D4AF5A' : '#A98225', textAlign: 'right' }}>
                                                                                    ₱{Number(d.price).toLocaleString()}
                                                                                </div>
                                                                            </div>

                                                                            {/* 3D Preview button */}
                                                                            <button
                                                                                type="button"
                                                                                onClick={(e) => {
                                                                                    e.stopPropagation();
                                                                                    setPreviewDesign(d);
                                                                                }}
                                                                                style={{
                                                                                    width: '100%',
                                                                                    padding: '6px',
                                                                                    borderRadius: '8px',
                                                                                    background: isDark ? '#1B1B1F' : '#F8F6F1',
                                                                                    border: isDark ? '1px solid #2A2A2F' : '1px solid #E5E1D8',
                                                                                    color: isDark ? '#F8F7F2' : '#17171A',
                                                                                    fontSize: '11px',
                                                                                    fontWeight: 700,
                                                                                    cursor: 'pointer',
                                                                                    display: 'flex',
                                                                                    alignItems: 'center',
                                                                                    justifyContent: 'center',
                                                                                    gap: '6px'
                                                                                }}
                                                                            >
                                                                                <Eye className={`w-3.5 h-3.5 ${isDark ? 'text-[#D4AF5A]' : 'text-[#C9A227]'}`} /> Preview 3D Card
                                                                            </button>
                                                                        </div>
                                                                    );
                                                                })}
                                                        </div>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}

                            {/* STEP 3: PAYMENT & DELIVERY (Only if purchasing new cards) */}
                            {step === 3 && hasNewCardOrders && (
                                <div>
                                    <h4 style={{ fontSize: '15px', fontWeight: 700, marginBottom: '20px', color: isDark ? '#D4AF5A' : '#A98225' }}>Step 3: Shipping & Payment</h4>

                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px', marginBottom: '20px' }}>
                                        <div>
                                            <InputLabel value="Recipient Full Name" />
                                            <TextInput className="w-full mt-1" value={data.shipping_name} onChange={e => setData('shipping_name', e.target.value)} required placeholder="e.g. Juan dela Cruz" />
                                            <InputError message={errors.shipping_name} className="mt-1" />
                                        </div>
                                        <div>
                                            <InputLabel value="Contact Mobile Number" />
                                            <TextInput className="w-full mt-1" value={data.contact_number} onChange={e => setData('contact_number', e.target.value)} required placeholder="e.g. 09171234567" />
                                            <InputError message={errors.contact_number} className="mt-1" />
                                        </div>
                                    </div>

                                    {/* Rates Info Notice Banner */}
                                    <div style={{
                                        background: isDark ? 'rgba(212,175,90,0.1)' : 'rgba(201,162,39,0.08)',
                                        border: `1px solid ${isDark ? 'rgba(212,175,90,0.25)' : 'rgba(201,162,39,0.2)'}`,
                                        borderRadius: '14px',
                                        padding: '14px 18px',
                                        marginBottom: '20px',
                                        display: 'flex',
                                        alignItems: 'flex-start',
                                        gap: '12px'
                                    }}>
                                        <Truck className={`w-5 h-5 ${isDark ? 'text-[#D4AF5A]' : 'text-[#C9A227]'} shrink-0 mt-0.5`} />
                                        <div style={{ fontSize: '13px', lineHeight: 1.5, color: isDark ? '#F8F7F2' : '#17171A' }}>
                                            <strong style={{ color: isDark ? '#F8F7F2' : '#17171A' }}>Shipping Rates Notice:</strong> Delivery rates differ between{' '}
                                            <span style={{ color: isDark ? '#D4AF5A' : '#A98225', fontWeight: 700 }}>
                                                Inside Metro Manila (₱{Number(shipping_rates?.metro_manila ?? 100).toLocaleString(undefined, { minimumFractionDigits: 2 })})
                                            </span>{' '}
                                            and{' '}
                                            <span style={{ color: isDark ? '#34d399' : '#1e7e53', fontWeight: 700 }}>
                                                Outside Metro Manila / Provincial (₱{Number(shipping_rates?.provincial ?? 180).toLocaleString(undefined, { minimumFractionDigits: 2 })})
                                            </span>.
                                            Our system will automatically detect your delivery region from the address you enter below.
                                        </div>
                                    </div>

                                    {/* Address Input with Live Region Auto-Detection */}
                                    <div style={{ marginBottom: '20px' }}>
                                        <InputLabel value="Delivery Shipping Address" />
                                        <textarea 
                                            value={data.shipping_address} 
                                            onChange={e => {
                                                const newAddress = e.target.value;
                                                const autoRegion = detectShippingRegion(newAddress);
                                                setData(prev => ({
                                                    ...prev,
                                                    shipping_address: newAddress,
                                                    shipping_region: autoRegion
                                                }));
                                            }} 
                                            required 
                                            className="w-full mt-1 bg-[#FFFFFF] border border-[#D8D3C8] rounded-xl px-4 py-3 text-[#17171A] placeholder-[#858179] focus:outline-none focus:border-[#C9A227] focus:ring-2 focus:ring-[#C9A227]/15 dark:bg-[#151518] dark:border-[#303036] dark:text-[#F8F7F2] dark:placeholder-[#77746D] dark:focus:border-[#D4AF5A] dark:focus:ring-2 dark:focus:ring-[#D4AF5A]/15 transition-all" 
                                            rows={3} 
                                            placeholder="House/Unit/Floor No., Building Name, Street, Barangay, City/Municipality, Province, Postal Code" 
                                        />
                                        <InputError message={errors.shipping_address} className="mt-1" />

                                        {/* Real-Time Auto-Detected Region Status Badge */}
                                        {data.shipping_address.trim().length > 3 ? (
                                            <div style={{ marginTop: '8px', display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                                                <span style={{
                                                    display: 'inline-flex',
                                                    alignItems: 'center',
                                                    gap: '6px',
                                                    padding: '4px 12px',
                                                    borderRadius: '8px',
                                                    fontSize: '12px',
                                                    fontWeight: 700,
                                                    background: data.shipping_region === 'metro_manila' 
                                                        ? (isDark ? 'rgba(212,175,90,0.15)' : 'rgba(201,162,39,0.12)') 
                                                        : (isDark ? 'rgba(52,211,153,0.15)' : 'rgba(52,168,120,0.12)'),
                                                    border: `1px solid ${data.shipping_region === 'metro_manila' ? (isDark ? 'rgba(212,175,90,0.3)' : 'rgba(201,162,39,0.25)') : (isDark ? 'rgba(52,211,153,0.3)' : 'rgba(52,168,120,0.25)')}`,
                                                    color: data.shipping_region === 'metro_manila' ? (isDark ? '#D4AF5A' : '#A98225') : (isDark ? '#34d399' : '#1e7e53')
                                                }}>
                                                    {data.shipping_region === 'metro_manila' ? <Building className="w-4 h-4" /> : <Truck className="w-4 h-4" />}
                                                    Auto-Detected: {data.shipping_region === 'metro_manila' ? 'Inside Metro Manila' : 'Outside Metro Manila / Provincial'} 
                                                    {' • '}
                                                    ₱{Number(data.shipping_region === 'metro_manila' ? (shipping_rates?.metro_manila ?? 100) : (shipping_rates?.provincial ?? 180)).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                                </span>
                                                <span style={{ fontSize: '11px', color: isDark ? '#77746D' : '#858179' }}>
                                                    (Shipping fee calculated automatically)
                                                </span>
                                            </div>
                                        ) : (
                                            <div style={{ marginTop: '6px', fontSize: '11px', color: isDark ? '#77746D' : '#858179' }}>
                                                💡 Enter your City and Province to auto-detect your delivery shipping fee.
                                            </div>
                                        )}
                                    </div>

                                    {/* Payment Method & QR Section */}
                                    <div style={{ 
                                        background: isDark ? '#1B1B1F' : '#F8F6F1', 
                                        border: isDark ? '1px solid #2A2A2F' : '1px solid #E5E1D8', 
                                        borderRadius: '16px', 
                                        padding: '20px', 
                                        marginBottom: '20px' 
                                    }}>
                                        <div style={{ fontWeight: 700, marginBottom: '12px', color: isDark ? '#F8F7F2' : '#17171A', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            <CreditCard className={`w-4 h-4 ${isDark ? 'text-[#D4AF5A]' : 'text-[#C9A227]'}`} /> Payment Account
                                        </div>

                                        {payment_accounts.length > 0 ? (
                                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '10px', marginBottom: '16px' }}>
                                                {payment_accounts.map(acc => {
                                                    const isSelected = data.payment_account_id === acc.id || (!data.payment_account_id && acc === payment_accounts[0]);
                                                    return (
                                                        <div
                                                            key={acc.id}
                                                            onClick={() => {
                                                                setData(prev => ({
                                                                    ...prev,
                                                                    payment_account_id: acc.id,
                                                                    payment_method: acc.label
                                                                }));
                                                            }}
                                                            style={{
                                                                cursor: 'pointer',
                                                                padding: '10px 14px',
                                                                borderRadius: '10px',
                                                                border: isSelected 
                                                                    ? `1.5px solid ${isDark ? '#D4AF5A' : '#C9A227'}` 
                                                                    : `1px solid ${isDark ? '#2A2A2F' : '#E5E1D8'}`,
                                                                background: isSelected 
                                                                    ? (isDark ? 'rgba(212,175,90,0.12)' : 'rgba(201,162,39,0.08)') 
                                                                    : (isDark ? '#151518' : '#FFFFFF'),
                                                                display: 'flex',
                                                                alignItems: 'center',
                                                                justifyContent: 'space-between',
                                                                gap: '8px',
                                                                transition: 'all 0.2s'
                                                            }}
                                                        >
                                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                                <div style={{ width: '28px', height: '28px', borderRadius: '6px', background: isDark ? 'rgba(212,175,90,0.12)' : 'rgba(201,162,39,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                                    <QrCode className={`w-4 h-4 ${isDark ? 'text-[#D4AF5A]' : 'text-[#C9A227]'}`} />
                                                                </div>
                                                                <div>
                                                                    <div style={{ fontSize: '13px', fontWeight: 700, color: isDark ? '#F8F7F2' : '#17171A' }}>{acc.label}</div>
                                                                    <div style={{ fontSize: '11px', color: isDark ? '#B5B1A8' : '#5F5D57' }}>{acc.account_name}</div>
                                                                </div>
                                                            </div>
                                                            {isSelected && <span style={{ color: isDark ? '#D4AF5A' : '#C9A227', fontWeight: 900 }}>✓</span>}
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        ) : (
                                            <div style={{ display: 'flex', gap: '16px', marginBottom: '16px' }}>
                                                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                                                    <input type="radio" name="payment_method" value="gcash" checked={data.payment_method === 'gcash'} onChange={e => setData('payment_method', e.target.value)} />
                                                    <span style={{ fontSize: '14px', color: isDark ? '#F8F7F2' : '#17171A' }}>GCash</span>
                                                </label>
                                                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                                                    <input type="radio" name="payment_method" value="bank_transfer" checked={data.payment_method === 'bank_transfer'} onChange={e => setData('payment_method', e.target.value)} />
                                                    <span style={{ fontSize: '14px', color: isDark ? '#F8F7F2' : '#17171A' }}>Bank Transfer (BDO / BPI)</span>
                                                </label>
                                            </div>
                                        )}

                                        {/* QR Code and Account details display */}
                                        {selectedAccount && (
                                            <div style={{
                                                background: isDark ? 'rgba(212,175,90,0.08)' : 'rgba(201,162,39,0.06)',
                                                border: `1px solid ${isDark ? 'rgba(212,175,90,0.25)' : 'rgba(201,162,39,0.2)'}`,
                                                borderRadius: '14px',
                                                padding: '16px',
                                                marginBottom: '16px',
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '20px',
                                                flexWrap: 'wrap'
                                            }}>
                                                {selectedAccount.qr_image_url && (
                                                    <div style={{ flexShrink: 0, textAlign: 'center' }}>
                                                        <div style={{
                                                            width: '110px',
                                                            height: '110px',
                                                            background: 'white',
                                                            borderRadius: '12px',
                                                            padding: '6px',
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            justifyContent: 'center',
                                                            boxShadow: '0 8px 24px rgba(0,0,0,0.2)'
                                                        }}>
                                                            <img
                                                                src={selectedAccount.qr_image_url}
                                                                alt={`${selectedAccount.label} QR Code`}
                                                                style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                                                            />
                                                        </div>
                                                        <div style={{ fontSize: '10px', color: isDark ? '#B5B1A8' : '#5F5D57', marginTop: '4px', fontWeight: 600 }}>
                                                            Scan to Pay
                                                        </div>
                                                    </div>
                                                )}

                                                <div style={{ flex: 1, minWidth: '180px' }}>
                                                    <div style={{ fontSize: '11px', color: isDark ? '#D4AF5A' : '#A98225', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                                        Send payment to:
                                                    </div>
                                                    <div style={{ fontSize: '16px', fontWeight: 800, color: isDark ? '#F8F7F2' : '#17171A', marginTop: '2px' }}>
                                                        {selectedAccount.label}
                                                    </div>
                                                    <div style={{ fontSize: '13px', color: isDark ? '#B5B1A8' : '#5F5D57', marginTop: '4px' }}>
                                                        Account Name: <strong style={{ color: isDark ? '#F8F7F2' : '#17171A' }}>{selectedAccount.account_name}</strong>
                                                    </div>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '6px', flexWrap: 'wrap' }}>
                                                        <span style={{ fontSize: '13px', color: isDark ? '#B5B1A8' : '#5F5D57' }}>
                                                            Account No: <strong style={{ color: isDark ? '#D4AF5A' : '#A98225', letterSpacing: '0.05em' }}>{selectedAccount.account_number}</strong>
                                                        </span>
                                                        <button
                                                            type="button"
                                                            onClick={() => {
                                                                navigator.clipboard.writeText(selectedAccount.account_number);
                                                                setCopiedAccount(true);
                                                                setTimeout(() => setCopiedAccount(false), 2000);
                                                            }}
                                                            style={{
                                                                background: copiedAccount 
                                                                    ? (isDark ? 'rgba(52,211,153,0.2)' : 'rgba(52,168,120,0.15)') 
                                                                    : (isDark ? '#151518' : '#FFFFFF'),
                                                                border: `1px solid ${copiedAccount ? (isDark ? 'rgba(52,211,153,0.4)' : 'rgba(52,168,120,0.3)') : (isDark ? '#2A2A2F' : '#D8D3C8')}`,
                                                                color: copiedAccount ? (isDark ? '#34d399' : '#1e7e53') : (isDark ? '#F8F7F2' : '#17171A'),
                                                                borderRadius: '6px',
                                                                padding: '2px 8px',
                                                                fontSize: '11px',
                                                                fontWeight: 600,
                                                                cursor: 'pointer',
                                                                display: 'inline-flex',
                                                                alignItems: 'center',
                                                                gap: '4px'
                                                            }}
                                                        >
                                                            {copiedAccount ? <><Check className="w-3 h-3" /> Copied</> : <><Copy className="w-3 h-3" /> Copy</>}
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        )}

                                        <InputLabel value="Upload Payment Screenshot / Proof" />
                                        <input 
                                            type="file" 
                                            accept="image/*" 
                                            ref={fileInputRef} 
                                            onChange={e => setData('payment_proof', e.target.files ? e.target.files[0] : null)} 
                                            required 
                                            className="mt-1 text-sm text-[#17171A] dark:text-[#B5B1A8]" 
                                        />
                                        <InputError message={errors.payment_proof} className="mt-1" />
                                    </div>
                                </div>
                            )}

                            {/* STEP 4: SUMMARY */}
                            {step === 4 && (
                                <div>
                                    <h4 style={{ fontSize: '15px', fontWeight: 700, marginBottom: '16px', color: isDark ? '#D4AF5A' : '#A98225' }}>Step 4: Review & Finalize</h4>

                                    <div style={{ 
                                        background: isDark ? '#1B1B1F' : '#F8F6F1', 
                                        border: isDark ? '1px solid #2A2A2F' : '1px solid #E5E1D8', 
                                        borderRadius: '16px', 
                                        padding: '20px', 
                                        marginBottom: '20px' 
                                    }}>
                                        <div style={{ fontSize: '14px', fontWeight: 700, marginBottom: '12px', color: isDark ? '#F8F7F2' : '#17171A' }}>Representatives to Provision:</div>
                                        {data.members.map((m, i) => (
                                            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: i < data.members.length - 1 ? (isDark ? '1px solid #2A2A2F' : '1px solid #E5E1D8') : 'none', fontSize: '13px' }}>
                                                <div>
                                                    <div style={{ fontWeight: 600, color: isDark ? '#F8F7F2' : '#17171A' }}>{m.name} (@{m.username})</div>
                                                    <div style={{ fontSize: '11px', color: isDark ? '#B5B1A8' : '#5F5D57' }}>{m.job_title ? `${m.job_title} • ` : ''}{m.email}</div>
                                                </div>
                                                <div>
                                                    {m.card_source === 'existing' ? (
                                                        <span style={{ fontSize: '11px', color: isDark ? '#34d399' : '#1e7e53', fontWeight: 700, background: isDark ? 'rgba(52,211,153,0.1)' : 'rgba(52,168,120,0.1)', padding: '4px 10px', borderRadius: '99px' }}>
                                                            Existing Card (Free)
                                                        </span>
                                                    ) : (
                                                        <span style={{ fontSize: '12px', color: isDark ? '#D4AF5A' : '#A98225', fontWeight: 700 }}>
                                                            New Card (₱{designs.find(d => d.id == m.nfc_design_id)?.price || 0})
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                    </div>

                                    {hasNewCardOrders && (
                                        <div style={{ 
                                            background: isDark ? 'rgba(212,175,90,0.1)' : 'rgba(201,162,39,0.08)', 
                                            borderRadius: '16px', 
                                            border: `1px solid ${isDark ? 'rgba(212,175,90,0.25)' : 'rgba(201,162,39,0.2)'}`, 
                                            padding: '18px', 
                                            marginBottom: '24px' 
                                        }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '13px' }}>
                                                <span style={{ color: isDark ? '#B5B1A8' : '#5F5D57' }}>Printed NFC Cards Subtotal:</span>
                                                <span style={{ fontWeight: 600, color: isDark ? '#F8F7F2' : '#17171A' }}>₱{cardsTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                                            </div>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '13px' }}>
                                                <span style={{ color: isDark ? '#B5B1A8' : '#5F5D57' }}>
                                                    Batch Shipping Fee ({data.shipping_region === 'metro_manila' ? 'Metro Manila' : 'Outside Metro Manila / Provincial'}):
                                                </span>
                                                {isFreeShipping ? (
                                                    <span style={{ color: isDark ? '#34d399' : '#1e7e53', fontWeight: 700 }}>FREE (Qualified)</span>
                                                ) : (
                                                    <span style={{ fontWeight: 600, color: isDark ? '#F8F7F2' : '#17171A' }}>₱{shippingFee.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                                                )}
                                            </div>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '12px', borderTop: `1px dashed ${isDark ? 'rgba(255,255,255,0.15)' : '#D8D3C8'}`, marginTop: '8px' }}>
                                                <span style={{ fontWeight: 700, fontSize: '15px', color: isDark ? '#F8F7F2' : '#17171A' }}>Total Order Due:</span>
                                                <span style={{ fontSize: '22px', fontWeight: 900, color: isDark ? '#D4AF5A' : '#A98225' }}>₱{totalPrice.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* NAVIGATION BUTTONS */}
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '24px', paddingTop: '16px', borderTop: isDark ? '1px solid #2A2A2F' : '1px solid #E5E1D8' }}>
                                {step === 1 ? (
                                    <button type="button" onClick={() => { setShowWizard(false); reset(); }} style={{ background: 'transparent', color: isDark ? '#B5B1A8' : '#5F5D57', border: 'none', fontWeight: 600, cursor: 'pointer', fontSize: '13px' }}>
                                        Cancel
                                    </button>
                                ) : (
                                    <button type="button" onClick={prevStep} style={{ background: isDark ? '#1B1B1F' : '#F5F3EE', color: isDark ? '#F8F7F2' : '#17171A', border: isDark ? '1px solid #2A2A2F' : '1px solid #D8D3C8', padding: '8px 20px', borderRadius: '8px', fontWeight: 600, cursor: 'pointer', fontSize: '13px' }}>
                                        ← Back
                                    </button>
                                )}

                                {step < 4 ? (
                                    <button 
                                        type="button" 
                                        onClick={nextStep} 
                                        disabled={!isCurrentStepValid}
                                        style={{ 
                                            background: isCurrentStepValid ? 'linear-gradient(135deg, #D4AF5A 0%, #C9A227 100%)' : (isDark ? 'rgba(255,255,255,0.08)' : '#EAE7DF'), 
                                            color: isCurrentStepValid ? '#0D0D0F' : (isDark ? 'rgba(255,255,255,0.3)' : '#AAA69D'), 
                                            border: 'none', 
                                            padding: '10px 24px', 
                                            borderRadius: '8px', 
                                            fontWeight: 800, 
                                            cursor: isCurrentStepValid ? 'pointer' : 'not-allowed', 
                                            fontSize: '13px',
                                            transition: 'all 0.2s',
                                            boxShadow: isCurrentStepValid ? '0 4px 16px rgba(212,175,90,0.25)' : 'none',
                                            opacity: isCurrentStepValid ? 1 : 0.6
                                        }}
                                    >
                                        Next Step →
                                    </button>
                                ) : (
                                    <PrimaryButton 
                                        disabled={processing || !isAllDataValid} 
                                        style={{ 
                                            padding: '10px 24px', 
                                            fontSize: '14px',
                                            opacity: (processing || !isAllDataValid) ? 0.5 : 1,
                                            cursor: (processing || !isAllDataValid) ? 'not-allowed' : 'pointer'
                                        }}
                                    >
                                        {processing ? 'Processing...' : (hasNewCardOrders ? 'Complete & Checkout' : 'Activate Team Members')}
                                    </PrimaryButton>
                                )}
                            </div>
                        </form>
                    </div>
                )}

                {/* SUB-ACCOUNTS LIST TABLE */}
                {sub_accounts.length === 0 ? (
                    <EmptyState
                        icon={<Users className="w-8 h-8" />}
                        title="No Team Representatives Yet"
                        description="Manage your organization's representatives, digital business cards, and hardware assignments. Click '+ Add Team Members' to start."
                        actionLabel="+ Add Team Members"
                        onAction={() => setShowWizard(true)}
                    />
                ) : (
                    <div style={{ 
                        background: isDark ? '#151518' : '#FFFFFF', 
                        border: isDark ? '1px solid #2A2A2F' : '1px solid #E5E1D8', 
                        borderRadius: '16px', 
                        overflow: 'hidden',
                        boxShadow: isDark ? 'none' : '0 4px 20px rgba(0,0,0,0.04)'
                    }}>
                        <table className="responsive-table" style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
                            <thead>
                                <tr style={{ background: isDark ? '#1B1B1F' : '#F8F6F1', borderBottom: isDark ? '1px solid #2A2A2F' : '1px solid #E5E1D8' }}>
                                    <th style={{ padding: '16px', fontWeight: 700, color: isDark ? '#77746D' : '#5F5D57', textTransform: 'uppercase', fontSize: '11px', letterSpacing: '0.05em' }}>Representative</th>
                                    <th style={{ padding: '16px', fontWeight: 700, color: isDark ? '#77746D' : '#5F5D57', textTransform: 'uppercase', fontSize: '11px', letterSpacing: '0.05em' }}>Role / Dept</th>
                                    <th style={{ padding: '16px', fontWeight: 700, color: isDark ? '#77746D' : '#5F5D57', textTransform: 'uppercase', fontSize: '11px', letterSpacing: '0.05em' }}>Account Status</th>
                                    <th style={{ padding: '16px', fontWeight: 700, color: isDark ? '#77746D' : '#5F5D57', textTransform: 'uppercase', fontSize: '11px', letterSpacing: '0.05em' }}>Hardware Smart Card</th>
                                    <th style={{ padding: '16px', fontWeight: 700, color: isDark ? '#77746D' : '#5F5D57', textTransform: 'uppercase', fontSize: '11px', letterSpacing: '0.05em', textAlign: 'right' }}>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {sub_accounts.map((member) => {
                                    const card = member.nfc_cards?.[0];
                                    const isActive = member.is_active !== false;

                                    return (
                                        <tr key={member.id} style={{ borderBottom: isDark ? '1px solid #222226' : '1px solid #EAE7DF', opacity: isActive ? 1 : 0.65 }}>
                                            <td data-label="Representative" data-primary="true" style={{ padding: '16px' }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                                    <div style={{ 
                                                        width: '38px', 
                                                        height: '38px', 
                                                        borderRadius: '50%', 
                                                        background: 'linear-gradient(135deg, #D4AF5A, #A98225)', 
                                                        display: 'flex', 
                                                        alignItems: 'center', 
                                                        justifyContent: 'center', 
                                                        fontWeight: 900, 
                                                        color: '#0D0D0F', 
                                                        fontSize: '14px', 
                                                        overflow: 'hidden',
                                                        flexShrink: 0
                                                    }}>
                                                        {member.profile_data?.avatar ? (
                                                            <img src={member.profile_data.avatar} alt={member.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                                        ) : (
                                                            member.name.charAt(0)
                                                        )}
                                                    </div>
                                                    <div>
                                                        <div style={{ fontWeight: 700, color: isDark ? '#F8F7F2' : '#17171A', fontSize: '14px' }}>{member.name}</div>
                                                        <div style={{ fontSize: '12px', color: isDark ? '#D4AF5A' : '#A98225' }}>@{member.username}</div>
                                                        <div style={{ fontSize: '11px', color: isDark ? '#77746D' : '#77746D' }}>{member.email}</div>
                                                    </div>
                                                </div>
                                            </td>

                                            <td data-label="Role / Dept" style={{ padding: '16px' }}>
                                                <div style={{ fontWeight: 600, color: isDark ? '#F8F7F2' : '#17171A' }}>
                                                    {member.profile_data?.job_title || 'Representative'}
                                                </div>
                                                <div style={{ fontSize: '11px', color: isDark ? '#77746D' : '#77746D' }}>
                                                    {member.profile_data?.department || 'General Staff'}
                                                </div>
                                            </td>

                                            <td data-label="Account Status" style={{ padding: '16px' }}>
                                                <button
                                                    onClick={() => toggleStatus(member)}
                                                    title="Click to toggle Active/Inactive"
                                                    style={{
                                                        background: isActive ? (isDark ? 'rgba(52,211,153,0.1)' : 'rgba(52,168,120,0.1)') : 'rgba(239,68,68,0.1)',
                                                        color: isActive ? (isDark ? '#34d399' : '#1e7e53') : '#f87171',
                                                        border: `1px solid ${isActive ? (isDark ? 'rgba(52,211,153,0.25)' : 'rgba(52,168,120,0.25)') : 'rgba(239,68,68,0.25)'}`,
                                                        padding: '4px 10px',
                                                        borderRadius: '99px',
                                                        fontSize: '11px',
                                                        fontWeight: 700,
                                                        cursor: 'pointer',
                                                        display: 'inline-flex',
                                                        alignItems: 'center',
                                                        gap: '6px'
                                                    }}
                                                >
                                                    {isActive ? (
                                                        <><UserCheck className="w-3.5 h-3.5" /> Active</>
                                                    ) : (
                                                        <><UserX className="w-3.5 h-3.5" /> Inactive</>
                                                    )}
                                                </button>
                                            </td>

                                            <td data-label="Hardware Smart Card" style={{ padding: '16px' }}>
                                                {card ? (
                                                    <div>
                                                        <span style={{ color: isDark ? '#34d399' : '#1e7e53', fontWeight: 700, fontSize: '12px', display: 'flex', alignItems: 'center', gap: '5px' }}>
                                                            <CheckCircle className="w-3.5 h-3.5" /> Linked: #{card.activation_code}
                                                        </span>
                                                        <div style={{ fontSize: '11px', color: isDark ? '#77746D' : '#77746D', marginTop: '2px' }}>
                                                            {card.card_label || 'Active Smart Card'}
                                                        </div>
                                                    </div>
                                                ) : member.nfc_active ? (
                                                    <span style={{ color: isDark ? '#34d399' : '#1e7e53', fontWeight: 600, fontSize: '12px' }}>● NFC Active</span>
                                                ) : (
                                                    <div>
                                                        <span style={{ color: isDark ? '#77746D' : '#858179', fontSize: '12px' }}>No Card Assigned</span>
                                                        {availablePoolCards.length > 0 && (
                                                            <div style={{ marginTop: '4px' }}>
                                                                <button 
                                                                    onClick={() => { setAssigningMember(member); setSelectedPoolCardId(String(availablePoolCards[0].id)); }}
                                                                    style={{ 
                                                                        background: isDark ? 'rgba(212,175,90,0.12)' : 'rgba(201,162,39,0.08)', 
                                                                        color: isDark ? '#D4AF5A' : '#A98225', 
                                                                        border: `1px solid ${isDark ? 'rgba(212,175,90,0.3)' : 'rgba(201,162,39,0.25)'}`, 
                                                                        padding: '2px 8px', 
                                                                        borderRadius: '6px', 
                                                                        fontSize: '11px', 
                                                                        fontWeight: 700, 
                                                                        cursor: 'pointer' 
                                                                    }}
                                                                >
                                                                    + Assign Card
                                                                </button>
                                                            </div>
                                                        )}
                                                    </div>
                                                )}
                                            </td>

                                            <td data-label="Actions" style={{ padding: '16px', textAlign: 'right' }}>
                                                <div style={{ display: 'inline-flex', gap: '8px', alignItems: 'center' }}>
                                                    <button
                                                        onClick={() => openEditModal(member)}
                                                        style={{ 
                                                            background: isDark ? '#1B1B1F' : '#F5F3EE', 
                                                            color: isDark ? '#F8F7F2' : '#17171A', 
                                                            border: isDark ? '1px solid #2A2A2F' : '1px solid #D8D3C8', 
                                                            borderRadius: '8px', 
                                                            padding: '6px 12px', 
                                                            fontSize: '12px', 
                                                            fontWeight: 600, 
                                                            cursor: 'pointer', 
                                                            display: 'inline-flex', 
                                                            alignItems: 'center', 
                                                            gap: '5px' 
                                                        }}
                                                    >
                                                        <Edit className="w-3.5 h-3.5" /> Edit
                                                    </button>
                                                    <button
                                                        onClick={() => { setOffboardingMember(member); setOffboardAction('deactivate'); setReclaimCard(true); }}
                                                        style={{ background: 'rgba(239,68,68,0.1)', color: '#f87171', border: '1px solid rgba(239,68,68,0.2)', borderRadius: '8px', padding: '6px 12px', fontSize: '12px', fontWeight: 600, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '5px' }}
                                                    >
                                                        <UserMinus className="w-3.5 h-3.5" /> Offboard
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}

            </div>

            {/* ── EDIT MEMBER MODAL ────────────────────────────────────────── */}
            {editingMember && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)', zIndex: 60, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
                    <div style={{ 
                        background: isDark ? '#151518' : '#FFFFFF', 
                        border: isDark ? '1px solid #2A2A2F' : '1px solid #E5E0D8', 
                        borderRadius: '24px', 
                        width: '100%', 
                        maxWidth: '540px', 
                        maxHeight: '90dvh',
                        overflowY: 'auto',
                        padding: '24px', 
                        position: 'relative',
                        boxShadow: isDark ? '0 25px 60px rgba(0,0,0,0.6)' : '0 25px 60px rgba(0,0,0,0.12)'
                    }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                            <h3 style={{ fontSize: '18px', fontWeight: 800, color: isDark ? '#F8F7F2' : '#17171A', margin: 0 }}>
                                Edit Representative Details
                            </h3>
                            <button onClick={() => setEditingMember(null)} style={{ background: 'none', border: 'none', color: isDark ? '#B5B1A8' : '#77746D', cursor: 'pointer' }}>
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={submitEdit}>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '14px' }}>
                                <div>
                                    <InputLabel value="Full Name" />
                                    <TextInput className="w-full mt-1" value={editForm.name} onChange={e => setEditForm({ ...editForm, name: e.target.value })} required />
                                    {editErrors.name && <div style={{ color: '#f87171', fontSize: '11px', marginTop: '4px' }}>{editErrors.name}</div>}
                                </div>
                                <div>
                                    <InputLabel value="Username" />
                                    <TextInput className="w-full mt-1" value={editForm.username} onChange={e => setEditForm({ ...editForm, username: e.target.value })} required />
                                    {editErrors.username && <div style={{ color: '#f87171', fontSize: '11px', marginTop: '4px' }}>{editErrors.username}</div>}
                                </div>
                            </div>

                            <div style={{ marginBottom: '14px' }}>
                                <InputLabel value="Email Address" />
                                <TextInput type="email" className="w-full mt-1" value={editForm.email} onChange={e => setEditForm({ ...editForm, email: e.target.value })} required />
                                {editErrors.email && <div style={{ color: '#f87171', fontSize: '11px', marginTop: '4px' }}>{editErrors.email}</div>}
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '14px' }}>
                                <div>
                                    <InputLabel value="Job Title / Position" />
                                    <TextInput className="w-full mt-1" value={editForm.job_title} onChange={e => setEditForm({ ...editForm, job_title: e.target.value })} placeholder="e.g. Senior Architect" />
                                </div>
                                <div>
                                    <InputLabel value="Department" />
                                    <TextInput className="w-full mt-1" value={editForm.department} onChange={e => setEditForm({ ...editForm, department: e.target.value })} placeholder="e.g. Design Studio" />
                                </div>
                            </div>

                            <div style={{ marginBottom: '14px' }}>
                                <InputLabel value="Direct Contact Phone" />
                                <TextInput className="w-full mt-1" value={editForm.phone} onChange={e => setEditForm({ ...editForm, phone: e.target.value })} placeholder="e.g. +63 917 123 4567" />
                            </div>

                            <div style={{ marginBottom: '24px', paddingTop: '14px', borderTop: isDark ? '1px solid #2A2A2F' : '1px solid #EAE6DF' }}>
                                <InputLabel value="Reset Password (Optional)" />
                                <TextInput type="password" className="w-full mt-1" value={editForm.password} onChange={e => setEditForm({ ...editForm, password: e.target.value })} placeholder="Leave blank to keep existing password" />
                                {editErrors.password && <div style={{ color: '#f87171', fontSize: '11px', marginTop: '4px' }}>{editErrors.password}</div>}
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                                <button 
                                    type="button" 
                                    onClick={() => setEditingMember(null)} 
                                    style={{ 
                                        background: isDark ? '#1B1B1F' : '#F5F3EE', 
                                        color: isDark ? '#F8F7F2' : '#17171A', 
                                        border: isDark ? '1px solid #2A2A2F' : '1px solid #D8D3C8', 
                                        padding: '8px 18px', 
                                        borderRadius: '8px', 
                                        fontWeight: 600, 
                                        cursor: 'pointer', 
                                        fontSize: '13px' 
                                    }}
                                >
                                    Cancel
                                </button>
                                <PrimaryButton 
                                    disabled={editSaving || !editForm.name.trim() || !editForm.username.trim() || !editForm.email.trim()} 
                                    style={{ 
                                        padding: '8px 20px', 
                                        fontSize: '13px',
                                        opacity: (editSaving || !editForm.name.trim() || !editForm.username.trim() || !editForm.email.trim()) ? 0.5 : 1,
                                        cursor: (editSaving || !editForm.name.trim() || !editForm.username.trim() || !editForm.email.trim()) ? 'not-allowed' : 'pointer'
                                    }}
                                >
                                    {editSaving ? 'Saving...' : 'Save Changes'}
                                </PrimaryButton>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* ── SAFE OFFBOARDING MODAL ────────────────────────────────────── */}
            {offboardingMember && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)', zIndex: 60, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
                    <div style={{ 
                        background: isDark ? '#151518' : '#FFFFFF', 
                        border: isDark ? '1px solid #2A2A2F' : '1px solid #E5E0D8', 
                        borderRadius: '24px', 
                        width: '100%', 
                        maxWidth: '580px', 
                        maxHeight: '90dvh',
                        overflowY: 'auto',
                        padding: '24px', 
                        position: 'relative', 
                        boxShadow: isDark ? '0 25px 60px rgba(0,0,0,0.6)' : '0 25px 60px rgba(0,0,0,0.12)' 
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                            <div style={{ width: '42px', height: '42px', borderRadius: '12px', background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#f87171' }}>
                                <AlertTriangle className="w-5 h-5" />
                            </div>
                            <div>
                                <h3 style={{ fontSize: '18px', fontWeight: 800, color: isDark ? '#F8F7F2' : '#17171A', margin: 0 }}>
                                    Offboard Representative
                                </h3>
                                <div style={{ fontSize: '12px', color: isDark ? '#B5B1A8' : '#5F5D57' }}>
                                    Choose how to handle <strong>{offboardingMember.name}</strong> (@{offboardingMember.username})
                                </div>
                            </div>
                        </div>

                        {/* Choice 1: Deactivate & Reclaim */}
                        <div 
                            onClick={() => setOffboardAction('deactivate')}
                            style={{ 
                                padding: '16px', 
                                borderRadius: '14px', 
                                background: offboardAction === 'deactivate' ? (isDark ? 'rgba(212,175,90,0.12)' : 'rgba(201,162,39,0.08)') : (isDark ? '#1B1B1F' : '#F8F6F1'),
                                border: `1px solid ${offboardAction === 'deactivate' ? (isDark ? '#D4AF5A' : '#C9A227') : (isDark ? '#2A2A2F' : '#E5E0D8')}`,
                                cursor: 'pointer',
                                marginBottom: '12px',
                                transition: 'all 0.2s'
                            }}
                        >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
                                <input type="radio" checked={offboardAction === 'deactivate'} onChange={() => setOffboardAction('deactivate')} />
                                <span style={{ fontWeight: 800, color: isDark ? '#F8F7F2' : '#17171A', fontSize: '14px' }}>Option 1: Deactivate & Reclaim Card (Recommended)</span>
                            </div>
                            <ul style={{ margin: '0 0 0 24px', padding: 0, fontSize: '12px', color: isDark ? '#B5B1A8' : '#5F5D57', lineHeight: 1.6 }}>
                                <li>Account is immediately locked and login access is revoked.</li>
                                <li>Physical NFC card is returned to your <strong>Company Card Pool</strong> for your next hire (₱0 free reuse).</li>
                                <li>All captured leads, store quotes, and performance metrics stay with your business.</li>
                            </ul>
                        </div>

                        {/* Choice 2: Convert to Personal */}
                        <div 
                            onClick={() => setOffboardAction('convert_to_personal')}
                            style={{ 
                                padding: '16px', 
                                borderRadius: '14px', 
                                background: offboardAction === 'convert_to_personal' ? (isDark ? 'rgba(212,175,90,0.12)' : 'rgba(201,162,39,0.08)') : (isDark ? '#1B1B1F' : '#F8F6F1'),
                                border: `1px solid ${offboardAction === 'convert_to_personal' ? (isDark ? '#D4AF5A' : '#C9A227') : (isDark ? '#2A2A2F' : '#E5E0D8')}`,
                                cursor: 'pointer',
                                marginBottom: '20px',
                                transition: 'all 0.2s'
                            }}
                        >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
                                <input type="radio" checked={offboardAction === 'convert_to_personal'} onChange={() => setOffboardAction('convert_to_personal')} />
                                <span style={{ fontWeight: 800, color: isDark ? '#F8F7F2' : '#17171A', fontSize: '14px' }}>Option 2: Release to Independent Personal Account</span>
                            </div>
                            <ul style={{ margin: '0 0 0 24px', padding: 0, fontSize: '12px', color: isDark ? '#B5B1A8' : '#5F5D57', lineHeight: 1.6 }}>
                                <li>Member retains their personal login as an independent Personal user.</li>
                                <li>Company details (department, company hours, store access, company portfolio) are stripped.</li>
                                <li>All leads previously captured by this representative are automatically transferred to your business.</li>
                            </ul>
                        </div>

                        {/* Card Reclaim Option */}
                        <div style={{ background: isDark ? '#1B1B1F' : '#F8F6F1', border: isDark ? '1px solid #2A2A2F' : '1px solid #E5E0D8', borderRadius: '12px', padding: '12px 16px', marginBottom: '24px' }}>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}>
                                <input type="checkbox" checked={reclaimCard} onChange={e => setReclaimCard(e.target.checked)} />
                                <span style={{ fontSize: '13px', fontWeight: 600, color: isDark ? '#F8F7F2' : '#17171A' }}>
                                    Reclaim physical NFC card back to Company Hardware Pool
                                </span>
                            </label>
                        </div>

                        {/* Actions */}
                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                            <button 
                                type="button" 
                                onClick={() => setOffboardingMember(null)} 
                                style={{ 
                                    background: isDark ? '#1B1B1F' : '#F5F3EE', 
                                    color: isDark ? '#F8F7F2' : '#17171A', 
                                    border: isDark ? '1px solid #2A2A2F' : '1px solid #D8D3C8', 
                                    padding: '10px 20px', 
                                    borderRadius: '10px', 
                                    fontWeight: 600, 
                                    cursor: 'pointer', 
                                    fontSize: '13px' 
                                }}
                            >
                                Cancel
                            </button>
                            <button onClick={submitOffboard} style={{ background: 'linear-gradient(135deg, #ef4444, #dc2626)', color: 'white', border: 'none', padding: '10px 24px', borderRadius: '10px', fontWeight: 800, cursor: 'pointer', fontSize: '13px' }}>
                                Confirm Offboarding
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* ── ASSIGN CARD MODAL ────────────────────────────────────────── */}
            {assigningMember && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)', zIndex: 60, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
                    <div style={{ 
                        background: isDark ? '#151518' : '#FFFFFF', 
                        border: isDark ? '1px solid #2A2A2F' : '1px solid #E5E0D8', 
                        borderRadius: '24px', 
                        width: '100%', 
                        maxWidth: '480px', 
                        maxHeight: '90dvh',
                        overflowY: 'auto',
                        padding: '24px', 
                        position: 'relative',
                        boxShadow: isDark ? '0 25px 60px rgba(0,0,0,0.6)' : '0 25px 60px rgba(0,0,0,0.12)'
                    }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                            <h3 style={{ fontSize: '18px', fontWeight: 800, color: isDark ? '#F8F7F2' : '#17171A', margin: 0 }}>
                                Assign Card from Company Pool
                            </h3>
                            <button onClick={() => setAssigningMember(null)} style={{ background: 'none', border: 'none', color: isDark ? '#B5B1A8' : '#77746D', cursor: 'pointer' }}>
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <p style={{ fontSize: '13px', color: isDark ? '#B5B1A8' : '#5F5D57', marginBottom: '20px' }}>
                            Assign an available physical card from your company hardware pool to <strong>{assigningMember.name}</strong>. This activates immediately without checkout.
                        </p>

                        <div style={{ marginBottom: '24px' }}>
                            <InputLabel value="Select Available Hardware Card" />
                            <select 
                                value={selectedPoolCardId} 
                                onChange={e => setSelectedPoolCardId(e.target.value)}
                                className="w-full mt-1 rounded-lg px-3 py-2.5 text-sm focus:outline-none"
                                style={{
                                    background: isDark ? '#1B1B1F' : '#F8F6F1',
                                    color: isDark ? '#F8F7F2' : '#17171A',
                                    border: isDark ? '1px solid #2A2A2F' : '1px solid #D8D3C8'
                                }}
                            >
                                {availablePoolCards.map(c => (
                                    <option key={c.id} value={c.id}>
                                        Card #{c.activation_code} {c.card_label ? `(${c.card_label})` : ''}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                            <button 
                                type="button" 
                                onClick={() => setAssigningMember(null)} 
                                style={{ 
                                    background: isDark ? '#1B1B1F' : '#F5F3EE', 
                                    color: isDark ? '#F8F7F2' : '#17171A', 
                                    border: isDark ? '1px solid #2A2A2F' : '1px solid #D8D3C8', 
                                    padding: '8px 18px', 
                                    borderRadius: '8px', 
                                    fontWeight: 600, 
                                    cursor: 'pointer', 
                                    fontSize: '13px' 
                                }}
                            >
                                Cancel
                            </button>
                            <PrimaryButton 
                                onClick={submitAssignCard} 
                                disabled={!selectedPoolCardId || availablePoolCards.length === 0} 
                                style={{ 
                                    padding: '8px 20px', 
                                    fontSize: '13px',
                                    opacity: (!selectedPoolCardId || availablePoolCards.length === 0) ? 0.5 : 1,
                                    cursor: (!selectedPoolCardId || availablePoolCards.length === 0) ? 'not-allowed' : 'pointer'
                                }}
                            >
                                Link & Activate Card
                            </PrimaryButton>
                        </div>
                    </div>
                </div>
            )}

        </DashboardLayout>
    );
}
