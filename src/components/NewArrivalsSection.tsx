import { ArrowRight, Plus, Check } from 'lucide-react';
import { CategoryVisual } from './CategoryVisual.tsx';
import { useInquiryList } from './InquiryListContext.tsx';
import type { SiteData, ProductItem } from '../types.ts';
import type { AppRoute } from './Header.tsx';

interface NewArrivalsSectionProps {
  site: SiteData;
  onSelectProduct: (product: ProductItem) => void;
  onNavigate: (path: AppRoute) => void;
}

export function NewArrivalsSection({
  site,
  onSelectProduct,
  onNavigate,
}: NewArrivalsSectionProps) {
  const { newArrivals, products, categories } = site;
  const { addItem, hasItem } = useInquiryList();

  if (!newArrivals || !newArrivals.showSection) return null;

  const newItems = products.filter((p) => p.isNew).slice(0, 4);
  if (newItems.length === 0) return null;

  const categoryById = Object.fromEntries(categories.map((c) => [c.id, c]));

  return (
    <section className="border-t border-slate-200 bg-white py-16 lg:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-[#0077e6]">Fresh Inventory</p>
            <h2 className="mt-1 font-display text-3xl font-bold tracking-tight text-[#0b2131]">
              {newArrivals.heading}
            </h2>
            {newArrivals.subheading && (
              <p className="mt-2 text-base leading-relaxed text-slate-600">
                {newArrivals.subheading}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/categories?filter=new' as AppRoute)}
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-sm font-semibold text-[#0077e6] hover:text-[#005fc4]"
          >
            View All New Arrivals
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {newItems.map((product) => {
            const cat = categoryById[product.categoryId];
            const added = hasItem(product.id);
            return (
              <article
                key={product.id}
                className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0077e6]/40 hover:shadow-md"
              >
                <button
                  type="button"
                  onClick={() => onSelectProduct(product)}
                  className="text-left focus:outline-none"
                >
                  <CategoryVisual
                    imageUrl={product.imageUrl}
                    iconKey={cat?.iconKey || 'package'}
                    title={product.name}
                    subtitle={product.sku}
                    variant="light"
                    className="aspect-[4/3] w-full"
                  />
                </button>
                <div className="flex flex-1 flex-col p-4">
                  <p className="text-xs text-slate-500">
                    {cat?.name || 'Wholesale'} <span aria-hidden="true">&middot;</span>{' '}
                    <span className="font-medium text-[#0077e6]">New</span>
                  </p>
                  <button
                    type="button"
                    onClick={() => onSelectProduct(product)}
                    className="mt-1.5 text-left"
                  >
                    <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-[#0b2131] group-hover:text-[#0077e6]">
                      {product.name}
                    </h3>
                  </button>
                  <p className="mt-1 font-mono text-[11px] tabular-nums text-slate-500">
                    {product.sku}
                  </p>
                  <div className="mt-auto pt-4 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => addItem(product)}
                      className={`inline-flex flex-1 items-center justify-center gap-1 rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                        added
                          ? 'bg-emerald-700 text-white hover:bg-emerald-800'
                          : 'bg-[#f6f8fa] text-[#0b2131] border border-slate-200 hover:border-[#0077e6] hover:bg-[#0077e6] hover:text-white'
                      }`}
                    >
                      {added ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                      {added ? 'In List' : 'Add to List'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectProduct(product)}
                      className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 hover:border-slate-300 hover:text-[#0b2131]"
                    >
                      Details
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
