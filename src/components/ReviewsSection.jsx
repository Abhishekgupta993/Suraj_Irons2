import React, { useState } from 'react';
import { Star, BadgeCheck, MessageSquarePlus } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatDate } from '../utils/format';

export default function ReviewsSection() {
  const { reviews, addReview, t } = useApp();
  const [rating, setRating] = useState(5);
  const [service, setService] = useState('');
  const [location, setLocation] = useState('Bhatni Bazar, UP');
  const [comment, setComment] = useState('');
  const [showForm, setShowForm] = useState(false);

  const avgRating = reviews.length
    ? (reviews.reduce((s, r) => s + Number(r.rating), 0) / reviews.length).toFixed(1)
    : '5.0';

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!comment.trim()) return;
    addReview({ rating, service, location, comment });
    setService('');
    setComment('');
    setRating(5);
    setShowForm(false);
  };

  return (
    <section className="bg-slate-900 py-16 text-slate-100 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <span className="inline-flex rounded-full bg-amber-500/15 px-3 py-1 font-mono text-xs font-bold uppercase tracking-wider text-amber-300">
              {t('reviewsBadge')}
            </span>
            <h2 className="mt-2 font-display text-3xl font-extrabold text-white sm:text-4xl">
              {t('reviewsTitle')}
            </h2>
            <div className="mt-2 flex items-center gap-2 text-sm text-slate-300">
              <div className="flex text-amber-400">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Star key={i} className="h-4 w-4 fill-amber-400" />
                ))}
              </div>
              <strong className="font-mono text-white">{avgRating} / 5.0</strong>
              <span>{t('fromReviews').replace('{n}', reviews.length)}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowForm((v) => !v)}
            className="btn-steel inline-flex items-center gap-2 self-start rounded-xl px-4 py-2.5 text-sm font-bold text-orange-300 md:self-auto"
          >
            <MessageSquarePlus className="h-4 w-4" />
            {showForm ? t('hideReviewForm') : t('writeReview')}
          </button>
        </div>

        {/* Review Submission Form */}
        {showForm && (
          <form
            onSubmit={handleSubmit}
            className="animate-modal-pop mt-6 grid gap-4 rounded-2xl border border-orange-500/35 bg-slate-950/80 p-5 sm:grid-cols-2"
          >
            <div>
              <span className="mb-1.5 block text-xs font-bold text-slate-300">Your Rating</span>
              <div className="flex gap-1.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    aria-label={`Rate ${star} stars`}
                    className="rounded-lg border border-slate-700 bg-slate-900 p-2 transition hover:border-amber-400"
                  >
                    <Star
                      className={`h-5 w-5 ${
                        star <= rating ? 'fill-amber-400 text-amber-400' : 'text-slate-600'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label htmlFor="rev-service" className="mb-1.5 block text-xs font-bold text-slate-300">
                Work / Product Purchased
              </label>
              <input
                id="rev-service"
                value={service}
                onChange={(e) => setService(e.target.value)}
                placeholder="e.g., Main Gate / Submersible Fitting"
                className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label htmlFor="rev-loc" className="mb-1.5 block text-xs font-bold text-slate-300">
                Your Town / Village
              </label>
              <input
                id="rev-loc"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-sm text-white"
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="rev-comment" className="mb-1.5 block text-xs font-bold text-slate-300">
                Your Experience *
              </label>
              <textarea
                id="rev-comment"
                rows={2}
                required
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share quality of welding/plumbing, finishing, and service speed..."
                className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-sm text-white"
              />
            </div>
            <div className="sm:col-span-2">
              <button type="submit" className="btn-spark rounded-xl px-6 py-2.5 text-sm font-bold text-white">
                Publish Review
              </button>
            </div>
          </form>
        )}

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {reviews.map((rev) => (
            <article
              key={rev.id}
              className="flex flex-col rounded-2xl border border-slate-800 bg-slate-950/75 p-5 transition hover:border-orange-500/40"
            >
              <div className="flex items-center justify-between">
                <div className="flex text-amber-400">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`h-4 w-4 ${
                        i < rev.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-700'
                      }`}
                    />
                  ))}
                </div>
                {rev.verified && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-400">
                    <BadgeCheck className="h-3.5 w-3.5" />
                    Verified
                  </span>
                )}
              </div>

              <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-300">
                &ldquo;{rev.comment}&rdquo;
              </p>

              <div className="mt-4 border-t border-slate-800 pt-3">
                <p className="text-sm font-bold text-white">{rev.name}</p>
                <p className="text-xs text-orange-400">{rev.service}</p>
                <p className="mt-0.5 text-[11px] text-slate-500">
                  {rev.location} • {formatDate(rev.date)}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
