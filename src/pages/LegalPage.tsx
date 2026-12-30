import { Mail, Phone, MapPin, ShieldCheck } from 'lucide-react';
import type { SiteData, LegalDocument } from '../types.ts';
import type { AppRoute } from '../components/Header.tsx';

export type LegalDocKey = 'privacyPolicy' | 'termsAndConditions' | 'cookiePolicy';

interface LegalPageProps {
  site: SiteData;
  docKey: LegalDocKey;
  onNavigate: (path: AppRoute) => void;
}

const DOC_TABS: { key: LegalDocKey; label: string; route: AppRoute }[] = [
  { key: 'privacyPolicy', label: 'Privacy Policy', route: '/privacy-policy' },
  { key: 'termsAndConditions', label: 'Terms & Conditions', route: '/terms' },
  { key: 'cookiePolicy', label: 'Cookie Policy', route: '/cookie-policy' },
];

export function LegalPage({ site, docKey, onNavigate }: LegalPageProps) {
  const { contact, general, legal } = site;
  const doc: LegalDocument | undefined = legal?.[docKey];

  if (!doc) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-[#0b2131]">Policy Not Available</h1>
        <p className="mt-2 text-sm text-slate-600">
          This policy document is currently being updated. Please contact our Knoxville warehouse for details.
        </p>
      </div>
    );
  }

  const fullAddress = `${contact.streetAddress}, ${contact.city}, ${contact.state} ${contact.zipCode}`;

  return (
    <div className="bg-white">
      {/* Header band */}
      <section className="border-b border-slate-200 bg-[#f6f8fa] py-12 lg:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-2 text-sm font-medium text-[#0077e6]">
            <ShieldCheck className="h-4 w-4" />
            <span>Legal &amp; Compliance</span>
          </div>
          <h1 className="mt-2 max-w-3xl font-display text-3xl font-bold tracking-tight text-[#0b2131] sm:text-4xl">
            {doc.title}
          </h1>
          {doc.subtitle && (
            <p className="mt-3 max-w-2xl text-base leading-relaxed text-slate-600">
              {doc.subtitle}
            </p>
          )}
          <p className="mt-4 text-xs text-slate-500">
            Last updated: <span className="font-medium text-slate-700">{doc.lastUpdated}</span>
            <span className="mx-2" aria-hidden="true">&middot;</span>
            {general.businessName}
          </p>

          {/* Document switcher */}
          <div className="mt-6 flex flex-wrap gap-2" role="tablist" aria-label="Legal documents">
            {DOC_TABS.map((tab) => {
              const active = tab.key === docKey;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onNavigate(tab.route)}
                  className={`rounded-lg border px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                    active
                      ? 'border-[#0b2131] bg-[#0b2131] text-white'
                      : 'border-slate-300 bg-white text-slate-700 hover:border-[#0077e6] hover:text-[#0077e6]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Main legal document */}
      <section className="py-12 lg:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12">
            {/* Table of contents sidebar */}
            {doc.sections.length > 0 && (
              <aside className="lg:col-span-3">
                <div className="rounded-xl border border-slate-200 bg-[#f6f8fa] p-5 lg:sticky lg:top-24">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    On This Page
                  </p>
                  <nav className="mt-3 space-y-2" aria-label="Policy sections">
                    {doc.sections.map((section) => (
                      <a
                        key={section.id}
                        href={`#${section.id}`}
                        className="block text-sm leading-snug text-slate-600 transition-colors hover:text-[#0077e6]"
                      >
                        {section.heading}
                      </a>
                    ))}
                  </nav>
                </div>
              </aside>
            )}

            {/* Policy sections */}
            <div className="space-y-8 lg:col-span-9">
              {doc.sections.map((section) => (
                <article
                  key={section.id}
                  id={section.id}
                  className="scroll-mt-24 border-b border-slate-200 pb-8 last:border-b-0"
                >
                  <h2 className="font-display text-xl font-bold tracking-tight text-[#0b2131]">
                    {section.heading}
                  </h2>
                  <div className="mt-3 space-y-3 text-sm leading-relaxed text-slate-600 whitespace-pre-line sm:text-base">
                    {section.body}
                  </div>
                </article>
              ))}

              {/* Warehouse legal contact footer card */}
              <div className="rounded-2xl bg-[#0b2131] p-6 text-white sm:p-8">
                <h2 className="font-display text-lg font-semibold text-white">
                  Questions About This Policy?
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
                  Reach out to the {general.businessName} team directly for any privacy, compliance, or wholesale policy inquiries.
                </p>
                <div className="mt-5 grid gap-4 text-sm sm:grid-cols-3">
                  <div className="flex items-start gap-2.5">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#38bdf8]" />
                    <span className="text-slate-200">{fullAddress}</span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#38bdf8]" />
                    <a
                      href={`tel:${contact.phone.replace(/[^+\d]/g, '')}`}
                      className="tabular-nums text-slate-200 hover:text-[#38bdf8]"
                    >
                      {contact.phone}
                    </a>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#38bdf8]" />
                    <a
                      href={`mailto:${contact.email}`}
                      className="break-all text-slate-200 hover:text-[#38bdf8]"
                    >
                      {contact.email}
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
