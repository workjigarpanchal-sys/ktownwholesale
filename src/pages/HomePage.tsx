import { useState } from 'react';
import {
  ArrowRight,
  MapPin,
  Phone,
  Mail,
  Clock,
  Truck,
  ShieldCheck,
  Award,
  CreditCard,
} from 'lucide-react';
import { CategoryVisual } from '../components/CategoryVisual.tsx';
import { HeroSlider, MiniCardSlider } from '../components/HomeSliders.tsx';
import { VideoSlider } from '../components/VideoSlider.tsx';
import { FaqSection } from '../components/FaqSection.tsx';
import { NewArrivalsSection } from '../components/NewArrivalsSection.tsx';
import { ProductQuickViewModal } from '../components/ProductQuickViewModal.tsx';
import type { SiteData, MiniSlideItem, ProductItem } from '../types.ts';
import type { AppRoute } from '../components/Header.tsx';

interface HomePageProps {
  site: SiteData;
  onNavigate: (path: AppRoute) => void;
}

export function HomePage({ site, onNavigate }: HomePageProps) {
  const { home, categories, products, contact, general } = site;
  const [selectedProduct, setSelectedProduct] = useState<ProductItem | null>(null);
  const featuredCategories = categories.filter((c) => c.featured).slice(0, 8);
  const countsByCategory: Record<string, number> = {};
  for (const product of products) {
    countsByCategory[product.categoryId] = (countsByCategory[product.categoryId] || 0) + 1;
  }

  const sliders = home.sliders;
  const visibleHeroSlides = sliders?.heroSlides.filter((s) => s.enabled) ?? [];
  const showHeroCarousel = Boolean(sliders?.showHeroSlider && visibleHeroSlides.length > 0);

  const visibleTopProductSlides = sliders?.topProductsSlides.filter((s) => s.enabled) ?? [];
  const showTopProductsCarousel = Boolean(
    sliders?.showTopProductsSlider && visibleTopProductSlides.length > 0,
  );

  const categoryMiniSlides: MiniSlideItem[] = categories.map((cat) => {
    const count = countsByCategory[cat.id] || 0;
    return {
      id: cat.id,
      title: cat.name,
      subtitle: 'Wholesale Department',
      meta: `${count} ${count === 1 ? 'item' : 'items'}`,
      imageUrl: cat.imageUrl,
      link: `/categories?cat=${cat.slug}`,
      iconKey: cat.iconKey,
      enabled: true,
    };
  });
  const showCategoriesCarousel = Boolean(
    sliders?.showCategoriesSlider && categoryMiniSlides.length > 0,
  );

  const visibleVideoSlides = sliders?.videoSlides?.filter((v) => v.enabled) ?? [];
  const showVideoCarousel = Boolean(
    sliders?.showVideoSlider && visibleVideoSlides.length > 0,
  );

  return (
    <div>
      {/* Full-width Hero Slider OR classic split hero when slider is hidden */}
      {showHeroCarousel && sliders ? (
        <HeroSlider
          slides={visibleHeroSlides}
          autoplay={sliders.heroAutoplay}
          intervalSec={sliders.heroIntervalSec}
          onNavigate={onNavigate}
        />
      ) : (
      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="flex flex-col justify-center lg:col-span-7">
              <p className="text-sm font-medium text-[#0077e6]">
                {home.heroKicker}
              </p>
              <h1 className="mt-4 max-w-2xl text-[clamp(2.25rem,4vw,3.5rem)] font-bold leading-[1.08] tracking-tight text-[#0b2131]">
                {home.heroTitle}
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
                {home.heroSubtitle}
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onNavigate('/categories')}
                  className="inline-flex min-h-[46px] shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-[#0077e6] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#005fc4]"
                >
                  {home.primaryCtaText}
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('/contact')}
                  className="inline-flex min-h-[46px] shrink-0 items-center whitespace-nowrap rounded-lg border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-[#0b2131] transition-colors hover:border-slate-400 hover:bg-slate-50"
                >
                  {home.secondaryCtaText}
                </button>
              </div>
              <p className="mt-6 text-xs text-slate-500">
                {general.inStoreOnlyLabel} &middot; 21+ Licensed Retailers Only
              </p>
            </div>

            {/* Warehouse quick-visit panel */}
            <div className="lg:col-span-5">
              <div className="flex h-full flex-col justify-between rounded-2xl bg-[#0b2131] p-7 text-white sm:p-8">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-[#38bdf8]">
                    Visit Our Warehouse
                  </p>
                  <h2 className="mt-2 text-2xl font-semibold tracking-tight text-white">
                    {contact.city}, {contact.state} Wholesale Counter
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">
                    Walk in with your valid ID and sales tax certificate to inspect stock and purchase directly at wholesale case pricing.
                  </p>

                  <dl className="mt-7 space-y-4 border-t border-white/10 pt-6 text-sm">
                    <div className="flex items-start gap-3">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#38bdf8]" />
                      <div>
                        <dt className="sr-only">Address</dt>
                        <dd className="text-slate-100">
                          {contact.streetAddress}, {contact.city}, {contact.state} {contact.zipCode}
                        </dd>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#38bdf8]" />
                      <div>
                        <dt className="sr-only">Phone</dt>
                        <dd className="tabular-nums text-slate-100">
                          <a
                            href={`tel:${contact.phone.replace(/[^+\d]/g, '')}`}
                            className="hover:text-[#38bdf8]"
                          >
                            {contact.phone}
                          </a>
                        </dd>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#38bdf8]" />
                      <div>
                        <dt className="sr-only">Email</dt>
                        <dd className="text-slate-100">
                          <a href={`mailto:${contact.email}`} className="hover:text-[#38bdf8]">
                            {contact.email}
                          </a>
                        </dd>
                      </div>
                    </div>
                    {contact.hours[0] && (
                      <div className="flex items-start gap-3">
                        <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#38bdf8]" />
                        <div>
                          <dt className="sr-only">Business Hours</dt>
                          <dd className="text-slate-200">
                            {contact.hours[0].days}: {contact.hours[0].hours}
                          </dd>
                        </div>
                      </div>
                    )}
                  </dl>
                </div>

                <div className="mt-8 border-t border-white/10 pt-5">
                  <button
                    type="button"
                    onClick={() => onNavigate('/contact')}
                    className="inline-flex items-center gap-2 text-sm font-medium text-[#38bdf8] transition-colors hover:text-white"
                  >
                    View Map &amp; Send Stock Inquiry
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      )}

      {/* Full-width 4-column service guarantees strip */}
      <section className="border-y border-slate-200 bg-[#f6f8fa]">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0 lg:divide-x lg:divide-slate-200">
            {home.highlights.map((item, idx) => {
              const GuaranteeIcons = [Truck, ShieldCheck, Award, CreditCard];
              const Icon = GuaranteeIcons[idx % GuaranteeIcons.length];
              return (
                <div
                  key={idx}
                  className="flex min-w-0 items-start gap-4 lg:px-7 first:lg:pl-0 last:lg:pr-0"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-[#0077e6]">
                    <Icon className="h-5 w-5" strokeWidth={1.75} />
                  </div>
                  <div className="min-w-0">
                    <h2 className="font-display text-base font-bold leading-snug text-[#0b2131]">
                      {item.label}
                    </h2>
                    <p className="mt-1 text-sm leading-relaxed text-slate-600">
                      {item.detail}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Top Selling Products Small Slider */}
      {showTopProductsCarousel && sliders && (
        <MiniCardSlider
          heading={sliders.topProductsHeading}
          subheading={sliders.topProductsSubheading}
          items={visibleTopProductSlides}
          autoplay={sliders.topProductsAutoplay}
          viewAllLabel="View Catalog"
          viewAllLink="/categories"
          variant="light"
          bgClass="bg-white border-b border-slate-200"
          onNavigate={onNavigate}
        />
      )}

      {/* Categories Mini Slider */}
      {showCategoriesCarousel && sliders && (
        <MiniCardSlider
          heading={sliders.categoriesSliderHeading}
          subheading={sliders.categoriesSliderSubheading}
          items={categoryMiniSlides}
          autoplay={sliders.categoriesSliderAutoplay}
          viewAllLabel="All Departments"
          viewAllLink="/categories"
          variant="navy"
          bgClass="bg-[#f6f8fa] border-b border-slate-200"
          onNavigate={onNavigate}
        />
      )}

      {/* Full-Width Compact Auto-Sliding Video Showcase */}
      {showVideoCarousel && sliders && (
        <VideoSlider
          heading={sliders.videoSliderHeading}
          subheading={sliders.videoSliderSubheading}
          slides={visibleVideoSlides}
          autoplay={sliders.videoSliderAutoplay}
          intervalSec={sliders.videoSliderIntervalSec}
        />
      )}

      {/* Featured Categories Grid */}
      <section className="bg-white py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <h2 className="text-3xl font-bold tracking-tight text-[#0b2131]">
                {home.featuredCategoriesHeading}
              </h2>
              <p className="mt-2.5 text-base leading-relaxed text-slate-600">
                {home.featuredCategoriesSubheading}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/categories')}
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-sm font-semibold text-[#0077e6] transition-colors hover:text-[#005fc4]"
            >
              View All Categories
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featuredCategories.map((cat) => {
              const count = countsByCategory[cat.id] || 0;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => onNavigate(`/categories?cat=${cat.slug}` as AppRoute)}
                  className="group flex h-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-white text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0077e6]/40 hover:shadow-md"
                >
                  <CategoryVisual
                    imageUrl={cat.imageUrl}
                    iconKey={cat.iconKey}
                    title={cat.name}
                    subtitle={count > 0 ? `${count} listed ${count === 1 ? 'line' : 'lines'}` : 'In-store stock'}
                    variant="navy"
                    className="aspect-[4/3] w-full"
                  />
                  <div className="flex flex-1 flex-col p-5">
                    <h3 className="text-base font-semibold text-[#0b2131] group-hover:text-[#0077e6]">
                      {cat.name}
                    </h3>
                    <p className="mt-1.5 flex-1 text-sm leading-relaxed text-slate-600">
                      {cat.shortDescription}
                    </p>
                    <p className="mt-4 text-xs text-slate-500">
                      In-Store Pickup <span aria-hidden="true">&middot;</span>{' '}
                      <span className="tabular-nums">{count}</span>{' '}
                      {count === 1 ? 'item' : 'items'}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Dynamic New Arrivals & Featured Restocks */}
      <NewArrivalsSection
        site={site}
        onSelectProduct={setSelectedProduct}
        onNavigate={onNavigate}
      />

      {/* Why choose K-Town Wholesale — clean editorial rows */}
      <section className="border-t border-slate-200 bg-[#f6f8fa] py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <h2 className="text-3xl font-bold tracking-tight text-[#0b2131]">
                {home.whyChooseHeading}
              </h2>
              <p className="mt-3 max-w-md text-base leading-relaxed text-slate-600">
                {home.whyChooseSubheading}
              </p>
              <button
                type="button"
                onClick={() => onNavigate('/services')}
                className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0077e6] transition-colors hover:text-[#005fc4]"
              >
                Explore Wholesale Services
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            <div className="divide-y divide-slate-200 border-y border-slate-200 lg:col-span-7">
              {home.whyChoosePoints.map((point) => (
                <div key={point.number} className="grid gap-3 py-6 sm:grid-cols-12">
                  <span className="font-mono text-sm font-medium tabular-nums text-[#0077e6] sm:col-span-2">
                    {point.number}.
                  </span>
                  <div className="sm:col-span-10">
                    <h3 className="text-lg font-semibold text-[#0b2131]">
                      {point.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                      {point.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Frequently Asked Questions (controlled by Admin FAQ show/hide) */}
      <FaqSection faq={site.faq} />

      {/* Bottom CTA band */}
      <section className="bg-white py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-6 rounded-2xl bg-[#0b2131] px-7 py-12 text-white sm:px-12 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                {home.ctaHeading}
              </h2>
              <p className="mt-2.5 text-base leading-relaxed text-slate-300">
                {home.ctaSubheading}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/contact')}
              className="inline-flex min-h-[46px] shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-[#0077e6] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#00a6fb]"
            >
              {home.ctaButtonText}
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      <ProductQuickViewModal
        product={selectedProduct}
        category={selectedProduct ? categories.find((c) => c.id === selectedProduct.categoryId) : undefined}
        onClose={() => setSelectedProduct(null)}
        onNavigate={onNavigate}
      />
    </div>
  );
}
