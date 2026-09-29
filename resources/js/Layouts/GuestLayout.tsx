import { Link } from '@inertiajs/react';
import { PropsWithChildren } from 'react';
import MarketingLayout from '@/Layouts/MarketingLayout';

export default function Guest({ children }: PropsWithChildren) {
    return (
        <MarketingLayout>
            <div className="min-h-screen flex flex-col items-center pt-32 pb-12 px-6 relative z-10">
                <div 
                    className="w-full max-w-md p-8 md:p-10 bg-[#1B1B1F] border border-[#303036] rounded-3xl relative overflow-hidden fade-up shadow-[0_20px_50px_rgba(0,0,0,0.5)]" 
                    style={{ 
                        animationDelay: '0.1s'
                    }}
                >
                    {/* Subtle ambient lighting */}
                    <div className="absolute top-0 right-0 w-48 h-48 bg-[#7C3AED]/10 rounded-full blur-3xl pointer-events-none -mr-16 -mt-16" />
                    <div className="absolute bottom-0 left-0 w-48 h-48 bg-[#D4AF5A]/8 rounded-full blur-3xl pointer-events-none -ml-16 -mb-16" />
                    
                    <div className="flex flex-col items-center mb-8 relative z-10">
                        <Link href="/" className="flex items-center justify-center w-14 h-14 rounded-2xl bg-[#151518] border border-[rgba(212,175,90,0.35)] text-[#D4AF5A] font-black text-2xl shadow-[0_8px_20px_rgba(0,0,0,0.4)] mb-4 hover:scale-105 hover:border-[#D4AF5A] transition-all">
                            A
                        </Link>
                    </div>

                    <div className="relative z-10">
                        {children}
                    </div>
                </div>
            </div>
        </MarketingLayout>
    );
}
