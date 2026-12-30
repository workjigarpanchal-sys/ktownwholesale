import { useEffect, useState } from 'react';
import { X, Plus, Minus, Trash2, ClipboardList, Check, Copy, ArrowRight } from 'lucide-react';
import { useInquiryList } from './InquiryListContext.tsx';
import type { AppRoute } from './Header.tsx';

interface InquiryListDrawerProps {
  onNavigate: (path: AppRoute) => void;
}

export function InquiryListDrawer({ onNavigate }: InquiryListDrawerProps) {
  const {
    items,
    isOpen,
    setIsOpen,
    removeItem,
    updateCases,
    clearList,
    buildSummaryText,
  } = useInquiryList();
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, setIsOpen]);

  if (!isOpen) return null;

  const handleCopy = async () => {
    const text = buildSummaryText();
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard restrictions
    }
  };

  const handleSendToContact = () => {
    const compact = items
      .map((i) => `${i.sku} (${i.name}, x${i.cases})`)
      .join('; ')
      .slice(0, 600);
    setIsOpen(false);
    onNavigate(`/contact?product=${encodeURIComponent(compact)}` as AppRoute);
  };

  return (
    <div
      className="fixed inset-0 z-[80] flex justify-end bg-[#071722]/60 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Call-Ahead Inquiry List"
      onClick={(e) => {
        if (e.target === e.currentTarget) setIsOpen(false);
      }}
    >
      <div className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <ClipboardList className="h-5 w-5 text-[#0077e6]" />
            <div>
              <h2 className="font-display text-base font-bold text-[#0b2131]">
                Call-Ahead Inquiry List
              </h2>
              <p className="text-xs text-slate-500">
                Bundle SKUs to confirm stock before your visit
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            aria-label="Close inquiry list"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-[#0b2131]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <ClipboardList className="h-10 w-10 text-slate-300" />
              <p className="mt-3 text-sm font-semibold text-[#0b2131]">
                Your inquiry list is empty
              </p>
              <p className="mt-1 max-w-xs text-xs leading-relaxed text-slate-500">
                Add items from our Categories page to ask about case pricing and availability in a single message.
              </p>
              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  onNavigate('/categories');
                }}
                className="mt-5 rounded-lg bg-[#0b2131] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0077e6]"
              >
                Browse Categories
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-slate-200">
              {items.map((item) => (
                <li key={item.productId} className="py-4 first:pt-0">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-mono text-xs text-[#0077e6]">{item.sku}</p>
                      <p className="mt-0.5 text-sm font-semibold text-[#0b2131]">
                        {item.name}
                      </p>
                      {item.packSize && (
                        <p className="mt-0.5 text-xs text-slate-500">{item.packSize}</p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(item.productId)}
                      aria-label={`Remove ${item.name}`}
                      className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-3 flex items-center justify-between">
                    <span className="text-xs text-slate-500">Estimated cases / units</span>
                    <div className="inline-flex items-center rounded-lg border border-slate-200 bg-[#f6f8fa]">
                      <button
                        type="button"
                        onClick={() => updateCases(item.productId, -1)}
                        aria-label="Decrease quantity"
                        className="flex h-8 w-8 items-center justify-center text-slate-600 hover:text-[#0b2131]"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="min-w-[2.25rem] text-center font-mono text-xs font-semibold tabular-nums text-[#0b2131]">
                        {item.cases}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateCases(item.productId, 1)}
                        aria-label="Increase quantity"
                        className="flex h-8 w-8 items-center justify-center text-slate-600 hover:text-[#0b2131]"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="border-t border-slate-200 bg-[#f6f8fa] p-5 space-y-2.5">
            <p className="text-[11px] leading-relaxed text-slate-500">
              This is not an online checkout. Submitting sends a stock-check inquiry for in-store pickup.
            </p>
            <button
              type="button"
              onClick={handleSendToContact}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#0077e6] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#005fc4]"
            >
              Send List to Contact Form
              <ArrowRight className="h-4 w-4" />
            </button>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-[#0b2131] hover:bg-slate-50"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Copied List' : 'Copy List'}
              </button>
              <button
                type="button"
                onClick={clearList}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-600 hover:bg-red-50 hover:text-red-600"
              >
                Clear
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
