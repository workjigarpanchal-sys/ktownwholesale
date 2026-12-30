import { useState, type ChangeEvent, type FormEvent } from 'react';
import { Plus, Pencil, Trash2, Upload, X, Check } from 'lucide-react';
import {
  createCategory,
  updateCategory,
  deleteCategory,
  createProduct,
  updateProduct,
  deleteProduct,
  uploadAdminImage,
} from '../../api.ts';
import { CATEGORY_ICON_OPTIONS, CategoryVisual } from '../CategoryVisual.tsx';
import type {
  CategoryItem,
  ProductItem,
  CategoryIconKey,
  ProductAvailability,
} from '../../types.ts';

interface CatalogManagerProps {
  categories: CategoryItem[];
  products: ProductItem[];
  onRefresh: () => Promise<void>;
  onToast: (msg: string, type?: 'success' | 'error') => void;
}

export function CatalogManager({
  categories,
  products,
  onRefresh,
  onToast,
}: CatalogManagerProps) {
  const [tab, setTab] = useState<'categories' | 'products'>('categories');

  // Category modal/form state
  const [editingCategory, setEditingCategory] = useState<CategoryItem | null>(null);
  const [showCatForm, setShowCatForm] = useState(false);
  const [catName, setCatName] = useState('');
  const [catSlug, setCatSlug] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [catImageUrl, setCatImageUrl] = useState('');
  const [catIconKey, setCatIconKey] = useState<CategoryIconKey>('leaf');
  const [catSortOrder, setCatSortOrder] = useState(1);
  const [catFeatured, setCatFeatured] = useState(true);
  const [catSaving, setCatSaving] = useState(false);

  // Product modal/form state
  const [editingProduct, setEditingProduct] = useState<ProductItem | null>(null);
  const [showProdForm, setShowProdForm] = useState(false);
  const [prodFilterCat, setProdFilterCat] = useState<string>('all');
  const [prodName, setProdName] = useState('');
  const [prodSku, setProdSku] = useState('');
  const [prodBrand, setProdBrand] = useState('');
  const [prodCategoryId, setProdCategoryId] = useState('');
  const [prodPackSize, setProdPackSize] = useState('');
  const [prodDesc, setProdDesc] = useState('');
  const [prodImageUrl, setProdImageUrl] = useState('');
  const [prodAvailability, setProdAvailability] = useState<ProductAvailability>('in_stock');
  const [prodFeatured, setProdFeatured] = useState(false);
  const [prodIsNew, setProdIsNew] = useState(false);
  const [prodSaving, setProdSaving] = useState(false);

  const [uploading, setUploading] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const handleImageFile = (
    e: ChangeEvent<HTMLInputElement>,
    onUrl: (url: string) => void,
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      onToast('Upload a PNG, JPEG, or WebP image.', 'error');
      return;
    }
    if (file.size > 2.5 * 1024 * 1024) {
      onToast('Image must be smaller than 2.5 MB.', 'error');
      return;
    }
    setUploading(true);
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const res = await uploadAdminImage(String(reader.result || ''));
        onUrl(res.url);
        onToast('Image uploaded successfully.');
      } catch (err) {
        onToast(err instanceof Error ? err.message : 'Upload failed.', 'error');
      } finally {
        setUploading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  // Category handlers
  const openNewCategory = () => {
    setEditingCategory(null);
    setCatName('');
    setCatSlug('');
    setCatDesc('');
    setCatImageUrl('');
    setCatIconKey('package');
    setCatSortOrder(categories.length + 1);
    setCatFeatured(true);
    setShowCatForm(true);
  };

  const openEditCategory = (cat: CategoryItem) => {
    setEditingCategory(cat);
    setCatName(cat.name);
    setCatSlug(cat.slug);
    setCatDesc(cat.shortDescription);
    setCatImageUrl(cat.imageUrl);
    setCatIconKey(cat.iconKey);
    setCatSortOrder(cat.sortOrder);
    setCatFeatured(cat.featured);
    setShowCatForm(true);
  };

  const saveCategory = async (e: FormEvent) => {
    e.preventDefault();
    if (!catName.trim()) {
      onToast('Category name is required.', 'error');
      return;
    }
    setCatSaving(true);
    try {
      const payload = {
        name: catName.trim(),
        slug: catSlug.trim(),
        shortDescription: catDesc.trim(),
        imageUrl: catImageUrl.trim(),
        iconKey: catIconKey,
        sortOrder: Number(catSortOrder) || 1,
        featured: catFeatured,
      };
      if (editingCategory) {
        await updateCategory(editingCategory.id, payload);
        onToast('Category updated.');
      } else {
        await createCategory(payload);
        onToast('Category added.');
      }
      setShowCatForm(false);
      await onRefresh();
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Failed to save category.', 'error');
    } finally {
      setCatSaving(false);
    }
  };

  const removeCategory = async (id: string) => {
    try {
      await deleteCategory(id);
      setConfirmDeleteId(null);
      onToast('Category removed.');
      await onRefresh();
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Failed to delete category.', 'error');
    }
  };

  // Product handlers
  const openNewProduct = () => {
    setEditingProduct(null);
    setProdName('');
    setProdSku('');
    setProdBrand('');
    setProdCategoryId(categories[0]?.id || '');
    setProdPackSize('');
    setProdDesc('');
    setProdImageUrl('');
    setProdAvailability('in_stock');
    setProdFeatured(false);
    setProdIsNew(true);
    setShowProdForm(true);
  };

  const openEditProduct = (prod: ProductItem) => {
    setEditingProduct(prod);
    setProdName(prod.name);
    setProdSku(prod.sku);
    setProdBrand(prod.brand);
    setProdCategoryId(prod.categoryId);
    setProdPackSize(prod.packSize);
    setProdDesc(prod.description);
    setProdImageUrl(prod.imageUrl);
    setProdAvailability(prod.availability);
    setProdFeatured(prod.featured);
    setProdIsNew(prod.isNew);
    setShowProdForm(true);
  };

  const saveProduct = async (e: FormEvent) => {
    e.preventDefault();
    if (!prodName.trim() || !prodCategoryId) {
      onToast('Product name and category are required.', 'error');
      return;
    }
    setProdSaving(true);
    try {
      const payload = {
        name: prodName.trim(),
        sku: prodSku.trim(),
        brand: prodBrand.trim(),
        categoryId: prodCategoryId,
        packSize: prodPackSize.trim(),
        description: prodDesc.trim(),
        imageUrl: prodImageUrl.trim(),
        availability: prodAvailability,
        featured: prodFeatured,
        isNew: prodIsNew,
      };
      if (editingProduct) {
        await updateProduct(editingProduct.id, payload);
        onToast('Product updated.');
      } else {
        await createProduct(payload);
        onToast('Product added.');
      }
      setShowProdForm(false);
      await onRefresh();
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Failed to save product.', 'error');
    } finally {
      setProdSaving(false);
    }
  };

  const removeProduct = async (id: string) => {
    try {
      await deleteProduct(id);
      setConfirmDeleteId(null);
      onToast('Product removed.');
      await onRefresh();
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Failed to delete product.', 'error');
    }
  };

  const categoryMap: Record<string, string> = {};
  for (const c of categories) categoryMap[c.id] = c.name;

  const visibleProducts =
    prodFilterCat === 'all'
      ? products
      : products.filter((p) => p.categoryId === prodFilterCat);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex rounded-lg bg-slate-200/70 p-1">
          <button
            type="button"
            onClick={() => setTab('categories')}
            className={`rounded-md px-4 py-1.5 text-sm font-medium transition-colors ${
              tab === 'categories'
                ? 'bg-white text-[#0b2131] shadow-xs'
                : 'text-slate-600 hover:text-[#0b2131]'
            }`}
          >
            Categories ({categories.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('products')}
            className={`rounded-md px-4 py-1.5 text-sm font-medium transition-colors ${
              tab === 'products'
                ? 'bg-white text-[#0b2131] shadow-xs'
                : 'text-slate-600 hover:text-[#0b2131]'
            }`}
          >
            Products ({products.length})
          </button>
        </div>

        <button
          type="button"
          onClick={tab === 'categories' ? openNewCategory : openNewProduct}
          className="inline-flex items-center gap-2 rounded-lg bg-[#0077e6] px-4 py-2 text-sm font-semibold text-white hover:bg-[#005fc4]"
        >
          <Plus className="h-4 w-4" />
          Add {tab === 'categories' ? 'Category' : 'Product'}
        </button>
      </div>

      {/* Categories List */}
      {tab === 'categories' && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white"
            >
              <CategoryVisual
                imageUrl={cat.imageUrl}
                iconKey={cat.iconKey}
                title={cat.name}
                variant="navy"
                className="aspect-[16/9] w-full"
              />
              <div className="flex flex-1 flex-col p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-semibold text-[#0b2131]">{cat.name}</h3>
                    <p className="text-xs text-slate-500">
                      Order {cat.sortOrder} &middot; {cat.featured ? 'Featured on Home' : 'Categories Only'}
                    </p>
                  </div>
                </div>
                <p className="mt-2 flex-1 text-xs leading-relaxed text-slate-600">
                  {cat.shortDescription}
                </p>
                <div className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-3">
                  <button
                    type="button"
                    onClick={() => openEditCategory(cat)}
                    className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </button>
                  {confirmDeleteId === cat.id ? (
                    <div className="ml-auto flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => removeCategory(cat.id)}
                        className="rounded-md bg-red-600 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-red-700"
                      >
                        Confirm
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="rounded-md px-2 py-1.5 text-xs text-slate-600 hover:bg-slate-100"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(cat.id)}
                      className="ml-auto inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Products List */}
      {tab === 'products' && (
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <label htmlFor="admin-cat-filter" className="text-sm font-medium text-slate-700">
              Department:
            </label>
            <select
              id="admin-cat-filter"
              value={prodFilterCat}
              onChange={(e) => setProdFilterCat(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              <option value="all">All Departments ({products.length})</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
            <table className="w-full min-w-[700px] border-collapse text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <tr>
                  <th className="px-4 py-3">SKU</th>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {visibleProducts.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/70">
                    <td className="whitespace-nowrap px-4 py-3 font-mono text-xs tabular-nums text-slate-600">
                      {p.sku}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-[#0b2131]">{p.name}</p>
                      <p className="text-xs text-slate-500">{p.packSize}</p>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-600">
                      {categoryMap[p.categoryId] || 'Unassigned'}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-700">
                      {p.availability === 'in_stock'
                        ? 'In Stock'
                        : p.availability === 'low_stock'
                          ? 'Low Stock'
                          : 'Call Ahead'}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEditProduct(p)}
                          className="rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                        >
                          Edit
                        </button>
                        {confirmDeleteId === p.id ? (
                          <>
                            <button
                              type="button"
                              onClick={() => removeProduct(p.id)}
                              className="rounded-md bg-red-600 px-2.5 py-1 text-xs font-medium text-white"
                            >
                              Delete
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="text-xs text-slate-500"
                            >
                              Cancel
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(p.id)}
                            className="rounded-md px-2 py-1 text-xs font-medium text-red-600 hover:bg-red-50"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Category Modal */}
      {showCatForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form
            onSubmit={saveCategory}
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <h2 className="text-lg font-bold text-[#0b2131]">
                {editingCategory ? 'Edit Category' : 'Add Category'}
              </h2>
              <button
                type="button"
                onClick={() => setShowCatForm(false)}
                className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700">Name *</label>
                <input
                  type="text"
                  required
                  value={catName}
                  onChange={(e) => setCatName(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-slate-700">URL Slug</label>
                  <input
                    type="text"
                    value={catSlug}
                    onChange={(e) => setCatSlug(e.target.value)}
                    placeholder="auto-generated"
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700">Display Order</label>
                  <input
                    type="number"
                    min={1}
                    value={catSortOrder}
                    onChange={(e) => setCatSortOrder(Number(e.target.value))}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Short Description</label>
                <textarea
                  rows={2}
                  value={catDesc}
                  onChange={(e) => setCatDesc(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Icon Fallback Preset</label>
                <select
                  value={catIconKey}
                  onChange={(e) => setCatIconKey(e.target.value as CategoryIconKey)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  {CATEGORY_ICON_OPTIONS.map((opt) => (
                    <option key={opt.key} value={opt.key}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">
                  Category Image URL (Optional)
                </label>
                <div className="mt-1 flex gap-2">
                  <input
                    type="text"
                    value={catImageUrl}
                    onChange={(e) => setCatImageUrl(e.target.value)}
                    placeholder="https://... or upload a file"
                    className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50">
                    <Upload className="h-3.5 w-3.5" />
                    {uploading ? 'Uploading...' : 'Upload'}
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="hidden"
                      onChange={(e) => handleImageFile(e, setCatImageUrl)}
                    />
                  </label>
                </div>
              </div>
              <label className="flex items-center gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={catFeatured}
                  onChange={(e) => setCatFeatured(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-[#0077e6]"
                />
                Feature on Home Page
              </label>
            </div>

            <div className="mt-6 flex justify-end gap-3 border-t border-slate-200 pt-4">
              <button
                type="button"
                onClick={() => setShowCatForm(false)}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={catSaving}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0077e6] px-5 py-2 text-sm font-semibold text-white hover:bg-[#005fc4] disabled:opacity-60"
              >
                <Check className="h-4 w-4" />
                {catSaving ? 'Saving...' : 'Save Category'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Product Modal */}
      {showProdForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form
            onSubmit={saveProduct}
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <h2 className="text-lg font-bold text-[#0b2131]">
                {editingProduct ? 'Edit Product' : 'Add Product'}
              </h2>
              <button
                type="button"
                onClick={() => setShowProdForm(false)}
                className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700">Product Name *</label>
                <input
                  type="text"
                  required
                  value={prodName}
                  onChange={(e) => setProdName(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-slate-700">Category *</label>
                  <select
                    required
                    value={prodCategoryId}
                    onChange={(e) => setProdCategoryId(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700">SKU</label>
                  <input
                    type="text"
                    value={prodSku}
                    onChange={(e) => setProdSku(e.target.value)}
                    placeholder="e.g. KT-CW-209"
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-slate-700">Brand / Line</label>
                  <input
                    type="text"
                    value={prodBrand}
                    onChange={(e) => setProdBrand(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700">Availability</label>
                  <select
                    value={prodAvailability}
                    onChange={(e) => setProdAvailability(e.target.value as ProductAvailability)}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  >
                    <option value="in_stock">In Stock</option>
                    <option value="low_stock">Low Stock</option>
                    <option value="call_ahead">Call Ahead</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Case / Pack Format</label>
                <input
                  type="text"
                  value={prodPackSize}
                  onChange={(e) => setProdPackSize(e.target.value)}
                  placeholder="e.g. 24 Units / Display Box"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Description</label>
                <textarea
                  rows={2}
                  value={prodDesc}
                  onChange={(e) => setProdDesc(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">
                  Product Image URL (Optional)
                </label>
                <div className="mt-1 flex gap-2">
                  <input
                    type="text"
                    value={prodImageUrl}
                    onChange={(e) => setProdImageUrl(e.target.value)}
                    placeholder="https://... or upload a file"
                    className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50">
                    <Upload className="h-3.5 w-3.5" />
                    {uploading ? 'Uploading...' : 'Upload'}
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="hidden"
                      onChange={(e) => handleImageFile(e, setProdImageUrl)}
                    />
                  </label>
                </div>
              </div>
              <div className="flex flex-wrap gap-6 pt-1 text-sm text-slate-700">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={prodFeatured}
                    onChange={(e) => setProdFeatured(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-[#0077e6]"
                  />
                  Featured Item
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={prodIsNew}
                    onChange={(e) => setProdIsNew(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-[#0077e6]"
                  />
                  Mark as New Arrival
                </label>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3 border-t border-slate-200 pt-4">
              <button
                type="button"
                onClick={() => setShowProdForm(false)}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={prodSaving}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0077e6] px-5 py-2 text-sm font-semibold text-white hover:bg-[#005fc4] disabled:opacity-60"
              >
                <Check className="h-4 w-4" />
                {prodSaving ? 'Saving...' : 'Save Product'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
