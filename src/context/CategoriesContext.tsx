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
import { SEED_CATEGORIES, type CategoryRecord } from '../lib/categoryIcons';
import { useAuth } from './AuthContext';

interface CategoriesContextValue {
  /** All rows returned from Supabase (Admin sees active + inactive). */
  allCategories: CategoryRecord[];
  /** Strictly active rows ordered by display_order (public Header, Home, Quote Form, Footer). */
  activeCategories: CategoryRecord[];
  loading: boolean;
  error: string | null;
  /** True only when public.categories does not exist yet in Supabase (PGRST205). */
  tableMissing: boolean;
  refreshCategories: () => Promise<void>;
}

const CategoriesContext = createContext<CategoriesContextValue | null>(null);

function isMissingTableError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const code = 'code' in err ? String(err.code) : '';
  const msg = 'message' in err ? String(err.message) : '';
  return code === 'PGRST205' || msg.includes("Could not find the table 'public.categories'");
}

export function CategoriesProvider({ children }: { children: ReactNode }) {
  const { isAdmin, authLoading } = useAuth();
  const [allCategories, setAllCategories] = useState<CategoryRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tableMissing, setTableMissing] = useState(false);

  const refreshCategories = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      let query = supabase
        .from('categories')
        .select('id, name, slug, short_description, full_description, image_url, icon, display_order, is_active, created_at')
        .order('display_order', { ascending: true })
        .order('created_at', { ascending: true });

      if (!isAdmin) {
        query = query.eq('is_active', true);
      }

      const { data, error: queryError } = await query;

      if (queryError) {
        if (isMissingTableError(queryError)) {
          setTableMissing(true);
          setAllCategories(SEED_CATEGORIES);
          setError(null);
          return;
        }
        throw queryError;
      }

      setTableMissing(false);
      setAllCategories((data as CategoryRecord[]) ?? []);
    } catch (err) {
      setTableMissing(false);
      setError(getSafeErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (!authLoading) {
      void refreshCategories();
    }
  }, [authLoading, refreshCategories]);

  const activeCategories = useMemo(
    () =>
      allCategories
        .filter((cat) => cat.is_active)
        .sort((a, b) => (a.display_order ?? 0) - (b.display_order ?? 0)),
    [allCategories]
  );

  const value = useMemo<CategoriesContextValue>(
    () => ({
      allCategories,
      activeCategories,
      loading,
      error,
      tableMissing,
      refreshCategories,
    }),
    [allCategories, activeCategories, loading, error, tableMissing, refreshCategories]
  );

  return (
    <CategoriesContext.Provider value={value}>
      {children}
    </CategoriesContext.Provider>
  );
}

export function useCategories(): CategoriesContextValue {
  const ctx = useContext(CategoriesContext);
  if (!ctx) {
    throw new Error('useCategories must be used inside CategoriesProvider');
  }
  return ctx;
}
