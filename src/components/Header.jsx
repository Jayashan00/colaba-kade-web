'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Search, User, Heart, ShoppingBag, Menu, Home, LayoutGrid, Box, ChevronDown, ChevronRight, X, ArrowUpRight } from 'lucide-react';
import { Mark } from './Logo';
import { Drawer } from './ui';
import { Pic } from './Media';
import { useStore, useUser } from '@/lib/store';
import { useCart, useHydrated, useSite } from '@/lib/hooks';
import { DEPTS } from '@/data/catalogue.mjs';
import { cls } from '@/lib/format';

// departments that actually have products on the shop
export function useDepts() {
  const products = useStore((s) => s.products);
  return useMemo(() => DEPTS.filter((d) => products.some((p) => p.published && p.dept === d.id)), [products]);
}
// The menu is built from what is on the shelves: a department appears once it has products, and so does each category
// inside it. A product or category added in the admin panel shows up here without anyone editing the menu.
export function useMenu() {
  const products = useStore((s) => s.products), categories = useStore((s) => s.categories), site = useSite();
  return useMemo(() => DEPTS.map((d) => {
    const mine = products.filter((p) => p.published && p.dept === d.id); if (!mine.length) return null;
    const cats = categories.filter((c) => mine.some((p) => p.categoryId === c.id)).map((c) => ({ label: c.name, href: `/shop?dept=${d.id}&cat=${c.id}` }));
    const brands = [...new Set(mine.map((p) => p.brand).filter(Boolean))].slice(0, 4).map((b) => ({ label: b, href: `/shop?dept=${d.id}&brand=${encodeURIComponent(b)}` }));
    const top = [...mine].sort((a, b) => (b.sold || 0) - (a.sold || 0)).slice(0, 6).map((p) => ({ label: p.name, href: `/product/${p.slug}` }));
    const by = [{ label: 'New arrivals', href: `/shop?dept=${d.id}&sort=new` }, { label: 'Best sellers', href: `/shop?dept=${d.id}&sort=popular` }, { label: 'On offer', href: `/shop?dept=${d.id}&offer=1` }, { label: 'Under Rs 2,000', href: `/shop?dept=${d.id}&max=2000` }, ...brands];
    return { ...d, pic: site.menu?.[d.id] || mine[0].colors[0].front, cols: [cats, by, top], count: mine.length };
  }).filter(Boolean), [products, categories, site.menu]);
}

const SHORT = { kids: 'Kids', home: 'Home' };

function Announce() {
  const site = useSite(), closed = useStore((s) => s.announceClosed), hydrated = useHydrated();
  if (!site.announce?.on || !site.announce.text || (hydrated && closed)) return null;
  return (
    <div className="relative bg-[#ececec] px-10 py-2 text-center text-[12.5px] font-semibold uppercase tracking-[.04em] text-navy sm:text-[13.5px]">
      {site.announce.text}
      <button type="button" aria-label="Close this message" onClick={() => useStore.setState({ announceClosed: true })} className="absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center hover:bg-black/10"><X className="h-4 w-4" /></button>
    </div>
  );
}

