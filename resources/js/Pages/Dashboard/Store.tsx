import { Head, useForm, usePage } from '@inertiajs/react';
import DashboardLayout from '@/Layouts/DashboardLayout';
import EmptyState from '@/Components/EmptyState';
import { useState, useRef, useMemo } from 'react';
import { router } from '@inertiajs/react';
import { AnimatePresence, motion } from 'framer-motion';
import { Target, ShoppingBag, Pencil, Sparkles, Camera, Search, X } from 'lucide-react';

interface VariantGroup {
    name: string;
    options: string[];
}

interface VariantCombination {
    combination: Record<string, string>;
    price: number | string;
    stock: number | string | null;
    sku: string;
}

interface Product {
    id: number;
    name: string;
    description: string | null;
    price: string;
    image_path: string | null;
    images?: string[] | null;
    attributes?: VariantGroup[] | null;
    variant_combinations?: VariantCombination[] | null;
    external_payment_link: string | null;
    listing_type: 'product' | 'service';
    service_delivery: string | null;
    is_price_variable: boolean;
    stock: number | null;
}

/** Compute the Cartesian product of an array of arrays */
function cartesian(arrays: string[][]): string[][] {
    return arrays.reduce<string[][]>(
        (acc, curr) => acc.flatMap(a => curr.map(b => [...a, b])),
        [[]]
    );
}

/** Generate all variant combination rows from variant groups */
function generateCombinations(groups: VariantGroup[]): VariantCombination[] {
    const filled = groups.filter(g => g.name.trim() && g.options.filter(o => o.trim()).length > 0);
    if (filled.length === 0) return [];
    const names = filled.map(g => g.name.trim());
    const optionArrays = filled.map(g => g.options.filter(o => o.trim()).map(o => o.trim()));
    return cartesian(optionArrays).map(values => {
        const combination: Record<string, string> = {};
        names.forEach((name, i) => { combination[name] = values[i]; });
        return { combination, price: '', stock: '', sku: '' };
    });
}

