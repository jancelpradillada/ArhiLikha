import { useForm, usePage } from '@inertiajs/react';
import { FormEventHandler } from 'react';
import { 
    ShieldCheck, 
    Phone, 
    Mail, 
    Download, 
    MessageSquare, 
    Globe, 
    Lock, 
    FileText, 
    CheckCircle2, 
    AlertTriangle,
    FileSpreadsheet,
    Eye
} from 'lucide-react';
import { Transition } from '@headlessui/react';

interface UpdatePrivacySettingsFormProps {
    className?: string;
}

export default function UpdatePrivacySettingsForm({ className = '' }: UpdatePrivacySettingsFormProps) {
    const user = usePage().props.auth.user as any;
    const pd = user.profile_data || {};
    const existingPrivacy = pd.privacy || {};

    const { data, setData, patch, processing, recentlySuccessful } = useForm({
        privacy: {
            show_phone: existingPrivacy.show_phone !== false,
            show_email: existingPrivacy.show_email !== false,
            allow_vcard_download: existingPrivacy.allow_vcard_download !== false,
            allow_direct_messaging: existingPrivacy.allow_direct_messaging !== false,
            search_engine_index: existingPrivacy.search_engine_index !== false,
            require_lead_capture: existingPrivacy.require_lead_capture === true,
            consent_agreed_at: existingPrivacy.consent_agreed_at || user.created_at || new Date().toISOString(),
        }
    });

    const updateToggle = (key: string, value: boolean) => {
        setData('privacy', {
            ...data.privacy,
            [key]: value,
        });
    };

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        patch(route('profile.data.update'), {
            preserveScroll: true,
        });
    };

    return (
        <section className={`space-y-6 ${className}`}>
            <header className="border-b t-border pb-4">
                <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-[#D4AF5A]/15 border border-[#D4AF5A]/30 flex items-center justify-center text-[#D4AF5A]">
                        <ShieldCheck className="w-4 h-4" />
                    </div>
                    <div>
                        <h2 className="text-base font-bold t-text-primary">
                            Data Privacy & Contact Exposure Controls
                        </h2>
                        <p className="text-xs t-text-muted mt-0.5">
                            Manage what contact information is broadcasted when people tap your NFC card or visit your public link.
                        </p>
                    </div>
                </div>
            </header>

            {/* Compliance Banner */}
            <div className="p-4 rounded-2xl bg-[#D4AF5A]/10 border border-[#D4AF5A]/30 text-xs flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-[#D4AF5A] shrink-0 mt-0.5" />
                <div className="space-y-1">
                    <div className="font-bold t-text-primary flex items-center gap-2">
                        <span>Data Privacy Act of 2012 (RA 10173) &amp; GDPR Compliant</span>
                        <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-[10px] font-mono font-bold">Active</span>
                    </div>
                    <p className="t-text-secondary leading-relaxed">
                        ArhiLikha gives you sovereign ownership over your personal data. Any contact channel you toggle off below is immediately withheld from public view and omitted from NFC card scans.
                    </p>
                </div>
            </div>

            <form onSubmit={submit} className="space-y-5">
                <div className="space-y-3">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#8C6D23] dark:text-[#D4AF5A]">
                        Public Contact Visibility
                    </span>

                    {/* Toggle: Show Phone Number */}
                    <div className="p-4 rounded-2xl t-card-inner border t-border-subtle flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-500 shrink-0">
                                <Phone className="w-4 h-4" />
                            </div>
                            <div>
                                <div className="font-bold text-xs t-text-primary">Broadcast Phone Number</div>
                                <div className="text-[11px] t-text-muted">Display direct phone dialer and include number in vCard.</div>
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={() => updateToggle('show_phone', !data.privacy.show_phone)}
                            className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors duration-200 cursor-pointer ${
                                data.privacy.show_phone ? 'bg-[#D4AF5A]' : 'bg-black/20 dark:bg-white/20'
                            }`}
                        >
                            <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ${
                                data.privacy.show_phone ? 'translate-x-6' : 'translate-x-0'
                            }`} />
                        </button>
                    </div>

                    {/* Toggle: Show Email */}
                    <div className="p-4 rounded-2xl t-card-inner border t-border-subtle flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-violet-500/15 border border-violet-500/30 flex items-center justify-center text-violet-500 shrink-0">
                                <Mail className="w-4 h-4" />
                            </div>
                            <div>
                                <div className="font-bold text-xs t-text-primary">Broadcast Email Address</div>
                                <div className="text-[11px] t-text-muted">Display direct mail button on public profile and portfolio.</div>
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={() => updateToggle('show_email', !data.privacy.show_email)}
                            className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors duration-200 cursor-pointer ${
                                data.privacy.show_email ? 'bg-[#D4AF5A]' : 'bg-black/20 dark:bg-white/20'
                            }`}
                        >
                            <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ${
                                data.privacy.show_email ? 'translate-x-6' : 'translate-x-0'
                            }`} />
                        </button>
                    </div>

                    {/* Toggle: Allow vCard Download */}
                    <div className="p-4 rounded-2xl t-card-inner border t-border-subtle flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-500 shrink-0">
                                <Download className="w-4 h-4" />
                            </div>
                            <div>
                                <div className="font-bold text-xs t-text-primary">Allow 1-Tap vCard Download</div>
                                <div className="text-[11px] t-text-muted">Allows visitors tapping your card to save your contact directly into their phonebook.</div>
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={() => updateToggle('allow_vcard_download', !data.privacy.allow_vcard_download)}
                            className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors duration-200 cursor-pointer ${
                                data.privacy.allow_vcard_download ? 'bg-[#D4AF5A]' : 'bg-black/20 dark:bg-white/20'
                            }`}
                        >
                            <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ${
                                data.privacy.allow_vcard_download ? 'translate-x-6' : 'translate-x-0'
                            }`} />
                        </button>
                    </div>

                    {/* Toggle: Direct SMS / WhatsApp Messaging */}
                    <div className="p-4 rounded-2xl t-card-inner border t-border-subtle flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-teal-500/15 border border-teal-500/30 flex items-center justify-center text-teal-500 shrink-0">
                                <MessageSquare className="w-4 h-4" />
                            </div>
                            <div>
                                <div className="font-bold text-xs t-text-primary">Direct SMS &amp; WhatsApp Links</div>
                                <div className="text-[11px] t-text-muted">Allow instant SMS and messaging app launchers on your card profile.</div>
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={() => updateToggle('allow_direct_messaging', !data.privacy.allow_direct_messaging)}
                            className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors duration-200 cursor-pointer ${
                                data.privacy.allow_direct_messaging ? 'bg-[#D4AF5A]' : 'bg-black/20 dark:bg-white/20'
                            }`}
                        >
                            <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ${
                                data.privacy.allow_direct_messaging ? 'translate-x-6' : 'translate-x-0'
                            }`} />
                        </button>
                    </div>
                </div>

                <div className="space-y-3 pt-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#8C6D23] dark:text-[#D4AF5A]">
                        Indexing &amp; Client Access Control
                    </span>

                    {/* Toggle: Search Engine Indexing */}
                    <div className="p-4 rounded-2xl t-card-inner border t-border-subtle flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-blue-500/15 border border-blue-500/30 flex items-center justify-center text-blue-500 shrink-0">
                                <Globe className="w-4 h-4" />
                            </div>
                            <div>
                                <div className="font-bold text-xs t-text-primary">Search Engine Visibility (SEO)</div>
                                <div className="text-[11px] t-text-muted">Allow Google &amp; search engines to index your public portfolio. Turn off for private unlisted use.</div>
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={() => updateToggle('search_engine_index', !data.privacy.search_engine_index)}
                            className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors duration-200 cursor-pointer ${
                                data.privacy.search_engine_index ? 'bg-[#D4AF5A]' : 'bg-black/20 dark:bg-white/20'
                            }`}
                        >
                            <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ${
                                data.privacy.search_engine_index ? 'translate-x-6' : 'translate-x-0'
                            }`} />
                        </button>
                    </div>

                    {/* Toggle: Require Lead Capture Before Full Case Studies */}
                    <div className="p-4 rounded-2xl t-card-inner border t-border-subtle flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-500 shrink-0">
                                <Lock className="w-4 h-4" />
                            </div>
                            <div>
                                <div className="font-bold text-xs t-text-primary">Lead Capture Gate for Case Studies</div>
                                <div className="text-[11px] t-text-muted">Require prospective clients to enter their name &amp; email before unlocking full portfolio deliverables.</div>
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={() => updateToggle('require_lead_capture', !data.privacy.require_lead_capture)}
                            className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors duration-200 cursor-pointer ${
                                data.privacy.require_lead_capture ? 'bg-[#D4AF5A]' : 'bg-black/20 dark:bg-white/20'
                            }`}
                        >
                            <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ${
                                data.privacy.require_lead_capture ? 'translate-x-6' : 'translate-x-0'
                            }`} />
                        </button>
                    </div>
                </div>

                {/* Save Button */}
                <div className="flex items-center justify-between pt-3 border-t t-border">
                    <div className="flex items-center gap-2">
                        <button
                            type="submit"
                            disabled={processing}
                            className="px-5 py-2.5 rounded-xl bg-[#D4AF5A] hover:bg-[#F4D58D] text-[#0D0D0F] font-bold text-xs transition-all shadow-md cursor-pointer disabled:opacity-50"
                        >
                            {processing ? 'Saving Privacy Preferences...' : 'Save Privacy Controls'}
                        </button>

                        <Transition
                            show={recentlySuccessful}
                            enter="transition ease-in-out"
                            enterFrom="opacity-0"
                            leave="transition ease-in-out"
                            leaveTo="opacity-0"
                        >
                            <span className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1">
                                <CheckCircle2 className="w-4 h-4" />
                                <span>Privacy settings saved.</span>
                            </span>
                        </Transition>
                    </div>
                </div>
            </form>

            {/* Sovereign Data Rights & Export Section */}
            <div className="border-t t-border pt-6 space-y-4">
                <span className="text-xs font-bold uppercase tracking-wider text-[#8C6D23] dark:text-[#D4AF5A]">
                    Your Sovereign Data Rights
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Data Portability Archive */}
                    <div className="p-4 rounded-2xl t-card-inner border t-border-subtle space-y-3 flex flex-col justify-between">
                        <div className="space-y-1">
                            <div className="flex items-center gap-2 font-bold text-xs t-text-primary">
                                <FileSpreadsheet className="w-4 h-4 text-[#D4AF5A]" />
                                <span>Export Personal Data Archive</span>
                            </div>
                            <p className="text-[11px] t-text-muted leading-relaxed">
                                Download a complete machine-readable copy of your personal profile, portfolio case studies, and connected leads (JSON).
                            </p>
                        </div>
                        <a
                            href={route('profile.privacy.export')}
                            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl t-bg-subtle hover:t-bg-soft border t-border t-text-primary text-xs font-semibold transition-all cursor-pointer shadow-xs"
                        >
                            <Download className="w-3.5 h-3.5 text-[#D4AF5A]" />
                            <span>Download Data Export (.json)</span>
                        </a>
                    </div>

                    {/* Right to Erasure */}
                    <div className="p-4 rounded-2xl t-card-inner border border-rose-500/20 space-y-3 flex flex-col justify-between">
                        <div className="space-y-1">
                            <div className="flex items-center gap-2 font-bold text-xs text-rose-500">
                                <AlertTriangle className="w-4 h-4" />
                                <span>Right to Erasure (Delete Account)</span>
                            </div>
                            <p className="text-[11px] t-text-muted leading-relaxed">
                                Permanently wipe your account, public card profile, portfolio assets, and revoke your physical NFC hardware token.
                            </p>
                        </div>
                        <a
                            href="#danger"
                            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 text-xs font-semibold border border-rose-500/30 transition-all cursor-pointer"
                        >
                            <span>Go to Danger Zone</span>
                        </a>
                    </div>
                </div>
            </div>
        </section>
    );
}

