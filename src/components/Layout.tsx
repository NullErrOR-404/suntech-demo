import React, { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ClipboardList, Menu, SlidersHorizontal, X } from 'lucide-react';
import { CATEGORIES } from '../data/categories';
import { useStore } from '../context/StoreContext';
import { InquiryDrawer } from './InquiryDrawer';

const NAV_ITEMS = [
  { to: '/', label: 'Home', end: true },
  { to: '/products', label: 'Products', end: false },
  { to: '/about', label: 'About', end: true },
  { to: '/contact', label: 'Contact', end: true },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { inquiryItems, totalInquiryCount, openInquiryDrawer, toast, dismissToast } = useStore();
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');

  return (
    <div className="min-h-screen flex flex-col bg-canvas text-ink">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:bg-sun-indigo focus:text-white focus:px-4 focus:py-2 focus:rounded-[4px] focus:text-sm focus:font-medium"
      >
        Skip to main content
      </a>

      {/* Top Brand Accent Bar */}
      <div className="h-[3px] bg-sun-indigo w-full no-print" aria-hidden="true" />

      <header className="sticky top-0 z-30 bg-surface border-b border-border no-print">
        <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-12 h-[68px] sm:h-[72px] flex items-center justify-between gap-4">
          {/* Supplied Brand Mark */}
          <Link
            to="/"
            className="flex items-center gap-3 shrink-0 py-1.5 group"
            aria-label="Sun Tech Trading Co. W.L.L. Home"
          >
            <img
              src="/assets/suntech-logo.png"
              alt="The SunTech Group"
              className="h-11 w-auto object-contain"
            />
            <div className="hidden xl:block border-l border-border pl-3 leading-tight">
              <span className="block text-[13px] font-semibold text-ink tracking-tight">
                Sun Tech Trading Co. W.L.L.
              </span>
              <span className="block text-[11px] text-ink-muted">
                Industrial Hardware &amp; Tools — Doha, Qatar
              </span>
            </div>
          </Link>

          {/* Primary Navigation */}
          <nav aria-label="Primary" className="hidden md:flex items-center gap-1 lg:gap-2">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  [
                    'px-3 py-2 text-sm font-medium transition-colors border-b-2 -mb-[1px]',
                    isActive
                      ? 'text-sun-indigo border-sun-red'
                      : 'text-ink-secondary border-transparent hover:text-ink hover:border-border-strong',
                  ].join(' ')
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Action Cluster: Direct Demo Admin + Inquiry Drawer */}
          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              to="/admin"
              className={[
                'inline-flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-medium rounded-[4px] border transition-colors',
                isAdminRoute
                  ? 'bg-sun-indigo-tint border-sun-indigo text-sun-indigo'
                  : 'bg-surface border-border text-ink-secondary hover:border-sun-indigo hover:text-sun-indigo',
              ].join(' ')}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Demo Admin</span>
            </Link>

            <button
              type="button"
              onClick={openInquiryDrawer}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-medium rounded-[4px] bg-sun-indigo text-white hover:bg-sun-indigo-dark transition-colors cursor-pointer"
              aria-label={`Open inquiry list (${inquiryItems.length} line items)`}
            >
              <ClipboardList className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">Inquiry List</span>
              {inquiryItems.length > 0 && (
                <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 text-[11px] font-mono font-semibold bg-sun-red text-white rounded-[3px] tabular-nums">
                  {totalInquiryCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-[4px] border border-border text-ink hover:bg-subtle cursor-pointer"
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Nav Drawer */}
        {mobileMenuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="md:hidden border-t border-border bg-surface px-4 py-3 space-y-1"
          >
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  [
                    'block px-3 py-2.5 text-sm font-medium rounded-[4px]',
                    isActive
                      ? 'bg-sun-indigo-tint text-sun-indigo'
                      : 'text-ink-secondary hover:bg-subtle hover:text-ink',
                  ].join(' ')
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        )}
      </header>

      <main id="main-content" className="flex-1">
        {children}
      </main>

      <footer className="bg-ink text-white border-t border-sun-indigo-dark mt-14 no-print">
        <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-12 py-10 sm:py-12">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
            {/* Brand column */}
            <div className="md:col-span-5 space-y-4">
              <div className="inline-block bg-white px-3.5 py-2 rounded-[4px]">
                <img
                  src="/assets/suntech-logo.png"
                  alt="The SunTech Group"
                  className="h-10 w-auto object-contain"
                />
              </div>
              <div className="space-y-1.5">
                <p className="text-sm font-semibold text-white">
                  Sun Tech Trading Co. W.L.L.
                </p>
                <p className="text-sm text-[#C7CAD9] max-w-sm leading-relaxed">
                  Hardware, hand tools, and workshop supply catalog demo built from
                  supplied product workbooks. Doha, Qatar.
                </p>
              </div>
              <p className="text-xs text-[#9EA3B8] border-l-2 border-sun-red pl-3 max-w-md leading-relaxed">
                Interactive client demonstration. Specifications reflect supplied
                workbooks; inquiries remain local in your browser and are not transmitted.
              </p>
            </div>

            {/* Catalog categories */}
            <div className="md:col-span-4">
              <h2 className="text-sm font-semibold text-white mb-3">
                Catalog categories
              </h2>
              <ul className="space-y-2 text-sm text-[#C7CAD9]">
                <li>
                  <Link to="/products" className="hover:text-white transition-colors">
                    All Products (20 families)
                  </Link>
                </li>
                {CATEGORIES.map((cat) => (
                  <li key={cat.id}>
                    <Link
                      to={`/products?category=${cat.id}`}
                      className="hover:text-white transition-colors"
                    >
                      {cat.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Navigation & Demo Utility */}
            <div className="md:col-span-3">
              <h2 className="text-sm font-semibold text-white mb-3">
                Company &amp; demo tools
              </h2>
              <ul className="space-y-2 text-sm text-[#C7CAD9]">
                <li>
                  <Link to="/about" className="hover:text-white transition-colors">
                    About Sun Tech
                  </Link>
                </li>
                <li>
                  <Link to="/contact" className="hover:text-white transition-colors">
                    Contact &amp; Location
                  </Link>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={openInquiryDrawer}
                    className="hover:text-white transition-colors cursor-pointer text-left"
                  >
                    Open Inquiry List
                  </button>
                </li>
                <li>
                  <Link
                    to="/admin"
                    className="text-white font-medium hover:text-[#F4B6B2] transition-colors"
                  >
                    Demo Admin Console
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 pt-6 border-t border-[#2B2E44] flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-[#9EA3B8]">
            <p>
              Sun Tech Trading Co. W.L.L. — Doha, Qatar. Interactive Catalog Demo.
            </p>
            <div className="flex items-center gap-5">
              <Link to="/privacy" className="hover:text-white transition-colors">
                Privacy (Demo)
              </Link>
              <Link to="/terms" className="hover:text-white transition-colors">
                Terms (Demo)
              </Link>
            </div>
          </div>
        </div>
      </footer>

      {/* Global Slide-over Inquiry Drawer */}
      <InquiryDrawer />

      {/* Live Toast Feedback */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 max-w-sm bg-ink text-white border border-[#2F324B] rounded-[4px] px-4 py-3 shadow-lg flex items-center gap-3 text-sm no-print"
        >
          <span className="flex-1 leading-snug">{toast.text}</span>
          {toast.actionLabel && toast.onAction && (
            <button
              type="button"
              onClick={() => {
                toast.onAction?.();
                dismissToast();
              }}
              className="text-xs font-semibold text-[#F6B3AF] hover:text-white underline underline-offset-2 shrink-0 cursor-pointer"
            >
              {toast.actionLabel}
            </button>
          )}
          <button
            type="button"
            onClick={dismissToast}
            aria-label="Dismiss notification"
            className="text-[#9EA3B8] hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
