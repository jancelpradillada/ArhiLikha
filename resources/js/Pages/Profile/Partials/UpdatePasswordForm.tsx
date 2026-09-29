import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import TextInput from '@/Components/TextInput';
import { Transition } from '@headlessui/react';
import { useForm } from '@inertiajs/react';
import { FormEventHandler, useRef, useState } from 'react';
import { KeyRound, ShieldCheck, Eye, EyeOff, CheckCircle2, Lock } from 'lucide-react';

export default function UpdatePasswordForm({
    className = '',
}: {
    className?: string;
}) {
    const passwordInput = useRef<HTMLInputElement>(null);
    const currentPasswordInput = useRef<HTMLInputElement>(null);

    const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const {
        data,
        setData,
        errors,
        put,
        reset,
        processing,
        recentlySuccessful,
    } = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    const updatePassword: FormEventHandler = (e) => {
        e.preventDefault();

        put(route('password.update'), {
            preserveScroll: true,
            onSuccess: () => reset(),
            onError: (errors) => {
                if (errors.password) {
                    reset('password', 'password_confirmation');
                    passwordInput.current?.focus();
                }

                if (errors.current_password) {
                    reset('current_password');
                    currentPasswordInput.current?.focus();
                }
            },
        });
    };

    return (
        <section className={className}>
            <header className="border-b t-border pb-5">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#D4AF5A]/10 border border-[#D4AF5A]/30 flex items-center justify-center text-[#D4AF5A]">
                        <KeyRound className="w-5 h-5" />
                    </div>
                    <div>
                        <h2 className="text-lg font-semibold t-text-primary tracking-tight">
                            Security Credentials & Password
                        </h2>
                        <p className="text-xs t-text-muted mt-0.5">
                            Ensure your account is protected with a resilient, high-entropy password.
                        </p>
                    </div>
                </div>
            </header>

            <form onSubmit={updatePassword} className="mt-6 space-y-6 max-w-xl">
                <div>
                    <InputLabel
                        htmlFor="current_password"
                        value="Current Password"
                        className="t-text-secondary text-xs font-semibold uppercase tracking-wider mb-1.5"
                    />

                    <div className="relative">
                        <TextInput
                            id="current_password"
                            ref={currentPasswordInput}
                            value={data.current_password}
                            onChange={(e) =>
                                setData('current_password', e.target.value)
                            }
                            type={showCurrentPassword ? 'text' : 'password'}
                            className="mt-1 block w-full pr-10"
                            autoComplete="current-password"
                            placeholder="••••••••••••"
                        />
                        <button
                            type="button"
                            onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                            className="absolute inset-y-0 right-0 pr-3.5 flex items-center t-text-muted hover:t-text-primary transition"
                            tabIndex={-1}
                        >
                            {showCurrentPassword ? (
                                <EyeOff className="w-4 h-4" />
                            ) : (
                                <Eye className="w-4 h-4" />
                            )}
                        </button>
                    </div>

                    <InputError
                        message={errors.current_password}
                        className="mt-2"
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                        <InputLabel
                            htmlFor="password"
                            value="New Password"
                            className="t-text-secondary text-xs font-semibold uppercase tracking-wider mb-1.5"
                        />

                        <div className="relative">
                            <TextInput
                                id="password"
                                ref={passwordInput}
                                value={data.password}
                                onChange={(e) => setData('password', e.target.value)}
                                type={showNewPassword ? 'text' : 'password'}
                                className="mt-1 block w-full pr-10"
                                autoComplete="new-password"
                                placeholder="••••••••••••"
                            />
                            <button
                                type="button"
                                onClick={() => setShowNewPassword(!showNewPassword)}
                                className="absolute inset-y-0 right-0 pr-3.5 flex items-center t-text-muted hover:t-text-primary transition"
                                tabIndex={-1}
                            >
                                {showNewPassword ? (
                                    <EyeOff className="w-4 h-4" />
                                ) : (
                                    <Eye className="w-4 h-4" />
                                )}
                            </button>
                        </div>

                        <InputError message={errors.password} className="mt-2" />
                    </div>

                    <div>
                        <InputLabel
                            htmlFor="password_confirmation"
                            value="Confirm New Password"
                            className="t-text-secondary text-xs font-semibold uppercase tracking-wider mb-1.5"
                        />

                        <div className="relative">
                            <TextInput
                                id="password_confirmation"
                                value={data.password_confirmation}
                                onChange={(e) =>
                                    setData('password_confirmation', e.target.value)
                                }
                                type={showConfirmPassword ? 'text' : 'password'}
                                className="mt-1 block w-full pr-10"
                                autoComplete="new-password"
                                placeholder="••••••••••••"
                            />
                            <button
                                type="button"
                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                className="absolute inset-y-0 right-0 pr-3.5 flex items-center t-text-muted hover:t-text-primary transition"
                                tabIndex={-1}
                            >
                                {showConfirmPassword ? (
                                    <EyeOff className="w-4 h-4" />
                                ) : (
                                    <Eye className="w-4 h-4" />
                                )}
                            </button>
                        </div>

                        <InputError
                            message={errors.password_confirmation}
                            className="mt-2"
                        />
                    </div>
                </div>

                {/* Password strength and security tips */}
                <div className="p-4 rounded-2xl t-bg-subtle border t-border flex items-start gap-3">
                    <ShieldCheck className="w-5 h-5 text-[#C9A227] dark:text-[#D4AF5A] shrink-0 mt-0.5" />
                    <div className="space-y-1">
                        <h4 className="text-xs font-semibold t-text-primary">
                            Password Hardening Guidelines
                        </h4>
                        <p className="text-[11px] t-text-muted leading-relaxed">
                            Use at least 8 characters with a blend of uppercase letters, numbers, and symbols. Never reuse credentials from other platforms.
                        </p>
                    </div>
                </div>

                <div className="pt-2 flex items-center gap-4">
                    <button
                        type="submit"
                        disabled={processing}
                        className="px-6 py-2.5 rounded-xl bg-[#D4AF5A] hover:bg-[#F4D58D] text-[#0D0D0F] font-bold text-xs shadow-md shadow-[#D4AF5A]/20 transition-all duration-200 disabled:opacity-50 active:scale-[0.98]"
                    >
                        {processing ? 'Updating...' : 'Update Password'}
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
                            <CheckCircle2 className="w-3.5 h-3.5" /> Password updated.
                        </span>
                    </Transition>
                </div>
            </form>
        </section>
    );
}

