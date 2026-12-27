'use client';
import Link from 'next/link';
import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { Box, Heart, ChevronDown, ChevronRight, Truck, Banknote, ReceiptText, RotateCcw, Share2, PackageX } from 'lucide-react';
import Viewer3D, { has3D } from '@/components/three/Viewer3D';
import { BuyBox, MatchWith, ProductCard, SizeTable, firstColor, firstSize, whoOf, FreeTag, Instalments, BrandMark } from '@/components/Product';
import { Price, SwingTag, Brand, Empty } from '@/components/ui';
import { useStore, colorOf } from '@/lib/store';
import { usePrice, useHydrated } from '@/lib/hooks';
import { recommend } from '@/lib/sizing';
import { DISTRICTS, etaFor, deliveryFee } from '@/lib/districts';
import { rs, cls, day, waLink } from '@/lib/format';

function Fold({ title, children, open: o = false, id }) {
  const [open, setOpen] = useState(o);
  return (
    <div className="border-b border-line" id={id}>
      <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} className="flex w-full items-center justify-between py-4 text-left text-[17px] font-semibold">{title}<ChevronDown className={cls('h-5 w-5 transition-transform', open && 'rotate-180')} /></button>
      <AnimatePresence initial={false}>{open && <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden"><div className="pb-5 text-[15px] leading-relaxed">{children}</div></motion.div>}</AnimatePresence>
    </div>
  );
}
function DeliveryEstimate() {
  const settings = useStore((s) => s.settings); const [d, setD] = useState('Colombo'); const hydrated = useHydrated();
  const eta = hydrated ? etaFor(settings, d) : null, fee = deliveryFee(settings, d, 'delivery', 0);
  return (
    <div className="mt-6 border border-line p-4">
      <label className="flex flex-wrap items-center gap-x-3 gap-y-2 text-[15px]"><Truck className="h-5 w-5" /><span className="font-semibold">Deliver to</span><select className="field w-auto min-w-[150px] py-1.5" value={d} onChange={(e) => setD(e.target.value)}>{DISTRICTS.map((x) => <option key={x.name}>{x.name}</option>)}</select></label>
      <p className="mt-2 text-[15px]">{eta ? <>Arrives <b>{day(eta.from)} to {day(eta.to)}</b> if you order now. </> : null}Delivery {rs(fee)}, free over {rs(settings.delivery.freeOver)}.</p>
      <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-[13px] text-mute">{settings.payments.cod && <li className="flex items-center gap-1.5"><Banknote className="h-4 w-4" />Cash on delivery</li>}{settings.payments.bank && <li className="flex items-center gap-1.5"><ReceiptText className="h-4 w-4" />Bank slip</li>}<li className="flex items-center gap-1.5"><RotateCcw className="h-4 w-4" />Exchange within 7 days</li></ul>
    </div>
  );
}

