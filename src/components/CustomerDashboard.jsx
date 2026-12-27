import React, { useEffect } from 'react';
import {
  X,
  Package,
  FileText,
  Wrench,
  CheckCircle2,
  Clock,
  XCircle,
  Truck,
  Sparkles,
  Download,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatINR, formatDateTime } from '../utils/format';
import { ORDER_STATUS_FLOW } from '../data/seedData';
import { txStatus } from '../data/translations';

const STATUS_BADGE = {
  'Pending Approval': 'bg-amber-500/15 text-amber-300 border-amber-500/35',
  'Pending Quote': 'bg-amber-500/15 text-amber-300 border-amber-500/35',
  Accepted: 'bg-sky-500/15 text-sky-300 border-sky-500/35',
  'In Progress': 'bg-indigo-500/15 text-indigo-300 border-indigo-500/35',
  'Ready / Out for Fitting': 'bg-orange-500/15 text-orange-300 border-orange-500/35',
  Completed: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35',
  Declined: 'bg-rose-500/15 text-rose-300 border-rose-500/35',
};

export default function CustomerDashboard() {
  const {
    dashboardOpen,
    setDashboardOpen,
    dashboardTab,
    setDashboardTab,
    currentUser,
    orders,
    quotes,
    invoices,
    setActiveInvoiceId,
    markCustomerNotificationsRead,
    language,
    t,
  } = useApp();

  useEffect(() => {
    if (!dashboardOpen) return;
    markCustomerNotificationsRead();
    const onKey = (e) => {
      if (e.key === 'Escape') setDashboardOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [dashboardOpen, markCustomerNotificationsRead, setDashboardOpen]);

  if (!dashboardOpen) return null;

  const isAdmin = currentUser?.role === 'admin';
  const myOrders = isAdmin
    ? orders
    : orders.filter(
        (o) =>
          o.customerId === currentUser?.id ||
          o.customerEmail?.toLowerCase() === currentUser?.email?.toLowerCase()
      );
  const myQuotes = isAdmin
    ? quotes
    : quotes.filter(
        (q) =>
          q.customerId === currentUser?.id ||
          q.customerEmail?.toLowerCase() === currentUser?.email?.toLowerCase()
      );
  const myInvoices = isAdmin
    ? invoices
    : invoices.filter(
        (inv) =>
          inv.sentToCustomer &&
          (inv.customerId === currentUser?.id ||
            inv.customerEmail?.toLowerCase() === currentUser?.email?.toLowerCase())
      );

  return (
    <div
      className="no-print fixed inset-0 z-[80] flex items-center justify-center overflow-y-auto bg-slate-950/80 p-3 backdrop-blur-sm sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cust-dash-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) setDashboardOpen(false);
      }}
    >
      <div className="animate-modal-pop my-auto flex max-h-[88dvh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-slate-700 bg-slate-900 text-slate-100 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4 sm:px-6">
          <div>
            <h2 id="cust-dash-title" className="font-display text-xl font-extrabold text-white">
              {t('custDashTitle')}
            </h2>
            <p className="text-xs text-slate-400">
              Live status updates &amp; downloadable PDF GST bills for {currentUser?.name}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setDashboardOpen(false)}
            aria-label="Close dashboard"
            className="rounded-xl p-2 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 overflow-x-auto border-b border-slate-800 bg-slate-950/60 px-5 py-3 sm:px-6">
          {[
            { id: 'orders', label: t('tabOrders'), count: myOrders.length, icon: Package },
            { id: 'invoices', label: t('tabInvoices'), count: myInvoices.length, icon: FileText },
            { id: 'quotes', label: t('tabQuotes'), count: myQuotes.length, icon: Wrench },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = dashboardTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setDashboardTab(tab.id)}
                className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition sm:text-sm ${
                  active
                    ? 'bg-orange-500 text-white shadow'
                    : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                    active ? 'bg-white/20 text-white' : 'bg-slate-950 text-slate-300'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6">
          {/* ORDERS TAB */}
          {dashboardTab === 'orders' && (
            <div className="space-y-4">
              {myOrders.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-700 py-14 text-center">
                  <Package className="mx-auto h-10 w-10 text-slate-600" />
                  <p className="mt-3 font-display text-lg font-bold text-white">No orders yet</p>
                  <p className="mt-1 text-sm text-slate-400">
                    Add items from the catalog and complete checkout to track them live here.
                  </p>
                </div>
              ) : (
                myOrders.map((ord) => {
                  const stageIdx = ORDER_STATUS_FLOW.indexOf(ord.status);
                  const sentInv =
                    ord.invoiceId &&
                    invoices.find((i) => i.id === ord.invoiceId && (i.sentToCustomer || isAdmin));

                  return (
                    <article
                      key={ord.id}
                      className="rounded-2xl border border-slate-800 bg-slate-950/75 p-4 sm:p-5"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-sm font-extrabold text-orange-400">
                              {ord.id}
                            </span>
                            <span
                              className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                                STATUS_BADGE[ord.status] || STATUS_BADGE['Pending Approval']
                              }`}
                            >
                              {txStatus(ord.status, language)}
                            </span>
                            {sentInv && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2 py-0.5 text-[11px] font-bold text-emerald-300">
                                <Sparkles className="h-3 w-3" />
                                {t('invoiceReady')}
                              </span>
                            )}
                          </div>
                          <p className="mt-1 text-xs text-slate-400">
                            {t('placedOn')} {formatDateTime(ord.createdAt)} • {txStatus(ord.paymentMode, language)}
                          </p>
                        </div>

                        <div className="text-right">
                          <p className="font-mono text-xl font-extrabold text-white">
                            {formatINR(ord.grandTotal)}
                          </p>
                          <p className="text-[11px] text-slate-400">{t('payment')}: {txStatus(ord.paymentStatus, language)}</p>
                        </div>
                      </div>

                      {/* Ordered Items */}
                      <div className="mt-3 space-y-1.5 border-t border-slate-800/80 pt-3">
                        {ord.items.map((it, idx) => (
                          <div key={idx} className="flex items-center justify-between gap-2 text-xs">
                            <div className="min-w-0 flex-1">
                              <span className="font-semibold text-slate-200">
                                {it.qty}× {it.name}
                              </span>
                              {it.customNote && (
                                <span className="ml-2 text-orange-300">({it.customNote})</span>
                              )}
                            </div>
                            <span className="font-mono text-slate-300">
                              {formatINR(it.unitPrice * it.qty)}
                            </span>
                          </div>
                        ))}
                      </div>

                      {/* Progress tracker or Decline reason */}
                      {ord.status === 'Declined' ? (
                        <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-rose-500/35 bg-rose-500/10 p-3 text-xs text-rose-200">
                          <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                          <div>
                            <p className="font-bold">Order Declined by Workshop</p>
                            <p className="mt-0.5">Reason: {ord.declineReason || 'Please contact us.'}</p>
                          </div>
                        </div>
                      ) : (
                        <div className="mt-4 grid grid-cols-5 gap-1.5 pt-1">
                          {ORDER_STATUS_FLOW.map((step, i) => {
                            const done = stageIdx >= i;
                            return (
                              <div key={step} className="text-center">
                                <div
                                  className={`h-1.5 rounded-full transition-colors ${
                                    done ? 'bg-gradient-to-r from-orange-500 to-amber-400' : 'bg-slate-800'
                                  }`}
                                />
                                <p
                                  className={`mt-1 hidden text-[10px] font-semibold sm:block ${
                                    done ? 'text-orange-300' : 'text-slate-500'
                                  }`}
                                >
                                  {step.replace('Ready / Out for Fitting', 'Out for Fitting').replace('Pending Approval', 'Pending')}
                                </p>
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {/* View / Print Invoice Action */}
                      {sentInv && (
                        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 pt-3">
                          <span className="flex items-center gap-1.5 text-xs text-emerald-300">
                            <CheckCircle2 className="h-4 w-4" />
                            Official Invoice <strong className="font-mono">{sentInv.invoiceNumber}</strong> received!
                          </span>
                          <button
                            type="button"
                            onClick={() => setActiveInvoiceId(sentInv.id)}
                            className="btn-spark inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white"
                          >
                            <Download className="h-3.5 w-3.5" />
                            {t('viewPrintPdf')}
                          </button>
                        </div>
                      )}
                      {!sentInv && ord.status !== 'Declined' && (
                        <div className="mt-3 flex items-center gap-1.5 text-xs text-slate-400">
                          <Clock className="h-3.5 w-3.5 text-amber-400" />
                          <span>
                            {ord.status === 'Pending Approval'
                              ? 'Awaiting Admin review & invoice generation.'
                              : 'Order accepted! Invoice will appear once Admin sends it.'}
                          </span>
                        </div>
                      )}
                    </article>
                  );
                })
              )}
            </div>
          )}

          {/* INVOICES TAB */}
          {dashboardTab === 'invoices' && (
            <div className="space-y-3">
              {myInvoices.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-700 py-14 text-center">
                  <FileText className="mx-auto h-10 w-10 text-slate-600" />
                  <p className="mt-3 font-display text-lg font-bold text-white">
                    No invoices received yet
                  </p>
                  <p className="mt-1 text-sm text-slate-400">
                    When Admin accepts your order or quote and clicks "Send Invoice", it appears here.
                  </p>
                </div>
              ) : (
                myInvoices.map((inv) => (
                  <div
                    key={inv.id}
                    className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-950/75 p-4"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-base font-extrabold text-orange-400">
                          {inv.invoiceNumber}
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                            inv.paymentStatus === 'Paid'
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : 'bg-amber-500/20 text-amber-300'
                          }`}
                        >
                          {inv.paymentStatus}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-400">
                        Ref: {inv.sourceId} • {formatDateTime(inv.issuedAt)}
                      </p>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="font-mono text-lg font-extrabold text-white">
                        {formatINR(inv.grandTotal)}
                      </span>
                      <button
                        type="button"
                        onClick={() => setActiveInvoiceId(inv.id)}
                        className="btn-spark inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white"
                      >
                        <FileText className="h-3.5 w-3.5" />
                        View / Print PDF
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* QUOTES TAB */}
          {dashboardTab === 'quotes' && (
            <div className="space-y-4">
              {myQuotes.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-700 py-14 text-center">
                  <Truck className="mx-auto h-10 w-10 text-slate-600" />
                  <p className="mt-3 font-display text-lg font-bold text-white">
                    No service bookings or custom quotes yet
                  </p>
                </div>
              ) : (
                myQuotes.map((q) => (
                  <div
                    key={q.id}
                    className="rounded-2xl border border-slate-800 bg-slate-950/75 p-4 sm:p-5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-sm font-extrabold text-amber-400">
                            {q.id}
                          </span>
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                              STATUS_BADGE[q.status] || STATUS_BADGE['Pending Quote']
                            }`}
                          >
                            {q.status}
                          </span>
                        </div>
                        <h3 className="mt-1.5 font-display text-base font-bold text-white">
                          {q.requestKind}: {q.serviceType}
                        </h3>
                      </div>
                      {q.quotedPrice > 0 && (
                        <div className="text-right">
                          <span className="block text-[10px] uppercase text-slate-400">
                            Quoted Amount
                          </span>
                          <span className="font-mono text-lg font-extrabold text-emerald-400">
                            {formatINR(q.quotedPrice)}
                          </span>
                        </div>
                      )}
                    </div>

                    <p className="mt-2 text-xs text-slate-300">{q.dimensions}</p>
                    <p className="mt-1 text-xs text-slate-400">
                      Visit: {q.preferredDate} ({q.preferredTime}) • {q.address}
                    </p>

                    {q.status === 'Declined' && q.declineReason && (
                      <p className="mt-2.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
                        Reason: {q.declineReason}
                      </p>
                    )}

                    {q.invoiceId && q.invoiceSent && (
                      <button
                        type="button"
                        onClick={() => setActiveInvoiceId(q.invoiceId)}
                        className="btn-spark mt-3 inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white"
                      >
                        <Download className="h-3.5 w-3.5" />
                        View Quote Invoice ({q.invoiceId})
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
