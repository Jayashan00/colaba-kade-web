'use client';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination, Autoplay, EffectFade } from 'swiper/modules';
import { ArrowUpRight, ArrowLeft, ArrowRight, ChevronRight, Truck, Wallet, Store, CreditCard, Box } from 'lucide-react';
import { Pic, Film } from '../Media';
import { ProductCard, FreeTag, Instalments } from '../Product';
import { Price } from '../ui';
import { useStore, priceOf, totalStock } from '@/lib/store';
import { useHydrated, useSite, usePrice } from '@/lib/hooks';
import { BRAND_FONT } from '@/lib/site';
import { cls } from '@/lib/format';

// ---------- picking products for the rows. Everything here reads the live product list, so a product added in
// the admin panel joins the right rows by itself (newest first in "new", by sales in "best selling", by tag in "trending").
export function useShelf() {
  const products = useStore((s) => s.products);
  return useMemo(() => {
    const live = products.filter((p) => p.published && p.colors.length);
    const byNew = [...live].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    return {
      all: live, fresh: byNew,
      best: [...live].sort((a, b) => (b.sold || 0) - (a.sold || 0)),
      trending: [...byNew.filter((p) => p.tags.includes('trending')), ...byNew.filter((p) => p.tags.includes('featured') && !p.tags.includes('trending'))],
      dept: (d) => byNew.filter((p) => p.dept === d),
    };
  }, [products]);
}

