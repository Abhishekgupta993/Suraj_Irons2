import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  FileText,
  Send,
  MessageCircle,
  Search,
  MapPin,
  Phone,
  Mail,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  formatINR,
  formatDateTime,
  buildWhatsAppUrl,
  buildInvoiceWhatsAppMessage,
} from '../../utils/format';
import { ORDER_STATUS_FLOW } from '../../data/seedData';
import { txStatus } from '../../data/translations';

const STATUS_STYLE = {
  'Pending Approval': 'bg-amber-500/20 text-amber-300 border-amber-500/40',
  Accepted: 'bg-sky-500/20 text-sky-300 border-sky-500/40',
  'In Progress': 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40',
  'Ready / Out for Fitting': 'bg-orange-500/20 text-orange-300 border-orange-500/40',
  Completed: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
  Declined: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
};

export default function AdminOrders() {
  const {
    orders,
    invoices,
    settings,
    acceptOrder,
    declineOrder,
    updateOrderStatus,
    sendInvoiceToCustomer,
    setActiveInvoiceId,
    language,
    t,
  } = useApp();

  const [filterStatus, setFilterStatus] = useState('All');
  const [query, setQuery] = useState('');

  // Accept dialog state
  const [acceptTarget, setAcceptTarget] = useState(null);
  const [adjCharge, setAdjCharge] = useState(0);
  const [adjDiscount, setAdjDiscount] = useState(0);
  const [adjShowGst, setAdjShowGst] = useState(true);
  const [adjGst, setAdjGst] = useState(18);
  const [adjPayStatus, setAdjPayStatus] = useState('Pending');
  const [adjNote, setAdjNote] = useState('');

  // Decline dialog state
  const [declineTarget, setDeclineTarget] = useState(null);
  const [declineReason, setDeclineReason] = useState('Material temporarily unavailable');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return orders.filter((o) => {
      if (filterStatus !== 'All' && o.status !== filterStatus) return false;
      if (q) {
        const hay = `${o.id} ${o.customerName} ${o.customerPhone} ${o.customerEmail} ${o.address}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [orders, filterStatus, query]);

  const openAcceptModal = (order) => {
    setAcceptTarget(order);
    setAdjCharge(order.customCharge || 0);
    setAdjDiscount(order.discount || 0);
    setAdjShowGst(
      order.showGst !== undefined
        ? Boolean(order.showGst)
        : settings.showGstDefault !== false
    );
    setAdjGst(order.gstPercent > 0 ? order.gstPercent : settings.gstPercent);
    setAdjPayStatus(order.paymentStatus || 'Pending');
    setAdjNote(order.adminNote || '');
  };

  const confirmAccept = (e) => {
    e.preventDefault();
    if (!acceptTarget) return;
    const invId = acceptOrder(acceptTarget.id, {
      customCharge: adjCharge,
      discount: adjDiscount,
      showGst: adjShowGst,
      gstPercent: adjShowGst ? adjGst : 0,
      paymentStatus: adjPayStatus,
      adminNote: adjNote,
    });
    setAcceptTarget(null);
    if (invId) setActiveInvoiceId(invId);
  };

  const confirmDecline = (e) => {
    e.preventDefault();
    if (!declineTarget) return;
    declineOrder(declineTarget.id, declineReason);
    setDeclineTarget(null);
  };

  return (
    <div className="space-y-5">
      {/* Filter & Search Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-800 bg-slate-900/90 p-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {['All', 'Pending Approval', 'Accepted', 'In Progress', 'Ready / Out for Fitting', 'Completed', 'Declined'].map(
            (st) => (
              <button
                key={st}
                type="button"
                onClick={() => setFilterStatus(st)}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  filterStatus === st
                    ? 'bg-orange-500 text-white'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {txStatus(st, language)}
              </button>
            )
          )}
        </div>

        <div className="relative md:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('searchOrderPlaceholder')}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 py-2 pl-9 pr-3 text-xs text-white placeholder-slate-500 focus:border-orange-500"
          />
        </div>
      </div>

      {/* Orders List */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-700 py-14 text-center text-slate-400">
          No orders match your filter.
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((ord) => {
            const inv = ord.invoiceId ? invoices.find((i) => i.id === ord.invoiceId) : null;
            const waUrl = inv
              ? buildWhatsAppUrl(ord.customerPhone, buildInvoiceWhatsAppMessage(inv, settings))
              : buildWhatsAppUrl(
                  ord.customerPhone,
                  `Namaste ${ord.customerName}! Regarding your order ${ord.id} (${formatINR(ord.grandTotal)}) from ${settings.workshopName}.`
                );

            return (
              <article
                key={ord.id}
                className="rounded-2xl border border-slate-800 bg-slate-900/95 p-5 shadow-lg transition hover:border-slate-700"
              >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  {/* Left: Customer & Items */}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-base font-extrabold text-orange-400">
                        {ord.id}
                      </span>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                          STATUS_STYLE[ord.status] || STATUS_STYLE['Pending Approval']
                        }`}
                      >
                        {txStatus(ord.status, language)}
                      </span>
                      <span className="rounded-md bg-slate-800 px-2 py-0.5 text-[11px] font-semibold text-slate-300">
                        {txStatus(ord.paymentMode, language)} • {txStatus(ord.paymentStatus, language)}
                      </span>
                      {inv?.sentToCustomer && (
                        <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300">
                          Invoice Sent ({inv.invoiceNumber})
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-slate-400">{formatDateTime(ord.createdAt)}</p>

                    {/* Customer Contact */}
                    <div className="mt-3 grid gap-2 rounded-xl border border-slate-800 bg-slate-950/75 p-3 text-xs sm:grid-cols-2">
                      <div>
                        <p className="font-bold text-white">{ord.customerName}</p>
                        <p className="mt-0.5 flex items-center gap-1.5 text-slate-300">
                          <Phone className="h-3 w-3 text-emerald-400" />
                          {ord.customerPhone}
                        </p>
                        <p className="mt-0.5 flex items-center gap-1.5 text-slate-400">
                          <Mail className="h-3 w-3 text-sky-400" />
                          {ord.customerEmail}
                        </p>
                      </div>
                      <div className="flex items-start gap-1.5 text-slate-300">
                        <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-orange-400" />
                        <span>{ord.address}</span>
                      </div>
                    </div>

                    {/* Items */}
                    <div className="mt-3 space-y-1.5">
                      {ord.items.map((it, idx) => (
                        <div
                          key={idx}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-950/60 px-3 py-2 text-xs"
                        >
                          <div>
                            <span className="font-bold text-white">
                              {it.qty}× {it.name}
                            </span>
                            {it.customNote && (
                              <span className="ml-2 rounded bg-orange-500/15 px-1.5 py-0.5 text-[11px] text-orange-300">
                                Size/Note: {it.customNote}
                              </span>
                            )}
                          </div>
                          <span className="font-mono font-bold text-slate-200">
                            {formatINR(it.unitPrice * it.qty)}
                          </span>
                        </div>
                      ))}
                    </div>

                    {ord.notes && (
                      <p className="mt-2 text-xs text-amber-200/90">
                        <strong>Customer Note:</strong> {ord.notes}
                      </p>
                    )}

                    {ord.status === 'Declined' && ord.declineReason && (
                      <p className="mt-2 rounded-lg border border-rose-500/35 bg-rose-500/10 px-3 py-1.5 text-xs text-rose-200">
                        <strong>Declined Reason:</strong> {ord.declineReason}
                      </p>
                    )}
                  </div>

                  {/* Right: Pricing & Controls */}
                  <div className="flex shrink-0 flex-col gap-3 border-t border-slate-800 pt-4 lg:w-72 lg:border-l lg:border-t-0 lg:pl-5 lg:pt-0">
                    <div className="rounded-xl bg-slate-950/80 p-3 text-xs">
                      <div className="flex justify-between text-slate-400">
                        <span>Subtotal</span>
                        <span className="font-mono text-white">{formatINR(ord.subtotal)}</span>
                      </div>
                      <div className="flex justify-between text-slate-400">
                        <span>Fitting / Delivery</span>
                        <span className="font-mono text-white">{formatINR(ord.customCharge)}</span>
                      </div>
                      {ord.discount > 0 && (
                        <div className="flex justify-between text-emerald-400">
                          <span>Discount</span>
                          <span className="font-mono">-{formatINR(ord.discount)}</span>
                        </div>
                      )}
                      {ord.showGst !== false && ord.gstPercent > 0 && (
                        <div className="flex justify-between text-slate-400">
                          <span>GST ({ord.gstPercent}%)</span>
                          <span className="font-mono text-white">{formatINR(ord.gstAmount)}</span>
                        </div>
                      )}
                      <div className="mt-1.5 flex justify-between border-t border-slate-800 pt-1.5 text-sm font-extrabold text-white">
                        <span>Total</span>
                        <span className="font-mono text-lg text-orange-400">
                          {formatINR(ord.grandTotal)}
                        </span>
                      </div>
                    </div>

                    {/* Accept / Decline for Pending */}
                    {ord.status === 'Pending Approval' && (
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => openAcceptModal(ord)}
                          className="flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-500"
                        >
                          <CheckCircle2 className="h-4 w-4" />
                          {t('acceptOrder')}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setDeclineTarget(ord);
                            setDeclineReason('Material temporarily unavailable');
                          }}
                          className="flex items-center justify-center gap-1.5 rounded-xl border border-rose-500/40 bg-rose-500/15 px-3 py-2.5 text-xs font-bold text-rose-300 transition hover:bg-rose-600 hover:text-white"
                        >
                          <XCircle className="h-4 w-4" />
                          {t('decline')}
                        </button>
                      </div>
                    )}

                    {/* Status progression for accepted orders */}
                    {ord.status !== 'Pending Approval' && ord.status !== 'Declined' && (
                      <div>
                        <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          {t('updateStage')}
                        </label>
                        <select
                          value={ord.status}
                          onChange={(e) => updateOrderStatus(ord.id, e.target.value)}
                          className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs font-bold text-white focus:border-orange-500"
                        >
                          {ORDER_STATUS_FLOW.slice(1).map((st) => (
                            <option key={st} value={st}>
                              {txStatus(st, language)}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}

                    {/* Invoice Controls */}
                    {inv && (
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setActiveInvoiceId(inv.id)}
                          className="col-span-2 flex items-center justify-center gap-1.5 rounded-xl border border-orange-500/40 bg-orange-500/15 px-3 py-2 text-xs font-bold text-orange-300 hover:bg-orange-500 hover:text-white"
                        >
                          <FileText className="h-4 w-4" />
                          {t('viewAdjInv')} ({inv.invoiceNumber})
                        </button>
                        <button
                          type="button"
                          onClick={() => sendInvoiceToCustomer(inv.id)}
                          className="flex items-center justify-center gap-1 rounded-xl bg-sky-600 px-2 py-2 text-[11px] font-bold text-white hover:bg-sky-500"
                        >
                          <Send className="h-3.5 w-3.5" />
                          {inv.sentToCustomer ? t('reSend') : t('sendBill')}
                        </button>
                        <a
                          href={waUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center justify-center gap-1 rounded-xl bg-emerald-600 px-2 py-2 text-[11px] font-bold text-white hover:bg-emerald-500"
                        >
                          <MessageCircle className="h-3.5 w-3.5" />
                          {t('whatsapp')}
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Accept Order & Custom Price Modal */}
      {acceptTarget && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={confirmAccept}
            className="animate-modal-pop w-full max-w-md space-y-4 rounded-3xl border border-slate-700 bg-slate-900 p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-extrabold text-white">
                Accept {acceptTarget.id} &amp; Generate Invoice
              </h3>
              <button
                type="button"
                onClick={() => setAcceptTarget(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="text-xs text-slate-400">
              Optionally adjust fitting/labour charge, discount, or GST % before creating the
              official itemized invoice.
            </p>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-300">
                  Fitting / Labour (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  value={adjCharge}
                  onChange={(e) => setAdjCharge(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-sm text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-300">
                  Discount (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  value={adjDiscount}
                  onChange={(e) => setAdjDiscount(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-sm text-white"
                />
              </div>
              <div>
                <div className="mb-1 flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-300">GST (%)</label>
                  <label className="flex cursor-pointer items-center gap-1 text-[11px] font-bold text-amber-300">
                    <input
                      type="checkbox"
                      checked={adjShowGst}
                      onChange={(e) => setAdjShowGst(e.target.checked)}
                      className="accent-orange-500"
                    />
                    Include
                  </label>
                </div>
                <input
                  type="number"
                  min={0}
                  max={28}
                  disabled={!adjShowGst}
                  value={adjShowGst ? adjGst : 0}
                  onChange={(e) => setAdjGst(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-sm text-white disabled:opacity-40"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-300">Payment Status</label>
                <select
                  value={adjPayStatus}
                  onChange={(e) => setAdjPayStatus(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                >
                  <option value="Pending">Pending</option>
                  <option value="Advance Paid">Advance Paid</option>
                  <option value="Paid">Paid</option>
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-300">
                Invoice Note (Optional)
              </label>
              <input
                value={adjNote}
                onChange={(e) => setAdjNote(e.target.value)}
                placeholder="e.g., Delivery & fitting within 3 days"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setAcceptTarget(null)}
                className="rounded-xl bg-slate-800 px-4 py-2.5 text-xs font-bold text-slate-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn-spark rounded-xl px-5 py-2.5 text-xs font-bold text-white"
              >
                Accept &amp; Open Invoice
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Decline Order Modal */}
      {declineTarget && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={confirmDecline}
            className="animate-modal-pop w-full max-w-md space-y-4 rounded-3xl border border-rose-500/40 bg-slate-900 p-6 shadow-2xl"
          >
            <h3 className="font-display text-lg font-extrabold text-white">
              Decline Order {declineTarget.id}
            </h3>
            <p className="text-xs text-slate-400">
              This reason will be visible to <strong>{declineTarget.customerName}</strong> inside
              their "My Orders &amp; Invoices" dashboard.
            </p>
            <div className="flex flex-wrap gap-1.5">
              {[
                'Material temporarily unavailable',
                'Outside our service area',
                'Workshop fully booked this week',
                'Need confirmed measurement first',
              ].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setDeclineReason(preset)}
                  className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-[11px] text-slate-300 hover:border-rose-400"
                >
                  {preset}
                </button>
              ))}
            </div>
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
              <button
                type="submit"
                className="rounded-xl bg-rose-600 px-5 py-2 text-xs font-bold text-white hover:bg-rose-500"
              >
                Confirm Decline
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
