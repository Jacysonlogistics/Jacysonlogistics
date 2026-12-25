import { ArrowLeft, ArrowRight, MessageCircle, Phone, Loader2, AlertCircle } from 'lucide-react';
import { useCategories } from '../context/CategoriesContext';
import { useAuth } from '../context/AuthContext';
import { getCategoryIcon, PLATFORM_LINK_BY_SLUG, resolveCategoryImage } from '../lib/categoryIcons';
import { COMPANY, TEL_LINK, getWhatsAppUrl, type PageId } from '../data/jacyson';
import { VehicleImage } from '../components/VehicleImage';

interface CategoryPageProps {
  slug: string;
  onNavigate: (page: PageId) => void;
  onOpenQuote: (serviceName?: string) => void;
}

export function CategoryPage({ slug, onNavigate, onOpenQuote }: CategoryPageProps) {
  const { allCategories, activeCategories, loading, error } = useCategories();
  const { isAdmin } = useAuth();

  const normalizedSlug = slug.trim().toLowerCase();
  const pool = isAdmin ? allCategories : activeCategories;
  const category = pool.find((c) => c.slug.toLowerCase() === normalizedSlug);

  if (loading) {
    return (
      <div className="min-h-[70vh] bg-[#F7F5F0] flex flex-col items-center justify-center px-4 text-[#4A463E]">
        <Loader2 className="h-7 w-7 animate-spin text-[#80610B] mb-3" />
        <p className="text-sm font-medium">Loading category...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-[70vh] bg-[#F7F5F0] flex items-center justify-center px-4 py-16">
        <div className="max-w-lg w-full rounded-2xl bg-white border border-red-200 p-8 text-center space-y-4">
          <AlertCircle className="h-8 w-8 text-red-600 mx-auto" />
          <h1 className="text-2xl font-bold text-[#0B0B0D]">Unable to load category</h1>
          <p className="text-sm text-[#5A5448]">{error}</p>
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

  if (!category) {
    return (
      <div className="min-h-[70vh] bg-[#F7F5F0] flex items-center justify-center px-4 py-16">
        <div className="max-w-lg w-full rounded-2xl bg-white border border-[#E5DFD2] p-8 sm:p-10 text-center space-y-5">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#80610B]">
            Jacyson Logistics &amp; Auto Services
          </p>
          <h1 className="text-3xl font-bold text-[#0B0B0D]">Category not found</h1>
          <p className="text-sm text-[#5A5448] leading-relaxed">
            This category may have been removed or is currently hidden. Explore our active
            services from the homepage or Categories menu.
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

  const Icon = getCategoryIcon(category.icon);
  const platformLink = PLATFORM_LINK_BY_SLUG[category.slug.toLowerCase()];
  const fullDesc = category.full_description?.trim() || category.short_description?.trim() || '';
  const waMsg = `Hello ${COMPANY.name}, I would like to request a quote / book ${category.name}.`;

  const resolvedImage = resolveCategoryImage(category.image_url, category.slug);

  return (
    <div>
      {/* Category Masthead Banner */}
      <section className="relative bg-[#0B0B0D] text-white border-b border-[#D4AF37]/30 overflow-hidden">
        <VehicleImage
          src={resolvedImage}
          alt=""
          className="absolute inset-0 h-full w-full object-cover object-center"
          fallbackTitle={category.name}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B0B0D]/95 via-[#0B0B0D]/80 to-[#0B0B0D]/45" />
        <div className="relative mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-14 lg:py-24">
          <div className="max-w-3xl space-y-5">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D4AF37] hover:underline cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Homepage
            </button>

            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#D4AF37]/20 backdrop-blur-xs text-[#D4AF37] shrink-0">
                <Icon className="h-5 w-5" strokeWidth={1.75} />
              </div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#D4AF37]">
                {COMPANY.shortName} · Service Category
                {!category.is_active && isAdmin ? ' · Inactive (Hidden from Public)' : ''}
              </p>
            </div>

            <h1 className="text-4xl sm:text-5xl font-bold leading-tight text-white">
              {category.name}
            </h1>

            {category.short_description && (
              <p className="text-base sm:text-lg text-white/85 leading-relaxed max-w-2xl">
                {category.short_description}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => onOpenQuote(category.name)}
                className="gold-button inline-flex items-center gap-2 rounded-lg px-6 py-3.5 text-sm font-semibold cursor-pointer whitespace-nowrap"
              >
                Request a Quote / Book Now
                <ArrowRight className="h-4 w-4" />
              </button>
              <a
                href={getWhatsAppUrl(waMsg)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg bg-[#1F9D55] px-5 py-3.5 text-sm font-semibold text-white hover:bg-[#198246] transition-colors whitespace-nowrap"
              >
                <MessageCircle className="h-4 w-4" />
                Chat on WhatsApp
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Detail Showcase */}
      <section className="bg-[#F7F5F0] text-[#0B0B0D] py-16 lg:py-24">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-6">
              <div className="rounded-2xl overflow-hidden border border-[#E5DFD2] bg-[#141418] aspect-[4/3]">
                <VehicleImage
                  src={resolveCategoryImage(category.image_url, category.slug)}
                  alt={category.name}
                  className="h-full w-full object-cover"
                  fallbackTitle={category.name}
                />
              </div>
            </div>

            <div className="lg:col-span-6 space-y-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#80610B]">
                  Service Overview
                </p>
                <h2 className="text-3xl font-bold text-[#0B0B0D] mt-2">
                  About {category.name}
                </h2>
              </div>

              <div className="space-y-4 text-base text-[#3A362E] leading-relaxed whitespace-pre-line">
                {fullDesc ||
                  'Contact Jacyson Logistics & Auto Services directly for rates, schedules, and nationwide coverage tailored to your request.'}
              </div>

              <div className="pt-4 border-t border-[#E5DFD2] flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => onOpenQuote(category.name)}
                  className="gold-button inline-flex items-center gap-2 rounded-lg px-6 py-3 text-sm font-semibold cursor-pointer whitespace-nowrap"
                >
                  Request a Quote / Book Now
                  <ArrowRight className="h-4 w-4" />
                </button>
                <a
                  href={TEL_LINK}
                  className="inline-flex items-center gap-2 rounded-lg border border-[#0B0B0D] px-5 py-3 text-sm font-semibold text-[#0B0B0D] hover:bg-[#0B0B0D] hover:text-[#D4AF37] transition-colors whitespace-nowrap"
                >
                  <Phone className="h-4 w-4" />
                  Call {COMPANY.phoneDisplay}
                </a>
                {platformLink && (
                  <button
                    type="button"
                    onClick={() => onNavigate(platformLink.pageId)}
                    className="inline-flex items-center gap-2 rounded-lg border border-[#D5CFC2] bg-white px-5 py-3 text-sm font-semibold text-[#0B0B0D] hover:border-[#C9A227] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {platformLink.label}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