// ---------- 1. film hero with a glass product card ----------
function GlassCard({ list }) {
  const [i, setI] = useState(0); const hydrated = useHydrated(); const p = list[i % Math.max(1, list.length)];
  useEffect(() => { if (list.length < 2) return; const t = setInterval(() => setI((x) => x + 1), 5200); return () => clearInterval(t); }, [list.length]);
  const pr = usePrice(p); if (!p) return null; const c = p.colors[0];
  return (
    <AnimatePresence mode="wait">
      <motion.div key={p.id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.45 }} className="glass-dark flex max-w-[calc(100%-124px)] gap-3 rounded-[22px] p-3 text-white md:mb-[8vh] md:block md:w-[250px] md:max-w-none md:self-center">
        <Link href={`/product/${p.slug}`} className="block w-[84px] shrink-0 overflow-hidden rounded-[16px] bg-[#f4f4f4] md:w-full"><img src={c.front} alt={p.name} className="aspect-[3/4] h-full w-full object-cover object-top" /></Link>
        <div className="min-w-0 md:px-1 md:pb-1 md:pt-3">
          <FreeTag price={pr.price} className="!text-[#6fe08f]" />
          <p className="text-[11px] text-white/60">Code: <span className="font-semibold text-white/85">{p.code}</span></p>
          <Link href={`/product/${p.slug}`} className="mt-0.5 block truncate text-[14px] font-bold hover:underline md:whitespace-normal">{p.name}</Link>
          <Price product={p} className="mt-0.5 [&_s]:text-white/60" />
          <Instalments price={hydrated ? pr.price : p.price} light className="mt-1.5 hidden md:grid" />
          <div className="mt-2 flex gap-1.5">{p.colors.slice(0, 5).map((x) => <span key={x.name} title={x.name} className="h-[14px] w-[14px] rounded-full border border-white/60" style={{ background: x.hex }} />)}</div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
export function HeroFilm() {
  const site = useSite(), h = site.hero || {}; const shelf = useShelf(); const picks = useMemo(() => shelf.trending.filter((p) => totalStock(p) > 0).slice(0, 6), [shelf]);
  if (!h.on) return <div className="h-[78px]" />;
  return (
    <section className="relative h-[92svh] max-h-[900px] min-h-[560px] overflow-hidden bg-ink text-white" aria-label="New at the shop">
      <Film src={h.video} poster={h.poster} className="absolute inset-0 h-full w-full object-cover" aria-hidden="true" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-black/30" />
      <div className="wrap relative flex h-full flex-col justify-end gap-6 pb-10 md:flex-row md:items-end md:justify-between md:pb-14">
        <div className="max-w-[620px]">
          <h1 className="text-[clamp(38px,6.4vw,84px)] font-extrabold leading-[.98] tracking-[-.03em]">{h.title}</h1>
          <p className="mt-4 max-w-[46ch] text-[16px] text-white/85 sm:text-[18px]">{h.sub}</p>
          <div className="mt-6 flex flex-wrap gap-3"><Link href={h.href || '/shop'} className="btn h-[50px] rounded-full bg-white px-7 font-bold text-ink hover:bg-tag hover:text-white">{h.cta || 'Shop now'}</Link><Link href="/showroom" className="btn h-[50px] rounded-full border border-white/60 px-7 font-bold text-white hover:bg-white hover:text-ink"><Box className="h-4 w-4" />See it in 3D</Link></div>
        </div>
        <GlassCard list={picks} />
      </div>
    </section>
  );
}

// ---------- 2. banner slider: four ways of setting the words, as on a printed campaign ----------
function Words({ s }) {
  const light = s.tone === 'light', ink = light ? 'text-white' : 'text-ink';
  if (s.style === 'bold') return (
    <div className="text-center text-[#51648f]">
      <p className={cls('inline-block border-b-[3px] border-current pb-[.1em] text-[clamp(15px,2.5vw,44px)] font-extrabold italic leading-none', light && 'text-white')}>{s.kicker}</p>
      <p className="mt-[.12em] font-cond text-[clamp(34px,7.4vw,138px)] leading-[.9]">{s.title}</p>
      {s.accent && <p className="font-cond text-[clamp(52px,12.4vw,232px)] leading-[.86]">{s.accent}</p>}
      {s.sub && <p className="mt-[.9em] font-cond text-[clamp(10px,1.3vw,24px)] tracking-[.06em]">{s.sub}</p>}
    </div>);
  if (s.style === 'script') return (
    <div className={ink}>
      <p className="text-[clamp(11px,2vw,36px)] font-medium tracking-[.2em]">{s.kicker}</p>
      <p className="font-cond text-[clamp(38px,8.4vw,158px)] leading-[.92] tracking-[.01em]">{s.title}</p>
      {s.accent && <p className="-mt-[.18em] font-script text-[clamp(46px,10.4vw,196px)] leading-[.9]">{s.accent}</p>}
      {s.sub && <p className="mt-[.6em] text-[clamp(10px,1.2vw,20px)] tracking-[.2em]">{s.sub}</p>}
    </div>);
  if (s.style === 'classic') return (
    <div className={cls('text-center', light ? 'text-[#f3e3c8]' : 'text-[#3b2f2a]')}>
      <p className="flex items-center justify-center gap-[.5em] font-script text-[clamp(30px,5.6vw,104px)] leading-none"><span className="h-px w-[1.1em] bg-current" />{s.kicker}<span className="h-px w-[1.1em] bg-current" /></p>
      <p className="mt-[.1em] font-serif text-[clamp(26px,5vw,96px)] leading-[1.05] tracking-[.05em]">{s.title}</p>
      {s.sub && <p className="mt-[.9em] text-[clamp(9px,1.25vw,24px)] font-medium tracking-[.3em]">{s.sub}</p>}
      {s.cta && <span className="mt-[1.6em] inline-flex items-center gap-2 border border-current px-[1.6em] py-[.75em] text-[clamp(9px,1.15vw,22px)] font-medium tracking-[.16em]">{s.cta}<ChevronRight className="h-[1em] w-[1em]" /></span>}
    </div>);
  return (
    <div className={ink}>
      <p className="font-serif text-[clamp(26px,5.4vw,104px)] italic leading-none">{s.kicker}</p>
      <p className="font-serif text-[clamp(30px,6.6vw,126px)] leading-[1] tracking-[.06em]">{s.title}</p>
      <span className="mt-[.5em] block h-[3px] w-full bg-current" />
      {s.sub && <p className="mt-[.9em] text-right text-[clamp(9px,1.3vw,24px)] font-medium tracking-[.08em]">{s.sub}</p>}
    </div>);
}
export function BannerSlider() {
  const slides = (useSite().slides || []).filter((s) => s.img);
  if (!slides.length) return null;
  return (
    <section className="banner" aria-label="Collections">
      <Swiper modules={[Navigation, Pagination, Autoplay, EffectFade]} effect="fade" fadeEffect={{ crossFade: true }} navigation pagination={{ clickable: true }} autoplay={{ delay: 5200, disableOnInteraction: false, pauseOnMouseEnter: true }} loop={slides.length > 1} speed={700}>
        {slides.map((s) => (
          <SwiperSlide key={s.id}>
            <Link href={s.href || '/shop'} className="relative block h-[48vw] max-h-[780px] min-h-[180px] overflow-hidden bg-chalk" aria-label={[s.kicker, s.title, s.accent].filter(Boolean).join(' ')}>
              <Pic src={s.img} alt="" className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: s.pos || '50% 30%' }} />
              <div className={cls('absolute inset-y-0 flex w-[48%] items-center pb-6 sm:w-[44%]', s.side === 'right' ? 'right-[6%] sm:right-[8%]' : 'left-[6%] sm:left-[8%]')}><div className="w-full"><Words s={s} /></div></div>
            </Link>
          </SwiperSlide>
        ))}
      </Swiper>
    </section>
  );
}

