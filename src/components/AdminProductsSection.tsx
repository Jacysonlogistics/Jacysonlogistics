import { useMemo, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  X,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Upload,
  Eye,
  EyeOff,
  Star,
  Copy,
  Check,
  Database,
  ArrowLeft,
  ArrowRight,
  Package,
} from 'lucide-react';
import { supabase, getSafeErrorMessage, isValidImageUrl } from '../lib/supabase';
import { useCategories } from '../context/CategoriesContext';
import { useProducts } from '../context/ProductsContext';
import {
  MAX_PRODUCT_IMAGES,
  PRODUCTS_SETUP_SQL,
  PRODUCT_STATUS_OPTIONS,
  formatProductPrice,
  getProductMainImage,
  slugifyProductName,
  type ProductPayload,
  type ProductRecord,
} from '../lib/products';
import {
  compressAndUploadImage,
  formatFileSize,
  isImageFile,
  type UploadStage,
} from '../lib/imageUpload';
import { VehicleImage } from './VehicleImage';

interface UploadQueueItem {
  id: string;
  name: string;
  previewUrl: string;
  stage: UploadStage;
  progress: number;
  originalBytes: number;
  compressedBytes?: number;
  error?: string;
}

interface ProductFormState {
  name: string;
  category_id: string;
  price_ngn: string;
  price_on_request: boolean;
  description: string;
  condition_status: string;
  images: string[];
  is_active: boolean;
  is_featured: boolean;
}

const INITIAL_FORM: ProductFormState = {
  name: '',
  category_id: '',
  price_ngn: '',
  price_on_request: false,
  description: '',
  condition_status: 'Available',
  images: [],
  is_active: true,
  is_featured: false,
};

function getConditionClass(status: string | null): string {
  switch (status) {
    case 'Available':
      return 'bg-[#EAF7EF] text-[#156C39]';
    case 'On Request':
      return 'bg-[#F8F1DA] text-[#80610B]';
    case 'Sold':
      return 'bg-[#FDF0F0] text-[#9B2C2C]';
    default:
      return 'bg-[#EFECE4] text-[#5A5448]';
  }
}

