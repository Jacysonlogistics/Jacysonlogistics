import {
  Truck,
  Container,
  Car,
  RefreshCw,
  Navigation,
  Wrench,
  Package,
  Ship,
  Plane,
  Warehouse,
  ShieldCheck,
  FileText,
  Globe,
  type LucideIcon,
} from 'lucide-react';
import { type PageId } from '../data/jacyson';
import imgLogistics from '../assets/images/cat_logistics_delivery_1798211318764.jpg';
import imgContainer from '../assets/images/cat_container_logistics_1798211317104.jpg';
import imgBuyCars from '../assets/images/car_range_rover_velar_1798127627895.jpg';
import imgSellCar from '../assets/images/car_lexus_rx350_1798127625809.jpg';
import imgMoveCars from '../assets/images/cat_move_cars_1798211320038.jpg';
import imgAutoServices from '../assets/images/cat_auto_services_1798211317483.jpg';

export const DEFAULT_CATEGORY_IMAGE = imgLogistics;

const BUNDLED_CATEGORY_IMAGES: Record<string, string> = {
  'logistics-and-delivery': imgLogistics,
  logistics: imgLogistics,
  '/src/assets/images/car_land_cruiser_prado_1798127624199.jpg': imgLogistics,
  'container-logistics': imgContainer,
  '/src/assets/images/car_mercedes_gle450_1798127627570.jpg': imgContainer,
  'buy-cars': imgBuyCars,
  '/src/assets/images/car_range_rover_velar_1798127627895.jpg': imgBuyCars,
  'sell-your-car': imgSellCar,
  'sell-car': imgSellCar,
  '/src/assets/images/car_lexus_rx350_1798127625809.jpg': imgSellCar,
  'move-cars': imgMoveCars,
  'move-transport-cars': imgMoveCars,
  '/src/assets/images/car_toyota_camry_xse_1798127627868.jpg': imgMoveCars,
  'auto-services': imgAutoServices,
  '/src/assets/images/car_honda_accord_touring_1798127626279.jpg': imgAutoServices,
};

export function resolveCategoryImage(imageUrl?: string | null, slug?: string): string {
  const trimmed = imageUrl?.trim();
  if (trimmed) {
    if (BUNDLED_CATEGORY_IMAGES[trimmed]) {
      return BUNDLED_CATEGORY_IMAGES[trimmed];
    }
    return trimmed;
  }
  if (slug) {
    const normalized = slug.trim().toLowerCase();
    if (BUNDLED_CATEGORY_IMAGES[normalized]) {
      return BUNDLED_CATEGORY_IMAGES[normalized];
    }
  }
  return DEFAULT_CATEGORY_IMAGE;
}

export interface CategoryRecord {
  id: string;
  name: string;
  slug: string;
  short_description: string;
  full_description: string;
  image_url: string | null;
  icon: string | null;
  display_order: number;
  is_active: boolean;
  created_at?: string;
}

export interface CategoryPayload {
  name: string;
  slug: string;
  short_description: string;
  full_description: string;
  image_url: string | null;
  icon: string | null;
  display_order: number;
  is_active: boolean;
}

export const CATEGORY_ICON_OPTIONS: { key: string; label: string; Icon: LucideIcon }[] = [
  { key: 'Truck', label: 'Truck', Icon: Truck },
  { key: 'Container', label: 'Container', Icon: Container },
  { key: 'Car', label: 'Car', Icon: Car },
  { key: 'RefreshCw', label: 'Refresh / Sell', Icon: RefreshCw },
  { key: 'Navigation', label: 'Route / Transport', Icon: Navigation },
  { key: 'Wrench', label: 'Wrench / Auto', Icon: Wrench },
  { key: 'Package', label: 'Package', Icon: Package },
  { key: 'Ship', label: 'Sea Freight / Ship', Icon: Ship },
  { key: 'Plane', label: 'Air Freight / Plane', Icon: Plane },
  { key: 'Warehouse', label: 'Warehouse', Icon: Warehouse },
  { key: 'ShieldCheck', label: 'Shield / Insured', Icon: ShieldCheck },
  { key: 'FileText', label: 'Documents', Icon: FileText },
  { key: 'Globe', label: 'Global', Icon: Globe },
];

const ICON_MAP: Record<string, LucideIcon> = Object.fromEntries(
  CATEGORY_ICON_OPTIONS.map((item) => [item.key, item.Icon])
);

export function getCategoryIcon(iconName: string | null | undefined): LucideIcon {
  if (!iconName) return Truck;
  return ICON_MAP[iconName] ?? Truck;
}

