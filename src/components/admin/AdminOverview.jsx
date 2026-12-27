import React, { useMemo } from 'react';
import {
  IndianRupee,
  ShoppingBag,
  Clock,
  CheckCircle2,
  XCircle,
  Package,
  Users,
  FileSpreadsheet,
  ArrowUpRight,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatINR, formatDateTime } from '../../utils/format';
import { translateCategory, txStatus } from '../../data/translations';

export default function AdminOverview({ onNavigate }) {
  const { orders, products, users, quotes, invoices, language, t } = useApp();

  const stats = useMemo(() => {
    const validOrders = orders.filter((o) => o.status !== 'Declined');
    const revenue = validOrders.reduce((s, o) => s + (Number(o.grandTotal) || 0), 0);
    const pendingOrders = orders.filter((o) => o.status === 'Pending Approval').length;
    const acceptedOrders = orders.filter(
      (o) =>
        o.status === 'Accepted' ||
        o.status === 'In Progress' ||
        o.status === 'Ready / Out for Fitting' ||
        o.status === 'Completed'
    ).length;
    const declinedOrders = orders.filter((o) => o.status === 'Declined').length;
    const pendingQuotes = quotes.filter((q) => q.status === 'Pending Quote').length;

    const statusBuckets = [
      { label: txStatus('Pending Approval', language), count: pendingOrders, color: '#f59e0b' },
      {
        label: txStatus('In Progress', language),
        count: orders.filter((o) =>
          ['Accepted', 'In Progress', 'Ready / Out for Fitting'].includes(o.status)
        ).length,
        color: '#38bdf8',
      },
      {
        label: txStatus('Completed', language),
        count: orders.filter((o) => o.status === 'Completed').length,
        color: '#10b981',
      },
      { label: txStatus('Declined', language), count: declinedOrders, color: '#f43f5e' },
    ];

    const categoryRev = {};
    validOrders.forEach((o) => {
      o.items.forEach((it) => {
        const prod = products.find((p) => p.id === it.productId);
        const cat = prod?.category || 'Fabrication';
        categoryRev[cat] = (categoryRev[cat] || 0) + it.unitPrice * it.qty;
      });
    });

    return {
      revenue,
      totalOrders: orders.length,
      pendingOrders,
      acceptedOrders,
      declinedOrders,
      totalProducts: products.length,
      totalCustomers: users.length,
      pendingQuotes,
      totalInvoices: invoices.length,
      statusBuckets,
      categoryRev: Object.entries(categoryRev).sort((a, b) => b[1] - a[1]),
    };
  }, [orders, products, users, quotes, invoices]);

  const kpis = [
    {
      label: t('kpiRevenue'),
      value: formatINR(stats.revenue),
      sub: `${stats.totalInvoices} ${t('kpiInvoicesGen')}`,
      icon: IndianRupee,
      accent: 'from-orange-500/20 to-amber-500/10 border-orange-500/35 text-orange-400',
      action: 'orders',
    },
    {
      label: t('kpiTotalOrders'),
      value: stats.totalOrders,
      sub: t('kpiAllOrders'),
      icon: ShoppingBag,
      accent: 'from-sky-500/15 to-slate-900 border-sky-500/30 text-sky-400',
      action: 'orders',
    },
    {
      label: t('kpiPendingOrders'),
      value: stats.pendingOrders,
      sub: t('kpiNeedsAction'),
      icon: Clock,
      accent: 'from-amber-500/20 to-slate-900 border-amber-500/35 text-amber-400',
      action: 'orders',
    },
    {
      label: t('kpiAcceptedOrders'),
      value: stats.acceptedOrders,
      sub: t('kpiActiveFinished'),
      icon: CheckCircle2,
      accent: 'from-emerald-500/15 to-slate-900 border-emerald-500/30 text-emerald-400',
      action: 'orders',
    },
    {
      label: t('kpiDeclinedOrders'),
      value: stats.declinedOrders,
      sub: t('kpiWithReason'),
      icon: XCircle,
      accent: 'from-rose-500/15 to-slate-900 border-rose-500/30 text-rose-400',
      action: 'orders',
    },
    {
      label: t('kpiTotalProducts'),
      value: stats.totalProducts,
      sub: t('kpiListedCatalog'),
      icon: Package,
      accent: 'from-indigo-500/15 to-slate-900 border-indigo-500/30 text-indigo-400',
      action: 'products',
    },
    {
      label: t('kpiCustomers'),
      value: stats.totalCustomers,
      sub: t('kpiActiveAccounts'),
      icon: Users,
      accent: 'from-cyan-500/15 to-slate-900 border-cyan-500/30 text-cyan-400',
      action: 'settings',
    },
    {
      label: t('kpiPendingQuotes'),
      value: stats.pendingQuotes,
      sub: t('kpiPlumbCustom'),
      icon: FileSpreadsheet,
      accent: 'from-orange-500/15 to-slate-900 border-orange-500/30 text-orange-300',
      action: 'quotes',
    },
  ];

  const maxBucket = Math.max(1, ...stats.statusBuckets.map((b) => b.count));
  const maxCatRev = Math.max(1, ...stats.categoryRev.map(([, v]) => v));

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <button
              key={kpi.label}
              type="button"
              onClick={() => onNavigate?.(kpi.action)}
              className={`group rounded-2xl border bg-gradient-to-br p-5 text-left transition hover:-translate-y-0.5 hover:shadow-xl ${kpi.accent}`}
            >
              <div className="flex items-start justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-950/60">
                  <Icon className="h-5 w-5" />
                </div>
                <ArrowUpRight className="h-4 w-4 text-slate-500 transition group-hover:text-white" />
              </div>
              <p className="mt-4 font-display text-2xl font-extrabold text-white">{kpi.value}</p>
              <p className="mt-0.5 text-xs font-bold text-slate-200">{kpi.label}</p>
              <p className="mt-0.5 text-[11px] text-slate-400">{kpi.sub}</p>
            </button>
          );
        })}
      </div>

      {/* Charts / Breakdown */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5 lg:col-span-6">
          <h3 className="font-display text-lg font-bold text-white">{t('ordersBreakdown')}</h3>
          <p className="text-xs text-slate-400">{t('ordersBreakdownSub')}</p>
          <div className="mt-6 space-y-4">
            {stats.statusBuckets.map((b) => {
              const pct = Math.round((b.count / maxBucket) * 100);
              return (
                <div key={b.label}>
                  <div className="mb-1.5 flex justify-between text-xs font-semibold">
                    <span className="text-slate-200">{b.label}</span>
                    <span className="font-mono text-white">{b.count}</span>
                  </div>
                  <div className="h-3 overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{ width: `${b.count === 0 ? 0 : Math.max(pct, 8)}%`, backgroundColor: b.color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5 lg:col-span-6">
          <h3 className="font-display text-lg font-bold text-white">{t('revByCat')}</h3>
          <p className="text-xs text-slate-400">{t('revByCatSub')}</p>
          <div className="mt-6 space-y-4">
            {stats.categoryRev.length === 0 ? (
              <p className="py-10 text-center text-sm text-slate-500">{t('noActiveRev')}</p>
            ) : (
              stats.categoryRev.map(([cat, amount]) => {
                const pct = Math.round((amount / maxCatRev) * 100);
                return (
                  <div key={cat}>
                    <div className="mb-1.5 flex justify-between text-xs font-semibold">
                      <span className="truncate pr-2 text-slate-200">{translateCategory(cat, language)}</span>
                      <span className="font-mono text-orange-400">{formatINR(amount)}</span>
                    </div>
                    <div className="h-3 overflow-hidden rounded-full bg-slate-800">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-orange-500 to-amber-400 transition-all duration-700"
                        style={{ width: `${Math.max(pct, 6)}%` }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-lg font-bold text-white">{t('recentOrders')}</h3>
          <button
            type="button"
            onClick={() => onNavigate?.('orders')}
            className="text-xs font-bold text-orange-400 hover:underline"
          >
            {t('manageAllOrders')}
          </button>
        </div>
        <div className="mt-4 divide-y divide-slate-800">
          {orders.slice(0, 5).map((o) => (
            <div key={o.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
              <div>
                <p className="font-bold text-white">
                  <span className="font-mono text-orange-400">{o.id}</span> — {o.customerName}
                </p>
                <p className="text-xs text-slate-400">
                  {o.items.length} • {formatDateTime(o.createdAt)} • {txStatus(o.paymentMode, language)}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-mono font-bold text-white">{formatINR(o.grandTotal)}</span>
                <span className="rounded-full bg-slate-800 px-2.5 py-1 text-[11px] font-bold text-slate-200">
                  {txStatus(o.status, language)}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
