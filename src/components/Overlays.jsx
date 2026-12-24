'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, ShoppingBag, Trash2, Truck, Search, Check, AlertCircle, Tag, Award, CornerDownLeft, ListChecks, ArrowUpRight, Eye, EyeOff } from 'lucide-react';
import { Drawer, Modal, Qty, Field } from './ui';
import { useStore } from '@/lib/store';
import { useCart, useSeason, useLockScroll, useEscape } from '@/lib/hooks';
import { rs, cls, phoneOk } from '@/lib/format';
import { DEMO_ADMIN } from '@/config/shop';

// ---------- bag ----------
export function CartDrawer() {
  const open = useStore((s) => s.cartOpen), ui = useStore((s) => s.ui), setQty = useStore((s) => s.setQty), removeLine = useStore((s) => s.removeLine), setCoupon = useStore((s) => s.setCoupon), coupon = useStore((s) => s.coupon), settings = useStore((s) => s.settings);
  const cart = useCart(); const [code, setCode] = useState('');
  const close = () => ui({ cartOpen: false });
  const freeOver = settings.delivery.freeOver, left = Math.max(0, freeOver - cart.afterDiscount);
  return (
    <Drawer open={open} onClose={close} label="Your bag">
      <div className="flex h-[60px] shrink-0 items-center justify-between border-b border-line px-5">
        <h2 className="text-[20px] font-semibold">Your bag{cart.count > 0 && <span className="ml-2 text-base font-normal text-mute">{cart.count} {cart.count === 1 ? 'item' : 'items'}</span>}</h2>
        <button onClick={close} aria-label="Close bag" className="grid h-11 w-11 place-items-center hover:bg-chalk"><X className="h-5 w-5" /></button>
      </div>
      {cart.lines.length === 0 ? (
        <div className="grid flex-1 place-items-center px-8 text-center">
          <div><ShoppingBag className="mx-auto h-10 w-10" strokeWidth={1.4} /><p className="mt-4 text-[18px] font-semibold">Nothing in your bag yet</p><p className="mt-1 text-mute">Pick something and it will wait here for you.</p><Link href="/shop" onClick={close} className="btn-ink mt-6">Start shopping</Link></div>
        </div>
      ) : (
        <>
          {freeOver > 0 && (
            <div className="shrink-0 border-b border-line px-5 py-3">
              <p className="flex items-center gap-2 text-[13px] font-semibold"><Truck className="h-4 w-4" />{left > 0 ? `${rs(left)} more and delivery is free` : 'Delivery is free on this order'}</p>
              <div className="mt-2 h-1.5 bg-chalk"><motion.div className="h-full bg-ink" initial={false} animate={{ width: `${Math.min(100, (cart.afterDiscount / freeOver) * 100)}%` }} transition={{ type: 'spring', stiffness: 120, damping: 20 }} /></div>
            </div>
          )}
          <ul className="flex-1 divide-y divide-line overflow-y-auto px-5">
            <AnimatePresence initial={false}>
              {cart.lines.map((l) => (
                <motion.li key={l.variantId} layout initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                  <div className="flex gap-4 py-4">
                    <Link href={`/product/${l.product.slug}`} onClick={close} className="studio block h-[104px] w-[84px] shrink-0"><img src={l.color.front} alt="" className="h-full w-full object-contain p-2" /></Link>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-3"><Link href={`/product/${l.product.slug}`} onClick={close} className="font-semibold leading-snug hover:underline">{l.product.name}</Link><button onClick={() => removeLine(l.variantId)} aria-label={`Remove ${l.product.name}`} className="-mr-2 -mt-1 grid h-9 w-9 shrink-0 place-items-center text-mute hover:text-alert"><Trash2 className="h-4 w-4" /></button></div>
                      <p className="text-[13px] text-mute">{[l.variant.color, l.variant.size && `Size ${l.variant.size}`].filter(Boolean).join(', ')}</p>
                      <div className="mt-2.5 flex items-end justify-between">
                        <Qty small value={l.qty} onChange={(q) => setQty(l.variantId, q)} max={l.variant.stock} min={l.product.unit === 'm' ? 0.5 : 1} step={l.product.unit === 'm' ? 0.5 : 1} unit={l.product.unit === 'm' ? ' m' : ''} />
                        <p className="text-right tabnum"><span className="font-semibold">{rs(l.total)}</span>{l.was > 0 && <s className="ml-2 text-[13px] text-mute">{rs(l.was * l.qty)}</s>}</p>
                      </div>
                      {l.qty >= l.variant.stock && <p className="mt-1.5 text-[12px] font-semibold text-alert">That is all the shop has left.</p>}
                    </div>
                  </div>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
          <div className="shrink-0 border-t border-line px-5 pb-5 pt-4">
            {cart.coupon ? (
              <p className="flex items-center justify-between bg-tag px-3 py-2 text-[13px] font-semibold text-tag-ink"><span className="flex items-center gap-2"><Tag className="h-4 w-4" />{cart.coupon.code}: {cart.coupon.note}</span><button onClick={() => setCoupon('')} className="underline">Remove</button></p>
            ) : (
              <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); setCoupon(code); setCode(''); }}>
                <input className="field py-2.5 uppercase placeholder:normal-case" placeholder="Offer code" value={code} onChange={(e) => setCode(e.target.value)} aria-label="Offer code" />
                <button className="btn-line min-h-0 px-4" disabled={!code.trim()}>Apply</button>
              </form>
            )}
            {coupon && !cart.coupon && <p className="mt-1.5 flex items-center gap-1.5 text-[13px] font-semibold text-alert"><AlertCircle className="h-4 w-4" />{cart.couponError || 'That code is not valid.'}</p>}
            <dl className="mt-4 grid gap-1.5 text-[15px]">
              <div className="flex justify-between"><dt>Items</dt><dd className="tabnum">{rs(cart.subtotal)}</dd></div>
              {cart.discount > 0 && <div className="flex justify-between font-semibold"><dt>Offer code</dt><dd className="tabnum">− {rs(cart.discount)}</dd></div>}
              <div className="flex justify-between text-mute"><dt>Delivery</dt><dd>{left > 0 ? 'Worked out at checkout' : 'Free'}</dd></div>
              <div className="mt-1 flex justify-between border-t border-line pt-2.5 text-[18px] font-semibold"><dt>Total so far</dt><dd className="tabnum">{rs(cart.afterDiscount)}</dd></div>
            </dl>
            {cart.points > 0 && <p className="mt-2 flex items-center gap-1.5 text-[13px] text-mute"><Award className="h-4 w-4" />You earn {cart.points} loyalty points, the same points you collect at the shop counter.</p>}
            <Link href="/checkout" onClick={close} className="btn-ink mt-4 w-full">Checkout</Link>
            <p className="mt-2 text-center text-[13px] text-mute">Pay cash on delivery or by bank slip.</p>
          </div>
        </>
      )}
    </Drawer>
  );
}

