import { useMemo, useState, useEffect } from 'react';
import { Search, LayoutGrid, List, ArrowRight, X, Plus, Check } from 'lucide-react';
import { CategoryVisual } from '../components/CategoryVisual.tsx';
import { ProductQuickViewModal } from '../components/ProductQuickViewModal.tsx';
import { useInquiryList } from '../components/InquiryListContext.tsx';
import type { SiteData, ProductAvailability, CategoryItem, ProductItem } from '../types.ts';
import type { AppRoute } from '../components/Header.tsx';

interface CategoriesPageProps {
  site: SiteData;
  initialCategorySlug?: string;
  initialFilter?: 'all' | 'in_stock' | 'featured' | 'new';
  onNavigate: (path: AppRoute) => void;
}

const AVAILABILITY_LABELS: Record<ProductAvailability, { label: string; className: string }> = {
  in_stock: { label: 'In Stock', className: 'text-emerald-700' },
  low_stock: { label: 'Low Stock', className: 'text-amber-700' },
  call_ahead: { label: 'Call Ahead', className: 'text-[#0077e6]' },
};

export function CategoriesPage({
  site,
  initialCategorySlug = '',
  initialFilter = 'all',
  onNavigate,
}: CategoriesPageProps) {
  const { categories, products, general } = site;
  const { addItem, hasItem } = useInquiryList();
  const [selectedSlug, setSelectedSlug] = useState<string>(initialCategorySlug || 'all');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'in_stock' | 'featured' | 'new'>(initialFilter);
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [selectedProduct, setSelectedProduct] = useState<ProductItem | null>(null);

  useEffect(() => {
    setSelectedSlug(initialCategorySlug || 'all');
  }, [initialCategorySlug]);

  useEffect(() => {
    setFilterMode(initialFilter);
  }, [initialFilter]);

  const categoryById = useMemo(() => {
    const map: Record<string, CategoryItem> = {};
    for (const c of categories) map[c.id] = c;
    return map;
  }, [categories]);

  const countByCategory = useMemo(() => {
    const map: Record<string, number> = {};
    for (const p of products) map[p.categoryId] = (map[p.categoryId] || 0) + 1;
    return map;
  }, [products]);

  const activeCategory = categories.find((c) => c.slug === selectedSlug) || null;

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      if (activeCategory && p.categoryId !== activeCategory.id) return false;
      if (filterMode === 'in_stock' && p.availability !== 'in_stock') return false;
      if (filterMode === 'featured' && !p.featured) return false;
      if (filterMode === 'new' && !p.isNew) return false;
      if (!q) return true;
      const catName = categoryById[p.categoryId]?.name.toLowerCase() || '';
      return (
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        catName.includes(q)
      );
    });
  }, [products, activeCategory, filterMode, searchQuery, categoryById]);

  const handleInquire = (productName: string, sku: string) => {
    const ref = encodeURIComponent(`${sku} - ${productName}`);
    onNavigate(`/contact?product=${ref}` as AppRoute);
  };

  return (
    <div className="bg-white">
      {/* Page header */}
      <section className="border-b border-slate-200 bg-[#f6f8fa] py-12 lg:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-sm font-medium text-[#0077e6]">Wholesale Catalog</p>
          <h1 className="mt-2 max-w-2xl text-3xl font-bold tracking-tight text-[#0b2131] sm:text-4xl">
            Categories &amp; In-Store Inventory
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-slate-600">
            Browse our departments below and filter items by category, keyword, or availability.{' '}
            {general.inStoreOnlyLabel}.
          </p>
        </div>
      </section>

      {/* Main Category Visual Cards */}
      <section className="border-b border-slate-200 py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-6 flex items-center justify-between gap-4">
            <h2 className="text-lg font-semibold text-[#0b2131]">
              Main Departments
            </h2>
            {selectedSlug !== 'all' && (
              <button
                type="button"
                onClick={() => setSelectedSlug('all')}
                className="text-sm font-medium text-[#0077e6] hover:text-[#005fc4]"
              >
                Show All Departments
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {categories.map((cat) => {
              const isSelected = selectedSlug === cat.slug;
              const count = countByCategory[cat.id] || 0;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedSlug(isSelected ? 'all' : cat.slug)}
                  className={`group flex flex-col overflow-hidden rounded-xl border text-left transition-all duration-200 ${
                    isSelected
                      ? 'border-[#0077e6] ring-2 ring-[#0077e6]/20 bg-white'
                      : 'border-slate-200 bg-white hover:-translate-y-0.5 hover:border-slate-300'
                  }`}
                >
                  <CategoryVisual
                    imageUrl={cat.imageUrl}
                    iconKey={cat.iconKey}
                    title={cat.name}
                    variant={isSelected ? 'navy' : 'light'}
                    className="aspect-[16/10] w-full"
                  />
                  <div className="p-3.5 sm:p-4">
                    <p
                      className={`text-sm font-semibold sm:text-base ${
                        isSelected ? 'text-[#0077e6]' : 'text-[#0b2131]'
                      }`}
                    >
                      {cat.name}
                    </p>
                    <p className="mt-1 text-xs tabular-nums text-slate-500">
                      {count} {count === 1 ? 'item' : 'items'}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Filter toolbar + dynamic items */}
      <section className="py-12 lg:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 lg:flex-row lg:items-center lg:justify-between">
            {/* Search */}
            <div className="relative w-full lg:max-w-sm">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search SKU, product, or brand..."
                className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-9 pr-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0077e6] focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-600"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {/* Filter segmented controls + view toggle */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center rounded-lg bg-slate-100 p-1">
                {(
                  [
                    { key: 'all', label: 'All' },
                    { key: 'in_stock', label: 'In Stock' },
                    { key: 'featured', label: 'Featured' },
                    { key: 'new', label: 'New' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => setFilterMode(opt.key)}
                    className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                      filterMode === opt.key
                        ? 'bg-white text-[#0b2131] shadow-xs'
                        : 'text-slate-600 hover:text-[#0b2131]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <div className="inline-flex items-center rounded-lg border border-slate-200 bg-white p-1">
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  aria-label="Grid view"
                  className={`rounded-md p-1.5 transition-colors ${
                    viewMode === 'grid'
                      ? 'bg-[#0b2131] text-white'
                      : 'text-slate-500 hover:text-[#0b2131]'
                  }`}
                >
                  <LayoutGrid className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('table')}
                  aria-label="Table view"
                  className={`rounded-md p-1.5 transition-colors ${
                    viewMode === 'table'
                      ? 'bg-[#0b2131] text-white'
                      : 'text-slate-500 hover:text-[#0b2131]'
                  }`}
                >
                  <List className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Result summary */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-2 text-sm text-slate-600">
            <p>
              Showing <span className="font-semibold tabular-nums text-[#0b2131]">{filteredProducts.length}</span>{' '}
              wholesale {filteredProducts.length === 1 ? 'item' : 'items'}
              {activeCategory ? ` in ${activeCategory.name}` : ' across all departments'}
            </p>
            <p className="text-xs text-slate-500">
              Pricing provided in-store or via wholesale inquiry
            </p>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="mt-10 rounded-xl border border-slate-200 bg-[#f6f8fa] px-6 py-14 text-center">
              <p className="text-base font-semibold text-[#0b2131]">No matching items found</p>
              <p className="mt-1.5 text-sm text-slate-600">
                Try clearing your search or choosing a different department.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedSlug('all');
                  setSearchQuery('');
                  setFilterMode('all');
                }}
                className="mt-5 rounded-lg bg-[#0b2131] px-4 py-2 text-sm font-medium text-white hover:bg-[#133248]"
              >
                Reset Filters
              </button>
            </div>
          ) : viewMode === 'grid' ? (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredProducts.map((product) => {
                const cat = categoryById[product.categoryId];
                const avail = AVAILABILITY_LABELS[product.availability];
                const inList = hasItem(product.id);
                return (
                  <article
                    key={product.id}
                    className="group flex h-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-sm"
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedProduct(product)}
                      className="text-left focus:outline-none"
                    >
                      <CategoryVisual
                        imageUrl={product.imageUrl}
                        iconKey={cat?.iconKey || 'package'}
                        title={product.name}
                        subtitle={product.sku}
                        variant="light"
                        className="aspect-[16/10] w-full"
                      />
                    </button>
                    <div className="flex flex-1 flex-col p-5">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                        <span>{cat?.name || 'Wholesale'}</span>
                        <span aria-hidden="true">&middot;</span>
                        <span className={`font-medium ${avail.className}`}>{avail.label}</span>
                        {product.isNew && (
                          <>
                            <span aria-hidden="true">&middot;</span>
                            <span className="font-medium text-[#0077e6]">New</span>
                          </>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => setSelectedProduct(product)}
                        className="mt-2 text-left"
                      >
                        <h3 className="text-base font-semibold text-[#0b2131] group-hover:text-[#0077e6]">
                          {product.name}
                        </h3>
                      </button>
                      <p className="mt-0.5 text-xs font-medium text-slate-500">
                        {product.brand}
                      </p>
                      <p className="mt-2.5 flex-1 text-sm leading-relaxed text-slate-600">
                        {product.description}
                      </p>

                      <div className="mt-5 border-t border-slate-100 pt-4">
                        <p className="text-xs text-slate-500">
                          Pack format:{' '}
                          <span className="font-medium tabular-nums text-slate-800">
                            {product.packSize}
                          </span>
                        </p>
                        <div className="mt-3 flex gap-2">
                          <button
                            type="button"
                            onClick={() => addItem(product)}
                            className={`inline-flex flex-1 items-center justify-center gap-1 rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                              inList
                                ? 'bg-emerald-700 text-white hover:bg-emerald-800'
                                : 'border border-slate-200 bg-[#f6f8fa] text-[#0b2131] hover:border-[#0077e6] hover:bg-[#0077e6] hover:text-white'
                            }`}
                          >
                            {inList ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                            {inList ? 'In List' : 'Add to List'}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleInquire(product.name, product.sku)}
                            className="inline-flex items-center justify-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-[#0b2131] transition-colors hover:border-[#0077e6] hover:text-[#0077e6]"
                          >
                            Inquire
                            <ArrowRight className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="mt-8 overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full min-w-[720px] border-collapse text-left text-sm">
                <thead className="border-b border-slate-200 bg-[#f6f8fa] text-xs font-semibold text-slate-600">
                  <tr>
                    <th className="px-4 py-3">SKU</th>
                    <th className="px-4 py-3">Product</th>
                    <th className="px-4 py-3">Department</th>
                    <th className="px-4 py-3">Pack Size</th>
                    <th className="px-4 py-3">Availability</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white">
                  {filteredProducts.map((product) => {
                    const cat = categoryById[product.categoryId];
                    const avail = AVAILABILITY_LABELS[product.availability];
                    return (
                      <tr key={product.id} className="hover:bg-slate-50/70">
                        <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs tabular-nums text-slate-600">
                          {product.sku}
                        </td>
                        <td className="px-4 py-3.5">
                          <button
                            type="button"
                            onClick={() => setSelectedProduct(product)}
                            className="text-left"
                          >
                            <p className="font-semibold text-[#0b2131] hover:text-[#0077e6]">
                              {product.name}
                            </p>
                            <p className="text-xs text-slate-500">{product.brand}</p>
                          </button>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-slate-600">
                          {cat?.name || 'General'}
                        </td>
                        <td className="px-4 py-3.5 text-xs tabular-nums text-slate-700">
                          {product.packSize}
                        </td>
                        <td className={`whitespace-nowrap px-4 py-3.5 text-xs font-medium ${avail.className}`}>
                          {avail.label}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-right">
                          <div className="inline-flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() => addItem(product)}
                              className={`text-xs font-semibold ${
                                hasItem(product.id)
                                  ? 'text-emerald-700'
                                  : 'text-slate-600 hover:text-[#0b2131]'
                              }`}
                            >
                              {hasItem(product.id) ? 'In List' : '+ List'}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleInquire(product.name, product.sku)}
                              className="text-xs font-semibold text-[#0077e6] hover:text-[#005fc4]"
                            >
                              Inquire
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>

      <ProductQuickViewModal
        product={selectedProduct}
        category={selectedProduct ? categoryById[selectedProduct.categoryId] : undefined}
        onClose={() => setSelectedProduct(null)}
        onNavigate={onNavigate}
      />
    </div>
  );
}
