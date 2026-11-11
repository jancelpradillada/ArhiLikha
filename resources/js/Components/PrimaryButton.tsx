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
                `w-full flex justify-center items-center bg-[#C9A66B] hover:bg-[#D6B77A] active:bg-[#9C7A43] text-[#0A0A0A] px-5 py-3.5 rounded-xl font-bold transition-all shadow-[0_6px_20px_rgba(201,166,107,0.22)] hover:shadow-[0_10px_28px_rgba(201,166,107,0.32)] active:scale-[0.98] cursor-pointer ${
                    disabled && 'opacity-50 cursor-not-allowed pointer-events-none'
                } ` + className
            }
            disabled={disabled}
        >
            {children}
        </button>
    );
}
