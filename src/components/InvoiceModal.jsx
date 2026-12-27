import React, { useState, useEffect } from 'react';
import {
  X,
  Printer,
  Send,
  MessageCircle,
  Flame,
  CheckCircle2,
  Edit3,
  Save,
  Plus,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  formatINR,
  formatDate,
  numberToIndianWords,
  buildWhatsAppUrl,
  buildInvoiceWhatsAppMessage,
} from '../utils/format';
import { txStatus } from '../data/translations';

function AuthorizedRubberStamp({ shortName = 'SURAJ WORKS' }) {
  const topLabel = `${shortName.toUpperCase()} • WELDING & PLUMBING`;
  return (
    <svg
      viewBox="0 0 180 180"
      className="h-28 w-28 -rotate-12 select-none opacity-90 sm:h-32 sm:w-32"
      aria-label="Official Authorized Stamp"
      role="img"
    >
      <defs>
        <path
          id="stampTopArc"
          d="M 24,90 A 66,66 0 1,1 156,90"
        />
        <path
          id="stampBottomArc"
          d="M 156,90 A 66,66 0 1,1 24,90"
        />
      </defs>

      {/* Outer distressed double ink rings */}
      <circle cx="90" cy="90" r="82" fill="none" stroke="#1e3a8a" strokeWidth="4" />
      <circle cx="90" cy="90" r="75" fill="none" stroke="#1e3a8a" strokeWidth="1.5" strokeDasharray="3 2" />
      <circle cx="90" cy="90" r="52" fill="rgba(30,58,138,0.04)" stroke="#1e3a8a" strokeWidth="2" />

      {/* Curved top text */}
      <text
        fill="#1e3a8a"
        fontSize="9.8"
        fontWeight="800"
        letterSpacing="1.2"
        fontFamily="system-ui, sans-serif"
      >
        <textPath href="#stampTopArc" startOffset="50%" textAnchor="middle">
          {topLabel}
        </textPath>
      </text>

      {/* Curved bottom text */}
      <text
        fill="#1e3a8a"
        fontSize="9.5"
        fontWeight="800"
        letterSpacing="1.1"
        fontFamily="system-ui, sans-serif"
      >
        <textPath href="#stampBottomArc" startOffset="50%" textAnchor="middle">
          BHATNI BAZAR • UP - 274705
        </textPath>
      </text>

      {/* Center stars & banner */}
      <text x="90" y="68" textAnchor="middle" fill="#1e3a8a" fontSize="11" fontWeight="900">
        ★ ★ ★
      </text>

      <rect
        x="26"
        y="74"
        width="128"
        height="30"
        rx="4"
        fill="#ffffff"
        stroke="#1e3a8a"
        strokeWidth="2.2"
      />
      <text
        x="90"
        y="89"
        textAnchor="middle"
        fill="#1e3a8a"
        fontSize="12.5"
        fontWeight="900"
        letterSpacing="1.4"
        fontFamily="system-ui, sans-serif"
      >
        AUTHORIZED
      </text>
      <text
        x="90"
        y="100"
        textAnchor="middle"
        fill="#c2410c"
        fontSize="7.6"
        fontWeight="800"
        letterSpacing="1.8"
        fontFamily="system-ui, sans-serif"
      >
        OFFICIAL WORKSHOP SEAL
      </text>

      <text x="90" y="121" textAnchor="middle" fill="#1e3a8a" fontSize="9" fontWeight="800" letterSpacing="1">
        VERIFIED BILL
      </text>
    </svg>
  );
}

