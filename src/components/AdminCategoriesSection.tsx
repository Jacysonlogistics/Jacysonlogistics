import { useState, type ChangeEvent, type FormEvent } from 'react';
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
  ArrowUp,
  ArrowDown,
  Copy,
  Check,
  Database,
} from 'lucide-react';
import { supabase, getSafeErrorMessage, isValidImageUrl } from '../lib/supabase';
import { useCategories } from '../context/CategoriesContext';
import {
  CATEGORIES_SETUP_SQL,
  CATEGORY_ICON_OPTIONS,
  getCategoryIcon,
  resolveCategoryImage,
  slugifyCategoryName,
  type CategoryPayload,
  type CategoryRecord,
} from '../lib/categoryIcons';
import { compressAndUploadImage, formatFileSize } from '../lib/imageUpload';
import { VehicleImage } from './VehicleImage';

interface CategoryFormState {
  name: string;
  slug: string;
  short_description: string;
  full_description: string;
  image_url: string;
  icon: string;
  display_order: string;
  is_active: boolean;
}

const INITIAL_FORM: CategoryFormState = {
  name: '',
  slug: '',
  short_description: '',
  full_description: '',
  image_url: '',
  icon: 'Truck',
  display_order: '0',
  is_active: true,
};

export function AdminCategoriesSection() {
  const { allCategories, loading, error, tableMissing, refreshCategories } = useCategories();
  const [form, setForm] = useState<CategoryFormState>(INITIAL_FORM);
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadStageText, setUploadStageText] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CategoryRecord | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [sqlCopied, setSqlCopied] = useState(false);

  const showNotice = (msg: string) => {
    setNotice(msg);
    setTimeout(() => {
      setNotice((prev) => (prev === msg ? null : prev));
    }, 4500);
  };

  const resetForm = () => {
    const nextOrder = allCategories.length > 0
      ? Math.max(...allCategories.map((c) => Number(c.display_order) || 0)) + 1
      : 1;
    setForm({ ...INITIAL_FORM, display_order: String(nextOrder) });
    setSlugManuallyEdited(false);
    setEditingId(null);
    setFormError(null);
    setUploadProgress(0);
    setUploadStageText('');
  };

  const handleNameChange = (value: string) => {
    setForm((prev) => ({
      ...prev,
      name: value,
      slug: slugManuallyEdited ? prev.slug : slugifyCategoryName(value),
    }));
  };

  const handleEditClick = (cat: CategoryRecord) => {
    setEditingId(cat.id);
    setSlugManuallyEdited(true);
    setForm({
      name: cat.name ?? '',
      slug: cat.slug ?? '',
      short_description: cat.short_description ?? '',
      full_description: cat.full_description ?? '',
      image_url: cat.image_url ?? '',
      icon: cat.icon ?? 'Truck',
      display_order: String(cat.display_order ?? 0),
      is_active: Boolean(cat.is_active),
    });
    setFormError(null);
    setNotice(null);
    document.getElementById('category-form-panel')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setFormError(null);
    setNotice(null);
    setUploadingImage(true);
    setUploadProgress(10);
    setUploadStageText('Compressing...');
    try {
      const safeBase = slugifyCategoryName(form.name || 'category') || 'category';
      const result = await compressAndUploadImage(file, 'category-images', safeBase, {
        onStage: (stage, pct) => {
          setUploadProgress(pct);
          setUploadStageText(stage === 'compressing' ? 'Compressing...' : 'Uploading...');
        },
      });

      setForm((prev) => ({ ...prev, image_url: result.publicUrl }));
      setUploadProgress(100);
      setUploadStageText(
        `Uploaded (${formatFileSize(result.originalBytes)} → ${formatFileSize(result.compressedBytes)})`
      );
      showNotice(
        `Picture compressed (${formatFileSize(result.originalBytes)} → ${formatFileSize(
          result.compressedBytes
        )}) and uploaded. Click ${editingId ? 'Update' : 'Save Category'} to apply.`
      );
    } catch (err) {
      setUploadProgress(0);
      setUploadStageText('');
      setFormError(
        `Image upload failed: ${getSafeErrorMessage(err)}. You can also paste a direct Image URL below.`
      );
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setNotice(null);

    if (tableMissing) {
      setFormError('Please run the SQL setup snippet in your Supabase SQL Editor first to create the categories table.');
      return;
    }

    const name = form.name.trim();
    const slug = slugifyCategoryName(form.slug || name);
    const displayOrder = Number.parseInt(form.display_order, 10);
    const imageUrl = form.image_url.trim();

    if (!name) {
      setFormError('Category Name is required.');
      return;
    }

    if (!slug) {
      setFormError('Please enter a valid URL slug (letters, numbers, and hyphens).');
      return;
    }

    if (imageUrl && !isValidImageUrl(imageUrl)) {
      setFormError('Image URL must start with https://, http://, or /');
      return;
    }

    const payload: CategoryPayload = {
      name,
      slug,
      short_description: form.short_description.trim(),
      full_description: form.full_description.trim(),
      image_url: imageUrl || null,
      icon: form.icon || null,
      display_order: Number.isFinite(displayOrder) ? displayOrder : 0,
      is_active: form.is_active,
    };

    setSubmitting(true);
    try {
      if (editingId) {
        const { error: updateError } = await supabase
          .from('categories')
          .update(payload)
          .eq('id', editingId);

        if (updateError) throw updateError;
        showNotice(`Updated category "${name}". All navigation menus updated immediately.`);
      } else {
        const { error: insertError } = await supabase
          .from('categories')
          .insert([payload]);

        if (insertError) throw insertError;
        showNotice(`Added category "${name}". It is now live across the website.`);
      }

      await refreshCategories();
      resetForm();
    } catch (err) {
      setFormError(getSafeErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleActive = async (cat: CategoryRecord) => {
    if (tableMissing) {
      setFormError('Please create the categories table in Supabase first using the SQL setup above.');
      return;
    }
    setBusyId(cat.id);
    setFormError(null);
    try {
      const { error: updateError } = await supabase
        .from('categories')
        .update({ is_active: !cat.is_active })
        .eq('id', cat.id);

      if (updateError) throw updateError;
      showNotice(
        !cat.is_active
          ? `"${cat.name}" is now Active and visible to customers.`
          : `"${cat.name}" is now Hidden (Inactive).`
      );
      await refreshCategories();
    } catch (err) {
      setFormError(getSafeErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  const handleAdjustOrder = async (cat: CategoryRecord, delta: number) => {
    if (tableMissing) {
      setFormError('Please create the categories table in Supabase first using the SQL setup above.');
      return;
    }
    setBusyId(cat.id);
    setFormError(null);
    try {
      const nextOrder = Math.max(0, (Number(cat.display_order) || 0) + delta);
      const { error: updateError } = await supabase
        .from('categories')
        .update({ display_order: nextOrder })
        .eq('id', cat.id);

      if (updateError) throw updateError;
      await refreshCategories();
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
        .from('categories')
        .delete()
        .eq('id', deleteTarget.id);

      if (deleteError) throw deleteError;

      const deletedName = deleteTarget.name;
      if (editingId === deleteTarget.id) {
        resetForm();
      }
      setDeleteTarget(null);
      showNotice(`Deleted category "${deletedName}".`);
      await refreshCategories();
    } catch (err) {
      setFormError(getSafeErrorMessage(err));
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  const handleCopySql = async () => {
    try {
      await navigator.clipboard.writeText(CATEGORIES_SETUP_SQL);
      setSqlCopied(true);
      setTimeout(() => setSqlCopied(false), 2500);
    } catch {
      setSqlCopied(false);
    }
  };

  const PreviewIcon = getCategoryIcon(form.icon);

  return (
    <div className="space-y-8">
      {/* One-time Database Setup Banner (only visible when public.categories doesn't exist yet) */}
      {tableMissing && (
        <div className="rounded-2xl border border-[#D4AF37] bg-[#FBF6E6] p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <Database className="h-5 w-5 text-[#80610B] shrink-0 mt-0.5" />
              <div>
                <h2 className="font-sans text-base font-bold text-[#0B0B0D]">
                  One-time Supabase Setup Required for Categories
                </h2>
                <p className="text-sm text-[#4A463E] mt-1">
                  The <span className="font-mono font-semibold">public.categories</span> table
                  does not exist yet in your Supabase project. Run this SQL once in your Supabase
                  SQL Editor to create the table, security rules, image upload bucket, and seed all
                  existing categories plus <strong>Container Logistics</strong>.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleCopySql}
              className="gold-button inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
            >
              {sqlCopied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {sqlCopied ? 'SQL Copied' : 'Copy SQL Setup'}
            </button>
          </div>
          <pre className="max-h-48 overflow-auto rounded-xl bg-[#0B0B0D] p-4 text-[11px] leading-relaxed text-white/90 font-mono">
            {CATEGORIES_SETUP_SQL}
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
          <span>{error}</span>
        </div>
      )}

      {/* Add / Edit Category Form */}
      <div
        id="category-form-panel"
        className="rounded-2xl bg-white border border-[#E5DFD2] p-6 sm:p-8"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 mb-6 border-b border-[#EFECE4]">
          <div>
            <h2 className="text-2xl font-bold text-[#0B0B0D]">
              {editingId ? 'Edit Category' : 'Add New Category'}
            </h2>
            <p className="text-xs sm:text-sm text-[#5A5448] mt-1">
              Changes appear immediately in the header dropdown, homepage, quote form, and footer.
            </p>
          </div>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#D5CFC2] px-4 py-2 text-xs font-semibold text-[#0B0B0D] hover:bg-[#F7F5F0] transition-colors cursor-pointer self-start sm:self-auto"
            >
              <X className="h-3.5 w-3.5" />
              Cancel Edit
            </button>
          )}
        </div>

        {formError && (
          <div
            role="alert"
            className="mb-5 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            <AlertCircle className="h-4 w-4 text-red-600 shrink-0 mt-0.5" />
            <span>{formError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#3A362E] mb-1.5">
                Category Name *
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => handleNameChange(e.target.value)}
                placeholder="e.g. Container Logistics"
                className="w-full rounded-lg border border-[#D5CFC2] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#0B0B0D] focus:border-[#C9A227] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/25"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#3A362E] mb-1.5">
                Slug * (URL: /categories/{form.slug || 'slug'})
              </label>
              <input
                type="text"
                required
                value={form.slug}
                onChange={(e) => {
                  setSlugManuallyEdited(true);
                  setForm((prev) => ({ ...prev, slug: e.target.value }));
                }}
                placeholder="container-logistics"
                className="w-full rounded-lg border border-[#D5CFC2] bg-[#FAF9F6] px-3.5 py-2.5 text-sm font-mono text-[#0B0B0D] focus:border-[#C9A227] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/25"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#3A362E] mb-1.5">
                Icon (Optional)
              </label>
              <div className="flex items-center gap-2">
                <div className="flex h-[42px] w-[42px] items-center justify-center rounded-lg bg-[#0B0B0D] text-[#D4AF37] shrink-0">
                  <PreviewIcon className="h-5 w-5" />
                </div>
                <select
                  value={form.icon}
                  onChange={(e) => setForm((prev) => ({ ...prev, icon: e.target.value }))}
                  className="flex-1 rounded-lg border border-[#D5CFC2] bg-[#FAF9F6] px-3 py-2.5 text-sm text-[#0B0B0D] focus:border-[#C9A227] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/25"
                >
                  {CATEGORY_ICON_OPTIONS.map((opt) => (
                    <option key={opt.key} value={opt.key}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#3A362E] mb-1.5">
                Short Description
              </label>
              <textarea
                rows={2}
                value={form.short_description}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, short_description: e.target.value }))
                }
                placeholder="Brief 1-2 line summary shown on cards and mastheads..."
                className="w-full rounded-lg border border-[#D5CFC2] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#0B0B0D] focus:border-[#C9A227] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/25 resize-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#3A362E] mb-1.5">
                Full Description
              </label>
              <textarea
                rows={2}
                value={form.full_description}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, full_description: e.target.value }))
                }
                placeholder="Detailed description displayed on the /categories/[slug] page..."
                className="w-full rounded-lg border border-[#D5CFC2] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#0B0B0D] focus:border-[#C9A227] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/25 resize-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-end">
            <div className="lg:col-span-5">
              <label className="block text-xs font-semibold text-[#3A362E] mb-1.5">
                Category Picture (Upload or URL)
              </label>
              <div className="flex items-center gap-2">
                <label className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#C9A227] bg-[#FBF9F2] px-3.5 py-2.5 text-xs font-semibold text-[#80610B] hover:bg-[#F3EBD1] transition-colors cursor-pointer whitespace-nowrap shrink-0">
                  {uploadingImage ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Upload className="h-3.5 w-3.5" />
                  )}
                  {uploadingImage ? 'Uploading...' : 'Upload Picture'}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    disabled={uploadingImage}
                    className="hidden"
                  />
                </label>
                <input
                  type="text"
                  value={form.image_url}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, image_url: e.target.value }))
                  }
                  placeholder="https://... or upload picture"
                  className="flex-1 min-w-0 rounded-lg border border-[#D5CFC2] bg-[#FAF9F6] px-3 py-2.5 text-xs text-[#0B0B0D] focus:border-[#C9A227] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/25"
                />
              </div>
              <p className="text-[11px] text-[#6B6559] mt-1">
                Originals up to 25 MB are auto-compressed. Used on homepage cards, Browse Categories dropdown, and category banner.
              </p>
              {(uploadingImage || uploadStageText) && (
                <div className="mt-2 space-y-1">
                  <div className="flex items-center justify-between text-[11px] font-semibold">
                    <span className={uploadingImage ? 'text-[#80610B]' : 'text-[#156C39]'}>
                      {uploadStageText}
                    </span>
                    <span className="font-mono tabular-nums text-[#80610B]">{uploadProgress}%</span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-[#EFECE4] overflow-hidden">
                    <div
                      className={`h-full transition-all duration-200 ${
                        uploadingImage ? 'bg-[#D4AF37]' : 'bg-[#1F9D55]'
                      }`}
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="lg:col-span-2">
              <label className="block text-xs font-semibold text-[#3A362E] mb-1.5">
                Display Order
              </label>
              <input
                type="number"
                min={0}
                value={form.display_order}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, display_order: e.target.value }))
                }
                className="w-full rounded-lg border border-[#D5CFC2] bg-[#FAF9F6] px-3.5 py-2.5 text-sm font-mono tabular-nums text-[#0B0B0D] focus:border-[#C9A227] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/25"
              />
            </div>

            <div className="lg:col-span-2">
              <label className="flex items-center gap-2.5 rounded-lg border border-[#D5CFC2] bg-[#FAF9F6] px-3.5 py-2.5 cursor-pointer select-none h-[42px]">
                <input
                  type="checkbox"
                  checked={form.is_active}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, is_active: e.target.checked }))
                  }
                  className="h-4 w-4 accent-[#0B0B0D]"
                />
                <span className="text-sm font-semibold text-[#0B0B0D]">
                  {form.is_active ? 'Active' : 'Hidden'}
                </span>
              </label>
            </div>

            <div className="lg:col-span-3 flex items-center gap-2">
              <div
                className="h-[42px] w-14 rounded-lg overflow-hidden border border-[#E5DFD2] bg-[#141418] shrink-0"
                title={
                  form.image_url.trim()
                    ? 'Selected category picture'
                    : 'Default logistics picture'
                }
              >
                <VehicleImage
                  src={resolveCategoryImage(
                    form.image_url.trim() && isValidImageUrl(form.image_url.trim())
                      ? form.image_url.trim()
                      : null,
                    form.slug
                  )}
                  alt="Category preview"
                  className="h-full w-full object-cover"
                  fallbackTitle={form.name || 'Preview'}
                />
              </div>
              <button
                type="submit"
                disabled={submitting || uploadingImage}
                className="gold-button flex-1 inline-flex items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold cursor-pointer disabled:opacity-60 h-[42px] whitespace-nowrap"
              >
                {submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : editingId ? (
                  <Pencil className="h-4 w-4" />
                ) : (
                  <Plus className="h-4 w-4" />
                )}
                {submitting ? 'Saving...' : editingId ? 'Update' : 'Save Category'}
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* Categories List */}
      <div className="rounded-2xl bg-white border border-[#E5DFD2] overflow-hidden">
        <div className="px-6 py-5 border-b border-[#EFECE4] flex items-center justify-between gap-4">
          <div>
            <h3 className="font-sans text-lg font-bold text-[#0B0B0D]">
              All Categories ({allCategories.length})
            </h3>
            <p className="text-xs text-[#5A5448] mt-0.5">
              Hidden categories stay visible here for Admin only and are removed from public menus.
            </p>
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-14 text-[#5A5448]">
            <Loader2 className="h-6 w-6 animate-spin text-[#80610B] mb-2" />
            <p className="text-sm font-medium">Loading categories...</p>
          </div>
        ) : allCategories.length === 0 ? (
          <div className="py-14 px-6 text-center text-sm text-[#5A5448]">
            No categories yet. Add your first category above.
          </div>
        ) : (
          <div className="divide-y divide-[#EFECE4]">
            {allCategories.map((cat) => {
              const Icon = getCategoryIcon(cat.icon);
              const isBusy = busyId === cat.id;
              return (
                <div
                  key={cat.id}
                  className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-[#FAF9F6]/70 transition-colors"
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div className="h-12 w-16 rounded-lg overflow-hidden bg-[#141418] border border-[#E5DFD2] shrink-0">
                      <VehicleImage
                        src={resolveCategoryImage(cat.image_url, cat.slug)}
                        alt={cat.name}
                        className="h-full w-full object-cover"
                        fallbackTitle={cat.name}
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <Icon className="h-4 w-4 text-[#80610B] shrink-0" />
                        <p className="font-semibold text-[#0B0B0D]">{cat.name}</p>
                        <span
                          className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                            cat.is_active
                              ? 'bg-[#EAF7EF] text-[#156C39]'
                              : 'bg-[#EFECE4] text-[#5A5448]'
                          }`}
                        >
                          {cat.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                      <p className="font-mono text-xs text-[#6B6559] mt-0.5">
                        /categories/{cat.slug}
                      </p>
                      {cat.short_description && (
                        <p className="text-xs text-[#4A463E] mt-1 line-clamp-1">
                          {cat.short_description}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {/* Display Order Stepper */}
                    <div className="inline-flex items-center rounded-lg border border-[#D5CFC2] bg-[#FAF9F6] overflow-hidden">
                      <span className="px-2.5 py-1.5 text-xs font-mono font-semibold text-[#0B0B0D] tabular-nums">
                        #{cat.display_order}
                      </span>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleAdjustOrder(cat, -1)}
                        aria-label={`Move ${cat.name} earlier`}
                        className="p-1.5 border-l border-[#D5CFC2] text-[#4A463E] hover:bg-[#EFECE4] cursor-pointer disabled:opacity-50"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleAdjustOrder(cat, 1)}
                        aria-label={`Move ${cat.name} later`}
                        className="p-1.5 border-l border-[#D5CFC2] text-[#4A463E] hover:bg-[#EFECE4] cursor-pointer disabled:opacity-50"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleToggleActive(cat)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#D5CFC2] px-3 py-1.5 text-xs font-semibold text-[#0B0B0D] hover:border-[#0B0B0D] transition-colors cursor-pointer disabled:opacity-50"
                    >
                      {cat.is_active ? (
                        <>
                          <EyeOff className="h-3.5 w-3.5" />
                          Hide
                        </>
                      ) : (
                        <>
                          <Eye className="h-3.5 w-3.5" />
                          Show
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleEditClick(cat)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#D5CFC2] px-3 py-1.5 text-xs font-semibold text-[#0B0B0D] hover:border-[#0B0B0D] transition-colors cursor-pointer"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => setDeleteTarget(cat)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100 transition-colors cursor-pointer"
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
          aria-labelledby="delete-category-title"
        >
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl border border-[#E5DFD2] space-y-5">
            <div>
              <h3 id="delete-category-title" className="text-xl font-bold text-[#0B0B0D]">
                Delete Category?
              </h3>
              <p className="text-sm text-[#4A463E] mt-2 leading-relaxed">
                This will permanently remove{' '}
                <strong className="text-[#0B0B0D]">{deleteTarget.name}</strong> from
                Supabase and all website menus.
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
                {deleting ? 'Deleting...' : 'Delete Category'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