function Currency({ dark = true }) {
  const cur = useStore((s) => s.currency), on = useStore((s) => s.settings.currency?.usd), hydrated = useHydrated();
  const [open, setOpen] = useState(false); const ref = useRef(null);
  useEffect(() => { if (!open) return; const f = (e) => { if (!ref.current?.contains(e.target)) setOpen(false); }; document.addEventListener('pointerdown', f); return () => document.removeEventListener('pointerdown', f); }, [open]);
  if (!on) return null;
  const code = hydrated ? cur : 'LKR'; const flag = (c) => (c === 'USD' ? '/flags/us.svg' : '/flags/lk.svg');
  return (
    <div ref={ref} className="relative">
      <button type="button" aria-haspopup="listbox" aria-expanded={open} aria-label={`Prices shown in ${code}. Change currency`} onClick={() => setOpen(!open)} className={cls('flex h-10 items-center gap-2 rounded-full px-3 text-[12.5px] font-semibold', dark ? 'border border-white/25 text-white hover:bg-white/10' : 'border border-line')}>
        <img src={flag(code)} alt="" className="h-[14px] w-[19px] rounded-[2px] object-cover" />{code}<ChevronDown className="h-3.5 w-3.5" />
      </button>
      {open && <ul role="listbox" className="absolute right-0 top-12 z-50 w-40 overflow-hidden rounded-xl bg-paper py-1 text-ink shadow-pop">
        {[['LKR', 'Sri Lankan rupee'], ['USD', 'US dollar']].map(([c, n]) => <li key={c}><button type="button" role="option" aria-selected={c === code} onClick={() => { useStore.setState({ currency: c }); setOpen(false); }} className={cls('flex w-full items-center gap-2.5 px-3 py-2.5 text-left text-[13px] hover:bg-chalk', c === code && 'font-bold')}><img src={flag(c)} alt="" className="h-[14px] w-[19px] rounded-[2px] object-cover" /><span>{c}<span className="block text-[11px] font-normal text-mute">{n}</span></span></button></li>)}
      </ul>}
    </div>
  );
}

function Mega({ dept, onClose }) {
  const heads = ['Categories', 'Shop by', 'Most loved'];
  return (
    <div className="absolute inset-x-0 top-[64px] z-50 flex justify-center"><motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.16 }}
      className="grid w-[min(1080px,100%)] grid-cols-[340px_1fr] overflow-hidden rounded-2xl bg-paper text-ink shadow-pop">
      <Link href={`/shop?dept=${dept.id}`} onClick={onClose} className="relative block min-h-[400px] bg-chalk"><Pic src={dept.pic} alt={`${dept.name} collection`} className="absolute inset-0 h-full w-full object-cover object-top" /></Link>
      <div className="p-7">
        <Link href={`/shop?dept=${dept.id}`} onClick={onClose} className="text-[19px] font-bold uppercase tracking-[.02em] hover:underline">View {dept.name}&rsquo;s collections</Link>
        <div className="mt-5 grid grid-cols-3 gap-x-8">
          {dept.cols.map((col, i) => <div key={i}><p className="mb-2 text-[11px] font-bold uppercase tracking-[.14em] text-mute">{heads[i]}</p><ul>{col.map((l) => <li key={l.href + l.label}><Link href={l.href} onClick={onClose} className="block py-[7px] text-[15.5px] text-[#444] hover:text-ink hover:underline">{l.label}</Link></li>)}</ul></div>)}
        </div>
      </div>
    </motion.div></div>
  );
}

