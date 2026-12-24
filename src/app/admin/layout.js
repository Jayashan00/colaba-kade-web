'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { LayoutDashboard, ShoppingBag, Shirt, CalendarDays, Users, Cable, Settings, ScanLine, ExternalLink, LogOut, BellRing, Bell, BellOff, Lock, AlertCircle, ChevronRight } from 'lucide-react';
import { Mark } from '@/components/Logo';
import { Field } from '@/components/ui';
import { CheckBadge, PayBadge } from '@/components/admin/ui';
import { useStore, loadSlip, slipKey } from '@/lib/store';
import { useHydrated, useNow } from '@/lib/hooks';
import { chime, unlockAudio, audioReady } from '@/lib/sound';
import { analyseSlip, makeSampleSlip } from '@/lib/slipcheck';
import { set as idbSet } from 'idb-keyval';
import { rs, cls, ago, mmss } from '@/lib/format';
import { DEMO_ADMIN } from '@/config/shop';

const NAV = [['/admin', LayoutDashboard, 'Today'], ['/admin/orders', ShoppingBag, 'Orders'], ['/admin/products', Shirt, 'Products and stock'], ['/admin/seasons', CalendarDays, 'Seasons and offers'], ['/admin/customers', Users, 'Customers'], ['/admin/slip-test', ScanLine, 'Slip reader'], ['/admin/pos', Cable, 'POS link'], ['/admin/settings', Settings, 'Settings']];

function Login() {
  const adminLogin = useStore((s) => s.adminLogin), demo = useStore((s) => s.settings.demo);
  const [email, setEmail] = useState(''); const [password, setPassword] = useState(''); const [err, setErr] = useState('');
  return (
    <div className="grid min-h-screen place-items-center bg-ink p-4 text-ink">
      <form className="w-full max-w-[420px] bg-paper p-7 sm:p-9" onSubmit={(e) => { e.preventDefault(); unlockAudio(); if (!adminLogin(email, password)) setErr('That email and password do not match.'); }}>
        <Mark className="h-14 w-auto" />
        <h1 className="display mt-5 text-[24px] sm:text-[28px]">Shop staff sign-in</h1>
        <div className="mt-6 grid gap-4">
          <Field label="Email"><input className="field" value={email} onChange={(e) => { setEmail(e.target.value); setErr(''); }} autoComplete="username" /></Field>
          <Field label="Password"><input className="field" type="password" value={password} onChange={(e) => { setPassword(e.target.value); setErr(''); }} autoComplete="current-password" /></Field>
        </div>
        {err && <p className="mt-3 flex items-center gap-2 text-[15px] font-semibold text-alert"><AlertCircle className="h-4 w-4" />{err}</p>}
        <button className="btn-ink mt-6 w-full"><Lock className="h-4 w-4" />Sign in</button>
        {demo && <button type="button" className="mt-4 w-full border border-dashed border-ink p-3 text-left text-[14px] hover:bg-tag" onClick={() => { setEmail(DEMO_ADMIN.email); setPassword(DEMO_ADMIN.password); }}><b>Preview sign-in</b> (tap to fill)<br /><span className="tabnum">{DEMO_ADMIN.email} / {DEMO_ADMIN.password}</span></button>}
        <Link href="/" className="link mt-5 inline-block text-[14px]">Back to the shop</Link>
      </form>
    </div>
  );
}

