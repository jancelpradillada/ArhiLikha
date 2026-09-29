import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import { Transition } from '@headlessui/react';
import { Link, useForm, usePage } from '@inertiajs/react';
import { FormEventHandler } from 'react';
import { Lock, Mail, User, AlertCircle, CheckCircle2 } from 'lucide-react';

export default function UpdateProfileInformation({
    mustVerifyEmail,
    status,
    className = '',
}: {
    mustVerifyEmail: boolean;
    status?: string;
    className?: string;
}) {
    const user = usePage().props.auth.user as any;
    const isUsernameLocked = !!user.username;
    const isBusiness = user.account_type === 'business' && !user.parent_id;

    const { data, setData, patch, errors, processing, recentlySuccessful } =
        useForm({
            name: user.name,
            username: user.username || '',
            email: user.email,
        });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        patch(route('profile.update'), {
            preserveScroll: true,
        });
    };

    return (
        <section className={className}>
            <header className="border-b t-border pb-5">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#D4AF5A]/10 border border-[#D4AF5A]/30 flex items-center justify-center text-[#D4AF5A]">
                        {isBusiness ? <User className="w-5 h-5" /> : <User className="w-5 h-5" />}
                    </div>
                    <div>
                        <h2 className="text-lg font-semibold t-text-primary tracking-tight">
                            {isBusiness ? "Business Identity & Primary Account" : "Account Identity & Email"}
                        </h2>
                        <p className="text-xs t-text-muted mt-0.5">
                            {isBusiness
                                ? "Update your official business legal entity name and primary login credentials."
                                : "Manage your personal account name, unique URL handle, and authentication email."}
                        </p>
                    </div>
                </div>
            </header>

            <form onSubmit={submit} className="mt-6 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                        <InputLabel htmlFor="name" value={isBusiness ? "Business / Organization Name" : "Account Display Name"} className="t-text-secondary text-xs font-semibold uppercase tracking-wider mb-1.5" />

                        <TextInput
                            id="name"
                            className="mt-1 block w-full"
                            value={data.name}
                            onChange={(e) => setData('name', e.target.value)}
                            placeholder={isBusiness ? "e.g. Studio Likha Architecture" : "Your full name"}
                            required
                            autoComplete="name"
                        />

                        <InputError className="mt-2" message={errors.name} />
                    </div>

                    <div>
                        <div className="flex items-center justify-between mb-1.5">
                            <InputLabel htmlFor="username" value="Card Username & URL Handle" className="t-text-secondary text-xs font-semibold uppercase tracking-wider" />
                            {isUsernameLocked && (
                                <span className="text-[10px] font-semibold text-amber-800 dark:text-amber-300 flex items-center gap-1 bg-amber-500/15 px-2 py-0.5 rounded-md border border-amber-500/30">
                                    <Lock className="w-3 h-3" /> Locked for NFC
                                </span>
                            )}
                        </div>

                        <div className="relative mt-1">
                            <TextInput
                                id="username"
                                className={`block w-full ${isUsernameLocked ? 't-bg-subtle t-border text-[#858179] dark:text-white/40 cursor-not-allowed select-none pl-9 font-mono' : 'font-mono'}`}
                                value={data.username || ''}
                                onChange={(e) => !isUsernameLocked && setData('username', e.target.value)}
                                disabled={isUsernameLocked}
                                readOnly={isUsernameLocked}
                                required
                                autoComplete="username"
                                placeholder="unique-handle"
                            />
                            {isUsernameLocked && (
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none t-text-muted">
                                    <Lock className="w-3.5 h-3.5" />
                                </div>
                            )}
                        </div>

                        {isUsernameLocked ? (
                            <p className="mt-1.5 text-[11px] t-text-muted leading-relaxed">
                                Locked to guarantee your printed physical NFC card and QR link (<code className="text-[#C9A227] dark:text-[#D4AF5A] font-mono">/p/{user.username}</code>) never break.
                            </p>
                        ) : (
                            <p className="mt-1.5 text-[11px] text-amber-700 dark:text-amber-400/90 leading-relaxed">
                                ⚠️ Choose carefully: Once locked or printed to NFC, your username permanently routes your digital card.
                            </p>
                        )}

                        <InputError className="mt-2" message={errors.username} />
                    </div>
                </div>

                <div>
                    <InputLabel htmlFor="email" value="Primary Login & Notification Email" className="t-text-secondary text-xs font-semibold uppercase tracking-wider mb-1.5" />

                    <TextInput
                        id="email"
                        type="email"
                        className="mt-1 block w-full"
                        value={data.email}
                        onChange={(e) => setData('email', e.target.value)}
                        required
                        autoComplete="email"
                        placeholder="you@domain.com"
                    />

                    <InputError className="mt-2" message={errors.email} />
                </div>

                {mustVerifyEmail && user.email_verified_at === null && (
                    <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/25 flex items-start gap-3.5">
                        <AlertCircle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                        <div className="space-y-1">
                            <p className="text-xs text-amber-800 dark:text-amber-200/90 leading-relaxed">
                                Your account email address is currently unverified.
                            </p>
                            <Link
                                href={route('verification.send')}
                                method="post"
                                as="button"
                                className="inline-flex items-center text-xs font-semibold text-amber-700 hover:text-amber-900 dark:text-amber-300 dark:hover:text-amber-200 underline underline-offset-2 transition"
                            >
                                Re-send verification link to your email
                            </Link>
                        </div>

                        {status === 'verification-link-sent' && (
                            <div className="mt-2 text-xs font-medium text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                                <CheckCircle2 className="w-4 h-4" />
                                A fresh verification link has been dispatched to your inbox.
                            </div>
                        )}
                    </div>
                )}

                <div className="pt-2 flex items-center gap-4">
                    <button
                        type="submit"
                        disabled={processing}
                        className="px-6 py-2.5 rounded-xl bg-[#D4AF5A] hover:bg-[#F4D58D] text-[#0D0D0F] font-bold text-xs shadow-md shadow-[#D4AF5A]/20 transition-all duration-200 disabled:opacity-50 active:scale-[0.98]"
                    >
                        {processing ? 'Saving...' : 'Save Account Identity'}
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

