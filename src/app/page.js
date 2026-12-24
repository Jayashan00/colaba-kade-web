'use client';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, EffectFade, EffectCoverflow, Navigation, Pagination } from 'swiper/modules';
import { ArrowRight, Box, Banknote, ReceiptText, Truck, PackageCheck, Ruler, Palette, Store, MapPin, Clock, Phone } from 'lucide-react';
import Viewer3D from '@/components/three/Viewer3D';
import { ProductCard, firstColor } from '@/components/Product';
import { SwingTag, Swatch, Brand } from '@/components/ui';
import { Art } from '@/components/Season';
import Countdown from '@/components/Countdown';
import { useStore, priceOf, totalStock } from '@/lib/store';
import { useSeason, useHydrated, useInView } from '@/lib/hooks';
import { rs, cls, waLink } from '@/lib/format';

const SLIDES = [
  { img: '/banners/hero-1.webp', pos: '18% 40%', title: 'New colours for the new season', sub: 'Fresh T-shirts, tops and leggings, just unpacked at the shop.', cta: 'Shop women', href: '/shop?dept=women' },
  { img: '/banners/hero-2.webp', pos: '12% 55%', title: 'Light layers for cool mornings', sub: 'Hoodies and jackets for the hill country and the office air-con.', cta: 'Shop hoodies and jackets', href: '/shop?cat=outer' },
  { img: '/banners/hero-3.webp', pos: '30% 30%', title: 'See it in 3D before you buy', sub: 'Turn any garment round, check your size, then order with cash on delivery.', cta: 'Open the 3D fitting room', href: '/fitting-room' },
];

function Hero() {
  const season = useSeason(); const hydrated = useHydrated();
  const slides = useMemo(() => (hydrated && season ? [{ img: '/banners/hero-4.webp', pos: '40% 60%', title: season.greet, local: season.local, sub: season.ribbon, cta: 'Shop the offers', href: season.popup.href || '/shop?offer=1', art: season.art }, ...SLIDES] : SLIDES), [season, hydrated]);
  return (
    <section className="hero relative" aria-label="Highlights">
      <Swiper key={slides.length} modules={[Autoplay, EffectFade, Navigation, Pagination]} effect="fade" loop navigation pagination={{ clickable: true }} autoplay={{ delay: 5500, disableOnInteraction: false }} className="h-[92vw] max-h-[620px] min-h-[380px] sm:h-[46vw]">
        {slides.map((s, i) => (
          <SwiperSlide key={s.img}>
            <div className="relative h-full w-full overflow-hidden bg-[#1b2b3a]">
              <img src={s.img} alt="" className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: s.pos }} loading={i ? 'lazy' : 'eager'} />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent sm:bg-gradient-to-l sm:from-black/55 sm:via-black/15" />
              <div className="wrap absolute inset-0 flex items-end pb-14 sm:items-center sm:justify-end sm:pb-0">
                <div className="max-w-[520px] text-white sm:w-[46%]">
                  {s.art && <Art name={s.art} className="mb-3 h-16 w-16 sm:h-24 sm:w-24" />}
                  {s.local && <p className="font-si text-[19px] font-semibold sm:text-[24px]">{s.local}</p>}
                  <h2 className="text-[30px] font-semibold leading-[1.1] sm:text-[46px]">{s.title}</h2>
                  <p className="mt-3 text-[15px] text-white/90 sm:text-[17px]">{s.sub}</p>
                  <Link href={s.href} className="btn-white mt-6">{s.cta}</Link>
                </div>
              </div>
            </div>
          </SwiperSlide>
        ))}
      </Swiper>
    </section>
  );
}

