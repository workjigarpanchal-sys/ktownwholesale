import { useState, useEffect, useCallback } from 'react';
import { Header, type AppRoute } from './components/Header.tsx';
import { Footer } from './components/Footer.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { CategoriesPage } from './pages/CategoriesPage.tsx';
import { ServicesPage } from './pages/ServicesPage.tsx';
import { AboutPage } from './pages/AboutPage.tsx';
import { TeamPage } from './pages/TeamPage.tsx';
import { ContactPage } from './pages/ContactPage.tsx';
import { LegalPage } from './pages/LegalPage.tsx';
import { AdminPage } from './pages/admin/AdminPage.tsx';
import { AgeVerificationModal } from './components/AgeVerificationModal.tsx';
import { AnnouncementBar } from './components/AnnouncementBar.tsx';
import { InquiryListProvider } from './components/InquiryListContext.tsx';
import { InquiryListDrawer } from './components/InquiryListDrawer.tsx';
import { fetchSiteData } from './api.ts';
import type { SiteData } from './types.ts';

function parseLocation(): {
  path: AppRoute;
  catSlug: string;
  productRef: string;
  filterMode: 'all' | 'in_stock' | 'featured' | 'new';
} {
  const rawPath = window.location.pathname.replace(/\/+$/, '') || '/';
  const params = new URLSearchParams(window.location.search);
  const validRoutes: AppRoute[] = [
    '/',
    '/categories',
    '/services',
    '/about',
    '/team',
    '/contact',
    '/privacy-policy',
    '/terms',
    '/cookie-policy',
    '/ktownadmin',
  ];
  const path: AppRoute = validRoutes.includes(rawPath as AppRoute)
    ? (rawPath as AppRoute)
    : '/';
  const rawFilter = params.get('filter') || '';
  const filterMode: 'all' | 'in_stock' | 'featured' | 'new' =
    rawFilter === 'in_stock' || rawFilter === 'featured' || rawFilter === 'new'
      ? rawFilter
      : 'all';
  return {
    path,
    catSlug: params.get('cat') || '',
    productRef: params.get('product') || '',
    filterMode,
  };
}

function syncSeoHead(site: SiteData, currentPath: AppRoute) {
  const baseTitle = site.seo.metaTitle || `${site.general.businessName} – Wholesale Supplier`;
  const pageTitleMap: Record<AppRoute, string> = {
    '/': baseTitle,
    '/categories': `Wholesale Categories – ${site.general.businessName}`,
    '/services': `Wholesale Services – ${site.general.businessName}`,
    '/about': `About Us – ${site.general.businessName}`,
    '/team': `Our Team – ${site.general.businessName}`,
    '/contact': `Contact & Directions – ${site.general.businessName}`,
    '/privacy-policy': `Privacy Policy – ${site.general.businessName}`,
    '/terms': `Terms & Conditions – ${site.general.businessName}`,
    '/cookie-policy': `Cookie Policy – ${site.general.businessName}`,
    '/ktownadmin': `Management – ${site.general.businessName}`,
  };
  document.title = pageTitleMap[currentPath] || baseTitle;

  const setMeta = (selector: string, content: string) => {
    const el = document.querySelector(selector);
    if (el && content) el.setAttribute('content', content);
  };

  let robotsMeta = document.querySelector('meta[name="robots"]') as HTMLMetaElement | null;
  if (!robotsMeta) {
    robotsMeta = document.createElement('meta');
    robotsMeta.name = 'robots';
    document.head.appendChild(robotsMeta);
  }
  robotsMeta.content =
    currentPath === '/ktownadmin' ? 'noindex, nofollow, noarchive' : 'index, follow';

  setMeta('meta[name="description"]', site.seo.metaDescription);
  setMeta('meta[name="keywords"]', site.seo.keywords);
  setMeta('meta[name="geo.placename"]', site.contact.city);
  setMeta('meta[property="og:title"]', pageTitleMap[currentPath] || baseTitle);
  setMeta('meta[property="og:description"]', site.seo.metaDescription);
  setMeta('meta[name="twitter:title"]', pageTitleMap[currentPath] || baseTitle);
  setMeta('meta[name="twitter:description"]', site.seo.metaDescription);

  const jsonLdEl = document.getElementById('ktown-jsonld');
  if (jsonLdEl) {
    const schema = {
      '@context': 'https://schema.org',
      '@type': 'WholesaleStore',
      name: site.general.businessName,
      description: site.seo.metaDescription,
      image: site.seo.ogImageUrl || site.general.logoUrl,
      telephone: site.contact.phone,
      email: site.contact.email,
      priceRange: site.seo.priceRange || '$$',
      areaServed: site.seo.serviceArea,
      openingHours: site.seo.openingHoursSchema,
      address: {
        '@type': 'PostalAddress',
        streetAddress: site.contact.streetAddress,
        addressLocality: site.contact.city,
        addressRegion: site.contact.state,
        postalCode: site.contact.zipCode,
        addressCountry: 'US',
      },
      geo: {
        '@type': 'GeoCoordinates',
        latitude: site.contact.latitude,
        longitude: site.contact.longitude,
      },
    };
    jsonLdEl.textContent = JSON.stringify(schema);
  }

  // Sync dynamic FAQPage JSON-LD for Local SEO rich results
  const faqVisible =
    site.faq?.showSection &&
    site.faq.items.some((item) => item.enabled && item.question.trim() && item.answer.trim());
  let faqScript = document.getElementById('ktown-faq-jsonld') as HTMLScriptElement | null;
  if (faqVisible && site.faq) {
    if (!faqScript) {
      faqScript = document.createElement('script');
      faqScript.type = 'application/ld+json';
      faqScript.id = 'ktown-faq-jsonld';
      document.head.appendChild(faqScript);
    }
    const faqSchema = {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: site.faq.items
        .filter((i) => i.enabled && i.question.trim() && i.answer.trim())
        .map((i) => ({
          '@type': 'Question',
          name: i.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: i.answer,
          },
        })),
    };
    faqScript.textContent = JSON.stringify(faqSchema);
  } else if (faqScript) {
    faqScript.remove();
  }
}

