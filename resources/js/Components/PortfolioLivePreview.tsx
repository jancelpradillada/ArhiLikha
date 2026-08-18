import React, { useState } from 'react';
import { Smartphone, Laptop, RefreshCw } from 'lucide-react';

interface PortfolioLivePreviewProps {
    username: string;
}

export default function PortfolioLivePreview({ username }: PortfolioLivePreviewProps) {
    const [viewMode, setViewMode] = useState<'mobile' | 'desktop'>('mobile');
    const [key, setKey] = useState(0);

    const portfolioUrl = `/p/${username}/portfolio`;

    return (
        <div className="glass rounded-3xl p-5 border border-violet-500/20 shadow-2xl flex flex-col h-full sticky top-24 backdrop-blur-xl">
            {/* Header controls */}
            <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-4 flex-wrap gap-2">
                <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                    <span className="text-xs font-bold uppercase tracking-wider text-white/70">Live Profile Preview</span>
                </div>

                <div className="flex items-center gap-2">
                    <div className="bg-white/5 p-1 rounded-xl border border-white/10 flex gap-1">
                        <button
                            type="button"
                            onClick={() => setViewMode('mobile')}
                            className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all ${
                                viewMode === 'mobile' ? 'bg-violet-600 text-white shadow-md' : "text-white/40 hover:text-white"
                            }`}
                        >
                            <Smartphone className="inline-block w-5 h-5 mr-1 align-text-bottom" /> Mobile
                        </button>
                        <button
                            type="button"
                            onClick={() => setViewMode("desktop")}
                            className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all ${
                                viewMode === 'desktop' ? 'bg-violet-600 text-white shadow-md' : "text-white/40 hover:text-white"
                            }`}
                        >
                            <Laptop className="inline-block w-5 h-5 mr-1 align-text-bottom" /> Desktop
                        </button>
                    </div>

                    <button
                        type="button"
                        onClick={() => setKey(k => k + 1)}
                        className="bg-white/5 hover:bg-white/10 border border-white/10 text-white/70 hover:text-white px-3 py-1.5 rounded-xl text-xs font-bold transition-all"
                        title="Refresh Preview"
                    >
                        <RefreshCw className="inline-block w-5 h-5 mr-1 align-text-bottom" />
                    </button>

                    <a
                        href={portfolioUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bg-violet-500/20 hover:bg-violet-500/30 border border-violet-500/40 text-violet-300 px-3 py-1.5 rounded-xl text-xs font-bold transition-all text-decoration-none"
                    >
                        ↗ Open
                    </a>
                </div>
            </div>

            {/* Frame container */}
            <div className="flex-1 flex justify-center items-center overflow-hidden py-2 min-h-0 h-full">
                {viewMode === "mobile" ? (
                    /* Phone Mockup Frame */
                    <div className="w-full max-w-[340px] h-full max-h-[580px] bg-slate-950 rounded-[40px] border-[10px] border-slate-800 shadow-2xl overflow-hidden relative flex flex-col ring-1 ring-white/10">
                        {/* Speaker notch */}
                        <div className="w-28 h-4 bg-slate-800 absolute top-0 left-1/2 -translate-x-1/2 rounded-b-xl z-20 flex items-center justify-center">
                            <div className="w-8 h-1 bg-slate-700 rounded-full" />
                        </div>
                        <iframe
                            key={key}
                            src={portfolioUrl}
                            title="Mobile Portfolio Preview"
                            className="w-full h-full border-none pt-4 bg-slate-900"
                        />
                    </div>
                ) : (
                    /* Desktop Frame */
                    <div className="w-full h-full max-h-[580px] bg-slate-950 rounded-2xl border border-white/10 shadow-2xl overflow-hidden flex flex-col">
                        <div className="bg-slate-900 px-4 py-2 border-b border-white/10 flex items-center gap-2">
                            <div className="flex gap-1.5">
                                <div className="w-2.5 h-2.5 rounded-full bg-rose-500/60" />
                                <div className="w-2.5 h-2.5 rounded-full bg-amber-500/60" />
                                <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/60" />
                            </div>
                            <div className="flex-1 text-center bg-slate-950/60 py-1 px-3 rounded-lg text-[11px] font-mono text-white/40 truncate">
                                arhilikha.com/p/{username}/portfolio
                            </div>
                        </div>
                        <iframe
                            key={key}
                            src={portfolioUrl}
                            title="Desktop Portfolio Preview"
                            className="w-full flex-1 border-none bg-slate-900"
                        />
                    </div>
                )}
            </div>
        </div>
    );
}