// ---------- 3. mosaic with a moving line of words ----------
function Caption({ title }) {
  return <span className="flex items-center justify-between bg-ink px-6 py-3.5 text-white sm:px-10"><span><span className="block text-[19px] font-bold leading-tight sm:text-[24px]">{title}</span><span className="mt-0.5 block text-[11px] tracking-[.06em] text-white/70">VIEW COLLECTION</span></span><ArrowUpRight className="h-6 w-6 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" /></span>;
}
export function Mosaic() {
  const m = useSite().mosaic || {}; const line = `${m.marquee || ''} \u00a0\u00a0 `;
  return (
    <section className="grid lg:grid-cols-[1.4fr_1fr]" aria-label="Collections">
      <div className="flex min-w-0 flex-col">
        <Link href={m.main?.href || '/shop'} className="group relative flex min-h-[420px] flex-1 flex-col justify-end overflow-hidden bg-chalk lg:min-h-0">
          <Pic src={m.main?.img} alt="" className="absolute inset-0 h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-[1.03]" /><span className="relative lg:w-full"><Caption title={m.main?.title} /></span>
        </Link>
        {m.marquee && <div className="overflow-hidden bg-ink py-1" aria-hidden="true"><div className="flex w-max animate-marquee whitespace-nowrap text-[42px] font-extrabold uppercase leading-none tracking-[-.01em] text-[#3a3a3a] sm:text-[56px]"><span>{line.repeat(3)}</span><span>{line.repeat(3)}</span></div></div>}
      </div>
      <div className="grid min-w-0 sm:grid-cols-2 lg:grid-cols-1">
        {[m.a, m.b].filter(Boolean).map((t) => (
          <Link key={t.title} href={t.href || '/shop'} className="group relative flex h-[62vw] max-h-[470px] flex-col justify-end overflow-hidden bg-paper sm:h-[46vw] lg:h-[36vw]">
            <Pic src={t.img} alt="" className="absolute inset-0 h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-[1.03]" /><span className="relative"><Caption title={t.title} /></span>
          </Link>
        ))}
      </div>
    </section>
  );
}

