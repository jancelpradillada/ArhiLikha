import React, { useState, useRef, useEffect } from 'react';
import { useTheme, Theme } from '@/Contexts/ThemeContext';
import { Sun, Moon, Laptop, Check } from 'lucide-react';

export default function ThemeSwitcher() {
    const { theme, resolvedTheme, setTheme } = useTheme();
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
                setIsOpen(false);
            }
        };
        if (isOpen) {
            document.addEventListener('mousedown', handleClickOutside);
        }
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [isOpen]);

    const options: { value: Theme; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
        { value: 'light', label: 'Light Mode', icon: Sun },
        { value: 'dark', label: 'Dark Mode', icon: Moon },
        { value: 'system', label: 'System OS', icon: Laptop },
    ];

    const isDark = resolvedTheme === 'dark';

    return (
        <div className="relative inline-block text-left" ref={dropdownRef}>
            <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                title={`Theme: ${theme.charAt(0).toUpperCase() + theme.slice(1)} (${resolvedTheme})`}
                className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-200 border ${
                    isDark
                        ? 'bg-[#1B1B1F] border-[#303036] text-[#D4AF5A] hover:border-[#D4AF5A]/40 hover:bg-[#222226]'
                        : 'bg-[#FFFFFF] border-[#E5E1D8] text-[#C9A227] hover:border-[#C9A227]/40 hover:bg-[#F8F6F1] shadow-sm'
                }`}
                aria-expanded={isOpen}
                aria-haspopup="true"
            >
                {resolvedTheme === 'dark' ? (
                    <Moon className="w-4 h-4 transition-transform duration-200 hover:rotate-12" />
                ) : (
                    <Sun className="w-4 h-4 transition-transform duration-200 hover:rotate-45" />
                )}
            </button>

            {isOpen && (
                <div
                    className={`absolute right-0 mt-2 w-44 rounded-2xl py-1.5 shadow-2xl z-50 transition-all border animate-in fade-in zoom-in-95 duration-150 ${
                        isDark
                            ? 'bg-[#151518] border-[#2A2A2F] text-[#F8F7F2]'
                            : 'bg-[#FFFFFF] border-[#E5E1D8] text-[#17171A] shadow-xl'
                    }`}
                >
                    <div className={`px-3 py-1.5 text-[10px] font-black uppercase tracking-widest border-b ${
                        isDark ? 'text-[#77746D] border-[#2A2A2F]' : 'text-[#858179] border-[#E5E1D8]'
                    }`}>
                        Appearance
                    </div>

                    <div className="p-1 space-y-0.5">
                        {options.map((opt) => {
                            const Icon = opt.icon;
                            const isSelected = theme === opt.value;

                            return (
                                <button
                                    key={opt.value}
                                    type="button"
                                    onClick={() => {
                                        setTheme(opt.value);
                                        setIsOpen(false);
                                    }}
                                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold transition-colors ${
                                        isSelected
                                            ? isDark
                                                ? 'bg-[#D4AF5A]/15 text-[#F4D58D]'
                                                : 'bg-[#C9A227]/12 text-[#A98225]'
                                            : isDark
                                            ? 'text-[#B5B1A8] hover:text-[#F8F7F2] hover:bg-[#1B1B1F]'
                                            : 'text-[#5F5D57] hover:text-[#17171A] hover:bg-[#F5F3EE]'
                                    }`}
                                >
                                    <div className="flex items-center gap-2.5">
                                        <Icon className={`w-3.5 h-3.5 ${
                                            isSelected
                                                ? isDark ? 'text-[#D4AF5A]' : 'text-[#C9A227]'
                                                : isDark ? 'text-[#77746D]' : 'text-[#858179]'
                                        }`} />
                                        <span>{opt.label}</span>
                                    </div>
                                    {isSelected && (
                                        <Check className={`w-3.5 h-3.5 ${isDark ? 'text-[#D4AF5A]' : 'text-[#C9A227]'}`} />
                                    )}
                                </button>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );
}
