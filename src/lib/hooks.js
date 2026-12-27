'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useStore, priceOf, cartView } from './store';

export const useHydrated = () => useStore((s) => s.hydrated);
// 0 until the page has mounted, so server and browser render the same first frame
export function useNow(every = 1000) { const [n, setN] = useState(0); useEffect(() => { setN(Date.now()); const t = setInterval(() => setN(Date.now()), every); return () => clearInterval(t); }, [every]); return n; }
// the shop no longer changes its look by season; kept so older pages that ask for it get "none"
export const useSeason = () => null;
export const useSite = () => useStore((s) => s.site);
export function usePrice(p) { const offers = useStore((s) => s.offers); return useMemo(() => (p ? priceOf(p, offers) : { price: 0, was: 0, pct: 0 }), [p, offers]); }
export function useCart() {
  const cart = useStore((s) => s.cart), products = useStore((s) => s.products), offers = useStore((s) => s.offers), coupons = useStore((s) => s.coupons), coupon = useStore((s) => s.coupon), settings = useStore((s) => s.settings);
  const gift = useStore((s) => s.gift), giftCards = useStore((s) => s.giftCards), usePoints = useStore((s) => s.usePoints), users = useStore((s) => s.users), sessionUserId = useStore((s) => s.sessionUserId);
  return useMemo(() => cartView({ cart, products, offers, coupons, coupon, settings, gift, giftCards, usePoints, users, sessionUserId }), [cart, products, offers, coupons, coupon, settings, gift, giftCards, usePoints, users, sessionUserId]);
}
// true for a moment after `value` changes (used to flash live stock updates coming from the shop counter)
export function usePulse(value, ms = 2600) {
  const [on, setOn] = useState(false); const prev = useRef(value); const armed = useRef(false); const hydrated = useHydrated();
  useEffect(() => { if (!hydrated) return; const t = setTimeout(() => { armed.current = true; }, 800); return () => clearTimeout(t); }, [hydrated]);
  useEffect(() => { if (prev.current === value) return; prev.current = value; if (!armed.current) return; setOn(true); const t = setTimeout(() => setOn(false), ms); return () => clearTimeout(t); }, [value, ms]);
  return on;
}
export function useLockScroll(on) { useEffect(() => { if (!on) return; const p = document.body.style.overflow; document.body.style.overflow = 'hidden'; return () => { document.body.style.overflow = p; }; }, [on]); }
export function useEscape(on, fn) { useEffect(() => { if (!on) return; const k = (e) => e.key === 'Escape' && fn(); window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, [on, fn]); }
export function useInView(margin = '200px') { const ref = useRef(null); const [seen, setSeen] = useState(false); useEffect(() => { const el = ref.current; if (!el || seen) return; const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { rootMargin: margin }); io.observe(el); return () => io.disconnect(); }, [seen, margin]); return [ref, seen]; }
export const useMedia = (q) => { const [m, setM] = useState(false); useEffect(() => { const mq = window.matchMedia(q); const f = () => setM(mq.matches); f(); mq.addEventListener('change', f); return () => mq.removeEventListener('change', f); }, [q]); return m; };
