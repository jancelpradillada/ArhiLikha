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
        <div className="t-card rounded-3xl p-5 shadow-2xl flex flex-col h-full sticky top-24 backdrop-blur-xl">
            {/* Header controls */}
            <div className="flex items-center justify-between pb-4 border-b t-border mb-4 flex-wrap gap-2">
                <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-xs font-bold uppercase tracking-wider t-text-muted">Live Profile Preview</span>
                </div>

                <div className="flex items-center gap-2">
                    <div className="t-bg-subtle p-1 rounded-xl t-border flex gap-1">
                        <button
                            type="button"
                            onClick={() => setViewMode('mobile')}
                            className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all ${
                                viewMode === 'mobile' ? 'bg-[#C9A66B] text-[#111111] font-bold shadow-md' : 't-text-muted hover:t-text-primary'
                            }`}
                        >
                            <Smartphone className="inline-block w-4 h-4 mr-1 align-text-bottom" /> Mobile
                        </button>
                        <button
                            type="button"
                            onClick={() => setViewMode('desktop')}
                            className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all ${
                                viewMode === 'desktop' ? 'bg-[#C9A66B] text-[#111111] font-bold shadow-md' : 't-text-muted hover:t-text-primary'
                            }`}
                        >
                            <Laptop className="inline-block w-4 h-4 mr-1 align-text-bottom" /> Desktop
                        </button>
                    </div>

                    <button
                        type="button"
                        onClick={() => setKey(k => k + 1)}
                        className="t-bg-subtle hover:t-bg-soft t-border t-text-secondary hover:t-text-primary px-3 py-1.5 rounded-xl text-xs font-bold transition-all"
                        title="Refresh Preview"
                    >
                        <RefreshCw className="inline-block w-4 h-4 mr-1 align-text-bottom" />
                    </button>

                    <a
                        href={portfolioUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bg-[#C9A66B]/15 hover:bg-[#C9A66B]/25 border border-[#C9A66B]/40 text-[#9C7A43] dark:text-[#D6B77A] px-3 py-1.5 rounded-xl text-xs font-bold transition-all text-decoration-none"
                    >
                        ↗ Open
                    </a>
                </div>
            </div>

            {/* Frame container */}
            <div className="flex-1 flex justify-center items-center overflow-hidden py-2 min-h-0 h-full">
                {viewMode === "mobile" ? (
                    /* Phone Mockup Frame */
                    <div className="w-full max-w-[340px] h-full max-h-[580px] bg-[#111111] rounded-[40px] border-[10px] border-[#1C1C1C] shadow-2xl overflow-hidden relative flex flex-col ring-1 ring-[#C9A66B]/20">
                        {/* Speaker notch */}
                        <div className="w-28 h-4 bg-[#1C1C1C] absolute top-0 left-1/2 -translate-x-1/2 rounded-b-xl z-20 flex items-center justify-center">
                            <div className="w-8 h-1 bg-[#292929] rounded-full" />
                        </div>
                        <iframe
                            key={key}
                            src={portfolioUrl}
                            title="Mobile Portfolio Preview"
                            className="w-full h-full border-none pt-4 bg-[#111111]"
                        />
                    </div>
                ) : (
                    /* Desktop Frame */
                    <div className="w-full h-full max-h-[580px] bg-[#111111] rounded-2xl border border-[#292929] shadow-2xl overflow-hidden flex flex-col">
                        <div className="bg-[#181818] px-4 py-2 border-b border-[#292929] flex items-center gap-2">
                            <div className="flex gap-1.5">
                                <div className="w-2.5 h-2.5 rounded-full bg-rose-500/60" />
                                <div className="w-2.5 h-2.5 rounded-full bg-amber-500/60" />
                                <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/60" />
                            </div>
                            <div className="flex-1 text-center bg-[#111111] py-1 px-3 rounded-lg text-[11px] font-mono text-[#9B9891] truncate">
                                arhilikha.com/p/{username}/portfolio
                            </div>
                        </div>
                        <iframe
                            key={key}
                            src={portfolioUrl}
                            title="Desktop Portfolio Preview"
                            className="w-full flex-1 border-none bg-[#111111]"
                        />
                    </div>
                )}
            </div>
        </div>
    );
}
