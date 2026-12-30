import { ArrowRight, Check } from 'lucide-react';
import type { SiteData } from '../types.ts';
import type { AppRoute } from '../components/Header.tsx';

interface ServicesPageProps {
  site: SiteData;
  onNavigate: (path: AppRoute) => void;
}

export function ServicesPage({ site, onNavigate }: ServicesPageProps) {
  const { services } = site;

  return (
    <div className="bg-white">
      {/* Header */}
      <section className="border-b border-slate-200 bg-[#f6f8fa] py-12 lg:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-sm font-medium text-[#0077e6]">What We Offer</p>
          <h1 className="mt-2 max-w-2xl text-3xl font-bold tracking-tight text-[#0b2131] sm:text-4xl">
            {services.heroHeading}
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-slate-600">
            {services.heroSubheading}
          </p>
        </div>
      </section>

      {/* Services list — clean 2-column grid with hairline separation */}
      <section className="py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 md:grid-cols-2">
            {services.items.map((service) => (
              <article
                key={service.id}
                className="flex flex-col rounded-xl border border-slate-200 bg-white p-7 transition-colors hover:border-slate-300"
              >
                <div className="flex items-center justify-between gap-4">
                  <span className="font-mono text-sm font-medium tabular-nums text-[#0077e6]">
                    {service.number}.
                  </span>
                  {service.highlight && (
                    <span className="text-xs font-medium text-slate-500">
                      {service.highlight}
                    </span>
                  )}
                </div>
                <h2 className="mt-3 text-xl font-semibold text-[#0b2131]">
                  {service.title}
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                  {service.description}
                </p>

                {service.details.length > 0 && (
                  <ul className="mt-5 space-y-2.5 border-t border-slate-100 pt-5 text-sm text-slate-700">
                    {service.details.map((detail, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#0077e6]" />
                        <span>{detail}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </article>
            ))}
          </div>

          {services.bottomNote && (
            <p className="mt-10 text-center text-sm text-slate-600">
              {services.bottomNote}
            </p>
          )}
        </div>
      </section>

      {/* Purchasing Process */}
      <section className="border-t border-slate-200 bg-[#0b2131] py-16 text-white lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="text-3xl font-bold tracking-tight">
              {services.processHeading}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-slate-300">
              {services.processSubheading}
            </p>
          </div>

          <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {services.processSteps.map((step) => (
              <div key={step.number} className="border-t border-white/15 pt-6">
                <p className="font-mono text-sm font-medium tabular-nums text-[#38bdf8]">
                  {step.number}.
                </p>
                <h3 className="mt-3 text-lg font-semibold text-white">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">
                  {step.description}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-12 flex flex-wrap gap-4">
            <button
              type="button"
              onClick={() => onNavigate('/contact')}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#0077e6] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#00a6fb]"
            >
              Contact Warehouse Team
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/categories')}
              className="inline-flex min-h-[44px] items-center rounded-lg border border-white/25 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/10"
            >
              Browse Departments
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
