import { ArrowRight, MapPin } from 'lucide-react';
import type { SiteData } from '../types.ts';
import type { AppRoute } from '../components/Header.tsx';

interface AboutPageProps {
  site: SiteData;
  onNavigate: (path: AppRoute) => void;
}

export function AboutPage({ site, onNavigate }: AboutPageProps) {
  const { about, general } = site;

  return (
    <div className="bg-white">
      {/* Header */}
      <section className="border-b border-slate-200 bg-[#f6f8fa] py-12 lg:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-sm font-medium text-[#0077e6]">About {general.businessName}</p>
          <h1 className="mt-2 max-w-2xl text-3xl font-bold tracking-tight text-[#0b2131] sm:text-4xl">
            {about.heroHeading}
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-slate-600">
            {about.heroSubheading}
          </p>
        </div>
      </section>

      {/* Company Story */}
      <section className="py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <h2 className="text-2xl font-bold tracking-tight text-[#0b2131] sm:text-3xl">
                {about.storyTitle}
              </h2>
              <div className="mt-6 space-y-4 text-base leading-relaxed text-slate-600">
                {about.storyParagraphs.map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
              </div>
            </div>

            <div className="space-y-6 lg:col-span-5">
              <div className="rounded-xl border border-slate-200 bg-[#f6f8fa] p-6">
                <h3 className="text-sm font-semibold uppercase tracking-wider text-[#0077e6]">
                  {about.missionTitle}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-700">
                  {about.missionText}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-[#f6f8fa] p-6">
                <h3 className="text-sm font-semibold uppercase tracking-wider text-[#0077e6]">
                  {about.visionTitle}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-700">
                  {about.visionText}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="border-y border-slate-200 bg-[#f6f8fa] py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold tracking-tight text-[#0b2131] sm:text-3xl">
            {about.valuesHeading}
          </h2>
          <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {about.values.map((val, idx) => (
              <div key={idx} className="border-t border-slate-300 pt-5">
                <h3 className="text-base font-semibold text-[#0b2131]">
                  {val.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {val.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Compliance & Service Region */}
      <section className="py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <div className="rounded-xl bg-[#0b2131] p-7 text-white sm:p-8">
                <h2 className="text-xl font-semibold text-white">
                  {about.complianceTitle}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-300">
                  {about.complianceText}
                </p>
              </div>
            </div>

            <div className="flex flex-col justify-center lg:col-span-6">
              <h2 className="text-2xl font-bold tracking-tight text-[#0b2131]">
                {about.coverageHeading}
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                Retail buyers regularly visit our warehouse from across Tennessee and neighboring corridors:
              </p>
              <ul className="mt-5 grid grid-cols-1 gap-x-6 gap-y-2.5 text-sm text-slate-700 sm:grid-cols-2">
                {about.coverageAreas.map((area, idx) => (
                  <li key={idx} className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 shrink-0 text-[#0077e6]" />
                    <span>{area}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-8">
                <button
                  type="button"
                  onClick={() => onNavigate('/contact')}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#0077e6] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#005fc4]"
                >
                  Plan Your Store Visit
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
