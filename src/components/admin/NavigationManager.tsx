import { useEffect, useState } from 'react';
import {
  Plus,
  Trash2,
  Save,
  ArrowUp,
  ArrowDown,
  Eye,
  EyeOff,
  RotateCcw,
  ExternalLink,
} from 'lucide-react';
import { updateSiteSection } from '../../api.ts';
import type { SiteData, NavigationConfig, NavLinkItem } from '../../types.ts';

interface NavigationManagerProps {
  site: SiteData;
  onSiteUpdated: (site: SiteData) => void;
  onToast: (msg: string, type?: 'success' | 'error') => void;
}

const DEFAULT_NAVIGATION: NavigationConfig = {
  headerLinks: [
    { id: 'nav-home', label: 'Home', url: '/', enabled: true, openInNewTab: false },
    { id: 'nav-categories', label: 'Categories', url: '/categories', enabled: true, openInNewTab: false },
    { id: 'nav-services', label: 'Services', url: '/services', enabled: true, openInNewTab: false },
    { id: 'nav-about', label: 'About', url: '/about', enabled: true, openInNewTab: false },
    { id: 'nav-contact', label: 'Contact', url: '/contact', enabled: true, openInNewTab: false },
  ],
  footerLinks: [
    { id: 'ftr-home', label: 'Home', url: '/', enabled: true, openInNewTab: false },
    { id: 'ftr-categories', label: 'Categories', url: '/categories', enabled: true, openInNewTab: false },
    { id: 'ftr-services', label: 'Services', url: '/services', enabled: true, openInNewTab: false },
    { id: 'ftr-about', label: 'About Us', url: '/about', enabled: true, openInNewTab: false },
    { id: 'ftr-team', label: 'Our Team', url: '/team', enabled: true, openInNewTab: false },
    { id: 'ftr-contact', label: 'Contact & Map', url: '/contact', enabled: true, openInNewTab: false },
  ],
  legalLinks: [
    { id: 'lgl-privacy', label: 'Privacy Policy', url: '/privacy-policy', enabled: true, openInNewTab: false },
    { id: 'lgl-terms', label: 'Terms & Conditions', url: '/terms', enabled: true, openInNewTab: false },
    { id: 'lgl-cookie', label: 'Cookie Policy', url: '/cookie-policy', enabled: true, openInNewTab: false },
  ],
};

const QUICK_ROUTES = [
  { label: 'Home (/)', value: '/' },
  { label: 'Categories (/categories)', value: '/categories' },
  { label: 'New Arrivals (/categories?filter=new)', value: '/categories?filter=new' },
  { label: 'Services (/services)', value: '/services' },
  { label: 'About Us (/about)', value: '/about' },
  { label: 'Our Team (/team)', value: '/team' },
  { label: 'Contact & Map (/contact)', value: '/contact' },
  { label: 'Privacy Policy (/privacy-policy)', value: '/privacy-policy' },
  { label: 'Terms & Conditions (/terms)', value: '/terms' },
  { label: 'Cookie Policy (/cookie-policy)', value: '/cookie-policy' },
];

type GroupKey = 'headerLinks' | 'footerLinks' | 'legalLinks';

