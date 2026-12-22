// Shared local analytics, inventory & enquiry storage helpers (pure Vanilla JavaScript)
// Used by both the public catalogue (index.html) and the private owner portal (/dashboard/).
import { PRODUCTS } from './data.js';

export const STORAGE_KEYS = {
  analytics: 'sai_dashboard_analytics_v1',
  enquiries: 'sai_dashboard_enquiries_v1',
  inventory: 'sai_inventory_products_v1',
  sessionVisit: 'sai_session_visit_logged_v1',
  ownerAuth: 'sai_owner_auth_v1',
  ownerSession: 'sai_owner_session_v1',
};

export const STATUS_OPTIONS = ['New', 'Contacted', 'Quoted', 'Closed'];
export const STOCK_STATUS_OPTIONS = ['In Stock', 'Low Stock', 'Out of Stock'];

export function getDateKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getTodayKey() {
  return getDateKey(new Date());
}

export function getRecentDays(count = 7) {
  const days = [];
  const now = new Date();
  for (let i = count - 1; i >= 0; i--) {
    const dt = new Date(now);
    dt.setDate(now.getDate() - i);
    const label = dt.toLocaleDateString('en-IN', {
      weekday: count <= 7 ? 'short' : undefined,
      day: 'numeric',
      month: count > 7 ? 'short' : undefined,
    });
    days.push({
      key: getDateKey(dt),
      label,
      fullLabel: dt.toLocaleDateString('en-IN', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
      isToday: i === 0,
    });
  }
  return days;
}

export function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/* ---------- Analytics & Enquiries ---------- */
export function defaultAnalytics() {
  return {
    totalVisits: 0,
    dailyVisits: {},
    productViews: 0,
    productViewCounts: {},
    whatsappClicks: 0,
    categoryClicks: {},
    recentVisits: [],
  };
}

export function readAnalytics() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.analytics);
    if (!raw) return defaultAnalytics();
    const parsed = JSON.parse(raw);
    return {
      totalVisits: Number(parsed.totalVisits) || 0,
      dailyVisits: parsed.dailyVisits && typeof parsed.dailyVisits === 'object' ? parsed.dailyVisits : {},
      productViews: Number(parsed.productViews) || 0,
      productViewCounts:
        parsed.productViewCounts && typeof parsed.productViewCounts === 'object' ? parsed.productViewCounts : {},
      whatsappClicks: Number(parsed.whatsappClicks) || 0,
      categoryClicks: parsed.categoryClicks && typeof parsed.categoryClicks === 'object' ? parsed.categoryClicks : {},
      recentVisits: Array.isArray(parsed.recentVisits) ? parsed.recentVisits : [],
    };
  } catch {
    return defaultAnalytics();
  }
}

export function saveAnalytics(analytics) {
  try {
    localStorage.setItem(STORAGE_KEYS.analytics, JSON.stringify(analytics));
  } catch {
    // Storage quota or restricted mode
  }
}

export function readEnquiries() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.enquiries);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveEnquiries(list) {
  try {
    localStorage.setItem(STORAGE_KEYS.enquiries, JSON.stringify(list));
  } catch {
    // Storage quota or restricted mode
  }
}

function detectDeviceLabel() {
  const w = window.innerWidth || 0;
  if (w > 0 && w < 640) return 'Mobile';
  if (w >= 640 && w < 1024) return 'Tablet';
  return 'Desktop';
}

export function trackPageVisit() {
  try {
    if (sessionStorage.getItem(STORAGE_KEYS.sessionVisit) === '1') return;
    sessionStorage.setItem(STORAGE_KEYS.sessionVisit, '1');
  } catch {
    // sessionStorage unavailable; still record visit once per boot
  }

  const data = readAnalytics();
  const today = getTodayKey();
  data.totalVisits += 1;
  data.dailyVisits[today] = (Number(data.dailyVisits[today]) || 0) + 1;

  let referrer = 'Direct';
  try {
    if (document.referrer) {
      const refUrl = new URL(document.referrer);
      referrer = refUrl.hostname === window.location.hostname ? 'Internal' : refUrl.hostname;
    }
  } catch {
    referrer = 'Direct';
  }

  data.recentVisits.unshift({
    at: new Date().toISOString(),
    device: detectDeviceLabel(),
    source: referrer,
    page: window.location.hash || '#home',
  });
  if (data.recentVisits.length > 40) {
    data.recentVisits = data.recentVisits.slice(0, 40);
  }
  saveAnalytics(data);
}

export function trackCategoryClick(categoryName) {
  if (!categoryName || categoryName === 'All') return;
  const data = readAnalytics();
  data.categoryClicks[categoryName] = (Number(data.categoryClicks[categoryName]) || 0) + 1;
  saveAnalytics(data);
}

