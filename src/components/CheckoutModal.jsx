import React, { useState, useEffect } from 'react';
import { X, ShieldCheck, Banknote, Smartphone, CheckCircle2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatINR } from '../utils/format';

const PAYMENT_MODES = [
  { id: 'Cash on Delivery', icon: Banknote, desc: 'Pay after delivery / site fitting' },
  { id: 'UPI', icon: Smartphone, desc: 'PhonePe / GPay / Paytm (UPI No.)' },
];

export default function CheckoutModal() {
  const {
    checkoutOpen,
    setCheckoutOpen,
    currentUser,
    cart,
    cartSummary,
    settings,
    placeOrder,
    setDashboardOpen,
    setDashboardTab,
  } = useApp();

  const [name, setName] = useState(currentUser?.name || '');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [address, setAddress] = useState(currentUser?.address || '');
  const [notes, setNotes] = useState('');
  const [paymentMode, setPaymentMode] = useState('Cash on Delivery');
  const [placedOrder, setPlacedOrder] = useState(null);

  useEffect(() => {
    if (checkoutOpen) {
      setName(currentUser?.name || '');
      setEmail(currentUser?.email || '');
      setPhone(currentUser?.phone || '');
      setAddress(currentUser?.address || '');
      setPlacedOrder(null);
    }
  }, [checkoutOpen, currentUser]);

  if (!checkoutOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    const ord = placeOrder({ name, email, phone, address, notes, paymentMode });
    if (ord) {
      setPlacedOrder(ord);
    }
  };

  return (
    <div
      className="no-print fixed inset-0 z-[85] flex items-center justify-center overflow-y-auto bg-slate-950/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkout-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) setCheckoutOpen(false);
      }}
    >
      <div className="animate-modal-pop relative my-auto w-full max-w-2xl overflow-hidden rounded-3xl border border-slate-700 bg-slate-900 text-slate-100 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 px-6 py-4">
          <div>
            <h2 id="checkout-title" className="font-display text-xl font-extrabold text-white">
              {placedOrder ? 'Order Submitted!' : 'Confirm & Place Order'}
            </h2>
            <p className="text-xs text-slate-400">
              {placedOrder
                ? 'Sent directly to Admin Panel for approval & invoice generation'
                : `${cartSummary.itemCount} item(s) • Total ${formatINR(cartSummary.grandTotal)}`}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setCheckoutOpen(false)}
            aria-label="Close checkout"
            className="rounded-xl p-2 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {placedOrder ? (
          <div className="p-8 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400">
              <CheckCircle2 className="h-9 w-9" />
            </div>
            <h3 className="mt-4 font-display text-2xl font-extrabold text-white">
              Order {placedOrder.id} Received!
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm text-slate-300">
              Your order is now <strong className="text-amber-300">Pending Approval</strong>. Once
              Suraj reviews your measurements &amp; confirms fitting charges, your official GST
              Invoice will appear in <strong>My Orders &amp; Invoices</strong>.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setCheckoutOpen(false);
                  setDashboardTab('orders');
                  setDashboardOpen(true);
                }}
                className="btn-spark rounded-xl px-6 py-3 text-sm font-bold text-white"
              >
                Track in My Orders &amp; Invoices
              </button>
              <button
                type="button"
                onClick={() => setCheckoutOpen(false)}
                className="btn-steel rounded-xl px-5 py-3 text-sm font-bold text-slate-200"
              >
                Continue Browsing
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="max-h-[80dvh] space-y-4 overflow-y-auto p-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="chk-name" className="mb-1 block text-xs font-semibold text-slate-300">
                  Full Name *
                </label>
                <input
                  id="chk-name"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950/75 px-3.5 py-2.5 text-sm text-white focus:border-orange-500"
                />
              </div>
              <div>
                <label htmlFor="chk-phone" className="mb-1 block text-xs font-semibold text-slate-300">
                  Mobile Number *
                </label>
                <input
                  id="chk-phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950/75 px-3.5 py-2.5 text-sm text-white focus:border-orange-500"
                />
              </div>
            </div>

            <div>
              <label htmlFor="chk-email" className="mb-1 block text-xs font-semibold text-slate-300">
                Email Address *
              </label>
              <input
                id="chk-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950/75 px-3.5 py-2.5 text-sm text-white focus:border-orange-500"
              />
            </div>

            <div>
              <label htmlFor="chk-address" className="mb-1 block text-xs font-semibold text-slate-300">
                Delivery / Site Fitting Address *
              </label>
              <textarea
                id="chk-address"
                rows={2}
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="House No., Village/Ward, Bhatni Bazar, Deoria, UP - 274705"
                className="w-full rounded-xl border border-slate-700 bg-slate-950/75 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-orange-500"
              />
            </div>

            <div>
              <label htmlFor="chk-notes" className="mb-1 block text-xs font-semibold text-slate-300">
                Custom Notes / Landmark (Optional)
              </label>
              <input
                id="chk-notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g., Call before arriving, bring welding cable..."
                className="w-full rounded-xl border border-slate-700 bg-slate-950/75 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-orange-500"
              />
            </div>

            {/* Payment mode */}
            <div>
              <span className="mb-2 block text-xs font-semibold text-slate-300">
                Preferred Payment Mode *
              </span>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {PAYMENT_MODES.map((pm) => {
                  const Icon = pm.icon;
                  const active = paymentMode === pm.id;
                  return (
                    <button
                      key={pm.id}
                      type="button"
                      onClick={() => setPaymentMode(pm.id)}
                      className={`rounded-xl border p-3 text-left transition ${
                        active
                          ? 'border-orange-500 bg-orange-500/15 text-white'
                          : 'border-slate-700 bg-slate-950/60 text-slate-300 hover:border-slate-500'
                      }`}
                    >
                      <Icon className={`h-5 w-5 ${active ? 'text-orange-400' : 'text-slate-400'}`} />
                      <p className="mt-1.5 text-xs font-bold">{pm.id}</p>
                      <p className="text-[11px] text-slate-400">{pm.desc}</p>
                    </button>
                  );
                })}
              </div>
              {paymentMode === 'UPI' && (
                <p className="mt-2 rounded-lg border border-sky-500/30 bg-sky-500/10 px-3 py-2 text-xs text-sky-200">
                  UPI Number: <strong className="font-mono">{settings.upiNumber || '8303592860'}</strong> • UPI ID:{' '}
                  <strong className="font-mono">{settings.upiId}</strong> (Pay after Admin confirms your order &amp; invoice.)
                </p>
              )}
            </div>

            {/* Order mini summary */}
            <div className="rounded-2xl border border-slate-800 bg-slate-950/75 p-4 text-xs">
              <div className="mb-2 max-h-24 space-y-1 overflow-y-auto text-slate-300">
                {cart.map((it) => (
                  <div key={it.cartKey} className="flex justify-between gap-2">
                    <span className="truncate">
                      {it.qty}× {it.name}
                    </span>
                    <span className="font-mono text-white">
                      {formatINR(it.unitPrice * it.qty)}
                    </span>
                  </div>
                ))}
              </div>
              <div className="flex items-center justify-between border-t border-slate-800 pt-2.5 text-sm font-bold text-white">
                <span>
                  {cartSummary.gstPercent > 0
                    ? 'Grand Total (incl. GST & Fitting)'
                    : 'Grand Total (incl. Fitting)'}
                </span>
                <span className="font-mono text-lg text-orange-400">
                  {formatINR(cartSummary.grandTotal)}
                </span>
              </div>
            </div>

            <button
              type="submit"
              className="btn-spark flex w-full items-center justify-center gap-2 rounded-xl py-3.5 font-display text-base font-bold text-white"
            >
              <ShieldCheck className="h-5 w-5" />
              Place Order • {formatINR(cartSummary.grandTotal)}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
