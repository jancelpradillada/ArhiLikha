import { LabelHTMLAttributes } from 'react';

export default function InputLabel({
    value,
    className = '',
    children,
    ...props
}: LabelHTMLAttributes<HTMLLabelElement> & { value?: string }) {
    return (
        <label
            {...props}
            className={
                `block text-sm font-semibold text-[#3A3935] dark:text-white/80 mb-2 ` +
                className
            }
        >
            {value ? value : children}
        </label>
    );
}