export default function App() {
  const [routeState, setRouteState] = useState(parseLocation);
  const [site, setSite] = useState<SiteData | null>(null);
  const [loadError, setLoadError] = useState('');
  const [quotaExceeded, setQuotaExceeded] = useState(false);

  const loadSite = useCallback(async () => {
    try {
      const data = await fetchSiteData();
      setSite(data);
      setLoadError('');
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Unable to load website content.');
    }
  }, []);

  useEffect(() => {
    void loadSite();
  }, [loadSite]);

  useEffect(() => {
    const onPopState = () => setRouteState(parseLocation());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    const onQuota = () => setQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuota);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuota);
  }, []);

  useEffect(() => {
    if (site) {
      syncSeoHead(site, routeState.path);
    }
  }, [site, routeState.path]);

  const navigate = useCallback((target: AppRoute) => {
    const targetStr = String(target);
    if (window.location.pathname + window.location.search !== targetStr) {
      window.history.pushState({}, '', targetStr);
    }
    setRouteState(parseLocation());
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  if (loadError) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#f6f8fa] px-4 text-center">
        <h1 className="text-xl font-bold text-[#0b2131]">Unable to load K-Town Wholesale</h1>
        <p className="mt-2 max-w-md text-sm text-slate-600">{loadError}</p>
        <button
          type="button"
          onClick={() => void loadSite()}
          className="mt-5 rounded-lg bg-[#0077e6] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#005fc4]"
        >
          Retry
        </button>
      </div>
    );
  }

  if (!site) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white">
        <p className="text-sm font-medium text-slate-500">Loading K-Town Wholesale...</p>
      </div>
    );
  }

  return (
    <InquiryListProvider>
      <div className="flex min-h-screen flex-col bg-white text-slate-900">
        <AgeVerificationModal
          logoUrl={site.general.logoUrl}
          businessName={site.general.businessName}
          skip={routeState.path === '/ktownadmin'}
        />

        {quotaExceeded && (
          <div className="sticky top-0 z-50 border-b border-amber-200 bg-amber-50 px-4 py-2.5 text-center text-xs text-amber-900 shadow-sm md:text-sm">
            <span>
              Google Maps Platform quota reached. If you are the app owner, visit{' '}
              <a
                href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-amber-950 underline hover:text-amber-800"
              >
                maps developer site
              </a>{' '}
              for instructions to update your account.
            </span>
          </div>
        )}

        {routeState.path !== '/ktownadmin' && (
          <AnnouncementBar announcement={site.announcement} onNavigate={navigate} />
        )}

        {routeState.path !== '/ktownadmin' && (
          <Header
            currentPath={routeState.path}
            general={site.general}
            navigation={site.navigation}
            onNavigate={navigate}
          />
        )}

        <main className="flex-1">
          {routeState.path === '/' && (
            <HomePage site={site} onNavigate={navigate} />
          )}
          {routeState.path === '/categories' && (
            <CategoriesPage
              site={site}
              initialCategorySlug={routeState.catSlug}
              initialFilter={routeState.filterMode}
              onNavigate={navigate}
            />
          )}
          {routeState.path === '/services' && (
            <ServicesPage site={site} onNavigate={navigate} />
          )}
          {routeState.path === '/about' && (
            <AboutPage site={site} onNavigate={navigate} />
          )}
          {routeState.path === '/team' && (
            <TeamPage site={site} onNavigate={navigate} />
          )}
          {routeState.path === '/contact' && (
            <ContactPage
              site={site}
              prefillProduct={routeState.productRef}
              quotaExceeded={quotaExceeded}
            />
          )}
          {routeState.path === '/privacy-policy' && (
            <LegalPage site={site} docKey="privacyPolicy" onNavigate={navigate} />
          )}
          {routeState.path === '/terms' && (
            <LegalPage site={site} docKey="termsAndConditions" onNavigate={navigate} />
          )}
          {routeState.path === '/cookie-policy' && (
            <LegalPage site={site} docKey="cookiePolicy" onNavigate={navigate} />
          )}
          {routeState.path === '/ktownadmin' && (
            <AdminPage
              site={site}
              onSiteUpdated={setSite}
              onRefreshSite={loadSite}
              onNavigate={navigate}
            />
          )}
        </main>

        {routeState.path !== '/ktownadmin' && (
          <Footer site={site} onNavigate={navigate} />
        )}

        {routeState.path !== '/ktownadmin' && (
          <InquiryListDrawer onNavigate={navigate} />
        )}
      </div>
    </InquiryListProvider>
  );
}
