import React, { useState, useCallback, useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import Preloader from './components/Preloader';
import AuthGate from './components/AuthGate';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import ProductCatalog from './components/ProductCatalog';
import ProductDetailModal from './components/ProductDetailModal';
import ServiceBookingSection from './components/ServiceBookingSection';
import CartDrawer from './components/CartDrawer';
import CheckoutModal from './components/CheckoutModal';
import CustomerDashboard from './components/CustomerDashboard';
import InvoiceModal from './components/InvoiceModal';
import GallerySection from './components/GallerySection';
import ReviewsSection from './components/ReviewsSection';
import FaqSection from './components/FaqSection';
import AboutContactSection from './components/AboutContactSection';
import Footer from './components/Footer';
import ToastContainer from './components/ToastContainer';
import AdminPanel from './components/admin/AdminPanel';

function AppShell() {
  const { currentUser, activeView, settings } = useApp();
  const [preloaderDone, setPreloaderDone] = useState(false);
  const [wishlistOnly, setWishlistOnly] = useState(false);

  const handlePreloaderComplete = useCallback(() => {
    setPreloaderDone(true);
  }, []);

  // Scroll-reveal observer for smooth section animations (+ failsafe timer so sections never stay hidden on mobile/live domains)
  useEffect(() => {
    if (!currentUser || activeView === 'admin') return;
    const nodes = document.querySelectorAll('.reveal');
    if (!nodes.length) return;
    const revealAll = () => nodes.forEach((el) => el.classList.add('is-visible'));
    if (typeof IntersectionObserver === 'undefined') {
      revealAll();
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.01, rootMargin: '80px 0px 80px 0px' }
    );
    nodes.forEach((el) => observer.observe(el));
    const fallbackTimer = window.setTimeout(revealAll, 1200);
    return () => {
      window.clearTimeout(fallbackTimer);
      observer.disconnect();
    };
  }, [currentUser, activeView]);

  return (
    <>
      {!preloaderDone && (
        <Preloader
          onComplete={handlePreloaderComplete}
          workshopName={settings.shortName}
        />
      )}

      {/* Mandatory Login Gate before accessing storefront or admin */}
      {!currentUser ? (
        <AuthGate />
      ) : activeView === 'admin' && currentUser.role === 'admin' ? (
        <AdminPanel />
      ) : (
        <div className="flex min-h-dvh flex-col bg-slate-950 text-slate-100">
          <Navbar
            wishlistOnly={wishlistOnly}
            onToggleWishlistFilter={() => setWishlistOnly((v) => !v)}
          />
          <main className="flex-1">
            <Hero />
            <div className="reveal">
              <ProductCatalog
                wishlistOnly={wishlistOnly}
                setWishlistOnly={setWishlistOnly}
              />
            </div>
            <div className="reveal">
              <ServiceBookingSection />
            </div>
            <div className="reveal">
              <GallerySection />
            </div>
            <div className="reveal">
              <ReviewsSection />
            </div>
            <div className="reveal">
              <FaqSection />
            </div>
            <div className="reveal">
              <AboutContactSection />
            </div>
          </main>
          <Footer />

          {/* Storefront interactive overlays */}
          <CartDrawer />
          <CheckoutModal />
          <ProductDetailModal />
          <CustomerDashboard />
        </div>
      )}

      {/* Shared Invoice Viewer (accessible from both Admin & Customer Dashboard) */}
      <InvoiceModal />
      <ToastContainer />
    </>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}
