import { InputHTMLAttributes } from 'react';

export default function Checkbox({
    className = '',
    ...props
}: InputHTMLAttributes<HTMLInputElement>) {
    return (
        <input
            {...props}
            type="checkbox"
            className={
                'rounded bg-white/5 border-white/10 text-violet-600 shadow-sm focus:ring-violet-500/50 ' +
                className
            }
        />
    );
}