export default function Header() {
  const pathname = usePathname(); const hydrated = useHydrated(); const menu = useMenu();
  const ui = useStore((s) => s.ui), openAuth = useStore((s) => s.openAuth), wish = useStore((s) => s.wishlist), menuOpen = useStore((s) => s.menuOpen);
  const user = useUser(); const cart = useCart(); const count = hydrated ? cart.count : 0;
  const hasOffers = useStore((s) => s.offers.some((o) => o.active));
  const [open, setOpen] = useState(null); const [sub, setSub] = useState(null); const timer = useRef(null);
  useEffect(() => { setOpen(null); ui({ menuOpen: false }); }, [pathname, ui]);
  const enter = (id) => { clearTimeout(timer.current); setOpen(id); }; const leave = () => { timer.current = setTimeout(() => setOpen(null), 160); };
  const item = 'flex h-10 items-center gap-1 rounded-full px-3 text-[12px] font-semibold uppercase tracking-[.09em] text-white/90 transition-colors hover:bg-white/10 hover:text-white';
  const openDept = menu.find((d) => d.id === open);
  return (
    <>
      <Announce />
      <header className="sticky top-0 z-40 h-0">
        <div className="absolute inset-x-2 top-2 sm:inset-x-4" onMouseLeave={leave}>
          <div className="relative mx-auto flex h-[58px] max-w-[1400px] items-center gap-1 rounded-full bg-ink px-2 text-white shadow-[0_10px_30px_-10px_rgb(0_0_0/.55)] sm:px-3">
            <button type="button" className="round-btn border-0 xl:hidden" aria-label="Open the menu" onClick={() => ui({ menuOpen: true })}><Menu className="h-5 w-5" /></button>
            <nav aria-label="Main" className="hidden items-center xl:flex">
              <Link href="/" aria-label="Home" className={cls(item, 'px-2.5')}><Home className="h-[17px] w-[17px]" fill="currentColor" /></Link>
              <Link href="/shop" className={item} onMouseEnter={() => enter(null)}>Shop</Link>
              {menu.map((d) => (
                <div key={d.id} onMouseEnter={() => enter(d.id)}>
                  <button type="button" aria-expanded={open === d.id} onClick={() => setOpen(open === d.id ? null : d.id)} className={cls(item, open === d.id && 'bg-white/15 text-white')}>{SHORT[d.id] || d.name}<ChevronDown className={cls('h-3.5 w-3.5 transition-transform', open === d.id && 'rotate-180')} /></button>
                </div>
              ))}
            </nav>
            <Link href="/" aria-label="Kolamba Kade, home" className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center gap-2.5">
              <Mark invert className="h-[42px] w-auto" /><span className="hidden text-[15px] font-bold uppercase tracking-[.2em] min-[1500px]:block">Kolamba Kade</span>
            </Link>
            <div className="ml-auto flex items-center gap-1.5">
              <nav aria-label="More" className="mr-1 hidden items-center xl:flex" onMouseEnter={() => enter(null)}>
                <Link href="/showroom" className={item}><Box className="h-[15px] w-[15px]" />3D</Link>
                <Link href="/gift-cards" className={item}>Vouchers</Link>
                {hasOffers && <Link href="/shop?offer=1" className={cls(item, 'relative')}>Offers<span className="absolute -top-2 right-0 rounded-sm bg-paper px-1.5 py-[3px] text-[9.5px] font-bold normal-case leading-none tracking-normal text-ink after:absolute after:left-1/2 after:top-full after:-ml-[3px] after:border-[3px] after:border-transparent after:border-t-paper">Hot</span></Link>}
              </nav>
              <span className="hidden md:block"><Currency /></span>
              <button type="button" className="round-btn" aria-label="Search the shop" onClick={() => ui({ searchOpen: true })}><Search className="h-[17px] w-[17px]" /></button>
              <button type="button" className="round-btn hidden sm:grid" aria-label={user ? 'Your account' : 'Sign in'} onClick={() => (user ? (window.location.href = '/account') : openAuth('in'))}><User className="h-[17px] w-[17px]" /></button>
              <Link href="/wishlist" className="round-btn relative hidden sm:grid" aria-label={`Saved items, ${hydrated ? wish.length : 0}`}><Heart className="h-[17px] w-[17px]" />{hydrated && wish.length > 0 && <span className="absolute -right-1 -top-1 grid h-[17px] min-w-[17px] place-items-center rounded-full bg-tag px-1 text-[10px] font-bold text-tag-ink">{wish.length}</span>}</Link>
              <button id="bag-btn" type="button" className="round-btn relative" aria-label={`Bag, ${count} items`} onClick={() => ui({ cartOpen: true })}><ShoppingBag className="h-[17px] w-[17px]" />{count > 0 && <span className="absolute -right-1 -top-1 grid h-[17px] min-w-[17px] place-items-center rounded-full bg-tag px-1 text-[10px] font-bold text-tag-ink">{count}</span>}</button>
            </div>
          </div>
          <AnimatePresence>{openDept && <div onMouseEnter={() => enter(openDept.id)}><Mega key={openDept.id} dept={openDept} onClose={() => setOpen(null)} /></div>}</AnimatePresence>
        </div>
      </header>

      <Drawer open={menuOpen} onClose={() => ui({ menuOpen: false })} side="left" label="Menu" width="max-w-[380px]">
        <div className="flex items-center justify-between bg-ink px-4 py-3 text-white"><Mark invert className="h-10 w-auto" /><button type="button" aria-label="Close the menu" className="round-btn" onClick={() => ui({ menuOpen: false })}><X className="h-5 w-5" /></button></div>
        <div className="flex-1 overflow-y-auto px-4 pb-8">
          <Link href="/shop" className="flex items-center justify-between border-b border-line py-4 text-[15px] font-bold uppercase tracking-[.06em]">Shop everything<ChevronRight className="h-4 w-4" /></Link>
          {menu.map((d) => (
            <div key={d.id} className="border-b border-line">
              <button type="button" aria-expanded={sub === d.id} onClick={() => setSub(sub === d.id ? null : d.id)} className="flex w-full items-center justify-between py-4 text-[15px] font-bold uppercase tracking-[.06em]">{d.name}<ChevronDown className={cls('h-4 w-4 transition-transform', sub === d.id && 'rotate-180')} /></button>
              {sub === d.id && <div className="pb-4"><Link href={`/shop?dept=${d.id}`} className="mb-3 block overflow-hidden rounded-xl bg-chalk"><Pic src={d.pic} alt="" className="h-36 w-full object-cover object-top" /></Link><ul className="grid grid-cols-2 gap-x-4">{[{ label: `All ${d.name.toLowerCase()}`, href: `/shop?dept=${d.id}` }, ...d.cols[0], ...d.cols[1].slice(0, 3)].map((l) => <li key={l.href + l.label}><Link href={l.href} className="block py-2 text-[14.5px] text-[#444]">{l.label}</Link></li>)}</ul></div>}
            </div>
          ))}
          {[['/showroom', '3D showroom'], ['/fitting-room', '3D fitting room'], ['/gift-cards', 'Gift vouchers'], ['/shop?offer=1', 'Offers'], ['/track', 'Track my order'], ['/account', 'My account'], ['/wishlist', 'Saved items'], ['/about', 'Visit the shop']].map(([h, l]) => <Link key={h} href={h} className="flex items-center justify-between border-b border-line py-3.5 text-[15px] font-semibold">{l}{h === '/shop?offer=1' ? <span className="rounded-sm bg-tag px-1.5 py-0.5 text-[10px] font-bold text-tag-ink">Hot</span> : <ArrowUpRight className="h-4 w-4 text-mute" />}</Link>)}
          <div className="mt-5"><Currency dark={false} /></div>
        </div>
      </Drawer>
    </>
  );
}