export function trackProductView(productLabel = '') {
  const data = readAnalytics();
  data.productViews += 1;
  if (productLabel) {
    data.productViewCounts[productLabel] = (Number(data.productViewCounts[productLabel]) || 0) + 1;
  }
  saveAnalytics(data);
}

export function trackWhatsAppClick() {
  const data = readAnalytics();
  data.whatsappClicks += 1;
  saveAnalytics(data);
}

export function recordEnquiry(enquiry, source = 'Website Form') {
  const list = readEnquiries();
  const entry = {
    id: `ENQ-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`,
    createdAt: new Date().toISOString(),
    name: String(enquiry.name || '').trim(),
    company: String(enquiry.company || '').trim(),
    mobile: String(enquiry.mobile || '').trim(),
    city: String(enquiry.city || '').trim(),
    product: String(enquiry.product || '').trim(),
    quantity: String(enquiry.quantity || '').trim(),
    message: String(enquiry.message || '').trim(),
    source,
    status: 'New',
    notes: '',
  };
  list.unshift(entry);
  saveEnquiries(list);
  return entry;
}

/* ---------- Live Inventory & Product Catalogue Management ---------- */
export function deriveStockStatus(item) {
  const hasQty = item.stockQty !== null && item.stockQty !== undefined && item.stockQty !== '' && Number.isFinite(Number(item.stockQty));
  if (hasQty) {
    const qty = Math.max(0, Number(item.stockQty));
    const min = Number.isFinite(Number(item.minStock)) ? Math.max(0, Number(item.minStock)) : 10;
    if (qty === 0) return 'Out of Stock';
    if (qty <= min) return 'Low Stock';
    return 'In Stock';
  }
  return STOCK_STATUS_OPTIONS.includes(item.stockStatus) ? item.stockStatus : 'In Stock';
}

export function normalizeProduct(raw) {
  const hasQty =
    raw.stockQty !== null && raw.stockQty !== undefined && raw.stockQty !== '' && Number.isFinite(Number(raw.stockQty));
  const stockQty = hasQty ? Math.max(0, Math.floor(Number(raw.stockQty))) : null;
  const minStock =
    raw.minStock !== null && raw.minStock !== undefined && raw.minStock !== '' && Number.isFinite(Number(raw.minStock))
      ? Math.max(0, Math.floor(Number(raw.minStock)))
      : 10;

  const specs = Array.isArray(raw.specs)
    ? raw.specs
        .map((s) => ({
          label: String(s?.label || '').trim(),
          value: String(s?.value || '').trim(),
        }))
        .filter((s) => s.label && s.value)
    : [];

  const base = {
    id: String(raw.id || `prod-${Date.now()}-${Math.floor(Math.random() * 999)}`).trim(),
    code: String(raw.code || '').trim(),
    name: String(raw.name || '').trim(),
    category: String(raw.category || 'Wiring Harnesses').trim(),
    image: String(raw.image || '/assets/aistudio/WhatsApp_Image_2026-12-22_at_10.58.54_AM_1c6b84fa.jpeg').trim(),
    imageFit: raw.imageFit === 'contain' ? 'contain' : 'cover',
    imageBg: String(raw.imageBg || 'bg-[#F4F6FB]').trim(),
    imagePosition: String(raw.imagePosition || '').trim(),
    alt: String(raw.alt || raw.name || 'Automotive electrical component').trim(),
    description: String(raw.description || '').trim(),
    specs,
    stockQty,
    minStock,
    unit: String(raw.unit || 'pcs').trim() || 'pcs',
    stockStatus: STOCK_STATUS_OPTIONS.includes(raw.stockStatus) ? raw.stockStatus : 'In Stock',
    visible: raw.visible !== false,
    updatedAt: raw.updatedAt || new Date().toISOString(),
  };

  base.stockStatus = deriveStockStatus(base);
  return base;
}

export function getDefaultInventory() {
  return PRODUCTS.map((p) =>
    normalizeProduct({
      ...p,
      stockQty: null, // Owner enters real stock counts — zero invented stock numbers
      minStock: 10,
      unit: 'pcs',
      stockStatus: 'In Stock',
      visible: true,
    })
  );
}

export function readInventoryProducts() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.inventory);
    if (!raw) return getDefaultInventory();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return getDefaultInventory();
    return parsed.map(normalizeProduct);
  } catch {
    return getDefaultInventory();
  }
}

export function saveInventoryProducts(list) {
  const normalized = Array.isArray(list) ? list.map(normalizeProduct) : [];
  try {
    localStorage.setItem(STORAGE_KEYS.inventory, JSON.stringify(normalized));
    return { ok: true, items: normalized };
  } catch {
    return {
      ok: false,
      error: 'Browser storage limit reached. Try using a smaller photo or an image URL.',
    };
  }
}

export function getActiveProducts() {
  return readInventoryProducts().filter((p) => p.visible !== false);
}

