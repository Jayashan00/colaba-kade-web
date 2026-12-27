// Prices are kept in rupees. A visitor can ask to see them in US dollars; the order is still charged in rupees.
let CUR = { code: 'LKR', rate: 300 };
export const setCurrency = (code, rate) => { CUR = { code: code === 'USD' ? 'USD' : 'LKR', rate: Number(rate) > 0 ? Number(rate) : CUR.rate }; };
export const currencyCode = () => CUR.code;
const usd = (n) => '$' + ((Number(n) || 0) / CUR.rate).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const lkr = (n) => 'Rs ' + Math.round(Number(n) || 0).toLocaleString('en-LK');
export const rs = (n) => (CUR.code === 'USD' ? usd(n) : lkr(n));
export const rs2 = (n) => (CUR.code === 'USD' ? usd(n) : 'Rs ' + (Number(n) || 0).toLocaleString('en-LK', { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
export const cls = (...a) => a.filter(Boolean).join(' ');
const D = (t) => new Date(t);
export const day = (t) => D(t).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
export const dayLong = (t) => D(t).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
export const time = (t) => D(t).toLocaleTimeString('en-GB', { hour: 'numeric', minute: '2-digit', hour12: true });
export const dateTime = (t) => `${D(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}, ${time(t)}`;
export const ago = (t, now = Date.now()) => { const s = Math.max(0, Math.round((now - t) / 1000)); if (s < 50) return 'just now'; const m = Math.round(s / 60); if (m < 60) return `${m} min ago`; const h = Math.round(m / 60); if (h < 24) return `${h} h ago`; return `${Math.round(h / 24)} d ago`; };
export const mmss = (ms) => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };
export const phoneOk = (p) => /^(?:\+?94|0)7\d{8}$/.test(String(p).replace(/[\s-]/g, ''));
export const normPhone = (p) => { const d = String(p).replace(/\D/g, ''); return d.startsWith('94') ? '0' + d.slice(2) : d; };
export const waLink = (number, text) => `https://wa.me/${String(number || '').replace(/\D/g, '')}?text=${encodeURIComponent(text)}`;
export async function sha256(text) { const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)); return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join(''); }
