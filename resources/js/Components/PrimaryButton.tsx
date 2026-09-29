import { ButtonHTMLAttributes } from 'react';

export default function PrimaryButton({
    className = '',
    disabled,
    children,
    ...props
}: ButtonHTMLAttributes<HTMLButtonElement>) {
    return (
        <button
            {...props}
            className={
                `w-full flex justify-center items-center bg-[#C9A227] hover:bg-[#D4AF5A] text-[#17171A] px-5 py-3.5 rounded-xl font-bold transition-all shadow-[0_6px_18px_rgba(201,162,39,0.18)] hover:shadow-[0_10px_25px_rgba(201,162,39,0.25)] active:scale-[0.98] cursor-pointer dark:bg-[#D4AF5A] dark:hover:bg-[#F4D58D] dark:text-[#0D0D0F] dark:shadow-[0_8px_25px_rgba(212,175,90,0.20)] dark:hover:shadow-[0_12px_30px_rgba(212,175,90,0.30)] ${
                    disabled && 'opacity-50 cursor-not-allowed pointer-events-none'
                } ` + className
            }
            disabled={disabled}
        >
            {children}
        </button>
    );
}
