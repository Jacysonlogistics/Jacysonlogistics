import { useCallback, useEffect, useState } from 'react';
import { AuthProvider } from './context/AuthContext';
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
import { AdminPage } from './pages/AdminPage';
import { NAV_ITEMS, type PageId } from './data/jacyson';

const PATH_ROUTES: Record<string, PageId> = {
  '/admin': 'admin',
  '/login': 'login',
  '/register': 'register',
  '/profile': 'profile',
};

const VALID_PAGES = new Set<string>([
  ...NAV_ITEMS.map((i) => i.id),
  'login',
  'register',
  'profile',
  'admin',
]);

function readPageFromLocation(): PageId {
  const path = window.location.pathname.replace(/\/+$/, '');
  if (path && PATH_ROUTES[path]) {
    return PATH_ROUTES[path];
  }
  const hash = window.location.hash.replace(/^#\/?/, '');
  return VALID_PAGES.has(hash) ? (hash as PageId) : 'home';
}

export default function App() {
  const [activePage, setActivePage] = useState<PageId>(() => readPageFromLocation());

  useEffect(() => {
    const syncRoute = () => {
      setActivePage(readPageFromLocation());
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
    setActivePage(page);
    if (page === 'admin' || page === 'login' || page === 'register' || page === 'profile') {
      window.history.pushState(null, '', `/${page}`);
    } else if (page === 'home') {
      window.history.pushState(null, '', '/');
    } else {
      window.history.pushState(null, '', `/#${page}`);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <AuthProvider>
      <Layout activePage={activePage} onNavigate={navigate}>
        {activePage === 'home' && <HomePage onNavigate={navigate} />}
        {activePage === 'logistics' && <LogisticsPage />}
        {activePage === 'buy-cars' && <BuyCarsPage onNavigate={navigate} />}
        {activePage === 'sell-car' && <SellCarPage onNavigate={navigate} />}
        {activePage === 'move-cars' && <MoveCarsPage />}
        {activePage === 'auto-services' && <AutoServicesPage />}
        {activePage === 'about' && <AboutPage onNavigate={navigate} />}
        {activePage === 'contact' && <ContactPage />}
        {activePage === 'login' && <LoginPage onNavigate={navigate} />}
        {activePage === 'register' && <RegisterPage onNavigate={navigate} />}
        {activePage === 'profile' && <ProfilePage onNavigate={navigate} />}
        {activePage === 'admin' && <AdminPage onNavigate={navigate} />}
      </Layout>
    </AuthProvider>
  );
}
