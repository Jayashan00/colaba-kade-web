'use client';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, EffectFade, EffectCoverflow, Navigation, Pagination } from 'swiper/modules';
import { ArrowRight, Box, Banknote, ReceiptText, Truck, PackageCheck, Ruler, Palette, Store, MapPin, Clock, Phone } from 'lucide-react';
import Viewer3D from '@/components/three/Viewer3D';
import { ProductCard, BuyBox, firstColor, firstSize } from '@/components/Product';
import { SwingTag, Brand, Price } from '@/components/ui';
import Countdown from '@/components/Countdown';
import { useStore, priceOf, totalStock } from '@/lib/store';
import { useSeason, useHydrated, useInView } from '@/lib/hooks';
import { rs, cls, waLink } from '@/lib/format';

// Real fashion photographs (Magento "Venia" sample store). `side` is where the words go, away from the model.
const SLIDES = [
  { img: '/banners/fashion-1.webp', pos: '50% 35%', side: 'left', title: 'New season, new colours', sub: 'Skirts, tops and light layers, just unpacked at the shop.', cta: 'Shop women', href: '/shop?dept=women' },
  { img: '/banners/fashion-2.webp', pos: '60% 45%', side: 'left', title: 'Easy pieces for warm days', sub: 'Soft trousers, skirts and T-shirts that wear well in the heat.', cta: 'Shop new arrivals', href: '/shop?sort=new' },
  { img: '/banners/fashion-3.webp', pos: '70% 40%', side: 'left', title: 'See it in 3D before you buy', sub: 'Turn the garment round, check your size on it, then order with cash on delivery.', cta: 'Open the 3D fitting room', href: '/fitting-room' },
];

