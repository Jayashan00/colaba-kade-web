'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Search, User, Heart, ShoppingBag, Menu, Truck, Banknote, ReceiptText, Home, LayoutGrid, Box, Snowflake, ChevronRight, X, MapPin, PackageSearch } from 'lucide-react';
import Logo from './Logo';
import { Drawer } from './ui';
import { Hang } from './Season';
import { useStore, useUser } from '@/lib/store';
import { useSeason, useCart, useHydrated } from '@/lib/hooks';
import { DEPTS } from '@/data/catalogue.mjs';
import { rs, cls } from '@/lib/format';

function Ribbon() {
  const season = useSeason(); const settings = useStore((s) => s.settings); const fxOff = useStore((s) => s.popupSeen.fxOff); const ui = useStore((s) => s.ui);
  const facts = [[Truck, `Island-wide delivery, free over ${rs(settings.delivery.freeOver)}`], [Banknote, 'Cash on delivery'], [ReceiptText, 'Pay by bank slip']];
  const hasFx = season && (season.fx.fall || season.fx.flyby || season.fx.fireworks);
  return (
    <div className="bg-ribbon text-ribbon-ink transition-colors duration-500">
      <div className="wrap flex h-9 items-center gap-5 text-[13px]">
        {season ? (
          <p className="min-w-0 flex-1 truncate"><span className="hidden font-si font-semibold sm:inline">{season.local}</span><span className="mx-2.5 hidden opacity-40 sm:inline">/</span><Link href={season.popup.href || '/shop?offer=1'} className="hover:underline">{season.ribbon}</Link></p>
        ) : (
          <ul className="flex min-w-0 flex-1 items-center gap-7 overflow-hidden whitespace-nowrap">{facts.map(([I, t], i) => <li key={t} className={cls('items-center gap-2', i ? 'hidden md:flex' : 'flex')}><I className="h-3.5 w-3.5" strokeWidth={2} />{t}</li>)}</ul>
        )}
        {hasFx && <button type="button" onClick={() => ui({ popupSeen: { ...useStore.getState().popupSeen, fxOff: !fxOff } })} className="hidden items-center gap-1.5 opacity-80 hover:opacity-100 sm:flex" aria-pressed={!fxOff}><Snowflake className="h-3.5 w-3.5" />{fxOff ? 'Play animation' : 'Pause animation'}</button>}
        <Link href="/track" className="hidden items-center gap-1.5 hover:underline sm:flex"><PackageSearch className="h-3.5 w-3.5" />Track my order</Link>
        <Link href="/about" className={cls('items-center gap-1.5 hover:underline', season ? 'hidden sm:flex' : 'flex')}><MapPin className="h-3.5 w-3.5" />Visit the shop</Link>
      </div>
    </div>
  );
}

