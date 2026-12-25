import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  Menu,
  X,
  Phone,
  MessageCircle,
  Mail,
  ArrowUpRight,
  User,
  LogOut,
  ChevronDown,
} from 'lucide-react';
import {
  COMPANY,
  NAV_ITEMS,
  TEL_LINK,
  getWhatsAppUrl,
  type PageId,
} from '../data/jacyson';
import { useAuth } from '../context/AuthContext';
import { useCategories } from '../context/CategoriesContext';
import { getCategoryIcon } from '../lib/categoryIcons';
import { BrandLogo } from './BrandLogo';
import { QuoteModal } from './QuoteModal';

interface LayoutProps {
  activePage: PageId;
  activeCategorySlug?: string | null;
  onNavigate: (page: PageId) => void;
  onNavigateCategory: (slug: string) => void;
  quoteOpen: boolean;
  quoteInitialService?: string;
  onOpenQuote: (serviceName?: string) => void;
  onCloseQuote: () => void;
  children: ReactNode;
}

const PAGE_WA_MESSAGES: Record<PageId, string> = {
  home: 'Hello Jacyson Logistics & Auto Services, I would like to make an inquiry.',
  logistics: 'Hello Jacyson Logistics, I need a quote for Logistics & Delivery services.',
  'buy-cars': 'Hello Jacyson Auto Market, I am interested in buying a car from your inventory.',
  'sell-car': 'Hello Jacyson Logistics & Auto Services, I would like to sell my car.',
  'move-cars': 'Hello Jacyson Auto Carrier, I need to transport a car across Nigeria.',
  'auto-services': 'Hello Jacyson Auto Services, I would like to book inspection, servicing, repairs, or vehicle papers.',
  about: 'Hello Jacyson Logistics & Auto Services, I would like to learn more about your company.',
  contact: 'Hello Jacyson Logistics & Auto Services, I am reaching out from your website.',
  login: 'Hello Jacyson Logistics & Auto Services, I need help signing in to my account.',
  register: 'Hello Jacyson Logistics & Auto Services, I need help creating an account.',
  profile: 'Hello Jacyson Logistics & Auto Services, I have a question about my account.',
  category: 'Hello Jacyson Logistics & Auto Services, I would like a quote for one of your services.',
  admin: 'Hello Jacyson Logistics & Auto Services, I need assistance with fleet management.',
};

