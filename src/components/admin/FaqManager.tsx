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
import type { SiteData, FaqConfig, FaqItem } from '../../types.ts';

interface FaqManagerProps {
  site: SiteData;
  onSiteUpdated: (site: SiteData) => void;
  onToast: (msg: string, type?: 'success' | 'error') => void;
}

const FALLBACK_FAQ: FaqConfig = {
  showSection: true,
  heading: 'Frequently Asked Questions',
  subheading: '',
  items: [],
};

export function FaqManager({
  site,
  onSiteUpdated,
  onToast,
}: FaqManagerProps) {
  const [draft, setDraft] = useState<FaqConfig>(site.faq ?? FALLBACK_FAQ);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setDraft(site.faq ?? FALLBACK_FAQ);
  }, [site.faq]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const updated = await updateSiteSection('faq', draft);
      onSiteUpdated(updated);
      onToast('FAQ section saved and published.');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Failed to save FAQ section.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const addItem = () => {
    const item: FaqItem = {
      id: `faq-${Date.now()}`,
      question: 'New Frequently Asked Question',
      answer: 'Write a clear, helpful answer for your wholesale customers.',
      enabled: true,
    };
    setDraft((prev) => ({ ...prev, items: [...prev.items, item] }));
  };

  const updateItem = (id: string, patch: Partial<FaqItem>) => {
    setDraft((prev) => ({
      ...prev,
      items: prev.items.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    }));
  };

  const moveItem = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= draft.items.length) return;
    const next = [...draft.items];
    [next[idx], next[target]] = [next[target], next[idx]];
    setDraft((prev) => ({ ...prev, items: next }));
  };

  const removeItem = (id: string) => {
    setDraft((prev) => ({
      ...prev,
      items: prev.items.filter((item) => item.id !== id),
    }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5">
        <div>
          <h1 className="text-xl font-bold text-[#0b2131]">FAQ Section</h1>
          <p className="mt-1 text-sm text-slate-600">
            Show or hide the FAQ section on the Home page, edit headings, and manage individual questions.
          </p>
        </div>
        <button
          type="button"
          disabled={saving}
          onClick={handleSave}
          className="inline-flex items-center gap-2 rounded-lg bg-[#0077e6] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#005fc4] disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          {saving ? 'Saving...' : 'Save FAQ Section'}
        </button>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <p className="text-sm font-semibold text-[#0b2131]">Section Visibility &amp; Header</p>
          <label className="inline-flex items-center gap-2 text-sm font-medium text-[#0b2131]">
            <input
              type="checkbox"
              checked={draft.showSection}
              onChange={(e) => setDraft({ ...draft, showSection: e.target.checked })}
              className="h-4 w-4 rounded border-slate-300 text-[#0077e6]"
            />
            Show FAQ Section on Home Page
          </label>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-slate-700">Section Heading</label>
            <input
              type="text"
              value={draft.heading}
              onChange={(e) => setDraft({ ...draft, heading: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Section Subheading</label>
            <input
              type="text"
              value={draft.subheading}
              onChange={(e) => setDraft({ ...draft, subheading: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="space-y-3 pt-2">
          {draft.items.map((item, idx) => (
            <div
              key={item.id}
              className={`rounded-xl border p-4 space-y-3 ${
                item.enabled
                  ? 'border-slate-200 bg-[#f6f8fa]'
                  : 'border-dashed border-slate-300 bg-slate-50/70 opacity-75'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#0b2131]">
                  Question {idx + 1} {!item.enabled ? '(Hidden)' : ''}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => updateItem(item.id, { enabled: !item.enabled })}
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
                    onClick={() => moveItem(idx, -1)}
                    aria-label="Move question up"
                    className="rounded-md border border-slate-200 bg-white p-1.5 text-slate-600 disabled:opacity-35"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === draft.items.length - 1}
                    onClick={() => moveItem(idx, 1)}
                    aria-label="Move question down"
                    className="rounded-md border border-slate-200 bg-white p-1.5 text-slate-600 disabled:opacity-35"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    aria-label="Delete question"
                    className="rounded-md p-1.5 text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700">Question</label>
                <input
                  type="text"
                  value={item.question}
                  onChange={(e) => updateItem(item.id, { question: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">Answer</label>
                <textarea
                  rows={3}
                  value={item.answer}
                  onChange={(e) => updateItem(item.id, { answer: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                />
              </div>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={addItem}
          className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-slate-300 bg-white px-4 py-2 text-sm font-medium text-[#0b2131] hover:border-[#0077e6] hover:text-[#0077e6]"
        >
          <Plus className="h-4 w-4" />
          Add FAQ Item
        </button>
      </section>
    </div>
  );
}
