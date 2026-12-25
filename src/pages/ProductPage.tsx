import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  MessageCircle,
  Phone,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { supabase, formatPricePerDay, type FleetCar } from '../lib/supabase';
import { useCategories } from '../context/CategoriesContext';
import { useProducts } from '../context/ProductsContext';
import { useAuth } from '../context/AuthContext';
import {
  formatProductPrice,
  getProductMainImage,
} from '../lib/products';
import { resolveCategoryImage } from '../lib/categoryIcons';
import { COMPANY, TEL_LINK, getWhatsAppUrl, type PageId } from '../data/jacyson';
import { VehicleImage } from '../components/VehicleImage';

interface ProductPageProps {
  productKey: string;
  onNavigate: (page: PageId) => void;
  onNavigateCategory: (slug: string) => void;
  onNavigateProduct: (id: string) => void;
}

export function ProductPage({
  productKey,
  onNavigate,
  onNavigateCategory,
  onNavigateProduct,
}: ProductPageProps) {
  const { allCategories, activeCategories } = useCategories();
  const { allProducts, activeProducts, loading, error } = useProducts();
  const { isAdmin } = useAuth();

  const isFleetKey = productKey.startsWith('fleet-');
  const fleetId = isFleetKey ? productKey.slice('fleet-'.length) : '';

  const [fleetCar, setFleetCar] = useState<FleetCar | null>(null);
  const [fleetLoading, setFleetLoading] = useState(isFleetKey);
  const [fleetError, setFleetError] = useState<string | null>(null);
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);

  useEffect(() => {
    setSelectedImageIdx(0);
  }, [productKey]);

  useEffect(() => {
    if (!isFleetKey || !fleetId) {
      setFleetCar(null);
      setFleetLoading(false);
      return;
    }
    let active = true;
    setFleetLoading(true);
    setFleetError(null);
    void (async () => {
      try {
        const { data, error: carErr } = await supabase
          .from('cars')
          .select('id, name, plate_number, driver_name, driver_phone, price_per_day, image_url, status, created_at')
          .eq('id', fleetId)
          .maybeSingle();
        if (carErr) throw carErr;
        if (active) setFleetCar((data as FleetCar | null) ?? null);
      } catch (err) {
        if (active) {
          setFleetError(err instanceof Error ? err.message : 'Unable to load vehicle.');
        }
      } finally {
        if (active) setFleetLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [isFleetKey, fleetId]);

  const categoriesPool = isAdmin ? allCategories : activeCategories;
  const productsPool = isAdmin ? allProducts : activeProducts;

  const product = useMemo(() => {
    if (isFleetKey) return null;
    const normalized = productKey.trim().toLowerCase();
    return (
      productsPool.find(
        (p) => p.id.toLowerCase() === normalized || p.slug.toLowerCase() === normalized
      ) ?? null
    );
  }, [isFleetKey, productKey, productsPool]);

  const buyCarsCategory = useMemo(
    () => categoriesPool.find((c) => c.slug.toLowerCase() === 'buy-cars') ?? null,
    [categoriesPool]
  );

  // Unified display view for either a Products row or a Fleet Car item
  const viewData = useMemo(() => {
    if (isFleetKey && fleetCar) {
      const catName = buyCarsCategory?.name ?? 'Buy Cars';
      const catSlug = buyCarsCategory?.slug ?? 'buy-cars';
      const img = fleetCar.image_url?.trim() || resolveCategoryImage(null, catSlug);
      return {
        name: fleetCar.name,
        categoryId: buyCarsCategory?.id ?? '',
        categoryName: catName,
        categorySlug: catSlug,
        priceLabel: formatPricePerDay(fleetCar.price_per_day),
        statusLabel: fleetCar.status || 'Available',
        description: `Available fleet vehicle from ${COMPANY.name}.\nPlate Number: ${fleetCar.plate_number}\nAssigned Driver: ${fleetCar.driver_name || 'Available on booking'}\n\nContact us directly on WhatsApp or call ${COMPANY.phoneDisplay} to inspect, book, or arrange nationwide delivery.`,
        images: [img],
        isHidden: false,
      };
    }

    if (product) {
      const cat = categoriesPool.find((c) => c.id === product.category_id);
      const catName = cat?.name ?? 'Service Product';
      const catSlug = cat?.slug ?? '';
      const validImages = product.images.filter((u) => u && u.trim().length > 0);
      return {
        name: product.name,
        categoryId: product.category_id,
        categoryName: catName,
        categorySlug: catSlug,
        priceLabel: formatProductPrice(product.price_ngn, product.price_on_request),
        statusLabel: product.condition_status || 'Available',
        description: product.description?.trim() || '',
        images: validImages.length > 0 ? validImages : [resolveCategoryImage(null, catSlug)],
        isHidden: !product.is_active,
      };
    }

    return null;
  }, [isFleetKey, fleetCar, product, categoriesPool, buyCarsCategory]);

  const relatedProducts = useMemo(() => {
    if (!viewData?.categoryId) return [];
    return activeProducts
      .filter((p) => p.category_id === viewData.categoryId && p.id !== product?.id)
      .slice(0, 6);
  }, [activeProducts, viewData?.categoryId, product?.id]);

  if (loading || fleetLoading) {
    return (
      <div className="min-h-[70vh] bg-[#F7F5F0] flex flex-col items-center justify-center px-4 text-[#4A463E]">
        <Loader2 className="h-7 w-7 animate-spin text-[#80610B] mb-3" />
        <p className="text-sm font-medium">Loading product details...</p>
      </div>
    );
  }

  if (error || fleetError) {
    return (
      <div className="min-h-[70vh] bg-[#F7F5F0] flex items-center justify-center px-4 py-16">
        <div className="max-w-lg w-full rounded-2xl bg-white border border-red-200 p-8 text-center space-y-4">
          <AlertCircle className="h-8 w-8 text-red-600 mx-auto" />
          <h1 className="text-2xl font-bold text-[#0B0B0D]">Unable to load product</h1>
          <p className="text-sm text-[#5A5448]">{error || fleetError}</p>
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="gold-button inline-flex items-center gap-2 rounded-lg px-6 py-3 text-sm font-semibold cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Homepage
          </button>
        </div>
      </div>
    );
  }

  if (!viewData) {
    return (
      <div className="min-h-[70vh] bg-[#F7F5F0] flex items-center justify-center px-4 py-16">
        <div className="max-w-lg w-full rounded-2xl bg-white border border-[#E5DFD2] p-8 sm:p-10 text-center space-y-5">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#80610B]">
            {COMPANY.name}
          </p>
          <h1 className="text-3xl font-bold text-[#0B0B0D]">Product not found</h1>
          <p className="text-sm text-[#5A5448] leading-relaxed">
            This item may have been removed or is currently hidden. Browse our active categories
            to explore available listings.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="gold-button inline-flex items-center gap-2 rounded-lg px-6 py-3 text-sm font-semibold cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Homepage
          </button>
        </div>
      </div>
    );
  }

  const activeImage = viewData.images[selectedImageIdx] ?? viewData.images[0];
  const waMsg = `Hello ${COMPANY.name}, I would like to enquire about "${viewData.name}" in the ${viewData.categoryName} category (${viewData.priceLabel}). Please share availability and next steps.`;

  return (
    <div className="bg-[#F7F5F0] text-[#0B0B0D]">
      {/* Breadcrumb Bar */}
      <div className="bg-[#0B0B0D] text-white border-b border-[#D4AF37]/25">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap items-center gap-2 text-xs text-white/75">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="hover:text-[#D4AF37] transition-colors cursor-pointer"
          >
            Home
          </button>
          <span aria-hidden="true" className="text-[#D4AF37]">/</span>
          {viewData.categorySlug ? (
            <a
              href={`/categories/${viewData.categorySlug}`}
              onClick={(e) => {
                e.preventDefault();
                onNavigateCategory(viewData.categorySlug);
              }}
              className="hover:text-[#D4AF37] transition-colors cursor-pointer"
            >
              {viewData.categoryName}
            </a>
          ) : (
            <span>{viewData.categoryName}</span>
          )}
          <span aria-hidden="true" className="text-[#D4AF37]">/</span>
          <span className="text-[#D4AF37] font-semibold truncate max-w-[260px]">
            {viewData.name}
          </span>
        </div>
      </div>

      {/* Main Product Showcase */}
      <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Gallery */}
          <div className="lg:col-span-7 space-y-4">
            <div className="rounded-2xl overflow-hidden border border-[#E5DFD2] bg-[#141418] aspect-[4/3]">
              <VehicleImage
                src={activeImage}
                alt={viewData.name}
                className="h-full w-full object-cover"
                fallbackTitle={viewData.name}
              />
            </div>

            {viewData.images.length > 1 && (
              <div className="grid grid-cols-4 sm:grid-cols-6 gap-2.5">
                {viewData.images.map((imgUrl, idx) => (
                  <button
                    key={`${imgUrl}-${idx}`}
                    type="button"
                    onClick={() => setSelectedImageIdx(idx)}
                    aria-label={`View picture ${idx + 1}`}
                    className={`rounded-lg overflow-hidden aspect-[4/3] bg-[#141418] border-2 transition-all cursor-pointer ${
                      idx === selectedImageIdx
                        ? 'border-[#C9A227] ring-2 ring-[#D4AF37]/30'
                        : 'border-[#E5DFD2] hover:border-[#C9A227]/60 opacity-80 hover:opacity-100'
                    }`}
                  >
                    <VehicleImage
                      src={imgUrl}
                      alt={`${viewData.name} thumbnail ${idx + 1}`}
                      className="h-full w-full object-cover"
                      fallbackTitle={`${idx + 1}`}
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Details */}
          <div className="lg:col-span-5 rounded-2xl bg-white border border-[#E5DFD2] p-6 sm:p-8 space-y-6">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold text-[#80610B]">
                <span>{viewData.categoryName}</span>
                <span aria-hidden="true">·</span>
                <span className="text-[#4A463E]">{viewData.statusLabel}</span>
                {viewData.isHidden && isAdmin && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-red-700">Hidden from Public</span>
                  </>
                )}
              </div>

              <h1 className="text-3xl sm:text-4xl font-bold leading-tight text-[#0B0B0D]">
                {viewData.name}
              </h1>

              <p className="font-mono text-2xl sm:text-3xl font-bold text-[#80610B] tabular-nums pt-1">
                {viewData.priceLabel}
              </p>
            </div>

            {viewData.description && (
              <div className="pt-5 border-t border-[#EFECE4] space-y-2">
                <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#6B6559]">
                  Product Details
                </h2>
                <p className="text-sm sm:text-base text-[#3A362E] leading-relaxed whitespace-pre-line">
                  {viewData.description}
                </p>
              </div>
            )}

            <div className="pt-5 border-t border-[#EFECE4] space-y-3">
              <a
                href={getWhatsAppUrl(waMsg)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#1F9D55] px-6 py-3.5 text-sm font-semibold text-white hover:bg-[#198246] transition-colors whitespace-nowrap"
              >
                <MessageCircle className="h-4 w-4" />
                Enquire on WhatsApp
              </a>

              <a
                href={TEL_LINK}
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg border border-[#0B0B0D] px-6 py-3.5 text-sm font-semibold text-[#0B0B0D] hover:bg-[#0B0B0D] hover:text-[#D4AF37] transition-colors whitespace-nowrap"
              >
                <Phone className="h-4 w-4" />
                Call {COMPANY.phoneDisplay}
              </a>

              {viewData.categorySlug && (
                <button
                  type="button"
                  onClick={() => onNavigateCategory(viewData.categorySlug)}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-lg border border-[#D5CFC2] bg-[#FAF9F6] px-5 py-3 text-xs font-semibold text-[#0B0B0D] hover:border-[#C9A227] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Back to {viewData.categoryName}
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Related Products from Same Category */}
      {relatedProducts.length > 0 && (
        <section className="bg-white border-t border-[#E5DFD2] py-14 lg:py-20">
          <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#80610B]">
                  More in {viewData.categoryName}
                </p>
                <h2 className="text-2xl sm:text-3xl font-bold mt-1.5 text-[#0B0B0D]">
                  Related Products
                </h2>
              </div>
              {viewData.categorySlug && (
                <button
                  type="button"
                  onClick={() => onNavigateCategory(viewData.categorySlug)}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#80610B] hover:underline cursor-pointer whitespace-nowrap"
                >
                  View all in {viewData.categoryName}
                  <ArrowRight className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {relatedProducts.map((rel) => (
                <a
                  key={rel.id}
                  href={`/products/${rel.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigateProduct(rel.id);
                  }}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-[#E5DFD2] bg-[#FAF9F6] hover:border-[#C9A227] transition-all duration-200 hover:-translate-y-0.5 cursor-pointer"
                >
                  <div className="aspect-[16/10] w-full overflow-hidden bg-[#141418]">
                    <VehicleImage
                      src={getProductMainImage(rel.images, viewData.categorySlug)}
                      alt={rel.name}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      fallbackTitle={rel.name}
                    />
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                    <div>
                      <p className="text-xs font-medium text-[#6B6559]">
                        {viewData.categoryName}
                      </p>
                      <h3 className="text-lg font-bold text-[#0B0B0D] mt-1 leading-snug">
                        {rel.name}
                      </h3>
                    </div>
                    <p className="font-mono text-base font-semibold text-[#80610B] tabular-nums">
                      {formatProductPrice(rel.price_ngn, rel.price_on_request)}
                    </p>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