function Hero() {
  const season = useSeason(); const hydrated = useHydrated();
  const slides = useMemo(() => (hydrated && season ? [{ img: season.photo, pos: season.focus || '50% 50%', side: 'right', dark: true, title: season.greet, local: season.local, sub: season.ribbon, cta: 'Shop the offers', href: season.popup.href || '/shop?offer=1' }, ...SLIDES] : SLIDES), [season, hydrated]);
  return (
    <section className="hero relative" aria-label="Highlights">
      <Swiper key={slides.length + (season?.photo || '').slice(-12)} modules={[Autoplay, EffectFade, Navigation, Pagination]} effect="fade" loop navigation pagination={{ clickable: true }} autoplay={{ delay: 5500, disableOnInteraction: false }} className="h-[100vw] max-h-[640px] min-h-[400px] sm:h-[44vw]">
        {slides.map((s, i) => (
          <SwiperSlide key={s.img.slice(-24) + i}>
            <div className="relative h-full w-full overflow-hidden bg-[#20242b]">
              <img src={s.img} alt="" className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: s.pos }} loading={i ? 'lazy' : 'eager'} />
              <div className={cls('absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent', s.side === 'left' ? 'sm:bg-gradient-to-r sm:from-black/55 sm:via-black/15' : 'sm:bg-gradient-to-l sm:from-black/55 sm:via-black/15', s.dark && 'sm:from-black/70 sm:via-black/35')} />
              <div className={cls('wrap absolute inset-0 flex items-end pb-14 sm:items-center sm:pb-0', s.side === 'right' && 'sm:justify-end')}>
                <div className="max-w-[520px] text-white sm:w-[46%]">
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
  const photo = (slug, dept) => (products.find((x) => x.published && x.slug === slug) || products.find((x) => x.published && x.dept === dept))?.colors[0]?.front;
  const top = useMemo(() => Math.max(0, ...products.map((p) => priceOf(p, offers, season?.id).pct)), [products, offers, season]);
  return (
    <section className="wrap pt-6 sm:pt-8">
      <div className="grid gap-3 sm:gap-5 lg:grid-cols-2">
        <Tile href="/shop?dept=women" title="Women’s wear" img={photo('sleeveless-pocket-blouse', 'women')} multiply className="aspect-[4/4.6] lg:aspect-auto lg:min-h-[640px]" />
        <div className="grid gap-3 sm:gap-5">
          <Tile href="/shop?dept=men" title="Men’s wear" img={photo('track-jacket', 'men')} multiply pos="50% 10%" className="aspect-[16/9] lg:aspect-auto lg:min-h-[300px]" />
          <div className="grid grid-cols-2 gap-3 sm:gap-5">
            <Tile href="/shop?cat=outer" title="Hoodies & jackets" img={photo('ladies-pullover-hoodie', 'women')} multiply className="aspect-[4/4.6] lg:aspect-auto lg:min-h-[320px]" />
            <Link href="/shop?offer=1" className="group relative flex aspect-[4/4.6] flex-col justify-between overflow-hidden bg-tag p-5 text-tag-ink sm:p-7 lg:aspect-auto lg:min-h-[320px]">
              <span className="text-[13px] font-medium">Offers</span>
              <span><span className="block text-[26px] font-semibold leading-tight sm:text-[38px]">{top > 0 ? `Up to ${top}% off` : 'This week’s offers'}</span><span className="mt-1 block text-[14px] opacity-90">Marked down until Sunday night</span><span className="btn-white mt-4 min-h-[38px] px-4 text-[13px] group-hover:bg-ink group-hover:text-paper">Shop now</span></span>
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

// The 3D section: the garment on its own, with colour, size, measurements and stock right beside it.
function Showcase() {
  const products = useStore((s) => s.products), unit = useStore((s) => s.unit) || 'cm';
  const list = useMemo(() => products.filter((p) => p.published && p.model3d?.enabled && p.colors[0]?.cut?.front && p.colors[0]?.cut?.back && totalStock(p) > 0).sort((a, b) => (b.tags.includes('featured') ? 1 : 0) - (a.tags.includes('featured') ? 1 : 0)).slice(0, 8), [products]);
  const [id, setId] = useState(null); const p = list.find((x) => x.id === id) || list[0];
  const [color, setColor] = useState(''); const [size, setSize] = useState('');
  useEffect(() => { if (p) { const c = firstColor(p); setColor(c); setSize(firstSize(p, c, p.sizes[1])); } }, [p?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const [ref, seen] = useInView('300px');
  if (!p) return null;
  const col = p.colors.some((c) => c.name === color) ? color : firstColor(p);
  return (
    <section ref={ref} className="mt-12 bg-chalk sm:mt-16" id="try-3d">
      <div className="wrap py-10 lg:py-14">
        <div className="mx-auto max-w-[720px] text-center"><h2 className="sec-title">Try it in 3D</h2><p className="mt-2 text-mute">Each garment is built from its real front and back photographs. Turn it round, change the colour, pick a size and see its measurements on the garment, with what is on the shop shelf right now.</p></div>
        <ul className="no-scrollbar mx-auto mt-6 flex max-w-full justify-start gap-2 overflow-x-auto pb-1 sm:justify-center">{list.map((x) => <li key={x.id} className="shrink-0"><button type="button" onClick={() => setId(x.id)} aria-label={`Show ${x.name}`} aria-pressed={x.id === p.id} className={cls('block h-[84px] w-[72px] overflow-hidden border-2 bg-paper', x.id === p.id ? 'border-ink' : 'border-transparent hover:border-line')}><img src={x.colors[0].cut.front} alt="" className="h-full w-full object-contain p-1.5" /></button></li>)}</ul>
        <div className="mt-6 grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-12">
          <div className="mx-auto w-full max-w-[560px]">{seen ? <Viewer3D key={p.id} product={p} color={col} size={size} unit={unit} className="!bg-paper" /> : <div className="aspect-[4/5] bg-paper" />}</div>
          <div className="bg-paper p-5 sm:p-7">
            <Link href={`/product/${p.slug}`} className="text-[20px] font-semibold hover:underline sm:text-[22px]">{p.name}</Link>
            <div className="mt-1"><Price product={p} /></div>
            <div className="mt-5">{size !== '' || p.sizes.length === 0 ? <BuyBox product={p} color={col} setColor={setColor} size={size} setSize={setSize} compact guide /> : null}</div>
            <p className="mt-5 flex flex-wrap gap-x-5 gap-y-2 border-t border-line pt-4 text-[13px] text-mute"><span className="flex items-center gap-1.5"><Box className="h-4 w-4" />Front and back, from real photos</span><span className="flex items-center gap-1.5"><Ruler className="h-4 w-4" />Press the ruler to measure it</span><span className="flex items-center gap-1.5"><Palette className="h-4 w-4" />Every colour in stock</span><span className="flex items-center gap-1.5"><Store className="h-4 w-4" />Live shop stock</span></p>
            <div className="mt-5 flex flex-wrap gap-3"><Link href="/fitting-room" className="btn-line"><Box className="h-4 w-4" />Match a top and a bottom</Link><Link href="/shop?3d=1" className="link self-center text-[14px] font-medium">Everything with a 3D view</Link></div>
          </div>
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
  const tiles = useMemo(() => categories.map((c) => { const mine = products.filter((p) => p.published && p.categoryId === c.id); const pick = mine.find((p) => p.colors[0]?.cut?.front) || mine[0]; return pick ? { ...c, n: mine.length, img: pick.colors[0].cut?.front || pick.colors[0].front, cut: !!pick.colors[0].cut?.front } : null; }).filter(Boolean), [products, categories]);
  return (
    <section className="wrap pt-12 sm:pt-16">
      <h2 className="sec-title">Shop by category</h2>
      <ul className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-6">
        {tiles.map((c) => <li key={c.id}><Link href={`/shop?cat=${c.id}`} className="group block text-center"><span className="relative block aspect-square overflow-hidden rounded-full bg-[#f1f1f1]"><img src={c.img} alt="" loading="lazy" className={cls('absolute inset-0 h-full w-full transition-transform duration-500 group-hover:scale-105', c.cut ? 'object-contain p-[18%]' : 'object-cover object-top')} /></span><span className="mt-3 block font-medium group-hover:underline">{c.name}</span><span className="block font-si text-[13px] text-mute">{c.si}</span></Link></li>)}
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
        <div className="relative min-h-[220px]"><img src="/banners/fashion-5.webp" alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: '75% 40%' }} /></div>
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