export function AdminProductsSection() {
  const { allCategories, activeCategories, loading: categoriesLoading } = useCategories();
  const { allProducts, loading, error, tableMissing, refreshProducts } = useProducts();

  const [form, setForm] = useState<ProductFormState>(INITIAL_FORM);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [uploadingImages, setUploadingImages] = useState(false);
  const [uploadQueue, setUploadQueue] = useState<UploadQueueItem[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ProductRecord | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [copiedSql, setCopiedSql] = useState(false);
  const [showSqlDrawer, setShowSqlDrawer] = useState(false);

  const categoryMap = useMemo(() => {
    const map = new Map<string, { name: string; slug: string; is_active: boolean }>();
    allCategories.forEach((cat) => {
      map.set(cat.id, { name: cat.name, slug: cat.slug, is_active: cat.is_active });
    });
    return map;
  }, [allCategories]);

  // Dynamic options strictly from database active categories (+ currently assigned hidden category when editing)
  const formCategoryOptions = useMemo(() => {
    const list = [...activeCategories];
    if (editingId && form.category_id && !list.some((c) => c.id === form.category_id)) {
      const existing = allCategories.find((c) => c.id === form.category_id);
      if (existing) list.push(existing);
    }
    return list;
  }, [activeCategories, allCategories, editingId, form.category_id]);

  const filteredProducts = useMemo(() => {
    if (categoryFilter === 'all') return allProducts;
    return allProducts.filter((p) => p.category_id === categoryFilter);
  }, [allProducts, categoryFilter]);

  const showNotice = (msg: string) => {
    setNotice(msg);
    setFormError(null);
  };

  const clearUploadQueue = () => {
    setUploadQueue((prev) => {
      prev.forEach((item) => URL.revokeObjectURL(item.previewUrl));
      return [];
    });
  };

  const resetForm = () => {
    setForm(INITIAL_FORM);
    setEditingId(null);
    setImageUrlInput('');
    clearUploadQueue();
    setFormError(null);
  };

  const handleCopySql = async () => {
    try {
      await navigator.clipboard.writeText(PRODUCTS_SETUP_SQL);
      setCopiedSql(true);
      window.setTimeout(() => setCopiedSql(false), 2500);
    } catch {
      setShowSqlDrawer(true);
    }
  };

  const handleEdit = (product: ProductRecord) => {
    setEditingId(product.id);
    setForm({
      name: product.name,
      category_id: product.category_id,
      price_ngn:
        product.price_ngn === null || product.price_ngn === undefined
          ? ''
          : String(product.price_ngn),
      price_on_request: product.price_on_request,
      description: product.description ?? '',
      condition_status: product.condition_status || 'Available',
      images: Array.isArray(product.images) ? [...product.images] : [],
      is_active: product.is_active,
      is_featured: product.is_featured,
    });
    setImageUrlInput('');
    clearUploadQueue();
    setFormError(null);
    setNotice(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleImagesUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = '';
    if (files.length === 0) return;

    const remainingSlots = MAX_PRODUCT_IMAGES - form.images.length;
    if (remainingSlots <= 0) {
      setFormError(`Maximum of ${MAX_PRODUCT_IMAGES} pictures per product reached.`);
      return;
    }

    const validImageFiles: File[] = [];
    const skippedNonImages: string[] = [];
    for (const file of files) {
      if (isImageFile(file)) {
        validImageFiles.push(file);
      } else {
        skippedNonImages.push(file.name);
      }
    }

    if (validImageFiles.length === 0) {
      setFormError('Please select valid image files (JPG, PNG, or WebP).');
      return;
    }

    const selected = validImageFiles.slice(0, remainingSlots);
    const extraCount = validImageFiles.length - selected.length;

    const initialQueue: UploadQueueItem[] = selected.map((file, idx) => ({
      id: `${Date.now()}-${idx}-${file.name}`,
      name: file.name,
      previewUrl: URL.createObjectURL(file),
      stage: 'compressing',
      progress: 10,
      originalBytes: file.size,
    }));

    setFormError(null);
    setNotice(null);
    clearUploadQueue();
    setUploadQueue(initialQueue);
    setUploadingImages(true);

    let successCount = 0;
    const failures: string[] = [];
    const baseSlug = slugifyProductName(form.name || 'product') || 'product';

    try {
      for (let i = 0; i < selected.length; i += 1) {
        const file = selected[i];
        const queueItem = initialQueue[i];

        try {
          const result = await compressAndUploadImage(file, 'product-images', baseSlug, {
            onStage: (stage, progressPct) => {
              setUploadQueue((prev) =>
                prev.map((entry) =>
                  entry.id === queueItem.id
                    ? { ...entry, stage, progress: progressPct }
                    : entry
                )
              );
            },
          });

          successCount += 1;
          setUploadQueue((prev) =>
            prev.map((entry) =>
              entry.id === queueItem.id
                ? {
                    ...entry,
                    stage: 'done',
                    progress: 100,
                    compressedBytes: result.compressedBytes,
                  }
                : entry
            )
          );

          setForm((prev) => ({
            ...prev,
            images: [...prev.images, result.publicUrl].slice(0, MAX_PRODUCT_IMAGES),
          }));
        } catch (err) {
          const message = getSafeErrorMessage(err);
          failures.push(`${file.name}: ${message}`);
          setUploadQueue((prev) =>
            prev.map((entry) =>
              entry.id === queueItem.id
                ? { ...entry, stage: 'error', progress: 0, error: message }
                : entry
            )
          );
        }
      }

      const notes: string[] = [];
      if (successCount > 0) {
        notes.push(
          `Compressed & uploaded ${successCount} of ${selected.length} picture${
            selected.length === 1 ? '' : 's'
          }.`
        );
      }
      if (extraCount > 0) {
        notes.push(`Only ${remainingSlots} fit (max ${MAX_PRODUCT_IMAGES} per product).`);
      }
      if (skippedNonImages.length > 0) {
        notes.push(`Skipped non-image file(s): ${skippedNonImages.join(', ')}.`);
      }
      if (successCount > 0) {
        notes.push(`Tap "${editingId ? 'Update Product' : 'Save Product'}" to save changes.`);
        setNotice(notes.join(' '));
      }
      if (failures.length > 0) {
        setFormError(failures.join(' | '));
      }
    } finally {
      setUploadingImages(false);
    }
  };

  const handleAddImageUrl = () => {
    const trimmed = imageUrlInput.trim();
    if (!trimmed) return;
    if (!isValidImageUrl(trimmed)) {
      setFormError('Picture URL must start with https://, http://, or /');
      return;
    }
    if (form.images.length >= MAX_PRODUCT_IMAGES) {
      setFormError(`Maximum of ${MAX_PRODUCT_IMAGES} pictures per product reached.`);
      return;
    }
    setForm((prev) => ({ ...prev, images: [...prev.images, trimmed] }));
    setImageUrlInput('');
    setFormError(null);
  };

  const handleRemoveImage = (index: number) => {
    setForm((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index),
    }));
  };

  const handleMoveImage = (index: number, direction: -1 | 1) => {
    setForm((prev) => {
      const target = index + direction;
      if (target < 0 || target >= prev.images.length) return prev;
      const next = [...prev.images];
      const [moved] = next.splice(index, 1);
      next.splice(target, 0, moved);
      return { ...prev, images: next };
    });
  };

  const handleSetMainImage = (index: number) => {
    if (index === 0) return;
    setForm((prev) => {
      const next = [...prev.images];
      const [picked] = next.splice(index, 1);
      next.unshift(picked);
      return { ...prev, images: next };
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setNotice(null);

    if (tableMissing) {
      setFormError('Please run the SQL Setup script in your Supabase SQL Editor first to create the products table.');
      return;
    }

    const name = form.name.trim();
    if (!name) {
      setFormError('Product Name is required.');
      return;
    }

    if (!form.category_id) {
      setFormError('Please select a Category for this product.');
      return;
    }

    let parsedPrice: number | null = null;
    if (!form.price_on_request && form.price_ngn.trim() !== '') {
      const num = Number(form.price_ngn.replace(/,/g, '').trim());
      if (!Number.isFinite(num) || num < 0) {
        setFormError('Please enter a valid price in Naira or check "Price on Request".');
        return;
      }
      parsedPrice = num;
    }

    const existingSlug = editingId
      ? allProducts.find((p) => p.id === editingId)?.slug
      : undefined;
    const slug =
      existingSlug ||
      `${slugifyProductName(name) || 'product'}-${Date.now().toString(36)}`;

    const payload: ProductPayload = {
      category_id: form.category_id,
      name,
      slug,
      price_ngn: form.price_on_request ? null : parsedPrice,
      price_on_request: form.price_on_request || parsedPrice === null,
      description: form.description.trim(),
      condition_status: form.condition_status || 'Available',
      images: form.images.slice(0, MAX_PRODUCT_IMAGES),
      is_active: form.is_active,
      is_featured: form.is_featured,
    };

    setSubmitting(true);
    try {
      if (editingId) {
        const { error: updateError } = await supabase
          .from('products')
          .update(payload)
          .eq('id', editingId);

        if (updateError) throw updateError;
        showNotice(`Updated product "${name}". Changes are live immediately.`);
      } else {
        const { error: insertError } = await supabase
          .from('products')
          .insert([payload]);

        if (insertError) throw insertError;
        showNotice(`Added product "${name}". It is now listed inside its category page.`);
      }

      await refreshProducts();
      resetForm();
    } catch (err) {
      setFormError(getSafeErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleActive = async (product: ProductRecord) => {
    if (tableMissing) return;
    setBusyId(product.id);
    setFormError(null);
    try {
      const { error: updateError } = await supabase
        .from('products')
        .update({ is_active: !product.is_active })
        .eq('id', product.id);
      if (updateError) throw updateError;
      await refreshProducts();
      showNotice(
        !product.is_active
          ? `"${product.name}" is now Active and visible to customers.`
          : `"${product.name}" is now Hidden from customers.`
      );
    } catch (err) {
      setFormError(getSafeErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleFeatured = async (product: ProductRecord) => {
    if (tableMissing) return;
    setBusyId(product.id);
    setFormError(null);
    try {
      const { error: updateError } = await supabase
        .from('products')
        .update({ is_featured: !product.is_featured })
        .eq('id', product.id);
      if (updateError) throw updateError;
      await refreshProducts();
      showNotice(
        !product.is_featured
          ? `"${product.name}" marked as Featured on the homepage.`
          : `"${product.name}" removed from Featured products.`
      );
    } catch (err) {
      setFormError(getSafeErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setFormError(null);
    try {
      const { error: deleteError } = await supabase
        .from('products')
        .delete()
        .eq('id', deleteTarget.id);
      if (deleteError) throw deleteError;

      const deletedName = deleteTarget.name;
      setDeleteTarget(null);
      if (editingId === deleteTarget.id) resetForm();
      await refreshProducts();
      showNotice(`Deleted product "${deletedName}".`);
    } catch (err) {
      setFormError(getSafeErrorMessage(err));
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* SQL Setup Banner (always shown when table is missing, or expandable anytime) */}
      {(tableMissing || showSqlDrawer) && (
        <div className="rounded-2xl border border-[#C9A227] bg-[#FBF9F2] p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <Database className="h-5 w-5 text-[#80610B] shrink-0 mt-0.5" />
              <div>
                <h2 className="text-base font-bold text-[#0B0B0D]">
                  {tableMissing
                    ? 'One-time Supabase Setup Required for Products'
                    : 'Supabase Products SQL Setup & Permissions'}
                </h2>
                <p className="text-sm text-[#4A463E] mt-1 leading-relaxed">
                  Run this SQL script once in your Supabase SQL Editor to create the{' '}
                  <code className="font-mono text-xs bg-white px-1.5 py-0.5 rounded border border-[#E5DFD2]">
                    public.products
                  </code>{' '}
                  table (linked to{' '}
                  <code className="font-mono text-xs bg-white px-1.5 py-0.5 rounded border border-[#E5DFD2]">
                    categories
                  </code>
                  ), all required <code className="font-mono text-xs">GRANT</code> permissions, RLS
                  policies, and the{' '}
                  <code className="font-mono text-xs bg-white px-1.5 py-0.5 rounded border border-[#E5DFD2]">
                    product-images
                  </code>{' '}
                  storage bucket.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleCopySql}
                className="gold-button inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold cursor-pointer whitespace-nowrap"
              >
                {copiedSql ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copiedSql ? 'Copied SQL!' : 'Copy SQL Setup'}
              </button>
              {!tableMissing && (
                <button
                  type="button"
                  onClick={() => setShowSqlDrawer(false)}
                  aria-label="Hide SQL setup"
                  className="p-2 rounded-lg text-[#5A5448] hover:bg-black/5 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>

          <pre className="max-h-60 overflow-auto rounded-xl bg-[#0B0B0D] p-4 text-[11px] leading-relaxed text-[#E9E4D8] font-mono border border-[#2B261B]">
            {PRODUCTS_SETUP_SQL}
          </pre>
        </div>
      )}

      {notice && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-xl border border-[#BFE6CE] bg-[#EAF7EF] px-4 py-3 text-sm font-medium text-[#156C39]"
        >
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{notice}</span>
          </div>
          <button
            type="button"
            onClick={() => setNotice(null)}
            aria-label="Dismiss notification"
            className="p-1 hover:opacity-75 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-900"
        >
          <AlertCircle className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">Failed to load products</p>
            <p className="text-red-800 mt-0.5">{error}</p>
          </div>
        </div>
      )}

      {/* Add / Edit Product Form */}
      <div className="rounded-2xl bg-white border border-[#E5DFD2] p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-[#EFECE4]">
          <div>
            <h2 className="text-2xl font-bold text-[#0B0B0D]">
              {editingId ? 'Edit Product' : 'Add New Product'}
            </h2>
            <p className="text-sm text-[#5A5448] mt-1">
              Upload products into any active category. Up to {MAX_PRODUCT_IMAGES} pictures per product — the first picture is the main picture.
            </p>
          </div>
          <div className="flex items-center gap-2">
            {!tableMissing && !showSqlDrawer && (
              <button
                type="button"
                onClick={() => setShowSqlDrawer(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#D5CFC2] px-3.5 py-2 text-xs font-semibold text-[#4A463E] hover:border-[#C9A227] hover:text-[#0B0B0D] transition-colors cursor-pointer whitespace-nowrap"
              >
                <Database className="h-3.5 w-3.5" />
                Copy SQL Setup
              </button>
            )}
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#D5CFC2] px-4 py-2 text-xs font-semibold text-[#0B0B0D] hover:bg-[#F7F5F0] transition-colors cursor-pointer whitespace-nowrap"
              >
                <X className="h-3.5 w-3.5" />
                Cancel Edit
              </button>
            )}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          {formError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900"
            >
              <AlertCircle className="h-4 w-4 text-red-600 shrink-0 mt-0.5" />
              <span>{formError}</span>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="lg:col-span-2">
              <label className="block text-xs font-semibold text-[#3A362E] mb-1.5">
                Product Name *
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                placeholder="e.g. 40ft High-Cube Container or 2022 Toyota Highlander"
                className="w-full rounded-lg border border-[#D5CFC2] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#0B0B0D] focus:border-[#C9A227] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/25"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#3A362E] mb-1.5">
                Category *
              </label>
              <select
                required
                value={form.category_id}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, category_id: e.target.value }))
                }
                disabled={categoriesLoading}
                className="w-full rounded-lg border border-[#D5CFC2] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#0B0B0D] focus:border-[#C9A227] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/25"
              >
                <option value="">
                  {categoriesLoading ? 'Loading categories...' : 'Select a category...'}
                </option>
                {formCategoryOptions.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                    {!cat.is_active ? ' (Hidden)' : ''}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
            <div>
              <label className="block text-xs font-semibold text-[#3A362E] mb-1.5">
                Price in Naira (₦)
              </label>
              <input
                type="number"
                min={0}
                step="any"
                disabled={form.price_on_request}
                value={form.price_ngn}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, price_ngn: e.target.value }))
                }
                placeholder={form.price_on_request ? 'Price on Request' : 'e.g. 2500000'}
                className="w-full rounded-lg border border-[#D5CFC2] bg-[#FAF9F6] px-3.5 py-2.5 text-sm font-mono tabular-nums text-[#0B0B0D] disabled:opacity-55 focus:border-[#C9A227] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/25"
              />
            </div>

            <div>
              <label className="flex items-center gap-2.5 rounded-lg border border-[#D5CFC2] bg-[#FAF9F6] px-3.5 py-2.5 cursor-pointer select-none h-[42px]">
                <input
                  type="checkbox"
                  checked={form.price_on_request}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      price_on_request: e.target.checked,
                    }))
                  }
                  className="h-4 w-4 accent-[#0B0B0D]"
                />
                <span className="text-sm font-semibold text-[#0B0B0D]">
                  Price on Request
                </span>
              </label>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#3A362E] mb-1.5">
                Condition / Status
              </label>
              <select
                value={form.condition_status}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, condition_status: e.target.value }))
                }
                className="w-full rounded-lg border border-[#D5CFC2] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#0B0B0D] focus:border-[#C9A227] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/25"
              >
                {PRODUCT_STATUS_OPTIONS.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#3A362E] mb-1.5">
              Description
            </label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, description: e.target.value }))
              }
              placeholder="Share specifications, condition, location, capacity, year, or delivery details..."
              className="w-full rounded-lg border border-[#D5CFC2] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#0B0B0D] focus:border-[#C9A227] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/25 resize-y"
            />
          </div>

          {/* Multi-Image Uploader (up to 8 pictures, auto-compressed) */}
          <div className="space-y-4 rounded-xl border border-[#E5DFD2] bg-[#FAF9F6] p-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-[#0B0B0D]">
                  Product Pictures ({form.images.length} / {MAX_PRODUCT_IMAGES})
                </p>
                <p className="text-[11px] text-[#6B6559] mt-0.5">
                  Select multiple photos at once (originals up to 25 MB are automatically resized &amp; compressed). First picture is the Main picture.
                </p>
              </div>
              <label
                className={`inline-flex items-center justify-center gap-2 rounded-lg border px-4 py-2.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 min-h-[42px] ${
                  uploadingImages || form.images.length >= MAX_PRODUCT_IMAGES
                    ? 'border-[#D5CFC2] bg-[#EFECE4] text-[#7A7468] cursor-not-allowed'
                    : 'border-[#C9A227] bg-white text-[#80610B] hover:bg-[#F3EBD1] cursor-pointer'
                }`}
              >
                {uploadingImages ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Upload className="h-4 w-4" />
                )}
                {uploadingImages
                  ? 'Compressing & Uploading...'
                  : form.images.length > 0
                  ? 'Add More Pictures'
                  : 'Upload Pictures'}
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  disabled={uploadingImages || form.images.length >= MAX_PRODUCT_IMAGES}
                  onChange={handleImagesUpload}
                  className="hidden"
                />
              </label>
            </div>

            {/* Overall & Per-Picture Progress Queue */}
            {uploadQueue.length > 0 && (() => {
              const completedCount = uploadQueue.filter(
                (q) => q.stage === 'done' || q.stage === 'error'
              ).length;
              const overallPct = Math.round(
                uploadQueue.reduce((sum, item) => sum + (item.stage === 'error' ? 100 : item.progress), 0) /
                  uploadQueue.length
              );
              return (
                <div className="space-y-3 rounded-xl border border-[#E5DFD2] bg-white p-3.5">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-semibold text-[#0B0B0D]">
                      <span>
                        {uploadingImages
                          ? `Processing ${Math.min(completedCount + 1, uploadQueue.length)} of ${uploadQueue.length} pictures...`
                          : `Finished ${completedCount} of ${uploadQueue.length} pictures`}
                      </span>
                      <span className="font-mono tabular-nums text-[#80610B]">{overallPct}%</span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-[#EFECE4] overflow-hidden">
                      <div
                        className="h-full bg-[#D4AF37] transition-all duration-200"
                        style={{ width: `${overallPct}%` }}
                      />
                    </div>
                  </div>

                  <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                    {uploadQueue.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center gap-3 rounded-lg border border-[#EFECE4] bg-[#FAF9F6] p-2"
                      >
                        <img
                          src={item.previewUrl}
                          alt={item.name}
                          className="h-10 w-12 rounded object-cover bg-[#141418] shrink-0"
                        />
                        <div className="flex-1 min-w-0 space-y-1">
                          <div className="flex items-center justify-between gap-2 text-[11px]">
                            <span className="font-semibold text-[#0B0B0D] truncate">{item.name}</span>
                            <span
                              className={`shrink-0 font-semibold ${
                                item.stage === 'done'
                                  ? 'text-[#156C39]'
                                  : item.stage === 'error'
                                  ? 'text-red-700'
                                  : 'text-[#80610B]'
                              }`}
                            >
                              {item.stage === 'compressing' && 'Compressing...'}
                              {item.stage === 'uploading' && 'Uploading...'}
                              {item.stage === 'done' &&
                                `${formatFileSize(item.originalBytes)} → ${formatFileSize(
                                  item.compressedBytes ?? 0
                                )}`}
                              {item.stage === 'error' && 'Failed'}
                            </span>
                          </div>
                          <div className="h-1.5 w-full rounded-full bg-[#E5DFD2] overflow-hidden">
                            <div
                              className={`h-full transition-all duration-200 ${
                                item.stage === 'done'
                                  ? 'bg-[#1F9D55]'
                                  : item.stage === 'error'
                                  ? 'bg-red-500'
                                  : 'bg-[#D4AF37]'
                              }`}
                              style={{ width: `${item.stage === 'error' ? 100 : item.progress}%` }}
                            />
                          </div>
                          {item.error && (
                            <p className="text-[11px] text-red-700 truncate">{item.error}</p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })()}

            <div className="flex gap-2">
              <input
                type="text"
                value={imageUrlInput}
                onChange={(e) => setImageUrlInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddImageUrl();
                  }
                }}
                placeholder="Optional: paste a direct image URL (https://...) and click Add"
                className="flex-1 min-w-0 rounded-lg border border-[#D5CFC2] bg-white px-3 py-2 text-xs text-[#0B0B0D] focus:border-[#C9A227] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/25"
              />
              <button
                type="button"
                onClick={handleAddImageUrl}
                disabled={form.images.length >= MAX_PRODUCT_IMAGES}
                className="rounded-lg border border-[#D5CFC2] bg-white px-3.5 py-2 text-xs font-semibold text-[#0B0B0D] hover:bg-[#EFECE4] transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap"
              >
                Add URL
              </button>
            </div>

            {form.images.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                {form.images.map((url, idx) => (
                  <div
                    key={`${url}-${idx}`}
                    className={`rounded-xl overflow-hidden border bg-white ${
                      idx === 0 ? 'border-[#C9A227]' : 'border-[#E5DFD2]'
                    }`}
                  >
                    <div className="relative aspect-[4/3] bg-[#141418]">
                      <VehicleImage
                        src={url}
                        alt={`Product photo ${idx + 1}`}
                        className="h-full w-full object-cover"
                        fallbackTitle={`Photo ${idx + 1}`}
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveImage(idx)}
                        aria-label={`Remove picture ${idx + 1}`}
                        className="absolute top-1.5 right-1.5 flex h-7 w-7 items-center justify-center rounded-md bg-black/75 text-white hover:bg-red-600 transition-colors cursor-pointer"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="px-2 py-2 flex items-center justify-between gap-1 text-[11px]">
                      {idx === 0 ? (
                        <span className="font-semibold text-[#80610B]">Main Picture</span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleSetMainImage(idx)}
                          className="font-semibold text-[#0B0B0D] hover:text-[#80610B] cursor-pointer"
                        >
                          Set Main
                        </button>
                      )}
                      <div className="flex items-center gap-0.5">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => handleMoveImage(idx, -1)}
                          aria-label="Move picture left"
                          className="p-1.5 rounded hover:bg-[#EFECE4] disabled:opacity-30 cursor-pointer"
                        >
                          <ArrowLeft className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === form.images.length - 1}
                          onClick={() => handleMoveImage(idx, 1)}
                          aria-label="Move picture right"
                          className="p-1.5 rounded hover:bg-[#EFECE4] disabled:opacity-30 cursor-pointer"
                        >
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
            <div className="flex flex-wrap items-center gap-3">
              <label className="flex items-center gap-2.5 rounded-lg border border-[#D5CFC2] bg-[#FAF9F6] px-3.5 py-2.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={form.is_active}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, is_active: e.target.checked }))
                  }
                  className="h-4 w-4 accent-[#0B0B0D]"
                />
                <span className="text-sm font-semibold text-[#0B0B0D]">
                  {form.is_active ? 'Active (Visible)' : 'Inactive (Hidden)'}
                </span>
              </label>

              <label className="flex items-center gap-2.5 rounded-lg border border-[#D5CFC2] bg-[#FAF9F6] px-3.5 py-2.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={form.is_featured}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, is_featured: e.target.checked }))
                  }
                  className="h-4 w-4 accent-[#0B0B0D]"
                />
                <span className="text-sm font-semibold text-[#0B0B0D]">
                  Featured on Homepage
                </span>
              </label>
            </div>

            <button
              type="submit"
              disabled={submitting || uploadingImages}
              className="gold-button inline-flex items-center justify-center gap-2 rounded-lg px-6 py-3 text-sm font-semibold cursor-pointer disabled:opacity-60 whitespace-nowrap"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : editingId ? (
                <Pencil className="h-4 w-4" />
              ) : (
                <Plus className="h-4 w-4" />
              )}
              {submitting ? 'Saving...' : editingId ? 'Update Product' : 'Save Product'}
            </button>
          </div>
        </form>
      </div>

      {/* Products List with Category Filter */}
      <div className="rounded-2xl bg-white border border-[#E5DFD2] overflow-hidden">
        <div className="px-6 py-5 border-b border-[#EFECE4] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-[#0B0B0D]">
              All Products ({filteredProducts.length})
            </h2>
            <p className="text-xs text-[#5A5448] mt-0.5">
              Filter by category, toggle Active/Hidden, Feature on homepage, or edit and delete.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="admin-product-cat-filter" className="text-xs font-semibold text-[#4A463E] whitespace-nowrap">
              Filter by Category:
            </label>
            <select
              id="admin-product-cat-filter"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="rounded-lg border border-[#D5CFC2] bg-[#FAF9F6] px-3 py-2 text-xs font-semibold text-[#0B0B0D] focus:border-[#C9A227] focus:outline-none"
            >
              <option value="all">All Categories ({allProducts.length})</option>
              {allCategories.map((cat) => {
                const count = allProducts.filter((p) => p.category_id === cat.id).length;
                return (
                  <option key={cat.id} value={cat.id}>
                    {cat.name} ({count})
                  </option>
                );
              })}
            </select>
          </div>
        </div>

        {loading ? (
          <div className="py-14 flex flex-col items-center justify-center text-[#5A5448]">
            <Loader2 className="h-6 w-6 animate-spin text-[#80610B] mb-2.5" />
            <p className="text-sm font-medium">Loading products...</p>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="py-14 px-6 text-center space-y-2">
            <Package className="h-8 w-8 text-[#8E887B] mx-auto opacity-70" />
            <p className="text-base font-bold text-[#0B0B0D]">No products found</p>
            <p className="text-sm text-[#5A5448] max-w-md mx-auto">
              {tableMissing
                ? 'Run the SQL Setup script above in Supabase first, then add products using the form.'
                : categoryFilter === 'all'
                ? 'Add your first product above to display it inside its category page.'
                : 'No products uploaded into this category yet.'}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#EFECE4]">
            {filteredProducts.map((product) => {
              const catInfo = categoryMap.get(product.category_id);
              const isBusy = busyId === product.id;
              return (
                <div
                  key={product.id}
                  className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-[#FAF9F6]/70 transition-colors"
                >
                  <div className="flex items-start gap-4 min-w-0">
                    <div className="h-16 w-20 rounded-lg overflow-hidden bg-[#141418] border border-[#E5DFD2] shrink-0">
                      <VehicleImage
                        src={getProductMainImage(product.images, catInfo?.slug)}
                        alt={product.name}
                        className="h-full w-full object-cover"
                        fallbackTitle={product.name}
                      />
                    </div>
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-semibold text-[#0B0B0D]">{product.name}</p>
                        <span
                          className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                            product.is_active
                              ? 'bg-[#EAF7EF] text-[#156C39]'
                              : 'bg-[#EFECE4] text-[#5A5448]'
                          }`}
                        >
                          {product.is_active ? 'Active' : 'Hidden'}
                        </span>
                        {product.condition_status && (
                          <span
                            className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${getConditionClass(
                              product.condition_status
                            )}`}
                          >
                            {product.condition_status}
                          </span>
                        )}
                        {product.is_featured && (
                          <span className="inline-flex items-center gap-1 rounded-md bg-[#F8F1DA] px-2 py-0.5 text-[11px] font-semibold text-[#80610B]">
                            <Star className="h-3 w-3 fill-[#D4AF37] text-[#D4AF37]" />
                            Featured
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#6B6559]">
                        Category:{' '}
                        <span className="font-semibold text-[#3A362E]">
                          {catInfo?.name ?? 'Unknown Category'}
                        </span>
                        {' · '}
                        <span className="font-mono font-semibold text-[#80610B] tabular-nums">
                          {formatProductPrice(product.price_ngn, product.price_on_request)}
                        </span>
                        {' · '}
                        <span>{product.images.length} photo{product.images.length === 1 ? '' : 's'}</span>
                      </p>
                      {product.description && (
                        <p className="text-xs text-[#5A5448] line-clamp-1 max-w-xl">
                          {product.description}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleToggleFeatured(product)}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50 ${
                        product.is_featured
                          ? 'border-[#C9A227] bg-[#F8F1DA] text-[#80610B]'
                          : 'border-[#D5CFC2] bg-white text-[#4A463E] hover:bg-[#FAF9F6]'
                      }`}
                    >
                      <Star
                        className={`h-3.5 w-3.5 ${
                          product.is_featured ? 'fill-[#D4AF37] text-[#D4AF37]' : ''
                        }`}
                      />
                      {product.is_featured ? 'Featured' : 'Feature'}
                    </button>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleToggleActive(product)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#D5CFC2] bg-white px-3 py-2 text-xs font-semibold text-[#0B0B0D] hover:bg-[#F7F5F0] transition-colors cursor-pointer disabled:opacity-50"
                    >
                      {product.is_active ? (
                        <EyeOff className="h-3.5 w-3.5" />
                      ) : (
                        <Eye className="h-3.5 w-3.5" />
                      )}
                      {product.is_active ? 'Hide' : 'Show'}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleEdit(product)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#D5CFC2] bg-white px-3 py-2 text-xs font-semibold text-[#0B0B0D] hover:border-[#C9A227] transition-colors cursor-pointer"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => setDeleteTarget(product)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 transition-colors cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-product-title"
        >
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl border border-[#E5DFD2] space-y-5">
            <div>
              <h3 id="delete-product-title" className="text-xl font-bold text-[#0B0B0D]">
                Delete Product?
              </h3>
              <p className="text-sm text-[#4A463E] mt-2 leading-relaxed">
                This will permanently remove{' '}
                <strong className="text-[#0B0B0D]">{deleteTarget.name}</strong> from your
                website and Supabase database.
              </p>
            </div>
            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeleteTarget(null)}
                className="rounded-lg border border-[#D5CFC2] px-4 py-2.5 text-sm font-medium text-[#0B0B0D] hover:bg-[#F7F5F0] transition-colors cursor-pointer disabled:opacity-60"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleConfirmDelete}
                className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700 transition-colors cursor-pointer disabled:opacity-60"
              >
                {deleting && <Loader2 className="h-4 w-4 animate-spin" />}
                {deleting ? 'Deleting...' : 'Delete Product'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