export function upsertInventoryProduct(productData) {
  const list = readInventoryProducts();
  const normalized = normalizeProduct({
    ...productData,
    updatedAt: new Date().toISOString(),
  });
  const idx = list.findIndex((p) => p.id === normalized.id);
  if (idx >= 0) {
    list[idx] = normalized;
  } else {
    list.unshift(normalized);
  }
  const result = saveInventoryProducts(list);
  return result.ok ? { ok: true, product: normalized } : result;
}

export function deleteInventoryProduct(id) {
  const list = readInventoryProducts().filter((p) => p.id !== id);
  return saveInventoryProducts(list);
}

export function adjustProductStock(id, deltaOrValue, isAbsolute = false) {
  const list = readInventoryProducts();
  const idx = list.findIndex((p) => p.id === id);
  if (idx < 0) return { ok: false, error: 'Product not found.' };
  const current = list[idx];
  const baseQty = current.stockQty === null ? 0 : current.stockQty;
  const nextQty = isAbsolute
    ? deltaOrValue === '' || deltaOrValue === null
      ? null
      : Math.max(0, Math.floor(Number(deltaOrValue) || 0))
    : Math.max(0, baseQty + Number(deltaOrValue));

  list[idx] = normalizeProduct({
    ...current,
    stockQty: nextQty,
    updatedAt: new Date().toISOString(),
  });
  const res = saveInventoryProducts(list);
  return res.ok ? { ok: true, product: list[idx] } : res;
}

export function toggleProductVisibility(id) {
  const list = readInventoryProducts();
  const idx = list.findIndex((p) => p.id === id);
  if (idx < 0) return { ok: false, error: 'Product not found.' };
  list[idx] = normalizeProduct({
    ...list[idx],
    visible: list[idx].visible === false,
    updatedAt: new Date().toISOString(),
  });
  const res = saveInventoryProducts(list);
  return res.ok ? { ok: true, product: list[idx] } : res;
}

export function resetInventoryToDefaults() {
  try {
    localStorage.removeItem(STORAGE_KEYS.inventory);
  } catch {
    // ignore
  }
  return getDefaultInventory();
}

export function compressImageFile(file, maxDimension = 860, quality = 0.78) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith('image/')) {
      reject(new Error('Please choose a valid image file (JPG, PNG, or WebP).'));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Image format is not supported by this browser.'));
      img.onload = () => {
        const ratio = Math.min(1, maxDimension / Math.max(img.width || 1, img.height || 1));
        const width = Math.max(1, Math.round(img.width * ratio));
        const height = Math.max(1, Math.round(img.height * ratio));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        try {
          resolve(canvas.toDataURL('image/jpeg', quality));
        } catch {
          reject(new Error('Could not process this image.'));
        }
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

/* ---------- Client-side owner access helpers (Web Crypto SHA-256 + random salt) ---------- */
export function readOwnerAuth() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.ownerAuth);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !parsed.hash || !parsed.salt) return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function hashPasscode(passcode, salt) {
  const encoder = new TextEncoder();
  const data = encoder.encode(`${salt}:${passcode}`);
  if (window.crypto?.subtle) {
    const buffer = await window.crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(buffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  let h1 = 0xdeadbeef ^ data.length;
  let h2 = 0x41c6ce57 ^ data.length;
  for (let i = 0; i < data.length; i++) {
    const ch = data[i];
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (h2 >>> 0).toString(16).padStart(8, '0') + (h1 >>> 0).toString(16).padStart(8, '0');
}

export function generateSalt() {
  const bytes = new Uint8Array(16);
  if (window.crypto?.getRandomValues) {
    window.crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
  }
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function saveOwnerCredentials(ownerName, passcode) {
  const salt = generateSalt();
  const hash = await hashPasscode(passcode, salt);
  const record = {
    ownerName: String(ownerName || 'Owner').trim() || 'Owner',
    salt,
    hash,
    updatedAt: new Date().toISOString(),
  };
  localStorage.setItem(STORAGE_KEYS.ownerAuth, JSON.stringify(record));
  return record;
}

export async function verifyOwnerPasscode(passcode) {
  const auth = readOwnerAuth();
  if (!auth) return false;
  const candidate = await hashPasscode(passcode, auth.salt);
  return candidate === auth.hash;
}

export function isOwnerSessionActive() {
  try {
    return sessionStorage.getItem(STORAGE_KEYS.ownerSession) === '1';
  } catch {
    return false;
  }
}

export function setOwnerSessionActive(active) {
  try {
    if (active) {
      sessionStorage.setItem(STORAGE_KEYS.ownerSession, '1');
    } else {
      sessionStorage.removeItem(STORAGE_KEYS.ownerSession);
    }
  } catch {
    // ignore storage errors
  }
}
