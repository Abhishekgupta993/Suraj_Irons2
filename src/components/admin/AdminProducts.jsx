import React, { useState } from 'react';
import { Plus, Edit3, Trash2, X, Upload, CheckCircle2, AlertTriangle } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { CATEGORIES } from '../../data/seedData';
import { formatINR, assetUrl } from '../../utils/format';
import { translateCategory, txProduct } from '../../data/translations';

const PRODUCT_CATS = CATEGORIES.filter((c) => c !== 'All Products');

const EMPTY_FORM = {
  name: '',
  category: PRODUCT_CATS[0],
  price: '',
  mrp: '',
  material: '',
  dimensions: '',
  weight: '',
  warranty: '3 Year Workshop Warranty',
  stock: 5,
  inStock: true,
  badge: 'New',
  image: '/images/iron-main-gate.png',
  description: '',
};

export default function AdminProducts() {
  const { products, addProduct, updateProduct, deleteProduct, language, t } = useApp();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const openAdd = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (prod) => {
    setEditingId(prod.id);
    setForm({
      name: prod.name || '',
      category: prod.category || PRODUCT_CATS[0],
      price: prod.price ?? '',
      mrp: prod.mrp ?? '',
      material: prod.material || '',
      dimensions: prod.dimensions || '',
      weight: prod.weight || '',
      warranty: prod.warranty || '',
      stock: prod.stock ?? 0,
      inStock: prod.inStock !== false,
      badge: prod.badge || '',
      image: prod.image || '/images/iron-main-gate.png',
      description: prod.description || '',
    });
    setModalOpen(true);
  };

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setForm((prev) => ({ ...prev, image: String(reader.result || prev.image) }));
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingId) {
      updateProduct(editingId, form);
    } else {
      addProduct(form);
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-900/90 p-4">
        <div>
          <h3 className="font-display text-lg font-bold text-white">
            {t('prodManagerTitle')} ({products.length})
          </h3>
          <p className="text-xs text-slate-400">
            {t('prodManagerSub')}
          </p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="btn-spark inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold text-white"
        >
          <Plus className="h-4 w-4" />
          {t('addNewProduct')}
        </button>
      </div>

      {/* Responsive Table */}
      <div
        tabIndex={0}
        role="region"
        aria-label="Products management table"
        className="table-wrapper rounded-2xl border border-slate-800 bg-slate-900/90"
      >
        <table className="w-full min-w-[700px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-slate-800 bg-slate-950/80 text-xs uppercase tracking-wider text-slate-400">
              <th className="px-4 py-3.5 font-bold">{t('productCol')}</th>
              <th className="px-4 py-3.5 font-bold">{t('categoryCol')}</th>
              <th className="px-4 py-3.5 font-bold">{t('priceCol')}</th>
              <th className="px-4 py-3.5 font-bold">{t('stockCol')}</th>
              <th className="px-4 py-3.5 text-right font-bold">{t('actionsCol')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {products.map((rawProd) => {
              const prod = txProduct(rawProd, language);
              const inStock = rawProd.inStock && rawProd.stock > 0;
              return (
                <tr key={rawProd.id} className="transition hover:bg-slate-800/40">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={assetUrl(prod.image)}
                        alt={prod.name}
                        onError={(e) => {
                          e.currentTarget.src = assetUrl('/images/iron-main-gate.png');
                        }}
                        className="h-12 w-16 shrink-0 rounded-lg object-cover"
                      />
                      <div>
                        <p className="font-bold text-white">{prod.name}</p>
                        <p className="text-xs text-slate-400">{prod.dimensions}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs font-medium text-slate-300">{translateCategory(rawProd.category, language)}</td>
                  <td className="px-4 py-3">
                    <p className="font-mono font-bold text-orange-400">{formatINR(rawProd.price)}</p>
                    {rawProd.mrp > rawProd.price && (
                      <p className="font-mono text-[11px] text-slate-500 line-through">
                        {formatINR(rawProd.mrp)}
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() =>
                        updateProduct(rawProd.id, {
                          inStock: !inStock,
                          stock: !inStock ? Math.max(1, rawProd.stock || 5) : 0,
                        })
                      }
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold transition ${
                        inStock
                          ? 'bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30'
                          : 'bg-rose-500/20 text-rose-300 hover:bg-rose-500/30'
                      }`}
                    >
                      <CheckCircle2 className="h-3 w-3" />
                      {inStock ? `${t('inStock')} (${rawProd.stock})` : t('outOfStock')}
                    </button>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEdit(rawProd)}
                        aria-label={`Edit ${prod.name}`}
                        className="rounded-lg border border-slate-700 bg-slate-800 p-2 text-sky-300 hover:border-sky-400"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(rawProd)}
                        aria-label={`Delete ${prod.name}`}
                        className="rounded-lg border border-slate-700 bg-slate-800 p-2 text-rose-300 hover:border-rose-400"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center overflow-y-auto bg-slate-950/85 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleSubmit}
            className="animate-modal-pop my-auto max-h-[88dvh] w-full max-w-2xl space-y-4 overflow-y-auto rounded-3xl border border-slate-700 bg-slate-900 p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl font-extrabold text-white">
                {editingId ? 'Edit Product' : 'Add New Product'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-bold text-slate-300">Product Name *</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-300">Category *</label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white"
                >
                  {PRODUCT_CATS.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-300">Badge Label</label>
                <input
                  value={form.badge}
                  onChange={(e) => setForm({ ...form, badge: e.target.value })}
                  placeholder="e.g., Bestseller / New"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-300">Selling Price (₹) *</label>
                <input
                  type="number"
                  required
                  min={1}
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 font-mono text-sm text-white"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-300">MRP / Strike Price (₹)</label>
                <input
                  type="number"
                  min={0}
                  value={form.mrp}
                  onChange={(e) => setForm({ ...form, mrp: e.target.value })}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 font-mono text-sm text-white"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-300">Stock Quantity *</label>
                <input
                  type="number"
                  min={0}
                  required
                  value={form.stock}
                  onChange={(e) =>
                    setForm({ ...form, stock: Number(e.target.value), inStock: Number(e.target.value) > 0 })
                  }
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 font-mono text-sm text-white"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-300">Warranty</label>
                <input
                  value={form.warranty}
                  onChange={(e) => setForm({ ...form, warranty: e.target.value })}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-300">Material Specs *</label>
                <input
                  required
                  value={form.material}
                  onChange={(e) => setForm({ ...form, material: e.target.value })}
                  placeholder="e.g., 16-Gauge Jindal MS Steel"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-300">Size / Dimensions *</label>
                <input
                  required
                  value={form.dimensions}
                  onChange={(e) => setForm({ ...form, dimensions: e.target.value })}
                  placeholder="e.g., 10 ft × 6 ft"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-bold text-slate-300">
                  Image URL or Upload Local Photo
                </label>
                <div className="flex flex-wrap items-center gap-3">
                  <img
                    src={assetUrl(form.image)}
                    alt="Preview"
                    onError={(e) => {
                      e.currentTarget.src = assetUrl('/images/iron-main-gate.png');
                    }}
                    className="h-14 w-20 rounded-xl border border-slate-700 object-cover"
                  />
                  <input
                    value={form.image}
                    onChange={(e) => setForm({ ...form, image: e.target.value })}
                    placeholder="/images/... or https://..."
                    className="min-w-[180px] flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
                  />
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-600 bg-slate-800 px-3 py-2 text-xs font-bold text-white hover:border-orange-400">
                    <Upload className="h-3.5 w-3.5" />
                    Upload
                    <input type="file" accept="image/*" onChange={handleFileUpload} className="visually-hidden" />
                  </label>
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-bold text-slate-300">Description *</label>
                <textarea
                  rows={3}
                  required
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-xl bg-slate-800 px-4 py-2.5 text-xs font-bold text-slate-300"
              >
                Cancel
              </button>
              <button type="submit" className="btn-spark rounded-xl px-6 py-2.5 text-xs font-bold text-white">
                {editingId ? 'Save Changes' : 'Add Product'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-[95] flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="animate-modal-pop w-full max-w-sm rounded-3xl border border-rose-500/40 bg-slate-900 p-6 text-center shadow-2xl">
            <AlertTriangle className="mx-auto h-10 w-10 text-rose-400" />
            <h3 className="mt-3 font-display text-lg font-bold text-white">Delete Product?</h3>
            <p className="mt-1 text-xs text-slate-400">
              Are you sure you want to remove <strong>{deleteTarget.name}</strong> from the store?
            </p>
            <div className="mt-5 flex justify-center gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-xl bg-slate-800 px-4 py-2 text-xs font-bold text-slate-300"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteProduct(deleteTarget.id);
                  setDeleteTarget(null);
                }}
                className="rounded-xl bg-rose-600 px-5 py-2 text-xs font-bold text-white hover:bg-rose-500"
              >
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
