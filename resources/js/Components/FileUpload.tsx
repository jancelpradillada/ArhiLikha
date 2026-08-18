import { useRef, useState, DragEvent, ChangeEvent } from 'react';
import axios from 'axios';
import { User, Folder, Star } from 'lucide-react';

interface FileUploadProps {
    /** POST endpoint URL */
    endpoint: string;
    /** Field name sent to the server */
    fieldName?: string;
    /** Additional POST body fields */
    extraData?: Record<string, string>;
    /** Accepted MIME types, e.g. "image/*" or "image/png,image/jpeg" */
    accept?: string;
    /** Label shown inside the drop zone */
    label?: string;
    /** Sub-label / helper text */
    hint?: string;
    /** Current preview URL (existing file) */
    currentUrl?: string | null;
    /** Called with the new public URL on success */
    onSuccess?: (url: string) => void;
    /** Called on error */
    onError?: (message: string) => void;
    /** Visual variant */
    variant?: 'avatar' | 'card' | 'qr';
}

export default function FileUpload({
    endpoint,
    fieldName = 'file',
    extraData = {},
    accept = 'image/*',
    label = 'Upload File',
    hint = 'Drag & drop or click to browse',
    currentUrl = null,
    onSuccess,
    onError,
    variant = 'card',
}: FileUploadProps) {
    const inputRef            = useRef<HTMLInputElement>(null);
    const [preview, setPreview] = useState<string | null>(currentUrl);
    const [loading, setLoading] = useState(false);
    const [dragging, setDragging] = useState(false);
    const [progress, setProgress] = useState(0);
    const [errorMsg, setErrorMsg] = useState('');

    async function uploadFile(file: File) {
        setLoading(true);
        setProgress(0);
        setErrorMsg('');

        const formData = new FormData();
        formData.append(fieldName, file);
        Object.entries(extraData).forEach(([k, v]) => formData.append(k, v));

        // Optimistic local preview
        const localUrl = URL.createObjectURL(file);
        setPreview(localUrl);

        try {
            const res = await axios.post(endpoint, formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
                onUploadProgress: (e) => {
                    if (e.total) setProgress(Math.round((e.loaded * 100) / e.total));
                },
            });

            const serverUrl = res.data?.url ?? localUrl;
            setPreview(serverUrl);
            onSuccess?.(serverUrl);
        } catch (err: any) {
            URL.revokeObjectURL(localUrl);
            setPreview(currentUrl);
            const msg = err?.response?.data?.message
                ?? err?.response?.data?.errors?.[fieldName]?.[0]
                ?? 'Upload failed. Please try again.';
            setErrorMsg(msg);
            onError?.(msg);
        } finally {
            setLoading(false);
            setProgress(0);
        }
    }

    function handleChange(e: ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0];
        if (file) uploadFile(file);
        // Reset input so the same file can be re-selected
        e.target.value = '';
    }

    function handleDrop(e: DragEvent<HTMLDivElement>) {
        e.preventDefault();
        setDragging(false);
        const file = e.dataTransfer.files?.[0];
        if (file) uploadFile(file);
    }

    // ── Variant: Avatar (circular) ──────────────────────────────────────────
    if (variant === "avatar") {
        return (
            <div className="flex flex-col items-center gap-3">
                <div
                    className="relative group cursor-pointer"
                    onClick={() => inputRef.current?.click()}
                >
                    <div className="w-24 h-24 rounded-2xl overflow-hidden bg-gradient-to-br from-violet-500 to-purple-700 flex items-center justify-center text-3xl font-black shadow-xl">
                        {preview ? (
                            <img src={preview} alt="Avatar" className="w-full h-full object-cover" />
                        ) : <User className="inline-block w-5 h-5 mr-1 align-text-bottom" />}
                    </div>
                    {/* Hover overlay */}
                    <div className="absolute inset-0 rounded-2xl bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        {loading ? (
                            <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        ) : (
                            <span className="text-white text-xs font-semibold">Change</span>
                        )}
                    </div>
                </div>
                {errorMsg && <p className="text-rose-400 text-xs text-center">{errorMsg}</p>}
                <input ref={inputRef} type="file" accept={accept} className="hidden" onChange={handleChange} />
            </div>
        );
    }

    // ── Variant: QR (small square) ──────────────────────────────────────────
    if (variant === "qr") {
        return (
            <div className="flex flex-col items-center gap-2">
                <div
                    className="relative w-28 h-28 rounded-xl overflow-hidden cursor-pointer group border-2 border-dashed border-white/20 hover:border-violet-500 transition-colors flex items-center justify-center"
                    onClick={() => inputRef.current?.click()}
                    style={{ background: preview ? 'white' : 'rgba(255,255,255,0.05)' }}
                >
                    {preview ? (
                        <img src={preview} alt="QR Code" className="w-full h-full object-contain p-1" />
                    ) : (
                        <div className="text-center text-white/30 text-xs px-2">
                            <div className="text-2xl mb-1">⬛</div>
                            Upload QR
                        </div>
                    )}
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        {loading
                            ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            : <span className="text-white text-xs">Change</span>
                        }
                    </div>
                </div>
                {errorMsg && <p className="text-rose-400 text-xs text-center max-w-[120px]">{errorMsg}</p>}
                <input ref={inputRef} type="file" accept={accept} className="hidden" onChange={handleChange} />
            </div>
        );
    }

    // ── Variant: Card (default — full drop zone) ────────────────────────────
    return (
        <div className="w-full">
            <div
                onClick={() => !loading && inputRef.current?.click()}
                onDragOver={e => { e.preventDefault(); setDragging(true); }}
                onDragLeave={() => setDragging(false)}
                onDrop={handleDrop}
                className={`relative w-full rounded-2xl border-2 border-dashed transition-all cursor-pointer overflow-hidden
                    ${dragging ? 'border-violet-500 bg-violet-500/10' : 'border-white/20 hover:border-violet-400 hover:bg-white/5'}
                    ${loading ? 'cursor-wait' : ''}`}
                style={{ minHeight: '140px' }}
            >
                {preview ? (
                    <div className="relative w-full h-48 group">
                        <img src={preview} alt="Upload preview" className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                            <span className="text-white text-sm font-semibold">Click to replace</span>
                        </div>
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center py-10 gap-3 text-center px-6">
                        <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center text-2xl">
                            {loading ? (
                                <span className="w-6 h-6 border-2 border-white/30 border-t-violet-400 rounded-full animate-spin" />
                            ) : <Folder className="inline-block w-5 h-5 mr-1 align-text-bottom" />}
                        </div>
                        <div>
                            <p className="text-white/80 text-sm font-semibold">{label}</p>
                            <p className="text-white/30 text-xs mt-1">{hint}</p>
                        </div>
                    </div>
                )}

                {/* Progress bar */}
                {loading && progress > 0 && (
                    <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/10">
                        <div
                            className="h-full bg-gradient-to-r from-violet-500 to-purple-500 transition-all"
                            style={{ width: `${progress}%` }}
                        />
                    </div>
                )}
            </div>

            {errorMsg && (
                <p className="text-rose-400 text-xs mt-2 flex items-center gap-1">
                    <span><Star className="inline-block w-5 h-5 mr-1 align-text-bottom" /></span> {errorMsg}
                </p>
            )}

            <input ref={inputRef} type="file" accept={accept} className="hidden" onChange={handleChange} />
        </div>
    );
}
