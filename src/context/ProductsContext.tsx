import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { supabase, getSafeErrorMessage } from '../lib/supabase';
import { type ProductRecord } from '../lib/products';
import { useAuth } from './AuthContext';

interface ProductsContextValue {
  /** All rows returned from Supabase (Admin sees active + inactive). */
  allProducts: ProductRecord[];
  /** Strictly active rows (public homepage, category pages, product detail). */
  activeProducts: ProductRecord[];
  /** Active products flagged as Featured for the homepage. */
  featuredProducts: ProductRecord[];
  loading: boolean;
  error: string | null;
  /** True only when public.products does not exist yet in Supabase (PGRST205). */
  tableMissing: boolean;
  refreshProducts: () => Promise<void>;
}

const ProductsContext = createContext<ProductsContextValue | null>(null);

function isMissingTableError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const code = 'code' in err ? String(err.code) : '';
  const msg = 'message' in err ? String(err.message) : '';
  return code === 'PGRST205' || msg.includes("Could not find the table 'public.products'");
}

function normalizeProduct(row: Record<string, unknown>): ProductRecord {
  const rawImages = row.images;
  const images = Array.isArray(rawImages)
    ? rawImages.filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
    : [];
  return {
    id: String(row.id ?? ''),
    category_id: String(row.category_id ?? ''),
    name: String(row.name ?? ''),
    slug: String(row.slug ?? ''),
    price_ngn:
      row.price_ngn === null || row.price_ngn === undefined || row.price_ngn === ''
        ? null
        : Number(row.price_ngn),
    price_on_request: Boolean(row.price_on_request),
    description: String(row.description ?? ''),
    condition_status: row.condition_status ? String(row.condition_status) : 'Available',
    images,
    is_active: Boolean(row.is_active),
    is_featured: Boolean(row.is_featured),
    created_at: row.created_at ? String(row.created_at) : undefined,
  };
}

export function ProductsProvider({ children }: { children: ReactNode }) {
  const { isAdmin, authLoading } = useAuth();
  const [allProducts, setAllProducts] = useState<ProductRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tableMissing, setTableMissing] = useState(false);

  const refreshProducts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      let query = supabase
        .from('products')
        .select(
          'id, category_id, name, slug, price_ngn, price_on_request, description, condition_status, images, is_active, is_featured, created_at'
        )
        .order('created_at', { ascending: false });

      if (!isAdmin) {
        query = query.eq('is_active', true);
      }

      const { data, error: queryError } = await query;

      if (queryError) {
        if (isMissingTableError(queryError)) {
          setTableMissing(true);
          setAllProducts([]);
          setError(null);
          return;
        }
        throw queryError;
      }

      setTableMissing(false);
      const normalized = ((data as Record<string, unknown>[]) ?? []).map(normalizeProduct);
      setAllProducts(normalized);
    } catch (err) {
      setTableMissing(false);
      setError(getSafeErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (!authLoading) {
      void refreshProducts();
    }
  }, [authLoading, refreshProducts]);

  const activeProducts = useMemo(
    () => allProducts.filter((p) => p.is_active),
    [allProducts]
  );

  const featuredProducts = useMemo(
    () => activeProducts.filter((p) => p.is_featured),
    [activeProducts]
  );

  const value = useMemo<ProductsContextValue>(
    () => ({
      allProducts,
      activeProducts,
      featuredProducts,
      loading,
      error,
      tableMissing,
      refreshProducts,
    }),
    [allProducts, activeProducts, featuredProducts, loading, error, tableMissing, refreshProducts]
  );

  return (
    <ProductsContext.Provider value={value}>
      {children}
    </ProductsContext.Provider>
  );
}

export function useProducts(): ProductsContextValue {
  const ctx = useContext(ProductsContext);
  if (!ctx) {
    throw new Error('useProducts must be used inside ProductsProvider');
  }
  return ctx;
}
