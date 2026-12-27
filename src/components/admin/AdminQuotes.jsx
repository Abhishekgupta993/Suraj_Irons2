import React, { useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  FileText,
  Calendar,
  MapPin,
  Phone,
  MessageCircle,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatINR, formatDateTime, buildWhatsAppUrl } from '../../utils/format';
import { txStatus } from '../../data/translations';

export default function AdminQuotes() {
  const {
    quotes,
    settings,
    acceptQuoteAndCreateInvoice,
    declineQuote,
    setActiveInvoiceId,
    language,
    t,
  } = useApp();

  const [acceptTarget, setAcceptTarget] = useState(null);
  const [quoteAmount, setQuoteAmount] = useState('');
  const [quoteShowGst, setQuoteShowGst] = useState(settings.showGstDefault !== false);
  const [quoteGst, setQuoteGst] = useState(settings.gstPercent);
  const [quoteNote, setQuoteNote] = useState('');
  const [declineTarget, setDeclineTarget] = useState(null);
  const [declineReason, setDeclineReason] = useState('Outside service area');

  const openAccept = (q) => {
    setAcceptTarget(q);
    setQuoteAmount(q.quotedPrice || '');
    setQuoteShowGst(settings.showGstDefault !== false);
    setQuoteGst(settings.gstPercent);
    setQuoteNote(q.adminNote || 'Includes on-site fitting & testing.');
  };

  const handleConfirmAccept = (e) => {
    e.preventDefault();
    if (!acceptTarget || !Number(quoteAmount)) return;
    const invId = acceptQuoteAndCreateInvoice(acceptTarget.id, {
      quotedPrice: Number(quoteAmount),
      adminNote: quoteNote,
      showGst: quoteShowGst,
      gstPercent: quoteShowGst ? Number(quoteGst) : 0,
    });
    setAcceptTarget(null);
    if (invId) setActiveInvoiceId(invId);
  };

  const handleConfirmDecline = (e) => {
    e.preventDefault();
    if (!declineTarget) return;
    declineQuote(declineTarget.id, declineReason);
    setDeclineTarget(null);
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-4">
        <h3 className="font-display text-lg font-bold text-white">
          {t('quotesTitle')} ({quotes.length})
        </h3>
        <p className="text-xs text-slate-400">
          {t('quotesSub')}
        </p>
      </div>

      {quotes.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-700 py-14 text-center text-slate-400">
          No service bookings or quote requests yet.
        </div>
      ) : (
        quotes.map((q) => {
          const waUrl = buildWhatsAppUrl(
            q.customerPhone,
            `Namaste ${q.customerName}! Regarding your ${q.requestKind} request (${q.id}: ${q.serviceType}) from ${settings.workshopName}.`
          );

          return (
            <article
              key={q.id}
              className="rounded-2xl border border-slate-800 bg-slate-900/95 p-5 shadow-lg"
            >
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div className="min-w-0 flex-1 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-sm font-extrabold text-amber-400">{q.id}</span>
                    <span className="rounded-md bg-orange-500/20 px-2 py-0.5 text-[11px] font-bold text-orange-300">
                      {txStatus(q.requestKind, language)}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        q.status === 'Accepted'
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : q.status === 'Declined'
                          ? 'bg-rose-500/20 text-rose-300'
                          : 'bg-amber-500/20 text-amber-300'
                      }`}
                    >
                      {txStatus(q.status, language)}
                    </span>
                  </div>

                  <h4 className="font-display text-lg font-bold text-white">{q.serviceType}</h4>
                  <p className="text-xs text-slate-400">
                    Submitted {formatDateTime(q.createdAt)} by{' '}
                    <strong className="text-slate-200">{q.customerName}</strong>
                  </p>

                  <p className="rounded-xl border border-slate-800 bg-slate-950/75 p-3 text-sm text-slate-200">
                    {q.dimensions}
                  </p>

                  <div className="flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-slate-300">
                    <span className="flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-amber-400" />
                      {q.preferredDate} ({q.preferredTime})
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Phone className="h-3.5 w-3.5 text-emerald-400" />
                      {q.customerPhone}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-orange-400" />
                      {q.address}
                    </span>
                  </div>

                  {q.photoDataUrl && (
                    <div className="pt-2">
                      <p className="mb-1 text-[11px] font-bold text-slate-400">
                        Attached Reference Photo:
                      </p>
                      <img
                        src={q.photoDataUrl}
                        alt="Customer reference"
                        className="h-28 rounded-xl border border-slate-700 object-cover"
                      />
                    </div>
                  )}

                  {q.status === 'Declined' && q.declineReason && (
                    <p className="text-xs text-rose-300">
                      <strong>Declined Reason:</strong> {q.declineReason}
                    </p>
                  )}
                </div>

                {/* Right actions */}
                <div className="flex shrink-0 flex-col gap-2.5 lg:w-64">
                  {q.quotedPrice > 0 && (
                    <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-center">
                      <span className="block text-[10px] font-bold uppercase text-emerald-300">
                        Quoted Base Price
                      </span>
                      <span className="font-mono text-xl font-extrabold text-white">
                        {formatINR(q.quotedPrice)}
                      </span>
                    </div>
                  )}

                  {q.status === 'Pending Quote' && (
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => openAccept(q)}
                        className="flex items-center justify-center gap-1 rounded-xl bg-emerald-600 px-3 py-2.5 text-xs font-bold text-white hover:bg-emerald-500"
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        {t('quoteAndBill')}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setDeclineTarget(q);
                          setDeclineReason('Outside service area');
                        }}
                        className="flex items-center justify-center gap-1 rounded-xl border border-rose-500/40 bg-rose-500/15 px-3 py-2.5 text-xs font-bold text-rose-300 hover:bg-rose-600 hover:text-white"
                      >
                        <XCircle className="h-4 w-4" />
                        {t('decline')}
                      </button>
                    </div>
                  )}

                  {q.invoiceId && (
                    <button
                      type="button"
                      onClick={() => setActiveInvoiceId(q.invoiceId)}
                      className="btn-spark flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold text-white"
                    >
                      <FileText className="h-4 w-4" />
                      {t('openInvoice')} ({q.invoiceId})
                    </button>
                  )}

                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-4 py-2 text-xs font-bold text-emerald-300 hover:bg-emerald-600 hover:text-white"
                  >
                    <MessageCircle className="h-4 w-4" />
                    {t('chatWhatsapp')}
                  </a>
                </div>
              </div>
            </article>
          );
        })
      )}

      {/* Quote & Invoice Modal */}
      {acceptTarget && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleConfirmAccept}
            className="animate-modal-pop w-full max-w-md space-y-4 rounded-3xl border border-slate-700 bg-slate-900 p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-extrabold text-white">
                Send Custom Quote ({acceptTarget.id})
              </h3>
              <button
                type="button"
                onClick={() => setAcceptTarget(null)}
                className="rounded-lg p-1 text-slate-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-300">
                Base Quote Price (₹) *
              </label>
              <input
                type="number"
                min={1}
                required
                value={quoteAmount}
                onChange={(e) => setQuoteAmount(e.target.value)}
                placeholder="e.g., 34000"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 font-mono text-base text-white"
              />
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between">
                <label className="text-xs font-bold text-slate-300">GST (%)</label>
                <label className="flex cursor-pointer items-center gap-1 text-xs font-bold text-amber-300">
                  <input
                    type="checkbox"
                    checked={quoteShowGst}
                    onChange={(e) => setQuoteShowGst(e.target.checked)}
                    className="accent-orange-500"
                  />
                  Include GST on Invoice
                </label>
              </div>
              <input
                type="number"
                min={0}
                max={28}
                disabled={!quoteShowGst}
                value={quoteShowGst ? quoteGst : 0}
                onChange={(e) => setQuoteGst(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 font-mono text-sm text-white disabled:opacity-40"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-300">
                Note / Schedule Confirmation
              </label>
              <textarea
                rows={2}
                value={quoteNote}
                onChange={(e) => setQuoteNote(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white"
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setAcceptTarget(null)}
                className="rounded-xl bg-slate-800 px-4 py-2 text-xs font-bold text-slate-300"
              >
                Cancel
              </button>
              <button type="submit" className="btn-spark rounded-xl px-5 py-2 text-xs font-bold text-white">
                Accept &amp; Send Invoice
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Decline Modal */}
      {declineTarget && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleConfirmDecline}
            className="animate-modal-pop w-full max-w-md space-y-4 rounded-3xl border border-rose-500/40 bg-slate-900 p-6 shadow-2xl"
          >
            <h3 className="font-display text-lg font-extrabold text-white">
              Decline Quote {declineTarget.id}
            </h3>
            <textarea
              rows={3}
              required
              value={declineReason}
              onChange={(e) => setDeclineReason(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeclineTarget(null)}
                className="rounded-xl bg-slate-800 px-4 py-2 text-xs font-bold text-slate-300"
              >
                Cancel
              </button>
              <button type="submit" className="rounded-xl bg-rose-600 px-5 py-2 text-xs font-bold text-white">
                Decline Request
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
