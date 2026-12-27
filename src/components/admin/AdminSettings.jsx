import React, { useState } from 'react';
import {
  Users,
  Tag,
  Settings,
  Trash2,
  Plus,
  Save,
  Download,
  Upload,
  RefreshCw,
  Database,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatINR, formatDate, formatDateTime } from '../../utils/format';
import { exportDatabaseSnapshot } from '../../services/storage';

export default function AdminSettings() {
  const {
    users,
    orders,
    quotes,
    invoices,
    products,
    coupons,
    addCoupon,
    deleteCoupon,
    settings,
    updateSettings,
    pushToast,
    dbStatus,
    syncDatabaseNow,
    restoreDatabaseFromJson,
    t,
  } = useApp();

  const [tab, setTab] = useState('settings');

  // Workshop Settings form
  const [formSettings, setFormSettings] = useState({
    workshopName: settings.workshopName,
    shortName: settings.shortName,
    phone: settings.phone,
    address: settings.address,
    gstPercent: settings.gstPercent,
    showGstDefault: settings.showGstDefault !== false,
    gstin: settings.gstin || '',
    defaultDeliveryCharge: settings.defaultDeliveryCharge,
    announcementBar: settings.announcementBar,
    upiId: settings.upiId,
    upiNumber: settings.upiNumber || '8303592860',
  });

  // Coupon form
  const [cCode, setCCode] = useState('');
  const [cType, setCType] = useState('percent');
  const [cValue, setCValue] = useState(10);
  const [cMin, setCMin] = useState(2000);
  const [cErr, setCErr] = useState('');

  const handleSaveSettings = (e) => {
    e.preventDefault();
    updateSettings({
      ...formSettings,
      rawPhone: String(formSettings.phone).replace(/\D/g, '').slice(-10),
      gstPercent: Number(formSettings.gstPercent) || 0,
      defaultDeliveryCharge: Number(formSettings.defaultDeliveryCharge) || 0,
    });
  };

  const handleCreateCoupon = (e) => {
    e.preventDefault();
    setCErr('');
    const res = addCoupon({ code: cCode, type: cType, value: cValue, minOrder: cMin });
    if (!res.ok) setCErr(res.error);
    else setCCode('');
  };

  const handleExportSnapshot = () => {
    const data = exportDatabaseSnapshot();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `suraj-workshop-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast('Database JSON backup downloaded!', 'success');
  };

  const handleRestoreUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}'));
        await restoreDatabaseFromJson(parsed);
      } catch {
        pushToast('Could not read JSON backup file.', 'error');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-5">
      {/* Live Permanent Database Status Strip */}
      <div
        className={`flex flex-col gap-4 rounded-2xl border p-4 sm:flex-row sm:items-center sm:justify-between ${
          dbStatus?.connected
            ? 'border-emerald-500/40 bg-emerald-950/25'
            : 'border-amber-500/40 bg-amber-950/20'
        }`}
      >
        <div className="flex items-start gap-3">
          <div
            className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
              dbStatus?.connected
                ? 'bg-emerald-500/20 text-emerald-400'
                : 'bg-amber-500/20 text-amber-400'
            }`}
          >
            <Database className="h-5 w-5" />
          </div>
          <div>
            <p className="flex flex-wrap items-center gap-2 text-sm font-bold text-white">
              <span>
                {dbStatus?.connected ? t('dbConnected') : t('dbOffline')}
              </span>
              <span
                className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-bold uppercase ${
                  dbStatus?.connected
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : 'bg-amber-500/20 text-amber-300'
                }`}
              >
                {dbStatus?.storage || 'localStorage'}
              </span>
            </p>
            <p className="mt-0.5 text-xs text-slate-300">
              {t('savedRecords')}: <strong>{users.length}</strong> {t('tabCustomers')} •{' '}
              <strong>{orders.length}</strong> {t('ordersCol')} • <strong>{invoices.length}</strong>{' '}
              • <strong>{quotes.length}</strong> • <strong>{products.length}</strong>
            </p>
            <p className="mt-0.5 text-[11px] text-slate-400">
              {dbStatus?.lastSyncedAt
                ? `Last permanently synced: ${formatDateTime(dbStatus.lastSyncedAt)} • Daily auto-backup in server/backups/`
                : 'Run OPEN_WEBSITE.bat (or npm run server) to enable permanent disk storage in server/database.json'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={syncDatabaseNow}
            disabled={dbStatus?.syncing}
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3 py-2 text-xs font-bold text-emerald-200 hover:bg-emerald-600 hover:text-white disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${dbStatus?.syncing ? 'animate-spin' : ''}`} />
            {t('syncNow')}
          </button>
          <button
            type="button"
            onClick={handleExportSnapshot}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-bold text-sky-300 hover:border-sky-400"
          >
            <Download className="h-3.5 w-3.5" />
            {t('backupJson')}
          </button>
          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-bold text-orange-300 hover:border-orange-400">
            <Upload className="h-3.5 w-3.5" />
            {t('restoreJson')}
            <input
              type="file"
              accept="application/json,.json"
              onChange={handleRestoreUpload}
              className="visually-hidden"
            />
          </label>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          { id: 'settings', label: t('tabWorkshopSettings'), icon: Settings },
          { id: 'coupons', label: `${t('tabCoupons')} (${coupons.length})`, icon: Tag },
          { id: 'customers', label: `${t('tabCustomers')} (${users.length})`, icon: Users },
        ].map((tb) => {
          const Icon = tb.icon;
          const active = tab === tb.id;
          return (
            <button
              key={tb.id}
              type="button"
              onClick={() => setTab(tb.id)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition sm:text-sm ${
                active
                  ? 'bg-orange-500 text-white'
                  : 'border border-slate-800 bg-slate-900 text-slate-300 hover:bg-slate-800'
              }`}
            >
              <Icon className="h-4 w-4" />
              {tb.label}
            </button>
          );
        })}
      </div>

      {/* Workshop Settings Tab */}
      {tab === 'settings' && (
        <form
          onSubmit={handleSaveSettings}
          className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/90 p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-lg font-bold text-white">{t('workshopConfig')}</h3>
              <p className="text-xs text-slate-400">
                {t('workshopConfigSub')}
              </p>
            </div>
            <button
              type="button"
              onClick={handleExportSnapshot}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-bold text-sky-300 hover:border-sky-400"
            >
              <Download className="h-3.5 w-3.5" />
              Export JSON Backup
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-bold text-slate-300">Workshop Name</label>
              <input
                value={formSettings.workshopName}
                onChange={(e) => setFormSettings({ ...formSettings, workshopName: e.target.value })}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-300">Short Brand Name</label>
              <input
                value={formSettings.shortName}
                onChange={(e) => setFormSettings({ ...formSettings, shortName: e.target.value })}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-300">Phone / WhatsApp</label>
              <input
                value={formSettings.phone}
                onChange={(e) => setFormSettings({ ...formSettings, phone: e.target.value })}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 font-mono text-sm text-white"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-bold text-slate-300">Full Address</label>
              <input
                value={formSettings.address}
                onChange={(e) => setFormSettings({ ...formSettings, address: e.target.value })}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div className="flex items-center justify-between rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 sm:col-span-2">
              <div>
                <p className="text-xs font-bold text-white">Include GST Section by Default</p>
                <p className="text-[11px] text-slate-400">
                  Off karne par cart aur naye invoices se GST section poori tarah hat jayega.
                </p>
              </div>
              <label className="flex cursor-pointer items-center gap-2 text-xs font-bold text-orange-300">
                <input
                  type="checkbox"
                  checked={formSettings.showGstDefault}
                  onChange={(e) =>
                    setFormSettings({ ...formSettings, showGstDefault: e.target.checked })
                  }
                  className="h-4 w-4 accent-orange-500"
                />
                {formSettings.showGstDefault ? 'ON' : 'OFF'}
              </label>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-300">Default GST (%)</label>
              <input
                type="number"
                min={0}
                max={28}
                disabled={!formSettings.showGstDefault}
                value={formSettings.gstPercent}
                onChange={(e) => setFormSettings({ ...formSettings, gstPercent: e.target.value })}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 font-mono text-sm text-white disabled:opacity-40"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-300">
                Default Delivery / Fitting Charge (₹)
              </label>
              <input
                type="number"
                min={0}
                value={formSettings.defaultDeliveryCharge}
                onChange={(e) =>
                  setFormSettings({ ...formSettings, defaultDeliveryCharge: e.target.value })
                }
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 font-mono text-sm text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-300">GSTIN Number</label>
              <input
                disabled={!formSettings.showGstDefault}
                value={formSettings.gstin}
                onChange={(e) => setFormSettings({ ...formSettings, gstin: e.target.value })}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 font-mono text-sm text-white disabled:opacity-40"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-300">
                UPI Number (Only Payment Mode)
              </label>
              <input
                value={formSettings.upiNumber}
                onChange={(e) => setFormSettings({ ...formSettings, upiNumber: e.target.value })}
                placeholder="8303592860"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 font-mono text-sm text-white"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-bold text-slate-300">UPI ID for Invoices</label>
              <input
                value={formSettings.upiId}
                onChange={(e) => setFormSettings({ ...formSettings, upiId: e.target.value })}
                placeholder="8303592860@ybl"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 font-mono text-sm text-white"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-bold text-slate-300">
                Top Announcement Bar Text
              </label>
              <input
                value={formSettings.announcementBar}
                onChange={(e) =>
                  setFormSettings({ ...formSettings, announcementBar: e.target.value })
                }
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white"
              />
            </div>
          </div>

          <button
            type="submit"
            className="btn-spark inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-bold text-white"
          >
            <Save className="h-4 w-4" />
            {t('saveWorkshopSettings')}
          </button>
        </form>
      )}

      {/* Coupons Tab */}
      {tab === 'coupons' && (
        <div className="space-y-4">
          <form
            onSubmit={handleCreateCoupon}
            className="grid gap-3 rounded-2xl border border-slate-800 bg-slate-900/90 p-5 sm:grid-cols-5"
          >
            <div>
              <label className="mb-1 block text-[11px] font-bold text-slate-300">Code *</label>
              <input
                required
                value={cCode}
                onChange={(e) => setCCode(e.target.value.toUpperCase())}
                placeholder="FESTIVE15"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-xs uppercase text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-bold text-slate-300">Type</label>
              <select
                value={cType}
                onChange={(e) => setCType(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
              >
                <option value="percent">Percent (%)</option>
                <option value="flat">Flat (₹)</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-bold text-slate-300">Value *</label>
              <input
                type="number"
                min={1}
                required
                value={cValue}
                onChange={(e) => setCValue(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-xs text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-bold text-slate-300">Min Order (₹)</label>
              <input
                type="number"
                min={0}
                value={cMin}
                onChange={(e) => setCMin(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-xs text-white"
              />
            </div>
            <div className="flex items-end">
              <button
                type="submit"
                className="btn-spark flex w-full items-center justify-center gap-1 rounded-xl px-4 py-2 text-xs font-bold text-white"
              >
                <Plus className="h-4 w-4" />
                Add Coupon
              </button>
            </div>
            {cErr && <p className="text-xs text-rose-400 sm:col-span-5">{cErr}</p>}
          </form>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {coupons.map((c) => (
              <div
                key={c.code}
                className="flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-900/90 p-4"
              >
                <div>
                  <span className="font-mono text-base font-extrabold text-amber-400">{c.code}</span>
                  <p className="text-xs text-slate-300">{c.label}</p>
                </div>
                <button
                  type="button"
                  onClick={() => deleteCoupon(c.code)}
                  aria-label={`Delete coupon ${c.code}`}
                  className="rounded-lg p-2 text-slate-500 hover:bg-rose-500/15 hover:text-rose-400"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Customers Directory Tab */}
      {tab === 'customers' && (
        <div
          tabIndex={0}
          role="region"
          aria-label="Registered customers directory"
          className="table-wrapper rounded-2xl border border-slate-800 bg-slate-900/90"
        >
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-950/80 text-xs uppercase tracking-wider text-slate-400">
                <th className="px-4 py-3 font-bold">Customer</th>
                <th className="px-4 py-3 font-bold">Contact</th>
                <th className="px-4 py-3 font-bold">Joined</th>
                <th className="px-4 py-3 text-center font-bold">Orders</th>
                <th className="px-4 py-3 text-right font-bold">Total Spend</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {users.map((u) => {
                const custOrders = orders.filter(
                  (o) =>
                    o.customerId === u.id ||
                    o.customerEmail?.toLowerCase() === u.email?.toLowerCase()
                );
                const spend = custOrders
                  .filter((o) => o.status !== 'Declined')
                  .reduce((s, o) => s + (Number(o.grandTotal) || 0), 0);
                return (
                  <tr key={u.id} className="hover:bg-slate-800/40">
                    <td className="px-4 py-3">
                      <p className="font-bold text-white">{u.name}</p>
                      <p className="text-xs text-slate-400">{u.address || 'Address pending'}</p>
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <p className="font-mono text-slate-200">{u.phone}</p>
                      <p className="text-slate-400">{u.email}</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-400">{formatDate(u.createdAt)}</td>
                    <td className="px-4 py-3 text-center font-mono font-bold text-white">
                      {custOrders.length}
                    </td>
                    <td className="px-4 py-3 text-right font-mono font-bold text-emerald-400">
                      {formatINR(spend)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
