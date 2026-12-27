import React, { useState, useEffect } from 'react';
import {
  X,
  ShoppingCart,
  Minus,
  Plus,
  Trash2,
  Tag,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatINR, assetUrl } from '../utils/format';

export default function CartDrawer() {
  const {
    cart,
    cartOpen,
    setCartOpen,
    setCheckoutOpen,
    updateCartQty,
    removeFromCart,
    cartSummary,
    appliedCoupon,
    setAppliedCoupon,
    applyCouponCode,
    coupons,
    t,
  } = useApp();

  const [couponInput, setCouponInput] = useState('');
  const [couponError, setCouponError] = useState('');

  useEffect(() => {
    if (!cartOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setCartOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [cartOpen, setCartOpen]);

  if (!cartOpen) return null;

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    setCouponError('');
    const res = applyCouponCode(couponInput);
    if (!res.ok) setCouponError(res.error);
    else setCouponInput('');
  };

  return (
    <div
      className="no-print fixed inset-0 z-[80] flex justify-end bg-slate-950/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping cart"
      onClick={(e) => {
        if (e.target === e.currentTarget) setCartOpen(false);
      }}
    >
      <aside className="animate-drawer-right flex h-full w-full max-w-md flex-col border-l border-slate-700 bg-slate-900 text-slate-100 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-500/20 text-orange-400">
              <ShoppingCart className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-extrabold text-white">{t('yourCart')}</h2>
              <p className="text-xs text-slate-400">{cartSummary.itemCount} item(s) selected</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            aria-label="Close cart"
            className="rounded-xl p-2 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Cart items */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {cart.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-16 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-800 text-slate-500">
                <ShoppingCart className="h-8 w-8" />
              </div>
              <p className="mt-4 font-display text-lg font-bold text-white">Your cart is empty</p>
              <p className="mt-1 max-w-xs text-sm text-slate-400">
                Add gates, railings, tractor trolley bodies, or plumbing kits to place an order.
              </p>
              <button
                type="button"
                onClick={() => {
                  setCartOpen(false);
                  document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="btn-spark mt-5 rounded-xl px-5 py-2.5 text-sm font-bold text-white"
              >
                Browse Products
              </button>
            </div>
          ) : (
            <div className="space-y-3.5">
              {cart.map((item) => (
                <div
                  key={item.cartKey}
                  className="flex gap-3.5 rounded-2xl border border-slate-800 bg-slate-950/70 p-3"
                >
                  <img
                    src={assetUrl(item.image)}
                    alt={item.name}
                    onError={(e) => {
                      e.currentTarget.src = assetUrl('/images/iron-main-gate.png');
                    }}
                    className="h-20 w-20 shrink-0 rounded-xl object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-bold leading-snug text-white">{item.name}</h3>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.cartKey)}
                        aria-label={`Remove ${item.name}`}
                        className="rounded-lg p-1 text-slate-500 hover:bg-rose-500/15 hover:text-rose-400"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    {item.customNote && (
                      <p className="mt-1 rounded-md bg-orange-500/10 px-2 py-0.5 text-[11px] text-orange-300">
                        Note: {item.customNote}
                      </p>
                    )}
                    <div className="mt-2.5 flex items-center justify-between">
                      <div className="flex items-center rounded-lg border border-slate-700 bg-slate-900">
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.cartKey, -1)}
                          aria-label="Decrease quantity"
                          className="p-1.5 text-slate-300 hover:text-white"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="min-w-7 text-center font-mono text-xs font-bold text-white">
                          {item.qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.cartKey, 1)}
                          aria-label="Increase quantity"
                          className="p-1.5 text-slate-300 hover:text-white"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <span className="font-mono text-sm font-extrabold text-orange-400">
                        {formatINR(item.unitPrice * item.qty)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}

              {/* Coupon box */}
              <div className="mt-4 rounded-2xl border border-slate-800 bg-slate-950/70 p-3.5">
                <p className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-300">
                  <Tag className="h-3.5 w-3.5 text-amber-400" />
                  Apply Promo / Coupon Code
                </p>
                {appliedCoupon ? (
                  <div className="flex items-center justify-between rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-200">
                    <span className="flex items-center gap-1.5 font-bold">
                      <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                      {appliedCoupon.code} applied (-{formatINR(cartSummary.discount)})
                    </span>
                    <button
                      type="button"
                      onClick={() => setAppliedCoupon(null)}
                      className="font-bold text-rose-300 hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleApplyCoupon} className="flex gap-2">
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => {
                        setCouponInput(e.target.value.toUpperCase());
                        setCouponError('');
                      }}
                      placeholder="e.g., WELCOME10"
                      className="flex-1 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 font-mono text-xs uppercase text-white placeholder-slate-500 focus:border-orange-500"
                    />
                    <button
                      type="submit"
                      className="rounded-xl bg-slate-800 px-4 py-2 text-xs font-bold text-orange-300 transition hover:bg-orange-500 hover:text-white"
                    >
                      Apply
                    </button>
                  </form>
                )}
                {couponError && (
                  <p className="mt-1.5 flex items-center gap-1 text-xs text-rose-400">
                    <AlertCircle className="h-3.5 w-3.5" />
                    {couponError}
                  </p>
                )}
                {!appliedCoupon && coupons.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {coupons.map((c) => (
                      <button
                        key={c.code}
                        type="button"
                        onClick={() => {
                          setCouponInput(c.code);
                          setCouponError('');
                        }}
                        className="rounded-md border border-dashed border-amber-500/40 bg-amber-500/10 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-300 hover:bg-amber-500/20"
                      >
                        {c.code}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Summary footer */}
        {cart.length > 0 && (
          <div className="border-t border-slate-800 bg-slate-950/90 px-5 py-4">
            <dl className="space-y-1.5 text-sm">
              <div className="flex justify-between text-slate-400">
                <dt>{t('subtotal')}</dt>
                <dd className="font-mono text-slate-200">{formatINR(cartSummary.subtotal)}</dd>
              </div>
              <div className="flex justify-between text-slate-400">
                <dt>{t('deliveryFitting')}</dt>
                <dd className="font-mono text-slate-200">{formatINR(cartSummary.deliveryCharge)}</dd>
              </div>
              {cartSummary.discount > 0 && (
                <div className="flex justify-between text-emerald-400">
                  <dt>{t('discount')} ({appliedCoupon?.code})</dt>
                  <dd className="font-mono">-{formatINR(cartSummary.discount)}</dd>
                </div>
              )}
              {cartSummary.gstPercent > 0 && (
                <div className="flex justify-between text-slate-400">
                  <dt>Estimated GST ({cartSummary.gstPercent}%)</dt>
                  <dd className="font-mono text-slate-200">{formatINR(cartSummary.gstAmount)}</dd>
                </div>
              )}
              <div className="flex justify-between border-t border-slate-800 pt-2.5 text-base font-extrabold text-white">
                <dt>{t('grandTotal')}</dt>
                <dd className="font-mono text-xl text-orange-400">
                  {formatINR(cartSummary.grandTotal)}
                </dd>
              </div>
            </dl>

            <button
              type="button"
              onClick={() => {
                setCartOpen(false);
                setCheckoutOpen(true);
              }}
              className="btn-spark mt-4 flex w-full items-center justify-center gap-2 rounded-xl py-3.5 font-display text-base font-bold text-white"
            >
              {t('proceedCheckout')}
              <ArrowRight className="h-5 w-5" />
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