export function MobileBar() {
  const pathname = usePathname(); const ui = useStore((s) => s.ui); const cart = useCart(); const hydrated = useHydrated();
  const items = [['/', Home, 'Home'], ['/shop', LayoutGrid, 'Shop'], ['/showroom', Box, '3D'], ['/account', User, 'Account']];
  return (
    <nav aria-label="Quick links" className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-line bg-paper pb-[env(safe-area-inset-bottom)] lg:hidden">
      {items.map(([href, I, label]) => { const on = href === '/' ? pathname === '/' : pathname.startsWith(href); return <Link key={href} href={href} className={cls('flex h-[58px] flex-col items-center justify-center gap-1 text-[11px] font-semibold', on ? 'text-ink' : 'text-mute')}><I className="h-[21px] w-[21px]" strokeWidth={on ? 2.4 : 1.8} />{label}</Link>; })}
      <button id="bag-tab" type="button" onClick={() => ui({ cartOpen: true })} className="relative flex h-[58px] flex-col items-center justify-center gap-1 text-[11px] font-semibold text-mute"><span className="relative"><ShoppingBag className="h-[21px] w-[21px]" strokeWidth={1.8} />{hydrated && cart.count > 0 && <span className="absolute -right-2.5 -top-1.5 grid h-[17px] min-w-[17px] place-items-center rounded-full bg-tag px-1 text-[10px] font-bold text-tag-ink">{cart.count}</span>}</span>Bag</button>
    </nav>
  );
}
