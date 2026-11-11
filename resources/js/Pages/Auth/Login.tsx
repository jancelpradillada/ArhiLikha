import Checkbox from '@/Components/Checkbox';
import GoogleButton from '@/Components/GoogleButton';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import GuestLayout from '@/Layouts/GuestLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { FormEventHandler, useState } from 'react';
import { Eye, EyeOff, ArrowRight } from 'lucide-react';

export default function Login({
    status,
    canResetPassword,
}: {
    status?: string;
    canResetPassword: boolean;
}) {
    const [showPassword, setShowPassword] = useState(false);

    const { data, setData, post, processing, errors, reset } = useForm({
        login: '',
        password: '',
        remember: false as boolean,
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();

        const search = typeof window !== 'undefined' ? window.location.search : '';
        post(route('login') + search, {
            onFinish: () => reset('password'),
        });
    };

    return (
        <GuestLayout>
            <Head title="Log in" />

            {status && (
                <div className="mb-4 text-sm font-medium text-emerald-400 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                    {status}
                </div>
            )}

            {errors.login && !data.login && (
                <div className="mb-4 text-sm font-medium text-red-400 p-3 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center gap-2">
                    <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span>{errors.login}</span>
                </div>
            )}

            <div className="text-center mb-6">
                <h2 className="text-2xl font-black text-white tracking-tight">Welcome Back</h2>
                <p className="text-white/50 text-sm mt-1">Sign in to continue to ArhiLikha.</p>
            </div>

            {/* Google Sign-in */}
            <div className="mb-2">
                <GoogleButton text="Sign in with Google" />
            </div>

            {/* Divider */}
            <div className="relative my-6">
                <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-[#2A2A2F]" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-[#1B1B1F] px-3 text-[#77746D] tracking-wider font-medium">
                        Or sign in with email
                    </span>
                </div>
            </div>

            <form onSubmit={submit}>
                <div>
                    <InputLabel htmlFor="login" value="Email or Username" />

                    <TextInput
                        id="login"
                        type="text"
                        name="login"
                        value={data.login}
                        className="mt-1 block w-full"
                        autoComplete="username"
                        isFocused={true}
                        onChange={(e) => setData('login', e.target.value)}
                    />

                    <InputError message={errors.login} className="mt-2" />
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
                            autoComplete="current-password"
                            onChange={(e) => setData('password', e.target.value)}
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

                <div className="mt-4 flex items-center justify-between">
                    <label className="flex items-center cursor-pointer select-none">
                        <Checkbox
                            id="remember"
                            name="remember"
                            checked={data.remember}
                            onChange={(e) =>
                                setData('remember', e.target.checked)
                            }
                        />
                        <span className="ms-2 text-sm text-[#B5B1A8] hover:text-[#F8F7F2] transition-colors">
                            Remember me
                        </span>
                    </label>

                    {canResetPassword && (
                        <Link
                            href={route('password.request')}
                            className="text-xs font-semibold text-[#D4AF5A] hover:text-[#F4D58D] transition-colors"
                        >
                            Forgot password?
                        </Link>
                    )}
                </div>

                <PrimaryButton className="w-full mt-6 py-3.5 flex items-center justify-center gap-2" disabled={processing}>
                    {processing ? (
                        <span className="w-4 h-4 border-2 border-[#0D0D0F]/30 border-t-[#0D0D0F] rounded-full animate-spin" />
                    ) : (
                        <>
                            <span>Sign In</span>
                            <ArrowRight className="w-4 h-4" />
                        </>
                    )}
                </PrimaryButton>

                <div className="text-center mt-6 pt-5 border-t border-[#2A2A2F] text-xs text-[#77746D]">
                    Don't have an account?{' '}
                    <Link
                        href={route('register')}
                        className="font-bold text-[#D4AF5A] hover:text-[#F4D58D] transition-colors"
                    >
                        Create an account →
                    </Link>
                </div>
            </form>
        </GuestLayout>
    );
}
