import { SocialIconRow } from './SocialIcons.tsx';
import type { SiteData } from '../types.ts';
import type { AppRoute } from './Header.tsx';

interface FooterProps {
  site: SiteData;
  onNavigate: (path: AppRoute) => void;
}

export function Footer({ site, onNavigate }: FooterProps) {
  const { general, contact, categories } = site;
  const fullAddress = [
    contact.streetAddress,
    `${contact.city}, ${contact.state} ${contact.zipCode}`,
  ]
    .filter(Boolean)
    .join(', ');

  return (
    <footer className="bg-[#0b2131] text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-1">
            <div className="mb-4 inline-block rounded-lg bg-white px-3 py-2">
              <img
                src={general.logoUrl || '/assets/aistudio/logo_with_bgc_a8d20d7d.png'}
                alt={general.businessName}
                referrerPolicy="no-referrer"
                className="h-8 w-auto object-contain"
              />
            </div>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              {general.inStoreOnlyLabel}. Supplying licensed Tennessee convenience stores, gas stations, and smoke shops.
            </p>
            <SocialIconRow
              social={site.social}
              placement="footer"
              variant="dark"
              className="mt-5"
            />
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white">Navigation</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {[
                { label: 'Home', path: '/' as AppRoute },
                { label: 'Categories', path: '/categories' as AppRoute },
                { label: 'Services', path: '/services' as AppRoute },
                { label: 'About Us', path: '/about' as AppRoute },
                { label: 'Our Team', path: '/team' as AppRoute },
                { label: 'Contact & Map', path: '/contact' as AppRoute },
                { label: 'Admin Portal', path: '/admin' as AppRoute },
              ].map((link) => (
                <li key={link.path}>
                  <button
                    type="button"
                    onClick={() => onNavigate(link.path)}
                    className="text-slate-300 transition-colors hover:text-white"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white">Departments</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {categories.slice(0, 6).map((cat) => (
                <li key={cat.id}>
                  <button
                    type="button"
                    onClick={() => onNavigate(`/categories?cat=${cat.slug}` as AppRoute)}
                    className="text-slate-300 transition-colors hover:text-white"
                  >
                    {cat.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white">Warehouse Contact</h3>
            <div className="mt-4 space-y-2.5 text-sm text-slate-300">
              <p>{fullAddress}</p>
              <p className="tabular-nums">
                <a
                  href={`tel:${contact.phone.replace(/[^+\d]/g, '')}`}
                  className="hover:text-white"
                >
                  {contact.phone}
                </a>
              </p>
              <p>
                <a href={`mailto:${contact.email}`} className="hover:text-white">
                  {contact.email}
                </a>
              </p>
              {contact.hours[0] && (
                <p className="pt-1 text-xs text-slate-400">
                  {contact.hours[0].days}: {contact.hours[0].hours}
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="mt-12 border-t border-white/10 pt-6 text-xs text-slate-400">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <p>
                &copy; {new Date().getFullYear()} {general.copyrightText}
              </p>
              <nav className="flex flex-wrap items-center gap-x-4 gap-y-1" aria-label="Legal policies">
                <button
                  type="button"
                  onClick={() => onNavigate('/privacy-policy')}
                  className="text-slate-300 transition-colors hover:text-[#38bdf8]"
                >
                  Privacy Policy
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('/terms')}
                  className="text-slate-300 transition-colors hover:text-[#38bdf8]"
                >
                  Terms &amp; Conditions
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('/cookie-policy')}
                  className="text-slate-300 transition-colors hover:text-[#38bdf8]"
                >
                  Cookie Policy
                </button>
              </nav>
            </div>
            <p className="max-w-xl sm:text-right">
              {general.ageNoticeText}
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
