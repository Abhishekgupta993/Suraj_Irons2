import React, { useState, useEffect } from 'react';
import {
  X,
  ShoppingCart,
  MessageCircle,
  Star,
  ShieldCheck,
  Ruler,
  Package,
  Weight,
  Minus,
  Plus,
  Heart,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatINR, buildWhatsAppUrl, buildProductWhatsAppMessage, assetUrl } from '../utils/format';
import { translateCategory, txProduct } from '../data/translations';

export default function ProductDetailModal() {
  const {
    quickViewProduct: rawProduct,
    setQuickViewProduct,
    addToCart,
    wishlist,
    toggleWishlist,
    settings,
    language,
    t,
  } = useApp();

  const [qty, setQty] = useState(1);
  const [customNote, setCustomNote] = useState('');

  useEffect(() => {
    setQty(1);
    setCustomNote('');
  }, [rawProduct?.id]);

  useEffect(() => {
    if (!rawProduct) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setQuickViewProduct(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [rawProduct, setQuickViewProduct]);

  if (!rawProduct) return null;

  const product = txProduct(rawProduct, language);
  const inStock = rawProduct.inStock && rawProduct.stock > 0;
  const saved = wishlist.includes(rawProduct.id);
  const waUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    buildProductWhatsAppMessage(rawProduct, qty, customNote, settings)
  );

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center overflow-y-auto bg-slate-950/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) setQuickViewProduct(null);
      }}
    >
      <div className="animate-modal-pop relative my-auto grid w-full max-w-4xl overflow-hidden rounded-3xl border border-slate-700 bg-slate-900 text-slate-100 shadow-2xl md:grid-cols-12">
        <button
          type="button"
          onClick={() => setQuickViewProduct(null)}
          aria-label="Close product details"
          className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-xl bg-slate-950/80 text-slate-300 backdrop-blur-sm transition hover:bg-orange-500 hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Image side */}
        <div className="relative flex items-center justify-center bg-slate-950 md:col-span-5">
          <img
            src={assetUrl(product.image)}
            alt={product.name}
            onError={(e) => {
              e.currentTarget.src = assetUrl('/images/iron-main-gate.png');
            }}
            className="h-72 w-full object-cover md:h-full"
          />
          <button
            type="button"
            onClick={() => toggleWishlist(product.id, product.name)}
            aria-label="Toggle wishlist"
            className="absolute left-4 top-4 flex h-9 w-9 items-center justify-center rounded-xl bg-slate-950/80 text-white backdrop-blur-sm hover:bg-slate-800"
          >
            <Heart className={`h-4 w-4 ${saved ? 'fill-rose-500 text-rose-500' : ''}`} />
          </button>
        </div>

        {/* Details side */}
        <div className="flex max-h-[82dvh] flex-col overflow-y-auto p-6 sm:p-7 md:col-span-7">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-lg bg-orange-500/20 px-2.5 py-1 font-bold text-orange-300">
              {translateCategory(rawProduct.category, language)}
            </span>
            <span className="flex items-center gap-1 font-bold text-amber-300">
              <Star className="h-3.5 w-3.5 fill-amber-400" />
              {rawProduct.rating} ({rawProduct.reviewsCount} {t('reviewsText')})
            </span>
          </div>

          <h2 id="product-modal-title" className="mt-3 font-display text-2xl font-extrabold text-white">
            {product.name}
          </h2>

          <div className="mt-3 flex items-baseline gap-3">
            <span className="font-mono text-3xl font-extrabold text-orange-400">
              {formatINR(product.price)}
            </span>
            {product.mrp > product.price && (
              <span className="font-mono text-sm text-slate-400 line-through">
                {formatINR(product.mrp)}
              </span>
            )}
            <span className="text-xs text-slate-400">+ GST (if applicable)</span>
          </div>

          <p className="mt-3 text-sm leading-relaxed text-slate-300">{product.description}</p>

          {/* Specs Grid */}
          <div className="mt-5 grid grid-cols-1 gap-2.5 rounded-2xl border border-slate-800 bg-slate-950/60 p-4 text-xs sm:grid-cols-2">
            <div className="flex items-start gap-2">
              <Package className="mt-0.5 h-4 w-4 shrink-0 text-orange-400" />
              <div>
                <p className="text-slate-400">{t('material')}</p>
                <p className="font-semibold text-white">{product.material}</p>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <Ruler className="mt-0.5 h-4 w-4 shrink-0 text-orange-400" />
              <div>
                <p className="text-slate-400">{t('standardSize')}</p>
                <p className="font-semibold text-white">{product.dimensions}</p>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <Weight className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
              <div>
                <p className="text-slate-400">{t('weightScope')}</p>
                <p className="font-semibold text-white">{product.weight || 'Standard'}</p>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
              <div>
                <p className="text-slate-400">{t('warranty')}</p>
                <p className="font-semibold text-white">{product.warranty || 'Workshop Warranty'}</p>
              </div>
            </div>
          </div>

          {/* Custom Measurement / Size Note */}
          <div className="mt-5">
            <label htmlFor="custom-size-note" className="mb-1.5 block text-sm font-semibold text-slate-200">
              {t('customSizeLabel')} <span className="font-normal text-slate-400">({t('optional')})</span>
            </label>
            <textarea
              id="custom-size-note"
              rows={2}
              value={customNote}
              onChange={(e) => setCustomNote(e.target.value)}
              placeholder={t('customSizePlaceholder')}
              className="w-full rounded-xl border border-slate-700 bg-slate-950/75 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-orange-500"
            />
          </div>

          {/* Quantity + CTAs */}
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <div className="flex items-center rounded-xl border border-slate-700 bg-slate-950 p-1">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="min-w-10 text-center font-mono text-sm font-bold text-white">
                {qty}
              </span>
              <button
                type="button"
                onClick={() => setQty((q) => q + 1)}
                aria-label="Increase quantity"
                className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              disabled={!inStock}
              onClick={() => {
                addToCart(rawProduct, qty, customNote);
                setQuickViewProduct(null);
              }}
              className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold transition ${
                inStock
                  ? 'btn-spark text-white'
                  : 'cursor-not-allowed bg-slate-800 text-slate-500'
              }`}
            >
              <ShoppingCart className="h-4 w-4" />
              {inStock ? `${t('addToCart')} • ${formatINR(rawProduct.price * qty)}` : t('madeToOrder')}
            </button>
          </div>

          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/15 py-2.5 text-sm font-bold text-emerald-300 transition hover:bg-emerald-500 hover:text-slate-950"
          >
            <MessageCircle className="h-4 w-4" />
            {t('orderOnWhatsapp')}
          </a>
        </div>
      </div>
    </div>
  );
}
