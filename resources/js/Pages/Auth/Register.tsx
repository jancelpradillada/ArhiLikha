import GoogleButton from '@/Components/GoogleButton';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import GuestLayout from '@/Layouts/GuestLayout';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { FormEventHandler, useState } from 'react';
import { Eye, EyeOff, ArrowRight, ShieldCheck, X, Lock } from 'lucide-react';

export default function Register() {
    const [showPassword, setShowPassword] = useState(false);
    const [showPasswordConfirmation, setShowPasswordConfirmation] = useState(false);
    const [privacyAgreed, setPrivacyAgreed] = useState(false);
    const [showPrivacyModal, setShowPrivacyModal] = useState(false);

    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
    });

    const pageErrors = (usePage().props as any).errors || {};
    const authError = (errors as any).login || pageErrors.login || (errors as any).error || pageErrors.error;

    const submit: FormEventHandler = (e) => {
        e.preventDefault();

        const search = typeof window !== 'undefined' ? window.location.search : '';
        post(route('register') + search, {
            onFinish: () => reset('password', 'password_confirmation'),
        });
    };

    return (
        <GuestLayout>
            <Head title="Register" />

            {authError && (
                <div className="mb-4 text-sm font-medium text-red-400 p-3 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center gap-2">
                    <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span>{authError}</span>
                </div>
            )}

            <div className="text-center mb-6">
                <h2 className="text-2xl font-black text-white tracking-tight">Create an Account</h2>
                <p className="text-white/50 text-sm mt-1">Join ArhiLikha to get your premium NFC card.</p>
            </div>

            {/* Google Sign-up */}
            <div className="mb-2">
                <GoogleButton text="Sign up with Google" />
            </div>

            {/* Divider */}
            <div className="relative my-6">
                <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-[#2A2A2F]" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-[#1B1B1F] px-3 text-[#77746D] tracking-wider font-medium">
                        Or continue with email
                    </span>
                </div>
            </div>

            <form onSubmit={submit}>
                <div>
                    <InputLabel htmlFor="name" value="Name" />

                    <TextInput
                        id="name"
                        name="name"
                        value={data.name}
                        className="mt-1 block w-full"
                        autoComplete="name"
                        isFocused={true}
                        onChange={(e) => setData('name', e.target.value)}
                        required
                    />

                    <InputError message={errors.name} className="mt-2" />
                </div>

                <div className="mt-4">
                    <InputLabel htmlFor="email" value="Email" />

                    <TextInput
                        id="email"
                        type="email"
                        name="email"
                        value={data.email}
                        className="mt-1 block w-full"
                        autoComplete="username"
                        onChange={(e) => setData('email', e.target.value)}
                        required
                    />

                    <InputError message={errors.email} className="mt-2" />
                </div>

                <div className="mt-4">
                    <InputLabel htmlFor="password" value="Password" />

                    <div className="relative mt-1">
                        <TextInput
                            id="password"
                            type={showPassword ? 'text' : 'password'}
                            name="password"
                            value={data.password}
                            className="block w-full pr-11"
                            autoComplete="new-password"
                            onChange={(e) => setData('password', e.target.value)}
                            required
                        />
                        <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#77746D] hover:text-[#F8F7F2] transition-colors p-1 cursor-pointer"
                            aria-label={showPassword ? 'Hide password' : 'Show password'}
                        >
                            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                    </div>

                    <InputError message={errors.password} className="mt-2" />
                </div>

                <div className="mt-4">
                    <InputLabel
                        htmlFor="password_confirmation"
                        value="Confirm Password"
                    />

                    <div className="relative mt-1">
                        <TextInput
                            id="password_confirmation"
                            type={showPasswordConfirmation ? 'text' : 'password'}
                            name="password_confirmation"
                            value={data.password_confirmation}
                            className="block w-full pr-11"
                            autoComplete="new-password"
                            onChange={(e) =>
                                setData('password_confirmation', e.target.value)
                            }
                            required
                        />
                        <button
                            type="button"
                            onClick={() => setShowPasswordConfirmation(!showPasswordConfirmation)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#77746D] hover:text-[#F8F7F2] transition-colors p-1 cursor-pointer"
                            aria-label={showPasswordConfirmation ? 'Hide password' : 'Show password'}
                        >
                            {showPasswordConfirmation ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                    </div>

                    <InputError
                        message={errors.password_confirmation}
                        className="mt-2"
                    />
                </div>

                {/* Data Privacy Notice & Consent Checkbox (RA 10173 / GDPR) */}
                <div className="mt-5 p-3.5 rounded-xl bg-white/[0.03] border border-white/[0.08] text-xs space-y-2">
                    <div className="flex items-start gap-2.5">
                        <input
                            id="privacy_consent"
                            type="checkbox"
                            checked={privacyAgreed}
                            onChange={(e) => setPrivacyAgreed(e.target.checked)}
                            className="mt-0.5 rounded border-white/20 bg-white/5 text-[#D4AF5A] focus:ring-[#D4AF5A]/40 cursor-pointer"
                            required
                        />
                        <label htmlFor="privacy_consent" className="text-[11px] text-white/70 leading-relaxed cursor-pointer select-none">
                            I agree to the{' '}
                            <button
                                type="button"
                                onClick={() => setShowPrivacyModal(true)}
                                className="text-[#D4AF5A] hover:underline font-semibold"
                            >
                                Data Privacy Policy
                            </button>{' '}
                            and consent to the processing of my contact info for NFC card and digital profile sharing in compliance with RA 10173 (Data Privacy Act of 2012).
                        </label>
                    </div>
                </div>

                <PrimaryButton className="w-full mt-6 py-3.5 flex items-center justify-center gap-2" disabled={processing || !privacyAgreed}>
                    {processing ? (
                        <span className="w-4 h-4 border-2 border-[#0D0D0F]/30 border-t-[#0D0D0F] rounded-full animate-spin" />
                    ) : (
                        <>
                            <span>Create Account</span>
                            <ArrowRight className="w-4 h-4" />
                        </>
                    )}
                </PrimaryButton>

                {/* Privacy Policy Modal */}
                {showPrivacyModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
                        <div className="relative w-full max-w-lg p-6 rounded-3xl bg-[#13141C] border border-[#D4AF5A]/30 text-white shadow-2xl space-y-4 max-h-[85vh] overflow-y-auto">
                            <div className="flex items-center justify-between border-b border-white/10 pb-3">
                                <div className="flex items-center gap-2 text-[#D4AF5A]">
                                    <ShieldCheck className="w-5 h-5" />
                                    <h3 className="font-bold text-sm text-white">ArhiLikha Data Privacy Commitment</h3>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setShowPrivacyModal(false)}
                                    className="p-1 text-white/60 hover:text-white rounded-lg hover:bg-white/10"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            </div>

                            <div className="space-y-3 text-xs text-white/80 leading-relaxed">
                                <p>
                                    Under the Philippine Data Privacy Act of 2012 (RA 10173) and international privacy frameworks (GDPR), we respect your right to privacy and sovereign data ownership:
                                </p>
                                <div className="p-3 rounded-xl bg-white/5 border border-white/10 space-y-1.5">
                                    <div className="font-semibold text-white">1. Contact &amp; NFC Hardware Tap Exposure</div>
                                    <p className="text-[11px] text-white/70">
                                        Your physical NFC card is linked to your public card URL (<code className="text-[#D4AF5A]">/p/username</code>). By default, this displays the contact channels (phone, email, socials) you choose to publish.
                                    </p>
                                </div>
                                <div className="p-3 rounded-xl bg-white/5 border border-white/10 space-y-1.5">
                                    <div className="font-semibold text-white">2. Granular Privacy Management</div>
                                    <p className="text-[11px] text-white/70">
                                        You have full control. In your Dashboard Settings, you can hide your phone number, turn off direct email, disable vCard phonebook downloads, or make your profile unlisted from search engines at any time.
                                    </p>
                                </div>
                                <div className="p-3 rounded-xl bg-white/5 border border-white/10 space-y-1.5">
                                    <div className="font-semibold text-white">3. Right to Data Portability &amp; Erasure</div>
                                    <p className="text-[11px] text-white/70">
                                        You may download a complete JSON archive of all your personal data or permanently wipe your profile and deactivate hardware tokens at any time.
                                    </p>
                                </div>
                            </div>

                            <button
                                type="button"
                                onClick={() => {
                                    setPrivacyAgreed(true);
                                    setShowPrivacyModal(false);
                                }}
                                className="w-full py-2.5 rounded-xl bg-[#D4AF5A] hover:bg-[#F4D58D] text-[#0D0D0F] font-bold text-xs uppercase tracking-wider transition-all"
                            >
                                I Understand &amp; Consent
                            </button>
                        </div>
                    </div>
                )}

                <div className="text-center mt-6 pt-5 border-t border-[#2A2A2F] text-xs text-[#77746D]">
                    Already have an account?{' '}
                    <Link
                        href={route('login')}
                        className="font-bold text-[#D4AF5A] hover:text-[#F4D58D] transition-colors"
                    >
                        Sign in instead →
                    </Link>
                </div>
            </form>
        </GuestLayout>
    );
}
