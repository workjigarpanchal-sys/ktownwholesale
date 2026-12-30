import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';
import { CategoryVisual } from './CategoryVisual.tsx';
import type { HeroSlide, MiniSlideItem } from '../types.ts';
import type { AppRoute } from './Header.tsx';

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

interface HeroSliderProps {
  slides: HeroSlide[];
  autoplay: boolean;
  intervalSec: number;
  onNavigate: (path: AppRoute) => void;
}

export function HeroSlider({
  slides,
  autoplay,
  intervalSec,
  onNavigate,
}: HeroSliderProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const safeIndex = activeIndex >= slides.length ? 0 : activeIndex;

  useEffect(() => {
    if (!autoplay || paused || slides.length <= 1 || prefersReducedMotion()) {
      return;
    }
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, Math.max(3, intervalSec) * 1000);
    return () => window.clearInterval(timer);
  }, [autoplay, paused, slides.length, intervalSec]);

  if (slides.length === 0) return null;

  const goPrev = () => setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length);
  const goNext = () => setActiveIndex((prev) => (prev + 1) % slides.length);

  return (
    <section
      className="relative w-full overflow-hidden bg-[#0b2131]"
      aria-label="Featured promotions"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') goPrev();
        if (e.key === 'ArrowRight') goNext();
      }}
      tabIndex={0}
    >
      <div className="relative min-h-[440px] w-full sm:min-h-[500px] lg:min-h-[560px]">
        {slides.map((slide, idx) => {
          const isActive = idx === safeIndex;
          const showPhoto = Boolean(slide.imageUrl && !failedImages[slide.id]);

          return (
            <div
              key={slide.id}
              aria-hidden={!isActive}
              className={`absolute inset-0 flex items-center transition-opacity duration-500 ${
                isActive ? 'z-10 opacity-100' : 'pointer-events-none z-0 opacity-0'
              }`}
            >
              {/* Slide backdrop: uploaded full-bleed photo with measured scrim OR architectural navy grid */}
              {showPhoto ? (
                <>
                  <img
                    src={slide.imageUrl}
                    alt={slide.title}
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setFailedImages((prev) => ({ ...prev, [slide.id]: true }))
                    }
                    className="h-full w-full object-cover"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-r from-[#071722]/90 via-[#0b2131]/70 to-[#0b2131]/25"
                  />
                </>
              ) : (
                <div aria-hidden="true" className="absolute inset-0 bg-[#0b2131]">
                  <svg
                    className="h-full w-full opacity-[0.1]"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <defs>
                      <pattern
                        id={`hero-grid-${idx}`}
                        width="44"
                        height="44"
                        patternUnits="userSpaceOnUse"
                      >
                        <path
                          d="M 44 0 L 0 0 0 44"
                          fill="none"
                          stroke="#00a6fb"
                          strokeWidth="0.75"
                        />
                      </pattern>
                    </defs>
                    <rect width="100%" height="100%" fill={`url(#hero-grid-${idx})`} />
                  </svg>
                  <div className="absolute -right-24 -top-24 h-96 w-96 rotate-12 rounded-3xl bg-[#0077e6]/20" />
                  <div className="absolute bottom-0 right-1/4 h-40 w-80 bg-gradient-to-t from-[#00a6fb]/15 to-transparent" />
                </div>
              )}

              {/* Content container */}
              <div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
                <div className="max-w-2xl">
                  {slide.kicker && (
                    <p className="text-sm font-medium text-[#38bdf8]">
                      {slide.kicker}
                    </p>
                  )}
                  <h1 className="mt-3 font-display text-[clamp(2rem,4.2vw,3.5rem)] font-bold leading-[1.08] tracking-tight text-white">
                    {slide.title}
                  </h1>
                  {slide.subtitle && (
                    <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-200 sm:text-lg">
                      {slide.subtitle}
                    </p>
                  )}
                  <div className="mt-8 flex flex-wrap items-center gap-4">
                    {slide.ctaText && (
                      <button
                        type="button"
                        onClick={() => onNavigate((slide.ctaLink || '/categories') as AppRoute)}
                        className="inline-flex min-h-[46px] items-center gap-2 whitespace-nowrap rounded-lg bg-[#0077e6] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#00a6fb]"
                      >
                        {slide.ctaText}
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onNavigate('/contact')}
                      className="inline-flex min-h-[46px] items-center whitespace-nowrap rounded-lg border border-white/30 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur-xs transition-colors hover:bg-white/20"
                    >
                      Contact &amp; Location
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        {/* Slider controls */}
        {slides.length > 1 && (
          <>
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous slide"
              className="absolute left-3 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-[#0b2131]/65 text-white backdrop-blur-xs transition-colors hover:bg-[#0077e6] sm:left-5"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next slide"
              className="absolute right-3 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-[#0b2131]/65 text-white backdrop-blur-xs transition-colors hover:bg-[#0077e6] sm:right-5"
            >
              <ChevronRight className="h-5 w-5" />
            </button>

            <div className="absolute bottom-5 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2">
              {slides.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`Go to slide ${idx + 1}`}
                  aria-current={idx === safeIndex ? 'true' : undefined}
                  className={`h-2 rounded-full transition-all ${
                    idx === safeIndex
                      ? 'w-7 bg-[#00a6fb]'
                      : 'w-2 bg-white/45 hover:bg-white/75'
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}

interface MiniCardSliderProps {
  heading: string;
  subheading?: string;
  items: MiniSlideItem[];
  autoplay?: boolean;
  viewAllLabel?: string;
  viewAllLink?: AppRoute;
  variant?: 'navy' | 'light';
  bgClass?: string;
  onNavigate: (path: AppRoute) => void;
}

export function MiniCardSlider({
  heading,
  subheading,
  items,
  autoplay = false,
  viewAllLabel,
  viewAllLink,
  variant = 'light',
  bgClass = 'bg-white',
  onNavigate,
}: MiniCardSliderProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [paused, setPaused] = useState(false);

  const scrollByAmount = (direction: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    const step = Math.max(240, Math.round(el.clientWidth * 0.72));
    if (direction === 1 && el.scrollLeft + el.clientWidth >= el.scrollWidth - 8) {
      el.scrollTo({ left: 0, behavior: 'smooth' });
    } else {
      el.scrollBy({ left: direction * step, behavior: 'smooth' });
    }
  };

  useEffect(() => {
    if (!autoplay || paused || items.length <= 2 || prefersReducedMotion()) {
      return;
    }
    const timer = window.setInterval(() => {
      scrollByAmount(1);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [autoplay, paused, items.length]);

  if (items.length === 0) return null;

  return (
    <section
      className={`${bgClass} py-14 lg:py-16`}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold tracking-tight text-[#0b2131] sm:text-3xl">
              {heading}
            </h2>
            {subheading && (
              <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
                {subheading}
              </p>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-3">
            {viewAllLabel && viewAllLink && (
              <button
                type="button"
                onClick={() => onNavigate(viewAllLink)}
                className="mr-1 inline-flex items-center gap-1 whitespace-nowrap text-sm font-semibold text-[#0077e6] hover:text-[#005fc4]"
              >
                {viewAllLabel}
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => scrollByAmount(-1)}
                aria-label={`Scroll ${heading} left`}
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-[#0b2131] transition-colors hover:border-[#0077e6] hover:text-[#0077e6]"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollByAmount(1)}
                aria-label={`Scroll ${heading} right`}
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-[#0b2131] transition-colors hover:border-[#0077e6] hover:text-[#0077e6]"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        <div
          ref={trackRef}
          className="mt-7 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-3 [scrollbar-width:thin]"
        >
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate((item.link || '/categories') as AppRoute)}
              className="group flex w-[220px] shrink-0 snap-start flex-col overflow-hidden rounded-xl border border-slate-200 bg-white text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0077e6]/50 hover:shadow-sm sm:w-[245px]"
            >
              <CategoryVisual
                imageUrl={item.imageUrl}
                iconKey={item.iconKey}
                title={item.title}
                variant={variant}
                className="aspect-[4/3] w-full"
              />
              <div className="flex flex-1 flex-col p-3.5">
                {item.subtitle && (
                  <p className="truncate text-xs text-slate-500">{item.subtitle}</p>
                )}
                <h3 className="mt-1 line-clamp-2 text-sm font-semibold leading-snug text-[#0b2131] group-hover:text-[#0077e6]">
                  {item.title}
                </h3>
                {item.meta && (
                  <p className="mt-2 text-xs tabular-nums text-slate-500">
                    {item.meta}
                  </p>
                )}
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
