'use client';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUp, Cookie, X, Gift, Award, ShoppingBag, Copy, Check, Coins } from 'lucide-react';
import { Brand, Drawer, Modal } from './ui';
import { Pic } from './Media';
import { useStore, useUser } from '@/lib/store';
import { useHydrated, useSite, useMedia } from '@/lib/hooks';
import { waLink, rs, cls } from '@/lib/format';

const Snowfall = dynamic(() => import('react-snowfall'), { ssr: false });

// ---------- falling snow (the react-snowfall library, with the Lucide snowflake as the flake) ----------
function Snow() {
  const on = useStore((s) => s.site.fx?.snow), off = useStore((s) => s.snowOff), hydrated = useHydrated();
  const calm = useMedia('(prefers-reduced-motion: reduce)'), small = useMedia('(max-width: 640px)');
  const [flake, setFlake] = useState(null);
  useEffect(() => { const i = new Image(); i.onload = () => setFlake(i); i.src = '/icons/snowflake.svg'; }, []);
  if (!hydrated || !on || off || calm || !flake) return null;
  return <div className="snowflake-layer" aria-hidden="true"><Snowfall images={[flake]} snowflakeCount={small ? 22 : 54} radius={[7, 17]} speed={[0.4, 1.4]} wind={[-0.4, 0.8]} rotationSpeed={[-0.6, 0.6]} opacity={[0.45, 0.95]} /></div>;
}

// ---------- cookie choices ----------
function Switch({ on, locked, onChange, label }) {
  return <button type="button" role="switch" aria-checked={on} aria-label={label} disabled={locked} onClick={() => onChange?.(!on)} className={cls('relative h-[30px] w-[54px] shrink-0 rounded-full transition-colors', locked ? 'bg-[#a3a3a8]' : on ? 'bg-ink' : 'bg-[#c9c9ce]')}><span className={cls('absolute top-[3px] h-6 w-6 rounded-full bg-paper shadow transition-all', on ? 'left-[27px]' : 'left-[3px]')} /></button>;
}
function CookieBox() {
  const cookies = useStore((s) => s.cookies), hydrated = useHydrated();
  const [show, setShow] = useState(false), [stats, setStats] = useState(true);
  useEffect(() => { if (!hydrated || cookies) return; const t = setTimeout(() => setShow(true), 1400); return () => clearTimeout(t); }, [hydrated, cookies]);
  const save = (analytics) => { useStore.setState({ cookies: { analytics, at: Date.now() } }); setShow(false); };
  return (
    <AnimatePresence>
      {show && !cookies && (
        <motion.section role="dialog" aria-label="Cookie choices" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 30 }} transition={{ duration: 0.25 }}
          className="fixed bottom-[70px] left-3 right-3 z-[60] max-h-[calc(100dvh-90px)] overflow-y-auto rounded-xl bg-paper p-6 shadow-pop sm:right-auto sm:w-[440px] lg:bottom-5 lg:left-5">
          <div className="flex items-center justify-between border-b border-line pb-4"><h2 className="flex items-center gap-2.5 text-[17px] font-bold"><Cookie className="h-6 w-6" strokeWidth={1.8} />We Use Cookies</h2><button type="button" aria-label="Close" onClick={() => save(false)}><X className="h-5 w-5" /></button></div>
          <p className="mt-4 text-[14.5px] font-bold leading-relaxed">We use cookies to improve your browsing experience, personalize content, and analyze our traffic.</p>
          <div className="mt-4 flex items-center gap-3"><Switch on locked label="Strictly necessary cookies, always on" /><p className="text-[16px] font-bold text-[#555]">Strictly Necessary</p></div>
          <p className="mt-2 text-[14px] leading-relaxed text-[#555]">These keep your bag, your sign-in and your orders working. The shop cannot run without them.</p>
          <div className="mt-5 flex items-center gap-3"><Switch on={stats} onChange={setStats} label="Analytical and performance cookies" /><p className="text-[16px] font-bold">Analytical and Performance Tracking</p></div>
          <p className="mt-2 text-[14px] leading-relaxed text-[#555]">These count visits and show which pages people use, so the shop can make the site better.</p>
          <div className="mt-6 grid grid-cols-2 gap-3"><button type="button" onClick={() => save(true)} className="h-[50px] rounded-lg bg-ink text-[14.5px] font-bold text-paper hover:bg-navy">Accept All</button><button type="button" onClick={() => save(stats)} className="h-[50px] rounded-lg border border-line text-[14.5px] font-bold hover:border-ink">Save My Preference</button></div>
        </motion.section>
      )}
    </AnimatePresence>
  );
}

