import { useState } from 'react';
import { Menu, X, ClipboardList } from 'lucide-react';
import { useInquiryList } from './InquiryListContext.tsx';
import type { SiteGeneral } from '../types.ts';

export type AppRoute =
  | '/'
  | '/categories'
  | '/services'
  | '/about'
  | '/team'
  | '/contact'
  | '/privacy-policy'
  | '/terms'
  | '/cookie-policy'
  | '/admin';

interface HeaderProps {
  currentPath: AppRoute;
  general: SiteGeneral;
  onNavigate: (path: AppRoute) => void;
}

const NAV_LINKS: { label: string; path: AppRoute }[] = [
  { label: 'Home', path: '/' },
  { label: 'Categories', path: '/categories' },
  { label: 'Services', path: '/services' },
  { label: 'About', path: '/about' },
  { label: 'Contact', path: '/contact' },
];

export function Header({ currentPath, general, onNavigate }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { totalItems, setIsOpen } = useInquiryList();

  const handleLink = (path: AppRoute) => {
    setMobileOpen(false);
    onNavigate(path);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single clean brand mark */}
        <button
          type="button"
          onClick={() => handleLink('/')}
          className="flex shrink-0 items-center whitespace-nowrap focus-visible:rounded-md"
          aria-label={`${general.businessName} Home`}
        >
          <img
            src={general.logoUrl || '/assets/aistudio/logo_with_bgc_a8d20d7d.png'}
            alt={general.businessName}
            referrerPolicy="no-referrer"
            className="h-9 w-auto object-contain sm:h-10"
          />
        </button>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav className="hidden items-center gap-7 md:flex" aria-label="Main navigation">
          {NAV_LINKS.map((link) => {
            const active = currentPath === link.path;
            return (
              <button
                key={link.path}
                type="button"
                onClick={() => handleLink(link.path)}
                className={`relative shrink-0 whitespace-nowrap py-1 text-sm font-medium transition-colors ${
                  active
                    ? 'text-[#0b2131]'
                    : 'text-slate-600 hover:text-[#0b2131]'
                }`}
              >
                {link.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[19px] h-[2px] bg-[#0077e6]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Compact Inquiry List trigger (when populated) + 1 primary action */}
        <div className="flex shrink-0 items-center gap-2">
          {currentPath !== '/admin' && totalItems > 0 && (
            <button
              type="button"
              onClick={() => setIsOpen(true)}
              aria-label={`Open call-ahead inquiry list (${totalItems} items)`}
              className="inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-[#f6f8fa] px-3 text-xs font-semibold text-[#0b2131] transition-colors hover:border-[#0077e6] hover:text-[#0077e6]"
            >
              <ClipboardList className="h-4 w-4 text-[#0077e6]" />
              <span>List</span>
              <span className="font-mono tabular-nums text-[#0077e6]">({totalItems})</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => handleLink('/admin')}
            className={`hidden shrink-0 whitespace-nowrap rounded-lg px-4 py-2 text-sm font-medium transition-colors md:inline-flex ${
              currentPath === '/admin'
                ? 'bg-[#0077e6] text-white'
                : 'bg-[#0b2131] text-white hover:bg-[#133248]'
            }`}
          >
            Admin Portal
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-[#0b2131] hover:bg-slate-100 md:hidden"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <nav
          className="border-t border-slate-200 bg-white px-4 pb-5 pt-3 md:hidden"
          aria-label="Mobile navigation"
        >
          <div className="flex flex-col space-y-1">
            {NAV_LINKS.map((link) => {
              const active = currentPath === link.path;
              return (
                <button
                  key={link.path}
                  type="button"
                  onClick={() => handleLink(link.path)}
                  className={`flex min-h-[44px] items-center rounded-lg px-3 text-left text-base font-medium transition-colors ${
                    active
                      ? 'bg-slate-100 text-[#0077e6]'
                      : 'text-slate-700 hover:bg-slate-50 hover:text-[#0b2131]'
                  }`}
                >
                  {link.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => handleLink('/admin')}
              className="mt-2 flex min-h-[44px] items-center justify-center rounded-lg bg-[#0b2131] px-4 text-sm font-medium text-white hover:bg-[#133248]"
            >
              Admin Portal
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}