export function slugifyCategoryName(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

/** Map core slugs to their existing interactive platform pages (optional quick link on category page). */
export const PLATFORM_LINK_BY_SLUG: Record<string, { pageId: PageId; label: string }> = {
  'logistics-and-delivery': { pageId: 'logistics', label: 'Open Logistics Quote Form' },
  logistics: { pageId: 'logistics', label: 'Open Logistics Quote Form' },
  'buy-cars': { pageId: 'buy-cars', label: 'Browse Live Car Inventory' },
  'sell-your-car': { pageId: 'sell-car', label: 'Open Sell Your Car Form' },
  'sell-car': { pageId: 'sell-car', label: 'Open Sell Your Car Form' },
  'move-cars': { pageId: 'move-cars', label: 'Open Car Transport Booking Form' },
  'move-transport-cars': { pageId: 'move-cars', label: 'Open Car Transport Booking Form' },
  'auto-services': { pageId: 'auto-services', label: 'Explore Auto Services List' },
};

/**
 * Fallback display records used ONLY when public.categories has not yet been
 * created in Supabase (PGRST205). As soon as the table exists in Supabase,
 * the website reads exclusively from the live database.
 */
export const SEED_CATEGORIES: CategoryRecord[] = [
  {
    id: 'seed-logistics-delivery',
    name: 'Logistics & Delivery',
    slug: 'logistics-and-delivery',
    short_description:
      'Fast interstate parcel delivery, heavy-duty road haulage, seaport clearing & forwarding, and secure storage across Nigeria.',
    full_description:
      'Jacyson Logistics & Delivery handles end-to-end cargo movement across all 36 states and FCT. From same-day intra-city dispatch and scheduled interstate freight to 10–40 ton commercial haulage, customs brokerage at Apapa, Tin Can, Onne & airport terminals, and 24/7 guarded warehousing.',
    image_url: imgLogistics,
    icon: 'Truck',
    display_order: 1,
    is_active: true,
  },
  {
    id: 'seed-container-logistics',
    name: 'Container Logistics',
    slug: 'container-logistics',
    short_description:
      'Full container load (FCL) and less than container load (LCL) shipping, container booking, clearing, and delivery.',
    full_description:
      'Full container load (FCL) and less than container load (LCL) shipping, container booking, clearing, and delivery. We manage 20ft and 40ft container positioning, customs assessment and port release at Apapa, Tin Can, and Onne, plus direct flatbed haulage to your warehouse or site anywhere in Nigeria.',
    image_url: imgContainer,
    icon: 'Container',
    display_order: 2,
    is_active: true,
  },
  {
    id: 'seed-buy-cars',
    name: 'Buy Cars',
    slug: 'buy-cars',
    short_description:
      'Inspected Tokunbo and Nigerian-used vehicles with verified customs duty papers and direct WhatsApp negotiation.',
    full_description:
      'Browse clean, mechanically inspected foreign-used and Nigerian-used cars with full verified documentation and transparent pricing. Reserve any vehicle via WhatsApp and arrange nationwide door-to-door carrier delivery.',
    image_url: imgBuyCars,
    icon: 'Car',
    display_order: 3,
    is_active: true,
  },
  {
    id: 'seed-sell-car',
    name: 'Sell Your Car',
    slug: 'sell-your-car',
    short_description:
      'Submit your car details and photos directly to our buying desk for a quick offer or managed buyer placement.',
    full_description:
      'Skip endless haggling and unreliable buyers. Submit your vehicle specs, location, asking price, and photos directly to Jacyson Logistics & Auto Services for prompt review, fair valuation, secure payment, and pickup.',
    image_url: imgSellCar,
    icon: 'RefreshCw',
    display_order: 4,
    is_active: true,
  },
  {
    id: 'seed-move-cars',
    name: 'Move / Transport Cars',
    slug: 'move-cars',
    short_description:
      'Insured flatbed and enclosed car carriers moving sedans, SUVs, and luxury vehicles safely between any two Nigerian cities.',
    full_description:
      'Zero-mileage door-to-door car transport across Nigeria. Whether moving a single luxury SUV on an enclosed carrier or relocating fleet units from Apapa port to Abuja, Port Harcourt, Kano, or Ibadan, every trip is documented and insured.',
    image_url: imgMoveCars,
    icon: 'Navigation',
    display_order: 5,
    is_active: true,
  },
  {
    id: 'seed-auto-services',
    name: 'Auto Services',
    slug: 'auto-services',
    short_description:
      'Pre-purchase diagnostics, routine servicing, engine & body repairs, and authentic vehicle documentation processing.',
    full_description:
      'Protect your vehicle investment with computerized pre-purchase inspections, factory-grade routine servicing, mechanical and oven-baked body repairs, and authentic vehicle papers including registrations, renewals, and change of ownership.',
    image_url: imgAutoServices,
    icon: 'Wrench',
    display_order: 6,
    is_active: true,
  },
];

export const CATEGORIES_SETUP_SQL = `-- Run this once in your Supabase SQL Editor
CREATE TABLE IF NOT EXISTS public.categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  short_description text NOT NULL DEFAULT '',
  full_description text NOT NULL DEFAULT '',
  image_url text,
  icon text DEFAULT 'Truck',
  display_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;

-- Public & customers can only read active categories
DROP POLICY IF EXISTS "Public can read active categories" ON public.categories;
CREATE POLICY "Public can read active categories"
  ON public.categories FOR SELECT
  USING (is_active = true OR lower(auth.jwt() ->> 'email') = 'jacysonlogistics@gmail.com');

-- Only Admin can insert/update/delete categories
DROP POLICY IF EXISTS "Admin can manage categories" ON public.categories;
CREATE POLICY "Admin can manage categories"
  ON public.categories FOR ALL
  USING (lower(auth.jwt() ->> 'email') = 'jacysonlogistics@gmail.com')
  WITH CHECK (lower(auth.jwt() ->> 'email') = 'jacysonlogistics@gmail.com');

-- Storage bucket for category image uploads
INSERT INTO storage.buckets (id, name, public)
VALUES ('category-images', 'category-images', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Public can view category images" ON storage.objects;
CREATE POLICY "Public can view category images"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'category-images');

DROP POLICY IF EXISTS "Admin can upload category images" ON storage.objects;
CREATE POLICY "Admin can upload category images"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'category-images' AND lower(auth.jwt() ->> 'email') = 'jacysonlogistics@gmail.com');

DROP POLICY IF EXISTS "Admin can update category images" ON storage.objects;
CREATE POLICY "Admin can update category images"
  ON storage.objects FOR UPDATE
  USING (bucket_id = 'category-images' AND lower(auth.jwt() ->> 'email') = 'jacysonlogistics@gmail.com');

DROP POLICY IF EXISTS "Admin can delete category images" ON storage.objects;
CREATE POLICY "Admin can delete category images"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'category-images' AND lower(auth.jwt() ->> 'email') = 'jacysonlogistics@gmail.com');

-- Seed existing categories + Container Logistics
INSERT INTO public.categories (name, slug, short_description, full_description, image_url, icon, display_order, is_active)
VALUES
  ('Logistics & Delivery', 'logistics-and-delivery', 'Fast interstate parcel delivery, heavy-duty road haulage, seaport clearing & forwarding, and secure storage across Nigeria.', 'Jacyson Logistics & Delivery handles end-to-end cargo movement across all 36 states and FCT. From same-day intra-city dispatch and scheduled interstate freight to 10–40 ton commercial haulage, customs brokerage at Apapa, Tin Can, Onne & airport terminals, and 24/7 guarded warehousing.', NULL, 'Truck', 1, true),
  ('Container Logistics', 'container-logistics', 'Full container load (FCL) and less than container load (LCL) shipping, container booking, clearing, and delivery.', 'Full container load (FCL) and less than container load (LCL) shipping, container booking, clearing, and delivery. We manage 20ft and 40ft container positioning, customs assessment and port release at Apapa, Tin Can, and Onne, plus direct flatbed haulage to your warehouse or site anywhere in Nigeria.', NULL, 'Container', 2, true),
  ('Buy Cars', 'buy-cars', 'Inspected Tokunbo and Nigerian-used vehicles with verified customs duty papers and direct WhatsApp negotiation.', 'Browse clean, mechanically inspected foreign-used and Nigerian-used cars with full verified documentation and transparent pricing. Reserve any vehicle via WhatsApp and arrange nationwide door-to-door carrier delivery.', NULL, 'Car', 3, true),
  ('Sell Your Car', 'sell-your-car', 'Submit your car details and photos directly to our buying desk for a quick offer or managed buyer placement.', 'Skip endless haggling and unreliable buyers. Submit your vehicle specs, location, asking price, and photos directly to Jacyson Logistics & Auto Services for prompt review, fair valuation, secure payment, and pickup.', NULL, 'RefreshCw', 4, true),
  ('Move / Transport Cars', 'move-cars', 'Insured flatbed and enclosed car carriers moving sedans, SUVs, and luxury vehicles safely between any two Nigerian cities.', 'Zero-mileage door-to-door car transport across Nigeria. Whether moving a single luxury SUV on an enclosed carrier or relocating fleet units from Apapa port to Abuja, Port Harcourt, Kano, or Ibadan, every trip is documented and insured.', NULL, 'Navigation', 5, true),
  ('Auto Services', 'auto-services', 'Pre-purchase diagnostics, routine servicing, engine & body repairs, and authentic vehicle documentation processing.', 'Protect your vehicle investment with computerized pre-purchase inspections, factory-grade routine servicing, mechanical and oven-baked body repairs, and authentic vehicle papers including registrations, renewals, and change of ownership.', NULL, 'Wrench', 6, true)
ON CONFLICT (slug) DO NOTHING;`;