function LinkListEditor({
  title,
  description,
  items,
  prefix,
  maxItems,
  onChange,
  onReset,
}: {
  title: string;
  description: string;
  items: NavLinkItem[];
  prefix: string;
  maxItems: number;
  onChange: (next: NavLinkItem[]) => void;
  onReset: () => void;
}) {
  const addLink = () => {
    if (items.length >= maxItems) return;
    onChange([
      ...items,
      {
        id: `${prefix}-${Date.now()}`,
        label: 'New Link',
        url: '/categories',
        enabled: true,
        openInNewTab: false,
      },
    ]);
  };

  const updateItem = (id: string, patch: Partial<NavLinkItem>) => {
    onChange(items.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  };

  const moveItem = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    [next[idx], next[target]] = [next[target], next[idx]];
    onChange(next);
  };

  const removeItem = (id: string) => {
    onChange(items.filter((item) => item.id !== id));
  };

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <h2 className="text-base font-bold text-[#0b2131]">{title}</h2>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">{description}</p>
        </div>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-[#f6f8fa] px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset Defaults
        </button>
      </div>

      <div className="space-y-3">
        {items.length === 0 && (
          <p className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-4 text-center text-xs text-slate-500">
            No links added yet. Click &ldquo;Add Link&rdquo; below to create one.
          </p>
        )}
        {items.map((item, idx) => (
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
                <span>{item.label || 'Untitled Link'}</span>
                <span className="font-mono text-xs font-normal text-slate-500">
                  {item.url}
                </span>
                {item.openInNewTab && (
                  <ExternalLink className="h-3.5 w-3.5 text-[#0077e6]" aria-label="Opens in new tab" />
                )}
                {!item.enabled && (
                  <span className="text-xs font-normal text-slate-500">(Hidden)</span>
                )}
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => updateItem(item.id, { enabled: !item.enabled })}
                  className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  {item.enabled ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                  {item.enabled ? 'Visible' : 'Hidden'}
                </button>
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => moveItem(idx, -1)}
                  aria-label="Move link up"
                  className="rounded-md border border-slate-200 bg-white p-1.5 text-slate-600 disabled:opacity-35"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  disabled={idx === items.length - 1}
                  onClick={() => moveItem(idx, 1)}
                  aria-label="Move link down"
                  className="rounded-md border border-slate-200 bg-white p-1.5 text-slate-600 disabled:opacity-35"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => removeItem(item.id)}
                  aria-label="Remove link"
                  className="rounded-md p-1.5 text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-12">
              <div className="sm:col-span-4">
                <label className="block text-xs font-medium text-slate-700">Menu Label</label>
                <input
                  type="text"
                  maxLength={50}
                  value={item.label}
                  onChange={(e) => updateItem(item.id, { label: e.target.value })}
                  placeholder="e.g., New Arrivals"
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                />
              </div>
              <div className="sm:col-span-5">
                <label className="block text-xs font-medium text-slate-700">
                  Page Path or External URL
                </label>
                <input
                  type="text"
                  maxLength={300}
                  value={item.url}
                  onChange={(e) => updateItem(item.id, { url: e.target.value })}
                  placeholder="/categories or https://..."
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-xs"
                />
              </div>
              <div className="sm:col-span-3">
                <label className="block text-xs font-medium text-slate-700">Quick Pick</label>
                <select
                  value=""
                  onChange={(e) => {
                    if (!e.target.value) return;
                    updateItem(item.id, { url: e.target.value });
                  }}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs"
                >
                  <option value="">Choose page...</option>
                  {QUICK_ROUTES.map((r) => (
                    <option key={r.value} value={r.value}>
                      {r.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <label className="mt-3 inline-flex items-center gap-2 text-xs text-slate-600">
              <input
                type="checkbox"
                checked={Boolean(item.openInNewTab)}
                onChange={(e) => updateItem(item.id, { openInNewTab: e.target.checked })}
                className="h-3.5 w-3.5 rounded border-slate-300 text-[#0077e6]"
              />
              Open in a new browser tab
            </label>
          </div>
        ))}
      </div>

      <button
        type="button"
        disabled={items.length >= maxItems}
        onClick={addLink}
        className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-slate-300 bg-white px-4 py-2 text-sm font-medium text-[#0b2131] hover:border-[#0077e6] hover:text-[#0077e6] disabled:opacity-50"
      >
        <Plus className="h-4 w-4" />
        Add Link
      </button>
    </section>
  );
}

export function NavigationManager({
  site,
  onSiteUpdated,
  onToast,
}: NavigationManagerProps) {
  const [draft, setDraft] = useState<NavigationConfig>(site.navigation ?? DEFAULT_NAVIGATION);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setDraft(site.navigation ?? DEFAULT_NAVIGATION);
  }, [site.navigation]);

  const updateGroup = (key: GroupKey, next: NavLinkItem[]) => {
    setDraft((prev) => ({ ...prev, [key]: next }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const cleaned: NavigationConfig = {
        headerLinks: draft.headerLinks.filter((l) => l.label.trim() && l.url.trim()),
        footerLinks: draft.footerLinks.filter((l) => l.label.trim() && l.url.trim()),
        legalLinks: draft.legalLinks.filter((l) => l.label.trim() && l.url.trim()),
      };
      const updated = await updateSiteSection('navigation', cleaned);
      onSiteUpdated(updated);
      onToast('Header and footer menus saved and published.');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Failed to save navigation.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5">
        <div>
          <h1 className="text-xl font-bold text-[#0b2131]">Menus &amp; Footer Links</h1>
          <p className="mt-1 text-sm text-slate-600">
            Add, edit, hide, reorder, or remove links in your public top navigation bar and footer.
          </p>
        </div>
        <button
          type="button"
          disabled={saving}
          onClick={handleSave}
          className="inline-flex items-center gap-2 rounded-lg bg-[#0077e6] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#005fc4] disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          {saving ? 'Saving...' : 'Save Menus'}
        </button>
      </div>

      {/* Live Preview */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          Live Preview
        </p>
        <div className="flex flex-wrap items-center gap-4 rounded-lg border border-slate-200 bg-[#f6f8fa] px-4 py-3 text-sm">
          <span className="font-bold text-[#0b2131]">Header:</span>
          {draft.headerLinks.filter((l) => l.enabled && l.label.trim()).map((l) => (
            <span key={l.id} className="font-medium text-slate-700">
              {l.label}
            </span>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-4 rounded-lg bg-[#0b2131] px-4 py-3 text-xs text-slate-200">
          <span className="font-semibold text-white">Footer:</span>
          {draft.footerLinks.filter((l) => l.enabled && l.label.trim()).map((l) => (
            <span key={l.id}>{l.label}</span>
          ))}
        </div>
      </div>

      <LinkListEditor
        title="Header Menu Links"
        description="Shown across the top of the public website and inside the mobile drawer. Best kept to 4–6 concise links."
        items={draft.headerLinks}
        prefix="nav"
        maxItems={12}
        onChange={(next) => updateGroup('headerLinks', next)}
        onReset={() => updateGroup('headerLinks', DEFAULT_NAVIGATION.headerLinks)}
      />

      <LinkListEditor
        title="Footer Navigation Links"
        description="Shown in the Navigation column of the dark website footer."
        items={draft.footerLinks}
        prefix="ftr"
        maxItems={15}
        onChange={(next) => updateGroup('footerLinks', next)}
        onReset={() => updateGroup('footerLinks', DEFAULT_NAVIGATION.footerLinks)}
      />

      <LinkListEditor
        title="Footer Legal Links"
        description="Shown along the bottom copyright bar (e.g., Privacy Policy, Terms & Conditions, Cookie Policy)."
        items={draft.legalLinks}
        prefix="lgl"
        maxItems={8}
        onChange={(next) => updateGroup('legalLinks', next)}
        onReset={() => updateGroup('legalLinks', DEFAULT_NAVIGATION.legalLinks)}
      />
    </div>
  );
}