export function Layout({
  activePage,
  activeCategorySlug,
  onNavigate,
  onNavigateCategory,
  quoteOpen,
  quoteInitialService,
  onOpenQuote,
  onCloseQuote,
  children,
}: LayoutProps) {
  const { session, firstName, signOut } = useAuth();
  const { activeCategories, loading: categoriesLoading } = useCategories();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [categoriesDropdownOpen, setCategoriesDropdownOpen] = useState(false);
  const [mobileCategoriesOpen, setMobileCategoriesOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);
  const closeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setCategoriesDropdownOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setCategoriesDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKeyDown);
      if (closeTimerRef.current) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  const openDropdownHover = () => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setCategoriesDropdownOpen(true);
  };

  const closeDropdownHover = () => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
    }
    closeTimerRef.current = window.setTimeout(() => {
      setCategoriesDropdownOpen(false);
    }, 150);
  };

  const handleNav = (page: PageId) => {
    setMobileMenuOpen(false);
    setCategoriesDropdownOpen(false);
    onNavigate(page);
  };

  const handleCategoryNav = (slug: string) => {
    setMobileMenuOpen(false);
    setCategoriesDropdownOpen(false);
    setMobileCategoriesOpen(false);
    onNavigateCategory(slug);
  };

  const handleSignOut = async () => {
    setMobileMenuOpen(false);
    await signOut();
    onNavigate('home');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#0B0B0D] text-[#0B0B0D]">
      {/* Sticky Golden Header */}
      <header className="sticky top-0 z-40 gold-metallic-bar border-b border-black/15 shadow-md">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-4 xl:gap-8 px-4 sm:px-6 lg:px-8">
          {/* Zone 1: Uploaded Logo */}
          <button
            type="button"
            onClick={() => handleNav('home')}
            className="flex items-center shrink-0 focus-gold rounded-md cursor-pointer"
            aria-label={`${COMPANY.name} home`}
          >
            <BrandLogo variant="header" />
          </button>

          {/* Zone 2: Single-line navigation across platforms + dynamic Categories dropdown */}
          <nav
            className="hidden xl:flex items-center gap-4 2xl:gap-5 text-[13px] font-semibold text-[#0B0B0D]"
            aria-label="Primary navigation"
          >
            {NAV_ITEMS.filter((item) => item.id === 'home').map((item) => {
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`relative py-1 whitespace-nowrap shrink-0 cursor-pointer transition-opacity focus-gold ${
                    isActive ? 'text-black' : 'text-black/75 hover:text-black'
                  }`}
                >
                  {item.shortLabel}
                  <span
                    className={`absolute left-0 right-0 -bottom-0.5 h-[2px] bg-[#0B0B0D] transition-transform duration-200 origin-left ${
                      isActive ? 'scale-x-100' : 'scale-x-0'
                    }`}
                  />
                </button>
              );
            })}

            {/* Dynamic Categories Dropdown (hover & click) */}
            <div
              ref={dropdownRef}
              className="relative"
              onMouseEnter={openDropdownHover}
              onMouseLeave={closeDropdownHover}
            >
              <button
                type="button"
                aria-expanded={categoriesDropdownOpen}
                aria-haspopup="menu"
                onClick={() => setCategoriesDropdownOpen((prev) => !prev)}
                className={`relative inline-flex items-center gap-1 py-1 whitespace-nowrap shrink-0 cursor-pointer transition-opacity focus-gold ${
                  activePage === 'category' ? 'text-black' : 'text-black/75 hover:text-black'
                }`}
              >
                Categories
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform duration-150 ${
                    categoriesDropdownOpen ? 'rotate-180' : ''
                  }`}
                />
                <span
                  className={`absolute left-0 right-0 -bottom-0.5 h-[2px] bg-[#0B0B0D] transition-transform duration-200 origin-left ${
                    activePage === 'category' ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              </button>

              {categoriesDropdownOpen && (
                <div
                  role="menu"
                  className="absolute left-0 top-full pt-2.5 w-72 z-50"
                >
                  <div className="rounded-xl bg-[#0B0B0D] text-white border border-[#D4AF37]/35 shadow-2xl overflow-hidden py-2">
                    {categoriesLoading ? (
                      <div className="px-4 py-3 text-xs text-white/65">
                        Loading categories...
                      </div>
                    ) : activeCategories.length === 0 ? (
                      <div className="px-4 py-3 text-xs text-white/65">
                        No active categories yet.
                      </div>
                    ) : (
                      activeCategories.map((cat) => {
                        const Icon = getCategoryIcon(cat.icon);
                        const isSelected =
                          activePage === 'category' &&
                          activeCategorySlug?.toLowerCase() === cat.slug.toLowerCase();
                        return (
                          <a
                            key={cat.id}
                            href={`/categories/${cat.slug}`}
                            role="menuitem"
                            onClick={(e) => {
                              e.preventDefault();
                              handleCategoryNav(cat.slug);
                            }}
                            className={`flex items-start gap-3 px-4 py-2.5 transition-colors ${
                              isSelected
                                ? 'bg-[#D4AF37]/15 text-[#D4AF37]'
                                : 'text-white/85 hover:bg-white/5 hover:text-[#D4AF37]'
                            }`}
                          >
                            <Icon className="h-4 w-4 text-[#D4AF37] shrink-0 mt-0.5" />
                            <div className="min-w-0">
                              <p className="text-sm font-semibold leading-snug">
                                {cat.name}
                              </p>
                              {cat.short_description && (
                                <p className="text-[11px] text-white/55 line-clamp-1 mt-0.5">
                                  {cat.short_description}
                                </p>
                              )}
                            </div>
                          </a>
                        );
                      })
                    )}
                  </div>
                </div>
              )}
            </div>

            {NAV_ITEMS.filter((item) => item.id !== 'home').map((item) => {
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`relative py-1 whitespace-nowrap shrink-0 cursor-pointer transition-opacity focus-gold ${
                    isActive
                      ? 'text-black'
                      : 'text-black/75 hover:text-black'
                  }`}
                >
                  {item.shortLabel}
                  <span
                    className={`absolute left-0 right-0 -bottom-0.5 h-[2px] bg-[#0B0B0D] transition-transform duration-200 origin-left ${
                      isActive ? 'scale-x-100' : 'scale-x-0'
                    }`}
                  />
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Auth Control + Get Quote + Mobile Drawer Toggle */}
          <div className="flex items-center gap-2 shrink-0">
            {session ? (
              <div className="flex items-center gap-1.5 shrink-0">
                <a
                  href="/profile"
                  onClick={(e) => {
                    e.preventDefault();
                    handleNav('profile');
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-black/25 bg-black/10 px-3 py-2 text-xs sm:text-[13px] font-semibold text-[#0B0B0D] hover:bg-black/20 transition-colors whitespace-nowrap shrink-0 max-w-[125px] focus-gold"
                >
                  <User className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{firstName}</span>
                </a>
                <button
                  type="button"
                  onClick={handleSignOut}
                  aria-label="Logout"
                  title="Logout"
                  className="hidden sm:inline-flex items-center gap-1 rounded-lg border border-black/25 bg-white/50 px-2.5 py-2 text-xs font-semibold text-[#0B0B0D] hover:bg-white/80 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-gold"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span className="hidden md:inline">Logout</span>
                </button>
              </div>
            ) : (
              <a
                href="/login"
                onClick={(e) => {
                  e.preventDefault();
                  handleNav('login');
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-black/30 bg-white/55 px-3 py-2 text-xs sm:text-[13px] font-semibold text-[#0B0B0D] hover:bg-white/85 transition-colors whitespace-nowrap shrink-0 focus-gold"
              >
                Sign In
              </a>
            )}

            <button
              type="button"
              onClick={() => onOpenQuote()}
              className="hidden sm:inline-flex rounded-lg bg-[#0B0B0D] px-4 py-2 text-xs sm:text-[13px] font-semibold text-[#D4AF37] hover:bg-[#1E1E24] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-gold"
            >
              Get Quote
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="xl:hidden flex h-10 w-10 items-center justify-center rounded-lg bg-black/10 text-[#0B0B0D] hover:bg-black/20 transition-colors cursor-pointer shrink-0"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile / Tablet Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 xl:hidden">
          <div
            className="absolute inset-0 bg-black/70 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="absolute right-0 top-0 bottom-0 w-full max-w-xs bg-[#0B0B0D] text-white border-l border-[#D4AF37]/30 flex flex-col shadow-2xl">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#2B261B]">
              <BrandLogo variant="header" className="h-9 w-[122px]" />
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close menu"
                className="flex h-10 w-10 items-center justify-center rounded-lg text-white/80 hover:text-[#D4AF37] hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
              {/* Home */}
              <button
                type="button"
                onClick={() => handleNav('home')}
                className={`w-full flex items-center justify-between rounded-lg px-4 py-3 text-left text-sm font-medium transition-colors cursor-pointer ${
                  activePage === 'home'
                    ? 'bg-[#D4AF37] text-[#0B0B0D] font-semibold'
                    : 'text-white/85 hover:bg-white/5 hover:text-[#D4AF37]'
                }`}
              >
                <span>Home</span>
                <ArrowUpRight className="h-4 w-4 opacity-70" />
              </button>

              {/* Expandable Categories inside mobile menu */}
              <div>
                <button
                  type="button"
                  aria-expanded={mobileCategoriesOpen}
                  onClick={() => setMobileCategoriesOpen((prev) => !prev)}
                  className={`w-full flex items-center justify-between rounded-lg px-4 py-3 text-left text-sm font-medium transition-colors cursor-pointer ${
                    activePage === 'category'
                      ? 'bg-[#D4AF37]/20 text-[#D4AF37] font-semibold'
                      : 'text-white/85 hover:bg-white/5 hover:text-[#D4AF37]'
                  }`}
                >
                  <span>Categories</span>
                  <ChevronDown
                    className={`h-4 w-4 transition-transform duration-200 ${
                      mobileCategoriesOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {mobileCategoriesOpen && (
                  <div className="mt-1 ml-3 pl-3 border-l border-[#D4AF37]/30 space-y-0.5">
                    {categoriesLoading ? (
                      <p className="px-3 py-2 text-xs text-white/55">Loading...</p>
                    ) : activeCategories.length === 0 ? (
                      <p className="px-3 py-2 text-xs text-white/55">No active categories</p>
                    ) : (
                      activeCategories.map((cat) => {
                        const Icon = getCategoryIcon(cat.icon);
                        const isSelected =
                          activePage === 'category' &&
                          activeCategorySlug?.toLowerCase() === cat.slug.toLowerCase();
                        return (
                          <a
                            key={cat.id}
                            href={`/categories/${cat.slug}`}
                            onClick={(e) => {
                              e.preventDefault();
                              handleCategoryNav(cat.slug);
                            }}
                            className={`flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm transition-colors ${
                              isSelected
                                ? 'bg-[#D4AF37] text-[#0B0B0D] font-semibold'
                                : 'text-white/75 hover:bg-white/5 hover:text-[#D4AF37]'
                            }`}
                          >
                            <Icon className="h-4 w-4 shrink-0" />
                            <span>{cat.name}</span>
                          </a>
                        );
                      })
                    )}
                  </div>
                )}
              </div>

              {NAV_ITEMS.filter((i) => i.id !== 'home').map((item) => {
                const isActive = activePage === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNav(item.id)}
                    className={`w-full flex items-center justify-between rounded-lg px-4 py-3 text-left text-sm font-medium transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#D4AF37] text-[#0B0B0D] font-semibold'
                        : 'text-white/85 hover:bg-white/5 hover:text-[#D4AF37]'
                    }`}
                  >
                    <span>{item.label}</span>
                    <ArrowUpRight className="h-4 w-4 opacity-70" />
                  </button>
                );
              })}
            </nav>

            <div className="p-5 border-t border-[#2B261B] space-y-2.5">
              {session ? (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => handleNav('profile')}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#D4AF37] px-3 py-2.5 text-sm font-semibold text-[#0B0B0D] hover:brightness-105 transition-all cursor-pointer truncate"
                  >
                    <User className="h-4 w-4 shrink-0" />
                    <span className="truncate">{firstName}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-white/25 px-3 py-2.5 text-sm font-semibold text-white hover:bg-white/10 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <LogOut className="h-4 w-4" />
                    Logout
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => handleNav('login')}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#D4AF37] px-4 py-2.5 text-sm font-semibold text-[#0B0B0D] hover:brightness-105 transition-all cursor-pointer"
                >
                  Sign In
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenQuote();
                }}
                className="w-full inline-flex items-center justify-center rounded-lg border border-[#D4AF37]/50 px-4 py-2.5 text-sm font-semibold text-[#D4AF37] hover:bg-[#D4AF37]/10 transition-colors cursor-pointer"
              >
                Get Quote
              </button>

              <a
                href={TEL_LINK}
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg border border-white/20 px-4 py-2.5 text-sm font-semibold text-white/90 hover:border-[#D4AF37] hover:text-[#D4AF37] transition-colors"
              >
                <Phone className="h-4 w-4" />
                Call {COMPANY.phoneDisplay}
              </a>
              <a
                href={getWhatsAppUrl(PAGE_WA_MESSAGES[activePage])}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#1F9D55] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#198246] transition-colors"
              >
                <MessageCircle className="h-4 w-4" />
                WhatsApp Chat
              </a>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Luxury Black & Gold Footer */}
      <footer className="bg-[#0B0B0D] text-white border-t border-[#D4AF37]/25">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
            {/* Brand Column */}
            <div className="lg:col-span-4 space-y-5">
              <BrandLogo variant="footer" />
              <p className="text-sm text-white/75 leading-relaxed max-w-sm">
                {COMPANY.name} — {COMPANY.tagline}. Reliable nationwide freight,
                vetted car sales, insured vehicle carrier transport, and complete
                auto services across Nigeria.
              </p>
              <div className="pt-1 text-sm space-y-1">
                <p className="text-[#D4AF37] font-semibold">
                  Owner: {COMPANY.owner}
                </p>
                <p className="text-white/60 text-xs">{COMPANY.headquarters}</p>
              </div>
            </div>

            {/* Dynamic Categories Column */}
            <div className="lg:col-span-3 space-y-4">
              <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.14em] text-[#D4AF37]">
                Categories
              </h3>
              <ul className="space-y-2.5 text-sm text-white/80">
                {activeCategories.map((cat) => (
                  <li key={cat.id}>
                    <a
                      href={`/categories/${cat.slug}`}
                      onClick={(e) => {
                        e.preventDefault();
                        handleCategoryNav(cat.slug);
                      }}
                      className="hover:text-[#D4AF37] transition-colors cursor-pointer"
                    >
                      {cat.name}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Company Column */}
            <div className="lg:col-span-2 space-y-4">
              <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.14em] text-[#D4AF37]">
                Company
              </h3>
              <ul className="space-y-2.5 text-sm text-white/80">
                <li>
                  <button
                    type="button"
                    onClick={() => handleNav('home')}
                    className="hover:text-[#D4AF37] transition-colors cursor-pointer"
                  >
                    Home
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleNav('about')}
                    className="hover:text-[#D4AF37] transition-colors cursor-pointer"
                  >
                    About Us
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleNav('contact')}
                    className="hover:text-[#D4AF37] transition-colors cursor-pointer"
                  >
                    Contact
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenQuote()}
                    className="hover:text-[#D4AF37] transition-colors cursor-pointer"
                  >
                    Request a Quote
                  </button>
                </li>
              </ul>
            </div>

            {/* Direct Contact Column */}
            <div className="lg:col-span-3 space-y-4">
              <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.14em] text-[#D4AF37]">
                Direct Contact
              </h3>
              <div className="space-y-3 text-sm">
                <a
                  href={TEL_LINK}
                  className="flex items-center gap-2.5 text-white/85 hover:text-[#D4AF37] transition-colors"
                >
                  <Phone className="h-4 w-4 text-[#D4AF37] shrink-0" />
                  <span className="font-mono tabular-nums">{COMPANY.phoneDisplay}</span>
                </a>
                <a
                  href={getWhatsAppUrl('Hello Jacyson Logistics & Auto Services, I am contacting you from your website footer.')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2.5 text-white/85 hover:text-[#D4AF37] transition-colors"
                >
                  <MessageCircle className="h-4 w-4 text-[#D4AF37] shrink-0" />
                  <span>WhatsApp {COMPANY.phoneDisplay}</span>
                </a>
                <a
                  href={`mailto:${COMPANY.email}`}
                  className="flex items-center gap-2.5 text-white/85 hover:text-[#D4AF37] transition-colors break-all"
                >
                  <Mail className="h-4 w-4 text-[#D4AF37] shrink-0" />
                  <span>{COMPANY.email}</span>
                </a>
              </div>
              <div className="pt-2">
                <a
                  href={TEL_LINK}
                  className="gold-button inline-flex items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-xs font-semibold whitespace-nowrap"
                >
                  <Phone className="h-3.5 w-3.5" />
                  Call Now
                </a>
              </div>
            </div>
          </div>

          <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-white/55">
            <p>
              © {new Date().getFullYear()} {COMPANY.name}. All rights reserved.
            </p>
            <p>
              Managed by {COMPANY.owner} · {COMPANY.phoneDisplay}
            </p>
          </div>

          <p className="mt-4 text-center text-[11px] text-neutral-400">
            This website was created by{' '}
            <a
              href="https://wa.me/2348060428021?text=Hello%20D.S%20Olusola%2C%20I%20saw%20the%20Jacyson%20Logistics%20website%20you%20created.%20I%20need%20a%20website%20too."
              target="_blank"
              rel="noopener noreferrer"
              className="text-green-500 hover:text-green-400 hover:underline transition-colors"
            >
              D.S Olusola +2348060428021
            </a>
          </p>
        </div>
      </footer>

      {/* Floating WhatsApp Action Button */}
      <a
        href={getWhatsAppUrl(PAGE_WA_MESSAGES[activePage])}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Chat on WhatsApp ${COMPANY.phoneDisplay}`}
        className="fixed bottom-5 right-5 z-30 inline-flex items-center gap-2.5 rounded-full bg-[#1F9D55] px-4 py-3 text-sm font-semibold text-white shadow-xl ring-2 ring-white/80 hover:bg-[#198246] hover:-translate-y-0.5 transition-all"
      >
        <MessageCircle className="h-5 w-5 shrink-0" />
        <span className="hidden sm:inline whitespace-nowrap">WhatsApp</span>
      </a>

      <QuoteModal
        open={quoteOpen}
        onClose={onCloseQuote}
        initialService={quoteInitialService}
      />
    </div>
  );
}
