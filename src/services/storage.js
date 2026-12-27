/**
 * Dual-layer permanent storage system:
 *  1. Primary (when backend server is live): Persistent Disk DB API (/api/* -> server/database.json)
 *  2. Fast offline & static-domain storage: Browser localStorage (zero lag, zero hangs)
 *
 * Includes strict AbortController timeouts and JSON content-type checks so
 * static domains (Netlify / Vercel / Hostinger / GitHub Pages) never hang or poll endlessly.
 */

export const STORAGE_KEYS = {
  USERS: 'swp_users_v1',
  SESSION: 'swp_session_v1',
  PRODUCTS: 'swp_products_v1',
  ORDERS: 'swp_orders_v1',
  QUOTES: 'swp_quotes_v1',
  INVOICES: 'swp_invoices_v1',
  REVIEWS: 'swp_reviews_v1',
  COUPONS: 'swp_coupons_v1',
  SETTINGS: 'swp_settings_v1',
  CART: 'swp_cart_v1',
  WISHLIST: 'swp_wishlist_v1',
};

export function readStore(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch (err) {
    console.warn(`[storage] Failed reading ${key}:`, err);
    return fallback;
  }
}

export function writeStore(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (err) {
    console.warn(`[storage] Failed writing ${key}:`, err);
    return false;
  }
}

export function readSession() {
  try {
    const persistent = localStorage.getItem(STORAGE_KEYS.SESSION);
    if (persistent) return JSON.parse(persistent);
    const temporary = sessionStorage.getItem(STORAGE_KEYS.SESSION);
    if (temporary) return JSON.parse(temporary);
    return null;
  } catch {
    return null;
  }
}

export function writeSession(sessionObj, rememberMe = true) {
  try {
    localStorage.removeItem(STORAGE_KEYS.SESSION);
    sessionStorage.removeItem(STORAGE_KEYS.SESSION);
    if (!sessionObj) return;
    const serialized = JSON.stringify(sessionObj);
    if (rememberMe) {
      localStorage.setItem(STORAGE_KEYS.SESSION, serialized);
    } else {
      sessionStorage.setItem(STORAGE_KEYS.SESSION, serialized);
    }
  } catch (err) {
    console.warn('[storage] Failed writing session:', err);
  }
}

export function exportDatabaseSnapshot() {
  return {
    exportedAt: new Date().toISOString(),
    schemaVersion: '1.0',
    collections: {
      users: readStore(STORAGE_KEYS.USERS, []),
      products: readStore(STORAGE_KEYS.PRODUCTS, []),
      orders: readStore(STORAGE_KEYS.ORDERS, []),
      quotes: readStore(STORAGE_KEYS.QUOTES, []),
      invoices: readStore(STORAGE_KEYS.INVOICES, []),
      reviews: readStore(STORAGE_KEYS.REVIEWS, []),
      coupons: readStore(STORAGE_KEYS.COUPONS, []),
      settings: readStore(STORAGE_KEYS.SETTINGS, {}),
    },
  };
}

// Persistent backend API helpers with timeout + JSON verification
const API_BASE = '/api';

// Skip backend API probes completely on known static-only hosts (zero 404 network errors)
function isStaticOnlyHost() {
  if (typeof window === 'undefined') return true;
  const host = window.location.hostname || '';
  return (
    host.endsWith('.github.io') ||
    host.endsWith('.netlify.app') ||
    host.endsWith('.pages.dev') ||
    window.location.protocol === 'file:'
  );
}

async function fetchJsonSafe(url, options = {}, timeoutMs = 2800) {
  if (isStaticOnlyHost()) {
    return { ok: false, reason: 'static-host' };
  }
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      ...options,
      signal: controller.signal,
      cache: 'no-store',
    });
    if (!res.ok) return { ok: false };
    const ct = res.headers.get('content-type') || '';
    // Static hosts (Netlify/Vercel/cPanel) often return 200 text/html SPA fallback for /api/*
    if (!ct.toLowerCase().includes('application/json')) {
      return { ok: false, reason: 'non-json' };
    }
    const json = await res.json();
    return { ok: true, ...json };
  } catch {
    return { ok: false };
  } finally {
    window.clearTimeout(timer);
  }
}

export async function fetchRemoteDatabase() {
  return fetchJsonSafe(`${API_BASE}/data`, { method: 'GET' }, 2500);
}

export async function initRemoteDatabase(collections) {
  return fetchJsonSafe(
    `${API_BASE}/data/init`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ collections }),
    },
    3500
  );
}

export async function saveRemoteCollection(collectionName, data) {
  return fetchJsonSafe(
    `${API_BASE}/data/${collectionName}`,
    {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ data }),
    },
    3500
  );
}

export async function restoreRemoteDatabase(collections) {
  return fetchJsonSafe(
    `${API_BASE}/data/restore`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ collections }),
    },
    5000
  );
}

export async function checkServerHealth() {
  return fetchJsonSafe(`${API_BASE}/health`, { method: 'GET' }, 2500);
}
