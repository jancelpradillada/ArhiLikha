import DashboardLayout from '@/Layouts/DashboardLayout';
import { PageProps } from '@/types';
import { Head, usePage } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import { 
    Sparkles,
    MapPin,
    Share2,
    UserCheck,
    KeyRound,
    AlertTriangle, 
    ExternalLink, 
    Building2,
    ChevronRight,
    Calendar,
    ShieldCheck
} from 'lucide-react';
import DeleteUserForm from './Partials/DeleteUserForm';
import UpdatePasswordForm from './Partials/UpdatePasswordForm';
import UpdateProfileInformationForm from './Partials/UpdateProfileInformationForm';
import UpdatePublicProfileDataForm from './Partials/UpdatePublicProfileDataForm';
import UpdatePrivacySettingsForm from './Partials/UpdatePrivacySettingsForm';

type TabKey = 
    | 'profile-brand' 
    | 'profile-contact' 
    | 'profile-socials' 
    | 'privacy'
    | 'account-info' 
    | 'security' 
    | 'danger';

export default function Edit({
    mustVerifyEmail,
    status,
}: PageProps<{ mustVerifyEmail: boolean; status?: string }>) {
    const { auth } = usePage().props as any;
    const user = auth.user;
    const pd = user?.profile_data || {};
    const avatarUrl = pd.avatar || null;
    const isBusiness = user?.account_type === 'business' && !user?.parent_id;

    // Detect initial tab from location hash if present
    const [activeTab, setActiveTab] = useState<TabKey>('profile-brand');

    useEffect(() => {
        if (typeof window !== 'undefined' && window.location.hash) {
            const hash = window.location.hash.replace('#', '') as any;
            if (hash === 'public-profile') {
                setActiveTab('profile-brand');
            } else if (['profile-brand', 'profile-contact', 'profile-socials', 'privacy', 'account-info', 'security', 'danger'].includes(hash)) {
                setActiveTab(hash);
                if (window.innerWidth < 1024) {
                    setTimeout(() => {
                        const contentPanel = document.getElementById('tab-content-panel');
                        if (contentPanel) {
                            contentPanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
                        }
                    }, 350);
                }
            }
        }
    }, []);

    const handleTabChange = (tab: TabKey) => {
        setActiveTab(tab);
        if (typeof window !== 'undefined') {
            window.history.replaceState(null, '', `#${tab}`);
            if (window.innerWidth < 1024) {
                setTimeout(() => {
                    const contentPanel = document.getElementById('tab-content-panel');
                    if (contentPanel) {
                        contentPanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }
                }, 80);
            }
        }
    };

    const joinedDate = user?.created_at
        ? new Date(user.created_at).toLocaleDateString('en-US', {
              month: 'short',
              year: 'numeric',
          })
        : 'Active Member';

    return (
        <DashboardLayout title="Account Settings">
            <Head title="Account Settings — ArhiLikha" />

            <div className="max-w-7xl mx-auto space-y-6 pb-16">
                {/* Header Strip with Live Card Preview */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b t-border pb-6">
                    <div>
                        <h1 className="text-xl md:text-2xl font-bold t-text-primary tracking-tight">
                            Account & Card Settings
                        </h1>
                        <p className="text-xs t-text-muted mt-1">
                            Fine-tune your public smart card presentation, direct contacts, authentication credentials, and security.
                        </p>
                    </div>

                    {user?.username && (
                        <a
                            href={`/p/${user.username}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[rgba(212,175,90,0.10)] hover:bg-[rgba(212,175,90,0.18)] border border-[rgba(212,175,90,0.35)] text-[#C9A227] dark:text-[#D4AF5A] hover:text-[#D4AF5A] dark:hover:text-[#F4D58D] text-xs font-semibold shadow-sm transition-all self-start sm:self-auto group"
                        >
                            <span>Preview Live Card</span>
                            <ExternalLink className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                        </a>
                    )}
                </div>

                {/* Master-Detail Two-Column Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    {/* Left Sidebar Navigation */}
                    <aside className="lg:col-span-4 xl:col-span-3 space-y-4">
                        {/* Compact Profile Identity Card */}
                        <div className="p-4 rounded-2xl t-bg-card border t-border shadow-xl flex items-center gap-3.5">
                            <div className="relative w-12 h-12 rounded-xl t-bg-surface border border-[rgba(212,175,90,0.30)] overflow-hidden flex items-center justify-center shrink-0 shadow-inner">
                                {avatarUrl ? (
                                    <img src={avatarUrl} alt={user?.name} className="w-full h-full object-cover" />
                                ) : (
                                    <span className="text-base font-bold text-[#D4AF5A]">
                                        {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                                    </span>
                                )}
                                <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-[#34D399] border-2 border-[var(--bg-card)]" title="Online" />
                            </div>

                            <div className="min-w-0 flex-1 space-y-0.5">
                                <h3 className="text-sm font-semibold t-text-primary truncate">{user?.name}</h3>
                                <p className="text-xs text-[#C9A227] dark:text-[#D4AF5A] font-mono truncate">
                                    {user?.username ? `@${user.username}` : 'No username set'}
                                </p>
                                <div className="flex items-center gap-1.5 text-[10px] t-text-muted">
                                    <span>{isBusiness ? 'Business Organization' : 'Smart Digital Card'}</span>
                                </div>
                            </div>
                        </div>

                        {/* Navigation Menu */}
                        <nav className="p-2.5 rounded-2xl t-bg-card border t-border shadow-xl space-y-4">
                            {/* Group 1: Digital Card Settings */}
                            <div>
                                <div className="px-3 pt-2 pb-1.5 text-[10px] font-bold t-text-muted uppercase tracking-wider">
                                    Digital Card & Brand
                                </div>
                                <div className="space-y-1">
                                    <button
                                        type="button"
                                        onClick={() => handleTabChange('profile-brand')}
                                        className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition cursor-pointer ${
                                            activeTab === 'profile-brand'
                                                ? 'bg-[rgba(212,175,90,0.12)] text-[#C9A227] dark:text-[#F4D58D] font-bold shadow-sm border border-[rgba(212,175,90,0.35)]'
                                                : 't-text-secondary hover:t-text-primary hover:bg-black/[0.04] dark:hover:bg-white/[0.04] border border-transparent'
                                        }`}
                                    >
                                        <div className="flex items-center gap-2.5">
                                            <Sparkles className="w-4 h-4 text-[#D4AF5A]" />
                                            <span>Brand & Narrative</span>
                                        </div>
                                        <ChevronRight className="w-3.5 h-3.5 opacity-40" />
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => handleTabChange('profile-contact')}
                                        className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition cursor-pointer ${
                                            activeTab === 'profile-contact'
                                                ? 'bg-[rgba(212,175,90,0.12)] text-[#C9A227] dark:text-[#F4D58D] font-bold shadow-sm border border-[rgba(212,175,90,0.35)]'
                                                : 't-text-secondary hover:t-text-primary hover:bg-black/[0.04] dark:hover:bg-white/[0.04] border border-transparent'
                                        }`}
                                    >
                                        <div className="flex items-center gap-2.5">
                                            <MapPin className="w-4 h-4 text-[#60A5FA]" />
                                            <span>Contact & Coordinates</span>
                                        </div>
                                        <ChevronRight className="w-3.5 h-3.5 opacity-40" />
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => handleTabChange('profile-socials')}
                                        className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition cursor-pointer ${
                                            activeTab === 'profile-socials'
                                                ? 'bg-[rgba(212,175,90,0.12)] text-[#C9A227] dark:text-[#F4D58D] font-bold shadow-sm border border-[rgba(212,175,90,0.35)]'
                                                : 't-text-secondary hover:t-text-primary hover:bg-black/[0.04] dark:hover:bg-white/[0.04] border border-transparent'
                                        }`}
                                    >
                                        <div className="flex items-center gap-2.5">
                                            <Share2 className="w-4 h-4 text-[#D4AF5A]" />
                                            <span>Meetings & Socials</span>
                                        </div>
                                        <ChevronRight className="w-3.5 h-3.5 opacity-40" />
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => handleTabChange('privacy')}
                                        className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition cursor-pointer ${
                                            activeTab === 'privacy'
                                                ? 'bg-[rgba(212,175,90,0.12)] text-[#C9A227] dark:text-[#F4D58D] font-bold shadow-sm border border-[rgba(212,175,90,0.35)]'
                                                : 't-text-secondary hover:t-text-primary hover:bg-black/[0.04] dark:hover:bg-white/[0.04] border border-transparent'
                                        }`}
                                    >
                                        <div className="flex items-center gap-2.5">
                                            <ShieldCheck className="w-4 h-4 text-[#D4AF5A]" />
                                            <span>Data & Privacy</span>
                                        </div>
                                        <ChevronRight className="w-3.5 h-3.5 opacity-40" />
                                    </button>
                                </div>
                            </div>

                            {/* Group 2: Account & Security */}
                            <div className="border-t t-border pt-3">
                                <div className="px-3 pb-1.5 text-[10px] font-bold t-text-muted uppercase tracking-wider">
                                    Account & Access
                                </div>
                                <div className="space-y-1">
                                    <button
                                        type="button"
                                        onClick={() => handleTabChange('account-info')}
                                        className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition cursor-pointer ${
                                            activeTab === 'account-info'
                                                ? 'bg-[rgba(212,175,90,0.12)] text-[#C9A227] dark:text-[#F4D58D] font-bold shadow-sm border border-[rgba(212,175,90,0.35)]'
                                                : 't-text-secondary hover:t-text-primary hover:bg-black/[0.04] dark:hover:bg-white/[0.04] border border-transparent'
                                        }`}
                                    >
                                        <div className="flex items-center gap-2.5">
                                            <UserCheck className="w-4 h-4 text-[#34D399]" />
                                            <span>Account & Email</span>
                                        </div>
                                        <ChevronRight className="w-3.5 h-3.5 opacity-40" />
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => handleTabChange('security')}
                                        className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition cursor-pointer ${
                                            activeTab === 'security'
                                                ? 'bg-[rgba(212,175,90,0.12)] text-[#C9A227] dark:text-[#F4D58D] font-bold shadow-sm border border-[rgba(212,175,90,0.35)]'
                                                : 't-text-secondary hover:t-text-primary hover:bg-black/[0.04] dark:hover:bg-white/[0.04] border border-transparent'
                                        }`}
                                    >
                                        <div className="flex items-center gap-2.5">
                                            <KeyRound className="w-4 h-4 text-[#60A5FA]" />
                                            <span>Password & Security</span>
                                        </div>
                                        <ChevronRight className="w-3.5 h-3.5 opacity-40" />
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => handleTabChange('danger')}
                                        className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition cursor-pointer ${
                                            activeTab === 'danger'
                                                ? 'bg-[#F87171]/15 text-[#F87171] border border-[#F87171]/30 shadow-md'
                                                : 't-text-muted hover:text-[#F87171] hover:bg-[#F87171]/10 border border-transparent'
                                        }`}
                                    >
                                        <div className="flex items-center gap-2.5">
                                            <AlertTriangle className="w-4 h-4 text-[#F87171]" />
                                            <span>Danger Zone</span>
                                        </div>
                                        <ChevronRight className="w-3.5 h-3.5 opacity-40" />
                                    </button>
                                </div>
                            </div>
                        </nav>
                    </aside>

                    {/* Right Master-Detail Content Panel */}
                    <main id="tab-content-panel" className="lg:col-span-8 xl:col-span-9 min-w-0 scroll-mt-20">
                        <div className="t-bg-card border t-border p-6 md:p-8 rounded-3xl shadow-xl">
                            {activeTab === 'profile-brand' && (
                                <UpdatePublicProfileDataForm section="brand" />
                            )}

                            {activeTab === 'profile-contact' && (
                                <UpdatePublicProfileDataForm section="contact" />
                            )}

                            {activeTab === 'profile-socials' && (
                                <UpdatePublicProfileDataForm section="socials" />
                            )}

                            {activeTab === 'privacy' && (
                                <UpdatePrivacySettingsForm />
                            )}

                            {activeTab === 'account-info' && (
                                <UpdateProfileInformationForm
                                    mustVerifyEmail={mustVerifyEmail}
                                    status={status}
                                />
                            )}

                            {activeTab === 'security' && (
                                <UpdatePasswordForm />
                            )}

                            {activeTab === 'danger' && (
                                <DeleteUserForm />
                            )}
                        </div>
                    </main>
                </div>
            </div>
        </DashboardLayout>
    );
}


