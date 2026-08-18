import DashboardLayout from '@/Layouts/DashboardLayout';
import { PageProps } from '@/types';
import { Head } from '@inertiajs/react';
import DeleteUserForm from './Partials/DeleteUserForm';
import UpdatePasswordForm from './Partials/UpdatePasswordForm';
import UpdateProfileInformationForm from './Partials/UpdateProfileInformationForm';
import UpdatePublicProfileDataForm from './Partials/UpdatePublicProfileDataForm';

export default function Edit({
    mustVerifyEmail,
    status,
}: PageProps<{ mustVerifyEmail: boolean; status?: string }>) {
    return (
        <DashboardLayout title="Settings">
            <Head title="Settings — ArhiLikha" />

            <div className="space-y-6 max-w-4xl mx-auto">
                <div className="bg-white/5 border border-white/10 p-6 rounded-2xl shadow-xl">
                    <UpdatePublicProfileDataForm />
                </div>

                <div className="bg-white/5 border border-white/10 p-6 rounded-2xl shadow-xl">
                    <UpdateProfileInformationForm
                        mustVerifyEmail={mustVerifyEmail}
                        status={status}
                        className="max-w-xl"
                    />
                </div>

                <div className="bg-white/5 border border-white/10 p-6 rounded-2xl shadow-xl">
                    <UpdatePasswordForm className="max-w-xl" />
                </div>

                <div className="bg-white/5 border border-white/10 p-6 rounded-2xl shadow-xl">
                    <DeleteUserForm className="max-w-xl" />
                </div>
            </div>
        </DashboardLayout>
    );
}
