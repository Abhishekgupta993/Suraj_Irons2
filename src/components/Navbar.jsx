import React, { useState, useRef, useEffect } from 'react';
import {
  Flame,
  Search,
  Heart,
  ShoppingCart,
  FileText,
  Menu,
  X,
  LogOut,
  ShieldCheck,
  User,
  ChevronDown,
  Phone,
  Languages,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function Navbar({ onToggleWishlistFilter, wishlistOnly }) {
  const {
    settings,
    currentUser,
    cartSummary,
    wishlist,
    globalSearch,
    setGlobalSearch,
    setCartOpen,
    setDashboardOpen,
    setDashboardTab,
    customerUnreadCount,
    markCustomerNotificationsRead,
    logout,
    setActiveView,
    language,
    toggleLanguage,
    t,
  } = useApp();

  const NAV_LINKS = [
    { label: t('navHome'), href: '#home' },
    { label: t('navProducts'), href: '#products' },
    { label: t('navServices'), href: '#services' },
    { label: t('navQuote'), href: '#quote' },
    { label: t('navGallery'), href: '#gallery' },
    { label: t('navAbout'), href: '#about' },
    { label: t('navContact'), href: '#contact' },
  ];

  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const profileRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onOutside = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  const openOrdersDashboard = () => {
    markCustomerNotificationsRead();
    setDashboardTab('orders');
    setDashboardOpen(true);
    setMobileOpen(false);
    setProfileOpen(false);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const target = document.getElementById('products');
    target?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <header className="no-print sticky top-0 z-50 w-full">
      {/* Top announcement bar */}
      {settings.announcementBar && (
        <div className="bg-gradient-to-r from-orange-600 via-amber-500 to-orange-600 px-3 py-1.5 text-center text-xs font-semibold text-slate-950">
          <div className="mx-auto flex max-w-7xl items-center justify-center gap-3">
            <span className="truncate">{settings.announcementBar}</span>
            <a
              href={`tel:${settings.phone.replace(/\s+/g, '')}`}
              className="hidden shrink-0 items-center gap-1 rounded-full bg-slate-950/15 px-2.5 py-0.5 font-mono text-[11px] font-bold hover:bg-slate-950/25 sm:inline-flex"
            >
              <Phone className="h-3 w-3" />
              Call
            </a>
          </div>
        </div>
      )}

      {/* Main sticky nav */}
      <nav
        aria-label="Primary navigation"
        className={`w-full border-b transition-all duration-300 ${
          scrolled
            ? 'border-slate-700/80 bg-slate-950/95 shadow-2xl shadow-black/40 backdrop-blur-xl'
            : 'border-slate-800/80 bg-slate-900/90 backdrop-blur-lg'
        }`}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          {/* Logo */}
          <a href="#home" className="flex shrink-0 items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-amber-500 text-white shadow-lg shadow-orange-500/30">
              <Flame className="h-5 w-5" />
            </div>
            <div className="leading-tight">
              <span className="font-display block text-base font-extrabold tracking-tight text-white">
                {settings.shortName}
              </span>
              <span className="hidden font-mono text-[10px] uppercase tracking-widest text-orange-400 sm:block">
                Weld • Fab • Plumb
              </span>
            </div>
          </a>

          {/* Desktop links */}
          <div className="hidden items-center gap-1 xl:flex">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="rounded-lg px-2.5 py-1.5 text-sm font-medium text-slate-300 transition hover:bg-slate-800/80 hover:text-orange-400"
              >
                {link.label}
              </a>
            ))}
          </div>

          {/* Search input (Desktop/Tablet) */}
          <search className="hidden min-w-0 flex-1 max-w-[240px] md:block">
            <form onSubmit={handleSearchSubmit} className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                placeholder={t('searchPlaceholder')}
                aria-label="Search products"
                className="w-full rounded-xl border border-slate-700/80 bg-slate-950/75 py-1.5 pl-9 pr-3 text-sm text-white placeholder-slate-400 transition focus:border-orange-500"
              />
            </form>
          </search>

          {/* Action buttons */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Language Switcher (English / Hindi) */}
            <button
              type="button"
              onClick={toggleLanguage}
              aria-label="Switch language between English and Hindi"
              className="flex h-10 items-center gap-1.5 rounded-xl border border-orange-500/40 bg-orange-500/10 px-2.5 text-xs font-bold text-orange-200 transition hover:bg-orange-500 hover:text-white"
            >
              <Languages className="h-4 w-4" />
              <span>{language === 'en' ? 'हिंदी' : 'EN'}</span>
            </button>

            {/* Admin shortcut if admin is previewing storefront */}
            {currentUser?.role === 'admin' && (
              <button
                type="button"
                onClick={() => setActiveView('admin')}
                className="hidden items-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-500/15 px-3 py-1.5 text-xs font-bold text-amber-300 transition hover:bg-amber-500/25 sm:inline-flex"
              >
                <ShieldCheck className="h-4 w-4" />
                {t('adminPanel')}
              </button>
            )}

            {/* My Orders & Invoices */}
            <button
              type="button"
              onClick={openOrdersDashboard}
              className="relative hidden items-center gap-1.5 rounded-xl border border-slate-700/80 bg-slate-800/70 px-3 py-1.5 text-xs font-semibold text-slate-100 transition hover:border-orange-500/50 hover:text-orange-300 lg:inline-flex"
            >
              <FileText className="h-4 w-4 text-orange-400" />
              <span>{t('myOrdersInvoices')}</span>
              {customerUnreadCount > 0 && (
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-orange-500 px-1 text-[10px] font-bold text-white shadow shadow-orange-500/50">
                  {customerUnreadCount}
                </span>
              )}
            </button>

            {/* Wishlist button */}
            <button
              type="button"
              onClick={() => {
                onToggleWishlistFilter?.();
                document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' });
              }}
              aria-label="Filter wishlist items"
              className={`relative flex h-10 w-10 items-center justify-center rounded-xl border transition ${
                wishlistOnly
                  ? 'border-orange-500 bg-orange-500/20 text-orange-300'
                  : 'border-slate-700/80 bg-slate-800/70 text-slate-200 hover:border-orange-500/50 hover:text-orange-300'
              }`}
            >
              <Heart className={`h-4 w-4 ${wishlistOnly ? 'fill-orange-400' : ''}`} />
              {wishlist.length > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-amber-500 px-1 text-[10px] font-bold text-slate-950">
                  {wishlist.length}
                </span>
              )}
            </button>

            {/* Cart button */}
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label={`Open shopping cart with ${cartSummary.itemCount} items`}
              className="relative flex h-10 items-center gap-1.5 rounded-xl border border-orange-500/40 bg-orange-500/15 px-3 text-sm font-bold text-orange-300 transition hover:bg-orange-500 hover:text-white"
            >
              <ShoppingCart className="h-4 w-4" />
              <span className="hidden sm:inline">{t('cart')}</span>
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-orange-500 px-1 text-[11px] font-bold text-white">
                {cartSummary.itemCount}
              </span>
            </button>

            {/* User Profile menu */}
            <div ref={profileRef} className="relative hidden sm:block">
              <button
                type="button"
                onClick={() => setProfileOpen((v) => !v)}
                aria-expanded={profileOpen}
                className="flex h-10 items-center gap-2 rounded-xl border border-slate-700/80 bg-slate-800/70 pl-2 pr-2.5 text-sm font-medium text-slate-100 transition hover:border-orange-500/50"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-orange-500/20 text-xs font-bold text-orange-300">
                  {(currentUser?.name || 'U').charAt(0).toUpperCase()}
                </span>
                <span className="max-w-[96px] truncate">{currentUser?.name?.split(' ')[0]}</span>
                <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
              </button>

              {profileOpen && (
                <div className="animate-modal-pop absolute right-0 mt-2 w-60 overflow-hidden rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl">
                  <div className="border-b border-slate-800 px-4 py-3">
                    <p className="truncate text-sm font-bold text-white">{currentUser?.name}</p>
                    <p className="truncate text-xs text-slate-400">{currentUser?.email}</p>
                  </div>
                  <div className="p-1.5">
                    <button
                      type="button"
                      onClick={openOrdersDashboard}
                      className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-sm text-slate-200 hover:bg-slate-800"
                    >
                      <span className="flex items-center gap-2">
                        <FileText className="h-4 w-4 text-orange-400" />
                        My Orders &amp; Invoices
                      </span>
                      {customerUnreadCount > 0 && (
                        <span className="rounded-full bg-orange-500 px-1.5 py-0.5 text-[10px] font-bold text-white">
                          {customerUnreadCount}
                        </span>
                      )}
                    </button>
                    {currentUser?.role === 'admin' && (
                      <button
                        type="button"
                        onClick={() => {
                          setProfileOpen(false);
                          setActiveView('admin');
                        }}
                        className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm text-amber-300 hover:bg-slate-800"
                      >
                        <ShieldCheck className="h-4 w-4" />
                        Admin Control Panel
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={logout}
                      className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm text-rose-300 hover:bg-rose-500/15"
                    >
                      <LogOut className="h-4 w-4" />
                      Logout
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Mobile Hamburger */}
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-700/80 bg-slate-800/70 text-slate-200 xl:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[70] flex xl:hidden">
          <div
            className="fixed inset-0 bg-slate-950/75 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="animate-drawer-left relative z-10 flex w-[min(85vw,320px)] flex-col border-r border-slate-700 bg-slate-900 p-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-amber-500 text-white">
                  <Flame className="h-5 w-5" />
                </div>
                <span className="font-display text-lg font-extrabold text-white">
                  {settings.shortName}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close menu"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Mobile Search */}
            <form
              onSubmit={(e) => {
                handleSearchSubmit(e);
                setMobileOpen(false);
              }}
              className="relative mt-4"
            >
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                placeholder="Search products..."
                className="w-full rounded-xl border border-slate-700 bg-slate-950 py-2.5 pl-9 pr-3 text-sm text-white placeholder-slate-400"
              />
            </form>

            {/* Mobile User Card */}
            <div className="mt-4 flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-950/70 p-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-orange-500/20 text-orange-300">
                <User className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-white">{currentUser?.name}</p>
                <p className="truncate text-xs text-slate-400">{currentUser?.email}</p>
              </div>
            </div>

            <div className="mt-4 flex-1 space-y-1 overflow-y-auto">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="block rounded-xl px-3 py-2.5 text-sm font-medium text-slate-200 hover:bg-slate-800 hover:text-orange-400"
                >
                  {link.label}
                </a>
              ))}
              <button
                type="button"
                onClick={openOrdersDashboard}
                className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm font-semibold text-orange-300 hover:bg-slate-800"
              >
                <span className="flex items-center gap-2">
                  <FileText className="h-4 w-4" />
                  My Orders &amp; Invoices
                </span>
                {customerUnreadCount > 0 && (
                  <span className="rounded-full bg-orange-500 px-2 py-0.5 text-[11px] font-bold text-white">
                    {customerUnreadCount}
                  </span>
                )}
              </button>
              {currentUser?.role === 'admin' && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    setActiveView('admin');
                  }}
                  className="flex w-full items-center gap-2 rounded-xl bg-amber-500/15 px-3 py-2.5 text-sm font-bold text-amber-300"
                >
                  <ShieldCheck className="h-4 w-4" />
                  Admin Control Panel
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={logout}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 py-2.5 text-sm font-semibold text-rose-300 hover:bg-rose-500/20"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </button>
          </aside>
        </div>
      )}
    </header>
  );
}
