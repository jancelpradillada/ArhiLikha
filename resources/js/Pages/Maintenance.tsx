import { Head } from '@inertiajs/react';
import { Hammer } from 'lucide-react';

export default function Maintenance({ message }: { message?: string }) {
    return (
        <div style={{ fontFamily: "'Outfit', sans-serif", background: '#080A18', color: 'white', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
            <Head title="Site Under Maintenance — ArhiLikha" />
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;600;800&display=swap');
                body { margin: 0; }
            `}</style>
            
            <div style={{ textAlign: 'center', maxWidth: '500px' }}>
                <div style={{ fontSize: '64px', marginBottom: '24px', color: '#D4AF6A' }}><Hammer className="inline-block w-12 h-12" /></div>
                <h1 style={{ fontSize: '36px', fontWeight: 800, margin: '0 0 16px', lineHeight: 1.1 }}>We'll be right back.</h1>
                <p style={{ fontSize: '18px', color: '#B8B4A8', lineHeight: 1.5, margin: 0, whiteSpace: 'pre-line' }}>
                    {message || "ArhiLikha is currently undergoing scheduled maintenance to bring you a better experience. We expect to be back online shortly. Thank you for your patience!"}
                </p>
                <div style={{ marginTop: '48px', display: 'flex', justifyContent: 'center', gap: '8px' }}>
                    <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#7C3AED', animation: 'pulse 1.5s infinite ease-in-out' }} />
                    <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#D4AF6A', animation: 'pulse 1.5s infinite ease-in-out 0.2s' }} />
                    <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#7C3AED', animation: 'pulse 1.5s infinite ease-in-out 0.4s' }} />
                </div>
                <style>{`
                    @keyframes pulse {
                        0%, 100% { opacity: 0.2; transform: scale(0.8); }
                        50% { opacity: 1; transform: scale(1.2); }
                    }
                `}</style>
            </div>
        </div>
    );
}