// ---------- rewards ----------
export function RewardsPanel() {
  const open = useStore((s) => s.rewardsOpen), ui = useStore((s) => s.ui), openAuth = useStore((s) => s.openAuth), loyalty = useStore((s) => s.settings.loyalty);
  const user = useUser(); const close = () => ui({ rewardsOpen: false });
  const rows = [[ShoppingBag, 'Place an order', `1 point for every ${rs(loyalty.rsPerPoint)} you spend`], [Award, 'Points arrive on delivery', 'They are added when your parcel is handed over'], [Coins, 'Spend them at checkout', `Every point takes ${rs(1)} off your next order`], [Gift, 'Same points at the counter', 'When the POS link is live, shop and web points are one balance']];
  return (
    <Drawer open={open} onClose={close} label="Rewards" width="max-w-[420px]">
      <div className="bg-navy px-6 pb-7 pt-5 text-white">
        <div className="flex items-center justify-between"><p className="text-[13px] font-semibold uppercase tracking-[.14em] text-white/70">Kolamba Kade rewards</p><button type="button" aria-label="Close" onClick={close} className="round-btn"><X className="h-5 w-5" /></button></div>
        {user ? <><p className="mt-6 text-[15px] text-white/80">Hello {user.name.split(' ')[0]}, you have</p><p className="mt-1 text-[52px] font-extrabold leading-none tabnum">{user.points || 0}<span className="ml-2 text-[18px] font-semibold">points</span></p><p className="mt-2 text-[14px] text-white/80">Worth {rs(user.points || 0)} off your next order.</p></>
          : <><h2 className="mt-6 text-[30px] font-extrabold leading-tight">Earn points every time you shop</h2><p className="mt-2 text-[15px] text-white/80">Join free. Your points start with your first order.</p></>}
      </div>
      <div className="flex-1 overflow-y-auto px-6 py-6">
        <h3 className="text-[13px] font-bold uppercase tracking-[.12em] text-mute">How it works</h3>
        <ul className="mt-3 grid gap-4">{rows.map(([I, t, d]) => <li key={t} className="flex gap-3.5"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-chalk"><I className="h-5 w-5" strokeWidth={1.7} /></span><span><span className="block text-[15px] font-bold">{t}</span><span className="block text-[14px] text-mute">{d}</span></span></li>)}</ul>
      </div>
      <div className="border-t border-line p-5">
        {user ? <Link href="/account" onClick={close} className="btn-ink w-full rounded-lg">See my points and orders</Link>
          : <div className="grid grid-cols-2 gap-3"><button type="button" className="btn-ink rounded-lg" onClick={() => { close(); openAuth('up'); }}>Join now</button><button type="button" className="btn-line rounded-lg" onClick={() => { close(); openAuth('in'); }}>Sign in</button></div>}
      </div>
    </Drawer>
  );
}

// ---------- welcome offer ----------
function WelcomeOffer() {
  const site = useSite(), seen = useStore((s) => s.popupSeen.welcome), cookies = useStore((s) => s.cookies), hydrated = useHydrated(); const pathname = usePathname();
  const [open, setOpen] = useState(false), [copied, setCopied] = useState(false); const p = site.popup || {};
  useEffect(() => { if (!hydrated || seen || !p.on || pathname !== '/' || !cookies) return; const t = setTimeout(() => setOpen(true), 2600); return () => clearTimeout(t); }, [hydrated, seen, p.on, pathname, cookies]);
  const close = () => { setOpen(false); useStore.setState((s) => ({ popupSeen: { ...s.popupSeen, welcome: true } })); };
  const copy = async () => { try { await navigator.clipboard.writeText(p.code); } catch { /* clipboard blocked */ } useStore.getState().setCoupon(p.code); setCopied(true); };
  return (
    <Modal open={open} onClose={close} label={p.title || 'Offer'} wide bare>
      <div className="mx-auto grid max-w-[780px] overflow-hidden rounded-2xl bg-paper sm:grid-cols-2">
        <div className="relative hidden min-h-[440px] bg-chalk sm:block"><Pic src={p.img} alt="" className="absolute inset-0 h-full w-full object-cover object-top" /></div>
        <div className="relative flex flex-col justify-center p-8 sm:p-10">
          <button type="button" aria-label="Close" onClick={close} className="absolute right-3 top-3 grid h-10 w-10 place-items-center rounded-full hover:bg-chalk"><X className="h-5 w-5" /></button>
          <p className="font-script text-[44px] leading-none text-tag">Just for you</p>
          <h2 className="mt-3 text-[28px] font-extrabold leading-tight">{p.title}</h2>
          <p className="mt-3 text-[15.5px] text-[#444]">{p.body}</p>
          {p.code && <button type="button" onClick={copy} className="mt-6 flex items-center justify-between gap-3 rounded-lg border-2 border-dashed border-ink px-4 py-3 text-left"><span><span className="block text-[11px] font-bold uppercase tracking-[.14em] text-mute">{copied ? 'Added to your bag' : 'Tap to use this code'}</span><span className="block text-[22px] font-extrabold tracking-[.12em]">{p.code}</span></span>{copied ? <Check className="h-5 w-5 text-live" /> : <Copy className="h-5 w-5" />}</button>}
          <Link href={p.href || '/shop'} onClick={close} className="btn-ink mt-5 rounded-lg">Start shopping</Link>
        </div>
      </div>
    </Modal>
  );
}

// ---------- the buttons that float over every page ----------
export default function Floating() {
  const pathname = usePathname(); const hydrated = useHydrated();
  const settings = useStore((s) => s.settings), ui = useStore((s) => s.ui); const user = useUser();
  const [far, setFar] = useState(false);
  useEffect(() => { const f = () => setFar(window.scrollY > 900); f(); window.addEventListener('scroll', f, { passive: true }); return () => window.removeEventListener('scroll', f); }, []);
  const quiet = pathname.startsWith('/checkout') || pathname.startsWith('/order');
  const msg = useMemo(() => 'Hello Kolamba Kade, I have a question about your online shop.', []);
  return (
    <>
      <Snow />
      <div className="pointer-events-none fixed bottom-[70px] right-3 z-40 flex flex-col items-end gap-2.5 lg:bottom-5 lg:right-5">
        <AnimatePresence>{far && <motion.button key="top" type="button" aria-label="Back to the top" initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.6 }} onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="pointer-events-auto grid h-11 w-11 place-items-center rounded-full bg-ink text-paper shadow-card hover:bg-navy"><ArrowUp className="h-5 w-5" /></motion.button>}</AnimatePresence>
        {!quiet && settings.chat !== false && <a href={waLink(settings.shop.whatsapp, msg)} target="_blank" rel="noreferrer" aria-label="Chat with the shop on WhatsApp" className="pointer-events-auto flex h-[46px] min-w-[46px] items-center justify-center gap-2 rounded-full bg-chat px-3 text-[14px] font-bold text-white shadow-card transition-transform hover:scale-105 sm:px-4 lg:h-[50px] lg:px-5 lg:text-[15px]"><Brand name="whatsapp" className="h-[20px] w-[20px] sm:h-[18px] sm:w-[18px]" /><span className="hidden sm:inline">Chat</span></a>}
        {!quiet && settings.rewardsButton !== false && settings.loyalty.enabled && <button type="button" onClick={() => ui({ rewardsOpen: true })} className="pointer-events-auto flex h-[36px] items-center gap-2 rounded-lg bg-navy px-3 text-[13px] font-semibold sm:px-4 sm:text-[14px] text-white shadow-card transition-transform hover:scale-105 lg:h-[44px] lg:px-5 lg:text-[15px]">Rewards{hydrated && user && (user.points || 0) > 0 && <span className="rounded-full bg-white/20 px-2 py-0.5 text-[12px] tabnum">{user.points}</span>}</button>}
      </div>
      <RewardsPanel /><CookieBox /><WelcomeOffer />
    </>
  );
}
