import { Link } from '@inertiajs/react';
import { PropsWithChildren } from 'react';
import MarketingLayout from '@/Layouts/MarketingLayout';

export default function Guest({ children }: PropsWithChildren) {
    return (
        <MarketingLayout>
            <div className="min-h-screen flex flex-col items-center pt-32 pb-12 px-6 relative z-10">
                <div 
                    className="w-full max-w-md p-8 md:p-10 glass-strong rounded-3xl relative overflow-hidden fade-up" 
                    style={{ 
                        boxShadow: '0 0 0 1px rgba(255,255,255,0.06), inset 0 1px 0 rgba(255,255,255,0.08)',
                        animationDelay: '0.1s'
                    }}
                >
                    {/* Glowing effect inside card */}
                    <div className="absolute top-0 right-0 w-48 h-48 bg-violet-600/20 rounded-full blur-3xl pointer-events-none -mr-16 -mt-16" />
                    <div className="absolute bottom-0 left-0 w-48 h-48 bg-pink-600/15 rounded-full blur-3xl pointer-events-none -ml-16 -mb-16" />
                    
                    <div className="flex flex-col items-center mb-8 relative z-10">
                        <Link href="/" className="flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-violet-500 to-purple-700 text-white font-black text-2xl pulse-glow shadow-xl mb-4 hover:scale-105 transition-transform">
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
