'use client';
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { set as idbSet, get as idbGet, del as idbDel } from 'idb-keyval';
import { buildProducts, SEED_CATEGORIES, SEED_OFFERS, SEED_COUPONS, seedOrders } from './seed';
import { DEFAULT_SETTINGS, DEMO_ADMIN } from '@/config/shop';
import { deliveryFee, etaFor } from './districts';
import { normPhone, sha256 } from './format';

// ─────────────────────────────────────────────────────────────────────────────
//  This preview keeps its data in the visitor's browser so it can run on Vercel without a server.
//  Every tab of the same browser shares it and updates live (place an order in one tab, the admin
//  tab rings). In the build phase the same actions call the shop's API instead; pages do not change.
// ─────────────────────────────────────────────────────────────────────────────
export const STORE_KEY = 'kk-store-v3';
// Nothing is written to the browser until the saved copy has been read back in (see Shell). Without this,
// the first state change on a fresh page load would overwrite the visitor's bag and orders with the defaults.
let storageReady = false;
export const markStorageReady = () => { storageReady = true; };
const guardedStorage = { getItem: (k) => localStorage.getItem(k), setItem: (k, v) => { if (!storageReady) return; try { localStorage.setItem(k, v); } catch { if (typeof window !== 'undefined') window.dispatchEvent(new Event('kk-storage-full')); } }, removeItem: (k) => localStorage.removeItem(k) };
export const uid = (p = '') => p + Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4);
export const slipKey = (orderId) => 'kk-slip:' + orderId;
export const loadSlip = (orderId) => idbGet(slipKey(orderId)).catch(() => null);

// ---- prices and offers
export function priceOf(p, offers, seasonId) {
  let best = p.price, offer = null;
  for (const o of offers || []) {
    if (!o.active || (o.season && o.season !== seasonId)) continue;
    if (o.scope === 'category' && !o.targets.includes(p.categoryId)) continue;
    if (o.scope === 'product' && !o.targets.includes(p.id)) continue;
    const v = o.type === 'percent' ? Math.round((p.price * (1 - o.value / 100)) / 10) * 10 : Math.max(0, p.price - o.value);
    if (v < best) { best = v; offer = o; }
  }
  const was = best < p.price ? p.price : p.mrp > p.price ? p.mrp : 0;
  return { price: best, was, pct: was ? Math.round((1 - best / was) * 100) : 0, offer };
}
export const totalStock = (p) => p.variants.reduce((s, v) => s + v.stock, 0);
export const variantOf = (p, color, size) => p.variants.find((v) => v.color === color && v.size === (size || ''));
export const colorOf = (p, name) => p.colors.find((c) => c.name === name) || p.colors[0];
export function couponValue(c, amount, seasonId) {
  if (!c || !c.active) return { off: 0, error: 'That code is not valid.' };
  if (c.season && c.season !== seasonId) return { off: 0, error: 'That code is not running right now.' };
  if (amount < (c.minSpend || 0)) return { off: 0, error: `That code needs a bag of Rs ${c.minSpend.toLocaleString()} or more.` };
  return { off: c.type === 'percent' ? Math.round((amount * c.value) / 100) : Math.min(amount, c.value), error: '' };
}
export function cartView(s, seasonId) {
  const lines = s.cart.map((l) => { const product = s.products.find((p) => p.id === l.productId); const variant = product?.variants.find((v) => v.id === l.variantId); if (!product || !variant) return null; const pr = priceOf(product, s.offers, seasonId); return { ...l, product, variant, unit: pr.price, was: pr.was, total: Math.round(pr.price * l.qty), color: colorOf(product, variant.color) }; }).filter(Boolean);
  const subtotal = lines.reduce((a, l) => a + l.total, 0);
  const saved = lines.reduce((a, l) => a + (l.was ? Math.round((l.was - l.unit) * l.qty) : 0), 0);
  const coupon = s.coupon ? s.coupons.find((c) => c.code === s.coupon) : null;
  const cv = coupon ? couponValue(coupon, subtotal, seasonId) : { off: 0, error: '' };
  const count = lines.reduce((a, l) => a + (l.product.unit === 'm' ? 1 : l.qty), 0);
  return { lines, subtotal, saved, coupon: cv.off ? coupon : null, couponError: coupon ? cv.error : '', discount: cv.off, count, afterDiscount: subtotal - cv.off, points: s.settings.loyalty.enabled ? Math.floor((subtotal - cv.off) / s.settings.loyalty.rsPerPoint) : 0 };
}
const moveStock = (products, items, sign) => products.map((p) => { const mine = items.filter((i) => i.productId === p.id); if (!mine.length) return p; return { ...p, sold: Math.max(0, (p.sold || 0) - sign * mine.reduce((a, i) => a + Math.ceil(i.qty), 0)), variants: p.variants.map((v) => { const it = mine.find((i) => i.variantId === v.id); return it ? { ...v, stock: Math.max(0, v.stock + sign * it.qty) } : v; }) }; });
const stamp = (o, status, note = '') => ({ ...o, status, timeline: [...o.timeline, { status, at: Date.now(), note }] });

