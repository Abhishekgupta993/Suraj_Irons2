import React, { createContext, useContext, useState, useEffect, useCallback, useMemo, useRef } from 'react';
import {
  ADMIN_CREDENTIALS,
  DEFAULT_SETTINGS,
  SEED_PRODUCTS,
  SEED_USERS,
  SEED_ORDERS,
  SEED_QUOTES,
  SEED_INVOICES,
  SEED_REVIEWS,
  SEED_COUPONS,
} from '../data/seedData';
import {
  STORAGE_KEYS,
  readStore,
  writeStore,
  readSession,
  writeSession,
  fetchRemoteDatabase,
  initRemoteDatabase,
  saveRemoteCollection,
  restoreRemoteDatabase,
} from '../services/storage';
import {
  generateOrderId,
  generateInvoiceNumber,
  generateQuoteId,
} from '../utils/format';
import { TRANSLATIONS } from '../data/translations';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  // Persisted collections
  const [users, setUsers] = useState(() => readStore(STORAGE_KEYS.USERS, SEED_USERS));
  const [products, setProducts] = useState(() => readStore(STORAGE_KEYS.PRODUCTS, SEED_PRODUCTS));
  const [orders, setOrders] = useState(() => readStore(STORAGE_KEYS.ORDERS, SEED_ORDERS));
  const [quotes, setQuotes] = useState(() => readStore(STORAGE_KEYS.QUOTES, SEED_QUOTES));
  const [invoices, setInvoices] = useState(() => readStore(STORAGE_KEYS.INVOICES, SEED_INVOICES));
  const [reviews, setReviews] = useState(() => readStore(STORAGE_KEYS.REVIEWS, SEED_REVIEWS));
  const [coupons, setCoupons] = useState(() => readStore(STORAGE_KEYS.COUPONS, SEED_COUPONS));
  const [settings, setSettings] = useState(() => {
    const saved = readStore(STORAGE_KEYS.SETTINGS, {});
    const { bankDetails: _removed, ...restSaved } = saved || {};
    return {
      ...DEFAULT_SETTINGS,
      ...restSaved,
    };
  });
  const [cart, setCart] = useState(() => readStore(STORAGE_KEYS.CART, []));
  const [wishlist, setWishlist] = useState(() => readStore(STORAGE_KEYS.WISHLIST, []));
  const [currentUser, setCurrentUser] = useState(() => readSession());

  // UI state
  const [toasts, setToasts] = useState([]);
  const [activeView, setActiveView] = useState(() => {
    const sess = readSession();
    return sess?.role === 'admin' ? 'admin' : 'store';
  });
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [dashboardOpen, setDashboardOpen] = useState(false);
  const [dashboardTab, setDashboardTab] = useState('orders');
  const [activeInvoiceId, setActiveInvoiceId] = useState(null);
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [globalSearch, setGlobalSearch] = useState('');
  const [language, setLanguage] = useState(() => {
    try {
      return localStorage.getItem('swp_lang_v1') || 'en';
    } catch {
      return 'en';
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('swp_lang_v1', language);
    } catch {}
    document.documentElement.lang = language === 'hi' ? 'hi' : 'en';
  }, [language]);

  const toggleLanguage = useCallback(() => {
    setLanguage((prev) => (prev === 'en' ? 'hi' : 'en'));
  }, []);

  const t = useCallback(
    (key, fallback) => TRANSLATIONS[language]?.[key] ?? TRANSLATIONS.en?.[key] ?? fallback ?? key,
    [language]
  );
  const [dbStatus, setDbStatus] = useState({
    connected: false,
    syncing: true,
    lastSyncedAt: null,
    storage: 'localStorage-cache',
  });
  const remoteHydratedRef = useRef(false);
  const backendAvailableRef = useRef(false);
  const lastSyncedRef = useRef(null);
  const suppressNextPushRef = useRef(false);
  const syncTimersRef = useRef({});

  const applyRemoteCollections = useCallback((cols) => {
    if (!cols || typeof cols !== 'object') return;
    suppressNextPushRef.current = true;
    if (Array.isArray(cols.users)) setUsers(cols.users);
    if (Array.isArray(cols.products)) setProducts(cols.products);
    if (Array.isArray(cols.orders)) setOrders(cols.orders);
    if (Array.isArray(cols.quotes)) setQuotes(cols.quotes);
    if (Array.isArray(cols.invoices)) setInvoices(cols.invoices);
    if (Array.isArray(cols.reviews)) setReviews(cols.reviews);
    if (Array.isArray(cols.coupons)) setCoupons(cols.coupons);
    if (cols.settings && typeof cols.settings === 'object') {
      const { bankDetails: _removed, ...restSettings } = cols.settings;
      setSettings((prev) => ({ ...DEFAULT_SETTINGS, ...prev, ...restSettings }));
    }
    window.setTimeout(() => {
      suppressNextPushRef.current = false;
    }, 350);
  }, []);

  // Debounced push to permanent backend (ONLY when backend API is actually live!)
  const syncCollection = useCallback((name, data) => {
    if (!remoteHydratedRef.current || !backendAvailableRef.current || suppressNextPushRef.current) {
      return;
    }
    if (syncTimersRef.current[name]) {
      window.clearTimeout(syncTimersRef.current[name]);
    }
    syncTimersRef.current[name] = window.setTimeout(() => {
      if (!backendAvailableRef.current || suppressNextPushRef.current) return;
      saveRemoteCollection(name, data).then((res) => {
        if (res?.ok) {
          const ts = res.updatedAt || new Date().toISOString();
          lastSyncedRef.current = ts;
          setDbStatus({
            connected: true,
            syncing: false,
            lastSyncedAt: ts,
            storage: 'server/database.json',
          });
        } else {
          // Stop spamming requests if hosted domain has no Node API
          backendAvailableRef.current = false;
        }
      });
    }, 350);
  }, []);

  // Persist changes to localStorage AND permanent disk database server (when live)
  useEffect(() => { writeStore(STORAGE_KEYS.USERS, users); syncCollection('users', users); }, [users, syncCollection]);
  useEffect(() => { writeStore(STORAGE_KEYS.PRODUCTS, products); syncCollection('products', products); }, [products, syncCollection]);
  useEffect(() => { writeStore(STORAGE_KEYS.ORDERS, orders); syncCollection('orders', orders); }, [orders, syncCollection]);
  useEffect(() => { writeStore(STORAGE_KEYS.QUOTES, quotes); syncCollection('quotes', quotes); }, [quotes, syncCollection]);
  useEffect(() => { writeStore(STORAGE_KEYS.INVOICES, invoices); syncCollection('invoices', invoices); }, [invoices, syncCollection]);
  useEffect(() => { writeStore(STORAGE_KEYS.REVIEWS, reviews); syncCollection('reviews', reviews); }, [reviews, syncCollection]);
  useEffect(() => { writeStore(STORAGE_KEYS.COUPONS, coupons); syncCollection('coupons', coupons); }, [coupons, syncCollection]);
  useEffect(() => { writeStore(STORAGE_KEYS.SETTINGS, settings); syncCollection('settings', settings); }, [settings, syncCollection]);
  useEffect(() => { writeStore(STORAGE_KEYS.CART, cart); }, [cart]);
  useEffect(() => { writeStore(STORAGE_KEYS.WISHLIST, wishlist); }, [wishlist]);

  // Initial permanent backend hydration (non-blocking, runs once on mount)
  useEffect(() => {
    let active = true;
    (async () => {
      const res = await fetchRemoteDatabase();
      if (!active) return;
      if (!res.ok) {
        backendAvailableRef.current = false;
        setDbStatus({
          connected: false,
          syncing: false,
          lastSyncedAt: null,
          storage: 'localStorage-only',
        });
        remoteHydratedRef.current = true;
        return;
      }
      backendAvailableRef.current = true;
      if (res.initialized && res.collections) {
        const ts = res.updatedAt || new Date().toISOString();
        lastSyncedRef.current = ts;
        applyRemoteCollections(res.collections);
        setDbStatus({
          connected: true,
          syncing: false,
          lastSyncedAt: ts,
          storage: 'server/database.json',
        });
      } else {
        // First time: seed permanent database.json with existing local/seed data
        const seedCols = {
          users: readStore(STORAGE_KEYS.USERS, SEED_USERS),
          products: readStore(STORAGE_KEYS.PRODUCTS, SEED_PRODUCTS),
          orders: readStore(STORAGE_KEYS.ORDERS, SEED_ORDERS),
          quotes: readStore(STORAGE_KEYS.QUOTES, SEED_QUOTES),
          invoices: readStore(STORAGE_KEYS.INVOICES, SEED_INVOICES),
          reviews: readStore(STORAGE_KEYS.REVIEWS, SEED_REVIEWS),
          coupons: readStore(STORAGE_KEYS.COUPONS, SEED_COUPONS),
          settings: (() => {
            const s = readStore(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS);
            const { bankDetails: _removed, ...rest } = s || {};
            return { ...DEFAULT_SETTINGS, ...rest };
          })(),
        };
        const initRes = await initRemoteDatabase(seedCols);
        const ts = initRes?.updatedAt || new Date().toISOString();
        lastSyncedRef.current = initRes?.ok ? ts : null;
        backendAvailableRef.current = Boolean(initRes?.ok);
        setDbStatus({
          connected: Boolean(initRes?.ok),
          syncing: false,
          lastSyncedAt: initRes?.ok ? ts : null,
          storage: initRes?.ok ? 'server/database.json' : 'localStorage-only',
        });
      }
      remoteHydratedRef.current = true;
    })();
    return () => {
      active = false;
    };
  }, [applyRemoteCollections]);

  // Gentle auto-refresh ONLY when permanent backend server is live (prevents domain polling hangs!)
  useEffect(() => {
    const interval = window.setInterval(async () => {
      if (!backendAvailableRef.current || document.visibilityState !== 'visible') return;
      const res = await fetchRemoteDatabase();
      if (!res.ok) {
        backendAvailableRef.current = false;
        return;
      }
      if (res.initialized && res.collections && res.updatedAt && res.updatedAt !== lastSyncedRef.current) {
        lastSyncedRef.current = res.updatedAt;
        applyRemoteCollections(res.collections);
        setDbStatus({
          connected: true,
          syncing: false,
          lastSyncedAt: res.updatedAt,
          storage: 'server/database.json',
        });
      }
    }, 15000);
    return () => window.clearInterval(interval);
  }, [applyRemoteCollections]);

  // Toast helper
  const pushToast = useCallback((message, type = 'success', duration = 3800) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, duration);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Auth actions
  const normalizePhoneDigits = (val) => {
    const d = String(val || '').replace(/\D/g, '');
    return d.length >= 10 ? d.slice(-10) : d;
  };

  const registerCustomer = useCallback(
    ({ name, email, phone, password, rememberMe = true }) => {
      const cleanEmail = String(email || '').trim().toLowerCase();
      const phone10 = normalizePhoneDigits(phone);
      if (users.some((u) => u.email.toLowerCase() === cleanEmail)) {
        return { ok: false, error: 'An account with this email already exists. Please log in.' };
      }
      if (
        phone10.length === 10 &&
        users.some((u) => normalizePhoneDigits(u.phone) === phone10)
      ) {
        return {
          ok: false,
          error: 'An account with this mobile number already exists. Please log in with your phone number.',
        };
      }
      const newUser = {
        id: `cust-${Date.now()}`,
        name: name.trim(),
        email: cleanEmail,
        phone: phone.trim(),
        password,
        role: 'customer',
        address: '',
        createdAt: new Date().toISOString(),
      };
      setUsers((prev) => [...prev, newUser]);
      const sessionObj = {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        phone: newUser.phone,
        role: 'customer',
        address: newUser.address,
      };
      setCurrentUser(sessionObj);
      writeSession(sessionObj, rememberMe);
      setActiveView('store');
      pushToast(`Welcome to ${settings.shortName}, ${newUser.name}!`, 'success');
      return { ok: true, user: sessionObj };
    },
    [users, pushToast, settings.shortName]
  );

  const loginCustomer = useCallback(
    ({ email, identifier, password, rememberMe = true }) => {
      const rawId = String(identifier ?? email ?? '').trim();
      const cleanEmail = rawId.toLowerCase();
      const isPhoneAttempt = !rawId.includes('@');
      const phone10 = normalizePhoneDigits(rawId);

      const matched = users.find((u) => {
        if (u.password !== password) return false;
        if (u.email.toLowerCase() === cleanEmail) return true;
        if (isPhoneAttempt && phone10.length === 10 && normalizePhoneDigits(u.phone) === phone10) {
          return true;
        }
        return false;
      });
      if (!matched) {
        return {
          ok: false,
          error: 'Invalid email / mobile number or password. Please check and try again.',
        };
      }
      const sessionObj = {
        id: matched.id,
        name: matched.name,
        email: matched.email,
        phone: matched.phone,
        role: 'customer',
        address: matched.address || '',
      };
      setCurrentUser(sessionObj);
      writeSession(sessionObj, rememberMe);
      setActiveView('store');
      pushToast(`Welcome back, ${matched.name}!`, 'success');
      return { ok: true, user: sessionObj };
    },
    [users, pushToast]
  );

  const loginAdmin = useCallback(
    ({ username, password, rememberMe = true }) => {
      if (
        String(username || '').trim() === ADMIN_CREDENTIALS.username &&
        password === ADMIN_CREDENTIALS.password
      ) {
        const adminSession = {
          id: 'admin-suraj',
          name: ADMIN_CREDENTIALS.displayName,
          username: ADMIN_CREDENTIALS.username,
          email: ADMIN_CREDENTIALS.email,
          phone: ADMIN_CREDENTIALS.phone,
          role: 'admin',
        };
        setCurrentUser(adminSession);
        writeSession(adminSession, rememberMe);
        setActiveView('admin');
        pushToast('Admin Control Panel unlocked. Welcome, Suraj!', 'success');
        return { ok: true, user: adminSession };
      }
      return {
        ok: false,
        error: 'Invalid Admin username or password.',
      };
    },
    [pushToast]
  );

  const logout = useCallback(() => {
    setCurrentUser(null);
    writeSession(null);
    setCartOpen(false);
    setCheckoutOpen(false);
    setDashboardOpen(false);
    setActiveInvoiceId(null);
    setQuickViewProduct(null);
    setActiveView('store');
    pushToast('You have been logged out securely.', 'info');
  }, [pushToast]);

  // Cart actions
  const addToCart = useCallback(
    (product, qty = 1, customNote = '') => {
      if (!product.inStock || product.stock <= 0) {
        pushToast('This item is currently made-to-order. Use WhatsApp or Custom Quote.', 'warning');
        return;
      }
      setCart((prev) => {
        const trimmedNote = customNote.trim();
        const existingIdx = prev.findIndex(
          (i) => i.productId === product.id && (i.customNote || '') === trimmedNote
        );
        if (existingIdx >= 0) {
          const next = [...prev];
          next[existingIdx] = {
            ...next[existingIdx],
            qty: next[existingIdx].qty + qty,
          };
          return next;
        }
        return [
          ...prev,
          {
            cartKey: `${product.id}-${Date.now()}`,
            productId: product.id,
            name: product.name,
            category: product.category,
            image: product.image,
            unitPrice: Number(product.price),
            qty,
            customNote: trimmedNote,
          },
        ];
      });
      pushToast(`Added "${product.name}" to your cart.`, 'success');
    },
    [pushToast]
  );

  const updateCartQty = useCallback((cartKey, delta) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.cartKey === cartKey ? { ...item, qty: item.qty + delta } : item
        )
        .filter((item) => item.qty > 0)
    );
  }, []);

  const removeFromCart = useCallback(
    (cartKey) => {
      setCart((prev) => prev.filter((item) => item.cartKey !== cartKey));
      pushToast('Item removed from cart.', 'info');
    },
    [pushToast]
  );

  const clearCart = useCallback(() => {
    setCart([]);
    setAppliedCoupon(null);
  }, []);

  // Wishlist actions
  const toggleWishlist = useCallback(
    (productId, productName = 'Item') => {
      setWishlist((prev) => {
        const exists = prev.includes(productId);
        if (exists) {
          pushToast(`Removed "${productName}" from wishlist.`, 'info');
          return prev.filter((id) => id !== productId);
        }
        pushToast(`Saved "${productName}" to wishlist.`, 'success');
        return [...prev, productId];
      });
    },
    [pushToast]
  );

  // Coupon calculation helper
  const cartSummary = useMemo(() => {
    const subtotal = cart.reduce((sum, item) => sum + item.unitPrice * item.qty, 0);
    const itemCount = cart.reduce((sum, item) => sum + item.qty, 0);
    const deliveryCharge = cart.length > 0 ? Number(settings.defaultDeliveryCharge) || 0 : 0;
    let discount = 0;
    if (appliedCoupon && subtotal >= appliedCoupon.minOrder) {
      discount =
        appliedCoupon.type === 'percent'
          ? Math.round((subtotal * appliedCoupon.value) / 100)
          : Math.min(appliedCoupon.value, subtotal);
    }
    const taxableBase = Math.max(0, subtotal + deliveryCharge - discount);
    const gstPercent =
      settings.showGstDefault === false ? 0 : Number(settings.gstPercent) || 0;
    const gstAmount = Math.round((taxableBase * gstPercent) / 100);
    const grandTotal = taxableBase + gstAmount;
    return { subtotal, itemCount, deliveryCharge, discount, gstPercent, gstAmount, grandTotal };
  }, [
    cart,
    appliedCoupon,
    settings.defaultDeliveryCharge,
    settings.gstPercent,
    settings.showGstDefault,
  ]);

  const applyCouponCode = useCallback(
    (codeInput) => {
      const clean = String(codeInput || '').trim().toUpperCase();
      if (!clean) {
        return { ok: false, error: 'Please enter a coupon code.' };
      }
      const found = coupons.find((c) => c.code.toUpperCase() === clean);
      if (!found) {
        return { ok: false, error: `Coupon "${clean}" is invalid or expired.` };
      }
      if (cartSummary.subtotal < found.minOrder) {
        return {
          ok: false,
          error: `Minimum order of ₹${found.minOrder.toLocaleString('en-IN')} required for ${found.code}.`,
        };
      }
      setAppliedCoupon(found);
      pushToast(`Coupon ${found.code} applied!`, 'success');
      return { ok: true, coupon: found };
    },
    [coupons, cartSummary.subtotal, pushToast]
  );

  // Order placement
  const placeOrder = useCallback(
    ({ name, email, phone, address, notes, paymentMode }) => {
      if (!cart.length) return null;
      const newOrder = {
        id: generateOrderId(orders.length),
        customerId: currentUser?.id || 'guest',
        customerName: name.trim(),
        customerEmail: email.trim().toLowerCase(),
        customerPhone: phone.trim(),
        address: address.trim(),
        items: cart.map((item) => ({
          productId: item.productId,
          name: item.name,
          image: item.image,
          unitPrice: item.unitPrice,
          qty: item.qty,
          customNote: item.customNote || '',
        })),
        couponCode: appliedCoupon?.code || '',
        subtotal: cartSummary.subtotal,
        customCharge: cartSummary.deliveryCharge,
        discount: cartSummary.discount,
        gstPercent: cartSummary.gstPercent,
        gstAmount: cartSummary.gstAmount,
        grandTotal: cartSummary.grandTotal,
        paymentMode,
        paymentStatus: paymentMode === 'Cash on Delivery' ? 'Pending' : 'Awaiting Verification',
        notes: (notes || '').trim(),
        status: 'Pending Approval',
        declineReason: '',
        invoiceId: null,
        invoiceSent: false,
        customerUnread: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      setOrders((prev) => [newOrder, ...prev]);

      // Save customer address for future checkouts
      if (currentUser?.role === 'customer' && address.trim()) {
        setUsers((prev) =>
          prev.map((u) =>
            u.id === currentUser.id ? { ...u, address: address.trim() } : u
          )
        );
        const updatedSession = { ...currentUser, address: address.trim() };
        setCurrentUser(updatedSession);
        writeSession(updatedSession, true);
      }

      clearCart();
      setCheckoutOpen(false);
      setCartOpen(false);
      pushToast(`Order ${newOrder.id} submitted! Awaiting Admin approval.`, 'success', 5000);
      return newOrder;
    },
    [cart, orders.length, currentUser, appliedCoupon, cartSummary, clearCart, pushToast]
  );

  // Admin: Accept Order + optional price adjustments + auto-generate invoice
  const acceptOrder = useCallback(
    (orderId, { customCharge, discount, gstPercent, showGst, paymentStatus, adminNote } = {}) => {
      const target = orders.find((o) => o.id === orderId);
      if (!target) return null;

      const finalShowGst =
        showGst !== undefined ? Boolean(showGst) : settings.showGstDefault !== false;
      const finalCustomCharge =
        customCharge !== undefined ? Math.max(0, Number(customCharge) || 0) : target.customCharge;
      const finalDiscount =
        discount !== undefined ? Math.max(0, Number(discount) || 0) : target.discount;
      const finalGstPercent = finalShowGst
        ? gstPercent !== undefined
          ? Math.max(0, Number(gstPercent) || 0)
          : target.gstPercent
        : 0;
      const taxableBase = Math.max(0, target.subtotal + finalCustomCharge - finalDiscount);
      const finalGstAmount = finalShowGst ? Math.round((taxableBase * finalGstPercent) / 100) : 0;
      const finalGrandTotal = taxableBase + finalGstAmount;
      const finalPayStatus = paymentStatus || target.paymentStatus;

      let invoiceId = target.invoiceId;
      let createdOrUpdatedInvoice = null;

      if (!invoiceId) {
        invoiceId = generateInvoiceNumber(invoices);
        createdOrUpdatedInvoice = {
          id: invoiceId,
          invoiceNumber: invoiceId,
          sourceType: 'order',
          sourceId: target.id,
          customerId: target.customerId,
          customerName: target.customerName,
          customerEmail: target.customerEmail,
          customerPhone: target.customerPhone,
          address: target.address,
          items: target.items.map((it) => ({
            name: it.name,
            specs: it.customNote || '',
            qty: it.qty,
            unitPrice: it.unitPrice,
          })),
          subtotal: target.subtotal,
          customCharge: finalCustomCharge,
          customChargeLabel: 'Delivery / Labour & Fitting Charge',
          discount: finalDiscount,
          showGst: finalShowGst,
          gstPercent: finalGstPercent,
          gstAmount: finalGstAmount,
          grandTotal: finalGrandTotal,
          paymentMode: target.paymentMode,
          paymentStatus: finalPayStatus,
          adminNote: adminNote || '',
          sentToCustomer: false,
          issuedAt: new Date().toISOString(),
        };
        setInvoices((prev) => [createdOrUpdatedInvoice, ...prev]);
      } else {
        setInvoices((prev) =>
          prev.map((inv) =>
            inv.id === invoiceId
              ? {
                  ...inv,
                  customCharge: finalCustomCharge,
                  discount: finalDiscount,
                  showGst: finalShowGst,
                  gstPercent: finalGstPercent,
                  gstAmount: finalGstAmount,
                  grandTotal: finalGrandTotal,
                  paymentStatus: finalPayStatus,
                  adminNote: adminNote ?? inv.adminNote,
                }
              : inv
          )
        );
      }

      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId
            ? {
                ...o,
                status: 'Accepted',
                customCharge: finalCustomCharge,
                discount: finalDiscount,
                showGst: finalShowGst,
                gstPercent: finalGstPercent,
                gstAmount: finalGstAmount,
                grandTotal: finalGrandTotal,
                paymentStatus: finalPayStatus,
                adminNote: adminNote || o.adminNote || '',
                declineReason: '',
                invoiceId,
                customerUnread: true,
                updatedAt: new Date().toISOString(),
              }
            : o
        )
      );

      pushToast(`Order ${orderId} accepted! Invoice ${invoiceId} ready to send.`, 'success', 4500);
      return invoiceId;
    },
    [orders, invoices, settings.showGstDefault, pushToast]
  );

  // Admin: Decline Order with reason
  const declineOrder = useCallback(
    (orderId, reason) => {
      const cleanReason = (reason || '').trim() || 'Unable to fulfill at this moment.';
      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId
            ? {
                ...o,
                status: 'Declined',
                declineReason: cleanReason,
                customerUnread: true,
                updatedAt: new Date().toISOString(),
              }
            : o
        )
      );
      pushToast(`Order ${orderId} declined. Customer notified with reason.`, 'warning');
    },
    [pushToast]
  );

  // Admin: Update order status or payment status
  const updateOrderStatus = useCallback(
    (orderId, nextStatus) => {
      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId
            ? {
                ...o,
                status: nextStatus,
                paymentStatus: nextStatus === 'Completed' ? 'Paid' : o.paymentStatus,
                customerUnread: true,
                updatedAt: new Date().toISOString(),
              }
            : o
        )
      );
      // Sync invoice payment status if completed
      const ord = orders.find((o) => o.id === orderId);
      if (ord?.invoiceId && nextStatus === 'Completed') {
        setInvoices((prev) =>
          prev.map((inv) =>
            inv.id === ord.invoiceId ? { ...inv, paymentStatus: 'Paid' } : inv
          )
        );
      }
      pushToast(`Order ${orderId} updated to "${nextStatus}".`, 'success');
    },
    [orders, pushToast]
  );

  // Admin: Send Invoice to Customer Dashboard
  const sendInvoiceToCustomer = useCallback(
    (invoiceId) => {
      const inv = invoices.find((i) => i.id === invoiceId);
      if (!inv) return;

      setInvoices((prev) =>
        prev.map((i) =>
          i.id === invoiceId ? { ...i, sentToCustomer: true, sentAt: new Date().toISOString() } : i
        )
      );

      if (inv.sourceType === 'order') {
        setOrders((prev) =>
          prev.map((o) =>
            o.id === inv.sourceId
              ? { ...o, invoiceSent: true, customerUnread: true, updatedAt: new Date().toISOString() }
              : o
          )
        );
      } else if (inv.sourceType === 'quote') {
        setQuotes((prev) =>
          prev.map((q) =>
            q.id === inv.sourceId
              ? { ...q, invoiceSent: true, customerUnread: true }
              : q
          )
        );
      }

      pushToast(`Invoice ${inv.invoiceNumber} sent to ${inv.customerName}'s dashboard!`, 'success', 4500);
    },
    [invoices, pushToast]
  );

  // Update invoice items, prices, GST toggle, charge, discount, payment status inside InvoiceModal
  const updateInvoiceDetails = useCallback(
    (invoiceId, patch) => {
      let updatedInvoiceSnapshot = null;
      setInvoices((prev) =>
        prev.map((inv) => {
          if (inv.id !== invoiceId) return inv;
          const nextItems = Array.isArray(patch.items)
            ? patch.items.map((it) => ({
                ...it,
                name: String(it.name || '').trim() || 'Custom Item / Work',
                specs: String(it.specs || '').trim(),
                qty: Math.max(1, Number(it.qty) || 1),
                unitPrice: Math.max(0, Number(it.unitPrice) || 0),
              }))
            : inv.items;
          const nextSubtotal = nextItems.reduce(
            (sum, it) => sum + (Number(it.qty) || 0) * (Number(it.unitPrice) || 0),
            0
          );
          const nextShowGst =
            patch.showGst !== undefined ? Boolean(patch.showGst) : inv.showGst !== false;
          const nextCharge =
            patch.customCharge !== undefined
              ? Math.max(0, Number(patch.customCharge) || 0)
              : inv.customCharge;
          const nextDiscount =
            patch.discount !== undefined
              ? Math.max(0, Number(patch.discount) || 0)
              : inv.discount;
          const nextGstPct = nextShowGst
            ? patch.gstPercent !== undefined
              ? Math.max(0, Number(patch.gstPercent) || 0)
              : inv.gstPercent
            : 0;
          const taxableBase = Math.max(0, nextSubtotal + nextCharge - nextDiscount);
          const nextGstAmt = nextShowGst ? Math.round((taxableBase * nextGstPct) / 100) : 0;
          const nextGrand = taxableBase + nextGstAmt;

          updatedInvoiceSnapshot = {
            ...inv,
            ...patch,
            items: nextItems,
            subtotal: nextSubtotal,
            showGst: nextShowGst,
            customCharge: nextCharge,
            discount: nextDiscount,
            gstPercent: nextGstPct,
            gstAmount: nextGstAmt,
            grandTotal: nextGrand,
          };
          return updatedInvoiceSnapshot;
        })
      );

      // Keep matching Order or Quote total & status in sync with the edited invoice
      if (updatedInvoiceSnapshot?.sourceType === 'order') {
        setOrders((prev) =>
          prev.map((o) =>
            o.id === updatedInvoiceSnapshot.sourceId
              ? {
                  ...o,
                  subtotal: updatedInvoiceSnapshot.subtotal,
                  customCharge: updatedInvoiceSnapshot.customCharge,
                  discount: updatedInvoiceSnapshot.discount,
                  showGst: updatedInvoiceSnapshot.showGst,
                  gstPercent: updatedInvoiceSnapshot.gstPercent,
                  gstAmount: updatedInvoiceSnapshot.gstAmount,
                  grandTotal: updatedInvoiceSnapshot.grandTotal,
                  paymentStatus: updatedInvoiceSnapshot.paymentStatus,
                  updatedAt: new Date().toISOString(),
                }
              : o
          )
        );
      } else if (updatedInvoiceSnapshot?.sourceType === 'quote') {
        setQuotes((prev) =>
          prev.map((q) =>
            q.id === updatedInvoiceSnapshot.sourceId
              ? {
                  ...q,
                  quotedPrice: updatedInvoiceSnapshot.subtotal,
                }
              : q
          )
        );
      }

      pushToast('Invoice prices & bill updated successfully!', 'success');
    },
    [pushToast]
  );

  // Custom Quotes / Service Bookings
  const submitQuoteRequest = useCallback(
    (payload) => {
      const newQuote = {
        id: generateQuoteId(quotes.length),
        customerId: currentUser?.id || 'guest',
        customerName: payload.customerName.trim(),
        customerEmail: (payload.customerEmail || '').trim().toLowerCase(),
        customerPhone: payload.customerPhone.trim(),
        requestKind: payload.requestKind,
        serviceType: payload.serviceType,
        dimensions: payload.dimensions.trim(),
        preferredDate: payload.preferredDate,
        preferredTime: payload.preferredTime,
        address: payload.address.trim(),
        photoDataUrl: payload.photoDataUrl || '',
        photoName: payload.photoName || '',
        quotedPrice: 0,
        adminNote: '',
        status: 'Pending Quote',
        declineReason: '',
        invoiceId: null,
        invoiceSent: false,
        customerUnread: false,
        createdAt: new Date().toISOString(),
      };
      setQuotes((prev) => [newQuote, ...prev]);
      pushToast(`Request ${newQuote.id} submitted! Our workshop will confirm shortly.`, 'success', 4800);
      return newQuote;
    },
    [quotes.length, currentUser, pushToast]
  );

  const acceptQuoteAndCreateInvoice = useCallback(
    (quoteId, { quotedPrice, adminNote, gstPercent, showGst }) => {
      const target = quotes.find((q) => q.id === quoteId);
      if (!target) return null;
      const basePrice = Math.max(0, Number(quotedPrice) || 0);
      const finalShowGst =
        showGst !== undefined ? Boolean(showGst) : settings.showGstDefault !== false;
      const finalGstPct = finalShowGst
        ? gstPercent !== undefined
          ? Number(gstPercent) || 0
          : Number(settings.gstPercent) || 0
        : 0;
      const gstAmount = finalShowGst ? Math.round((basePrice * finalGstPct) / 100) : 0;
      const grandTotal = basePrice + gstAmount;

      const invoiceId = target.invoiceId || generateInvoiceNumber(invoices);
      if (!target.invoiceId) {
        const newInv = {
          id: invoiceId,
          invoiceNumber: invoiceId,
          sourceType: 'quote',
          sourceId: target.id,
          customerId: target.customerId,
          customerName: target.customerName,
          customerEmail: target.customerEmail,
          customerPhone: target.customerPhone,
          address: target.address,
          items: [
            {
              name: `${target.requestKind}: ${target.serviceType}`,
              specs: target.dimensions,
              qty: 1,
              unitPrice: basePrice,
            },
          ],
          subtotal: basePrice,
          customCharge: 0,
          customChargeLabel: 'Additional Site Charge',
          discount: 0,
          showGst: finalShowGst,
          gstPercent: finalGstPct,
          gstAmount,
          grandTotal,
          paymentMode: 'UPI / Cash on Completion',
          paymentStatus: 'Pending',
          adminNote: adminNote || '',
          sentToCustomer: true,
          issuedAt: new Date().toISOString(),
          sentAt: new Date().toISOString(),
        };
        setInvoices((prev) => [newInv, ...prev]);
      } else {
        setInvoices((prev) =>
          prev.map((inv) =>
            inv.id === invoiceId
              ? {
                  ...inv,
                  items: [{ ...inv.items[0], unitPrice: basePrice }],
                  subtotal: basePrice,
                  showGst: finalShowGst,
                  gstPercent: finalGstPct,
                  gstAmount,
                  grandTotal,
                  adminNote: adminNote || '',
                  sentToCustomer: true,
                }
              : inv
          )
        );
      }

      setQuotes((prev) =>
        prev.map((q) =>
          q.id === quoteId
            ? {
                ...q,
                quotedPrice: basePrice,
                adminNote: adminNote || '',
                status: 'Accepted',
                invoiceId,
                invoiceSent: true,
                customerUnread: true,
              }
            : q
        )
      );

      pushToast(`Quote ${quoteId} accepted & Invoice ${invoiceId} sent to customer!`, 'success', 4500);
      return invoiceId;
    },
    [quotes, invoices, settings.gstPercent, pushToast]
  );

  const declineQuote = useCallback(
    (quoteId, reason) => {
      setQuotes((prev) =>
        prev.map((q) =>
          q.id === quoteId
            ? {
                ...q,
                status: 'Declined',
                declineReason: (reason || '').trim() || 'Outside service scope.',
                customerUnread: true,
              }
            : q
        )
      );
      pushToast(`Quote request ${quoteId} declined.`, 'warning');
    },
    [pushToast]
  );

  // Mark customer notifications read when opening My Orders & Invoices
  const markCustomerNotificationsRead = useCallback(() => {
    if (!currentUser || currentUser.role !== 'customer') return;
    setOrders((prev) =>
      prev.map((o) =>
        o.customerId === currentUser.id && o.customerUnread
          ? { ...o, customerUnread: false }
          : o
      )
    );
    setQuotes((prev) =>
      prev.map((q) =>
        q.customerId === currentUser.id && q.customerUnread
          ? { ...q, customerUnread: false }
          : q
      )
    );
  }, [currentUser]);

  // Product CRUD
  const addProduct = useCallback(
    (data) => {
      const newProd = {
        ...data,
        id: `prod-${Date.now()}`,
        price: Number(data.price) || 0,
        mrp: Number(data.mrp) || Math.round((Number(data.price) || 0) * 1.15),
        stock: Number(data.stock) || 0,
        inStock: Number(data.stock) > 0 && data.inStock !== false,
        rating: Number(data.rating) || 4.8,
        reviewsCount: 0,
      };
      setProducts((prev) => [newProd, ...prev]);
      pushToast(`Product "${newProd.name}" added to catalog.`, 'success');
    },
    [pushToast]
  );

  const updateProduct = useCallback(
    (productId, patch) => {
      setProducts((prev) =>
        prev.map((p) =>
          p.id === productId
            ? {
                ...p,
                ...patch,
                price: Number(patch.price ?? p.price),
                mrp: Number(patch.mrp ?? p.mrp),
                stock: Number(patch.stock ?? p.stock),
                inStock:
                  patch.inStock !== undefined
                    ? patch.inStock && Number(patch.stock ?? p.stock) > 0
                    : Number(patch.stock ?? p.stock) > 0,
              }
            : p
        )
      );
      pushToast('Product updated successfully.', 'success');
    },
    [pushToast]
  );

  const deleteProduct = useCallback(
    (productId) => {
      setProducts((prev) => prev.filter((p) => p.id !== productId));
      pushToast('Product removed from catalog.', 'info');
    },
    [pushToast]
  );

  // Coupons CRUD
  const addCoupon = useCallback(
    (coupon) => {
      const code = String(coupon.code || '').trim().toUpperCase();
      if (!code) return { ok: false, error: 'Coupon code is required.' };
      if (coupons.some((c) => c.code.toUpperCase() === code)) {
        return { ok: false, error: 'Coupon code already exists.' };
      }
      setCoupons((prev) => [
        ...prev,
        {
          code,
          type: coupon.type === 'flat' ? 'flat' : 'percent',
          value: Number(coupon.value) || 0,
          minOrder: Number(coupon.minOrder) || 0,
          label:
            coupon.label?.trim() ||
            (coupon.type === 'flat'
              ? `₹${coupon.value} OFF above ₹${coupon.minOrder}`
              : `${coupon.value}% OFF above ₹${coupon.minOrder}`),
        },
      ]);
      pushToast(`Coupon ${code} created!`, 'success');
      return { ok: true };
    },
    [coupons, pushToast]
  );

  const deleteCoupon = useCallback(
    (code) => {
      setCoupons((prev) => prev.filter((c) => c.code !== code));
      pushToast(`Coupon ${code} deleted.`, 'info');
    },
    [pushToast]
  );

  // Reviews
  const addReview = useCallback(
    ({ rating, service, location, comment }) => {
      const newReview = {
        id: `rev-${Date.now()}`,
        name: currentUser?.name || 'Verified Customer',
        location: location.trim() || 'Bhatni Bazar, UP',
        rating: Number(rating) || 5,
        service: service.trim() || 'Welding & Plumbing',
        comment: comment.trim(),
        date: new Date().toISOString(),
        verified: true,
      };
      setReviews((prev) => [newReview, ...prev]);
      pushToast('Thank you! Your review has been published.', 'success');
    },
    [currentUser, pushToast]
  );

  // Workshop Settings
  const updateSettings = useCallback(
    (patch) => {
      setSettings((prev) => ({ ...prev, ...patch }));
      pushToast('Workshop settings saved permanently.', 'success');
    },
    [pushToast]
  );

  // Manual Sync & Backup Restore actions for Admin Panel
  const syncDatabaseNow = useCallback(async () => {
    setDbStatus((prev) => ({ ...prev, syncing: true }));
    const res = await fetchRemoteDatabase();
    if (res.ok && res.initialized && res.collections) {
      applyRemoteCollections(res.collections);
      setDbStatus({
        connected: true,
        syncing: false,
        lastSyncedAt: res.updatedAt || new Date().toISOString(),
        storage: 'server/database.json',
      });
      pushToast('Synced live with permanent server database!', 'success');
      return { ok: true };
    }
    const pushed = await restoreRemoteDatabase({
      users,
      products,
      orders,
      quotes,
      invoices,
      reviews,
      coupons,
      settings,
    });
    if (pushed.ok) {
      setDbStatus({
        connected: true,
        syncing: false,
        lastSyncedAt: pushed.updatedAt || new Date().toISOString(),
        storage: 'server/database.json',
      });
      pushToast('All local data saved permanently to server/database.json!', 'success');
      return { ok: true };
    }
    setDbStatus((prev) => ({ ...prev, connected: false, syncing: false, storage: 'localStorage-only' }));
    pushToast('Database server offline — saved locally in browser.', 'warning');
    return { ok: false };
  }, [applyRemoteCollections, users, products, orders, quotes, invoices, reviews, coupons, settings, pushToast]);

  const restoreDatabaseFromJson = useCallback(
    async (parsedJson) => {
      const cols = parsedJson?.collections || parsedJson;
      if (!cols || typeof cols !== 'object') {
        pushToast('Invalid backup JSON file.', 'error');
        return { ok: false };
      }
      applyRemoteCollections(cols);
      const res = await restoreRemoteDatabase(cols);
      if (res.ok) {
        setDbStatus({
          connected: true,
          syncing: false,
          lastSyncedAt: res.updatedAt || new Date().toISOString(),
          storage: 'server/database.json',
        });
      }
      pushToast('Backup restored permanently across app & database!', 'success');
      return { ok: true };
    },
    [applyRemoteCollections, pushToast]
  );

  // Computed badges
  const customerUnreadCount = useMemo(() => {
    if (!currentUser || currentUser.role !== 'customer') return 0;
    const unreadOrders = orders.filter(
      (o) =>
        (o.customerId === currentUser.id ||
          o.customerEmail?.toLowerCase() === currentUser.email?.toLowerCase()) &&
        o.customerUnread
    ).length;
    const unreadQuotes = quotes.filter(
      (q) =>
        (q.customerId === currentUser.id ||
          q.customerEmail?.toLowerCase() === currentUser.email?.toLowerCase()) &&
        q.customerUnread
    ).length;
    return unreadOrders + unreadQuotes;
  }, [currentUser, orders, quotes]);

  const adminPendingCount = useMemo(() => {
    const pOrders = orders.filter((o) => o.status === 'Pending Approval').length;
    const pQuotes = quotes.filter((q) => q.status === 'Pending Quote').length;
    return { pOrders, pQuotes, total: pOrders + pQuotes };
  }, [orders, quotes]);

  const value = {
    users,
    products,
    orders,
    quotes,
    invoices,
    reviews,
    coupons,
    settings,
    cart,
    wishlist,
    currentUser,
    toasts,
    activeView,
    setActiveView,
    appliedCoupon,
    setAppliedCoupon,
    cartSummary,
    cartOpen,
    setCartOpen,
    checkoutOpen,
    setCheckoutOpen,
    dashboardOpen,
    setDashboardOpen,
    dashboardTab,
    setDashboardTab,
    activeInvoiceId,
    setActiveInvoiceId,
    quickViewProduct,
    setQuickViewProduct,
    globalSearch,
    setGlobalSearch,
    customerUnreadCount,
    adminPendingCount,
    // Actions
    pushToast,
    dismissToast,
    registerCustomer,
    loginCustomer,
    loginAdmin,
    logout,
    addToCart,
    updateCartQty,
    removeFromCart,
    clearCart,
    toggleWishlist,
    applyCouponCode,
    placeOrder,
    acceptOrder,
    declineOrder,
    updateOrderStatus,
    sendInvoiceToCustomer,
    updateInvoiceDetails,
    submitQuoteRequest,
    acceptQuoteAndCreateInvoice,
    declineQuote,
    markCustomerNotificationsRead,
    addProduct,
    updateProduct,
    deleteProduct,
    addCoupon,
    deleteCoupon,
    addReview,
    updateSettings,
    dbStatus,
    syncDatabaseNow,
    restoreDatabaseFromJson,
    language,
    setLanguage,
    toggleLanguage,
    t,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
