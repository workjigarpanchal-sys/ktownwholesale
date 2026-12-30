import { useState, useEffect, type ChangeEvent } from 'react';
import {
  Plus,
  Trash2,
  Upload,
  Save,
  ArrowUp,
  ArrowDown,
  Eye,
  EyeOff,
  Film,
} from 'lucide-react';
import { updateSiteSection, uploadAdminImage, uploadAdminVideo } from '../../api.ts';
import { CATEGORY_ICON_OPTIONS } from '../CategoryVisual.tsx';
import type {
  SiteData,
  HomeSlidersConfig,
  HeroSlide,
  MiniSlideItem,
  VideoSlideItem,
  CategoryIconKey,
} from '../../types.ts';

interface SlidersManagerProps {
  site: SiteData;
  onSiteUpdated: (site: SiteData) => void;
  onToast: (msg: string, type?: 'success' | 'error') => void;
}

const FALLBACK_SLIDERS: HomeSlidersConfig = {
  showHeroSlider: true,
  heroAutoplay: true,
  heroIntervalSec: 6,
  heroSlides: [],
  showTopProductsSlider: true,
  topProductsHeading: 'Top Selling Products',
  topProductsSubheading: '',
  topProductsAutoplay: true,
  topProductsSlides: [],
  showCategoriesSlider: true,
  categoriesSliderHeading: 'Shop by Category',
  categoriesSliderSubheading: '',
  categoriesSliderAutoplay: false,
  showVideoSlider: true,
  videoSliderHeading: 'Inside K-Town Wholesale',
  videoSliderSubheading:
    'Watch warehouse walkthroughs, new arrivals, and display spotlights. Click any video to watch full screen.',
  videoSliderAutoplay: true,
  videoSliderIntervalSec: 6,
  videoSlides: [],
};