// ---------- search ----------
export function SearchOverlay() {
  const open = useStore((s) => s.searchOpen), ui = useStore((s) => s.ui), products = useStore((s) => s.products), categories = useStore((s) => s.categories);
  const [q, setQ] = useState(''); const router = useRouter(); const input = useRef(null);
  const close = () => ui({ searchOpen: false });
  useLockScroll(open); useEscape(open, close);
  useEffect(() => { if (open) { setQ(''); setTimeout(() => input.current?.focus(), 60); } }, [open]);
  const results = useMemo(() => {
    const t = q.trim().toLowerCase(); if (t.length < 2) return [];
    const words = t.split(/\s+/);
    return products.filter((p) => p.published).map((p) => { const hay = [p.name, p.si, p.brand, p.material, categories.find((c) => c.id === p.categoryId)?.name, ...p.colors.map((c) => c.name)].join(' ').toLowerCase(); const hit = words.every((w) => hay.includes(w)); return hit ? [p, p.name.toLowerCase().startsWith(t) ? 0 : p.name.toLowerCase().includes(t) ? 1 : 2] : null; }).filter(Boolean).sort((a, b) => a[1] - b[1]).slice(0, 8).map((x) => x[0]);
  }, [q, products, categories]);
  const go = (href) => { close(); router.push(href); };
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[75]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
          <div className="absolute inset-0 bg-black/50" onClick={close} />
          <motion.div role="dialog" aria-modal="true" aria-label="Search" initial={{ y: -30 }} animate={{ y: 0 }} exit={{ y: -20 }} transition={{ duration: 0.2 }} className="relative max-h-[92dvh] overflow-y-auto border-b border-line bg-paper">
            <div className="wrap py-5">
              <form className="flex items-center gap-3 border-b-2 border-ink pb-3" onSubmit={(e) => { e.preventDefault(); if (q.trim()) go(`/shop?q=${encodeURIComponent(q.trim())}`); }}>
                <Search className="h-6 w-6 shrink-0" />
                <input ref={input} value={q} onChange={(e) => setQ(e.target.value)} placeholder="T-shirt, hoodie, jacket, leggings…" aria-label="Search the shop" className="w-full bg-transparent text-[20px] font-semibold outline-none placeholder:font-normal placeholder:text-mute/60 sm:text-4xl" />
                <button type="button" onClick={close} aria-label="Close search" className="grid h-11 w-11 shrink-0 place-items-center hover:bg-chalk"><X className="h-6 w-6" /></button>
              </form>
              {q.trim().length < 2 ? (
                <div className="py-6">
                  <p className="text-[13px] font-semibold text-mute">Browse by type</p>
                  <div className="mt-3 flex flex-wrap gap-2">{categories.map((c) => <button key={c.id} onClick={() => go(`/shop?cat=${c.id}`)} className="chip hover:border-ink">{c.name}<span className="font-si text-mute">{c.si}</span></button>)}</div>
                </div>
              ) : results.length === 0 ? (
                <p className="py-10 text-center text-mute">Nothing matches “{q}”. Try the type of garment, the fabric or the colour.</p>
              ) : (
                <ul className="grid gap-x-6 py-4 sm:grid-cols-2">
                  {results.map((p) => (
                    <li key={p.id}><button onClick={() => go(`/product/${p.slug}`)} className="group flex w-full items-center gap-4 border-b border-line py-3 text-left">
                      <span className="studio block h-16 w-14 shrink-0"><img src={p.colors[0].front} alt="" className="h-full w-full object-contain p-1.5" /></span>
                      <span className="min-w-0 flex-1"><span className="block truncate font-semibold group-hover:underline">{p.name}</span><span className="block text-[13px] text-mute">{categories.find((c) => c.id === p.categoryId)?.name}, {p.colors.length} {p.colors.length === 1 ? 'colour' : 'colours'}</span></span>
                      <span className="font-semibold tabnum">{rs(p.price)}</span>
                    </button></li>
                  ))}
                </ul>
              )}
              {results.length > 0 && <p className="flex items-center gap-2 pb-1 text-[13px] text-mute"><CornerDownLeft className="h-3.5 w-3.5" />Press Enter to see every result</p>}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ---------- sign in ----------
export function AuthModal() {
  const auth = useStore((s) => s.auth), closeAuth = useStore((s) => s.closeAuth), openAuth = useStore((s) => s.openAuth), login = useStore((s) => s.login), register = useStore((s) => s.register), toast = useStore((s) => s.toast);
  const [f, setF] = useState({ name: '', phone: '', password: '' }); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false); const [show, setShow] = useState(false);
  useEffect(() => { if (auth.open) { setErr(''); setF({ name: '', phone: '', password: '' }); } }, [auth.open, auth.mode]);
  const up = auth.mode === 'up';
  const submit = async (e) => {
    e.preventDefault(); setErr('');
    if (!phoneOk(f.phone)) return setErr('Enter a mobile number like 077 123 4567.');
    if (f.password.length < 6) return setErr('Use a password of at least 6 characters.');
    if (up && f.name.trim().length < 2) return setErr('Enter your name.');
    setBusy(true); const r = up ? await register(f) : await login(f.phone, f.password); setBusy(false);
    if (r.error) return setErr(r.error);
    toast(up ? `Welcome, ${r.user.name.split(' ')[0]}` : `Signed in as ${r.user.name}`); closeAuth();
  };
  return (
    <Modal open={auth.open} onClose={closeAuth} label={up ? 'Create an account' : 'Sign in'}>
      <form onSubmit={submit} className="p-6 sm:p-8">
        <h2 className="display text-[24px] sm:text-[28px]">{up ? 'Create an account' : 'Sign in'}</h2>
        <p className="mt-2 text-mute">{up ? 'Follow your orders, keep your sizes and collect loyalty points.' : 'Use the mobile number you ordered with.'}</p>
        <div className="mt-6 grid gap-4">
          {up && <Field label="Your name"><input className="field" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} autoComplete="name" /></Field>}
          <Field label="Mobile number"><input className="field" inputMode="tel" placeholder="077 123 4567" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} autoComplete="tel" /></Field>
          <Field label="Password"><span className="relative block"><input className="field pr-12" type={show ? 'text' : 'password'} value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} autoComplete={up ? 'new-password' : 'current-password'} /><button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? 'Hide password' : 'Show password'} className="absolute right-1 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center text-mute">{show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button></span></Field>
        </div>
        {err && <p className="mt-4 flex items-center gap-2 text-[15px] font-semibold text-alert"><AlertCircle className="h-4 w-4 shrink-0" />{err}</p>}
        <button className="btn-ink mt-6 w-full" disabled={busy}>{up ? 'Create account' : 'Sign in'}</button>
        <p className="mt-4 text-center text-[15px]">{up ? 'Already have an account?' : 'New here?'} <button type="button" className="link font-semibold" onClick={() => openAuth(up ? 'in' : 'up')}>{up ? 'Sign in' : 'Create an account'}</button></p>
      </form>
    </Modal>
  );
}

