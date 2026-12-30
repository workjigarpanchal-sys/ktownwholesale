import { useState } from 'react';
import { Menu, X, ClipboardList } from 'lucide-react';
import { useInquiryList } from './InquiryListContext.tsx';
import type { SiteGeneral, NavigationConfig, NavLinkItem } from '../types.ts';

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
  | '/ktownadmin';

interface HeaderProps {
  currentPath: AppRoute;
  general: SiteGeneral;
  navigation?: NavigationConfig;
  onNavigate: (path: AppRoute) => void;
}

const DEFAULT_HEADER_LINKS: NavLinkItem[] = [
  { id: 'nav-home', label: 'Home', url: '/', enabled: true },
  { id: 'nav-categories', label: 'Categories', url: '/categories', enabled: true },
  { id: 'nav-services', label: 'Services', url: '/services', enabled: true },
  { id: 'nav-about', label: 'About', url: '/about', enabled: true },
  { id: 'nav-contact', label: 'Contact', url: '/contact', enabled: true },
];

function classifyNavUrl(rawUrl: string): { kind: 'internal' | 'external' | 'invalid'; url: string } {
  const trimmed = rawUrl.trim();
  if (!trimmed || /[\u0000-\u001f\u007f\\]/.test(trimmed)) {
    return { kind: 'invalid', url: '' };
  }
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return { kind: 'internal', url: trimmed };
  }
  const candidate = /^[a-zA-Z0-9-]+(\.[a-zA-Z0-9-]+)+(\/.*)?$/.test(trimmed)
    ? `https://${trimmed}`
    : trimmed;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return { kind: 'external', url: parsed.toString() };
    }
  } catch {
    // invalid
  }
  return { kind: 'invalid', url: '' };
}

export function Header({ currentPath, general, navigation, onNavigate }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { totalItems, setIsOpen } = useInquiryList();

  const headerLinks = (navigation?.headerLinks ?? DEFAULT_HEADER_LINKS).filter(
    (link) => link.enabled && link.label.trim() && classifyNavUrl(link.url).kind !== 'invalid',
  );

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

        {/* Zone 2: Admin-managed nav links */}
        <nav className="hidden items-center gap-7 md:flex" aria-label="Main navigation">
          {headerLinks.map((link) => {
            const target = classifyNavUrl(link.url);
            const active =
              target.kind === 'internal' &&
              (currentPath === target.url || target.url.split('?')[0] === currentPath && currentPath !== '/' && target.url !== '/');
            const isExactActive = target.kind === 'internal' && target.url.split('?')[0] === currentPath;
            const cls = `relative shrink-0 whitespace-nowrap py-1 text-sm font-medium transition-colors ${
              isExactActive || active
                ? 'text-[#0b2131]'
                : 'text-slate-600 hover:text-[#0b2131]'
            }`;
            if (target.kind === 'external' || link.openInNewTab) {
              return (
                <a
                  key={link.id}
                  href={target.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cls}
                >
                  {link.label}
                </a>
              );
            }
            return (
              <button
                key={link.id}
                type="button"
                onClick={() => handleLink(target.url as AppRoute)}
                className={cls}
              >
                {link.label}
                {isExactActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[19px] h-[2px] bg-[#0077e6]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Compact Inquiry List trigger (when populated) + mobile menu toggle */}
        <div className="flex shrink-0 items-center gap-2">
          {totalItems > 0 && (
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
            {headerLinks.map((link) => {
              const target = classifyNavUrl(link.url);
              const active = target.kind === 'internal' && target.url.split('?')[0] === currentPath;
              const cls = `flex min-h-[44px] items-center rounded-lg px-3 text-left text-base font-medium transition-colors ${
                active
                  ? 'bg-slate-100 text-[#0077e6]'
                  : 'text-slate-700 hover:bg-slate-50 hover:text-[#0b2131]'
              }`;
              if (target.kind === 'external' || link.openInNewTab) {
                return (
                  <a
                    key={link.id}
                    href={target.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setMobileOpen(false)}
                    className={cls}
                  >
                    {link.label}
                  </a>
                );
              }
              return (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => handleLink(target.url as AppRoute)}
                  className={cls}
                >
                  {link.label}
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
