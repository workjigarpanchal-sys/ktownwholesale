import { useEffect, useState } from 'react';
import {
  Plus,
  Trash2,
  Save,
  ArrowUp,
  ArrowDown,
  Eye,
  EyeOff,
} from 'lucide-react';
import { updateSiteSection } from '../../api.ts';
import {
  SOCIAL_PLATFORM_OPTIONS,
  SocialBrandIcon,
  SocialIconRow,
  normalizeSocialUrl,
} from '../SocialIcons.tsx';
import type {
  SiteData,
  SocialConfig,
  SocialLinkItem,
  SocialPlatformKey,
} from '../../types.ts';

interface SocialManagerProps {
  site: SiteData;
  onSiteUpdated: (site: SiteData) => void;
  onToast: (msg: string, type?: 'success' | 'error') => void;
}

const FALLBACK_SOCIAL: SocialConfig = {
  showIcons: true,
  showInFooter: true,
  showInContact: true,
  links: [],
};

export function SocialManager({
  site,
  onSiteUpdated,
  onToast,
}: SocialManagerProps) {
  const [draft, setDraft] = useState<SocialConfig>(site.social ?? FALLBACK_SOCIAL);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setDraft(site.social ?? FALLBACK_SOCIAL);
  }, [site.social]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const updated = await updateSiteSection('social', draft);
      onSiteUpdated(updated);
      onToast('Social media settings saved and published.');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Failed to save social links.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const addLink = () => {
    const item: SocialLinkItem = {
      id: `soc-${Date.now()}`,
      platform: 'facebook',
      label: 'Facebook',
      url: '',
      enabled: true,
    };
    setDraft((prev) => ({ ...prev, links: [...prev.links, item] }));
  };

  const updateLink = (id: string, patch: Partial<SocialLinkItem>) => {
    setDraft((prev) => ({
      ...prev,
      links: prev.links.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    }));
  };

  const moveLink = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= draft.links.length) return;
    const next = [...draft.links];
    [next[idx], next[target]] = [next[target], next[idx]];
    setDraft((prev) => ({ ...prev, links: next }));
  };

  const removeLink = (id: string) => {
    setDraft((prev) => ({
      ...prev,
      links: prev.links.filter((item) => item.id !== id),
    }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5">
        <div>
          <h1 className="text-xl font-bold text-[#0b2131]">Social Media Icons</h1>
          <p className="mt-1 text-sm text-slate-600">
            Show or hide social icons sitewide, choose where they appear, and paste your store profile links.
          </p>
        </div>
        <button
          type="button"
          disabled={saving}
          onClick={handleSave}
          className="inline-flex items-center gap-2 rounded-lg bg-[#0077e6] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#005fc4] disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          {saving ? 'Saving...' : 'Save Social Media'}
        </button>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
        <div className="flex flex-wrap items-center gap-6 border-b border-slate-200 pb-4 text-sm">
          <label className="inline-flex items-center gap-2 font-medium text-[#0b2131]">
            <input
              type="checkbox"
              checked={draft.showIcons}
              onChange={(e) => setDraft({ ...draft, showIcons: e.target.checked })}
              className="h-4 w-4 rounded border-slate-300 text-[#0077e6]"
            />
            Show Social Icons
          </label>
          <label className="inline-flex items-center gap-2 text-slate-700">
            <input
              type="checkbox"
              checked={draft.showInFooter}
              onChange={(e) => setDraft({ ...draft, showInFooter: e.target.checked })}
              className="h-4 w-4 rounded border-slate-300 text-[#0077e6]"
            />
            Show in Footer
          </label>
          <label className="inline-flex items-center gap-2 text-slate-700">
            <input
              type="checkbox"
              checked={draft.showInContact}
              onChange={(e) => setDraft({ ...draft, showInContact: e.target.checked })}
              className="h-4 w-4 rounded border-slate-300 text-[#0077e6]"
            />
            Show on Contact Page
          </label>
        </div>

        <div className="grid gap-3 rounded-xl border border-slate-200 bg-[#f6f8fa] p-4 sm:grid-cols-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Footer Preview
            </p>
            <div className="mt-2 rounded-lg bg-[#0b2131] p-3">
              {draft.showIcons && draft.showInFooter ? (
                <SocialIconRow social={draft} placement="footer" variant="dark" />
              ) : (
                <p className="text-xs text-slate-400">Hidden in Footer</p>
              )}
            </div>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Contact Page Preview
            </p>
            <div className="mt-2 rounded-lg border border-slate-200 bg-white p-3">
              {draft.showIcons && draft.showInContact ? (
                <SocialIconRow social={draft} placement="contact" variant="light" />
              ) : (
                <p className="text-xs text-slate-500">Hidden on Contact Page</p>
              )}
            </div>
          </div>
        </div>

        <p className="text-xs text-slate-500">
          Visible icons show on the Footer and Contact Page right away. Paste your profile link (with or without <span className="font-mono">https://</span>) to make each icon clickable—empty links show muted as &ldquo;coming soon&rdquo;.
        </p>

        <div className="space-y-3">
          {draft.links.map((item, idx) => {
            const meta =
              SOCIAL_PLATFORM_OPTIONS.find((p) => p.key === item.platform) ??
              SOCIAL_PLATFORM_OPTIONS[0];

            return (
              <div
                key={item.id}
                className={`rounded-xl border p-4 ${
                  item.enabled
                    ? 'border-slate-200 bg-[#f6f8fa]'
                    : 'border-dashed border-slate-300 bg-slate-50/70 opacity-75'
                }`}
              >
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-sm font-semibold text-[#0b2131]">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0b2131] text-white">
                      <SocialBrandIcon platform={item.platform} className="h-4 w-4" />
                    </span>
                    <span>{item.label || meta.label}</span>
                    {!item.enabled ? (
                      <span className="text-xs font-normal text-slate-500">(Hidden)</span>
                    ) : !normalizeSocialUrl(item.url) ? (
                      <span className="text-xs font-normal text-amber-700">(Add URL to activate link)</span>
                    ) : null}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => updateLink(item.id, { enabled: !item.enabled })}
                      className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      {item.enabled ? (
                        <Eye className="h-3.5 w-3.5" />
                      ) : (
                        <EyeOff className="h-3.5 w-3.5" />
                      )}
                      {item.enabled ? 'Visible' : 'Hidden'}
                    </button>
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveLink(idx, -1)}
                      aria-label="Move link up"
                      className="rounded-md border border-slate-200 bg-white p-1.5 text-slate-600 disabled:opacity-35"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === draft.links.length - 1}
                      onClick={() => moveLink(idx, 1)}
                      aria-label="Move link down"
                      className="rounded-md border border-slate-200 bg-white p-1.5 text-slate-600 disabled:opacity-35"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeLink(item.id)}
                      aria-label="Delete link"
                      className="rounded-md p-1.5 text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-12">
                  <div className="sm:col-span-3">
                    <label className="block text-xs font-medium text-slate-700">Platform</label>
                    <select
                      value={item.platform}
                      onChange={(e) => {
                        const nextPlatform = e.target.value as SocialPlatformKey;
                        const opt = SOCIAL_PLATFORM_OPTIONS.find((p) => p.key === nextPlatform);
                        updateLink(item.id, {
                          platform: nextPlatform,
                          label: opt?.label || nextPlatform,
                        });
                      }}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm"
                    >
                      {SOCIAL_PLATFORM_OPTIONS.map((opt) => (
                        <option key={opt.key} value={opt.key}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="sm:col-span-3">
                    <label className="block text-xs font-medium text-slate-700">Accessible Label</label>
                    <input
                      type="text"
                      value={item.label}
                      onChange={(e) => updateLink(item.id, { label: e.target.value })}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                    />
                  </div>
                  <div className="sm:col-span-6">
                    <label className="block text-xs font-medium text-slate-700">Profile URL</label>
                    <input
                      type="url"
                      value={item.url}
                      onChange={(e) => updateLink(item.id, { url: e.target.value })}
                      placeholder={meta.placeholder}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <button
          type="button"
          onClick={addLink}
          className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-slate-300 bg-white px-4 py-2 text-sm font-medium text-[#0b2131] hover:border-[#0077e6] hover:text-[#0077e6]"
        >
          <Plus className="h-4 w-4" />
          Add Social Link
        </button>
      </section>
    </div>
  );
}