// Rings and shows a card the moment an order arrives, in whichever admin page is open.
function OrderAlert() {
  const orders = useStore((s) => s.orders), markSeen = useStore((s) => s.markSeen), sound = useStore((s) => s.settings.sound);
  const router = useRouter(); const now = useNow(1000);
  const fresh = orders.filter((o) => !o.adminSeen && o.status === 'awaiting');
  const count = useRef(-1);
  useEffect(() => { if (fresh.length > count.current && fresh.length > 0 && sound) chime('order'); count.current = fresh.length; }, [fresh.length, sound]);
  useEffect(() => { const base = 'Kolamba Kade admin'; if (!fresh.length) { document.title = base; return; } let on = true; const t = setInterval(() => { document.title = on ? `(${fresh.length}) New order` : base; on = !on; }, 900); return () => { clearInterval(t); document.title = base; }; }, [fresh.length]);
  return (
    <AnimatePresence>
      {fresh.length > 0 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto bg-black/60 p-4 sm:items-center">
          <motion.div role="alertdialog" aria-label="New order" initial={{ y: -40, scale: 0.94 }} animate={{ y: 0, scale: 1 }} exit={{ y: -20, opacity: 0 }} transition={{ type: 'spring', stiffness: 300, damping: 22 }} className="w-full max-w-[520px] bg-paper shadow-pop">
            <div className="flex items-center gap-4 bg-tag px-5 py-4 text-tag-ink"><BellRing className="h-9 w-9 origin-top animate-ring" strokeWidth={1.8} /><div><p className="display text-[26px]">{fresh.length === 1 ? 'New order' : `${fresh.length} new orders`}</p><p className="text-[14px] font-semibold">The customer is waiting on their order page.</p></div></div>
            <ul className="max-h-[50vh] divide-y divide-line overflow-y-auto">
              {fresh.map((o) => { const left = o.confirmBy - (now || Date.now()); return (
                <li key={o.id} className="flex items-center gap-3 px-5 py-3.5">
                  <span className="flex -space-x-3">{o.items.slice(0, 2).map((i) => <span key={i.variantId} className="studio block h-14 w-11 border border-paper"><img src={i.image} alt="" className="h-full w-full object-contain p-1" /></span>)}</span>
                  <div className="min-w-0 flex-1"><p className="flex flex-wrap items-center gap-x-2.5"><span className="font-semibold tabnum">{o.id}</span><span className="font-semibold tabnum">{rs(o.total)}</span></p><p className="truncate text-[13px] text-mute">{o.customer.name}, {o.customer.district || 'collecting'}, {ago(o.createdAt, now || Date.now())}</p><p className="mt-1 flex flex-wrap items-center gap-2"><PayBadge order={o} /><CheckBadge check={o.payment.check} /></p></div>
                  <div className="text-right"><p className={cls('text-[13px] font-semibold tabnum', left <= 0 && 'text-alert')}>{left > 0 ? mmss(left) + ' left' : 'overdue'}</p><button className="btn-ink mt-1 min-h-[38px] px-3 text-[14px]" onClick={() => { markSeen('*'); router.push(`/admin/orders?open=${o.id}`); }}>Open<ChevronRight className="h-4 w-4" /></button></div>
                </li>); })}
            </ul>
            <div className="flex items-center justify-between gap-3 border-t border-line px-5 py-3"><p className="text-[13px] text-mute">They are told to expect an answer within the time shown.</p><button className="btn-ghost min-h-[38px] text-[14px]" onClick={() => markSeen('*')}>Look later</button></div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// Reads each new bank slip in the background, so the result is waiting when the owner opens the order.
function SlipRunner() {
  const orders = useStore((s) => s.orders); const busy = useRef(false);
  useEffect(() => {
    if (busy.current) return;
    const o = orders.find((x) => x.payment.method === 'bank' && x.status === 'awaiting' && x.payment.slip && (!x.payment.check || (x.payment.check.status === 'reading' && Date.now() - x.payment.check.at > 90000)));
    if (!o) return;
    busy.current = true;
    (async () => {
      const st = useStore.getState(); st.setSlipCheck(o.id, { status: 'reading', at: Date.now() });
      try {
        let dataUrl = await loadSlip(o.id), hash = o.payment.slip.hash;
        if (!dataUrl && o.payment.slip.sample) { const s = makeSampleSlip({ total: o.total, bank: st.settings.banks[0], name: o.customer.name, wrong: o.payment.slip.wrong, ref: o.payment.slip.ref, at: o.payment.slip.at }); dataUrl = s.dataUrl; hash = s.hash; await idbSet(slipKey(o.id), dataUrl).catch(() => {}); }
        if (!dataUrl) { useStore.getState().setSlipCheck(o.id, { status: 'review', at: Date.now(), checks: [{ id: 'read', state: 'warn', label: 'The slip picture is not on this device', detail: 'In the preview, slips are kept in the browser that placed the order.' }] }); return; }
        const others = useStore.getState().orders.filter((x) => x.id !== o.id && x.payment.slip).map((x) => ({ id: x.id, hash: x.payment.slip.hash, ref: x.payment.check?.ref || x.payment.slip.ref }));
        const res = await analyseSlip({ dataUrl, hash, order: { id: o.id, total: o.total, createdAt: o.createdAt }, banks: st.settings.banks, others });
        useStore.getState().setSlipCheck(o.id, res);
      } finally { busy.current = false; }
    })();
  }, [orders]);
  return null;
}

export default function AdminLayout({ children }) {
  const pathname = usePathname(); const hydrated = useHydrated();
  const adminIn = useStore((s) => s.adminIn), adminLogout = useStore((s) => s.adminLogout), orders = useStore((s) => s.orders), settings = useStore((s) => s.settings), setSettings = useStore((s) => s.setSettings), toast = useStore((s) => s.toast);
  const [audio, setAudio] = useState(true);
  useEffect(() => { const t = setInterval(() => setAudio(audioReady()), 1500); const full = () => toast('This browser has run out of room for preview data. Remove some uploaded photos.', 'err'); window.addEventListener('kk-storage-full', full); return () => { clearInterval(t); window.removeEventListener('kk-storage-full', full); }; }, [toast]);
  if (!hydrated) return <div className="grid min-h-screen place-items-center bg-ink text-paper">Opening the back office…</div>;
  if (!adminIn) return <Login />;
  const waiting = orders.filter((o) => o.status === 'awaiting').length;
  return (
    <div className="min-h-screen bg-chalk lg:grid lg:grid-cols-[236px_minmax(0,1fr)]">
      <aside className="sticky top-0 z-40 flex bg-ink text-paper lg:h-screen lg:flex-col">
        <Link href="/admin" className="hidden items-center gap-3 px-5 py-5 lg:flex"><Mark invert className="h-10 w-auto" /><span className="leading-tight"><span className="block font-si font-bold">කොළඹ කඩේ</span><span className="block text-[12px] opacity-60">Back office</span></span></Link>
        <nav className="no-scrollbar flex flex-1 overflow-x-auto lg:block lg:overflow-visible lg:px-2" aria-label="Admin">
          {NAV.map(([href, I, label]) => { const on = href === '/admin' ? pathname === '/admin' : pathname.startsWith(href); return <Link key={href} href={href} className={cls('flex shrink-0 items-center gap-3 px-4 py-3.5 text-[14px] font-semibold lg:mb-0.5 lg:px-3 lg:py-2.5', on ? 'bg-paper text-ink' : 'text-paper/75 hover:bg-paper/10 hover:text-paper')}><I className="h-[18px] w-[18px]" /><span className="whitespace-nowrap">{label}</span>{href === '/admin/orders' && waiting > 0 && <span className="ml-auto grid h-5 min-w-5 place-items-center rounded-full bg-tag px-1.5 text-[11px] font-bold text-tag-ink tabnum">{waiting}</span>}</Link>; })}
        </nav>
        <div className="hidden gap-0.5 border-t border-paper/15 p-2 lg:grid">
          <Link href="/" target="_blank" className="flex items-center gap-3 px-3 py-2.5 text-[14px] font-semibold text-paper/75 hover:bg-paper/10 hover:text-paper"><ExternalLink className="h-[18px] w-[18px]" />Open the shop</Link>
          <button onClick={adminLogout} className="flex items-center gap-3 px-3 py-2.5 text-left text-[14px] font-semibold text-paper/75 hover:bg-paper/10 hover:text-paper"><LogOut className="h-[18px] w-[18px]" />Sign out</button>
        </div>
      </aside>
      <div className="min-w-0">
        <div className="flex items-center justify-end gap-2 border-b border-line bg-paper px-4 py-2 lg:px-8">
          {settings.sound && !audio && <button className="mr-auto flex items-center gap-2 bg-tag px-3 py-1.5 text-[13px] font-semibold text-tag-ink" onClick={() => { unlockAudio(); chime('ok'); setAudio(true); }}><Bell className="h-4 w-4" />Tap to switch the order bell on</button>}
          <button className="flex items-center gap-2 px-3 py-1.5 text-[13px] font-semibold hover:bg-chalk" onClick={() => { const on = !settings.sound; setSettings({ sound: on }); if (on) { unlockAudio(); chime('ok'); } }} aria-pressed={settings.sound}>{settings.sound ? <Bell className="h-4 w-4" /> : <BellOff className="h-4 w-4" />}Order bell {settings.sound ? 'on' : 'off'}</button>
          <Link href="/" target="_blank" className="flex items-center gap-2 px-3 py-1.5 text-[13px] font-semibold hover:bg-chalk lg:hidden"><ExternalLink className="h-4 w-4" />Shop</Link>
          <button onClick={adminLogout} className="flex items-center gap-2 px-3 py-1.5 text-[13px] font-semibold hover:bg-chalk lg:hidden"><LogOut className="h-4 w-4" />Sign out</button>
        </div>
        <div className="p-4 lg:p-8">{children}</div>
      </div>
      <OrderAlert /><SlipRunner />
    </div>
  );
}
