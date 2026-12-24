import { useEffect, useState } from 'react';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { LogisticsPage } from './pages/LogisticsPage';
import { BuyCarsPage } from './pages/BuyCarsPage';
import { SellCarPage } from './pages/SellCarPage';
import { MoveCarsPage } from './pages/MoveCarsPage';
import { AutoServicesPage } from './pages/AutoServicesPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { AdminPage } from './pages/AdminPage';
import { NAV_ITEMS, type PageId } from './data/jacyson';

const VALID_PAGES = new Set<string>([...NAV_ITEMS.map((i) => i.id), 'admin']);

function readPageFromLocation(): PageId {
  const path = window.location.pathname.replace(/\/+$/, '');
  if (path === '/admin') {
    return 'admin';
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

  const navigate = (page: PageId) => {
    setActivePage(page);
    if (page === 'admin') {
      window.history.pushState(null, '', '/admin');
    } else if (page === 'home') {
      window.history.pushState(null, '', '/');
    } else {
      window.history.pushState(null, '', `/#${page}`);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <Layout activePage={activePage} onNavigate={navigate}>
      {activePage === 'home' && <HomePage onNavigate={navigate} />}
      {activePage === 'logistics' && <LogisticsPage />}
      {activePage === 'buy-cars' && <BuyCarsPage onNavigate={navigate} />}
      {activePage === 'sell-car' && <SellCarPage onNavigate={navigate} />}
      {activePage === 'move-cars' && <MoveCarsPage />}
      {activePage === 'auto-services' && <AutoServicesPage />}
      {activePage === 'about' && <AboutPage onNavigate={navigate} />}
      {activePage === 'contact' && <ContactPage />}
      {activePage === 'admin' && <AdminPage onNavigate={navigate} />}
    </Layout>
  );
}
