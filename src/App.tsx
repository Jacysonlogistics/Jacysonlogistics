import { useCallback, useEffect, useState } from 'react';
import { AuthProvider } from './context/AuthContext';
import { CategoriesProvider } from './context/CategoriesContext';
import { ProductsProvider } from './context/ProductsContext';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { LogisticsPage } from './pages/LogisticsPage';
import { BuyCarsPage } from './pages/BuyCarsPage';
import { SellCarPage } from './pages/SellCarPage';
import { MoveCarsPage } from './pages/MoveCarsPage';
import { AutoServicesPage } from './pages/AutoServicesPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { ProfilePage } from './pages/ProfilePage';
import { CategoryPage } from './pages/CategoryPage';
import { ProductPage } from './pages/ProductPage';
import { PrivacyPolicyPage } from './pages/PrivacyPolicyPage';
import { AdminPage } from './pages/AdminPage';
import { NAV_ITEMS, type PageId } from './data/jacyson';

const PATH_ROUTES: Record<string, PageId> = {
  '/admin': 'admin',
  '/login': 'login',
  '/register': 'register',
  '/profile': 'profile',
  '/privacy-policy': 'privacy-policy',
};

const VALID_PAGES = new Set<string>([
  ...NAV_ITEMS.map((i) => i.id),
  'login',
  'register',
  'profile',
  'privacy-policy',
  'admin',
]);

interface RouteState {
  page: PageId;
  categorySlug: string | null;
  productKey: string | null;
}

function readRouteFromLocation(): RouteState {
  const path = window.location.pathname.replace(/\/+$/, '');
  if (path.startsWith('/categories/')) {
    const slug = decodeURIComponent(path.replace(/^\/categories\//, '')).trim();
    if (slug) {
      return { page: 'category', categorySlug: slug, productKey: null };
    }
  }
  if (path.startsWith('/products/')) {
    const key = decodeURIComponent(path.replace(/^\/products\//, '')).trim();
    if (key) {
      return { page: 'product', categorySlug: null, productKey: key };
    }
  }
  if (path && PATH_ROUTES[path]) {
    return { page: PATH_ROUTES[path], categorySlug: null, productKey: null };
  }
  const hash = window.location.hash.replace(/^#\/?/, '');
  if (hash.startsWith('categories/')) {
    const slug = decodeURIComponent(hash.replace(/^categories\//, '')).trim();
    if (slug) {
      return { page: 'category', categorySlug: slug, productKey: null };
    }
  }
  if (hash.startsWith('products/')) {
    const key = decodeURIComponent(hash.replace(/^products\//, '')).trim();
    if (key) {
      return { page: 'product', categorySlug: null, productKey: key };
    }
  }
  return {
    page: VALID_PAGES.has(hash) ? (hash as PageId) : 'home',
    categorySlug: null,
    productKey: null,
  };
}

export default function App() {
  const [route, setRoute] = useState<RouteState>(() => readRouteFromLocation());
  const [quoteOpen, setQuoteOpen] = useState(false);
  const [quoteInitialService, setQuoteInitialService] = useState<string | undefined>(undefined);

  useEffect(() => {
    const syncRoute = () => {
      setRoute(readRouteFromLocation());
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', syncRoute);
    window.addEventListener('popstate', syncRoute);
    return () => {
      window.removeEventListener('hashchange', syncRoute);
      window.removeEventListener('popstate', syncRoute);
    };
  }, []);

  const navigate = useCallback((page: PageId) => {
    setRoute({ page, categorySlug: null, productKey: null });
    if (
      page === 'admin' ||
      page === 'login' ||
      page === 'register' ||
      page === 'profile' ||
      page === 'privacy-policy'
    ) {
      window.history.pushState(null, '', `/${page}`);
    } else if (page === 'home') {
      window.history.pushState(null, '', '/');
    } else {
      window.history.pushState(null, '', `/#${page}`);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const navigateCategory = useCallback((slug: string) => {
    setRoute({ page: 'category', categorySlug: slug, productKey: null });
    window.history.pushState(null, '', `/categories/${encodeURIComponent(slug)}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const navigateProduct = useCallback((productKey: string) => {
    setRoute({ page: 'product', categorySlug: null, productKey });
    window.history.pushState(null, '', `/products/${encodeURIComponent(productKey)}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openQuote = useCallback((serviceName?: string) => {
    setQuoteInitialService(serviceName);
    setQuoteOpen(true);
  }, []);

  const closeQuote = useCallback(() => {
    setQuoteOpen(false);
  }, []);

  return (
    <AuthProvider>
      <CategoriesProvider>
        <ProductsProvider>
          <Layout
            activePage={route.page}
            activeCategorySlug={route.categorySlug}
            onNavigate={navigate}
            onNavigateCategory={navigateCategory}
            quoteOpen={quoteOpen}
            quoteInitialService={quoteInitialService}
            onOpenQuote={openQuote}
            onCloseQuote={closeQuote}
          >
            {route.page === 'home' && (
              <HomePage
                onNavigate={navigate}
                onNavigateCategory={navigateCategory}
                onNavigateProduct={navigateProduct}
              />
            )}
            {route.page === 'logistics' && <LogisticsPage />}
            {route.page === 'buy-cars' && <BuyCarsPage onNavigate={navigate} />}
            {route.page === 'sell-car' && <SellCarPage onNavigate={navigate} />}
            {route.page === 'move-cars' && <MoveCarsPage />}
            {route.page === 'auto-services' && <AutoServicesPage />}
            {route.page === 'about' && <AboutPage onNavigate={navigate} />}
            {route.page === 'contact' && <ContactPage />}
            {route.page === 'login' && <LoginPage onNavigate={navigate} />}
            {route.page === 'register' && <RegisterPage onNavigate={navigate} />}
            {route.page === 'profile' && <ProfilePage onNavigate={navigate} />}
            {route.page === 'category' && route.categorySlug && (
              <CategoryPage
                slug={route.categorySlug}
                onNavigate={navigate}
                onNavigateProduct={navigateProduct}
                onOpenQuote={openQuote}
              />
            )}
            {route.page === 'product' && route.productKey && (
              <ProductPage
                productKey={route.productKey}
                onNavigate={navigate}
                onNavigateCategory={navigateCategory}
                onNavigateProduct={navigateProduct}
              />
            )}
            {route.page === 'privacy-policy' && <PrivacyPolicyPage />}
            {route.page === 'admin' && <AdminPage onNavigate={navigate} />}
          </Layout>
        </ProductsProvider>
      </CategoriesProvider>
    </AuthProvider>
  );
}
