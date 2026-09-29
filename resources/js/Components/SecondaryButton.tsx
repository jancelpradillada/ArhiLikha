import { ButtonHTMLAttributes } from 'react';

export default function SecondaryButton({
    type = 'button',
    className = '',
    disabled,
    children,
    ...props
}: ButtonHTMLAttributes<HTMLButtonElement>) {
    return (
        <button
            {...props}
            type={type}
            className={
                `inline-flex items-center justify-center rounded-xl border border-[#D8D3C8] bg-[#FFFFFF] px-4 py-2 text-xs font-semibold uppercase tracking-widest text-[#3A3935] shadow-sm transition duration-150 ease-in-out hover:border-[#C9A227]/50 hover:text-[#17171A] hover:bg-[#C9A227]/[0.06] focus:outline-none focus:ring-2 focus:ring-[#C9A227]/40 focus:ring-offset-2 focus:ring-offset-[#F5F3EE] dark:border-[#3A3A40] dark:bg-transparent dark:text-[#F8F7F2] dark:hover:border-[rgba(212,175,90,0.50)] dark:hover:text-[#F4D58D] dark:hover:bg-[rgba(212,175,90,0.04)] dark:focus:ring-[#D4AF5A]/40 dark:focus:ring-offset-[#0D0D0F] disabled:opacity-25 cursor-pointer ${
                    disabled && 'opacity-25 pointer-events-none'
                } ` + className
            }
            disabled={disabled}
        >
            {children}
        </button>
    );
}
