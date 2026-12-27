import React, { useState } from 'react';
import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  FileSpreadsheet,
  Settings,
  LogOut,
  Flame,
  Store,
  ShieldCheck,
  Menu,
  X,
  Languages,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import AdminOverview from './AdminOverview';
import AdminOrders from './AdminOrders';
import AdminProducts from './AdminProducts';
import AdminQuotes from './AdminQuotes';
import AdminSettings from './AdminSettings';

export default function AdminPanel() {
  const { settings, currentUser, logout, setActiveView, adminPendingCount, language, toggleLanguage, t } = useApp();
  const [section, setSection] = useState('overview');
  const [mobileMenu, setMobileMenu] = useState(false);

  const navItems = [
    { id: 'overview', label: t('adminOverview'), icon: LayoutDashboard },
    { id: 'orders', label: t('adminOrders'), icon: ShoppingBag, badge: adminPendingCount.pOrders },
    { id: 'quotes', label: t('adminQuotes'), icon: FileSpreadsheet, badge: adminPendingCount.pQuotes },
    { id: 'products', label: t('adminProducts'), icon: Package },
    { id: 'settings', label: t('adminSettings'), icon: Settings },
  ];

  const handleNav = (id) => {
    setSection(id);
    setMobileMenu(false);
  };

  return (
    <div className="no-print flex min-h-dvh bg-slate-950 text-slate-100">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-800 bg-slate-900/95 p-4 lg:flex">
        <div className="flex items-center gap-2.5 border-b border-slate-800 pb-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-amber-500 text-white shadow-lg shadow-orange-500/25">
            <Flame className="h-5 w-5" />
          </div>
          <div className="min-w-0 leading-tight">
            <p className="truncate font-display text-base font-extrabold text-white">
              {settings.shortName}
            </p>
            <p className="flex items-center gap-1 font-mono text-[10px] uppercase tracking-widest text-amber-400">
              <ShieldCheck className="h-3 w-3" /> Admin Panel
            </p>
          </div>
        </div>

        <nav className="mt-5 flex-1 space-y-1.5" aria-label="Admin sections">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = section === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                  active
                    ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-lg shadow-orange-500/20'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4" />
                  {item.label}
                </span>
                {item.badge > 0 && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      active ? 'bg-slate-950 text-amber-300' : 'bg-orange-500 text-white'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="mt-auto space-y-2 border-t border-slate-800 pt-4">
          <div className="rounded-xl bg-slate-950/70 px-3 py-2 text-xs">
            <p className="font-bold text-white">{currentUser?.name}</p>
            <p className="font-mono text-[11px] text-orange-400">@{currentUser?.username}</p>
          </div>
          <button
            type="button"
            onClick={() => setActiveView('store')}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-3 py-2.5 text-xs font-bold text-slate-100 hover:border-orange-400"
          >
            <Store className="h-4 w-4 text-orange-400" />
            {t('previewStore')}
          </button>
          <button
            type="button"
            onClick={logout}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2.5 text-xs font-bold text-rose-300 hover:bg-rose-500/20"
          >
            <LogOut className="h-4 w-4" />
            {t('logout')}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-800 bg-slate-950/90 px-4 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenu(true)}
              aria-label="Open admin menu"
              className="rounded-xl border border-slate-700 bg-slate-900 p-2 text-slate-200 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <h1 className="font-display text-lg font-extrabold text-white sm:text-xl">
                {navItems.find((n) => n.id === section)?.label}
              </h1>
              <p className="hidden text-xs text-slate-400 sm:block">
                {settings.workshopName} • Sawreji, Bhatni Bazar
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleLanguage}
              className="inline-flex items-center gap-1.5 rounded-xl border border-orange-500/40 bg-orange-500/15 px-3 py-1.5 text-xs font-bold text-orange-200 transition hover:bg-orange-500 hover:text-white"
              aria-label="Switch language between English and Hindi"
            >
              <Languages className="h-4 w-4" />
              {language === 'en' ? 'हिंदी' : 'EN'}
            </button>
            {adminPendingCount.total > 0 && (
              <span className="hidden rounded-full border border-amber-500/40 bg-amber-500/15 px-3 py-1 text-xs font-bold text-amber-300 sm:inline-block">
                {adminPendingCount.total} {t('pendingActions')}
              </span>
            )}
            <button
              type="button"
              onClick={() => setActiveView('store')}
              className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-bold text-slate-200 hover:border-orange-400 lg:hidden"
            >
              Store
            </button>
            <button
              type="button"
              onClick={logout}
              className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-2 text-rose-300 lg:hidden"
              aria-label="Logout"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6">
          {section === 'overview' && <AdminOverview onNavigate={setSection} />}
          {section === 'orders' && <AdminOrders />}
          {section === 'quotes' && <AdminQuotes />}
          {section === 'products' && <AdminProducts />}
          {section === 'settings' && <AdminSettings />}
        </main>
      </div>

      {/* Mobile Sidebar Drawer */}
      {mobileMenu && (
        <div className="fixed inset-0 z-[70] flex lg:hidden">
          <div className="fixed inset-0 bg-slate-950/75" onClick={() => setMobileMenu(false)} />
          <aside className="animate-drawer-left relative z-10 flex w-72 flex-col border-r border-slate-700 bg-slate-900 p-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <span className="font-display text-lg font-extrabold text-white">Admin Menu</span>
              <button
                type="button"
                onClick={() => setMobileMenu(false)}
                className="rounded-lg p-1 text-slate-400"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 flex-1 space-y-1.5">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = section === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNav(item.id)}
                    className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold ${
                      active ? 'bg-orange-500 text-white' : 'text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4" />
                      {item.label}
                    </span>
                    {item.badge > 0 && (
                      <span className="rounded-full bg-slate-950 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={logout}
              className="mt-4 flex items-center justify-center gap-2 rounded-xl bg-rose-500/15 py-2.5 text-sm font-bold text-rose-300"
            >
              <LogOut className="h-4 w-4" /> Logout
            </button>
          </aside>
        </div>
      )}
    </div>
  );
}