export function SlidersManager({
  site,
  onSiteUpdated,
  onToast,
}: SlidersManagerProps) {
  const [draft, setDraft] = useState<HomeSlidersConfig>(
    site.home.sliders ?? FALLBACK_SLIDERS,
  );
  const [saving, setSaving] = useState(false);
  const [uploadingId, setUploadingId] = useState<string | null>(null);
  const [uploadingVideoId, setUploadingVideoId] = useState<string | null>(null);

  useEffect(() => {
    setDraft(site.home.sliders ?? FALLBACK_SLIDERS);
  }, [site.home.sliders]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const updated = await updateSiteSection('sliders', draft);
      onSiteUpdated(updated);
      onToast('All slider settings saved and published.');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Failed to save sliders.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleUpload = (
    e: ChangeEvent<HTMLInputElement>,
    key: string,
    onUrl: (url: string) => void,
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      onToast('Please upload a PNG, JPEG, or WebP image.', 'error');
      return;
    }
    if (file.size > 2.5 * 1024 * 1024) {
      onToast('Image must be smaller than 2.5 MB.', 'error');
      return;
    }
    setUploadingId(key);
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const res = await uploadAdminImage(String(reader.result || ''));
        onUrl(res.url);
        onToast('Image uploaded. Click "Save All Sliders" to publish.');
      } catch (err) {
        onToast(err instanceof Error ? err.message : 'Upload failed.', 'error');
      } finally {
        setUploadingId(null);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  // Hero Slide helpers
  const addHeroSlide = () => {
    const slide: HeroSlide = {
      id: `hslide-${Date.now()}`,
      kicker: 'Featured Wholesale Offer',
      title: 'New Warehouse Slide Headline',
      subtitle: 'Upload a wide banner photo and customize your text and call-to-action.',
      ctaText: 'Browse Categories',
      ctaLink: '/categories',
      imageUrl: '',
      enabled: true,
    };
    setDraft((prev) => ({ ...prev, heroSlides: [...prev.heroSlides, slide] }));
  };

  const updateHeroSlide = (id: string, patch: Partial<HeroSlide>) => {
    setDraft((prev) => ({
      ...prev,
      heroSlides: prev.heroSlides.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    }));
  };

  const moveHeroSlide = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= draft.heroSlides.length) return;
    const next = [...draft.heroSlides];
    [next[idx], next[target]] = [next[target], next[idx]];
    setDraft((prev) => ({ ...prev, heroSlides: next }));
  };

  const removeHeroSlide = (id: string) => {
    setDraft((prev) => ({
      ...prev,
      heroSlides: prev.heroSlides.filter((s) => s.id !== id),
    }));
  };

  // Top Selling Products mini slide helpers
  const addTopSlide = () => {
    const slide: MiniSlideItem = {
      id: `tps-${Date.now()}`,
      title: 'New Top Selling Product',
      subtitle: 'Department Name',
      meta: 'Case / Pack Format',
      imageUrl: '',
      link: '/categories',
      iconKey: 'package',
      enabled: true,
    };
    setDraft((prev) => ({
      ...prev,
      topProductsSlides: [...prev.topProductsSlides, slide],
    }));
  };

  const updateTopSlide = (id: string, patch: Partial<MiniSlideItem>) => {
    setDraft((prev) => ({
      ...prev,
      topProductsSlides: prev.topProductsSlides.map((s) =>
        s.id === id ? { ...s, ...patch } : s,
      ),
    }));
  };

  const moveTopSlide = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= draft.topProductsSlides.length) return;
    const next = [...draft.topProductsSlides];
    [next[idx], next[target]] = [next[target], next[idx]];
    setDraft((prev) => ({ ...prev, topProductsSlides: next }));
  };

  const removeTopSlide = (id: string) => {
    setDraft((prev) => ({
      ...prev,
      topProductsSlides: prev.topProductsSlides.filter((s) => s.id !== id),
    }));
  };

  // Video Showcase Slider helpers
  const handleVideoUpload = async (
    e: ChangeEvent<HTMLInputElement>,
    slideId: string,
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!['video/mp4', 'video/webm', 'video/quicktime'].includes(file.type)) {
      onToast('Please upload an MP4, WebM, or MOV video file.', 'error');
      return;
    }
    if (file.size > 25 * 1024 * 1024) {
      onToast('Video must be smaller than 25 MB. For larger videos, paste a YouTube or Vimeo link.', 'error');
      return;
    }
    setUploadingVideoId(slideId);
    try {
      const res = await uploadAdminVideo(file);
      updateVideoSlide(slideId, { videoUrl: res.url });
      onToast('Video uploaded. Click "Save All Sliders" to publish.');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Video upload failed.', 'error');
    } finally {
      setUploadingVideoId(null);
    }
  };

  const addVideoSlide = () => {
    const slide: VideoSlideItem = {
      id: `vslide-${Date.now()}`,
      title: 'New Showcase Video',
      subtitle: 'Add a short description for your wholesale customers.',
      videoUrl: '',
      thumbnailUrl: '',
      enabled: true,
    };
    setDraft((prev) => ({
      ...prev,
      videoSlides: [...(prev.videoSlides ?? []), slide],
    }));
  };

  const updateVideoSlide = (id: string, patch: Partial<VideoSlideItem>) => {
    setDraft((prev) => ({
      ...prev,
      videoSlides: (prev.videoSlides ?? []).map((s) =>
        s.id === id ? { ...s, ...patch } : s,
      ),
    }));
  };

  const moveVideoSlide = (idx: number, dir: -1 | 1) => {
    const list = draft.videoSlides ?? [];
    const target = idx + dir;
    if (target < 0 || target >= list.length) return;
    const next = [...list];
    [next[idx], next[target]] = [next[target], next[idx]];
    setDraft((prev) => ({ ...prev, videoSlides: next }));
  };

  const removeVideoSlide = (id: string) => {
    setDraft((prev) => ({
      ...prev,
      videoSlides: (prev.videoSlides ?? []).filter((s) => s.id !== id),
    }));
  };

  return (
    <div className="space-y-8">
      {/* Sticky header bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5">
        <div>
          <h1 className="text-xl font-bold text-[#0b2131]">Home Page Sliders</h1>
          <p className="mt-1 text-sm text-slate-600">
            Show or hide each slider, upload custom banner and product images, and reorder slides.
          </p>
        </div>
        <button
          type="button"
          disabled={saving}
          onClick={handleSave}
          className="inline-flex items-center gap-2 rounded-lg bg-[#0077e6] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#005fc4] disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          {saving ? 'Saving...' : 'Save All Sliders'}
        </button>
      </div>

      {/* 1. Full-Page Hero Slider */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <h2 className="text-lg font-semibold text-[#0b2131]">
              1. Full-Width Hero Slider
            </h2>
            <p className="text-xs text-slate-500">
              Recommended wide image ratio: 16:9 (e.g. 1600 &times; 700 px). Hiding this slider displays the classic split hero.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-sm">
            <label className="inline-flex items-center gap-2 font-medium text-slate-700">
              <input
                type="checkbox"
                checked={draft.showHeroSlider}
                onChange={(e) => setDraft({ ...draft, showHeroSlider: e.target.checked })}
                className="h-4 w-4 rounded border-slate-300 text-[#0077e6]"
              />
              Show Slider
            </label>
            <label className="inline-flex items-center gap-2 text-slate-700">
              <input
                type="checkbox"
                checked={draft.heroAutoplay}
                onChange={(e) => setDraft({ ...draft, heroAutoplay: e.target.checked })}
                className="h-4 w-4 rounded border-slate-300 text-[#0077e6]"
              />
              Autoplay
            </label>
            <label className="inline-flex items-center gap-2 text-xs text-slate-600">
              Speed (sec)
              <input
                type="number"
                min={3}
                max={15}
                value={draft.heroIntervalSec}
                onChange={(e) => setDraft({ ...draft, heroIntervalSec: Number(e.target.value) })}
                className="w-16 rounded-md border border-slate-300 px-2 py-1 text-sm tabular-nums"
              />
            </label>
          </div>
        </div>

        <div className="space-y-4">
          {draft.heroSlides.map((slide, idx) => (
            <div
              key={slide.id}
              className={`rounded-xl border p-4 space-y-3 ${
                slide.enabled
                  ? 'border-slate-200 bg-[#f6f8fa]'
                  : 'border-dashed border-slate-300 bg-slate-50/70 opacity-75'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#0b2131]">
                  Slide {idx + 1} {!slide.enabled ? '(Hidden)' : ''}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => updateHeroSlide(slide.id, { enabled: !slide.enabled })}
                    className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    {slide.enabled ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                    {slide.enabled ? 'Visible' : 'Hidden'}
                  </button>
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveHeroSlide(idx, -1)}
                    aria-label="Move slide up"
                    className="rounded-md border border-slate-200 bg-white p-1.5 text-slate-600 disabled:opacity-35"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === draft.heroSlides.length - 1}
                    onClick={() => moveHeroSlide(idx, 1)}
                    aria-label="Move slide down"
                    className="rounded-md border border-slate-200 bg-white p-1.5 text-slate-600 disabled:opacity-35"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeHeroSlide(slide.id)}
                    aria-label="Delete slide"
                    className="rounded-md p-1.5 text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="grid gap-3 md:grid-cols-12">
                <div className="md:col-span-4">
                  <div className="aspect-[16/9] overflow-hidden rounded-lg border border-slate-200 bg-[#0b2131]">
                    {slide.imageUrl ? (
                      <img
                        src={slide.imageUrl}
                        alt={slide.title}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center px-3 text-center text-xs text-slate-300">
                        Default navy banner (upload photo to replace)
                      </div>
                    )}
                  </div>
                  <div className="mt-2 flex gap-2">
                    <label className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50">
                      <Upload className="h-3.5 w-3.5" />
                      {uploadingId === slide.id ? 'Uploading...' : 'Upload Banner'}
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        className="hidden"
                        onChange={(e) =>
                          handleUpload(e, slide.id, (url) =>
                            updateHeroSlide(slide.id, { imageUrl: url }),
                          )
                        }
                      />
                    </label>
                    {slide.imageUrl && (
                      <button
                        type="button"
                        onClick={() => updateHeroSlide(slide.id, { imageUrl: '' })}
                        className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-600 hover:bg-slate-50"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2 md:col-span-8">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-slate-700">Kicker</label>
                    <input
                      type="text"
                      value={slide.kicker}
                      onChange={(e) => updateHeroSlide(slide.id, { kicker: e.target.value })}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-slate-700">Headline</label>
                    <input
                      type="text"
                      value={slide.title}
                      onChange={(e) => updateHeroSlide(slide.id, { title: e.target.value })}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-slate-700">Subtitle</label>
                    <textarea
                      rows={2}
                      value={slide.subtitle}
                      onChange={(e) => updateHeroSlide(slide.id, { subtitle: e.target.value })}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700">Button Text</label>
                    <input
                      type="text"
                      value={slide.ctaText}
                      onChange={(e) => updateHeroSlide(slide.id, { ctaText: e.target.value })}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700">Button Link</label>
                    <input
                      type="text"
                      value={slide.ctaLink}
                      onChange={(e) => updateHeroSlide(slide.id, { ctaLink: e.target.value })}
                      placeholder="/categories"
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-slate-700">Or Image URL</label>
                    <input
                      type="text"
                      value={slide.imageUrl}
                      onChange={(e) => updateHeroSlide(slide.id, { imageUrl: e.target.value })}
                      placeholder="https://... or /uploads/..."
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                    />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={addHeroSlide}
          className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-slate-300 bg-white px-4 py-2 text-sm font-medium text-[#0b2131] hover:border-[#0077e6] hover:text-[#0077e6]"
        >
          <Plus className="h-4 w-4" />
          Add Hero Slide
        </button>
      </section>

      {/* 2. Top Selling Products Small Slider */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <h2 className="text-lg font-semibold text-[#0b2131]">
              2. Top Selling Products Mini Slider
            </h2>
            <p className="text-xs text-slate-500">
              Compact horizontal carousel with small product images (4:3 recommended).
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-sm">
            <label className="inline-flex items-center gap-2 font-medium text-slate-700">
              <input
                type="checkbox"
                checked={draft.showTopProductsSlider}
                onChange={(e) =>
                  setDraft({ ...draft, showTopProductsSlider: e.target.checked })
                }
                className="h-4 w-4 rounded border-slate-300 text-[#0077e6]"
              />
              Show Slider
            </label>
            <label className="inline-flex items-center gap-2 text-slate-700">
              <input
                type="checkbox"
                checked={draft.topProductsAutoplay}
                onChange={(e) =>
                  setDraft({ ...draft, topProductsAutoplay: e.target.checked })
                }
                className="h-4 w-4 rounded border-slate-300 text-[#0077e6]"
              />
              Auto-Scroll
            </label>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-slate-700">Section Heading</label>
            <input
              type="text"
              value={draft.topProductsHeading}
              onChange={(e) => setDraft({ ...draft, topProductsHeading: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Section Subheading</label>
            <input
              type="text"
              value={draft.topProductsSubheading}
              onChange={(e) => setDraft({ ...draft, topProductsSubheading: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="space-y-3">
          {draft.topProductsSlides.map((item, idx) => (
            <div
              key={item.id}
              className={`rounded-xl border p-4 ${
                item.enabled
                  ? 'border-slate-200 bg-[#f6f8fa]'
                  : 'border-dashed border-slate-300 bg-slate-50/70 opacity-75'
              }`}
            >
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#0b2131]">
                  Card {idx + 1}: {item.title || 'Untitled'}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => updateTopSlide(item.id, { enabled: !item.enabled })}
                    className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700"
                  >
                    {item.enabled ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                    {item.enabled ? 'Visible' : 'Hidden'}
                  </button>
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveTopSlide(idx, -1)}
                    className="rounded-md border border-slate-200 bg-white p-1.5 text-slate-600 disabled:opacity-35"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === draft.topProductsSlides.length - 1}
                    onClick={() => moveTopSlide(idx, 1)}
                    className="rounded-md border border-slate-200 bg-white p-1.5 text-slate-600 disabled:opacity-35"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeTopSlide(item.id)}
                    className="rounded-md p-1.5 text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-6">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-700">Title</label>
                  <input
                    type="text"
                    value={item.title}
                    onChange={(e) => updateTopSlide(item.id, { title: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-700">Category / Subtitle</label>
                  <input
                    type="text"
                    value={item.subtitle}
                    onChange={(e) => updateTopSlide(item.id, { subtitle: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-700">Pack Size / Label</label>
                  <input
                    type="text"
                    value={item.meta}
                    onChange={(e) => updateTopSlide(item.id, { meta: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-700">Link</label>
                  <input
                    type="text"
                    value={item.link}
                    onChange={(e) => updateTopSlide(item.id, { link: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                  />
                </div>
                <div className="sm:col-span-1">
                  <label className="block text-xs font-medium text-slate-700">Icon</label>
                  <select
                    value={item.iconKey}
                    onChange={(e) =>
                      updateTopSlide(item.id, { iconKey: e.target.value as CategoryIconKey })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs"
                  >
                    {CATEGORY_ICON_OPTIONS.map((opt) => (
                      <option key={opt.key} value={opt.key}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-3">
                  <label className="block text-xs font-medium text-slate-700">Small Image (URL or Upload)</label>
                  <div className="mt-1 flex gap-2">
                    <input
                      type="text"
                      value={item.imageUrl}
                      onChange={(e) => updateTopSlide(item.id, { imageUrl: e.target.value })}
                      placeholder="https://... or upload"
                      className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                    />
                    <label className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50">
                      <Upload className="h-3.5 w-3.5" />
                      {uploadingId === item.id ? '...' : 'Upload'}
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        className="hidden"
                        onChange={(e) =>
                          handleUpload(e, item.id, (url) =>
                            updateTopSlide(item.id, { imageUrl: url }),
                          )
                        }
                      />
                    </label>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={addTopSlide}
          className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-slate-300 bg-white px-4 py-2 text-sm font-medium text-[#0b2131] hover:border-[#0077e6] hover:text-[#0077e6]"
        >
          <Plus className="h-4 w-4" />
          Add Top Selling Slide
        </button>
      </section>

      {/* 3. Categories Small Slider */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <h2 className="text-lg font-semibold text-[#0b2131]">
              3. Categories Mini Slider
            </h2>
            <p className="text-xs text-slate-500">
              Automatically displays all categories from your Categories &amp; Products manager ({site.categories.length} active).
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-sm">
            <label className="inline-flex items-center gap-2 font-medium text-slate-700">
              <input
                type="checkbox"
                checked={draft.showCategoriesSlider}
                onChange={(e) =>
                  setDraft({ ...draft, showCategoriesSlider: e.target.checked })
                }
                className="h-4 w-4 rounded border-slate-300 text-[#0077e6]"
              />
              Show Slider
            </label>
            <label className="inline-flex items-center gap-2 text-slate-700">
              <input
                type="checkbox"
                checked={draft.categoriesSliderAutoplay}
                onChange={(e) =>
                  setDraft({ ...draft, categoriesSliderAutoplay: e.target.checked })
                }
                className="h-4 w-4 rounded border-slate-300 text-[#0077e6]"
              />
              Auto-Scroll
            </label>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-slate-700">Section Heading</label>
            <input
              type="text"
              value={draft.categoriesSliderHeading}
              onChange={(e) =>
                setDraft({ ...draft, categoriesSliderHeading: e.target.value })
              }
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Section Subheading</label>
            <input
              type="text"
              value={draft.categoriesSliderSubheading}
              onChange={(e) =>
                setDraft({ ...draft, categoriesSliderSubheading: e.target.value })
              }
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        </div>
      </section>

      {/* 4. Video Showcase Slider */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-semibold text-[#0b2131]">
              <Film className="h-5 w-5 text-[#0077e6]" />
              4. Full-Width Video Showcase Slider
            </h2>
            <p className="text-xs text-slate-500">
              Auto-sliding compact video strip with a full-screen viewer modal. Upload MP4/WebM/MOV files (up to 25 MB) or paste YouTube / Vimeo links.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-sm">
            <label className="inline-flex items-center gap-2 font-medium text-slate-700">
              <input
                type="checkbox"
                checked={draft.showVideoSlider}
                onChange={(e) => setDraft({ ...draft, showVideoSlider: e.target.checked })}
                className="h-4 w-4 rounded border-slate-300 text-[#0077e6]"
              />
              Show Slider
            </label>
            <label className="inline-flex items-center gap-2 text-slate-700">
              <input
                type="checkbox"
                checked={draft.videoSliderAutoplay}
                onChange={(e) =>
                  setDraft({ ...draft, videoSliderAutoplay: e.target.checked })
                }
                className="h-4 w-4 rounded border-slate-300 text-[#0077e6]"
              />
              Auto-Slide
            </label>
            <label className="inline-flex items-center gap-2 text-xs text-slate-600">
              Speed (sec)
              <input
                type="number"
                min={3}
                max={20}
                value={draft.videoSliderIntervalSec}
                onChange={(e) =>
                  setDraft({ ...draft, videoSliderIntervalSec: Number(e.target.value) })
                }
                className="w-16 rounded-md border border-slate-300 px-2 py-1 text-sm tabular-nums"
              />
            </label>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-slate-700">Section Heading</label>
            <input
              type="text"
              value={draft.videoSliderHeading}
              onChange={(e) => setDraft({ ...draft, videoSliderHeading: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Section Subheading</label>
            <input
              type="text"
              value={draft.videoSliderSubheading}
              onChange={(e) => setDraft({ ...draft, videoSliderSubheading: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="space-y-4">
          {(draft.videoSlides ?? []).map((video, idx) => (
            <div
              key={video.id}
              className={`rounded-xl border p-4 space-y-3 ${
                video.enabled
                  ? 'border-slate-200 bg-[#f6f8fa]'
                  : 'border-dashed border-slate-300 bg-slate-50/70 opacity-75'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#0b2131]">
                  Video {idx + 1}: {video.title || 'Untitled'} {!video.enabled ? '(Hidden)' : ''}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => updateVideoSlide(video.id, { enabled: !video.enabled })}
                    className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    {video.enabled ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                    {video.enabled ? 'Visible' : 'Hidden'}
                  </button>
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveVideoSlide(idx, -1)}
                    aria-label="Move video up"
                    className="rounded-md border border-slate-200 bg-white p-1.5 text-slate-600 disabled:opacity-35"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === (draft.videoSlides ?? []).length - 1}
                    onClick={() => moveVideoSlide(idx, 1)}
                    aria-label="Move video down"
                    className="rounded-md border border-slate-200 bg-white p-1.5 text-slate-600 disabled:opacity-35"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeVideoSlide(video.id)}
                    aria-label="Delete video"
                    className="rounded-md p-1.5 text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="grid gap-3 md:grid-cols-12">
                <div className="md:col-span-4 space-y-2">
                  <div className="aspect-video overflow-hidden rounded-lg border border-slate-200 bg-[#0b2131]">
                    {video.thumbnailUrl ? (
                      <img
                        src={video.thumbnailUrl}
                        alt={video.title}
                        className="h-full w-full object-cover"
                      />
                    ) : video.videoUrl &&
                      (video.videoUrl.startsWith('/uploads/') ||
                        /\.(mp4|webm|mov)(\?.*)?$/i.test(video.videoUrl)) ? (
                      <video
                        src={video.videoUrl}
                        muted
                        playsInline
                        preload="metadata"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full flex-col items-center justify-center px-3 text-center text-xs text-slate-300">
                        <Film className="mb-1.5 h-5 w-5 text-[#38bdf8]" />
                        {video.videoUrl ? 'External video link attached' : 'No video added yet'}
                      </div>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <label className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#0b2131] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#143750]">
                      <Upload className="h-3.5 w-3.5" />
                      {uploadingVideoId === video.id ? 'Uploading...' : 'Upload Video'}
                      <input
                        type="file"
                        accept="video/mp4,video/webm,video/quicktime"
                        className="hidden"
                        disabled={uploadingVideoId === video.id}
                        onChange={(e) => handleVideoUpload(e, video.id)}
                      />
                    </label>
                    {video.videoUrl && (
                      <button
                        type="button"
                        onClick={() => updateVideoSlide(video.id, { videoUrl: '' })}
                        className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-600 hover:bg-slate-50"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2 md:col-span-8">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-slate-700">Title</label>
                    <input
                      type="text"
                      value={video.title}
                      onChange={(e) => updateVideoSlide(video.id, { title: e.target.value })}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-slate-700">Subtitle / Description</label>
                    <input
                      type="text"
                      value={video.subtitle}
                      onChange={(e) => updateVideoSlide(video.id, { subtitle: e.target.value })}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-slate-700">
                      Video URL (YouTube, Vimeo, or direct MP4/WebM/MOV)
                    </label>
                    <input
                      type="text"
                      value={video.videoUrl}
                      onChange={(e) => updateVideoSlide(video.id, { videoUrl: e.target.value })}
                      placeholder="https://youtube.com/watch?v=... or /uploads/..."
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-slate-700">
                      Optional Thumbnail Image (URL or Upload)
                    </label>
                    <div className="mt-1 flex gap-2">
                      <input
                        type="text"
                        value={video.thumbnailUrl}
                        onChange={(e) =>
                          updateVideoSlide(video.id, { thumbnailUrl: e.target.value })
                        }
                        placeholder="https://... or upload cover photo"
                        className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                      />
                      <label className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50">
                        <Upload className="h-3.5 w-3.5" />
                        {uploadingId === `vthumb-${video.id}` ? '...' : 'Upload'}
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          className="hidden"
                          onChange={(e) =>
                            handleUpload(e, `vthumb-${video.id}`, (url) =>
                              updateVideoSlide(video.id, { thumbnailUrl: url }),
                            )
                          }
                        />
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={addVideoSlide}
          className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-slate-300 bg-white px-4 py-2 text-sm font-medium text-[#0b2131] hover:border-[#0077e6] hover:text-[#0077e6]"
        >
          <Plus className="h-4 w-4" />
          Add Video Slide
        </button>
      </section>

      <div className="flex justify-end">
        <button
          type="button"
          disabled={saving}
          onClick={handleSave}
          className="inline-flex items-center gap-2 rounded-lg bg-[#0077e6] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#005fc4] disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          {saving ? 'Saving...' : 'Save All Sliders'}
        </button>
      </div>
    </div>
  );
}
