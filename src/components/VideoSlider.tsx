import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Pause,
  Play,
  X,
  Film,
} from 'lucide-react';
import type { VideoSlideItem } from '../types.ts';

type ParsedVideoSource =
  | { kind: 'direct'; src: string }
  | { kind: 'youtube'; embedUrl: string; thumbUrl: string }
  | { kind: 'vimeo'; embedUrl: string }
  | { kind: 'empty' };

function isSafeMediaUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/uploads/') || trimmed.startsWith('/assets/')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function parseVideoSource(rawUrl: string): ParsedVideoSource {
  const trimmed = rawUrl.trim();
  if (!trimmed || !isSafeMediaUrl(trimmed)) return { kind: 'empty' };

  if (trimmed.startsWith('/uploads/')) {
    return { kind: 'direct', src: trimmed };
  }

  try {
    const url = new URL(trimmed);
    const host = url.hostname.toLowerCase().replace(/^www\./, '');

    // YouTube watch, youtu.be, shorts, embed
    if (host === 'youtu.be') {
      const id = url.pathname.split('/').filter(Boolean)[0] || '';
      if (/^[a-zA-Z0-9_-]{11}$/.test(id)) {
        return {
          kind: 'youtube',
          embedUrl: `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`,
          thumbUrl: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
        };
      }
    }
    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
      let id = '';
      if (url.pathname === '/watch') {
        id = url.searchParams.get('v') || '';
      } else {
        const parts = url.pathname.split('/').filter(Boolean);
        if (parts[0] === 'embed' || parts[0] === 'shorts' || parts[0] === 'live') {
          id = parts[1] || '';
        }
      }
      if (/^[a-zA-Z0-9_-]{11}$/.test(id)) {
        return {
          kind: 'youtube',
          embedUrl: `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`,
          thumbUrl: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
        };
      }
    }

    // Vimeo
    if (host === 'vimeo.com' || host === 'player.vimeo.com') {
      const parts = url.pathname.split('/').filter(Boolean);
      const id = parts[parts.length - 1] || '';
      if (/^\d{6,12}$/.test(id)) {
        return {
          kind: 'vimeo',
          embedUrl: `https://player.vimeo.com/video/${id}?autoplay=1`,
        };
      }
    }

    return { kind: 'direct', src: trimmed };
  } catch {
    return { kind: 'empty' };
  }
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

interface VideoSliderProps {
  heading: string;
  subheading?: string;
  slides: VideoSlideItem[];
  autoplay: boolean;
  intervalSec: number;
}

