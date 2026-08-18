import { useForm, usePage } from '@inertiajs/react';
import { FormEventHandler, useState, useRef } from 'react';
import axios from 'axios';
import { Building, Camera, Star } from 'lucide-react';

export default function UpdatePublicProfileDataForm({ className = '' }: { className?: string }) {
    const user = usePage().props.auth.user as any;
    const pd = user.profile_data || {};

    const [avatarPreview, setAvatarPreview] = useState(pd.avatar || null);
    const [coverPhotoPreview, setCoverPhotoPreview] = useState(pd.cover_photo || null);
    const [uploading, setUploading] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const coverInputRef = useRef<HTMLInputElement>(null);

    const { data, setData, patch, processing, recentlySuccessful } = useForm({
        job_title: pd.job_title || '',
        department: pd.department || '',
        tagline: pd.tagline || '',
        bio: pd.bio || '',
        location: pd.location || '',
        email: pd.email || '',
        phone: pd.phone || '',
        website: pd.website || '',
        calendly_url: pd.calendly_url || '',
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

        setUploading(true);
        const formData = new FormData();
        formData.append('avatar', file);

        try {
            const res = await axios.post('/upload/avatar', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });
            setAvatarPreview(res.data.url);
        } catch (error) {
            console.error('Avatar upload failed', error);
            alert('Failed to upload avatar.');
        } finally {
            setUploading(false);
        }
    };

    const handleCoverPhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files || e.target.files.length === 0) return;
        const file = e.target.files[0];

        setUploading(true);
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
            setUploading(false);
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
        setData("socials", data.socials.filter((_: any, i: number) => i !== index));
    };

    return (
        <section className={className}>
            <header>
                <h2 className="text-lg font-medium text-white">Public Profile Details</h2>
                <p className="mt-1 text-sm text-white/50">
                    Update your public profile information like your bio, tagline, and contact links.
                </p>
            </header>

            <form onSubmit={submit} className="mt-6 space-y-6">

                {user.parent_id && (
                    <div className="bg-violet-500/10 border border-violet-500/30 rounded-xl p-4 flex items-start gap-3 text-sm text-violet-300">
                        <span className="text-xl"><Building className="inline-block w-5 h-5 mr-1 align-text-bottom" /></span>
                        <div>
                            <div className="font-semibold text-violet-200">Business Representative Account</div>
                            <div className="text-xs text-violet-300/80 mt-0.5">
                                You are a representative for your company. Your Job Title and personal contact info will be displayed at the top of your portfolio, while official company details will appear in the main business portfolio section below.
                            </div>
                        </div>
                    </div>
                )}
                
                {/* Avatar Upload */}
                <div>
                    <label className="block text-sm font-medium text-white/70 mb-2">Avatar</label>
                    <div className="flex items-center gap-4">
                        <div 
                            className="w-16 h-16 rounded-xl bg-white/10 flex items-center justify-center overflow-hidden border border-white/20 cursor-pointer"
                            onClick={() => fileInputRef.current?.click()}
                        >
                            {avatarPreview ? (
                                <img src={avatarPreview} alt="Avatar" className="w-full h-full object-cover" />
                            ) : (
                                <span className="text-2xl"><Camera className="inline-block w-5 h-5 mr-1 align-text-bottom" /></span>
                            )}
                        </div>
                        <div>
                            <button
                                type="button"
                                disabled={uploading}
                                onClick={() => fileInputRef.current?.click()}
                                className="px-4 py-2 bg-white/10 text-white rounded-lg text-sm hover:bg-white/20 transition disabled:opacity-50"
                            >
                                {uploading ? "Uploading..." : "Change Avatar"}
                            </button>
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

                {/* Cover Photo Upload */}
                <div>
                    <label className="block text-sm font-medium text-white/70 mb-2">Cover Photo</label>
                    <div className="flex flex-col gap-4">
                        <div 
                            className="w-full h-32 md:h-48 rounded-xl bg-white/10 flex items-center justify-center overflow-hidden border border-white/20 cursor-pointer"
                            onClick={() => coverInputRef.current?.click()}
                        >
                            {coverPhotoPreview ? (
                                <img src={coverPhotoPreview} alt="Cover" className="w-full h-full object-cover" />
                            ) : (
                                <div className="text-center">
                                    <span className="text-3xl block mb-2"><Star className="inline-block w-5 h-5 mr-1 align-text-bottom" /></span>
                                    <span className="text-sm text-white/50">Upload Cover Photo</span>
                                </div>
                            )}
                        </div>
                        <div>
                            <button
                                type="button"
                                disabled={uploading}
                                onClick={() => coverInputRef.current?.click()}
                                className="px-4 py-2 bg-white/10 text-white rounded-lg text-sm hover:bg-white/20 transition disabled:opacity-50"
                            >
                                {uploading ? 'Uploading...' : 'Change Cover Photo'}
                            </button>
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

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-white/70 mb-1">Job Title / Position</label>
                        <input
                            type="text"
                            value={data.job_title}
                            onChange={(e) => setData('job_title', e.target.value)}
                            className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white focus:border-violet-500 focus:ring-violet-500"
                            placeholder="e.g. Lead Architect / Senior Sales Executive"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-white/70 mb-1">Department / Division</label>
                        <input
                            type="text"
                            value={data.department}
                            onChange={(e) => setData('department', e.target.value)}
                            className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white focus:border-violet-500 focus:ring-violet-500"
                            placeholder="e.g. Operations / Marketing"
                        />
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-white/70 mb-1">Tagline</label>
                    <input
                        type="text"
                        value={data.tagline}
                        onChange={(e) => setData('tagline', e.target.value)}
                        className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white focus:border-violet-500 focus:ring-violet-500"
                        placeholder="e.g. Passionate about designing sustainable tech solutions"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-white/70 mb-1">Bio</label>
                    <textarea
                        value={data.bio}
                        onChange={(e) => setData('bio', e.target.value)}
                        className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white focus:border-violet-500 focus:ring-violet-500"
                        rows={4}
                        placeholder="Tell the world about yourself..."
                    />
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-white/70 mb-1">Location</label>
                        <input
                            type="text"
                            value={data.location}
                            onChange={(e) => setData('location', e.target.value)}
                            className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white focus:border-violet-500 focus:ring-violet-500"
                            placeholder="e.g. New York, USA"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-white/70 mb-1">Phone</label>
                        <input
                            type="text"
                            value={data.phone}
                            onChange={(e) => setData('phone', e.target.value)}
                            className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white focus:border-violet-500 focus:ring-violet-500"
                            placeholder="e.g. +1 234 567 890"
                        />
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-white/70 mb-1">Public Email</label>
                    <input
                        type="email"
                        value={data.email}
                        onChange={(e) => setData('email', e.target.value)}
                        className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white focus:border-violet-500 focus:ring-violet-500"
                        placeholder="hello@example.com"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-white/70 mb-1">Website</label>
                    <input
                        type="url"
                        value={data.website}
                        onChange={(e) => setData('website', e.target.value)}
                        className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white focus:border-violet-500 focus:ring-violet-500"
                        placeholder="https://yourwebsite.com"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-white/70 mb-1">Booking Link (Calendly)</label>
                    <input
                        type="url"
                        value={data.calendly_url}
                        onChange={(e) => setData('calendly_url', e.target.value)}
                        className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white focus:border-violet-500 focus:ring-violet-500"
                        placeholder="https://calendly.com/your-username"
                    />
                </div>

                {/* Business Specific Fields */}
                {user.account_type === 'business' && (
                    <div className="space-y-6 border-t border-white/10 pt-6 mt-6">
                        <h3 className="text-md font-medium text-white/90">Business Details</h3>
                        
                        <div>
                            <label className="block text-sm font-medium text-white/70 mb-1">Physical Address</label>
                            <input
                                type="text"
                                value={data.address}
                                onChange={(e) => setData('address', e.target.value)}
                                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white focus:border-violet-500 focus:ring-violet-500"
                                placeholder="e.g. 123 Business Rd, Tech City, 10001"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-white/70 mb-1">Business Hours</label>
                            <input
                                type="text"
                                value={data.business_hours}
                                onChange={(e) => setData('business_hours', e.target.value)}
                                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white focus:border-violet-500 focus:ring-violet-500"
                                placeholder="e.g. Mon-Fri: 9AM - 5PM"
                            />
                        </div>
                    </div>
                )}

                {/* Socials */}
                <div>
                    <label className="block text-sm font-medium text-white/70 mb-2">Social Links</label>
                    {data.socials.map((social: any, idx: number) => (
                        <div key={idx} className="flex items-center gap-2 mb-2">
                            <select
                                value={social.platform}
                                onChange={(e) => updateSocial(idx, 'platform', e.target.value)}
                                className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white focus:border-violet-500"
                            >
                                <option value="linkedin" className="text-black">LinkedIn</option>
                                <option value="twitter" className="text-black">Twitter</option>
                                <option value="instagram" className="text-black">Instagram</option>
                                <option value="facebook" className="text-black">Facebook</option>
                                <option value="github" className="text-black">GitHub</option>
                                <option value="youtube" className="text-black">YouTube</option>
                                <option value="tiktok" className="text-black">TikTok</option>
                            </select>
                            <input
                                type="url"
                                value={social.url}
                                onChange={(e) => updateSocial(idx, 'url', e.target.value)}
                                className="flex-1 bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white focus:border-violet-500"
                                placeholder="https://..."
                                required
                            />
                            <button
                                type="button"
                                onClick={() => removeSocial(idx)}
                                className="p-2 text-red-400 hover:text-red-300 bg-red-400/10 rounded-lg"
                            >
                                ✕
                            </button>
                        </div>
                    ))}
                    <button
                        type="button"
                        onClick={addSocial}
                        className="mt-2 text-sm text-violet-400 hover:text-violet-300 font-medium flex items-center gap-1"
                    >
                        <span>+</span> Add Social Link
                    </button>
                </div>

                <div className="flex items-center gap-4">
                    <button disabled={processing} className="px-6 py-2 bg-gradient-to-r from-violet-600 to-purple-600 text-white rounded-lg font-medium hover:brightness-110 transition disabled:opacity-50">
                        Save Public Profile
                    </button>

                    {recentlySuccessful && (
                        <p className="text-sm text-emerald-400">Saved.</p>
                    )}
                </div>
            </form>
        </section>
    );
}