export default function InvoiceModal() {
  const {
    activeInvoiceId,
    setActiveInvoiceId,
    invoices,
    settings,
    currentUser,
    sendInvoiceToCustomer,
    updateInvoiceDetails,
    language,
    t,
  } = useApp();

  const invoice = invoices.find((i) => i.id === activeInvoiceId);
  const isAdmin = currentUser?.role === 'admin';

  const [editing, setEditing] = useState(false);
  const [editItems, setEditItems] = useState([]);
  const [editCharge, setEditCharge] = useState(0);
  const [editDiscount, setEditDiscount] = useState(0);
  const [editShowGst, setEditShowGst] = useState(true);
  const [editGst, setEditGst] = useState(18);
  const [editPayStatus, setEditPayStatus] = useState('Pending');
  const [editNote, setEditNote] = useState('');

  useEffect(() => {
    if (invoice) {
      setEditItems(
        (invoice.items || []).map((it) => ({
          name: it.name || '',
          specs: it.specs || '',
          qty: Number(it.qty) || 1,
          unitPrice: Number(it.unitPrice) || 0,
        }))
      );
      setEditCharge(invoice.customCharge || 0);
      setEditDiscount(invoice.discount || 0);
      setEditShowGst(invoice.showGst !== false && (invoice.gstPercent ?? 0) > 0);
      setEditGst(invoice.gstPercent > 0 ? invoice.gstPercent : settings.gstPercent || 18);
      setEditPayStatus(invoice.paymentStatus || 'Pending');
      setEditNote(invoice.adminNote || '');
      setEditing(false);
    }
  }, [invoice, settings.gstPercent]);

  useEffect(() => {
    if (!activeInvoiceId) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setActiveInvoiceId(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeInvoiceId, setActiveInvoiceId]);

  if (!invoice) return null;

  // Live preview numbers while editing
  const activeItems = editing ? editItems : invoice.items || [];
  const activeSubtotal = editing
    ? editItems.reduce((sum, it) => sum + (Number(it.qty) || 0) * (Number(it.unitPrice) || 0), 0)
    : invoice.subtotal;
  const activeCharge = editing ? Math.max(0, Number(editCharge) || 0) : invoice.customCharge || 0;
  const activeDiscount = editing ? Math.max(0, Number(editDiscount) || 0) : invoice.discount || 0;
  const activeShowGst = editing ? editShowGst : invoice.showGst !== false && (invoice.gstPercent ?? 0) > 0;
  const activeGstPct = activeShowGst ? (editing ? Math.max(0, Number(editGst) || 0) : invoice.gstPercent) : 0;
  const taxableBase = Math.max(0, activeSubtotal + activeCharge - activeDiscount);
  const activeGstAmt = activeShowGst ? Math.round((taxableBase * activeGstPct) / 100) : 0;
  const activeGrandTotal = taxableBase + activeGstAmt;
  const activePayStatus = editing ? editPayStatus : invoice.paymentStatus;
  const activeNote = editing ? editNote : invoice.adminNote;

  const waUrl = buildWhatsAppUrl(
    invoice.customerPhone || settings.whatsappNumber,
    buildInvoiceWhatsAppMessage(
      {
        ...invoice,
        items: activeItems,
        subtotal: activeSubtotal,
        customCharge: activeCharge,
        discount: activeDiscount,
        showGst: activeShowGst,
        gstPercent: activeGstPct,
        gstAmount: activeGstAmt,
        grandTotal: activeGrandTotal,
        paymentStatus: activePayStatus,
      },
      settings
    )
  );

  const updateItemField = (index, field, value) => {
    setEditItems((prev) =>
      prev.map((row, idx) => (idx === index ? { ...row, [field]: value } : row))
    );
  };

  const addCustomRow = () => {
    setEditItems((prev) => [
      ...prev,
      { name: 'Extra Fabrication / Fitting Work', specs: '', qty: 1, unitPrice: 0 },
    ]);
  };

  const removeRow = (index) => {
    setEditItems((prev) => (prev.length > 1 ? prev.filter((_, idx) => idx !== index) : prev));
  };

  const handleSaveEdits = () => {
    updateInvoiceDetails(invoice.id, {
      items: editItems,
      customCharge: editCharge,
      discount: editDiscount,
      showGst: editShowGst,
      gstPercent: editShowGst ? editGst : 0,
      paymentStatus: editPayStatus,
      adminNote: editNote,
    });
    setEditing(false);
  };

  const upiNumber = settings.upiNumber || String(settings.upiId || '8303592860').split('@')[0];

  return (
    <div
      className="fixed inset-0 z-[95] flex items-start justify-center overflow-y-auto bg-slate-950/85 p-3 backdrop-blur-sm sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={`Invoice ${invoice.invoiceNumber}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) setActiveInvoiceId(null);
      }}
    >
      <div className="my-4 w-full max-w-4xl">
        {/* Action Toolbar (Hidden during Print) */}
        <div className="no-print mb-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-700 bg-slate-900 p-3 shadow-xl">
          <div className="flex items-center gap-2">
            <span className="font-mono text-sm font-bold text-orange-400">
              {invoice.invoiceNumber}
            </span>
            {invoice.sentToCustomer ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300">
                <CheckCircle2 className="h-3 w-3" />
                {t('sentToCust')}
              </span>
            ) : (
              <span className="rounded-full bg-amber-500/20 px-2.5 py-0.5 text-[11px] font-bold text-amber-300">
                {t('draftNotSent')}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {isAdmin && (
              <>
                <button
                  type="button"
                  onClick={() => setEditing((v) => !v)}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition ${
                    editing
                      ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                      : 'border-slate-600 bg-slate-800 text-white hover:border-orange-400'
                  }`}
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  {editing ? t('cancelEdit') : t('editPriceGst')}
                </button>
                <button
                  type="button"
                  onClick={() => sendInvoiceToCustomer(invoice.id)}
                  className="btn-spark inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold text-white"
                >
                  <Send className="h-3.5 w-3.5" />
                  {invoice.sentToCustomer ? t('resendInvoiceCust') : t('sendInvoiceCust')}
                </button>
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-500"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  {t('sendOnWa')}
                </a>
              </>
            )}

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-600 bg-slate-800 px-3.5 py-2 text-xs font-bold text-white hover:bg-slate-700"
            >
              <Printer className="h-3.5 w-3.5" />
              {t('printPdf')}
            </button>
            <button
              type="button"
              onClick={() => setActiveInvoiceId(null)}
              aria-label="Close invoice"
              className="rounded-xl p-2 text-slate-400 hover:bg-slate-800 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Admin Full Price & GST Adjustment Panel */}
        {isAdmin && editing && (
          <div className="no-print mb-3 space-y-4 rounded-2xl border border-amber-500/45 bg-slate-900 p-4 shadow-xl">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
              <div>
                <h3 className="font-display text-sm font-extrabold text-amber-300">
                  Admin Bill Editor — Price badhayein/ghatayein ya GST hatayein
                </h3>
                <p className="text-[11px] text-slate-400">
                  Changes below preview live on the invoice. Click &ldquo;Save Bill&rdquo; to apply everywhere.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditShowGst((v) => !v)}
                className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
                  editShowGst
                    ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300 hover:bg-rose-500/20 hover:border-rose-400 hover:text-rose-200'
                    : 'border-rose-500/50 bg-rose-500/15 text-rose-200 hover:bg-emerald-500/20 hover:border-emerald-400 hover:text-emerald-200'
                }`}
              >
                {editShowGst ? 'GST ON — Click to Remove GST' : 'GST Removed (OFF) — Click to Add GST'}
              </button>
            </div>

            {/* Editable Line Items */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
                  Item Prices &amp; Quantities
                </span>
                <button
                  type="button"
                  onClick={addCustomRow}
                  className="inline-flex items-center gap-1 rounded-lg bg-slate-800 px-2.5 py-1 text-[11px] font-bold text-orange-300 hover:bg-orange-500 hover:text-white"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Extra Item
                </button>
              </div>

              {editItems.map((row, idx) => (
                <div
                  key={idx}
                  className="grid gap-2 rounded-xl border border-slate-800 bg-slate-950/70 p-2.5 sm:grid-cols-12 sm:items-center"
                >
                  <input
                    type="text"
                    value={row.name}
                    onChange={(e) => updateItemField(idx, 'name', e.target.value)}
                    placeholder="Item name"
                    className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-white sm:col-span-5"
                  />
                  <input
                    type="number"
                    min={1}
                    value={row.qty}
                    onChange={(e) => updateItemField(idx, 'qty', Number(e.target.value))}
                    aria-label="Quantity"
                    placeholder="Qty"
                    className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 font-mono text-xs text-white sm:col-span-2"
                  />
                  <input
                    type="number"
                    min={0}
                    value={row.unitPrice}
                    onChange={(e) => updateItemField(idx, 'unitPrice', Number(e.target.value))}
                    aria-label="Unit Price in Rupees"
                    placeholder="Price ₹"
                    className="rounded-lg border border-orange-500/50 bg-slate-900 px-2.5 py-1.5 font-mono text-xs font-bold text-amber-300 sm:col-span-3"
                  />
                  <div className="flex items-center justify-between gap-2 sm:col-span-2 sm:justify-end">
                    <span className="font-mono text-xs font-bold text-slate-300 sm:hidden">
                      = {formatINR((Number(row.qty) || 0) * (Number(row.unitPrice) || 0))}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeRow(idx)}
                      disabled={editItems.length <= 1}
                      aria-label="Remove line item"
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-500/15 hover:text-rose-400 disabled:opacity-30"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Extra charges, discount, GST %, Payment Status */}
            <div className="grid gap-3 sm:grid-cols-5">
              <div>
                <label className="mb-1 block text-[11px] font-bold text-slate-300">
                  Fitting / Labour (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  value={editCharge}
                  onChange={(e) => setEditCharge(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 font-mono text-sm text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold text-slate-300">
                  Discount (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  value={editDiscount}
                  onChange={(e) => setEditDiscount(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 font-mono text-sm text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold text-slate-300">
                  GST (%)
                </label>
                <input
                  type="number"
                  min={0}
                  max={28}
                  disabled={!editShowGst}
                  value={editShowGst ? editGst : 0}
                  onChange={(e) => setEditGst(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 font-mono text-sm text-white disabled:opacity-40"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold text-slate-300">
                  Payment Status
                </label>
                <select
                  value={editPayStatus}
                  onChange={(e) => setEditPayStatus(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-sm text-white"
                >
                  <option value="Pending">Pending</option>
                  <option value="Awaiting Verification">Awaiting Verification</option>
                  <option value="Advance Paid">Advance Paid</option>
                  <option value="Paid">Paid</option>
                </select>
              </div>
              <div className="flex items-end">
                <button
                  type="button"
                  onClick={handleSaveEdits}
                  className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-500"
                >
                  <Save className="h-3.5 w-3.5" />
                  Save Bill
                </button>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-bold text-slate-300">
                Bill Note (Optional)
              </label>
              <input
                type="text"
                value={editNote}
                onChange={(e) => setEditNote(e.target.value)}
                placeholder="e.g., Balance payable after fitting completion"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-white"
              />
            </div>
          </div>
        )}

        {/* Printable White Paper Invoice Sheet */}
        <article
          id="printable-invoice"
          className="overflow-hidden rounded-3xl border border-slate-300 bg-white text-slate-900 shadow-2xl"
        >
          {/* Top orange industrial stripe */}
          <div className="h-2.5 bg-gradient-to-r from-slate-900 via-orange-500 to-amber-500" />

          <div className="p-6 sm:p-10">
            {/* Header */}
            <div className="flex flex-col justify-between gap-6 border-b-2 border-slate-900 pb-6 sm:flex-row sm:items-start">
              <div>
                <div className="flex items-center gap-2.5">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-900 text-orange-400">
                    <Flame className="h-6 w-6" />
                  </div>
                  <div>
                    <h2 className="font-display text-xl font-extrabold text-slate-900 sm:text-2xl">
                      {settings.workshopName}
                    </h2>
                    <p className="text-xs font-semibold uppercase tracking-wider text-orange-600">
                      {activeShowGst ? t('invTaxTitle') : t('invSimpleTitle')}
                    </p>
                  </div>
                </div>
                <div className="mt-3 space-y-0.5 text-xs text-slate-600">
                  <p>{settings.address}</p>
                  <p>
                    Phone / WhatsApp: <strong className="text-slate-900">{settings.phone}</strong>
                  </p>
                  {activeShowGst && settings.gstin && (
                    <p>
                      GSTIN: <strong className="font-mono text-slate-900">{settings.gstin}</strong>
                    </p>
                  )}
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-left sm:min-w-[230px] sm:text-right">
                <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  {t('invNumber')}
                </p>
                <p className="font-mono text-xl font-extrabold text-slate-900">
                  {invoice.invoiceNumber}
                </p>
                <p className="mt-2 text-xs text-slate-600">
                  {t('date')}: <strong className="text-slate-900">{formatDate(invoice.issuedAt)}</strong>
                </p>
                <p className="text-xs text-slate-600">
                  Ref ID: <strong className="font-mono text-slate-900">{invoice.sourceId}</strong>
                </p>
                <span
                  className={`mt-2 inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                    activePayStatus === 'Paid'
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {txStatus(activePayStatus, language)}
                </span>
              </div>
            </div>

            {/* Bill To & UPI Only Payment Box */}
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 p-4">
                <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-orange-600">
                  {t('billTo')}
                </p>
                <p className="mt-1.5 text-base font-extrabold text-slate-900">
                  {invoice.customerName}
                </p>
                <p className="mt-0.5 text-xs text-slate-600">{invoice.address || 'Bhatni Bazar, UP'}</p>
                <p className="mt-1 text-xs text-slate-700">
                  {t('phone')}: <strong className="font-mono">{invoice.customerPhone}</strong>
                </p>
                {invoice.customerEmail && (
                  <p className="text-xs text-slate-600">{t('email')}: {invoice.customerEmail}</p>
                )}
              </div>

              <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
                <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-orange-600">
                  {t('payDetailsUpi')}
                </p>
                <p className="mt-1.5 text-sm font-bold text-slate-900">
                  {txStatus(invoice.paymentMode, language)}
                </p>
                <p className="mt-1.5 text-xs text-slate-700">
                  {t('upiNumberLabel')}:{' '}
                  <strong className="font-mono text-sm text-slate-900">{upiNumber}</strong>
                </p>
                <p className="mt-0.5 text-xs text-slate-700">
                  {t('upiIdLabel')}: <strong className="font-mono text-slate-900">{settings.upiId}</strong>
                </p>
                <p className="mt-1 text-[11px] text-slate-500">
                  {t('upiAppsNote')}
                </p>
              </div>
            </div>

            {/* Itemized table */}
            <div className="mt-6 overflow-x-auto rounded-2xl border border-slate-300">
              <table className="w-full min-w-[520px] border-collapse text-left text-sm">
                <thead>
                  <tr className="bg-slate-900 text-xs uppercase tracking-wider text-white">
                    <th className="px-4 py-3 font-bold">#</th>
                    <th className="px-4 py-3 font-bold">{t('itemDescCol')}</th>
                    <th className="px-4 py-3 text-center font-bold">{t('qty')}</th>
                    <th className="px-4 py-3 text-right font-bold">{t('unitPrice')}</th>
                    <th className="px-4 py-3 text-right font-bold">{t('amount')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {activeItems.map((item, idx) => (
                    <tr key={idx} className="bg-white">
                      <td className="px-4 py-3.5 font-mono text-xs text-slate-500">{idx + 1}</td>
                      <td className="px-4 py-3.5">
                        <p className="font-bold text-slate-900">{item.name}</p>
                        {item.specs && (
                          <p className="mt-0.5 text-xs text-slate-500">{item.specs}</p>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-center font-mono font-semibold text-slate-800">
                        {item.qty}
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono text-slate-800">
                        {formatINR(item.unitPrice)}
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono font-bold text-slate-900">
                        {formatINR((Number(item.qty) || 0) * (Number(item.unitPrice) || 0))}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Totals & Amount in words */}
            <div className="mt-6 grid gap-6 sm:grid-cols-12">
              <div className="flex flex-col justify-between sm:col-span-7">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    {t('amountWords')}
                  </p>
                  <p className="mt-1 text-sm font-bold text-slate-900">
                    {numberToIndianWords(activeGrandTotal)}
                  </p>
                </div>
                {activeNote && (
                  <p className="mt-3 text-xs text-slate-600">
                    <strong>Note:</strong> {activeNote}
                  </p>
                )}
              </div>

              <dl className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm sm:col-span-5">
                <div className="flex justify-between text-slate-600">
                  <dt>{t('subtotal')}</dt>
                  <dd className="font-mono font-semibold text-slate-900">
                    {formatINR(activeSubtotal)}
                  </dd>
                </div>
                {activeCharge > 0 && (
                  <div className="flex justify-between text-slate-600">
                    <dt>{t('deliveryFitting')}</dt>
                    <dd className="font-mono font-semibold text-slate-900">
                      {formatINR(activeCharge)}
                    </dd>
                  </div>
                )}
                {activeDiscount > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <dt>{t('discount')}</dt>
                    <dd className="font-mono font-semibold">-{formatINR(activeDiscount)}</dd>
                  </div>
                )}
                {activeShowGst && (
                  <div className="flex justify-between text-slate-600">
                    <dt>GST ({activeGstPct}%)</dt>
                    <dd className="font-mono font-semibold text-slate-900">
                      {formatINR(activeGstAmt)}
                    </dd>
                  </div>
                )}
                <div className="flex justify-between border-t-2 border-slate-900 pt-2.5 text-base font-extrabold text-slate-900">
                  <dt>{t('grandTotal')}</dt>
                  <dd className="font-mono text-xl text-orange-600">
                    {formatINR(activeGrandTotal)}
                  </dd>
                </div>
              </dl>
            </div>

            {/* Terms + Official Authorized Rubber Stamp & Signature Block */}
            <div className="mt-8 flex flex-col justify-between gap-6 border-t border-slate-200 pt-6 sm:flex-row sm:items-end">
              <div className="text-[11px] text-slate-500">
                <p className="font-bold text-slate-700">{t('termsTitle')}</p>
                <p>{t('term1')}</p>
                <p>{t('term2')}</p>
                <p>{t('term3')}</p>
              </div>

              <div className="flex flex-col items-center sm:min-w-[230px]">
                <div className="relative flex items-center justify-center">
                  <AuthorizedRubberStamp shortName={settings.shortName} />
                  {/* Handwritten-style signature overlay */}
                  <span
                    className="pointer-events-none absolute -bottom-1 right-2 -rotate-6 text-2xl font-bold text-blue-950/90"
                    style={{ fontFamily: "'Brush Script MT', 'Segoe Script', cursive" }}
                  >
                    Suraj
                  </span>
                </div>
                <div className="mt-1 w-full border-t border-slate-500 pt-1.5 text-center">
                  <p className="text-xs font-extrabold text-slate-900">{t('authSignatory')}</p>
                  <p className="text-[11px] text-slate-500">{settings.workshopName}</p>
                </div>
              </div>
            </div>
          </div>
        </article>
      </div>
    </div>
  );
}
