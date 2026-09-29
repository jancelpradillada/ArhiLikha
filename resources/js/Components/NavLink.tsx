import { InertiaLinkProps, Link } from '@inertiajs/react';

export default function NavLink({
    active = false,
    className = '',
    children,
    ...props
}: InertiaLinkProps & { active: boolean }) {
    return (
        <Link
            {...props}
            className={
                'inline-flex items-center border-b-2 px-1 pt-1 text-sm font-medium leading-5 transition duration-150 ease-in-out focus:outline-none ' +
                (active
                    ? 'border-[#D4AF6A] text-[#F8F7F2] font-semibold'
                    : 'border-transparent text-[#A5A8BA] hover:text-[#F8F7F2] hover:border-[#282B43]') +
                ' ' + className
            }
        >
            {children}
        </Link>
    );
}
