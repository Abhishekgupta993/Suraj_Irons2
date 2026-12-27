import React, { useMemo, useState } from 'react';
import {
  Search,
  Heart,
  ShoppingCart,
  Eye,
  MessageCircle,
  Star,
  SlidersHorizontal,
  X,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import { CATEGORIES } from '../data/seedData';
import { translateCategory, txProduct } from '../data/translations';
import { useApp } from '../context/AppContext';
import { formatINR, buildWhatsAppUrl, buildProductWhatsAppMessage, assetUrl } from '../utils/format';

export default function ProductCatalog({ wishlistOnly, setWishlistOnly }) {
  const {
    products,
    wishlist,
    toggleWishlist,
    addToCart,
    setQuickViewProduct,
    globalSearch,
    setGlobalSearch,
    settings,
    language,
    t,
  } = useApp();

  const [selectedCategory, setSelectedCategory] = useState('All Products');
  const [maxPrice, setMaxPrice] = useState(110000);
  const [sortBy, setSortBy] = useState('featured');

  const highestPrice = useMemo(
    () => Math.max(100000, ...products.map((p) => Number(p.price) || 0)),
    [products]
  );

  const filteredProducts = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    let list = products.filter((p) => {
      if (wishlistOnly && !wishlist.includes(p.id)) return false;
      if (selectedCategory !== 'All Products' && p.category !== selectedCategory) return false;
      if (p.price > maxPrice) return false;
      if (q) {
        const hay = `${p.name} ${p.category} ${p.material} ${p.dimensions} ${p.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'price-asc') list = [...list].sort((a, b) => a.price - b.price);
    else if (sortBy === 'price-desc') list = [...list].sort((a, b) => b.price - a.price);
    else if (sortBy === 'rating') list = [...list].sort((a, b) => b.rating - a.rating);

    return list;
  }, [products, wishlistOnly, wishlist, selectedCategory, maxPrice, globalSearch, sortBy]);

  const resetFilters = () => {
    setSelectedCategory('All Products');
    setMaxPrice(highestPrice);
    setSortBy('featured');
    setGlobalSearch('');
    setWishlistOnly?.(false);
  };

  return (
    <section id="products" className="bg-slate-50 py-16 text-slate-900 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-100 px-3 py-1 font-mono text-xs font-bold uppercase tracking-wider text-orange-700">
              {t('catBadge')}
            </span>
            <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              {t('catTitle')}
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-slate-600 sm:text-base">
              {t('catSubtitle')}
            </p>
          </div>

          {wishlistOnly && (
            <button
              type="button"
              onClick={() => setWishlistOnly(false)}
              className="inline-flex items-center gap-1.5 self-start rounded-xl bg-orange-500 px-3.5 py-2 text-xs font-bold text-white shadow hover:bg-orange-600 md:self-auto"
            >
              <Heart className="h-3.5 w-3.5 fill-white" />
              Showing Wishlist Only ({wishlist.length})
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Category Tabs */}
        <div className="mt-8 flex gap-2 overflow-x-auto pb-2" role="tablist" aria-label="Product categories">
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(cat)}
                className={`shrink-0 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                  active
                    ? 'bg-slate-900 text-white shadow-lg shadow-slate-900/20'
                    : 'border border-slate-200 bg-white text-slate-700 hover:border-orange-400 hover:text-orange-600'
                }`}
              >
                {translateCategory(cat, language)}
              </button>
            );
          })}
        </div>

        {/* Search, Price Range & Sort Controls */}
        <div className="mt-5 grid gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm md:grid-cols-12 md:items-center">
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={globalSearch}
              onChange={(e) => setGlobalSearch(e.target.value)}
              placeholder={t('catSearchPlaceholder')}
              aria-label="Filter products by keyword"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder-slate-400 transition focus:border-orange-500 focus:bg-white"
            />
          </div>

          <div className="flex items-center gap-3 md:col-span-4">
            <SlidersHorizontal className="h-4 w-4 shrink-0 text-orange-600" />
            <div className="flex-1">
              <div className="mb-1 flex items-center justify-between text-xs font-semibold text-slate-600">
                <span>{t('maxPrice')}</span>
                <span className="font-mono text-slate-900">{formatINR(maxPrice)}</span>
              </div>
              <input
                type="range"
                min={3000}
                max={highestPrice}
                step={500}
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                aria-label="Maximum product price filter"
                className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-200 accent-orange-500"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 md:col-span-3">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort products"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-medium text-slate-800 focus:border-orange-500 focus:bg-white"
            >
              <option value="featured">{t('sortFeatured')}</option>
              <option value="price-asc">{t('sortLowHigh')}</option>
              <option value="price-desc">{t('sortHighLow')}</option>
              <option value="rating">{t('sortRating')}</option>
            </select>
          </div>
        </div>

        {/* Result summary */}
        <div className="mt-4 flex items-center justify-between text-xs font-medium text-slate-600 sm:text-sm">
          <span>
            {t('showing')} <strong className="text-slate-900">{filteredProducts.length}</strong> {t('of')}{' '}
            {products.length} {t('items')}
          </span>
          {(selectedCategory !== 'All Products' ||
            globalSearch ||
            wishlistOnly ||
            maxPrice < highestPrice ||
            sortBy !== 'featured') && (
            <button
              type="button"
              onClick={resetFilters}
              className="font-semibold text-orange-600 hover:underline"
            >
              {t('resetFilters')}
            </button>
          )}
        </div>

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="mt-10 rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
            <p className="font-display text-xl font-bold text-slate-900">
              {t('noProducts')}
            </p>
            <p className="mt-2 text-sm text-slate-500">
              {t('noProductsDesc')}
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="btn-spark mt-5 rounded-xl px-5 py-2.5 text-sm font-bold text-white"
            >
              {t('showAllProducts')}
            </button>
          </div>
        ) : (
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredProducts.map((rawProd) => {
              const product = txProduct(rawProd, language);
              const saved = wishlist.includes(rawProd.id);
              const inStock = rawProd.inStock && rawProd.stock > 0;
              const discountPct =
                rawProd.mrp && rawProd.mrp > rawProd.price
                  ? Math.round(((rawProd.mrp - rawProd.price) / rawProd.mrp) * 100)
                  : 0;
              const waUrl = buildWhatsAppUrl(
                settings.whatsappNumber,
                buildProductWhatsAppMessage(rawProd, 1, '', settings)
              );

              return (
                <article
                  key={rawProd.id}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-orange-300 hover:shadow-xl hover:shadow-slate-900/10"
                >
                  {/* Image container with zoom */}
                  <div className="relative aspect-[4/3] overflow-hidden bg-slate-900">
                    <img
                      src={assetUrl(product.image)}
                      alt={product.name}
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.src = assetUrl('/images/iron-main-gate.png');
                      }}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent" />

                    {/* Top badges */}
                    <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                      {product.badge && (
                        <span className="rounded-lg bg-orange-500 px-2.5 py-1 text-[11px] font-bold text-white shadow">
                          {product.badge}
                        </span>
                      )}
                      {discountPct > 0 && (
                        <span className="rounded-lg bg-slate-900/85 px-2 py-1 font-mono text-[11px] font-bold text-amber-300 backdrop-blur-sm">
                          {discountPct}% OFF
                        </span>
                      )}
                    </div>

                    {/* Wishlist button */}
                    <button
                      type="button"
                      onClick={() => toggleWishlist(rawProd.id, product.name)}
                      aria-label={saved ? 'Remove from wishlist' : 'Add to wishlist'}
                      className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-xl bg-white/90 text-slate-700 shadow backdrop-blur-sm transition hover:scale-105 hover:bg-white"
                    >
                      <Heart
                        className={`h-4 w-4 ${
                          saved ? 'fill-rose-500 text-rose-500' : 'text-slate-700'
                        }`}
                      />
                    </button>

                    {/* Stock badge bottom-left */}
                    <div className="absolute bottom-3 left-3">
                      {inStock ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/95 px-2.5 py-1 text-[11px] font-bold text-white shadow">
                          <CheckCircle2 className="h-3 w-3" />
                          {t('inStock')} ({rawProd.stock})
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-rose-600/95 px-2.5 py-1 text-[11px] font-bold text-white shadow">
                          <Clock className="h-3 w-3" />
                          {t('outOfStock')}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Body */}
                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold uppercase tracking-wide text-orange-600">
                        {translateCategory(rawProd.category, language)}
                      </span>
                      <span className="flex items-center gap-1 font-bold text-slate-800">
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                        {rawProd.rating}
                        <span className="font-normal text-slate-400">
                          ({rawProd.reviewsCount})
                        </span>
                      </span>
                    </div>

                    <h3 className="mt-2 font-display text-lg font-bold leading-snug text-slate-900">
                      {product.name}
                    </h3>

                    <div className="mt-2.5 space-y-1 text-xs text-slate-600">
                      <p>
                        <strong className="text-slate-800">{t('material')}:</strong> {product.material}
                      </p>
                      <p>
                        <strong className="text-slate-800">{t('size')}:</strong> {product.dimensions}
                      </p>
                    </div>

                    {/* Price */}
                    <div className="mt-4 flex items-baseline gap-2.5">
                      <span className="font-mono text-2xl font-extrabold text-slate-900">
                        {formatINR(rawProd.price)}
                      </span>
                      {rawProd.mrp > rawProd.price && (
                        <span className="font-mono text-sm text-slate-400 line-through">
                          {formatINR(rawProd.mrp)}
                        </span>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="mt-5 grid grid-cols-2 gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => addToCart(rawProd, 1, '')}
                        disabled={!inStock}
                        className={`col-span-2 flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition ${
                          inStock
                            ? 'btn-spark text-white'
                            : 'cursor-not-allowed bg-slate-200 text-slate-500'
                        }`}
                      >
                        <ShoppingCart className="h-4 w-4" />
                        {inStock ? t('addToCart') : t('madeToOrder')}
                      </button>

                      <button
                        type="button"
                        onClick={() => setQuickViewProduct(product)}
                        className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-800 transition hover:border-slate-400 hover:bg-slate-100"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        {t('quickView')}
                      </button>
                      <a
                        href={waUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700 transition hover:bg-emerald-600 hover:text-white"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        {t('whatsapp')}
                      </a>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