function ProductView() {
  const { slug } = useParams(); const sp = useSearchParams(); const hydrated = useHydrated();
  const products = useStore((s) => s.products), categories = useStore((s) => s.categories), fit = useStore((s) => s.fit), seen = useStore((s) => s.seen), recent = useStore((s) => s.recent), shop = useStore((s) => s.settings.shop);
  const wished = useStore((s) => s.wishlist), toggleWish = useStore((s) => s.toggleWish), toast = useStore((s) => s.toast), unit = useStore((s) => s.unit) || 'cm';
  const product = products.find((p) => p.slug === slug);
  const pr = usePrice(product);
  const [color, setColor] = useState(''); const [size, setSize] = useState(''); const [tab, setTab] = useState('photo'); const [shot, setShot] = useState(0);
  const media = useRef(null);
  useEffect(() => {
    if (!product) return;
    const want = sp.get('colour'); const c = product.colors.some((x) => x.name === want) ? want : firstColor(product);
    const rec = product.chart ? recommend(product.chart, { ...(fit?.[whoOf(product)] || {}), who: whoOf(product) }) : null;
    setColor(c); setSize(firstSize(product, c, rec?.size)); setTab(product.model3d?.enabled && sp.get('view') !== 'photo' ? '3d' : 'photo'); setShot(0);
  }, [product?.id, hydrated]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (product && hydrated) seen(product.id); }, [product?.id, hydrated]); // eslint-disable-line react-hooks/exhaustive-deps
  const related = useMemo(() => (product ? products.filter((p) => p.published && p.id !== product.id && (p.categoryId === product.categoryId || p.dept === product.dept)).sort((a, b) => (b.categoryId === product.categoryId ? 1 : 0) - (a.categoryId === product.categoryId ? 1 : 0)).slice(0, 4) : []), [products, product]);
  const lately = useMemo(() => (product ? recent.filter((id) => id !== product.id).map((id) => products.find((p) => p.id === id)).filter(Boolean).slice(0, 4) : []), [recent, products, product]);

  if (!product) return <div className="wrap"><Empty icon={PackageX} title="We could not find that item">It may have sold out and been taken down. <Link className="link font-semibold text-ink" href="/shop">See what is in the shop</Link>.</Empty></div>;
  const cat = categories.find((c) => c.id === product.categoryId); const c = colorOf(product, color || product.colors[0].name); const three = has3D(product, c);
  // photographs first, then the garment on its own (front and back) exactly as the 3D view uses it
  const shots = [...[c.front, c.back, c.alt].filter(Boolean).map((src) => ({ src, kind: 'photo' })), ...[c.cut?.front, c.cut?.back].filter(Boolean).map((src) => ({ src, kind: 'cut' }))];
  const isWished = hydrated && wished.includes(product.id);
  const url = typeof window !== 'undefined' ? window.location.href : '';
  return (
    <div className="wrap pb-6 pt-5 lg:pt-8">
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1 text-[13px] text-mute"><Link href="/shop" className="hover:underline">Shop</Link><ChevronRight className="h-3.5 w-3.5" /><Link href={`/shop?cat=${cat?.id}`} className="hover:underline">{cat?.name}</Link><ChevronRight className="h-3.5 w-3.5" /><span className="text-ink">{product.name}</span></nav>
      <div className="mt-4 grid grid-cols-1 gap-x-12 gap-y-7 lg:grid-cols-[minmax(0,1.12fr)_minmax(0,1fr)]">
        <div className="lg:sticky lg:top-[92px] lg:self-start">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-[76px_minmax(0,1fr)]">
            <div className="no-scrollbar order-2 flex gap-2 overflow-x-auto sm:order-1 sm:flex-col sm:overflow-visible">
              {three && <button type="button" onClick={() => setTab('3d')} aria-pressed={tab === '3d'} className={cls('flex h-[92px] w-[74px] shrink-0 flex-col items-center justify-center gap-1 border text-[12px] font-medium', tab === '3d' ? 'border-ink bg-ink text-paper' : 'border-line hover:border-ink')}><Box className="h-5 w-5" strokeWidth={1.5} />3D view</button>}
              {shots.map((sh, i) => <button key={sh.src} type="button" onClick={() => { setTab('photo'); setShot(i); }} aria-label={sh.kind === 'cut' ? 'The garment on its own' : `Photo ${i + 1}`} aria-pressed={tab === 'photo' && shot === i} className={cls('h-[92px] w-[74px] shrink-0 overflow-hidden border bg-[#f4f4f4]', tab === 'photo' && shot === i ? 'border-ink' : 'border-transparent hover:border-line')}><img src={sh.src} alt="" className={cls('h-full w-full', sh.kind === 'cut' ? 'object-contain p-1.5' : cls('object-cover', product.fit === 'bottom' ? 'object-bottom' : 'object-top'))} /></button>)}
            </div>
            <div ref={media} className="relative order-1 sm:order-2">
              {three && tab === '3d' && color ? <Viewer3D key={product.id} product={product} color={color} size={size} unit={unit} />
                : <div className="relative aspect-[4/5] overflow-hidden bg-[#f4f4f4]"><AnimatePresence mode="wait"><motion.img key={(shots[shot] || shots[0])?.src} src={(shots[shot] || shots[0])?.src} alt={`${product.name} in ${c.name}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }} className={cls('absolute inset-0 h-full w-full', (shots[shot] || shots[0])?.kind === 'cut' ? 'object-contain p-8' : cls('object-cover', product.fit === 'bottom' ? 'object-bottom' : 'object-top'))} /></AnimatePresence></div>}
              {hydrated && pr.pct > 0 && tab !== '3d' && <span className="pointer-events-none absolute left-3 top-3"><SwingTag className="!px-2.5 !py-1.5 !text-[14px]">-{pr.pct}%</SwingTag></span>}
              {three && tab !== '3d' && <button type="button" onClick={() => setTab('3d')} className="absolute bottom-3 right-3 flex items-center gap-2 rounded-full bg-ink px-4 py-2.5 text-[13px] font-medium text-paper shadow-card hover:bg-tag hover:text-tag-ink"><Box className="h-4 w-4" />See it in 3D</button>}
            </div>
          </div>
          {three && tab === '3d' && <p className="mt-2 text-[13px] text-mute sm:pl-[88px]">Built from the real photographs of this garment. Change the colour or the size and it changes here. The ruler button lays the measurements of the chosen size on it.</p>}
        </div>
        <div>
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-mute"><BrandMark name={product.brand} className="text-[13px] uppercase text-ink" /><span>{[cat?.name, (product.material || '').toLowerCase()].filter(Boolean).join(', ')}</span>{product.code && <span>Code: <b className="font-semibold text-ink">{product.code}</b></span>}</p>
          <h1 className="display mt-1 text-[22px] sm:text-[26px]">{product.name}</h1>
          <p className="mt-1.5 font-si text-lg text-mute">{product.si}</p>
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1"><Price product={product} big />{hydrated && pr.offer && <span className="bg-tag px-2 py-0.5 text-[13px] font-semibold text-tag-ink">{pr.offer.name}</span>}</div>
          <FreeTag price={pr.price} className="mt-2" />
          <Instalments price={hydrated ? pr.price : product.price} className="mt-2 !text-[13px]" />
          <p className="mt-4 max-w-[58ch] text-[17px] text-mute">{product.desc}</p>
          <div className="mt-6 border-t border-line pt-6">{color && <BuyBox product={product} color={color} setColor={(n) => { setColor(n); setShot(0); }} size={size} setSize={setSize} imgRef={media} guide />}</div>
          <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-[15px]">
            <button type="button" className="flex items-center gap-2 font-semibold hover:underline" onClick={() => toggleWish(product.id)} aria-pressed={isWished}><Heart className={cls('h-[18px] w-[18px]', isWished && 'fill-alert text-alert')} />{isWished ? 'Saved' : 'Save for later'}</button>
            <button type="button" className="flex items-center gap-2 font-semibold hover:underline" onClick={() => { if (navigator.share) navigator.share({ title: product.name, url }).catch(() => {}); else navigator.clipboard?.writeText(url).then(() => toast('Link copied')); }}><Share2 className="h-[18px] w-[18px]" />Share</button>
            <a className="flex items-center gap-2 font-semibold hover:underline" href={waLink(shop.whatsapp, `Hello, I have a question about ${product.name} (${color}${size ? ', ' + size : ''}). ${url}`)} target="_blank" rel="noreferrer"><Brand name="whatsapp" className="h-[18px] w-[18px]" />Ask about this item</a>
          </div>
          <DeliveryEstimate />
          <MatchWith product={product} color={color || product.colors[0].name} />
          <div className="mt-8 border-t border-line">
            <Fold title="Fabric and care" open>
              <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1.5"><dt className="text-mute">Fabric</dt><dd>{product.material}</dd><dt className="text-mute">Made by</dt><dd>{product.brand}</dd>{product.unit === 'm' && <><dt className="text-mute">Sold</dt><dd>By the metre, in half-metre steps</dd></>}<dt className="text-mute">Care</dt><dd>{/silk|georgette|chiffon|net/i.test(product.material) ? 'Hand wash cold or dry clean. Dry in the shade.' : /denim/i.test(product.material) ? 'Wash inside out with dark colours. Do not bleach.' : 'Machine wash at 30°. Dry in the shade to keep the colour.'}</dd><dt className="text-mute">Item code</dt><dd className="tabnum">{product.variants.find((v) => v.color === color && v.size === size)?.sku || product.variants[0].sku}</dd></dl>
            </Fold>
            {product.chart && <Fold title="Full size chart" id="sizes"><SizeTable chartId={product.chart} active={size} sizes={product.sizes} /></Fold>}
            <Fold title="Delivery and returns"><p>We deliver island-wide by courier. Orders are confirmed by the shop, usually within ten minutes during opening hours, and you get a delivery number to follow the parcel.</p><p className="mt-2">Something not right? Bring it back or send it back within 7 days, unworn and with its tag, and we will exchange it. <Link href="/about#delivery" className="link font-semibold">Read the full terms</Link>.</p></Fold>
          </div>
        </div>
      </div>
      {related.length > 0 && <section className="pt-16 lg:pt-24"><h2 className="display text-[22px] sm:text-[26px]">More like this</h2><div className="mt-6 grid grid-cols-2 gap-x-2.5 gap-y-8 md:grid-cols-4">{related.map((p) => <ProductCard key={p.id} product={p} />)}</div></section>}
      {hydrated && lately.length > 0 && <section className="pt-16"><h2 className="display text-[22px] sm:text-[26px]">You looked at these</h2><div className="mt-6 grid grid-cols-2 gap-x-2.5 gap-y-8 md:grid-cols-4">{lately.map((p) => <ProductCard key={p.id} product={p} />)}</div></section>}
    </div>
  );
}
export default function ProductPage() { return <Suspense fallback={<div className="wrap py-24 text-mute">Fetching it from the shelf…</div>}><ProductView /></Suspense>; }
