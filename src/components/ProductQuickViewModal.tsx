import { useEffect, useState } from 'react';
import { X, Copy, Check, Plus, ClipboardCheck, ArrowRight } from 'lucide-react';
import { CategoryVisual } from './CategoryVisual.tsx';
import { useInquiryList } from './InquiryListContext.tsx';
import type { ProductItem, CategoryItem, ProductAvailability } from '../types.ts';
import type { AppRoute } from './Header.tsx';

const AVAILABILITY_META: Record<ProductAvailability, { label: string; className: string }> = {
  in_stock: { label: 'In Stock', className: 'text-emerald-700' },
  low_stock: { label: 'Low Stock', className: 'text-amber-700' },
  call_ahead: { label: 'Call Ahead', className: 'text-[#0077e6]' },
};

interface ProductQuickViewModalProps {
  product: ProductItem | null;
  category?: CategoryItem;
  onClose: () => void;
  onNavigate: (path: AppRoute) => void;
}

export function ProductQuickViewModal({
  product,
  category,
  onClose,
  onNavigate,
}: ProductQuickViewModalProps) {
  const { addItem, hasItem, setIsOpen } = useInquiryList();
  const [copiedSku, setCopiedSku] = useState(false);

  useEffect(() => {
    if (!product) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [product, onClose]);

  if (!product) return null;

  const avail = AVAILABILITY_META[product.availability];
  const alreadyAdded = hasItem(product.id);

  const handleCopySku = async () => {
    try {
      await navigator.clipboard.writeText(product.sku);
      setCopiedSku(true);
      setTimeout(() => setCopiedSku(false), 1800);
    } catch {
      // ignore clipboard restrictions
    }
  };

  const handleInquireNow = () => {
    onClose();
    const ref = encodeURIComponent(`${product.sku} - ${product.name}`);
    onNavigate(`/contact?product=${ref}` as AppRoute);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={product.name}
      className="fixed inset-0 z-[85] flex items-center justify-center bg-[#071722]/70 p-4 backdrop-blur-[2px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative grid w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-2xl md:grid-cols-12">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product details"
          className="absolute right-3 top-3 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-slate-600 shadow-sm hover:bg-white hover:text-[#0b2131]"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Left visual */}
        <div className="bg-[#f6f8fa] md:col-span-6">
          <CategoryVisual
            imageUrl={product.imageUrl}
            iconKey={category?.iconKey || 'package'}
            title={product.name}
            subtitle={product.sku}
            variant="light"
            className="aspect-[4/3] h-full w-full md:aspect-auto md:min-h-[340px]"
          />
        </div>

        {/* Right details */}
        <div className="flex flex-col p-6 sm:p-7 md:col-span-6">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
            <span>{category?.name || 'Wholesale'}</span>
            <span aria-hidden="true">&middot;</span>
            <span className={`font-semibold ${avail.className}`}>{avail.label}</span>
            {product.isNew && (
              <>
                <span aria-hidden="true">&middot;</span>
                <span className="font-semibold text-[#0077e6]">New Arrival</span>
              </>
            )}
          </div>

          <h2 className="mt-2 font-display text-2xl font-bold leading-snug text-[#0b2131]">
            {product.name}
          </h2>
          {product.brand && (
            <p className="mt-1 text-sm font-medium text-slate-500">{product.brand}</p>
          )}

          {/* SKU copy row */}
          <div className="mt-4 flex items-center justify-between rounded-lg border border-slate-200 bg-[#f6f8fa] px-3 py-2 text-xs">
            <div>
              <span className="text-slate-500">SKU: </span>
              <span className="font-mono font-semibold text-[#0b2131]">{product.sku}</span>
            </div>
            <button
              type="button"
              onClick={handleCopySku}
              className="inline-flex items-center gap-1 font-medium text-[#0077e6] hover:text-[#005fc4]"
            >
              {copiedSku ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copiedSku ? 'Copied' : 'Copy'}
            </button>
          </div>

          <p className="mt-4 flex-1 text-sm leading-relaxed text-slate-600">
            {product.description}
          </p>

          <dl className="mt-4 border-t border-slate-200 pt-3 text-xs">
            <div className="flex justify-between gap-3">
              <dt className="text-slate-500">Pack format</dt>
              <dd className="text-right font-medium tabular-nums text-[#0b2131]">
                {product.packSize || 'Call warehouse'}
              </dd>
            </div>
          </dl>

          <div className="mt-6 space-y-2.5">
            <button
              type="button"
              onClick={() => {
                addItem(product);
                if (alreadyAdded) {
                  onClose();
                  setIsOpen(true);
                }
              }}
              className={`inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
                alreadyAdded
                  ? 'bg-emerald-700 text-white hover:bg-emerald-800'
                  : 'bg-[#0077e6] text-white hover:bg-[#005fc4]'
              }`}
            >
              {alreadyAdded ? (
                <>
                  <ClipboardCheck className="h-4 w-4" />
                  Added — Open Inquiry List
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4" />
                  Add to Inquiry List
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handleInquireNow}
              className="inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-[#0b2131] hover:border-[#0077e6] hover:text-[#0077e6]"
            >
              Ask About This Item Now
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <p className="mt-3 text-center text-[11px] text-slate-400">
            In-store wholesale pickup only &middot; Pricing confirmed by counter team
          </p>
        </div>
      </div>
    </div>
  );
}