const initial = () => ({
  // shop data (shared by every tab)
  products: buildProducts(), categories: SEED_CATEGORIES, orders: [], users: [], offers: SEED_OFFERS, coupons: SEED_COUPONS,
  season: { mode: 'auto', manual: 'christmas', overrides: {} }, settings: DEFAULT_SETTINGS, posLog: [], posLast: 0, orderNo: 10430, seeded: false,
  // this visitor
  cart: [], coupon: '', wishlist: [], sessionUserId: null, adminIn: false, myOrders: [], fit: null, recent: [], popupSeen: {},
});

export const useStore = create(persist((set, get) => ({
  ...initial(),
  // not saved
  hydrated: false, cartOpen: false, searchOpen: false, auth: { open: false, mode: 'in' }, toasts: [], guideOpen: false, quick: null, menuOpen: false,

  toast: (msg, kind = 'ok') => { const id = uid('t'); set((s) => ({ toasts: [...s.toasts.slice(-2), { id, msg, kind }] })); setTimeout(() => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })), kind === 'err' ? 5200 : 3200); },
  ui: (patch) => set(patch),
  openAuth: (mode = 'in') => set({ auth: { open: true, mode } }),
  closeAuth: () => set((s) => ({ auth: { ...s.auth, open: false } })),

  // ---- demo data
  seedDemo: () => { const s = get(); if (s.seeded) return; const d = seedOrders(s.products, s.settings); set({ orders: [...s.orders, ...d.orders], orderNo: Math.max(s.orderNo, d.lastNo), seeded: true }); },
  clearDemoOrders: () => set((s) => ({ orders: s.orders.filter((o) => !o.demo) })),
  resetDemo: () => { set({ ...initial() }); get().seedDemo(); },

  // ---- bag
  addToCart: (productId, variantId, qty = 1) => {
    const s = get(); const p = s.products.find((x) => x.id === productId); const v = p?.variants.find((x) => x.id === variantId);
    if (!v) return false;
    const have = s.cart.find((l) => l.variantId === variantId)?.qty || 0;
    if (v.stock <= have) { s.toast(v.stock ? `Only ${v.stock} left, and they are already in your bag.` : 'That one has just sold out.', 'err'); return false; }
    const q = Math.min(v.stock, have + qty);
    set({ cart: have ? s.cart.map((l) => (l.variantId === variantId ? { ...l, qty: q } : l)) : [...s.cart, { productId, variantId, qty: q }] });
    return true;
  },
  setQty: (variantId, qty) => set((s) => ({ cart: s.cart.map((l) => { if (l.variantId !== variantId) return l; const v = s.products.find((p) => p.id === l.productId)?.variants.find((x) => x.id === variantId); return { ...l, qty: Math.max(v && s.products.find((p) => p.id === l.productId).unit === 'm' ? 0.5 : 1, Math.min(v?.stock ?? qty, qty)) }; }) })),
  removeLine: (variantId) => set((s) => ({ cart: s.cart.filter((l) => l.variantId !== variantId) })),
  setCoupon: (code) => set({ coupon: (code || '').trim().toUpperCase() }),
  toggleWish: (id) => set((s) => ({ wishlist: s.wishlist.includes(id) ? s.wishlist.filter((x) => x !== id) : [id, ...s.wishlist] })),
  seen: (id) => set((s) => (s.recent[0] === id ? s : { recent: [id, ...s.recent.filter((x) => x !== id)].slice(0, 8) })),
  setFit: (fit) => set({ fit }),

  // ---- customer accounts (demo: kept in this browser)
  register: async ({ name, phone, email, password }) => {
    const ph = normPhone(phone); const s = get();
    if (s.users.some((u) => u.phone === ph)) return { error: 'There is already an account with this number. Sign in instead.' };
    const user = { id: uid('u-'), name, phone: ph, email: email || '', pass: await sha256(ph + ':' + password), createdAt: Date.now(), points: 0 };
    set({ users: [...s.users, user], sessionUserId: user.id }); return { user };
  },
  login: async (phone, password) => {
    const ph = normPhone(phone); const u = get().users.find((x) => x.phone === ph);
    if (!u || u.pass !== (await sha256(ph + ':' + password))) return { error: 'That number and password do not match.' };
    set({ sessionUserId: u.id }); return { user: u };
  },
  logout: () => set({ sessionUserId: null }),
  updateUser: (patch) => set((s) => ({ users: s.users.map((u) => (u.id === s.sessionUserId ? { ...u, ...patch } : u)) })),

  // ---- placing an order
  placeOrder: async ({ customer, method, payment, password, slip, seasonId }) => {
    let s = get(); const view = cartView(s, seasonId);
    if (!view.lines.length) throw new Error('Your bag is empty.');
    for (const l of view.lines) if (l.variant.stock < l.qty) throw new Error(`${l.product.name} ${[l.variant.color, l.variant.size].filter(Boolean).join(', ')}: only ${l.variant.stock} left. Change the quantity and try again.`);
    const phone = normPhone(customer.phone); const now = Date.now();
    let users = s.users, userId = s.sessionUserId, signIn = false, created = false;
    if (!userId) {
      const ex = users.find((u) => u.phone === phone);
      if (ex) userId = ex.id;
      else if (password) { const u = { id: uid('u-'), name: customer.name, phone, email: customer.email || '', pass: await sha256(phone + ':' + password), createdAt: now, points: 0, address: { address: customer.address, city: customer.city, district: customer.district } }; users = [...users, u]; userId = u.id; signIn = true; created = true; }
    }
    s = get(); const no = s.orderNo + 1, id = 'KK-' + no;
    const fee = deliveryFee(s.settings, customer.district, method, view.afterDiscount);
    if (slip?.dataUrl) await idbSet(slipKey(id), slip.dataUrl).catch(() => {});
    const order = {
      id, no, createdAt: now, userId, customer: { ...customer, phone }, method,
      items: view.lines.map((l) => ({ productId: l.productId, variantId: l.variantId, name: l.product.name, color: l.variant.color, size: l.variant.size, qty: l.qty, price: l.unit, image: l.color.front, sku: l.variant.sku, unit: l.product.unit })),
      subtotal: view.subtotal, discount: view.discount, coupon: view.coupon?.code || '', deliveryFee: fee, total: view.afterDiscount + fee, points: view.points,
      payment: { method: payment, state: payment === 'bank' ? 'review' : 'cod', slip: slip ? { hash: slip.hash || '', w: slip.w, h: slip.h, at: now, sample: !!slip.sample, wrong: !!slip.wrong, ref: slip.ref || '' } : null, check: null },
      status: 'awaiting', confirmBy: now + s.settings.confirmMinutes * 60000, timeline: [{ status: 'placed', at: now }], adminSeen: false, deliveryId: '', courier: '', eta: null,
    };
    set({ orders: [order, ...s.orders], products: moveStock(s.products, order.items, -1), users, sessionUserId: signIn ? userId : s.sessionUserId, cart: [], coupon: '', orderNo: no, myOrders: [id, ...s.myOrders] });
    return { order, created };
  },
  resubmitSlip: async (id, slip) => {
    if (slip?.dataUrl) await idbSet(slipKey(id), slip.dataUrl).catch(() => {});
    const now = Date.now();
    set((s) => ({ products: moveStock(s.products, s.orders.find((o) => o.id === id)?.items || [], -1), orders: s.orders.map((o) => (o.id === id ? { ...stamp(o, 'awaiting', 'New slip sent'), adminSeen: false, confirmBy: now + s.settings.confirmMinutes * 60000, payment: { ...o.payment, state: 'review', reason: '', check: null, slip: { hash: slip.hash || '', w: slip.w, h: slip.h, at: now, sample: !!slip.sample, wrong: !!slip.wrong, ref: slip.ref || '' } } } : o)) }));
  },

  // ---- admin
  adminLogin: (email, password) => {
    const ok = email.trim().toLowerCase() === DEMO_ADMIN.email && password === DEMO_ADMIN.password; if (!ok) return false;
    const now = Date.now();
    set((s) => ({ adminIn: true, orders: s.orders.map((o, i) => { if (!(o.demo && o.status === 'awaiting' && !o.adminSeen && !o.payment.check)) return o; const at = now - (o.payment.method === 'bank' ? 3 : 6) * 60000; return { ...o, createdAt: at, confirmBy: at + s.settings.confirmMinutes * 60000, timeline: [{ status: 'placed', at }], payment: { ...o.payment, slip: o.payment.slip ? { ...o.payment.slip, at } : null } }; }) }));
    return true;
  },
  adminLogout: () => set({ adminIn: false }),
  markSeen: (id) => set((s) => ({ orders: s.orders.map((o) => (o.id === id || id === '*' ? { ...o, adminSeen: true } : o)) })),
  patchOrder: (id, patch) => set((s) => ({ orders: s.orders.map((o) => (o.id === id ? { ...o, ...patch } : o)) })),
  setSlipCheck: (id, check) => set((s) => ({ orders: s.orders.map((o) => (o.id === id ? { ...o, payment: { ...o.payment, check } } : o)) })),
  confirmOrder: (id, note = '') => set((s) => ({ orders: s.orders.map((o) => { if (o.id !== id || o.status !== 'awaiting') return o; const eta = o.method === 'pickup' ? null : etaFor(s.settings, o.customer.district); return { ...stamp(o, 'confirmed', note), adminSeen: true, eta, deliveryId: o.deliveryId || (o.method === 'pickup' ? '' : 'KD' + String(Math.floor(10000000 + Math.random() * 89999999))), courier: o.courier || (o.method === 'pickup' ? '' : 'Island Courier'), payment: { ...o.payment, state: o.payment.method === 'bank' ? 'verified' : 'cod' } }; }) })),
  rejectPayment: (id, reason) => set((s) => { const o = s.orders.find((x) => x.id === id); if (!o || o.status !== 'awaiting') return s; return { products: moveStock(s.products, o.items, 1), orders: s.orders.map((x) => (x.id === id ? { ...stamp(x, 'rejected', reason), adminSeen: true, payment: { ...x.payment, state: 'rejected', reason } } : x)) }; }),
  advanceOrder: (id, status) => set((s) => { const o = s.orders.find((x) => x.id === id); if (!o) return s; const paid = status === 'delivered' && o.payment.method === 'cod'; return { users: status === 'delivered' && o.userId ? s.users.map((u) => (u.id === o.userId ? { ...u, points: (u.points || 0) + (o.points || 0) } : u)) : s.users, orders: s.orders.map((x) => (x.id === id ? { ...stamp(x, status), payment: paid ? { ...x.payment, state: 'paid' } : x.payment } : x)) }; }),
  cancelOrder: (id, reason = '') => set((s) => { const o = s.orders.find((x) => x.id === id); if (!o || ['cancelled', 'delivered'].includes(o.status)) return s; return { products: o.status === 'rejected' ? s.products : moveStock(s.products, o.items, 1), orders: s.orders.map((x) => (x.id === id ? { ...stamp(x, 'cancelled', reason), adminSeen: true } : x)) }; }),
  deleteOrder: (id) => { idbDel(slipKey(id)).catch(() => {}); set((s) => ({ orders: s.orders.filter((o) => o.id !== id) })); },

  saveProduct: (p) => set((s) => ({ products: s.products.some((x) => x.id === p.id) ? s.products.map((x) => (x.id === p.id ? p : x)) : [p, ...s.products] })),
  patchProduct: (id, patch) => set((s) => ({ products: s.products.map((p) => (p.id === id ? { ...p, ...patch } : p)) })),
  setStock: (productId, variantId, stock) => set((s) => ({ products: s.products.map((p) => (p.id === productId ? { ...p, variants: p.variants.map((v) => (v.id === variantId ? { ...v, stock: Math.max(0, Number(stock) || 0) } : v)) } : p)) })),
  deleteProduct: (id) => set((s) => ({ products: s.products.filter((p) => p.id !== id) })),
  saveOffer: (o) => set((s) => ({ offers: s.offers.some((x) => x.id === o.id) ? s.offers.map((x) => (x.id === o.id ? o : x)) : [...s.offers, o] })),
  deleteOffer: (id) => set((s) => ({ offers: s.offers.filter((o) => o.id !== id) })),
  saveCoupon: (c, oldCode) => set((s) => ({ coupons: s.coupons.some((x) => x.code === (oldCode || c.code)) ? s.coupons.map((x) => (x.code === (oldCode || c.code) ? c : x)) : [...s.coupons, c] })),
  deleteCoupon: (code) => set((s) => ({ coupons: s.coupons.filter((c) => c.code !== code) })),
  setSeason: (patch) => set((s) => ({ season: { ...s.season, ...patch } })),
  setSeasonOverride: (id, patch) => set((s) => ({ season: { ...s.season, overrides: { ...s.season.overrides, [id]: { ...(s.season.overrides[id] || {}), ...patch } } } })),
  setSettings: (patch) => set((s) => ({ settings: { ...s.settings, ...patch } })),

  // ---- POS link. In this preview the counter feed is simulated; see Admin → POS link.
  posEvent: (kind = 'sale') => {
    const s = get(); const pool = [];
    s.products.forEach((p) => p.published && p.unit === 'pcs' && p.variants.forEach((v) => { if (kind === 'sale' ? v.stock > 1 : v.stock < 4) pool.push([p, v]); }));
    if (!pool.length) return null;
    const [p, v] = pool[Math.floor(Math.random() * pool.length)]; const qty = kind === 'sale' ? 1 : 6 + Math.floor(Math.random() * 7);
    const entry = { id: uid('e'), at: Date.now(), kind, text: `${p.name}${[v.color, v.size].filter(Boolean).length ? ' · ' + [v.color, v.size].filter(Boolean).join(' / ') : ''}`, qty, left: kind === 'sale' ? v.stock - 1 : v.stock + qty, productId: p.id, variantId: v.id, bill: kind === 'sale' ? 'T1-' + String(4200 + s.posLog.length).padStart(6, '0') : 'GRN-' + String(310 + s.posLog.length) };
    set({ posLast: Date.now(), posLog: [entry, ...s.posLog].slice(0, 40), products: s.products.map((x) => (x.id === p.id ? { ...x, variants: x.variants.map((y) => (y.id === v.id ? { ...y, stock: entry.left } : y)) } : x)) });
    return entry;
  },
}), {
  name: STORE_KEY, version: 1, skipHydration: true, storage: createJSONStorage(() => guardedStorage),
  partialize: ({ hydrated, cartOpen, searchOpen, auth, toasts, guideOpen, quick, menuOpen, ...keep }) => Object.fromEntries(Object.entries(keep).filter(([, v]) => typeof v !== 'function')),
  merge: (saved, current) => ({ ...current, ...(saved || {}), settings: { ...current.settings, ...(saved?.settings || {}), shop: { ...current.settings.shop, ...(saved?.settings?.shop || {}) }, delivery: { ...current.settings.delivery, ...(saved?.settings?.delivery || {}) } } }),
}));

export const useUser = () => useStore((s) => s.users.find((u) => u.id === s.sessionUserId) || null);
