'use client';
// What a season adds on top of the shop. Nothing here is drawn by hand:
//   the picture in the welcome offer  → a real photograph (public/season, or the shop's own upload)
//   falling snow, floating lights     → the react-snowfall library
//   fireworks                         → the fireworks-js library
//   confetti                          → the canvas-confetti library
// Each part can be switched off in Admin → Seasons and offers.
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Copy, Check, X } from 'lucide-react';
import { useStore } from '@/lib/store';
import { useSeason, useHydrated, useLockScroll, useEscape, useMedia } from '@/lib/hooks';

const Snowfall = dynamic(() => import('react-snowfall'), { ssr: false });
const Fireworks = dynamic(() => import('@fireworks-js/react').then((m) => m.Fireworks), { ssr: false });

const calm = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const LAYER = { position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', zIndex: 55, pointerEvents: 'none' };

function Snow({ lights = false }) {
  const small = useMedia('(max-width: 640px)'); const [ok, setOk] = useState(false);
  useEffect(() => { setOk(!calm()); }, []);
  if (!ok) return null;
  return lights
    ? <Snowfall color="#f2b93b" snowflakeCount={small ? 14 : 34} radius={[1.2, 3.6]} speed={[0.15, 0.6]} wind={[-0.3, 0.3]} opacity={[0.35, 0.9]} style={LAYER} />
    : <Snowfall color="#cfdcec" snowflakeCount={small ? 30 : 80} radius={[1, 4]} speed={[0.4, 1.8]} wind={[-0.4, 1.2]} opacity={[0.5, 1]} style={LAYER} />;
}
function Sky() {
  const [ok, setOk] = useState(false); useEffect(() => { setOk(!calm()); }, []);
  if (!ok) return null;
  return <Fireworks options={{ intensity: 12, opacity: 0.5, particles: 60, explosion: 6, traceSpeed: 5, acceleration: 1.03, rocketsPoint: { min: 15, max: 85 }, delay: { min: 55, max: 110 }, lineWidth: { explosion: { min: 1, max: 3 }, trace: { min: 1, max: 2 } }, brightness: { min: 45, max: 65 } }} style={{ ...LAYER, width: '100%', height: '100%', background: 'transparent' }} />;
}
// a burst from each side when the page opens, then a small one now and then
function Confetti({ colors }) {
  useEffect(() => {
    if (calm()) return; let stop = false, timer;
    import('canvas-confetti').then(({ default: confetti }) => {
      const shot = (n) => { if (stop || document.hidden) return; const o = { particleCount: n, spread: 62, startVelocity: 46, ticks: 220, zIndex: 55, colors, disableForReducedMotion: true }; confetti({ ...o, angle: 60, origin: { x: 0, y: 0.72 } }); confetti({ ...o, angle: 120, origin: { x: 1, y: 0.72 } }); };
      setTimeout(() => shot(70), 900); timer = setInterval(() => shot(26), 22000);
    });
    return () => { stop = true; clearInterval(timer); };
  }, [colors]);
  return null;
}
const CONFETTI = { valentine: ['#e0245e', '#ff8fab', '#ffffff', '#b5179e'], megasale: ['#d7262e', '#111111', '#ffd24a', '#ffffff'] };

// ---------- the welcome offer ----------
const EVERYDAY = { id: 'everyday', photo: '/banners/welcome.webp', focus: '50% 20%', greet: 'Welcome to Kolamba Kade', local: 'ආයුබෝවන්', popup: { title: 'Rs 500 off your first big shop', body: 'Spend Rs 7,500 or more and this code takes Rs 500 off. It works with cash on delivery too.', code: 'KADE500', href: '/shop' } };
export function OfferPopup({ season, open, onClose }) {
  const s = season || EVERYDAY; const setCoupon = useStore((x) => x.setCoupon); const toast = useStore((x) => x.toast);
  const [copied, setCopied] = useState(false);
  useLockScroll(open); useEscape(open, onClose);
  const use = () => { setCoupon(s.popup.code); navigator.clipboard?.writeText(s.popup.code).catch(() => {}); setCopied(true); toast(`Code ${s.popup.code} is in your bag`); setTimeout(() => { setCopied(false); onClose(); }, 800); };
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[85] flex items-center justify-center p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-black/60" onClick={onClose} />
          <motion.div role="dialog" aria-modal="true" aria-label={s.popup.title} initial={{ scale: 0.92, y: 24, opacity: 0 }} animate={{ scale: 1, y: 0, opacity: 1 }} exit={{ scale: 0.96, opacity: 0 }} transition={{ type: 'spring', stiffness: 280, damping: 26 }}
            className="relative grid w-full max-w-[720px] overflow-hidden rounded-md bg-paper shadow-pop sm:grid-cols-[280px_1fr]">
            <div className="relative flex min-h-[180px] flex-col justify-end overflow-hidden bg-ribbon p-5 text-white sm:min-h-[400px]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={s.photo} alt="" className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: s.focus || '50% 50%' }} />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
              <p className="relative font-si text-[20px] font-semibold leading-snug sm:text-[23px]">{s.local}</p>
              <p className="relative mt-0.5 text-[13px] opacity-90">{s.greet}</p>
            </div>
            <div className="p-6 sm:p-8">
              <button onClick={onClose} aria-label="Close offer" className="absolute right-2 top-2 grid h-9 w-9 place-items-center rounded-full bg-paper/90 hover:bg-chalk"><X className="h-5 w-5" /></button>
              <h2 className="pr-6 text-[26px] font-semibold leading-tight sm:text-[30px]">{s.popup.title}</h2>
              <p className="mt-3 text-mute">{s.popup.body}</p>
              {s.popup.code && (
                <button type="button" onClick={use} className="mt-5 flex w-full items-center justify-between gap-3 rounded border-2 border-dashed border-tag bg-tag/5 px-4 py-3 text-left hover:bg-tag/10">
                  <span><span className="block text-[12px] text-mute">Your code</span><span className="block text-[24px] font-semibold leading-none tracking-wider text-tag">{s.popup.code}</span></span>
                  <span className="flex items-center gap-1.5 text-[13px] font-medium">{copied ? <Check className="h-4 w-4 text-live" /> : <Copy className="h-4 w-4" />}{copied ? 'Added' : 'Use it'}</span>
                </button>
              )}
              <div className="mt-6 flex flex-wrap gap-3">
                {s.popup.code && <button className="btn-ink" onClick={use}>Use this code</button>}
                <Link href={s.popup.href || '/shop'} onClick={onClose} className={s.popup.code ? 'btn-line' : 'btn-ink'}>See the offers</Link>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ---------- the layer itself ----------
export default function SeasonLayer({ quiet = false }) {
  const season = useSeason(), hydrated = useHydrated();
  const fxOff = useStore((s) => s.popupSeen.fxOff), seen = useStore((s) => s.popupSeen), ui = useStore((s) => s.ui);
  const [open, setOpen] = useState(false);
  const key = season?.id || 'everyday';
  useEffect(() => { if (!hydrated || quiet || seen[key]) return; const t = setTimeout(() => setOpen(true), 2400); return () => clearTimeout(t); }, [hydrated, quiet, key, seen]);
  const close = () => { setOpen(false); ui({ popupSeen: { ...useStore.getState().popupSeen, [key]: true } }); };
  if (!hydrated) return null;
  const show = season && !fxOff && !quiet;
  return (
    <>
      {show && season.fx.effect === 'snow' && <Snow />}
      {show && season.fx.effect === 'lights' && <Snow lights />}
      {show && season.fx.effect === 'fireworks' && <Sky />}
      {show && season.fx.effect === 'confetti' && <Confetti colors={CONFETTI[season.id] || CONFETTI.megasale} />}
      <OfferPopup season={season} open={open && !quiet} onClose={close} />
    </>
  );
}