export default function Store() {
    const { props } = usePage<any>();
    const products: Product[] = props.products || [];
    const reports: any[] = props.reports || [];
    
    // UI States
    const [mainTab, setMainTab] = useState<'listings' | 'reports'>('listings');
    const [reportFilter, setReportFilter] = useState<'all' | 'pending' | 'reviewed' | 'resolved'>('all');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isEditing, setIsEditing] = useState<number | null>(null);
    const [viewFilter, setViewFilter] = useState<'all' | 'product' | 'service'>('all');

    const pendingReportsCount = reports.filter((r: any) => r.status === 'pending').length;

    const handleUpdateReportStatus = (reportId: number, status: string) => {
        router.patch(`/dashboard/reports/${reportId}`, { status }, { preserveScroll: true });
    };
    
    const fileInputRef = useRef<HTMLInputElement>(null);
    const multiFileInputRef = useRef<HTMLInputElement>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [retainedImages, setRetainedImages] = useState<string[]>([]);
    const [newImagePreviews, setNewImagePreviews] = useState<string[]>([]);

    const { data, setData, post, processing, reset, errors, clearErrors } = useForm({
        name: '',
        description: '',
        price: '',
        external_payment_link: '',
        image: null as File | null,
        images: [] as File[],
        retained_images: [] as string[],
        attributes: [] as VariantGroup[],           // variant group definitions
        variant_combinations: [] as VariantCombination[], // per-combo price/stock/sku
        listing_type: 'product' as 'product' | 'service',
        service_delivery: '',
        is_price_variable: false,
        stock: '' as number | string,
    });

    // ── Variant Group helpers ──────────────────────────────────────────────────
    const addVariantGroup = () => {
        const newGroups = [...data.attributes, { name: '', options: [''] }];
        setData('attributes', newGroups);
        setData('variant_combinations', []);
    };

    const removeVariantGroup = (idx: number) => {
        const newGroups = data.attributes.filter((_, i) => i !== idx);
        setData('attributes', newGroups);
        setData('variant_combinations', generateCombinations(newGroups));
    };

    const updateGroupName = (idx: number, name: string) => {
        const newGroups = [...data.attributes];
        newGroups[idx] = { ...newGroups[idx], name };
        setData('attributes', newGroups);
        setData('variant_combinations', generateCombinations(newGroups));
    };

    const addOption = (groupIdx: number) => {
        const newGroups = [...data.attributes];
        newGroups[groupIdx] = { ...newGroups[groupIdx], options: [...newGroups[groupIdx].options, ''] };
        setData('attributes', newGroups);
    };

    const updateOption = (groupIdx: number, optIdx: number, val: string) => {
        const newGroups = [...data.attributes];
        const opts = [...newGroups[groupIdx].options];
        opts[optIdx] = val;
        newGroups[groupIdx] = { ...newGroups[groupIdx], options: opts };
        setData('attributes', newGroups);
        setData('variant_combinations', generateCombinations(newGroups));
    };

    const removeOption = (groupIdx: number, optIdx: number) => {
        const newGroups = [...data.attributes];
        const opts = newGroups[groupIdx].options.filter((_, i) => i !== optIdx);
        newGroups[groupIdx] = { ...newGroups[groupIdx], options: opts };
        setData('attributes', newGroups);
        setData('variant_combinations', generateCombinations(newGroups));
    };

    const updateCombination = (idx: number, field: 'price' | 'stock' | 'sku', val: string) => {
        const updated = [...data.variant_combinations];
        updated[idx] = { ...updated[idx], [field]: val };
        setData('variant_combinations', updated);
    };

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files?.[0]) {
            setData('image', e.target.files[0]);
            setImagePreview(URL.createObjectURL(e.target.files[0]));
        }
    };

    const handleMultiImagesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            const filesArray = Array.from(e.target.files);
            const previews = filesArray.map(file => URL.createObjectURL(file));
            
            const updatedFiles = [...data.images, ...filesArray].slice(0, 5);
            const updatedPreviews = [...newImagePreviews, ...previews].slice(0, 5);

            setData('images', updatedFiles);
            setNewImagePreviews(updatedPreviews);
        }
    };

    const removeRetainedImage = (path: string) => {
        const updated = retainedImages.filter(img => img !== path);
        setRetainedImages(updated);
        setData('retained_images', updated);
    };

    const removeNewImage = (index: number) => {
        const updatedFiles = data.images.filter((_, i) => i !== index);
        const updatedPreviews = newImagePreviews.filter((_, i) => i !== index);
        setData('images', updatedFiles);
        setNewImagePreviews(updatedPreviews);
    };

    const handleAddNew = () => {
        setIsEditing(null);
        reset();
        setImagePreview(null);
        setRetainedImages([]);
        setNewImagePreviews([]);
        clearErrors();
        if (fileInputRef.current) fileInputRef.current.value = '';
        if (multiFileInputRef.current) multiFileInputRef.current.value = '';
        setIsModalOpen(true);
    };

    const handleEdit = (product: Product) => {
        setIsEditing(product.id);

        const rawImgs = typeof product.images === 'string'
            ? (function() { try { return JSON.parse(product.images); } catch { return []; } })()
            : product.images;
        const existingImgs: string[] = Array.isArray(rawImgs) && rawImgs.length > 0
            ? rawImgs
            : (product.image_path ? [product.image_path] : []);

        setRetainedImages(existingImgs);
        setNewImagePreviews([]);

        const rawCombos = typeof product.variant_combinations === 'string'
            ? (function() { try { return JSON.parse(product.variant_combinations); } catch { return []; } })()
            : (product.variant_combinations || []);

        const existingCombos: VariantCombination[] = Array.isArray(rawCombos)
            ? rawCombos.map((c: any) => {
                let comboObj: Record<string, string> = {};
                if (typeof c?.combination === 'string') {
                    try { comboObj = JSON.parse(c.combination); } catch { comboObj = {}; }
                } else if (c?.combination && typeof c.combination === 'object') {
                    comboObj = c.combination;
                }
                return {
                    combination: comboObj,
                    price: c?.price !== undefined ? String(c.price) : '',
                    stock: c?.stock !== null && c?.stock !== undefined ? String(c.stock) : '',
                    sku: c?.sku ? String(c.sku) : '',
                };
            })
            : [];

        const rawAttributes = typeof product.attributes === 'string'
            ? (function() { try { return JSON.parse(product.attributes); } catch { return []; } })()
            : (product.attributes || []);

        const existingAttributes: VariantGroup[] = Array.isArray(rawAttributes)
            ? rawAttributes.map((g: any) => {
                const rawOpts = g?.options;
                let options: string[] = [];
                if (Array.isArray(rawOpts)) {
                    options = rawOpts.map(o => String(o));
                } else if (typeof rawOpts === 'string') {
                    options = rawOpts.split(',').map(s => s.trim()).filter(Boolean);
                }
                return {
                    name: String(g?.name || ''),
                    options: options,
                };
            })
            : [];

        setData({
            name: product.name || '',
            description: product.description || '',
            price: product.price ? String(product.price) : '',
            external_payment_link: product.external_payment_link || '',
            image: null,
            images: [],
            retained_images: existingImgs,
            attributes: existingAttributes,
            variant_combinations: existingCombos,
            listing_type: product.listing_type || 'product',
            service_delivery: product.service_delivery || '',
            is_price_variable: Boolean(product.is_price_variable),
            stock: product.stock !== null && product.stock !== undefined ? product.stock : '',
        });
        setImagePreview(product.image_path ? `/storage/${product.image_path}` : null);
        clearErrors();
        setIsModalOpen(true);
    };

    const handleCancel = () => {
        setIsModalOpen(false);
        setTimeout(() => {
            setIsEditing(null);
            reset();
            setImagePreview(null);
            setRetainedImages([]);
            setNewImagePreviews([]);
            clearErrors();
            if (fileInputRef.current) fileInputRef.current.value = '';
            if (multiFileInputRef.current) multiFileInputRef.current.value = '';
        }, 300);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (isEditing) {
            post(`/dashboard/store/${isEditing}`, { preserveScroll: true, onSuccess: handleCancel });
        } else {
            post('/dashboard/store', { preserveScroll: true, onSuccess: handleCancel });
        }
    };

    const handleDelete = (id: number) => {
        if (confirm('Delete this listing?')) {
            router.delete(`/dashboard/store/${id}`, { preserveScroll: true });
        }
    };

    const isService = data.listing_type === 'service';
    const [searchQuery, setSearchQuery] = useState('');

    const filteredProducts = useMemo(() => {
        if (!searchQuery.trim()) return products;
        const q = searchQuery.trim().toLowerCase();
        return products.filter(p =>
            (p.name || '').toLowerCase().includes(q) ||
            (p.description || '').toLowerCase().includes(q)
        );
    }, [products, searchQuery]);

    const productItems = filteredProducts.filter(p => p.listing_type === 'product');
    const serviceItems = filteredProducts.filter(p => p.listing_type === 'service');

    const inputStyle: React.CSSProperties = {
        width: '100%', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
        borderRadius: '10px', padding: '12px', color: 'white', outline: 'none', boxSizing: 'border-box',
        fontFamily: 'inherit', fontSize: '14px',
    };
    const labelStyle: React.CSSProperties = {
        display: 'block', fontSize: '11px', fontWeight: 700, color: 'rgba(255,255,255,0.45)',
        textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '6px',
    };

    const renderListingCard = (product: Product) => {
        const rawAttrs = typeof product.attributes === 'string'
            ? (function() { try { return JSON.parse(product.attributes); } catch { return []; } })()
            : (product.attributes || []);
        const cardAttributes: any[] = Array.isArray(rawAttrs) ? rawAttrs : [];

        const rawCombos = typeof product.variant_combinations === 'string'
            ? (function() { try { return JSON.parse(product.variant_combinations); } catch { return []; } })()
            : (product.variant_combinations || []);
        const cardCombos: any[] = Array.isArray(rawCombos) ? rawCombos : [];

        return (
            <div key={product.id} style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                {product.image_path ? (
                    <img src={`/storage/${product.image_path}`} alt={product.name} style={{ width: '100%', height: '140px', objectFit: 'cover' }} />
                ) : (
                    <div style={{ width: '100%', height: '140px', background: 'rgba(255,255,255,0.02)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '36px' }}>
                        {product.listing_type === "service" ? <Target className="inline-block w-5 h-5 mr-1 align-text-bottom" /> : <ShoppingBag className="inline-block w-5 h-5 mr-1 align-text-bottom" />}
                    </div>
                )}
                <div style={{ padding: '16px', flex: 1, display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <h4 style={{ fontWeight: 700, fontSize: '15px', margin: 0, flex: 1, paddingRight: '8px' }}>{product.name}</h4>
                        <span style={{ color: product.is_price_variable ? '#a78bfa' : '#34d399', fontWeight: 800, fontSize: '14px', flexShrink: 0 }}>
                            {product.is_price_variable ? 'Custom Quote' : `${product.listing_type === 'service' ? 'From ' : ''}₱${Number(product.price).toLocaleString()}`}
                        </span>
                    </div>
                    {product.service_delivery && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '11px', color: '#a78bfa', fontWeight: 600 }}>
                            <span>⏱</span> {product.service_delivery}
                        </div>
                    )}
                    {!isService && product.stock !== null && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '11px', color: product.stock > 0 ? '#34d399' : '#f87171', fontWeight: 600 }}>
                            <span>📦</span> {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
                        </div>
                    )}
                    {product.description && (
                        <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.45)', margin: 0, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
                            {product.description}
                        </p>
                    )}
                    {/* Variant summary badge */}
                    {cardAttributes.length > 0 && (
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginTop: '4px' }}>
                            {cardAttributes.map((g: any, i: number) => (
                                <span key={i} style={{ background: 'rgba(124,58,237,0.15)', color: '#a78bfa', fontSize: '10px', fontWeight: 700, padding: '2px 8px', borderRadius: '99px', border: '1px solid rgba(124,58,237,0.25)' }}>
                                    {g?.name || 'Variant'}
                                </span>
                            ))}
                            {cardCombos.length > 0 && (
                                <span style={{ background: 'rgba(52,211,153,0.1)', color: '#34d399', fontSize: '10px', fontWeight: 700, padding: '2px 8px', borderRadius: '99px', border: '1px solid rgba(52,211,153,0.2)' }}>
                                    {cardCombos.length} combos
                                </span>
                            )}
                        </div>
                    )}
                    <div style={{ marginTop: 'auto', display: 'flex', gap: '8px', paddingTop: '12px' }}>
                        <button onClick={() => handleEdit(product)} style={{ flex: 1, background: 'rgba(255,255,255,0.08)', color: 'white', border: 'none', padding: '8px', borderRadius: '8px', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}>Edit</button>
                        <button onClick={() => handleDelete(product.id)} style={{ flex: 1, background: 'rgba(239,68,68,0.12)', color: '#f87171', border: 'none', padding: '8px', borderRadius: '8px', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}>Delete</button>
                    </div>
                </div>
            </div>
        );
    };

    return (
        <DashboardLayout title="Store & Services">
            <Head title="Store & Services — ArhiLikha" />
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800&display=swap');
                * { box-sizing: border-box; }
                .type-toggle { display: flex; background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08); border-radius: 12px; padding: 4px; gap: 4px; }
                .type-btn { flex: 1; padding: 10px 16px; border: none; border-radius: 9px; font-size: 13px; font-weight: 700; cursor: pointer; transition: all 0.2s; font-family: inherit; }
                .type-btn.active-product { background: linear-gradient(135deg, #059669, #047857); color: white; }
                .type-btn.active-service { background: linear-gradient(135deg, #7c3aed, #6d28d9); color: white; }
                .type-btn.inactive { background: transparent; color: rgba(255,255,255,0.4); }
                .type-btn:hover.inactive { color: white; background: rgba(255,255,255,0.06); }
                .section-header { display: flex; align-items: center; gap: 10px; margin: 28px 0 16px; }
                .section-divider { flex: 1; height: 1px; background: rgba(255,255,255,0.07); }
                
                .filter-btn { background: transparent; border: 1px solid rgba(255,255,255,0.1); color: rgba(255,255,255,0.6); padding: 8px 16px; border-radius: 99px; font-size: 13px; font-weight: 700; cursor: pointer; transition: all 0.2s; }
                .filter-btn.active { background: white; color: black; border-color: white; }
                .filter-btn:hover:not(.active) { background: rgba(255,255,255,0.05); color: white; }
            `}</style>

            <div style={{ maxWidth: '860px', margin: '0 auto' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                    <div>
                        <h2 style={{ fontSize: '24px', fontWeight: 800, margin: '0 0 6px 0' }}>Your Digital Storefront</h2>
                        <p style={{ color: 'rgba(255,255,255,0.5)', margin: 0 }}>List products for sale or offer services — visitors can buy, book, or inquire directly from your profile.</p>
                    </div>
                    {mainTab === 'listings' && (
                        <button onClick={handleAddNew} style={{ background: 'linear-gradient(135deg, #7c3aed, #6d28d9)', color: 'white', border: 'none', padding: '12px 24px', borderRadius: '12px', fontWeight: 700, cursor: 'pointer', flexShrink: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <span style={{ fontSize: '18px' }}>+</span> Add Listing
                        </button>
                    )}
                </div>

                {/* ── TOP NAVIGATION TABS (Listings vs Reports) ────────────────── */}
                <div style={{ display: 'flex', gap: '12px', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '16px', marginBottom: '28px' }}>
                    <button
                        onClick={() => setMainTab('listings')}
                        style={{ background: mainTab === 'listings' ? 'rgba(255,255,255,0.1)' : 'transparent', border: mainTab === 'listings' ? '1px solid rgba(255,255,255,0.2)' : 'none', color: mainTab === 'listings' ? 'white' : 'rgba(255,255,255,0.5)', padding: '10px 20px', borderRadius: '12px', fontWeight: 700, fontSize: '14px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}
                    >
                        <ShoppingBag className="w-4 h-4" /> Store Listings ({products.length})
                    </button>
                    <button
                        onClick={() => setMainTab('reports')}
                        style={{ background: mainTab === 'reports' ? 'rgba(239,68,68,0.15)' : 'transparent', border: mainTab === 'reports' ? '1px solid rgba(239,68,68,0.3)' : 'none', color: mainTab === 'reports' ? '#f87171' : 'rgba(255,255,255,0.5)', padding: '10px 20px', borderRadius: '12px', fontWeight: 700, fontSize: '14px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}
                    >
                        <span>🚩</span> Customer Reports ({reports.length})
                        {pendingReportsCount > 0 && (
                            <span style={{ background: '#ef4444', color: 'white', fontSize: '10px', fontWeight: 900, padding: '2px 7px', borderRadius: '99px' }}>
                                {pendingReportsCount} new
                            </span>
                        )}
                    </button>
                </div>
                
                {/* ── LISTINGS VIEW ────────────────────────────────────────────── */}
                {mainTab === 'listings' && (
                    <>
                        {products.length > 0 && (
                            <>
                                {/* Search Bar */}
                                <div style={{ position: 'relative', marginBottom: '16px' }}>
                                    <Search
                                        style={{
                                            position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)',
                                            width: '16px', height: '16px',
                                            color: searchQuery ? '#a78bfa' : 'rgba(255,255,255,0.3)',
                                            transition: 'color 0.2s', pointerEvents: 'none',
                                        }}
                                    />
                                    <input
                                        id="dashboard-store-search"
                                        type="text"
                                        value={searchQuery}
                                        onChange={e => setSearchQuery(e.target.value)}
                                        placeholder="Search your listings…"
                                        style={{
                                            width: '100%', boxSizing: 'border-box',
                                            background: 'rgba(255,255,255,0.05)',
                                            border: searchQuery ? '1px solid rgba(124,58,237,0.5)' : '1px solid rgba(255,255,255,0.1)',
                                            borderRadius: '12px',
                                            padding: '12px 44px',
                                            color: 'white', fontSize: '14px', outline: 'none',
                                            transition: 'border-color 0.2s, box-shadow 0.2s',
                                            boxShadow: searchQuery ? '0 0 0 3px rgba(124,58,237,0.12)' : 'none',
                                            fontFamily: 'inherit',
                                        }}
                                    />
                                    {searchQuery && (
                                        <button
                                            onClick={() => setSearchQuery('')}
                                            style={{
                                                position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)',
                                                background: 'rgba(255,255,255,0.1)', border: 'none', color: 'rgba(255,255,255,0.6)',
                                                width: '22px', height: '22px', borderRadius: '50%', cursor: 'pointer',
                                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                            }}
                                            aria-label="Clear search"
                                        >
                                            <X style={{ width: '12px', height: '12px' }} />
                                        </button>
                                    )}
                                </div>

                                {/* Type Filter Buttons */}
                                <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
                                    <button className={`filter-btn ${viewFilter === 'all' ? 'active' : ''}`} onClick={() => setViewFilter('all')}>
                                        All Listings
                                    </button>
                                    <button className={`filter-btn ${viewFilter === 'product' ? 'active' : ''}`} onClick={() => setViewFilter("product")}>
                                        <ShoppingBag className="inline-block w-5 h-5 mr-1 align-text-bottom" /> Products Only
                                    </button>
                                    <button className={`filter-btn ${viewFilter === 'service' ? 'active' : ''}`} onClick={() => setViewFilter("service")}>
                                        <Target className="inline-block w-5 h-5 mr-1 align-text-bottom" /> Services Only
                                    </button>
                                </div>

                                {/* Result count */}
                                {searchQuery.trim() && (
                                    <div style={{ marginBottom: '24px', fontSize: '12px', color: 'rgba(255,255,255,0.45)', fontWeight: 600 }}>
                                        {filteredProducts.length === 0
                                            ? <span>No listings match <em style={{ color: '#a78bfa', fontStyle: 'normal' }}>"{searchQuery}"</em></span>
                                            : <span>Showing <strong style={{ color: '#a78bfa' }}>{filteredProducts.length}</strong> of <strong>{products.length}</strong> listings for <em style={{ color: '#a78bfa', fontStyle: 'normal' }}>"{searchQuery}"</em></span>
                                        }
                                    </div>
                                )}

                                {!searchQuery.trim() && <div style={{ marginBottom: '20px' }} />}
                            </>
                        )}

                        {/* ── PRODUCTS SECTION ──────────────────────────────────────── */}
                        {(viewFilter === 'all' || viewFilter === 'product') && productItems.length > 0 && (
                            <div style={{ marginBottom: '32px' }}>
                                <div className="section-header">
                                    <span style={{ fontSize: '13px', fontWeight: 800, color: '#34d399', display: 'flex', alignItems: 'center', gap: "6px" }}>
                                        <ShoppingBag className="inline-block w-5 h-5 mr-1 align-text-bottom" /> PRODUCTS <span style={{ background: "rgba(5,150,105,0.15)", color: '#34d399', fontSize: '10px', padding: '2px 8px', borderRadius: '99px', border: '1px solid rgba(5,150,105,0.3)' }}>{productItems.length}</span>
                                    </span>
                                    <div className="section-divider" />
                                </div>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '16px' }}>
                                    {productItems.map(renderListingCard)}
                                </div>
                            </div>
                        )}

                        {/* ── SERVICES SECTION ──────────────────────────────────────── */}
                        {(viewFilter === 'all' || viewFilter === 'service') && serviceItems.length > 0 && (
                            <div style={{ marginBottom: '32px' }}>
                                <div className="section-header">
                                    <span style={{ fontSize: '13px', fontWeight: 800, color: '#a78bfa', display: 'flex', alignItems: 'center', gap: "6px" }}>
                                        <Target className="inline-block w-5 h-5 mr-1 align-text-bottom" /> SERVICES <span style={{ background: "rgba(124,58,237,0.15)", color: '#a78bfa', fontSize: '10px', padding: '2px 8px', borderRadius: '99px', border: '1px solid rgba(124,58,237,0.3)' }}>{serviceItems.length}</span>
                                    </span>
                                    <div className="section-divider" />
                                </div>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: "16px" }}>
                                    {serviceItems.map(renderListingCard)}
                                </div>
                            </div>
                        )}

                        {/* ── EMPTY STATES ──────────────────────────────────────── */}
                        {products.length === 0 && (
                            <EmptyState
                                icon={<ShoppingBag className="inline-block w-5 h-5 mr-1 align-text-bottom" />}
                                title="Your store is empty"
                                description="Add your first product or service listing. Visitors on your public profile will see it in your store section."
                                actionLabel="+ Add Your First Listing"
                                onAction={handleAddNew}
                            />
                        )}

                        {products.length > 0 && searchQuery.trim() && filteredProducts.length === 0 && (
                            <div style={{ textAlign: 'center', padding: '60px 20px', color: 'rgba(255,255,255,0.35)' }}>
                                <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '16px' }}>
                                    <Search style={{ width: '44px', height: '44px', opacity: 0.3 }} />
                                </div>
                                <div style={{ fontWeight: 700, fontSize: '15px', marginBottom: '6px' }}>No listings found</div>
                                <div style={{ fontSize: '13px' }}>Nothing matched <em style={{ color: 'rgba(255,255,255,0.5)', fontStyle: 'normal' }}>"{searchQuery}"</em>. Try a different keyword.</div>
                            </div>
                        )}
                    </>
                )}

                {/* ── REPORTS VIEW ────────────────────────────────────────────── */}
                {mainTab === 'reports' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                            <button className={`filter-btn ${reportFilter === 'all' ? 'active' : ''}`} onClick={() => setReportFilter('all')}>All ({reports.length})</button>
                            <button className={`filter-btn ${reportFilter === 'pending' ? 'active' : ''}`} onClick={() => setReportFilter('pending')}>Pending ({reports.filter((r: any) => r.status === 'pending').length})</button>
                            <button className={`filter-btn ${reportFilter === 'reviewed' ? 'active' : ''}`} onClick={() => setReportFilter('reviewed')}>Reviewed ({reports.filter((r: any) => r.status === 'reviewed').length})</button>
                            <button className={`filter-btn ${reportFilter === 'resolved' ? 'active' : ''}`} onClick={() => setReportFilter('resolved')}>Resolved ({reports.filter((r: any) => r.status === 'resolved').length})</button>
                        </div>

                        {reports.filter((r: any) => reportFilter === 'all' || r.status === reportFilter).length === 0 ? (
                            <EmptyState
                                icon={<span style={{ fontSize: '32px' }}>🚩</span>}
                                title="No issue reports found"
                                description="Customer issue reports submitted for your store will be listed here."
                            />
                        ) : (
                            <div style={{ display: 'grid', gap: '16px' }}>
                                {reports
                                    .filter((r: any) => reportFilter === 'all' || r.status === reportFilter)
                                    .map((report: any) => (
                                        <div key={report.id} style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px', padding: '20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '10px' }}>
                                                <div>
                                                    <span style={{ fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#f87171' }}>
                                                        {report.reason}
                                                    </span>
                                                    <h4 style={{ fontSize: '16px', fontWeight: 800, margin: '2px 0 0', color: 'white' }}>
                                                        {report.product ? `Item: ${report.product.name}` : 'General Store Report'}
                                                    </h4>
                                                </div>
                                                <span style={{
                                                    background: report.status === 'resolved' ? 'rgba(16,185,129,0.15)' : report.status === 'reviewed' ? 'rgba(59,130,246,0.15)' : 'rgba(245,158,11,0.15)',
                                                    color: report.status === 'resolved' ? '#10b981' : report.status === 'reviewed' ? '#60a5fa' : '#f59e0b',
                                                    border: `1px solid ${report.status === 'resolved' ? 'rgba(16,185,129,0.3)' : report.status === 'reviewed' ? 'rgba(59,130,246,0.3)' : 'rgba(245,158,11,0.3)'}`,
                                                    padding: '4px 12px', borderRadius: '99px', fontSize: '11px', fontWeight: 800, textTransform: 'uppercase'
                                                }}>
                                                    {report.status}
                                                </span>
                                            </div>

                                            <p style={{ background: 'rgba(0,0,0,0.25)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '12px', padding: '14px', fontSize: '13px', color: 'rgba(255,255,255,0.8)', margin: 0, lineHeight: 1.6 }}>
                                                "{report.details}"
                                            </p>

                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '12px', flexWrap: 'wrap', gap: '10px' }}>
                                                <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.45)' }}>
                                                    Reported by <strong style={{ color: 'white' }}>{report.reporter_name}</strong> ({report.reporter_email}) · {new Date(report.created_at).toLocaleDateString()}
                                                </div>
                                                <div style={{ display: 'flex', gap: '8px' }}>
                                                    <a
                                                        href={`mailto:${report.reporter_email}?subject=Regarding your store report on ${encodeURIComponent(report.product?.name || 'our store')}`}
                                                        style={{ background: 'rgba(255,255,255,0.08)', color: 'white', padding: '6px 12px', borderRadius: '8px', fontSize: '12px', fontWeight: 700, textDecoration: 'none' }}
                                                    >
                                                        ✉️ Contact Customer
                                                    </a>
                                                    {report.status !== 'reviewed' && (
                                                        <button
                                                            onClick={() => handleUpdateReportStatus(report.id, 'reviewed')}
                                                            style={{ background: 'rgba(59,130,246,0.15)', color: '#60a5fa', border: '1px solid rgba(59,130,246,0.3)', padding: '6px 12px', borderRadius: '8px', fontSize: '12px', fontWeight: 700, cursor: 'pointer' }}
                                                        >
                                                            Mark Reviewed
                                                        </button>
                                                    )}
                                                    {report.status !== 'resolved' && (
                                                        <button
                                                            onClick={() => handleUpdateReportStatus(report.id, 'resolved')}
                                                            style={{ background: 'linear-gradient(135deg, #10b981, #059669)', color: 'white', border: 'none', padding: '6px 14px', borderRadius: '8px', fontSize: '12px', fontWeight: 800, cursor: 'pointer', boxShadow: '0 2px 8px rgba(16,185,129,0.3)' }}
                                                        >
                                                            ✓ Mark Resolved
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* ── MODAL: ADD / EDIT FORM ────────────────────────────────────── */}
            <AnimatePresence>
                {isModalOpen && (
                    <div style={{ position: 'fixed', inset: 0, zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
                        <motion.div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)' }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={handleCancel} />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                            style={{ background: '#0b1120', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '24px', width: '100%', maxWidth: '600px', maxHeight: '90vh', overflowY: 'auto', position: 'relative', zIndex: 101, padding: '32px' }}
                        >
                            <button onClick={handleCancel} style={{ position: 'absolute', top: '24px', right: '24px', background: 'rgba(255,255,255,0.1)', color: 'white', border: 'none', width: '32px', height: '32px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>✕</button>
                            
                            <h3 style={{ fontSize: '20px', fontWeight: 800, marginBottom: '24px', marginTop: 0 }}>
                                {isEditing ? <><Pencil className="inline-block w-5 h-5 mr-1 align-text-bottom" /> Edit Listing</> : <><Sparkles className="inline-block w-5 h-5 mr-1 align-text-bottom" /> New Listing</>}
                            </h3>

                            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

                                {/* Listing Type Toggle */}
                                <div>
                                    <label style={labelStyle}>Listing Type</label>
                                    <div className="type-toggle">
                                        <button type="button" onClick={() => setData('listing_type', 'product')} className={`type-btn ${!isService ? 'active-product' : 'inactive'}`}>
                                            <ShoppingBag className="inline-block w-5 h-5 mr-1 align-text-bottom" /> Product / Item
                                        </button>
                                        <button type="button" onClick={() => setData('listing_type', 'service')} className={`type-btn ${isService ? 'active-service' : 'inactive'}`}>
                                            <Target className="inline-block w-5 h-5 mr-1 align-text-bottom" /> Service / Gig
                                        </button>
                                    </div>
                                    {isService && (
                                        <p style={{ fontSize: '12px', color: '#a78bfa', marginTop: '8px', marginBottom: 0 }}>
                                            Services show a "Book Now" button and let you describe your delivery method.
                                        </p>
                                    )}
                                </div>

                                {/* Images */}
                                <div>
                                    <label style={labelStyle}>Product Images & Gallery (Up to 5)</label>
                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginBottom: '12px' }}>
                                        {/* Cover / Primary Image */}
                                        <div style={{ position: 'relative' }}>
                                            <div onClick={() => fileInputRef.current?.click()} style={{ width: '80px', height: '80px', borderRadius: '12px', background: 'rgba(255,255,255,0.04)', border: '1px dashed rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', overflow: 'hidden' }}>
                                                {imagePreview ? (
                                                    <img src={imagePreview} alt="Cover Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                                ) : (
                                                    <span style={{ fontSize: '26px' }}>{isService ? <Target className="inline-block w-5 h-5 mr-1 align-text-bottom" /> : <Camera className="inline-block w-5 h-5 mr-1 align-text-bottom" />}</span>
                                                )}
                                            </div>
                                            <span style={{ position: 'absolute', bottom: '4px', left: '4px', background: 'rgba(0,0,0,0.7)', color: '#34d399', fontSize: '9px', fontWeight: 800, padding: '2px 5px', borderRadius: '4px' }}>Main</span>
                                        </div>

                                        {/* Retained Server Images */}
                                        {retainedImages.map((path, idx) => (
                                            <div key={`ret-${idx}`} style={{ position: 'relative', width: '80px', height: '80px', borderRadius: '12px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.1)' }}>
                                                <img src={`/storage/${path}`} alt="Gallery thumbnail" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                                <button type="button" onClick={() => removeRetainedImage(path)} style={{ position: 'absolute', top: '4px', right: '4px', background: 'rgba(239,68,68,0.9)', color: 'white', border: 'none', width: '20px', height: '20px', borderRadius: '50%', fontSize: '11px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✕</button>
                                            </div>
                                        ))}

                                        {/* Newly Selected Local Images */}
                                        {newImagePreviews.map((preview, idx) => (
                                            <div key={`new-${idx}`} style={{ position: 'relative', width: '80px', height: '80px', borderRadius: '12px', overflow: 'hidden', border: '1px solid rgba(52,211,153,0.4)' }}>
                                                <img src={preview} alt="New upload preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                                <button type="button" onClick={() => removeNewImage(idx)} style={{ position: 'absolute', top: '4px', right: '4px', background: 'rgba(239,68,68,0.9)', color: 'white', border: 'none', width: '20px', height: '20px', borderRadius: '50%', fontSize: '11px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✕</button>
                                            </div>
                                        ))}

                                        {/* Add More Button */}
                                        {(retainedImages.length + newImagePreviews.length) < 5 && (
                                            <div onClick={() => multiFileInputRef.current?.click()} style={{ width: '80px', height: '80px', borderRadius: '12px', background: 'rgba(255,255,255,0.02)', border: '1px dashed rgba(255,255,255,0.2)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'rgba(255,255,255,0.5)', fontSize: '12px', fontWeight: 600 }}>
                                                <span style={{ fontSize: '20px' }}>+</span>
                                                <span>Add Extra</span>
                                            </div>
                                        )}
                                    </div>

                                    <input type="file" ref={fileInputRef} style={{ display: 'none' }} accept="image/*" onChange={handleImageChange} />
                                    <input type="file" ref={multiFileInputRef} style={{ display: 'none' }} accept="image/*" multiple onChange={handleMultiImagesChange} />

                                    <p style={{ fontSize: '11px', color: 'rgba(255,255,255,0.3)', marginTop: '4px', marginBottom: 0 }}>
                                        First image is primary. Upload up to 5 detailed photos/views of your item.
                                    </p>
                                    {errors.image && <p style={{ color: '#f87171', fontSize: '12px', margin: '4px 0 0' }}>{errors.image}</p>}
                                </div>

                                {/* Name & Price */}
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                                    <div>
                                        <label style={labelStyle}>{isService ? 'Service Name' : 'Product Name'}</label>
                                        <input style={inputStyle} type="text" required value={data.name} onChange={e => setData('name', e.target.value)} placeholder={isService ? 'e.g. Brand Strategy Session' : 'e.g. Website Audit Report'} />
                                        {errors.name && <p style={{ color: '#f87171', fontSize: '12px', marginTop: '4px' }}>{errors.name}</p>}
                                    </div>
                                    <div>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                                            <label style={{ ...labelStyle, marginBottom: 0 }}>{isService ? 'Starting Price (₱)' : 'Price (₱)'}</label>
                                            {isService && (
                                                <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', fontSize: '12px', color: 'rgba(255,255,255,0.7)' }}>
                                                    <input type="checkbox" checked={data.is_price_variable} onChange={e => { setData('is_price_variable', e.target.checked); if (e.target.checked) setData('price', ''); }} style={{ accentColor: '#7c3aed' }} />
                                                    Custom Quote
                                                </label>
                                            )}
                                        </div>
                                        <input style={{ ...inputStyle, opacity: data.is_price_variable ? 0.4 : 1 }} type="number" required={!data.is_price_variable} disabled={data.is_price_variable} min="0" step="0.01" value={data.is_price_variable ? '' : data.price} onChange={e => setData('price', e.target.value)} placeholder={data.is_price_variable ? 'N/A' : 'e.g. 5000'} />
                                        {errors.price && <p style={{ color: '#f87171', fontSize: '12px', marginTop: '4px' }}>{errors.price}</p>}
                                    </div>
                                </div>

                                {/* Stock (only for products) */}
                                {!isService && (
                                    <div>
                                        <label style={labelStyle}>Available Stock</label>
                                        <input style={inputStyle} type="number" min="0" step="1" value={data.stock} onChange={e => setData('stock', e.target.value ? Number(e.target.value) : '')} placeholder="Leave blank if unlimited" />
                                        {errors.stock && <p style={{ color: '#f87171', fontSize: '12px', marginTop: '4px' }}>{errors.stock}</p>}
                                    </div>
                                )}

                                {/* Service Delivery (only for services) */}
                                {isService && (
                                    <div>
                                        <label style={labelStyle}>How is it delivered?</label>
                                        <input style={inputStyle} type="text" value={data.service_delivery} onChange={e => setData('service_delivery', e.target.value)} placeholder="e.g. '1-hour Zoom session' · 'Delivered in 3 business days'" />
                                        {errors.service_delivery && <p style={{ color: '#f87171', fontSize: '12px', marginTop: '4px' }}>{errors.service_delivery}</p>}
                                    </div>
                                )}

                                 {/* Description */}
                                <div>
                                    <label style={labelStyle}>Description</label>
                                    <textarea style={{ ...inputStyle, resize: 'vertical', minHeight: '100px' }} rows={4} value={data.description} onChange={e => setData('description', e.target.value)} placeholder={isService ? 'Describe what the client gets, your process, and expected outcomes...' : 'Describe your product or item...'} />
                                </div>

                                {/* ── PRODUCT VARIANTS (only for physical products) ───────── */}
                                {!isService && (
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

                                        {/* Section header */}
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <div>
                                                <label style={{ ...labelStyle, marginBottom: '2px' }}>Product Variants</label>
                                                <p style={{ fontSize: '11px', color: 'rgba(255,255,255,0.35)', margin: 0 }}>
                                                    Add variant groups (e.g. Color, Size, Material). Each combination gets its own price &amp; stock.
                                                </p>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={addVariantGroup}
                                                style={{ background: 'rgba(124,58,237,0.15)', color: '#a78bfa', border: '1px solid rgba(124,58,237,0.3)', padding: '6px 12px', borderRadius: '8px', fontSize: '12px', fontWeight: 700, cursor: 'pointer', flexShrink: 0 }}
                                            >
                                                + Add Variant Group
                                            </button>
                                        </div>

                                        {/* Variant Group Builder */}
                                        {data.attributes.length > 0 && (
                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                                {data.attributes.map((group, gIdx) => (
                                                    <div key={gIdx} style={{ background: 'rgba(124,58,237,0.06)', border: '1px solid rgba(124,58,237,0.2)', borderRadius: '12px', padding: '14px' }}>
                                                        <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '10px' }}>
                                                            <input
                                                                style={{ ...inputStyle, flex: 1, fontSize: '13px', fontWeight: 700 }}
                                                                placeholder="Variant Name (e.g. Color, Size, Material)"
                                                                value={group.name}
                                                                onChange={e => updateGroupName(gIdx, e.target.value)}
                                                            />
                                                            <button type="button" onClick={() => removeVariantGroup(gIdx)} style={{ background: 'rgba(239,68,68,0.15)', border: 'none', color: '#f87171', width: '34px', height: '34px', borderRadius: '8px', cursor: 'pointer', fontWeight: 800, flexShrink: 0 }}>✕</button>
                                                        </div>
                                                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
                                                            {group.options.map((opt, oIdx) => (
                                                                <div key={oIdx} style={{ display: 'flex', alignItems: 'center', background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '99px', padding: '4px 4px 4px 12px', gap: '4px' }}>
                                                                    <input
                                                                        style={{ background: 'transparent', border: 'none', color: 'white', outline: 'none', fontSize: '13px', fontWeight: 600, width: `${Math.max(40, opt.length * 9)}px`, minWidth: '40px', maxWidth: '120px' }}
                                                                        placeholder="Option"
                                                                        value={opt}
                                                                        onChange={e => updateOption(gIdx, oIdx, e.target.value)}
                                                                    />
                                                                    {group.options.length > 1 && (
                                                                        <button type="button" onClick={() => removeOption(gIdx, oIdx)} style={{ background: 'rgba(239,68,68,0.2)', border: 'none', color: '#f87171', width: '20px', height: '20px', borderRadius: '50%', fontSize: '11px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontWeight: 800 }}>✕</button>
                                                                    )}
                                                                </div>
                                                            ))}
                                                            <button
                                                                type="button"
                                                                onClick={() => addOption(gIdx)}
                                                                style={{ background: 'transparent', border: '1px dashed rgba(167,139,250,0.4)', color: '#a78bfa', borderRadius: '99px', padding: '4px 12px', fontSize: '12px', fontWeight: 700, cursor: 'pointer' }}
                                                            >
                                                                + Add Option
                                                            </button>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        )}

                                        {/* Combination Matrix */}
                                        {data.variant_combinations.length > 0 && (
                                            <div>
                                                <label style={{ ...labelStyle, color: '#34d399' }}>
                                                    Variant Pricing &amp; Stock ({data.variant_combinations.length} combinations)
                                                </label>
                                                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', maxHeight: '320px', overflowY: 'auto', paddingRight: '4px' }}>
                                                    {/* Header */}
                                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 90px 70px 90px', gap: '6px', padding: '0 4px' }}>
                                                        <span style={{ fontSize: '10px', fontWeight: 800, color: 'rgba(255,255,255,0.35)', textTransform: 'uppercase' }}>Combination</span>
                                                        <span style={{ fontSize: '10px', fontWeight: 800, color: 'rgba(255,255,255,0.35)', textTransform: 'uppercase' }}>Price (₱)</span>
                                                        <span style={{ fontSize: '10px', fontWeight: 800, color: 'rgba(255,255,255,0.35)', textTransform: 'uppercase' }}>Stock</span>
                                                        <span style={{ fontSize: '10px', fontWeight: 800, color: 'rgba(255,255,255,0.35)', textTransform: 'uppercase' }}>SKU (opt.)</span>
                                                    </div>
                                                    {data.variant_combinations.map((combo, cIdx) => (
                                                        <div key={cIdx} style={{ display: 'grid', gridTemplateColumns: '1fr 90px 70px 90px', gap: '6px', alignItems: 'center', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '10px', padding: '8px 10px' }}>
                                                            <span style={{ fontSize: '12px', fontWeight: 700, color: '#a78bfa' }}>
                                                                {Object.values(combo.combination).join(' · ')}
                                                            </span>
                                                            <input
                                                                style={{ ...inputStyle, padding: '6px 8px', fontSize: '12px' }}
                                                                type="number"
                                                                min="0"
                                                                step="0.01"
                                                                placeholder="0.00"
                                                                value={combo.price}
                                                                onChange={e => updateCombination(cIdx, 'price', e.target.value)}
                                                            />
                                                            <input
                                                                style={{ ...inputStyle, padding: '6px 8px', fontSize: '12px' }}
                                                                type="number"
                                                                min="0"
                                                                step="1"
                                                                placeholder="∞"
                                                                value={combo.stock ?? ''}
                                                                onChange={e => updateCombination(cIdx, 'stock', e.target.value)}
                                                            />
                                                            <input
                                                                style={{ ...inputStyle, padding: '6px 8px', fontSize: '12px' }}
                                                                type="text"
                                                                placeholder="SKU-001"
                                                                value={combo.sku}
                                                                onChange={e => updateCombination(cIdx, 'sku', e.target.value)}
                                                            />
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        )}

                                        {data.attributes.length === 0 && (
                                            <p style={{ fontSize: '11px', color: 'rgba(255,255,255,0.3)', margin: 0, padding: '12px', background: 'rgba(255,255,255,0.02)', borderRadius: '10px', border: '1px dashed rgba(255,255,255,0.08)', textAlign: 'center' }}>
                                                No variants defined. Click "+ Add Variant Group" to set options like Color, Size, or Material — each combination will have its own price &amp; stock.
                                            </p>
                                        )}
                                    </div>
                                )}

                                {/* Actions */}
                                <div style={{ display: 'flex', gap: '12px', marginTop: '12px', justifyContent: 'flex-end' }}>
                                    <button type="button" onClick={handleCancel} style={{ background: 'rgba(255,255,255,0.05)', color: 'white', border: 'none', padding: '12px 24px', borderRadius: '12px', fontWeight: 600, cursor: 'pointer', fontSize: '14px' }}>
                                        Cancel
                                    </button>
                                    <button type="submit" disabled={processing} style={{ background: isService ? 'linear-gradient(135deg, #7c3aed, #6d28d9)' : 'linear-gradient(135deg, #059669, #047857)', color: 'white', border: 'none', padding: '12px 32px', borderRadius: '12px', fontWeight: 700, cursor: 'pointer', opacity: processing ? 0.6 : 1, fontSize: '14px' }}>
                                        {processing ? 'Saving…' : isEditing ? 'Save Changes' : `Add ${isService ? 'Service' : 'Product'}`}
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

        </DashboardLayout>
    );
}
