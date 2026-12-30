import { useEffect, useState } from 'react';
import {
  Plus,
  Trash2,
  Save,
  ArrowUp,
  ArrowDown,
  ExternalLink,
} from 'lucide-react';
import { updateSiteSection } from '../../api.ts';
import type { SiteData, LegalConfig, LegalDocument, LegalSection } from '../../types.ts';
import type { AppRoute } from '../Header.tsx';

type DocKey = 'privacyPolicy' | 'termsAndConditions' | 'cookiePolicy';

interface LegalManagerProps {
  site: SiteData;
  onSiteUpdated: (site: SiteData) => void;
  onToast: (msg: string, type?: 'success' | 'error') => void;
  onNavigate: (path: AppRoute) => void;
}

const DOC_TABS: { key: DocKey; label: string; route: AppRoute }[] = [
  { key: 'privacyPolicy', label: 'Privacy Policy', route: '/privacy-policy' },
  { key: 'termsAndConditions', label: 'Terms & Conditions', route: '/terms' },
  { key: 'cookiePolicy', label: 'Cookie Policy', route: '/cookie-policy' },
];

const EMPTY_DOC: LegalDocument = {
  title: '',
  subtitle: '',
  lastUpdated: '',
  sections: [],
};

const FALLBACK_LEGAL: LegalConfig = {
  privacyPolicy: { ...EMPTY_DOC, title: 'Privacy Policy' },
  termsAndConditions: { ...EMPTY_DOC, title: 'Terms & Conditions' },
  cookiePolicy: { ...EMPTY_DOC, title: 'Cookie Policy' },
};

export function LegalManager({
  site,
  onSiteUpdated,
  onToast,
  onNavigate,
}: LegalManagerProps) {
  const [draft, setDraft] = useState<LegalConfig>(site.legal ?? FALLBACK_LEGAL);
  const [activeDoc, setActiveDoc] = useState<DocKey>('privacyPolicy');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setDraft(site.legal ?? FALLBACK_LEGAL);
  }, [site.legal]);

  const doc = draft[activeDoc];
  const activeTabMeta = DOC_TABS.find((t) => t.key === activeDoc) ?? DOC_TABS[0];

  const handleSave = async () => {
    setSaving(true);
    try {
      const updated = await updateSiteSection('legal', draft);
      onSiteUpdated(updated);
      onToast('Legal policies saved and published.');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Failed to save legal policies.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const updateDoc = (patch: Partial<LegalDocument>) => {
    setDraft((prev) => ({
      ...prev,
      [activeDoc]: { ...prev[activeDoc], ...patch },
    }));
  };

  const addSection = () => {
    const nextNum = doc.sections.length + 1;
    const section: LegalSection = {
      id: `sec-${Date.now()}`,
      heading: `${nextNum}. New Policy Section`,
      body: 'Write the details for this section.',
    };
    updateDoc({ sections: [...doc.sections, section] });
  };

  const updateSection = (id: string, patch: Partial<LegalSection>) => {
    updateDoc({
      sections: doc.sections.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    });
  };

  const moveSection = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= doc.sections.length) return;
    const next = [...doc.sections];
    [next[idx], next[target]] = [next[target], next[idx]];
    updateDoc({ sections: next });
  };

  const removeSection = (id: string) => {
    updateDoc({ sections: doc.sections.filter((s) => s.id !== id) });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5">
        <div>
          <h1 className="text-xl font-bold text-[#0b2131]">Legal &amp; Policy Pages</h1>
          <p className="mt-1 text-sm text-slate-600">
            Edit your Privacy Policy, Terms &amp; Conditions, and Cookie Policy content directly.
          </p>
        </div>
        <button
          type="button"
          disabled={saving}
          onClick={handleSave}
          className="inline-flex items-center gap-2 rounded-lg bg-[#0077e6] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#005fc4] disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          {saving ? 'Saving...' : 'Save All Policies'}
        </button>
      </div>

      {/* Document selector tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Choose policy document">
          {DOC_TABS.map((tab) => {
            const active = tab.key === activeDoc;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveDoc(tab.key)}
                className={`rounded-lg border px-4 py-2 text-sm font-medium transition-colors ${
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

        <button
          type="button"
          onClick={() => onNavigate(activeTabMeta.route)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0077e6] hover:text-[#005fc4]"
        >
          View Live {activeTabMeta.label}
          <ExternalLink className="h-3.5 w-3.5" />
        </button>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-700">Page Title</label>
            <input
              type="text"
              value={doc.title}
              onChange={(e) => updateDoc({ title: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Last Updated</label>
            <input
              type="text"
              value={doc.lastUpdated}
              onChange={(e) => updateDoc({ lastUpdated: e.target.value })}
              placeholder="December 30, 2026"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-3">
            <label className="block text-xs font-medium text-slate-700">Subtitle</label>
            <textarea
              rows={2}
              value={doc.subtitle}
              onChange={(e) => updateDoc({ subtitle: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="space-y-4 border-t border-slate-200 pt-5">
          {doc.sections.map((section, idx) => (
            <div
              key={section.id}
              className="rounded-xl border border-slate-200 bg-[#f6f8fa] p-4 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#0b2131]">
                  Section {idx + 1}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveSection(idx, -1)}
                    aria-label="Move section up"
                    className="rounded-md border border-slate-200 bg-white p-1.5 text-slate-600 disabled:opacity-35"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === doc.sections.length - 1}
                    onClick={() => moveSection(idx, 1)}
                    aria-label="Move section down"
                    className="rounded-md border border-slate-200 bg-white p-1.5 text-slate-600 disabled:opacity-35"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeSection(section.id)}
                    aria-label="Delete section"
                    className="rounded-md p-1.5 text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700">Heading</label>
                <input
                  type="text"
                  value={section.heading}
                  onChange={(e) => updateSection(section.id, { heading: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">Content</label>
                <textarea
                  rows={4}
                  value={section.body}
                  onChange={(e) => updateSection(section.id, { body: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                />
              </div>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={addSection}
          className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-slate-300 bg-white px-4 py-2 text-sm font-medium text-[#0b2131] hover:border-[#0077e6] hover:text-[#0077e6]"
        >
          <Plus className="h-4 w-4" />
          Add Policy Section
        </button>
      </section>
    </div>
  );
}
