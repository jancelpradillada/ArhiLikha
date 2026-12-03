import DangerButton from '@/Components/DangerButton';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import Modal from '@/Components/Modal';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';
import { useForm, usePage } from '@inertiajs/react';
import { FormEventHandler, useRef, useState } from 'react';
import { AlertTriangle, Trash2, ShieldAlert, Building2 } from 'lucide-react';

export default function DeleteUserForm({
    className = '',
}: {
    className?: string;
}) {
    const { auth } = usePage().props as any;
    const user = auth?.user;
    const isSubAccount = Boolean(user?.parent_id);

    const [confirmingUserDeletion, setConfirmingUserDeletion] = useState(false);
    const passwordInput = useRef<HTMLInputElement>(null);

    const {
        data,
        setData,
        delete: destroy,
        processing,
        reset,
        errors,
        clearErrors,
    } = useForm({
        password: '',
    });

    const confirmUserDeletion = () => {
        setConfirmingUserDeletion(true);
    };

    const deleteUser: FormEventHandler = (e) => {
        e.preventDefault();

        destroy(route('profile.destroy'), {
            preserveScroll: true,
            onSuccess: () => closeModal(),
            onError: () => passwordInput.current?.focus(),
            onFinish: () => reset(),
        });
    };

    const closeModal = () => {
        setConfirmingUserDeletion(false);
        clearErrors();
        reset();
    };

    if (isSubAccount) {
        return (
            <section className={`space-y-6 ${className}`}>
                <header className="border-b border-[#D4AF5A]/20 pb-5">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-[#D4AF5A]/10 border border-[#D4AF5A]/30 flex items-center justify-center text-[#D4AF5A]">
                            <Building2 className="w-5 h-5" />
                        </div>
                        <div>
                            <h2 className="text-lg font-semibold t-text-primary tracking-tight">
                                Corporate Account Governance
                            </h2>
                            <p className="text-xs t-text-muted mt-0.5">
                                Your account is provisioned and managed as part of a business team.
                            </p>
                        </div>
                    </div>
                </header>

                <div className="rounded-2xl border border-[#D4AF5A]/30 bg-[#D4AF5A]/5 p-5 space-y-3">
                    <div className="flex items-start gap-3">
                        <ShieldAlert className="w-5 h-5 text-[#D4AF5A] shrink-0 mt-0.5" />
                        <div className="space-y-1 text-xs leading-relaxed t-text-secondary">
                            <p className="font-bold t-text-primary">
                                Self-deletion is disabled for corporate team seats.
                            </p>
                            <p>
                                To protect corporate CRM client leads, connected contact records, and physical hardware assignments, team representative seats cannot be deleted independently.
                            </p>
                            <p className="t-text-muted">
                                If you are departing your organization or wish to offboard your account, please coordinate directly with your organization administrator.
                            </p>
                        </div>
                    </div>
                </div>
            </section>
        );
    }

    return (
        <section className={`space-y-6 ${className}`}>
            <header className="border-b border-rose-500/20 pb-5">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-400">
                        <AlertTriangle className="w-5 h-5" />
                    </div>
                    <div>
                        <h2 className="text-lg font-semibold text-rose-200 tracking-tight">
                            Irrevocable Account Deletion
                        </h2>
                        <p className="text-xs text-rose-300/60 mt-0.5">
                            Permanently purge your account, digital portfolio, and bound NFC card identities.
                        </p>
                    </div>
                </div>
            </header>

            <div className="rounded-2xl border border-rose-500/20 bg-rose-500/5 p-5 space-y-3">
                <div className="flex items-start gap-3">
                    <ShieldAlert className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                    <div className="space-y-1">
                        <h4 className="text-xs font-semibold text-rose-200">
                            Warning: This action cannot be reversed
                        </h4>
                        <p className="text-xs text-rose-300/70 leading-relaxed">
                            Once your account is deleted, your public URL handle (<code className="text-rose-200 font-mono">/p/username</code>) will immediately become inactive. Any physical NFC cards linked to this account will become non-functional.
                        </p>
                    </div>
                </div>

                <div className="pt-2">
                    <button
                        type="button"
                        onClick={confirmUserDeletion}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold shadow-lg shadow-rose-900/40 transition active:scale-[0.98]"
                    >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete Account Permanently</span>
                    </button>
                </div>
            </div>

            <Modal show={confirmingUserDeletion} onClose={closeModal}>
                <div className="t-bg-card t-text-primary border border-rose-500/30 rounded-xl overflow-hidden shadow-2xl">
                    <form onSubmit={deleteUser} className="p-6 md:p-8 space-y-6">
                        <div className="flex items-center gap-3 border-b t-border pb-4">
                            <div className="w-10 h-10 rounded-xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-400 shrink-0">
                                <AlertTriangle className="w-5 h-5" />
                            </div>
                            <div>
                                <h3 className="text-lg font-bold t-text-primary tracking-tight">
                                    Confirm Account Purge
                                </h3>
                                <p className="text-xs t-text-muted">
                                    Authenticate to authorize permanent destruction of account records.
                                </p>
                            </div>
                        </div>

                        <p className="text-xs text-rose-700 dark:text-rose-300/80 bg-rose-500/10 border border-rose-500/20 p-3.5 rounded-xl leading-relaxed">
                            Please verify your password to confirm you want to delete your profile, media files, and linked card settings.
                        </p>

                        <div>
                            <InputLabel
                                htmlFor="password"
                                value="Confirm Account Password"
                                className="t-text-secondary text-xs font-semibold uppercase tracking-wider mb-1.5"
                            />

                            <TextInput
                                id="password"
                                type="password"
                                name="password"
                                ref={passwordInput}
                                value={data.password}
                                onChange={(e) =>
                                    setData('password', e.target.value)
                                }
                                className="mt-1 block w-full"
                                isFocused
                                placeholder="Enter your current password"
                            />

                            <InputError
                                message={errors.password}
                                className="mt-2 text-rose-400"
                            />
                        </div>

                        <div className="flex items-center justify-end gap-3 pt-2 border-t t-border">
                            <button
                                type="button"
                                onClick={closeModal}
                                className="px-4 py-2 rounded-xl t-bg-subtle hover:t-bg-soft t-text-secondary hover:t-text-primary border t-border text-xs font-semibold transition"
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                disabled={processing}
                                className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold shadow-lg shadow-rose-900/40 transition disabled:opacity-50"
                            >
                                {processing ? 'Deleting...' : 'Permanently Delete Account'}
                            </button>
                        </div>
                    </form>
                </div>
            </Modal>
        </section>
    );
}