// ---------- 4. shop by category ----------
export function CategoryTiles() {
  const tiles = (useSite().categories || []).filter((t) => t.img);
  if (!tiles.length) return null;
  return (
    <section className="wrap py-12" aria-labelledby="cat-h">
      <h2 id="cat-h" className="row-title">Shop by category</h2>
      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        {tiles.map((t) => (
          <Link key={t.id} href={t.href || '/shop'} className="group relative block aspect-[4/3] overflow-hidden bg-chalk">
            <Pic src={t.img} alt="" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
            <span className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/60 to-transparent" />
            <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-paper px-8 py-2.5 text-[12.5px] font-bold tracking-[.14em] text-ink transition-colors group-hover:bg-ink group-hover:text-paper">SHOP NOW</span>
            <span className="absolute inset-x-2 bottom-0 text-center text-[clamp(32px,6.2vw,74px)] font-normal uppercase leading-[1] tracking-[-.01em] text-white">{t.title}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}

// ---------- 5. shop by collection ----------
function CollectionArt({ t }) {
  const offers = useStore((s) => s.offers), products = useStore((s) => s.products);
  const top = useMemo(() => products.reduce((m, p) => (p.published ? Math.max(m, priceOf(p, offers).pct) : m), 0), [products, offers]);
  if (t.kind === 'new') return (
    <div className="grid h-full place-items-center bg-[#ea3440] text-white"><div className="relative grid aspect-square w-[62%] place-items-center border-[3px] border-white">
      <span className="-rotate-6 text-center"><span className="block font-heavy text-[clamp(30px,4.6vw,66px)] italic leading-[.9]">NEW</span><span className="mt-1 block -skew-x-12 bg-[#101a3a] px-3 py-1 font-heavy text-[clamp(16px,2.3vw,34px)] italic leading-none">ARRIVAL</span><span className="mt-2 block text-[clamp(7px,.8vw,11px)] font-bold tracking-[.3em]">SEE WHAT&rsquo;S NEW</span></span></div></div>);
  if (t.kind === 'sale') return (
    <div className="relative grid h-full place-items-center overflow-hidden text-white" style={{ background: 'radial-gradient(circle at 50% 35%, #c81f2c 0%, #8a0f24 55%, #5a0a1c 100%)' }}>
      {['12% 16%', '84% 22%', '10% 62%', '86% 58%'].map((pos) => <span key={pos} aria-hidden="true" className="absolute font-heavy text-[30px] text-[#f6c443]/80" style={{ left: pos.split(' ')[0], top: pos.split(' ')[1] }}>%</span>)}
      <span className="text-center"><span className="mx-auto block w-max rounded-full border border-[#f6c443]/70 px-4 py-1 text-[clamp(9px,1vw,14px)] font-bold tracking-[.14em] text-[#fbe3a2]">SPECIAL DEALS</span><span className="mt-2 block font-heavy text-[clamp(38px,5.4vw,82px)] leading-[.9] drop-shadow-[0_6px_0_rgba(0,0,0,.25)]">SALE</span><span className="mt-3 inline-block -rotate-3 bg-[#f6c443] px-4 py-1.5 font-heavy text-[clamp(13px,1.8vw,26px)] italic text-[#4a0a12]">UP TO {top || 20}% OFF!</span><span className="mx-auto mt-5 flex w-max items-center gap-1 rounded-full bg-[#f6a623] px-5 py-2 text-[clamp(10px,1.1vw,15px)] font-extrabold italic text-[#4a0a12]">SHOP NOW<ChevronRight className="h-4 w-4" /></span></span></div>);
  if (t.kind === 'gift') return (
    <div className="relative h-full bg-[#141f44]">{[['navy', '8%', '26%', -14], ['purple', '40%', '20%', 10], ['red', '10%', '52%', 12], ['green', '42%', '48%', -10]].map(([n, l, tp, r]) => <img key={n} src={`/gift/${n}-card.webp`} alt="" className="absolute w-[52%] rounded-md shadow-[0_14px_24px_rgba(0,0,0,.45)]" style={{ left: l, top: tp, transform: `rotate(${r}deg)` }} />)}</div>);
  return <Pic src={t.img} alt="" className="h-full w-full object-cover object-top" />;
}
export function Collections() {
  const tiles = useSite().collections || [];
  if (!tiles.length) return null;
  return (
    <section className="wrap py-12" aria-labelledby="col-h">
      <div className="flex items-center gap-6"><span className="h-[2px] flex-1 bg-ink" /><h2 id="col-h" className="text-[24px] font-bold tracking-[.01em] sm:text-[30px]">Shop By Collection</h2><span className="h-[2px] flex-1 bg-ink" /></div>
      <p className="mt-3 text-center"><Link href="/shop" className="link text-[14px]">View All</Link></p>
      <Swiper className="row-swiper mt-7" modules={[Navigation]} navigation spaceBetween={18} slidesPerView={1.6} breakpoints={{ 640: { slidesPerView: 2.5, spaceBetween: 24 }, 1024: { slidesPerView: 4, spaceBetween: 40 } }}>
        {tiles.map((t) => <SwiperSlide key={t.id}><Link href={t.href || '/shop'} className="group block"><span className="block aspect-[5/6] overflow-hidden bg-chalk transition-transform duration-300 group-hover:-translate-y-1"><CollectionArt t={t} /></span><span className="mt-4 block text-center text-[17px] sm:text-[19px]">{t.title}</span></Link></SwiperSlide>)}
      </Swiper>
    </section>
  );
}

// ---------- 6. trending: a giant moving word behind a model, with a product slider on black ----------
export function Trending() {
  const site = useSite(), t = site.trending || {}; const shelf = useShelf(); const list = shelf.trending.slice(0, 8);
  const [i, setI] = useState(0); const p = list[((i % list.length) + list.length) % Math.max(1, list.length)];
  const pr = usePrice(p); if (!p) return null; const word = `${t.word || 'TRENDING'}\u00a0`;
  return (
    <section className="grid lg:grid-cols-[1.25fr_1fr]" aria-label={t.word || 'Trending'}>
      <div className="relative h-[70vw] max-h-[640px] min-h-[340px] overflow-hidden bg-paper lg:h-[44vw]">
        <div className="absolute inset-x-0 bottom-[6%] flex w-max animate-marquee-slow whitespace-nowrap font-heavy text-[clamp(120px,24vw,360px)] leading-[.8] tracking-[-.02em] text-ink" aria-hidden="true"><span>{word.repeat(4)}</span><span>{word.repeat(4)}</span></div>
        <Pic src={t.img} alt="" className="absolute bottom-0 left-1/2 h-[96%] w-auto max-w-none -translate-x-1/2 object-contain object-bottom drop-shadow-[0_10px_30px_rgba(0,0,0,.18)]" />
      </div>
      <div className="flex items-center justify-center gap-4 bg-ink px-4 py-10 text-white sm:gap-8">
        <button type="button" aria-label="Previous trending item" onClick={() => setI(i - 1)} className="grid h-11 w-11 shrink-0 place-items-center rounded-full hover:bg-white/10"><ArrowLeft className="h-5 w-5" strokeWidth={1.5} /></button>
        <AnimatePresence mode="wait">
          <motion.div key={p.id} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.3 }} className="w-[min(60vw,270px)]">
            <Link href={`/product/${p.slug}`} className="block overflow-hidden rounded-[26px] bg-[#f4f4f4]"><img src={p.colors[0].front} alt={p.name} className="aspect-[3/4] w-full object-cover object-top" /></Link>
            <FreeTag price={pr.price} className="mt-4 !text-[#6fe08f]" />
            <p className="mt-1 text-[12px] text-white/55">Code: <span className="text-white/85">{p.code}</span></p>
            <Link href={`/product/${p.slug}`} className="mt-1 block text-[16px] font-bold hover:underline">{p.name}</Link>
            <Price product={p} className="mt-1 [&_s]:text-white/55" />
          </motion.div>
        </AnimatePresence>
        <button type="button" aria-label="Next trending item" onClick={() => setI(i + 1)} className="grid h-11 w-11 shrink-0 place-items-center rounded-full hover:bg-white/10"><ArrowRight className="h-5 w-5" strokeWidth={1.5} /></button>
      </div>
    </section>
  );
}

// ---------- 7. product rows ----------
export function ProductRow({ title, blurb, href, products, centre = false, id }) {
  if (!products?.length) return null;
  return (
    <section className="wrap py-12" aria-labelledby={id}>
      {centre ? <div className="text-center"><h2 id={id} className="sec-title">{title}</h2>{blurb && <p className="mt-1 text-[16px] text-mute">{blurb}</p>}<Link href={href} className="link mt-1 inline-block text-[13px] font-medium">View All</Link></div>
        : <div><h2 id={id} className="row-title">{title}</h2>{blurb && <p className="mt-2 text-[15px] text-[#333]">{blurb}</p>}<Link href={href} className="mt-2 inline-block text-[15px] font-medium text-navy underline underline-offset-4">View All</Link></div>}
      <Swiper className="row-swiper mt-7" modules={[Navigation]} navigation spaceBetween={14} slidesPerView={1.7} breakpoints={{ 560: { slidesPerView: 2.4, spaceBetween: 18 }, 900: { slidesPerView: 3.2, spaceBetween: 22 }, 1180: { slidesPerView: 4, spaceBetween: 26 } }}>
        {products.slice(0, 12).map((p) => <SwiperSlide key={p.id}><ProductCard product={p} /></SwiperSlide>)}
      </Swiper>
    </section>
  );
}

// ---------- 8. men's collection block ----------
export function MensBlock() {
  const m = useSite().mens || {}; const shelf = useShelf(); const list = shelf.dept('men').slice(0, 4);
  if (!list.length) return null;
  return (
    <section className="wrap grid gap-8 py-12 lg:grid-cols-2" aria-label={m.title}>
      <Link href={m.href || '/shop?dept=men'} className="group relative block min-h-[420px] overflow-hidden bg-chalk"><Pic src={m.img} alt="" className="absolute inset-0 h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-[1.03]" /></Link>
      <div className="bg-[#fafafa] p-6 sm:p-9">
        <h2 className="text-[24px] font-bold text-[#555] sm:text-[28px]">{m.title}</h2><p className="mt-1 text-[16px] text-mute">{m.sub}</p>
        <div className="mt-6 grid grid-cols-2 gap-x-5 gap-y-8">{list.map((p) => <ProductCard key={p.id} product={p} sizes={false} />)}</div>
        <Link href={m.href || '/shop?dept=men'} className="btn-ink mt-8 w-full">View the men&rsquo;s collection</Link>
      </div>
    </section>
  );
}

// ---------- 9. wide banner with a hand-written line ----------
export function WideBanner() {
  const w = useSite().wide || {}; if (!w.img) return null;
  return (
    <Link href={w.href || '/shop'} className="relative block h-[44vw] max-h-[720px] min-h-[280px] overflow-hidden bg-chalk" aria-label={w.script}>
      <Pic src={w.img} alt="" className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: w.pos || '50% 40%' }} />
      <span className="absolute inset-y-0 right-[5%] flex w-[46%] flex-col items-center justify-center text-center text-ink">
        <span className="font-script text-[clamp(40px,8vw,150px)] leading-[.92]">&ldquo;{w.script}&rdquo;</span>
        <span className="mt-[1.2em] border-b-2 border-ink pb-0.5 text-[clamp(11px,1.6vw,28px)] font-extrabold italic leading-none">Kolamba Kade</span>
      </span>
    </Link>
  );
}