function Tile({ href, title, img, pos = '50% 0', className = '', multiply = false, children }) {
  return (
    <Link href={href} className={cls('group relative block overflow-hidden bg-[#f1f1f1]', className)}>
      {img && <img src={img} alt="" loading="lazy" className={cls('absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]', multiply && 'mix-blend-multiply')} style={{ objectPosition: pos }} />}
      {children}
      <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-white/90 via-white/50 to-transparent p-5 pt-16 sm:p-7 sm:pt-20"><span className="block text-[24px] font-semibold leading-tight sm:text-[30px]">{title}</span><span className="btn-white mt-3 min-h-[38px] px-4 text-[13px] shadow-sm group-hover:bg-ink group-hover:text-paper">Shop now</span></span>
    </Link>
  );
}
function Mosaic() {
  const products = useStore((s) => s.products); const offers = useStore((s) => s.offers); const season = useSeason();
  const photo = (slug, i = 0) => products.find((p) => p.slug === slug)?.colors[i]?.front;
  const top = useMemo(() => Math.max(0, ...products.map((p) => priceOf(p, offers, season?.id).pct)), [products, offers, season]);
  return (
    <section className="wrap pt-6 sm:pt-8">
      <div className="grid gap-3 sm:gap-5 lg:grid-cols-2">
        <Tile href="/shop?dept=women" title="Women’s wear" img={photo('quilted-jacket')} multiply className="aspect-[4/4.6] lg:aspect-auto lg:min-h-[640px]" />
        <div className="grid gap-3 sm:gap-5">
          <Tile href="/shop?dept=men" title="Men’s wear" img="/banners/tile-men-wide.webp" pos="60% 30%" className="aspect-[16/9] lg:aspect-auto lg:min-h-[300px]" />
          <div className="grid grid-cols-2 gap-3 sm:gap-5">
            <Tile href="/shop?cat=outer" title="Hoodies & jackets" img={photo('pullover-hoodie')} multiply className="aspect-[4/4.6] lg:aspect-auto lg:min-h-[320px]" />
            <Link href="/shop?offer=1" className="group relative flex aspect-[4/4.6] flex-col justify-between overflow-hidden bg-tag p-5 text-tag-ink sm:p-7 lg:aspect-auto lg:min-h-[320px]">
              <Art name="shopping_bags" className="absolute -right-2 top-2 h-20 w-20 rotate-6 transition-transform duration-500 group-hover:rotate-0 group-hover:scale-110 sm:-right-3 sm:top-3 sm:h-40 sm:w-40" />
              <span className="relative text-[13px] font-medium">Offers</span>
              <span className="relative"><span className="block text-[24px] font-semibold leading-tight sm:text-[34px]">{top > 0 ? `Up to ${top}% off` : 'This week’s offers'}</span><span className="btn-white mt-3 min-h-[38px] px-4 text-[13px] group-hover:bg-ink group-hover:text-paper">Shop now</span></span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

function Band() {
  const s = useStore((x) => x.settings);
  const items = [[Banknote, 'Islandwide cash on delivery', 'Pay when the parcel reaches you'], [ReceiptText, 'Pay by bank slip', `Confirmed in about ${s.confirmMinutes} minutes`], [Truck, `Free delivery over ${rs(s.delivery.freeOver)}`, `Colombo in ${s.delivery.A.days[0]} to ${s.delivery.A.days[1]} days`], [Box, 'See it in 3D', 'Turn garments round before you buy']];
  return (
    <section className="mt-6 bg-ribbon text-ribbon-ink transition-colors duration-500 sm:mt-8">
      <ul className="wrap grid grid-cols-2 gap-x-4 gap-y-5 py-7 lg:grid-cols-4">{items.map(([I, t, d]) => <li key={t} className="flex items-center gap-3"><I className="h-7 w-7 shrink-0" strokeWidth={1.4} /><span><span className="block text-[14px] font-semibold leading-snug sm:text-[15px]">{t}</span><span className="block text-[12px] opacity-75">{d}</span></span></li>)}</ul>
    </section>
  );
}

function Row({ title, href, list }) {
  if (!list.length) return null;
  return (
    <section className="wrap pt-12 sm:pt-16">
      <h2 className="sec-title">{title}</h2>
      <p className="mt-1 text-center"><Link href={href} className="text-[14px] text-mute underline-offset-4 hover:text-ink hover:underline">View all</Link></p>
      <Swiper modules={[Navigation]} navigation spaceBetween={14} slidesPerView={2.15} breakpoints={{ 640: { slidesPerView: 3.2, spaceBetween: 18 }, 1024: { slidesPerView: 5, spaceBetween: 22 } }} className="row-swiper mt-7">
        {list.map((p) => <SwiperSlide key={p.id}><ProductCard product={p} /></SwiperSlide>)}
      </Swiper>
    </section>
  );
}

const SHOW = ['quilted-jacket', 'rain-jacket', 'soft-shell-jacket', 'crew-sweatshirt', 'ladies-classic-t-shirt', 'track-jacket', 'full-length-leggings'];
function Showcase() {
  const products = useStore((s) => s.products);
  const list = useMemo(() => SHOW.map((s) => products.find((p) => p.slug === s && p.published && p.model3d?.enabled)).filter(Boolean), [products]);
  const [id, setId] = useState(null); const p = list.find((x) => x.id === id) || list[0];
  const [color, setColor] = useState('');
  useEffect(() => { if (p) setColor(firstColor(p)); }, [p?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const [ref, seen] = useInView('300px');
  if (!p) return null;
  const points = [[Box, 'Every side', 'Front, back and everything between. Drag with a finger or the mouse.'], [Ruler, 'Your size', 'Enter your height and weight once and we mark your size on every item.'], [Palette, 'Colours that match', 'Put a top next to a bottom and see how the colours sit together.'], [Store, 'What is really there', 'Sizes and colours show what is on the shop shelf right now.']];
  return (
    <section ref={ref} className="mt-12 bg-chalk sm:mt-16">
      <div className="wrap grid grid-cols-1 items-center gap-8 py-10 lg:grid-cols-2 lg:gap-14 lg:py-14">
        <div className="mx-auto w-full max-w-[520px]">
          {seen ? <Viewer3D key={p.id} product={p} color={color || firstColor(p)} size={p.sizes[1] || ''} className="!bg-paper" /> : <div className="aspect-[4/5] bg-paper" />}
          <div className="mt-3 flex items-center justify-between gap-3">
            <div className="flex gap-2">{p.colors.map((c) => <Swatch key={c.name} hex={c.hex} title={c.name} active={c.name === color} onClick={() => setColor(c.name)} size="h-7 w-7" />)}</div>
            <Link href={`/product/${p.slug}?colour=${encodeURIComponent(color)}`} className="link text-[14px] font-medium">{p.name}, {rs(p.price)}</Link>
          </div>
        </div>
        <div>
          <h2 className="text-[26px] font-semibold leading-tight sm:text-[34px]">Turn it round before you buy</h2>
          <p className="mt-3 max-w-[52ch] text-mute">Our 3D view is made from the real photographs of each garment, so what you turn on the screen is what arrives at your door.</p>
          <ul className="mt-6 grid gap-5 sm:grid-cols-2">{points.map(([I, t, d]) => <li key={t} className="flex gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-paper"><I className="h-5 w-5" strokeWidth={1.5} /></span><span><span className="block font-semibold">{t}</span><span className="block text-[13px] text-mute">{d}</span></span></li>)}</ul>
          <p className="mt-7 text-[13px] font-medium">Try another one</p>
          <ul className="no-scrollbar mt-2 flex gap-2 overflow-x-auto pb-1">{list.map((x) => <li key={x.id} className="shrink-0"><button type="button" onClick={() => setId(x.id)} aria-label={`Show ${x.name}`} aria-pressed={x.id === p.id} className={cls('studio block h-[84px] w-[68px] overflow-hidden border-2', x.id === p.id ? 'border-ink' : 'border-transparent hover:border-line')}><img src={x.colors[0].front} alt="" className="h-full w-full" /></button></li>)}</ul>
          <div className="mt-6 flex flex-wrap gap-3"><Link href="/fitting-room" className="btn-ink"><Box className="h-4 w-4" />Open the 3D fitting room</Link><Link href="/shop?3d=1" className="btn-line">Everything with a 3D view</Link></div>
        </div>
      </div>
    </section>
  );
}

function Offers() {
  const products = useStore((s) => s.products), offers = useStore((s) => s.offers); const season = useSeason(); const hydrated = useHydrated();
  const list = useMemo(() => products.filter((p) => p.published && totalStock(p) > 0).map((p) => ({ p, pr: priceOf(p, offers, season?.id) })).filter((x) => x.pr.pct > 0).sort((a, b) => b.pr.pct - a.pr.pct).slice(0, 9), [products, offers, season]);
  if (!hydrated || list.length < 3) return null;
  return (
    <section className="overflow-hidden pt-12 sm:pt-16">
      <div className="wrap flex flex-col items-center gap-3 text-center">
        <h2 className="sec-title">Offers this week</h2>
        <p className="text-mute">Prices go back up on Sunday night{season ? `. ${season.name} offers are in here too.` : '.'}</p>
        <Countdown />
      </div>
      {/* Swiper's coverflow effect: the offers stand in a 3D row and swing as they pass */}
      <Swiper modules={[EffectCoverflow, Autoplay, Pagination]} effect="coverflow" centeredSlides loop grabCursor slidesPerView="auto" autoplay={{ delay: 2800, disableOnInteraction: false, pauseOnMouseEnter: true }} coverflowEffect={{ rotate: 26, stretch: 0, depth: 160, modifier: 1, slideShadows: false }} pagination={{ clickable: true }} className="mt-8 !pb-12">
        {[...list, ...list].map(({ p, pr }, i) => (
          <SwiperSlide key={p.id + i} style={{ width: 250 }}>
            <Link href={`/product/${p.slug}`} className="group block bg-paper text-center shadow-card">
              <span className="studio relative block aspect-[4/5] overflow-hidden"><img src={p.colors[0].front} alt={p.name} loading="lazy" className="absolute inset-0 h-full w-full" /><span className="absolute left-2 top-2"><SwingTag className="!px-2.5 !py-1.5 !text-[14px]">-{pr.pct}%</SwingTag></span></span>
              <span className="block px-3 py-3"><span className="block text-[14px] group-hover:underline">{p.name}</span><span className="mt-0.5 flex items-baseline justify-center gap-2 tabnum"><span className="font-semibold">{rs(pr.price)}</span><s className="text-[13px] text-mute">{rs(pr.was)}</s></span></span>
            </Link>
          </SwiperSlide>
        ))}
      </Swiper>
      <p className="text-center"><Link href="/shop?offer=1" className="btn-line">See every offer</Link></p>
    </section>
  );
}

function Categories() {
  const products = useStore((s) => s.products), categories = useStore((s) => s.categories);
  const tiles = useMemo(() => categories.map((c) => { const mine = products.filter((p) => p.published && p.categoryId === c.id); return mine.length ? { ...c, n: mine.length, img: mine[Math.min(1, mine.length - 1)].colors[0].front, bottom: mine[0].fit === 'bottom' } : null; }).filter(Boolean), [products, categories]);
  return (
    <section className="wrap pt-12 sm:pt-16">
      <h2 className="sec-title">Shop by category</h2>
      <ul className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-5">
        {tiles.map((c) => <li key={c.id}><Link href={`/shop?cat=${c.id}`} className="group block text-center"><span className={cls('studio relative block aspect-square overflow-hidden rounded-full', c.bottom && 'bottom')}><img src={c.img} alt="" loading="lazy" className="absolute inset-0 h-full w-full transition-transform duration-500 group-hover:scale-105" /></span><span className="mt-3 block font-medium group-hover:underline">{c.name}</span><span className="block font-si text-[13px] text-mute">{c.si}</span></Link></li>)}
      </ul>
    </section>
  );
}

function HowItWorks() {
  const s = useStore((x) => x.settings);
  const steps = [[Banknote, 'Order and choose how to pay', 'Cash when the parcel arrives, or send the money to our account and upload the slip.'], [ReceiptText, `We confirm in about ${s.confirmMinutes} minutes`, 'The shop checks your payment and your items. You watch it happen on your order page.'], [PackageCheck, 'Packed, sent and tracked', 'You get a delivery number and an arrival date as soon as we confirm.']];
  return (
    <section className="wrap pt-12 sm:pt-16">
      <h2 className="sec-title">How ordering works</h2>
      <ol className="mt-8 grid gap-6 md:grid-cols-3">{steps.map(([I, t, d], i) => <li key={t} className="flex flex-col items-center px-4 text-center"><span className="relative grid h-16 w-16 place-items-center rounded-full bg-chalk"><I className="h-7 w-7" strokeWidth={1.4} /><span className="absolute -right-1 -top-1 grid h-6 w-6 place-items-center rounded-full bg-ink text-[12px] font-semibold text-paper">{i + 1}</span></span><span className="mt-4 block text-[16px] font-semibold">{t}</span><span className="mt-1 block max-w-[34ch] text-[14px] text-mute">{d}</span></li>)}</ol>
    </section>
  );
}

function Visit() {
  const shop = useStore((s) => s.settings.shop);
  return (
    <section className="wrap pt-12 sm:pt-16">
      <div className="grid overflow-hidden bg-chalk md:grid-cols-[1.1fr_1fr]">
        <div className="relative min-h-[220px]"><img src="/banners/band.webp" alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: '70% 50%' }} /></div>
        <div className="p-6 sm:p-10">
          <p className="text-[13px] font-semibold uppercase tracking-wide text-mute">Locate us</p>
          <h2 className="mt-1 text-[24px] font-semibold sm:text-[28px]">Or come in and try it on</h2>
          <ul className="mt-4 grid gap-2.5 text-[14px]"><li className="flex gap-2.5"><MapPin className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.6} />{shop.address.join(', ')}</li><li className="flex gap-2.5"><Clock className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.6} />{shop.hours}</li><li className="flex gap-2.5"><Phone className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.6} /><a className="hover:underline" href={`tel:${shop.phone.replace(/\s/g, '')}`}>{shop.phone}</a></li></ul>
          <div className="mt-6 flex flex-wrap gap-3"><a href={waLink(shop.whatsapp, 'Hello Kolamba Kade')} target="_blank" rel="noreferrer" className="btn-ink"><Brand name="whatsapp" className="h-4 w-4" />WhatsApp the shop</a><Link href="/about" className="btn-line">Delivery and returns<ArrowRight className="h-4 w-4" /></Link></div>
        </div>
      </div>
    </section>
  );
}

export default function HomePage() {
  const products = useStore((s) => s.products);
  const fresh = (dept) => [...products].filter((p) => p.published && p.dept === dept).sort((a, b) => (b.tags.includes('new') ? 1 : 0) - (a.tags.includes('new') ? 1 : 0) || (b.tags.includes('featured') ? 1 : 0) - (a.tags.includes('featured') ? 1 : 0)).slice(0, 10);
  return (<><Hero /><Mosaic /><Band /><Row title="New arrivals in Women" href="/shop?dept=women&sort=new" list={fresh('women')} /><Row title="New arrivals in Men" href="/shop?dept=men&sort=new" list={fresh('men')} /><Showcase /><Offers /><Categories /><HowItWorks /><Visit /></>);
}
