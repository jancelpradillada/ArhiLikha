import { useForm, usePage, Link } from '@inertiajs/react';
import { FormEventHandler, useState, useRef } from 'react';
import axios from 'axios';
import { 
    Building, 
    Camera, 
    Star, 
    Globe, 
    Mail, 
    Phone, 
    MapPin, 
    Video, 
    Share2, 
    Plus, 
    Trash2, 
    CheckCircle2, 
    Clock, 
    Briefcase,
    Sparkles,
    Image as ImageIcon
} from 'lucide-react';
import { Transition } from '@headlessui/react';

interface UpdatePublicProfileDataFormProps {
    className?: string;
    section?: 'brand' | 'contact' | 'socials' | 'all';
}

export default function UpdatePublicProfileDataForm({ 
    className = '',
    section = 'all'
}: UpdatePublicProfileDataFormProps) {
    const user = usePage().props.auth.user as any;
    const pd = user.profile_data || {};
    const isBusiness = user.account_type === 'business' && !user.parent_id;

    const [avatarPreview, setAvatarPreview] = useState(pd.avatar || null);
    const [coverPhotoPreview, setCoverPhotoPreview] = useState(pd.cover_photo || null);
    const [uploadingAvatar, setUploadingAvatar] = useState(false);
    const [uploadingCover, setUploadingCover] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const coverInputRef = useRef<HTMLInputElement>(null);

    const { data, setData, patch, processing, recentlySuccessful, errors } = useForm({
        name: user.name || '',
        job_title: pd.job_title || '',
        department: pd.department || '',
        industry: pd.industry || '',
        tagline: pd.tagline || '',
        bio: pd.bio || '',
        location: pd.location || '',
        email: pd.email || '',
        phone: pd.phone || '',
        website: pd.website || '',
        calendly_url: pd.calendly_url || '',
        google_meet_link: pd.google_meet_link || '',
        business_hours: pd.business_hours || '',
        address: pd.address || '',
        socials: pd.socials || [],
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        patch(route('profile.data.update'), {
            preserveScroll: true,
        });
    };

    const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files || e.target.files.length === 0) return;
        const file = e.target.files[0];

        setUploadingAvatar(true);
        const formData = new FormData();
        formData.append('avatar', file);

        try {
            const res = await axios.post('/upload/avatar', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });
            setAvatarPreview(res.data.url);
        } catch (error) {
            console.error('Avatar upload failed', error);
            alert('Failed to upload image.');
        } finally {
            setUploadingAvatar(false);
        }
    };

    const handleCoverPhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files || e.target.files.length === 0) return;
        const file = e.target.files[0];

        setUploadingCover(true);
        const formData = new FormData();
        formData.append('cover_photo', file);

        try {
            const res = await axios.post('/upload/cover-photo', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });
            setCoverPhotoPreview(res.data.url);
        } catch (error) {
            console.error('Cover photo upload failed', error);
            alert('Failed to upload cover photo.');
        } finally {
            setUploadingCover(false);
        }
    };

    const addSocial = () => {
        setData('socials', [...data.socials, { platform: 'linkedin', url: '' }]);
    };

    const updateSocial = (index: number, key: 'platform' | 'url', value: string) => {
        const newSocials = [...data.socials];
        newSocials[index][key] = value;
        setData('socials', newSocials);
    };

    const removeSocial = (index: number) => {
        setData('socials', data.socials.filter((_: any, i: number) => i !== index));
    };

    const showBrand = section === 'all' || section === 'brand';
    const showContact = section === 'all' || section === 'contact';
    const showSocials = section === 'all' || section === 'socials';

    // Contextual Header based on section
    const getHeader = () => {
        if (section === 'brand') {
            return {
                icon: <ImageIcon className="w-5 h-5 text-[#D4AF5A]" />,
                title: isBusiness ? "Brand Identity & Corporate Narrative" : "Brand Identity & Narrative Bio",
                desc: isBusiness 
                    ? "Manage your company logo, banner hero, industry classification, and public story."
                    : "Customize your avatar, cover banner, professional role, and personal narrative bio.",
                buttonText: isBusiness ? "Save Brand Assets & Bio" : "Save Brand & Bio"
            };
        }
        if (section === 'contact') {
            return {
                icon: <MapPin className="w-5 h-5 text-[#D4AF5A]" />,
                title: isBusiness ? "Corporate Coordinates & Operations" : "Direct Contact & Coordinates",
                desc: isBusiness 
                    ? "Specify your headquarters, customer hotline, official email, website, and operating hours."
                    : "Update your city, phone, public contact email, and primary portfolio website.",
                buttonText: "Save Contact Coordinates"
            };
        }
        if (section === 'socials') {
            return {
                icon: <Share2 className="w-5 h-5 text-[#D4AF5A]" />,
                title: "Virtual Meetings & Connected Networks",
                desc: "Set your permanent Google Meet room, external booking scheduler, and social media channels.",
                buttonText: "Save Meetings & Networks"
            };
        }
        return {
            icon: <Globe className="w-5 h-5 text-[#D4AF5A]" />,
            title: isBusiness ? "Business Public Profile & Brand Hub" : "Public Digital Profile & Card Identity",
            desc: isBusiness 
                ? "Configure the company brand assets, industry expertise, and contact channels showcased on your corporate card."
                : "Personalize the biography, avatar, banner, and networking links seen by everyone who taps your NFC card.",
            buttonText: isBusiness ? "Save Business Profile" : "Save Public Profile"
        };
    };

    const headerInfo = getHeader();

    return (
        <section className={className}>
            <header className="border-b t-border pb-5">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#D4AF5A]/10 border border-[#D4AF5A]/30 flex items-center justify-center shrink-0">
                        {headerInfo.icon}
                    </div>
                    <div>
                        <h2 className="text-lg font-semibold t-text-primary tracking-tight">
                            {headerInfo.title}
                        </h2>
                        <p className="text-xs t-text-muted mt-0.5">
                            {headerInfo.desc}
                        </p>
                    </div>
                </div>
            </header>

            <form onSubmit={submit} className="mt-6 space-y-6">
                {user.parent_id && showBrand && (
                    <div className="bg-violet-500/10 border border-[#D4AF5A]/30 rounded-2xl p-4 flex items-start gap-3.5 text-sm t-text-secondary">
                        <Building className="w-5 h-5 shrink-0 mt-0.5 text-[#D4AF5A]" />
                        <div>
                            <div className="font-semibold t-text-primary">Business Representative Profile</div>
                            <div className="text-xs t-text-secondary/80 mt-1 leading-relaxed">
                                You are an authenticated team representative. Your job title and personal channels will be pinned to the card header, while the organization's corporate services will appear below.
                            </div>
                        </div>
                    </div>
                )}

                {/* Section 1: Visual Assets & Narrative (Brand) */}
                {showBrand && (
                    <div className="space-y-6">
                        {/* Visual Assets (Avatar & Cover) */}
                        <div className="space-y-4">
                            <h3 className="text-xs font-semibold text-[#D4AF5A] uppercase tracking-wider flex items-center gap-2">
                                <ImageIcon className="w-4 h-4" />
                                Visual Brand Assets
                            </h3>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                                {/* Avatar / Logo Card */}
                                <div className="p-5 rounded-2xl t-bg-subtle border t-border space-y-4">
                                    <label className="block text-xs font-semibold t-text-secondary uppercase tracking-wider">
                                        {isBusiness ? "Company Logo" : "Profile Avatar"}
                                    </label>

                                    <div className="flex items-center gap-4">
                                        <div 
                                            className="relative w-20 h-20 rounded-2xl t-bg-surface flex items-center justify-center overflow-hidden border-2 t-border cursor-pointer group shadow-inner"
                                            onClick={() => fileInputRef.current?.click()}
                                        >
                                            {avatarPreview ? (
                                                <img src={avatarPreview} alt={isBusiness ? "Company Logo" : "Avatar"} className="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
                                            ) : (
                                                isBusiness ? (
                                                    <Building className="w-8 h-8 text-purple-400" />
                                                ) : (
                                                    <Camera className="w-7 h-7 t-text-muted group-hover:t-text-primary transition" />
                                                )
                                            )}
                                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition">
                                                <Camera className="w-5 h-5 text-white" />
                                            </div>
                                        </div>

                                        <div className="space-y-2">
                                            <button
                                                type="button"
                                                disabled={uploadingAvatar}
                                                onClick={() => fileInputRef.current?.click()}
                                                className="px-3.5 py-1.5 t-bg-subtle hover:t-bg-soft t-text-primary rounded-xl text-xs font-medium border t-border transition disabled:opacity-50"
                                            >
                                                {uploadingAvatar ? "Uploading..." : (isBusiness ? "Change Logo" : "Change Avatar")}
                                            </button>
                                            <p className="text-[11px] t-text-muted leading-snug">
                                                Square image, at least 400×400px.
                                            </p>
                                            <input 
                                                type="file" 
                                                className="hidden" 
                                                ref={fileInputRef} 
                                                accept="image/*"
                                                onChange={handleAvatarUpload}
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* Cover Photo / Banner Card */}
                                <div className="md:col-span-2 p-5 rounded-2xl t-bg-subtle border t-border space-y-4">
                                    <label className="block text-xs font-semibold t-text-secondary uppercase tracking-wider">
                                        {isBusiness ? "Corporate Banner Header" : "Profile Cover Banner"}
                                    </label>

                                    <div className="flex flex-col sm:flex-row gap-4 items-center">
                                        <div 
                                            className="relative w-full sm:w-60 h-24 rounded-2xl t-bg-surface flex items-center justify-center overflow-hidden border t-border cursor-pointer group shadow-inner"
                                            onClick={() => coverInputRef.current?.click()}
                                        >
                                            {coverPhotoPreview ? (
                                                <img src={coverPhotoPreview} alt="Cover Banner" className="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
                                            ) : (
                                                <div className="text-center p-3">
                                                    <Star className="w-5 h-5 mx-auto mb-1 t-text-muted group-hover:text-amber-400 transition" />
                                                    <span className="text-[11px] t-text-muted">{isBusiness ? "Upload Brand Banner" : "Upload Cover Image"}</span>
                                                </div>
                                            )}
                                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition">
                                                <Camera className="w-5 h-5 text-white" />
                                            </div>
                                        </div>

                                        <div className="space-y-2">
                                            <button
                                                type="button"
                                                disabled={uploadingCover}
                                                onClick={() => coverInputRef.current?.click()}
                                                className="px-3.5 py-1.5 t-bg-subtle hover:t-bg-soft t-text-primary rounded-xl text-xs font-medium border t-border transition disabled:opacity-50"
                                            >
                                                {uploadingCover ? 'Uploading...' : (isBusiness ? 'Change Banner' : 'Change Cover Photo')}
                                            </button>
                                            <p className="text-[11px] t-text-muted leading-snug">
                                                Displays atop your public portfolio card.
                                            </p>
                                            <input 
                                                type="file" 
                                                className="hidden" 
                                                ref={coverInputRef} 
                                                accept="image/*"
                                                onChange={handleCoverPhotoUpload}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Professional Identity Fields */}
                        <div className="space-y-4 pt-2 border-t t-border">
                            <h3 className="text-xs font-semibold text-[#D4AF5A] uppercase tracking-wider flex items-center gap-2">
                                <Briefcase className="w-4 h-4" />
                                {isBusiness ? "Corporate Overview & Specialization" : "Professional Title & Narrative"}
                            </h3>

                            {isBusiness ? (
                                <>
                                    <div>
                                        <label className="block text-xs font-semibold t-text-secondary uppercase tracking-wider mb-1.5">Business / Organization Name</label>
                                        <input
                                            type="text"
                                            value={data.name}
                                            onChange={(e) => setData('name', e.target.value)}
                                            className="w-full t-input rounded-xl px-4 py-2.5 text-sm transition font-medium"
                                            placeholder="e.g. Studio Likha Architecture"
                                            required
                                        />
                                        <p className="text-[11px] t-text-muted mt-1 leading-snug">
                                            Official corporate legal entity or studio name shown on your digital NFC card and public portfolio.
                                        </p>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                        <div>
                                            <label className="block text-xs font-semibold t-text-secondary uppercase tracking-wider mb-1.5">Industry / Category</label>
                                            <input
                                                type="text"
                                                value={data.industry}
                                                onChange={(e) => setData('industry', e.target.value)}
                                                className="w-full t-input rounded-xl px-4 py-2.5 text-sm transition"
                                                placeholder="e.g. Architecture & Design / Tech Agency"
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-xs font-semibold t-text-secondary uppercase tracking-wider mb-1.5">Company Slogan</label>
                                            <input
                                                type="text"
                                                value={data.tagline}
                                                onChange={(e) => setData('tagline', e.target.value)}
                                                className="w-full t-input rounded-xl px-4 py-2.5 text-sm transition"
                                                placeholder="e.g. Designing sustainable, modern spaces"
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-xs font-semibold t-text-secondary uppercase tracking-wider mb-1.5">Company Overview / About Us</label>
                                        <textarea
                                            value={data.bio}
                                            onChange={(e) => setData('bio', e.target.value)}
                                            className="w-full t-textarea rounded-xl px-4 py-3 text-sm transition"
                                            rows={4}
                                            placeholder="Tell clients and partners about your company, history, mission, and key services..."
                                        />
                                    </div>
                                </>
                            ) : (
                                <>
                                    <div>
                                        <label className="block text-xs font-semibold t-text-secondary uppercase tracking-wider mb-1.5">Public Display Name</label>
                                        <input
                                            type="text"
                                            value={data.name}
                                            onChange={(e) => setData('name', e.target.value)}
                                            className="w-full t-input rounded-xl px-4 py-2.5 text-sm transition font-medium"
                                            placeholder="e.g. Arch. Maria Santos"
                                            required
                                        />
                                        <p className="text-[11px] t-text-muted mt-1 leading-snug">
                                            The professional name cardholders and clients see across your digital card and portfolio.
                                        </p>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                        <div>
                                            <label className="block text-xs font-semibold t-text-secondary uppercase tracking-wider mb-1.5">Job Title / Role</label>
                                            <input
                                                type="text"
                                                value={data.job_title}
                                                onChange={(e) => setData('job_title', e.target.value)}
                                                className="w-full t-input rounded-xl px-4 py-2.5 text-sm transition"
                                                placeholder="e.g. Principal Architect / Creative Director"
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-xs font-semibold t-text-secondary uppercase tracking-wider mb-1.5">Department / Team</label>
                                            <input
                                                type="text"
                                                value={data.department}
                                                onChange={(e) => setData('department', e.target.value)}
                                                className="w-full t-input rounded-xl px-4 py-2.5 text-sm transition"
                                                placeholder="e.g. Design & Engineering"
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-xs font-semibold t-text-secondary uppercase tracking-wider mb-1.5">Headline / Tagline</label>
                                        <input
                                            type="text"
                                            value={data.tagline}
                                            onChange={(e) => setData('tagline', e.target.value)}
                                            className="w-full t-input rounded-xl px-4 py-2.5 text-sm transition"
                                            placeholder="e.g. Crafting bespoke architectural identities for modern living"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-xs font-semibold t-text-secondary uppercase tracking-wider mb-1.5">Biography & Mission</label>
                                        <textarea
                                            value={data.bio}
                                            onChange={(e) => setData('bio', e.target.value)}
                                            className="w-full t-textarea rounded-xl px-4 py-3 text-sm transition"
                                            rows={4}
                                            placeholder="Introduce your background, achievements, and what inspires your craft..."
                                        />
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                )}

                {/* Section 2: Contact Channels & Location */}
                {showContact && (
                    <div className="space-y-5">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <div>
                                <label className="block text-xs font-semibold t-text-secondary uppercase tracking-wider mb-1.5">
                                    {isBusiness ? "Headquarters City" : "City / Region"}
                                </label>
                                <input
                                    type="text"
                                    value={data.location}
                                    onChange={(e) => setData('location', e.target.value)}
                                    className="w-full t-input rounded-xl px-4 py-2.5 text-sm transition"
                                    placeholder={isBusiness ? "e.g. BGC, Taguig City, Philippines" : "e.g. Manila, Philippines"}
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold t-text-secondary uppercase tracking-wider mb-1.5">
                                    {isBusiness ? "Business Phone" : "Contact Phone Number"}
                                </label>
                                <input
                                    type="text"
                                    value={data.phone}
                                    onChange={(e) => setData('phone', e.target.value)}
                                    className="w-full t-input rounded-xl px-4 py-2.5 text-sm transition"
                                    placeholder="+63 912 345 6789"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <div>
                                <label className="block text-xs font-semibold t-text-secondary uppercase tracking-wider mb-1.5">
                                    {isBusiness ? "Inquiry Email" : "Public Contact Email"}
                                </label>
                                <input
                                    type="email"
                                    value={data.email}
                                    onChange={(e) => setData('email', e.target.value)}
                                    className="w-full t-input rounded-xl px-4 py-2.5 text-sm transition"
                                    placeholder={isBusiness ? "contact@company.com" : "hello@personal.com"}
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold t-text-secondary uppercase tracking-wider mb-1.5">
                                    {isBusiness ? "Official Website" : "Website or Portfolio"}
                                </label>
                                <input
                                    type="text"
                                    value={data.website}
                                    onChange={(e) => setData('website', e.target.value)}
                                    className="w-full t-input rounded-xl px-4 py-2.5 text-sm transition"
                                    placeholder="https://yourwebsite.com"
                                />
                                {errors.website && <p className="mt-1.5 text-xs text-rose-400">{errors.website}</p>}
                            </div>
                        </div>

                        {/* Business Specific Details */}
                        {user.account_type === 'business' && (
                            <div className="space-y-5 border-t t-border pt-5 mt-5">
                                <h3 className="text-xs font-semibold text-[#D4AF5A] uppercase tracking-wider flex items-center gap-2">
                                    <Clock className="w-4 h-4" />
                                    Office Location & Operating Hours
                                </h3>
                                
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                    <div>
                                        <label className="block text-xs font-semibold t-text-secondary uppercase tracking-wider mb-1.5">Full Physical Office Address</label>
                                        <input
                                            type="text"
                                            value={data.address}
                                            onChange={(e) => setData('address', e.target.value)}
                                            className="w-full t-input rounded-xl px-4 py-2.5 text-sm transition"
                                            placeholder="Unit 402, High Street Corporate Tower, BGC, Taguig"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-xs font-semibold t-text-secondary uppercase tracking-wider mb-1.5">Office / Operating Hours</label>
                                        <input
                                            type="text"
                                            value={data.business_hours}
                                            onChange={(e) => setData('business_hours', e.target.value)}
                                            className="w-full t-input rounded-xl px-4 py-2.5 text-sm transition"
                                            placeholder="Mon - Fri: 8:00 AM - 5:00 PM"
                                        />
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* Section 3: Meetings & Social Networks */}
                {showSocials && (
                    <div className="space-y-6">
                        {/* Virtual Meeting Hub */}
                        <div className="p-5 rounded-2xl t-bg-subtle border t-border space-y-4">
                            <div>
                                <div className="flex items-center justify-between mb-1.5">
                                    <label className="block text-xs font-semibold t-text-secondary uppercase tracking-wider">
                                        Google Meet Room URL
                                    </label>
                                    <Link href="/dashboard/meetings" className="text-xs text-[#D4AF5A] hover:t-text-secondary font-medium">
                                        Open Meetings Hub →
                                    </Link>
                                </div>
                                <input
                                    type="url"
                                    value={data.google_meet_link}
                                    onChange={(e) => setData('google_meet_link', e.target.value)}
                                    className="w-full t-input rounded-xl px-4 py-2.5 font-mono text-xs transition"
                                    placeholder="https://meet.google.com/xxx-yyyy-zzz"
                                />
                                <p className="mt-1.5 text-[11px] t-text-muted">
                                    When set, an instant "Schedule Meeting" action button appears on your public profile card.
                                </p>
                                {errors.google_meet_link && <p className="mt-1 text-xs text-rose-400">{errors.google_meet_link}</p>}
                            </div>

                            <div className="border-t t-border pt-4">
                                <label className="block text-xs font-semibold t-text-muted uppercase tracking-wider mb-1.5">
                                    External Booking Link (Calendly / Cal.com Override)
                                </label>
                                <input
                                    type="url"
                                    value={data.calendly_url}
                                    onChange={(e) => setData('calendly_url', e.target.value)}
                                    className="w-full t-input rounded-xl px-4 py-2.5 font-mono text-xs transition"
                                    placeholder="https://calendly.com/your-calendar"
                                />
                                <p className="mt-1.5 text-[11px] t-text-muted">
                                    Leave blank to use ArhiLikha's native meeting scheduler.
                                </p>
                                {errors.calendly_url && <p className="mt-1 text-xs text-rose-400">{errors.calendly_url}</p>}
                            </div>
                        </div>

                        {/* Connected Social & Professional Networks */}
                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <h3 className="text-xs font-semibold text-[#D4AF5A] uppercase tracking-wider flex items-center gap-2">
                                    <Share2 className="w-4 h-4" />
                                    {isBusiness ? "Corporate Social Channels" : "Connected Social Networks"}
                                </h3>
                                <button
                                    type="button"
                                    onClick={addSocial}
                                    className="inline-flex items-center gap-1.5 text-xs text-[#D4AF5A] hover:t-text-secondary font-semibold px-3 py-1.5 rounded-lg bg-[#D4AF5A]/10 hover:bg-[#D4AF5A]/20 border border-[#D4AF5A]/30 transition"
                                >
                                    <Plus className="w-3.5 h-3.5" /> Add Network
                                </button>
                            </div>

                            <div className="space-y-3">
                                {data.socials.length === 0 ? (
                                    <div className="p-6 rounded-2xl t-bg-subtle border border-dashed t-border text-center">
                                        <p className="text-xs t-text-muted">No social networks linked yet. Click "Add Network" to attach LinkedIn, GitHub, Instagram, etc.</p>
                                    </div>
                                ) : (
                                    data.socials.map((social: any, idx: number) => (
                                        <div key={idx} className="flex items-center gap-3">
                                            <select
                                                value={social.platform}
                                                onChange={(e) => updateSocial(idx, 'platform', e.target.value)}
                                                className="t-select rounded-xl px-3.5 py-2.5 text-xs font-medium focus:border-[#C9A227] dark:focus:border-[#D4AF5A] transition"
                                            >
                                                <option value="linkedin">LinkedIn</option>
                                                <option value="facebook">Facebook</option>
                                                <option value="instagram">Instagram</option>
                                                <option value="twitter">Twitter / X</option>
                                                <option value="youtube">YouTube</option>
                                                <option value="tiktok">TikTok</option>
                                                <option value="github">GitHub</option>
                                                <option value="whatsapp">WhatsApp</option>
                                                <option value="telegram">Telegram</option>
                                            </select>
                                            <input
                                                type="url"
                                                value={social.url}
                                                onChange={(e) => updateSocial(idx, 'url', e.target.value)}
                                                className="flex-1 t-input rounded-xl px-4 py-2.5 text-xs font-mono transition"
                                                placeholder="https://..."
                                                required
                                            />
                                            <button
                                                type="button"
                                                onClick={() => removeSocial(idx)}
                                                className="p-2.5 text-rose-400 hover:text-rose-300 bg-rose-500/10 hover:bg-rose-500/20 rounded-xl border border-rose-500/20 transition"
                                                title="Remove channel"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {/* Submit Action Bar */}
                <div className="pt-4 border-t t-border flex items-center gap-4">
                    <button 
                        type="submit"
                        disabled={processing} 
                        className="px-6 py-2.5 bg-[#D4AF5A] hover:bg-[#F4D58D] text-[#0D0D0F] font-bold rounded-xl text-xs shadow-md shadow-[#D4AF5A]/20 transition-all duration-200 disabled:opacity-50 active:scale-[0.98]"
                    >
                        {processing ? "Saving Changes..." : headerInfo.buttonText}
                    </button>

                    <Transition
                        show={recentlySuccessful}
                        enter="transition ease-in-out duration-300"
                        enterFrom="opacity-0 translate-x-2"
                        enterTo="opacity-100 translate-x-0"
                        leave="transition ease-in-out duration-300"
                        leaveFrom="opacity-100 translate-x-0"
                        leaveTo="opacity-0 translate-x-2"
                    >
                        <span className="text-xs text-emerald-600 dark:text-emerald-400 font-medium flex items-center gap-1.5 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 rounded-lg">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Saved successfully.
                        </span>
                    </Transition>
                </div>
            </form>
        </section>
    );
}