// ---------- 10. brands, 11. the four promises ----------
export function BrandStrip() {
  const brands = useSite().brands || []; if (!brands.length) return null;
  return (
    <section className="bg-chalk py-10" aria-labelledby="brands-h">
      <h2 id="brands-h" className="text-center text-[22px] font-extrabold uppercase tracking-[.08em] sm:text-[26px]">Our brands</h2>
      <div className="wrap mt-6"><Swiper className="row-swiper" modules={[Navigation, Autoplay]} navigation autoplay={{ delay: 2600, disableOnInteraction: false }} loop={brands.length > 5} slidesPerView={2} spaceBetween={20} breakpoints={{ 640: { slidesPerView: 3 }, 1024: { slidesPerView: 5 } }}>
        {brands.map((b) => <SwiperSlide key={b.id}><Link href={`/shop?brand=${encodeURIComponent(b.name)}`} className="grid h-[100px] place-items-center text-ink transition-opacity hover:opacity-60" aria-label={`Shop ${b.name}`}>{b.logo ? <Pic src={b.logo} alt={b.name} className="max-h-[70px] max-w-[80%] object-contain" /> : <span className={cls('whitespace-nowrap text-[clamp(18px,2.1vw,28px)]', BRAND_FONT[b.font] || BRAND_FONT.sans)}>{b.name}</span>}</Link></SwiperSlide>)}
      </Swiper></div>
    </section>
  );
}
export function ServiceStrip() {
  const pay = useStore((s) => s.settings.payments);
  const items = [[Truck, 'Island Wide Delivery'], [Wallet, 'Cash On Delivery'], [Store, 'Pick Up At The Shop'], [CreditCard, pay.card ? 'Secure Payments' : 'Pay By Bank Slip']];
  return (
    <section className="bg-tag text-tag-ink" aria-label="How we serve you">
      <ul className="wrap grid grid-cols-2 gap-y-8 py-10 lg:grid-cols-4 lg:py-14">{items.map(([I, t]) => <li key={t} className="flex flex-col items-center gap-3 text-center sm:flex-row sm:justify-center sm:gap-5 sm:text-left"><I className="h-12 w-12 sm:h-16 sm:w-16" strokeWidth={1.3} /><span className="text-[16px] font-semibold sm:text-[20px]">{t}</span></li>)}</ul>
    </section>
  );
}
