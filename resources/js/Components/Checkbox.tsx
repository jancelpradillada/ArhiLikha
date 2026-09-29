import { InputHTMLAttributes } from 'react';
import { Check } from 'lucide-react';

interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
    label?: React.ReactNode;
}

export default function Checkbox({
    className = '',
    checked = false,
    onChange,
    id,
    label,
    ...props
}: CheckboxProps) {
    const isChecked = Boolean(checked);

    const checkboxBox = (
        <div className="relative flex items-center justify-center shrink-0 cursor-pointer">
            <input
                {...props}
                id={id}
                type="checkbox"
                checked={checked}
                onChange={onChange}
                className="sr-only peer"
            />
            <div
                className={`w-4 h-4 rounded-md border transition-all flex items-center justify-center shadow-sm ${
                    isChecked
                        ? 'bg-[#C9A227] border-[#C9A227] text-[#FFFFFF] shadow-[0_2px_8px_rgba(201,162,39,0.3)] dark:bg-[#D4AF5A] dark:border-[#D4AF5A] dark:text-[#0D0D0F] dark:shadow-[0_2px_8px_rgba(212,175,90,0.3)]'
                        : 'bg-[#FFFFFF] border-[#D8D3C8] hover:border-[#C9A227]/50 dark:bg-[#151518] dark:border-[#303036] dark:hover:border-[#D4AF5A]/50'
                } peer-focus-visible:ring-2 peer-focus-visible:ring-[#C9A227]/40 dark:peer-focus-visible:ring-[#D4AF5A]/40 ${className}`}
            >
                {isChecked && <Check className="w-3 h-3 text-[#FFFFFF] dark:text-[#0D0D0F] stroke-[3]" />}
            </div>
        </div>
    );

    if (label) {
        return (
            <label
                htmlFor={id}
                className="inline-flex items-center gap-2.5 cursor-pointer select-none group text-sm text-[#5F5D57] hover:text-[#17171A] dark:text-white/70 dark:hover:text-white transition-colors"
            >
                {checkboxBox}
                <span>{label}</span>
            </label>
        );
    }

    return checkboxBox;
}