// ---------- messages ----------
export function Toasts() {
  const toasts = useStore((s) => s.toasts);
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-[76px] z-[90] flex flex-col items-center gap-2 px-4 lg:bottom-6" role="status" aria-live="polite">
      <AnimatePresence>
        {toasts.map((t) => <motion.div key={t.id} layout initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 10, opacity: 0 }} className={cls('pointer-events-auto flex max-w-md items-center gap-2.5 px-4 py-3 text-[15px] font-semibold shadow-pop', t.kind === 'err' ? 'bg-alert text-white' : 'bg-ink text-paper')}>{t.kind === 'err' ? <AlertCircle className="h-4 w-4 shrink-0" /> : <Check className="h-4 w-4 shrink-0" />}{t.msg}</motion.div>)}
      </AnimatePresence>
    </div>
  );
}

// ---------- a short guide for whoever is reviewing this preview ----------
export function DemoGuide() {
  const open = useStore((s) => s.guideOpen), ui = useStore((s) => s.ui), demo = useStore((s) => s.settings.demo), setSeason = useStore((s) => s.setSeason); const season = useSeason();
  if (!demo) return null;
  const steps = [
    ['Turn a garment in 3D', 'Open the track jacket. Drag it round to the back, change the colour, pick a size and press the ruler to see its measurements on the garment.', '/product/track-jacket'],
    ['Put an outfit together', 'Match a top with a bottom in the fitting room and see how the colours sit together.', '/fitting-room'],
    ['Order with a practice bank slip', 'At checkout choose bank transfer and press “Use a practice slip”. Try the wrong-amount one too.', '/shop'],
    ['Answer the order as the shop', `Open the admin panel in a second tab. Sign in with ${DEMO_ADMIN.email} and ${DEMO_ADMIN.password}. The bell rings when an order lands.`, '/admin'],
    ['Add your own product photos', 'In Products, add a product and upload a front and a back photo of a garment on its own. It is cut out and turned into 3D while you watch, and you can add more colours without new photos.', '/admin/products'],
    ['Change the season', 'In the admin panel, Seasons & offers switches the whole shop to Avurudu, Vesak, Eid and more.', '/admin/seasons'],
  ];
  return (
    <>
      <button type="button" onClick={() => ui({ guideOpen: true })} aria-label="Preview guide" className="fixed bottom-[78px] right-3 z-40 flex items-center gap-2 rounded-full border border-line bg-paper p-2.5 text-[13px] font-medium shadow-card hover:bg-ink hover:text-paper sm:left-3 sm:right-auto sm:bottom-[74px] sm:px-3.5 sm:py-2 lg:bottom-4 lg:left-4"><ListChecks className="h-4 w-4" /><span className="hidden sm:inline">Preview guide</span></button>
      <Drawer open={open} onClose={() => ui({ guideOpen: false })} side="left" label="Preview guide" width="max-w-[420px]">
        <div className="flex h-[60px] shrink-0 items-center justify-between border-b border-line px-5"><h2 className="text-[20px] font-semibold">Six things to try</h2><button onClick={() => ui({ guideOpen: false })} aria-label="Close guide" className="grid h-11 w-11 place-items-center hover:bg-chalk"><X className="h-5 w-5" /></button></div>
        <div className="flex-1 overflow-y-auto p-5">
          <p className="text-[15px] text-mute">This is a working preview. Orders, stock and settings are kept in this browser only, so feel free to press everything.</p>
          <ol className="mt-5 grid gap-3">
            {steps.map(([t, d, href], i) => (
              <li key={t}><Link href={href} target={href.startsWith('/admin') ? '_blank' : undefined} onClick={() => ui({ guideOpen: false })} className="group flex gap-4 border border-line p-4 hover:border-ink">
                <span className="grid h-8 w-8 shrink-0 place-items-center bg-ink font-semibold text-paper">{i + 1}</span>
                <span><span className="flex items-center gap-1.5 font-semibold group-hover:underline">{t}<ArrowUpRight className="h-4 w-4" /></span><span className="mt-1 block text-[14px] text-mute">{d}</span></span>
              </Link></li>
            ))}
          </ol>
          <div className="mt-6 border-t border-line pt-5">
            <p className="text-[13px] font-semibold">Quick look at a season</p>
            <div className="mt-2 flex flex-wrap gap-2">{[['auto', 'By calendar'], ['christmas', 'Christmas'], ['avurudu', 'Avurudu'], ['vesak', 'Vesak'], ['eid', 'Eid'], ['megasale', 'Mega sale'], ['off', 'None']].map(([id, label]) => { const on = id === 'auto' ? useStore.getState().season.mode === 'auto' : id === 'off' ? useStore.getState().season.mode === 'off' : useStore.getState().season.mode === 'manual' && season?.id === id; return <button key={id} onClick={() => { setSeason(id === 'auto' ? { mode: 'auto' } : id === 'off' ? { mode: 'off' } : { mode: 'manual', manual: id }); ui({ popupSeen: { ...useStore.getState().popupSeen, [id]: false } }); }} className={cls('chip', on ? 'border-ink bg-ink text-paper' : 'hover:border-ink')}>{label}</button>; })}</div>
          </div>
        </div>
      </Drawer>
    </>
  );
}
