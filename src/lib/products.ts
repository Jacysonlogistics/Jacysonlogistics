import { resolveCategoryImage } from './categoryIcons';

export const PRODUCT_STATUS_OPTIONS = ['Available', 'On Request', 'Sold'] as const;
export type ProductStatus = (typeof PRODUCT_STATUS_OPTIONS)[number];

export const MAX_PRODUCT_IMAGES = 8;

export interface ProductRecord {
  id: string;
  category_id: string;
  name: string;
  slug: string;
  price_ngn: number | null;
  price_on_request: boolean;
  description: string;
  condition_status: string | null;
  images: string[];
  is_active: boolean;
  is_featured: boolean;
  created_at?: string;
}

export interface ProductPayload {
  category_id: string;
  name: string;
  slug: string;
  price_ngn: number | null;
  price_on_request: boolean;
  description: string;
  condition_status: string | null;
  images: string[];
  is_active: boolean;
  is_featured: boolean;
}

export function slugifyProductName(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

export function formatProductPrice(
  priceNgn: number | null | undefined,
  priceOnRequest?: boolean
): string {
  if (priceOnRequest || priceNgn === null || priceNgn === undefined || Number.isNaN(Number(priceNgn))) {
    return 'Price on Request';
  }
  const num = Number(priceNgn);
  if (num <= 0) {
    return 'Price on Request';
  }
  return `₦${num.toLocaleString('en-NG')}`;
}

export function getProductMainImage(
  images: string[] | null | undefined,
  categorySlug?: string
): string {
  if (Array.isArray(images)) {
    const first = images.find((url) => typeof url === 'string' && url.trim().length > 0);
    if (first) return first.trim();
  }
  return resolveCategoryImage(null, categorySlug);
}

export const PRODUCTS_SETUP_SQL = `-- Run this once in your Supabase SQL Editor
CREATE TABLE IF NOT EXISTS public.products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id uuid NOT NULL REFERENCES public.categories(id) ON DELETE RESTRICT,
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  price_ngn numeric(14, 2),
  price_on_request boolean NOT NULL DEFAULT false,
  description text NOT NULL DEFAULT '',
  condition_status text DEFAULT 'Available',
  images text[] NOT NULL DEFAULT '{}',
  is_active boolean NOT NULL DEFAULT true,
  is_featured boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_products_category_id ON public.products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_is_active ON public.products(is_active);
CREATE INDEX IF NOT EXISTS idx_products_is_featured ON public.products(is_featured);

ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

-- Explicit schema & table grants (prevents "permission denied for table products")
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT ON public.products TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.products TO authenticated;
GRANT SELECT ON public.categories TO anon, authenticated;

-- Public & customers can only read active products; Admin reads all
DROP POLICY IF EXISTS "Public can read active products" ON public.products;
CREATE POLICY "Public can read active products"
  ON public.products FOR SELECT
  USING (is_active = true OR lower(auth.jwt() ->> 'email') = 'jacysonlogistics@gmail.com');

-- Only Admin jacysonlogistics@gmail.com can insert, update, delete products
DROP POLICY IF EXISTS "Admin can insert products" ON public.products;
CREATE POLICY "Admin can insert products"
  ON public.products FOR INSERT
  WITH CHECK (lower(auth.jwt() ->> 'email') = 'jacysonlogistics@gmail.com');

DROP POLICY IF EXISTS "Admin can update products" ON public.products;
CREATE POLICY "Admin can update products"
  ON public.products FOR UPDATE
  USING (lower(auth.jwt() ->> 'email') = 'jacysonlogistics@gmail.com')
  WITH CHECK (lower(auth.jwt() ->> 'email') = 'jacysonlogistics@gmail.com');

DROP POLICY IF EXISTS "Admin can delete products" ON public.products;
CREATE POLICY "Admin can delete products"
  ON public.products FOR DELETE
  USING (lower(auth.jwt() ->> 'email') = 'jacysonlogistics@gmail.com');

-- Storage bucket for product picture uploads (up to 8 per product)
INSERT INTO storage.buckets (id, name, public)
VALUES ('product-images', 'product-images', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Public can view product images" ON storage.objects;
CREATE POLICY "Public can view product images"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'product-images');

DROP POLICY IF EXISTS "Admin can upload product images" ON storage.objects;
CREATE POLICY "Admin can upload product images"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'product-images' AND lower(auth.jwt() ->> 'email') = 'jacysonlogistics@gmail.com');

DROP POLICY IF EXISTS "Admin can update product images" ON storage.objects;
CREATE POLICY "Admin can update product images"
  ON storage.objects FOR UPDATE
  USING (bucket_id = 'product-images' AND lower(auth.jwt() ->> 'email') = 'jacysonlogistics@gmail.com');

DROP POLICY IF EXISTS "Admin can delete product images" ON storage.objects;
CREATE POLICY "Admin can delete product images"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'product-images' AND lower(auth.jwt() ->> 'email') = 'jacysonlogistics@gmail.com');

NOTIFY pgrst, 'reload schema';`;
