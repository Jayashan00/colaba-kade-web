// Turns the demo catalogue into store records shaped like the POS data (product + one variant per size and colour).
import { CATEGORIES, PRODUCTS, kebab } from '@/data/catalogue.mjs';
import { etaFor } from './districts';

const STOCKS = [0, 2, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 22, 24, 25, 3, 12, 9, 14]; // mostly well stocked, a few low or sold out
function rng(seed) { let s = seed; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
function ean13(body) { let sum = 0; for (let i = 0; i < 12; i++) sum += Number(body[i]) * (i % 2 ? 3 : 1); return String((10 - (sum % 10)) % 10); }
const BASE = Date.UTC(2026, 11, 20);

export function buildProducts() {
  const r = rng(29); let seq = 0;
  return [...PRODUCTS.map((p, i) => {
    const sizes = p.sizes.length ? p.sizes : [''];
    const variants = [];
    p.colors.forEach((c) => sizes.forEach((s) => {
      seq += 1; const body = '20' + String(seq).padStart(10, '0');
      variants.push({ id: `${p.slug}.${kebab(c.name)}.${kebab(s) || 'one'}`, color: c.name, size: s, stock: STOCKS[Math.floor(r() * STOCKS.length)], barcode: body + ean13(body), sku: `${p.cat.slice(0, 3).toUpperCase()}-${String(seq).padStart(4, '0')}` });
    }));
    if (!variants.some((v) => v.stock > 2)) variants[0].stock = 7; // every demo product keeps something on the shelf
    return {
      id: p.id, slug: p.slug, code: p.ref, name: p.name, si: p.si, categoryId: p.cat, dept: p.dept, brand: p.brand, material: p.material, unit: p.unit,
      price: p.price, mrp: p.mrp, sizes: p.sizes, chart: p.chart, fit: p.fit, lenCm: p.fit === 'bottom' ? 104 : 94, desc: p.desc,
      // front/back/alt are the photographs; cut holds ready-made cut-outs for the 3D view (made on upload for the shop's own photos)
      colors: p.colors.map((c) => ({ name: c.name, hex: c.hex, front: c.front, back: c.back || '', alt: c.alt || '', cut: c.cut || null })),
      model3d: { enabled: p.colors.some((c) => c.cut?.front), mode: 'auto' }, variants, tags: p.tags || [], published: true, createdAt: BASE - ((i * 17) % PRODUCTS.length) * 36e5 * 31, sold: Math.floor(r() * 80) + 4,
    };
  }), giftProduct()];
}
export const GIFT_AMOUNTS = [1000, 2500, 5000, 10000];
export const GIFT_DESIGNS = [['Navy', '#16224f'], ['Purple', '#5b2a86'], ['Red', '#b3202a'], ['Green', '#0f6b46']];
export function giftProduct() {
  const variants = [];
  GIFT_DESIGNS.forEach(([name]) => GIFT_AMOUNTS.forEach((a) => variants.push({ id: `gift.${kebab(name)}.${a}`, color: name, size: 'Rs ' + a.toLocaleString('en-LK'), price: a, stock: 999, barcode: '', sku: 'GIFT-' + a })));
  return { id: 'p-gift-voucher', slug: 'gift-voucher', code: 'KK GIFT', name: 'Gift voucher', si: 'තෑගි වවුචරය', categoryId: 'gift', dept: 'gift', brand: 'Kolamba Kade', material: '', unit: 'pcs', price: GIFT_AMOUNTS[0], mrp: 0, sizes: GIFT_AMOUNTS.map((a) => 'Rs ' + a.toLocaleString('en-LK')), chart: '', fit: 'gift', desc: 'A Kolamba Kade gift voucher.',
    colors: GIFT_DESIGNS.map(([name, hex]) => ({ name, hex, front: `/gift/${kebab(name)}.webp`, back: '', alt: '', cut: null })), model3d: { enabled: false }, variants, tags: [], published: false, createdAt: BASE, sold: 0 };
}
export const SEED_CATEGORIES = CATEGORIES.map((c, i) => ({ ...c, order: i }));

export const SEED_OFFERS = [
  { id: 'of-week', name: 'This week only', type: 'percent', value: 20, scope: 'product', targets: ['p-rain-jacket', 'p-lace-midi-skirt', 'p-ladies-pullover-hoodie', 'p-full-length-leggings', 'p-cargo-trousers', 'p-wide-leg-trousers', 'p-day-backpack', 'p-floral-slip-dress'], active: true, weekly: true },
];
export const SEED_COUPONS = [
  { code: 'KADE500', type: 'amount', value: 500, minSpend: 7500, active: true, note: 'Rs 500 off orders over Rs 7,500' },
  { code: 'HELLO10', type: 'percent', value: 10, minSpend: 0, active: true, note: '10% off the whole bag' },
];

// Demo order history so the admin panel has something to show. Cleared in Admin → Settings.
const PEOPLE = [['Kamal Perera', '0771234501', 'Colombo', 'Nugegoda'], ['Nimali Fernando', '0712345602', 'Gampaha', 'Negombo'], ['Saman Kumara', '0763456703', 'Kandy', 'Peradeniya'], ['Dilini Jayasinghe', '0754567804', 'Colombo', 'Maharagama'], ['Ruwan Bandara', '0705678905', 'Kurunegala', 'Kurunegala'], ['Chathurika Silva', '0726789006', 'Kalutara', 'Panadura'], ['Mohamed Rizwan', '0777890107', 'Colombo', 'Dehiwala'], ['Priya Rajendran', '0718901208', 'Jaffna', 'Nallur'], ['Tharindu Wijesekara', '0769012309', 'Galle', 'Hikkaduwa'], ['Anoma Rathnayake', '0750123410', 'Matara', 'Weligama'], ['Fathima Nusra', '0714567814', 'Colombo', 'Wellawatte'], ['Kasun Herath', '0765678915', 'Gampaha', 'Kadawatha']];
export function seedOrders(products, settings, now = Date.now()) {
  const r = rng(73), pick = (a) => a[Math.floor(r() * a.length)];
  const orders = []; let no = 10400;
  const mk = (minsAgo, status, payment, who, extra = {}) => {
    const [name, phone, district, city] = who; const at = now - minsAgo * 60000;
    const n = 1 + Math.floor(r() * 3), items = [];
    for (let k = 0; k < n; k++) {
      const p = pick(products); const v = pick(p.variants); const c = p.colors.find((x) => x.name === v.color);
      if (items.some((i) => i.variantId === v.id)) continue;
      items.push({ productId: p.id, variantId: v.id, name: p.name, color: v.color, size: v.size, qty: 1, price: p.price, image: c.front, sku: v.sku, unit: p.unit });
    }
    const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
    const z = settings.delivery[district === 'Colombo' ? 'A' : ['Gampaha', 'Kalutara'].includes(district) ? 'B' : 'C'];
    const fee = subtotal >= settings.delivery.freeOver ? 0 : z.fee, total = subtotal + fee; no += 1;
    const done = status !== 'awaiting';
    const tl = [{ status: 'placed', at }];
    const order = ['confirmed', 'packing', 'ready', 'shipped', 'delivered'];
    if (done && status !== 'rejected') { let t = at + (4 + Math.floor(r() * 5)) * 60000; for (const s of order) { tl.push({ status: s, at: t }); if (s === status) break; t += (2 + r() * 14) * 36e5; } }
    orders.push({ id: 'KK-' + no, no, createdAt: at, userId: null, demo: true, customer: { name, phone, email: '', address: `No. ${8 + Math.floor(r() * 90)}, ${pick(['Temple Road', 'Station Road', 'Lake Drive', 'Galle Road', 'Kandy Road', 'School Lane'])}`, city, district, note: '' },
      method: 'delivery', items, subtotal, discount: 0, coupon: '', deliveryFee: fee, total, points: Math.floor(total / 100),
      payment: { method: payment, state: !done ? (payment === 'bank' ? 'review' : 'cod') : payment === 'bank' ? 'verified' : status === 'delivered' ? 'paid' : 'cod', slip: payment === 'bank' ? { sample: true, wrong: !!extra.wrong, ref: 'DB' + (100000 + Math.floor(r() * 899999)), at } : null, check: null },
      status, confirmBy: at + settings.confirmMinutes * 60000, timeline: tl, adminSeen: done, deliveryId: done ? 'KD' + (10000000 + Math.floor(r() * 89999999)) : '', courier: done ? 'Island Courier' : '', eta: done ? etaFor(settings, district, at) : null, ...extra });
  };
  const hist = [[13, 'delivered'], [13, 'delivered'], [12, 'delivered'], [11, 'delivered'], [11, 'delivered'], [10, 'delivered'], [9, 'delivered'], [9, 'delivered'], [8, 'delivered'], [7, 'delivered'], [7, 'delivered'], [6, 'delivered'], [6, 'delivered'], [5, 'delivered'], [5, 'delivered'], [4, 'delivered'], [4, 'delivered'], [3, 'delivered'], [3, 'shipped'], [2, 'delivered'], [2, 'shipped'], [2, 'shipped'], [1, 'ready'], [1, 'packing'], [1, 'shipped'], [0.4, 'packing'], [0.3, 'confirmed'], [0.2, 'confirmed']];
  hist.forEach(([days, st]) => mk(days * 1440 + Math.floor(r() * 500), st, r() < 0.45 ? 'bank' : 'cod', pick(PEOPLE)));
  mk(6, 'awaiting', 'cod', PEOPLE[9]);
  mk(3, 'awaiting', 'bank', PEOPLE[3]);
  return { orders: orders.sort((a, b) => b.createdAt - a.createdAt), lastNo: no };
}
