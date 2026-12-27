import React, { useState } from 'react';
import { MapPin, ZoomIn, X } from 'lucide-react';
import { SEED_GALLERY } from '../data/seedData';
import { txGallery, txGalleryCat } from '../data/translations';
import { useApp } from '../context/AppContext';
import { assetUrl } from '../utils/format';

const GALLERY_CATS = ['All', 'Gates & Grills', 'Metal Bodies', 'Railings & Sheds', 'Plumbing'];

export default function GallerySection() {
  const { language, t } = useApp();
  const [cat, setCat] = useState('All');
  const [lightboxItem, setLightboxItem] = useState(null);

  const items = cat === 'All' ? SEED_GALLERY : SEED_GALLERY.filter((g) => g.category === cat);

  return (
    <section id="gallery" className="bg-slate-50 py-16 text-slate-900 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <span className="inline-flex rounded-full bg-orange-100 px-3 py-1 font-mono text-xs font-bold uppercase tracking-wider text-orange-700">
              {t('galleryBadge')}
            </span>
            <h2 className="mt-2 font-display text-3xl font-extrabold text-slate-900 sm:text-4xl">
              {t('galleryTitle')}
            </h2>
            <p className="mt-1.5 max-w-xl text-sm text-slate-600">
              {t('gallerySubtitle')}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {GALLERY_CATS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCat(c)}
                className={`rounded-xl px-3.5 py-2 text-xs font-bold transition sm:text-sm ${
                  cat === c
                    ? 'bg-slate-900 text-white shadow'
                    : 'border border-slate-200 bg-white text-slate-700 hover:border-orange-400 hover:text-orange-600'
                }`}
              >
                {txGalleryCat(c, language)}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((raw) => {
            const item = txGallery(raw, language);
            return (
              <button
                key={raw.id}
                type="button"
                onClick={() => setLightboxItem(item)}
              className="group relative aspect-[4/3] overflow-hidden rounded-2xl border border-slate-200 bg-slate-900 text-left shadow-sm transition hover:-translate-y-1 hover:shadow-xl"
            >
              <img
                src={assetUrl(item.image)}
                alt={item.title}
                loading="lazy"
                onError={(e) => {
                  e.currentTarget.src = assetUrl('/images/iron-main-gate.png');
                }}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/20 to-transparent opacity-90 transition group-hover:opacity-100" />
              <div className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-lg bg-white/20 text-white opacity-0 backdrop-blur-sm transition group-hover:opacity-100">
                <ZoomIn className="h-4 w-4" />
              </div>
              <div className="absolute inset-x-0 bottom-0 p-4">
                <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-orange-400">
                  {item.category}
                </span>
                <p className="mt-0.5 font-display text-sm font-bold text-white">{item.title}</p>
                <p className="mt-1 flex items-center gap-1 text-[11px] text-slate-300">
                  <MapPin className="h-3 w-3 text-amber-400" />
                  {item.location}
                </p>
              </div>
            </button>
            );
          })}
        </div>
      </div>

      {/* Lightbox Modal */}
      {lightboxItem && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center bg-slate-950/90 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setLightboxItem(null);
          }}
        >
          <div className="animate-modal-pop relative w-full max-w-3xl overflow-hidden rounded-3xl border border-slate-700 bg-slate-900 shadow-2xl">
            <button
              type="button"
              onClick={() => setLightboxItem(null)}
              aria-label="Close lightbox"
              className="absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-xl bg-slate-950/80 text-white hover:bg-orange-500"
            >
              <X className="h-5 w-5" />
            </button>
            <img
              src={assetUrl(lightboxItem.image)}
              alt={lightboxItem.title}
              className="max-h-[68dvh] w-full object-cover"
            />
            <div className="p-5 text-white">
              <div className="flex flex-wrap items-center gap-2 text-xs text-orange-400">
                <span className="font-mono font-bold uppercase">{lightboxItem.category}</span>
                <span>•</span>
                <span className="flex items-center gap-1 text-slate-300">
                  <MapPin className="h-3 w-3" />
                  {lightboxItem.location}
                </span>
              </div>
              <h3 className="mt-1 font-display text-xl font-extrabold">{lightboxItem.title}</h3>
              <p className="mt-1 text-sm text-slate-300">{lightboxItem.caption}</p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