function Mega({ dept, onClose }) {
  const products = useStore((s) => s.products), categories = useStore((s) => s.categories);
  const { cats, picks } = useMemo(() => {
    const mine = products.filter((p) => p.published && p.dept === dept.id);
    const ids = [...new Set(mine.map((p) => p.categoryId))];
    return { cats: categories.filter((c) => ids.includes(c.id)).map((c) => ({ ...c, n: mine.filter((p) => p.categoryId === c.id).length })), picks: mine.filter((p) => p.tags.includes('featured') || p.tags.includes('new')).slice(0, 3) };
  }, [products, categories, dept.id]);
  return (
    <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.16 }} className="absolute inset-x-0 top-full z-20 border-b border-line bg-paper shadow-card">
      <div className="wrap grid grid-cols-[260px_1fr] gap-12 py-7">
        <div>
          <Link href={`/shop?dept=${dept.id}`} onClick={onClose} className="flex items-baseline justify-between border-b border-line pb-2 text-lg font-semibold hover:text-mute">Everything for {dept.name.toLowerCase()}<ChevronRight className="h-4 w-4 self-center" /></Link>
          <ul className="mt-2">{cats.map((c) => <li key={c.id}><Link href={`/shop?dept=${dept.id}&cat=${c.id}`} onClick={onClose} className="group flex items-baseline gap-3 py-1.5 hover:underline"><span>{c.name}</span><span className="font-si text-[13px] text-mute">{c.si}</span><span className="ml-auto text-[13px] text-mute tabnum">{c.n}</span></Link></li>)}</ul>
        </div>
        <div className="grid max-w-[640px] grid-cols-3 gap-5">
          {picks.map((p) => (
            <Link key={p.id} href={`/product/${p.slug}`} onClick={onClose} className="group">
              <span className="studio block aspect-[4/5] overflow-hidden"><img src={p.colors[0].front} alt="" className="h-full w-full transition-transform duration-500 group-hover:scale-105" /></span>
              <span className="mt-2 block text-[15px] font-semibold group-hover:underline">{p.name}</span>
              <span className="text-[13px] text-mute">{rs(p.price)}</span>
            </Link>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

// departments that actually have products on the shop
export function useDepts() {
  const products = useStore((s) => s.products);
  return useMemo(() => DEPTS.filter((d) => products.some((p) => p.published && p.dept === d.id)), [products]);
}

export default function Header() {
  const pathname = usePathname(); const season = useSeason(); const hydrated = useHydrated();
  const ui = useStore((s) => s.ui), openAuth = useStore((s) => s.openAuth), wish = useStore((s) => s.wishlist), menuOpen = useStore((s) => s.menuOpen);
  const user = useUser(); const cart = useCart(); const depts = useDepts();
  const [open, setOpen] = useState(null);
  useEffect(() => { setOpen(null); ui({ menuOpen: false }); }, [pathname, ui]);
  const count = hydrated ? cart.count : 0, wishN = hydrated ? wish.length : 0;
  const Badge = ({ n }) => n > 0 ? <span className="absolute right-0 top-0.5 grid h-[17px] min-w-[17px] place-items-center rounded-full bg-tag px-1 text-[10px] font-semibold text-tag-ink tabnum">{n}</span> : null;
  const IconBtn = ({ label, children, ...p }) => <button type="button" aria-label={label} title={label} className="relative grid h-11 w-10 place-items-center hover:text-tag" {...p}>{children}</button>;
  const item = 'relative flex items-center px-3.5 text-[14px] font-medium hover:text-tag';
  return (
    <>
      <Ribbon />
      <header className="sticky top-0 z-50 border-b border-line bg-paper" onMouseLeave={() => setOpen(null)}>
        <div className="wrap flex h-[72px] items-center gap-2 lg:gap-4">
          <button type="button" className="grid h-11 w-10 place-items-center lg:hidden" aria-label="Menu" onClick={() => ui({ menuOpen: true })}><Menu className="h-6 w-6" strokeWidth={1.6} /></button>
          <Link href="/" aria-label="Kolamba Kade home" className="shrink-0"><Logo compact /></Link>
          <nav className="mx-auto hidden h-full items-stretch lg:flex" aria-label="Departments">
            <Link href="/shop?sort=new" onMouseEnter={() => setOpen(null)} className={item}>New arrivals</Link>
            {depts.map((d) => <Link key={d.id} href={`/shop?dept=${d.id}`} onMouseEnter={() => setOpen(d.id)} onFocus={() => setOpen(d.id)} className={cls(item, 'after:absolute after:inset-x-3.5 after:bottom-0 after:h-0.5 after:origin-left after:scale-x-0 after:bg-ink after:transition-transform', open === d.id && 'after:scale-x-100')}>{d.name}</Link>)}
            <Link href="/fitting-room" onMouseEnter={() => setOpen(null)} className={cls(item, 'gap-1.5')}><Box className="h-4 w-4" strokeWidth={1.6} />3D fitting room</Link>
            <Link href="/shop?offer=1" onMouseEnter={() => setOpen(null)} className={cls(item, 'text-tag')}>Offers</Link>
          </nav>
          <div className="ml-auto flex items-center lg:ml-0">
            <IconBtn label="Search" onClick={() => ui({ searchOpen: true })}><Search className="h-[21px] w-[21px]" strokeWidth={1.6} /></IconBtn>
            {hydrated && user ? <Link href="/account" aria-label="My account" title={user.name} className="relative hidden h-11 w-10 place-items-center sm:grid"><span className="grid h-7 w-7 place-items-center rounded-full bg-ink text-[12px] font-semibold text-paper">{user.name.trim()[0]?.toUpperCase()}</span></Link> : <span className="hidden sm:block"><IconBtn label="Sign in" onClick={() => openAuth('in')}><User className="h-[21px] w-[21px]" strokeWidth={1.6} /></IconBtn></span>}
            <Link href="/wishlist" aria-label="Saved items" className="relative hidden h-11 w-10 place-items-center hover:text-tag sm:grid"><Heart className="h-[21px] w-[21px]" strokeWidth={1.6} /><Badge n={wishN} /></Link>
            <IconBtn id="bag-btn" label={`Bag, ${count} items`} onClick={() => ui({ cartOpen: true })}><ShoppingBag className="h-[21px] w-[21px]" strokeWidth={1.6} /><Badge n={count} /></IconBtn>
          </div>
        </div>
        <AnimatePresence>{open && <Mega key={open} dept={DEPTS.find((d) => d.id === open)} onClose={() => setOpen(null)} />}</AnimatePresence>
        {hydrated && season?.fx.hang && !open && pathname === '/' && <Hang names={season.fx.hang} />}
      </header>
      <MobileMenu open={menuOpen} onClose={() => ui({ menuOpen: false })} />
    </>
  );
}

function MobileMenu({ open, onClose }) {
  const categories = useStore((s) => s.categories), products = useStore((s) => s.products), openAuth = useStore((s) => s.openAuth); const user = useUser();
  const depts = useDepts(); const [dept, setDept] = useState('women');
  const cats = useMemo(() => { const ids = [...new Set(products.filter((p) => p.dept === dept).map((p) => p.categoryId))]; return categories.filter((c) => ids.includes(c.id)); }, [categories, products, dept]);
  return (
    <Drawer open={open} onClose={onClose} side="left" label="Menu" width="max-w-[400px]">
      <div className="flex h-[60px] items-center justify-between border-b border-line px-4"><Logo compact /><button onClick={onClose} aria-label="Close menu" className="grid h-11 w-11 place-items-center"><X className="h-6 w-6" /></button></div>
      <div className="flex border-b border-line">{depts.map((d) => <button key={d.id} onClick={() => setDept(d.id)} className={cls('flex-1 border-b-[3px] px-1 py-3 text-[13px] font-semibold', dept === d.id ? 'border-ink' : 'border-transparent text-mute')}>{d.name}</button>)}</div>
      <div className="flex-1 overflow-y-auto px-4 py-2">
        <Link href={`/shop?dept=${dept}`} className="flex items-center justify-between border-b border-line py-3.5 font-semibold">See everything<ChevronRight className="h-4 w-4" /></Link>
        {cats.map((c) => <Link key={c.id} href={`/shop?dept=${dept}&cat=${c.id}`} className="flex items-baseline gap-3 border-b border-line py-3.5"><span className="text-[17px]">{c.name}</span><span className="font-si text-sm text-mute">{c.si}</span><ChevronRight className="ml-auto h-4 w-4 self-center text-mute" /></Link>)}
        <Link href="/shop?offer=1" className="mt-4 flex items-center justify-between bg-tag px-4 py-3.5 font-semibold text-tag-ink">Offers<ChevronRight className="h-4 w-4" /></Link>
        <Link href="/fitting-room" className="mt-2 flex items-center justify-between bg-ink px-4 py-3.5 font-semibold text-paper"><span className="flex items-center gap-2"><Box className="h-4 w-4" />3D fitting room</span><ChevronRight className="h-4 w-4" /></Link>
        <div className="mt-5 grid gap-1 text-[15px]">
          {user ? <Link href="/account" className="py-2 font-semibold">My account ({user.name})</Link> : <button className="py-2 text-left font-semibold" onClick={() => { onClose(); openAuth('in'); }}>Sign in or create an account</button>}
          <Link href="/track" className="py-2">Track my order</Link><Link href="/about" className="py-2">Visit the shop</Link><Link href="/about#delivery" className="py-2">Delivery and returns</Link>
        </div>
      </div>
    </Drawer>
  );
}

export function MobileBar() {
  const pathname = usePathname(); const ui = useStore((s) => s.ui); const cart = useCart(); const hydrated = useHydrated();
  const items = [['/', Home, 'Home'], ['/shop', LayoutGrid, 'Shop'], ['/fitting-room', Box, 'Try in 3D'], ['/account', User, 'Account']];
  return (
    <nav aria-label="Quick links" className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-line bg-paper pb-[env(safe-area-inset-bottom)] lg:hidden">
      {items.map(([href, I, label]) => { const on = href === '/' ? pathname === '/' : pathname.startsWith(href); return <Link key={href} href={href} className={cls('flex h-[58px] flex-col items-center justify-center gap-1 text-[11px] font-semibold', on ? 'text-ink' : 'text-mute')}><I className="h-[21px] w-[21px]" strokeWidth={on ? 2.4 : 1.8} />{label}</Link>; })}
      <button id="bag-tab" type="button" onClick={() => ui({ cartOpen: true })} className="relative flex h-[58px] flex-col items-center justify-center gap-1 text-[11px] font-semibold text-mute"><span className="relative"><ShoppingBag className="h-[21px] w-[21px]" strokeWidth={1.8} />{hydrated && cart.count > 0 && <span className="absolute -right-2.5 -top-1.5 grid h-[17px] min-w-[17px] place-items-center rounded-full bg-tag px-1 text-[10px] font-bold text-tag-ink">{cart.count}</span>}</span>Bag</button>
    </nav>
  );
}
