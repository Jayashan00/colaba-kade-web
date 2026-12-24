'use client';
// What a season adds on top of the shop. Nothing here is drawn by hand:
//   falling snow, petals and hearts  → the react-snowfall library, fed with Fluent emoji pictures
//   fireworks                         → the fireworks-js library
//   Santa, lanterns, lamps, the art   → Microsoft Fluent emoji pictures (public/season, MIT licence)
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

// eslint-disable-next-line @next/next/no-img-element
export const Art = ({ name, className = '' }) => <img src={`/season/${name}.webp`} alt="" aria-hidden="true" draggable="false" className={className} />;
const calm = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function Fall({ name }) {
  const [images, setImages] = useState(null); const small = useMedia('(max-width: 640px)');
  useEffect(() => { if (calm()) return; const i = new Image(); i.src = `/season/${name}.webp`; i.onload = () => setImages([i]); return () => setImages(null); }, [name]);
  if (!images) return null;
  return <Snowfall images={images} snowflakeCount={small ? 12 : 26} radius={[14, 30]} speed={[0.5, 1.6]} wind={[-0.4, 0.9]} rotationSpeed={[-0.6, 0.6]} opacity={[0.7, 1]} style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', zIndex: 55, pointerEvents: 'none' }} />;
}
function Sky() {
  if (calm()) return null;
  return <Fireworks options={{ intensity: 12, opacity: 0.5, particles: 60, explosion: 6, traceSpeed: 5, acceleration: 1.03, rocketsPoint: { min: 15, max: 85 }, delay: { min: 55, max: 110 }, lineWidth: { explosion: { min: 1, max: 3 }, trace: { min: 1, max: 2 } }, brightness: { min: 45, max: 65 } }} style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', zIndex: 55, pointerEvents: 'none', background: 'transparent' }} />;
}

// Santa's sleigh crosses the page now and then; tapping it opens the Christmas offer.
function Santa({ onCatch }) {
  const [run, setRun] = useState(0);
  useEffect(() => { if (calm()) return; const first = setTimeout(() => setRun(1), 2600); const loop = setInterval(() => setRun((r) => r + 1), 40000); return () => { clearTimeout(first); clearInterval(loop); }; }, []);
  if (!run) return null;
  return (
    <motion.button key={run} type="button" onClick={onCatch} aria-label="Santa is passing. Tap for the Christmas offer." title="Catch Santa for the Christmas offer"
      className="fixed left-0 top-[128px] z-[56] cursor-pointer" initial={{ x: '-45vw', y: 40 }} animate={{ x: '112vw', y: [40, -4, 22, -14, 26] }} transition={{ duration: 14, ease: 'linear', y: { duration: 14, ease: 'easeInOut' } }}>
      <span className="flex -scale-x-100 items-end drop-shadow-[0_8px_10px_rgb(0_0_0/.2)]">
        <Art name="deer" className="h-14 w-14 animate-bob sm:h-20 sm:w-20" />
        <Art name="deer" className="-ml-3 h-14 w-14 animate-bob [animation-delay:.3s] sm:h-20 sm:w-20" />
        <span className="relative -ml-1 block"><Art name="wrapped_gift" className="absolute -right-3 top-0 h-7 w-7 sm:-right-4 sm:h-9 sm:w-9" /><Art name="sled" className="relative h-14 w-14 sm:h-20 sm:w-20" /><Art name="santa_claus" className="absolute -top-7 left-1/2 h-12 w-12 -translate-x-1/2 sm:-top-10 sm:h-[68px] sm:w-[68px]" /></span>
      </span>
    </motion.button>
  );
}

// a row of pictures hanging under the menu: lanterns at Vesak, gifts and bells at Christmas …
export function Hang({ names }) {
  if (!names?.length) return null;
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-full z-10 hidden justify-around px-[5%] md:flex">
      {names.map((n, i) => (
        <div key={i} className="flex origin-top animate-sway flex-col items-center" style={{ animationDelay: `${i * -0.8}s`, animationDuration: `${3.6 + (i % 3) * 0.5}s` }}>
          <span className="w-px bg-ink/40" style={{ height: 14 + (i % 3) * 12 }} />
          <Art name={n} className="-mt-1 h-9 w-9 lg:h-11 lg:w-11" />
        </div>
      ))}
    </div>
  );
}

// ---------- the welcome offer ----------
const EVERYDAY = { id: 'everyday', art: 'shopping_bags', greet: 'Welcome to Kolamba Kade', local: 'ආයුබෝවන්', popup: { title: 'Rs 500 off your first big shop', body: 'Spend Rs 7,500 or more and this code takes Rs 500 off. It works with cash on delivery too.', code: 'KADE500', href: '/shop' } };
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
            <div className="flex min-h-[170px] flex-col items-center justify-center bg-ribbon p-6 text-center text-ribbon-ink sm:min-h-[380px]">
              <Art name={s.art} className="h-24 w-24 animate-bob sm:h-36 sm:w-36" />
              <p className="mt-3 font-si text-[20px] font-semibold leading-snug sm:text-[23px]">{s.local}</p>
              <p className="mt-0.5 text-[13px] opacity-80">{s.greet}</p>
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
      {show && season.fx.fall && <Fall name={season.fx.fall} />}
      {show && season.fx.fireworks && <Sky />}
      {show && season.fx.flyby && <Santa onCatch={() => setOpen(true)} />}
      <OfferPopup season={season} open={open && !quiet} onClose={close} />
    </>
  );
}