export function VideoSlider({
  heading,
  subheading,
  slides,
  autoplay,
  intervalSec,
}: VideoSliderProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const modalVideoRef = useRef<HTMLVideoElement | null>(null);
  const [hovered, setHovered] = useState(false);
  const [manualPaused, setManualPaused] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [fullscreenIdx, setFullscreenIdx] = useState<number | null>(null);
  const [failedThumbs, setFailedThumbs] = useState<Record<string, boolean>>({});

  const safeIntervalMs = Math.min(20, Math.max(3, intervalSec || 6)) * 1000;

  const scrollToSlide = useCallback(
    (index: number) => {
      const track = trackRef.current;
      if (!track || slides.length === 0) return;
      const clamped = ((index % slides.length) + slides.length) % slides.length;
      const cards = track.querySelectorAll<HTMLElement>('[data-video-card]');
      const target = cards[clamped];
      if (target) {
        const left = target.offsetLeft - track.offsetLeft;
        track.scrollTo({ left, behavior: 'smooth' });
      }
      setActiveIndex(clamped);
    },
    [slides.length],
  );

  const stepSlide = useCallback(
    (dir: -1 | 1) => {
      scrollToSlide(activeIndex + dir);
    },
    [activeIndex, scrollToSlide],
  );

  // Automatic horizontal sliding when enabled and modal is closed
  useEffect(() => {
    if (
      !autoplay ||
      manualPaused ||
      hovered ||
      fullscreenIdx !== null ||
      slides.length <= 1 ||
      prefersReducedMotion()
    ) {
      return;
    }
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => {
        const next = (prev + 1) % slides.length;
        const track = trackRef.current;
        if (track) {
          const cards = track.querySelectorAll<HTMLElement>('[data-video-card]');
          const target = cards[next];
          if (target) {
            const left = target.offsetLeft - track.offsetLeft;
            track.scrollTo({ left, behavior: 'smooth' });
          }
        }
        return next;
      });
    }, safeIntervalMs);
    return () => window.clearInterval(timer);
  }, [autoplay, manualPaused, hovered, fullscreenIdx, slides.length, safeIntervalMs]);

  // Body scroll lock & keyboard controls inside full-page video modal
  useEffect(() => {
    if (fullscreenIdx === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setFullscreenIdx(null);
      } else if (e.key === 'ArrowRight' && slides.length > 1) {
        setFullscreenIdx((prev) => (prev === null ? null : (prev + 1) % slides.length));
      } else if (e.key === 'ArrowLeft' && slides.length > 1) {
        setFullscreenIdx((prev) =>
          prev === null ? null : (prev - 1 + slides.length) % slides.length,
        );
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [fullscreenIdx, slides.length]);

  if (slides.length === 0) return null;

  const activeModalSlide = fullscreenIdx !== null ? slides[fullscreenIdx] : null;
  const activeModalSource = activeModalSlide
    ? parseVideoSource(activeModalSlide.videoUrl)
    : null;

  const triggerNativeFullscreen = () => {
    const el = modalVideoRef.current;
    if (el && typeof el.requestFullscreen === 'function') {
      el.requestFullscreen().catch(() => {
        // Fallback: modal already occupies full viewport
      });
    }
  };

  return (
    <>
      <section
        className="relative w-full overflow-hidden border-y border-white/10 bg-[#0b2131] py-10 text-white lg:py-12"
        aria-label={heading || 'Video Showcase'}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        {/* Subtle architectural backdrop accent */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(0,166,251,0.14),transparent_55%)]"
        />

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <p className="text-xs font-medium uppercase tracking-wider text-[#38bdf8]">
                Video Showcase
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
                {heading}
              </h2>
              {subheading && (
                <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
                  {subheading}
                </p>
              )}
            </div>

            <div className="flex shrink-0 items-center gap-2">
              {autoplay && slides.length > 1 && (
                <button
                  type="button"
                  onClick={() => setManualPaused((p) => !p)}
                  aria-label={manualPaused ? 'Resume auto-slide' : 'Pause auto-slide'}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/20 bg-white/5 px-3 text-xs font-medium text-slate-200 transition-colors hover:border-[#38bdf8] hover:text-white"
                >
                  {manualPaused ? (
                    <>
                      <Play className="h-3.5 w-3.5" />
                      Play
                    </>
                  ) : (
                    <>
                      <Pause className="h-3.5 w-3.5" />
                      Pause
                    </>
                  )}
                </button>
              )}
              {slides.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => stepSlide(-1)}
                    aria-label="Previous video"
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/20 bg-white/5 text-white transition-colors hover:border-[#38bdf8] hover:bg-[#0077e6]"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => stepSlide(1)}
                    aria-label="Next video"
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/20 bg-white/5 text-white transition-colors hover:border-[#38bdf8] hover:bg-[#0077e6]"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Full-width small-height auto-sliding video track */}
        <div className="relative z-10 mt-6 w-full px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-[1600px]">
            <div
              ref={trackRef}
              className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 [scrollbar-width:thin]"
            >
              {slides.map((slide, idx) => {
                const source = parseVideoSource(slide.videoUrl);
                const customThumb =
                  slide.thumbnailUrl && isSafeMediaUrl(slide.thumbnailUrl) && !failedThumbs[slide.id]
                    ? slide.thumbnailUrl
                    : '';
                const ytThumb =
                  source.kind === 'youtube' && !failedThumbs[`yt-${slide.id}`]
                    ? source.thumbUrl
                    : '';
                const previewImage = customThumb || ytThumb;

                return (
                  <article
                    key={slide.id}
                    data-video-card
                    className="group relative flex w-[285px] shrink-0 snap-start flex-col overflow-hidden rounded-xl border border-white/15 bg-[#071722] transition-all duration-200 hover:border-[#38bdf8]/70 sm:w-[340px] lg:w-[380px]"
                  >
                    {/* Compact 16:9 video preview stage */}
                    <div className="relative aspect-video w-full overflow-hidden bg-[#071722]">
                      {source.kind === 'direct' ? (
                        <video
                          src={source.src}
                          poster={customThumb || undefined}
                          muted
                          loop
                          playsInline
                          autoPlay={!prefersReducedMotion()}
                          preload="metadata"
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                        />
                      ) : previewImage ? (
                        <img
                          src={previewImage}
                          alt={slide.title}
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setFailedThumbs((prev) => ({
                              ...prev,
                              [customThumb ? slide.id : `yt-${slide.id}`]: true,
                            }))
                          }
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                        />
                      ) : (
                        <div className="relative flex h-full w-full flex-col items-center justify-center bg-[#0d273a] px-4 text-center">
                          <svg
                            aria-hidden="true"
                            className="absolute inset-0 h-full w-full opacity-[0.12]"
                            xmlns="http://www.w3.org/2000/svg"
                          >
                            <defs>
                              <pattern
                                id={`vgrid-${idx}`}
                                width="28"
                                height="28"
                                patternUnits="userSpaceOnUse"
                              >
                                <path
                                  d="M 28 0 L 0 0 0 28"
                                  fill="none"
                                  stroke="#38bdf8"
                                  strokeWidth="0.75"
                                />
                              </pattern>
                            </defs>
                            <rect width="100%" height="100%" fill={`url(#vgrid-${idx})`} />
                          </svg>
                          <Film className="relative z-10 h-7 w-7 text-[#38bdf8]/80" />
                          <span className="relative z-10 mt-2 text-xs text-slate-300">
                            {source.kind === 'empty'
                              ? 'Add video in Admin Sliders'
                              : 'Tap to watch video'}
                          </span>
                        </div>
                      )}

                      {/* Contrast scrim */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#071722]/90 via-[#071722]/25 to-transparent"
                      />

                      {/* Clickable center play overlay */}
                      <button
                        type="button"
                        onClick={() => setFullscreenIdx(idx)}
                        aria-label={`Watch ${slide.title} in full screen`}
                        className="absolute inset-0 z-10 flex items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#38bdf8]"
                      >
                        <span className="flex h-12 w-12 items-center justify-center rounded-full border border-white/40 bg-[#0b2131]/75 text-white shadow-lg backdrop-blur-xs transition-all duration-200 group-hover:scale-110 group-hover:border-[#38bdf8] group-hover:bg-[#0077e6]">
                          <Play className="ml-0.5 h-5 w-5 fill-current" />
                        </span>
                      </button>

                      {/* Explicit Full Screen button */}
                      <button
                        type="button"
                        onClick={() => setFullscreenIdx(idx)}
                        aria-label={`Open ${slide.title} full screen`}
                        className="absolute right-2.5 top-2.5 z-20 inline-flex items-center gap-1 rounded-md border border-white/25 bg-[#071722]/75 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-xs transition-colors hover:border-[#38bdf8] hover:bg-[#0077e6]"
                      >
                        <Maximize2 className="h-3 w-3" />
                        Full Screen
                      </button>
                    </div>

                    {/* Compact caption footer */}
                    <button
                      type="button"
                      onClick={() => setFullscreenIdx(idx)}
                      className="flex flex-1 flex-col justify-center px-4 py-3 text-left transition-colors hover:bg-white/[0.03]"
                    >
                      <h3 className="truncate font-display text-sm font-semibold text-white group-hover:text-[#38bdf8]">
                        {slide.title}
                      </h3>
                      {slide.subtitle && (
                        <p className="mt-0.5 truncate text-xs text-slate-400">
                          {slide.subtitle}
                        </p>
                      )}
                    </button>
                  </article>
                );
              })}
            </div>

            {/* Slide position indicator dots */}
            {slides.length > 1 && (
              <div className="mt-4 flex items-center justify-center gap-2">
                {slides.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => scrollToSlide(idx)}
                    aria-label={`Jump to video ${idx + 1}: ${s.title}`}
                    aria-current={idx === activeIndex ? 'true' : undefined}
                    className={`h-1.5 rounded-full transition-all ${
                      idx === activeIndex
                        ? 'w-7 bg-[#00a6fb]'
                        : 'w-2 bg-white/30 hover:bg-white/60'
                    }`}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Full-Page Video Lightbox Modal */}
      {fullscreenIdx !== null && activeModalSlide && activeModalSource && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeModalSlide.title}
          className="fixed inset-0 z-[90] flex flex-col bg-[#071722]/96 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) setFullscreenIdx(null);
          }}
        >
          {/* Modal Top Bar */}
          <div className="flex items-center justify-between gap-4 border-b border-white/10 px-4 py-3 sm:px-6">
            <div className="min-w-0">
              <p className="font-mono text-xs tabular-nums text-[#38bdf8]">
                Video {fullscreenIdx + 1} of {slides.length}
              </p>
              <h3 className="truncate font-display text-base font-semibold text-white sm:text-lg">
                {activeModalSlide.title}
              </h3>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              {activeModalSource.kind === 'direct' && (
                <button
                  type="button"
                  onClick={triggerNativeFullscreen}
                  className="hidden items-center gap-1.5 rounded-lg border border-white/20 bg-white/5 px-3 py-2 text-xs font-medium text-white transition-colors hover:border-[#38bdf8] hover:bg-[#0077e6] sm:inline-flex"
                >
                  <Maximize2 className="h-3.5 w-3.5" />
                  Native Fullscreen
                </button>
              )}
              <button
                type="button"
                onClick={() => setFullscreenIdx(null)}
                aria-label="Close full screen video"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/20 bg-white/5 text-white transition-colors hover:border-white/40 hover:bg-white/15"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Modal Stage */}
          <div
            className="relative flex flex-1 items-center justify-center px-4 py-5 sm:px-14"
            onClick={(e) => {
              if (e.target === e.currentTarget) setFullscreenIdx(null);
            }}
          >
            {slides.length > 1 && (
              <button
                type="button"
                onClick={() =>
                  setFullscreenIdx((prev) =>
                    prev === null ? null : (prev - 1 + slides.length) % slides.length,
                  )
                }
                aria-label="Previous video"
                className="absolute left-3 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-[#0b2131]/80 text-white transition-colors hover:bg-[#0077e6] sm:left-5"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
            )}

            <div className="aspect-video w-full max-w-6xl overflow-hidden rounded-xl border border-white/15 bg-black shadow-2xl">
              {activeModalSource.kind === 'direct' && (
                <video
                  ref={modalVideoRef}
                  key={activeModalSource.src}
                  src={activeModalSource.src}
                  controls
                  autoPlay
                  playsInline
                  className="h-full w-full bg-black object-contain"
                />
              )}
              {activeModalSource.kind === 'youtube' && (
                <iframe
                  key={activeModalSource.embedUrl}
                  src={activeModalSource.embedUrl}
                  title={activeModalSlide.title}
                  allow="autoplay; fullscreen; picture-in-picture"
                  allowFullScreen
                  referrerPolicy="strict-origin-when-cross-origin"
                  className="h-full w-full border-0"
                />
              )}
              {activeModalSource.kind === 'vimeo' && (
                <iframe
                  key={activeModalSource.embedUrl}
                  src={activeModalSource.embedUrl}
                  title={activeModalSlide.title}
                  allow="autoplay; fullscreen; picture-in-picture"
                  allowFullScreen
                  referrerPolicy="strict-origin-when-cross-origin"
                  className="h-full w-full border-0"
                />
              )}
              {activeModalSource.kind === 'empty' && (
                <div className="flex h-full w-full flex-col items-center justify-center bg-[#0b2131] px-6 text-center">
                  <Film className="h-12 w-12 text-[#38bdf8]" />
                  <h4 className="mt-4 font-display text-xl font-semibold text-white">
                    {activeModalSlide.title}
                  </h4>
                  <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-300">
                    No video file or link has been attached to this slide yet. Upload an MP4, WebM, or MOV video (or paste a YouTube / Vimeo link) in{' '}
                    <span className="font-semibold text-white">Admin Portal &rarr; Home Sliders</span>.
                  </p>
                </div>
              )}
            </div>

            {slides.length > 1 && (
              <button
                type="button"
                onClick={() =>
                  setFullscreenIdx((prev) =>
                    prev === null ? null : (prev + 1) % slides.length,
                  )
                }
                aria-label="Next video"
                className="absolute right-3 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-[#0b2131]/80 text-white transition-colors hover:bg-[#0077e6] sm:right-5"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            )}
          </div>

          {/* Modal Footer Caption */}
          {activeModalSlide.subtitle && (
            <div className="border-t border-white/10 px-4 py-3 text-center text-sm text-slate-300 sm:px-6">
              {activeModalSlide.subtitle}
            </div>
          )}
        </div>
      )}
    </>
  );
}
