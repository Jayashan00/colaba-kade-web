'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Heart, Box, Plus, Ruler, ShoppingBag, Check, Store, ArrowRight, Truck } from 'lucide-react';
import { Pic } from './Media';
import { BRAND_FONT } from '@/lib/site';
import { Price, SwingTag, LiveDot, Qty, Swatch, Modal } from './ui';
import { useStore, variantOf, colorOf, totalStock, priceOf } from '@/lib/store';
import { usePrice, usePulse, useSeason, useHydrated } from '@/lib/hooks';
import { CHARTS, recommend, ROOM_TEXT, inch } from '@/lib/sizing';
import { pair } from '@/lib/colour';
import { flyToBag } from '@/lib/fly';
import { rs, rs2, cls } from '@/lib/format';

export const whoOf = (p) => (p.dept === 'kids' ? 'kids' : p.dept === 'men' ? 'men' : 'women');
export const firstColor = (p) => p.colors.find((c) => p.variants.some((v) => v.color === c.name && v.stock > 0))?.name || p.colors[0].name;
export const firstSize = (p, color, prefer) => { const vs = p.variants.filter((v) => v.color === color); if (prefer && vs.some((v) => v.size === prefer && v.stock > 0)) return prefer; return (vs.find((v) => v.stock > 0) || vs[0])?.size || ''; };

// ---------- the small lines under a price ----------
// "Free Delivery" tag: shown when this item alone reaches the shop's free-delivery amount
export function FreeTag({ price, className = '' }) {
  const over = useStore((s) => s.settings.delivery.freeOver);
  if (!(price >= over)) return null;
  return <span className={cls('inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#1f9d4d]', className)}><Truck className="h-[15px] w-[15px]" fill="currentColor" strokeWidth={1.4} />Free Delivery</span>;
}
// "or pay in 3 x Rs 631.66 with KOKO": one line for every instalment partner the shop has switched on
export function Instalments({ price, className = '', light = false }) {
  const list = useStore((s) => s.settings.instalments) || []; const [tip, setTip] = useState(null);
  const on = list.filter((x) => x.on && x.parts > 1); if (!on.length || !price) return null;
  const name = (x) => (x.logo ? <Pic src={x.logo} alt={x.name} className="inline-block h-[15px] w-auto align-[-3px]" /> : <b className="font-extrabold tracking-tight" style={{ color: light ? '#fff' : x.color }}>{x.name}</b>);
  return (
    <ul className={cls('grid gap-[3px] text-[11.5px] leading-snug', light ? 'text-white/80' : 'text-mute', className)}>
      {on.map((x) => { const part = <b className={cls('font-semibold', light ? 'text-white' : 'text-ink')}>{rs2(price / x.parts)}</b>; return (
        <li key={x.id} className="relative">
          {x.style === 'cashback' ? <>{x.parts} X {part} or <b className={cls('font-semibold', light ? 'text-white' : 'text-ink')}>{x.cashback}% Cashback</b> with {name(x)}</> : x.style === 'upto' ? <>or up to {x.parts} x {part} with {name(x)}</> : <>or pay in {x.parts} x {part} with {name(x)}</>}
          {' '}<button type="button" aria-label={`About paying with ${x.name}`} aria-expanded={tip === x.id} onClick={(e) => { e.preventDefault(); setTip(tip === x.id ? null : x.id); }} onBlur={() => setTip(null)} className="inline-grid h-[14px] w-[14px] place-items-center rounded-full bg-ink align-[-2px] text-[9px] font-bold text-paper">i</button>
          {tip === x.id && <span role="tooltip" className="absolute left-0 top-full z-20 mt-1 w-60 rounded-lg bg-ink p-3 text-left text-[12px] font-normal leading-snug text-paper shadow-pop">{x.info}</span>}
        </li>); })}
    </ul>
  );
}
export const BrandMark = ({ name, className = '' }) => { const b = useStore((s) => s.site.brands)?.find((x) => x.name === name); if (!name || !b) return null; return b.logo ? <Pic src={b.logo} alt={name} className={cls('h-5 w-auto', className)} /> : <span className={cls('text-[12px] leading-none', BRAND_FONT[b.font] || BRAND_FONT.sans, className)}>{name}</span>; };

// ---------- card ----------
export function ProductCard({ product, sizes = true, tone = 'light' }) {
  const pr = usePrice(product); const hydrated = useHydrated();
  const wished = useStore((s) => s.wishlist.includes(product.id)), toggleWish = useStore((s) => s.toggleWish), ui = useStore((s) => s.ui), addToCart = useStore((s) => s.addToCart), toast = useStore((s) => s.toast);
  const [ci, setCi] = useState(0); const c = product.colors[ci] || product.colors[0]; const pic = useRef(null);
  const stock = totalStock(product); const isNew = product.tags.includes('new'); const second = c.cut?.front || c.back || c.alt, cut = !!c.cut?.front;
  const mine = product.variants.filter((v) => v.color === c.name && v.size);
  const quickAdd = (v) => { if (!addToCart(product.id, v.id, 1)) return; flyToBag(c.cut?.front || c.front, pic.current); toast(`${product.name}, ${[c.name, v.size].filter(Boolean).join(', ')} is in your bag`); };
  const dark = tone === 'dark';
  return (
    <article className="group relative text-left">
      <div ref={pic} className="relative overflow-hidden">
        <Link href={`/product/${product.slug}${ci ? `?colour=${encodeURIComponent(c.name)}` : ''}`} className={cls('studio relative block aspect-[4/5]', product.fit === 'bottom' && 'bottom')} aria-label={product.name}>
          <img src={c.front} alt={`${product.name}, ${c.name}`} loading="lazy" className={cls('absolute inset-0 h-full w-full transition-all duration-500 group-hover:scale-[1.04]', second && 'lg:group-hover:opacity-0')} />
          {second && <span className="absolute inset-0 hidden bg-[#f4f4f4] opacity-0 transition-opacity duration-500 lg:block lg:group-hover:opacity-100"><img src={second} alt="" loading="lazy" className={cls('h-full w-full', cut && '!object-contain p-7')} /></span>}
        </Link>
        <span className="pointer-events-none absolute left-2 top-2 flex flex-col items-start gap-1">
          {hydrated && pr.pct > 0 && <SwingTag>-{pr.pct}%</SwingTag>}
          {isNew && <span className="bg-paper px-2 py-1 text-[12px] font-semibold leading-none shadow-sm">New</span>}
        </span>
        <button type="button" onClick={() => toggleWish(product.id)} aria-label={wished ? 'Remove from saved' : 'Save for later'} aria-pressed={wished} className="absolute right-2 top-2 grid h-9 w-9 place-items-center rounded-full bg-paper/95 shadow-sm hover:bg-paper"><Heart className={cls('h-[17px] w-[17px] text-ink', hydrated && wished && 'fill-alert text-alert')} strokeWidth={1.6} /></button>
        <span className="pointer-events-none absolute inset-x-2 bottom-2 flex items-end justify-between gap-2 text-ink">
          <BrandMark name={product.brand} className="max-w-[60%] truncate uppercase text-ink/80" />
          {product.model3d?.enabled && <span className="ml-auto flex items-center gap-1 rounded-full bg-paper/95 px-2 py-1 text-[11px] font-semibold shadow-sm"><Box className="h-3.5 w-3.5" />3D</span>}
        </span>
        {hydrated && stock === 0 ? <span className="absolute inset-x-0 bottom-0 bg-ink/85 py-2 text-center text-[13px] font-medium text-paper">Sold out</span>
          : <button type="button" onClick={() => ui({ quick: product.id })} className="absolute inset-x-2 bottom-10 hidden translate-y-3 items-center justify-center gap-2 bg-paper py-2.5 text-[13px] font-semibold text-ink opacity-0 shadow-card transition-all duration-200 hover:bg-ink hover:text-paper focus:translate-y-0 focus:opacity-100 group-hover:translate-y-0 group-hover:opacity-100 lg:flex"><ShoppingBag className="h-4 w-4" />Quick view</button>}
      </div>
      <div className="pt-3">
        <FreeTag price={pr.price} className="mb-1" />
        <Link href={`/product/${product.slug}`} className="block text-[14.5px] font-semibold leading-snug hover:underline">{product.name}</Link>
        <Price product={product} className="mt-1" />
        <Instalments price={hydrated ? pr.price : product.price} className="mt-1.5" light={dark} />
        {product.colors.length > 1 && <div className="mt-2.5 flex items-center gap-1.5">{product.colors.slice(0, 6).map((x, i) => <button key={x.name} type="button" title={x.name} aria-label={`Show ${x.name}`} onMouseEnter={() => setCi(i)} onClick={() => setCi(i)} className={cls('h-[17px] w-[17px] rounded-full border', i === ci ? 'border-ink ring-1 ring-ink ring-offset-1' : 'border-black/20')} style={{ background: x.hex }} />)}</div>}
        {sizes && mine.length > 0 && <div className="mt-2.5 flex flex-wrap gap-1.5" aria-label="Add a size to your bag">{mine.map((v) => { const out = hydrated && v.stock <= 0; return <button key={v.id} type="button" disabled={out} onClick={() => quickAdd(v)} title={out ? `${v.size} is sold out` : `Add ${v.size} to your bag`} className={cls('h-[30px] min-w-[32px] border px-1.5 text-[12px] font-medium transition-colors', out ? 'cursor-not-allowed border-line text-mute/60 line-through' : dark ? 'border-white/40 hover:bg-white hover:text-ink' : 'border-[#c9c9c9] text-navy hover:border-navy hover:bg-navy hover:text-white')}>{v.size}</button>; })}</div>}
        {hydrated && stock > 0 && stock <= 4 && <p className="mt-1.5 text-[12px] font-semibold text-alert">Only {stock} left</p>}
      </div>
    </article>
  );
}

// ---------- size advisor ----------
export function FitAdvisor({ product, color, onPick }) {
  const who = whoOf(product); const fit = useStore((s) => s.fit), setFit = useStore((s) => s.setFit);
  const chart = CHARTS[product.chart]; const kid = chart.measure === 'height';
  const [f, setF] = useState({ height: '', weight: '', chest: '', waist: '', pref: 'regular', ...(fit?.[who] || {}) });
  const [exact, setExact] = useState(!!(fit?.[who]?.chest || fit?.[who]?.waist));
  const set = (patch) => { const n = { ...f, ...patch }; setF(n); setFit({ ...(fit || {}), [who]: n }); };
  const rec = recommend(product.chart, { ...f, who, chest: exact ? f.chest : '', waist: exact ? f.waist : '' });
  const v = rec ? variantOf(product, color, rec.size) : null;
  const other = rec && v && v.stock === 0 ? product.colors.filter((c) => (variantOf(product, c.name, rec.size)?.stock || 0) > 0).map((c) => c.name) : [];
  const num = (k, label, ph) => <label className="block"><span className="label">{label}</span><span className="relative block"><input className="field pr-11" inputMode="numeric" placeholder={ph} value={f[k]} onChange={(e) => set({ [k]: e.target.value.replace(/[^\d.]/g, '').slice(0, 5) })} /><span className="absolute right-3 top-1/2 -translate-y-1/2 text-[13px] text-mute">{k === 'weight' ? 'kg' : 'cm'}</span></span></label>;
  return (
    <div className="border border-line p-4 sm:p-5">
      <p className="flex items-center gap-2 font-semibold"><Ruler className="h-4 w-4" />Find my size</p>
      <div className="mt-3 grid grid-cols-2 gap-3">
        {num('height', kid ? "Child's height" : 'Your height', kid ? '110' : '168')}
        {!kid && num('weight', 'Your weight', '65')}
        {!kid && exact && num(chart.measure, chart.measure === 'waist' ? 'Waist, measured' : who === 'women' ? 'Bust, measured' : 'Chest, measured', chart.measure === 'waist' ? '82' : '96')}
      </div>
      {!kid && (
        <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">
          <div className="flex border border-line text-[13px] font-semibold" role="group" aria-label="How do you like it to fit">{['snug', 'regular', 'relaxed'].map((p) => <button key={p} type="button" onClick={() => set({ pref: p })} className={cls('px-3 py-1.5 capitalize', f.pref === p ? 'bg-ink text-paper' : 'hover:bg-chalk')}>{p}</button>)}</div>
          <button type="button" className="link text-[13px]" onClick={() => setExact((x) => !x)}>{exact ? 'Use height and weight only' : 'I know my measurements'}</button>
        </div>
      )}
      <div className="mt-4 min-h-[92px] bg-chalk p-4" aria-live="polite">
        {!rec ? <p className="text-[15px] text-mute">{kid ? 'Enter the height and we will pick the size.' : 'Enter your height and weight and we will pick the size and tell you how it will sit.'}</p> : (
          <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
            <p className="text-[40px] font-semibold leading-none">{rec.size}</p>
            <div className="min-w-[180px] flex-1">
              <p className="font-semibold">{rec.edge === 'above' ? 'Our largest size; it may sit close.' : rec.edge === 'below' ? 'Our smallest size; it may sit loose.' : ROOM_TEXT[rec.room]}</p>
              <div className="relative mt-2 h-2 bg-paper"><span className="absolute inset-y-0 left-1/3 w-px bg-line" /><span className="absolute inset-y-0 left-2/3 w-px bg-line" /><motion.span className="absolute -top-1 h-4 w-1.5 bg-ink" initial={false} animate={{ left: `calc(${rec.t * 100}% - 3px)` }} transition={{ type: 'spring', stiffness: 200, damping: 22 }} /></div>
              <p className="mt-1 flex justify-between text-[11px] text-mute"><span>Roomy</span><span>Regular</span><span>Close</span></p>
              <p className="mt-1.5 text-[13px] text-mute">{rec.estimated ? `Worked out from your height and weight (about ${rec.value} cm ${rec.measure}).` : `For a ${rec.value} cm ${rec.measure === 'height' ? 'tall child' : rec.measure}.`}{rec.ease != null && rec.ease > 0 && ` The garment measures ${rec.row.g} cm, so there is ${Math.round(rec.ease)} cm of room.`}</p>
            </div>
            <div className="w-full sm:w-auto">
              {v && v.stock > 0 ? <button type="button" className="btn-ink w-full" onClick={() => onPick(rec.size)}><Check className="h-4 w-4" />Choose {rec.size}</button> : <p className="text-[13px] font-semibold text-alert">Sold out in {color}.{other.length > 0 && ` In stock in ${other.join(', ')}.`}</p>}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ---------- colour, size, stock, add to bag ----------
export function BuyBox({ product, color, setColor, size, setSize, imgRef, compact = false, guide = false }) {
  const router = useRouter();
  const addToCart = useStore((s) => s.addToCart), toast = useStore((s) => s.toast), ui = useStore((s) => s.ui), fit = useStore((s) => s.fit);
  const hydrated = useHydrated();
  const variant = variantOf(product, color, size), stock = hydrated ? variant?.stock ?? 0 : 1;
  const pulse = usePulse(variant?.stock);
  const metre = product.unit === 'm';
  const [qty, setQty] = useState(metre ? 2 : 1); const [advisor, setAdvisor] = useState(false);
  useEffect(() => { setQty((q) => Math.max(metre ? 0.5 : 1, Math.min(q, Math.max(stock, metre ? 0.5 : 1)))); }, [stock, metre]);
  const rec = product.chart && hydrated ? recommend(product.chart, { ...(fit?.[whoOf(product)] || {}), who: whoOf(product) }) : null;
  const colourStock = (name) => product.variants.filter((v) => v.color === name && (!size || product.sizes.length === 0 || v.size === size)).reduce((a, v) => a + v.stock, 0);
  const elsewhere = stock === 0 ? product.colors.filter((c) => c.name !== color && (variantOf(product, c.name, size)?.stock || 0) > 0) : [];
  const add = (buyNow) => {
    if (!variant || stock <= 0) return;
    if (!addToCart(product.id, variant.id, qty)) return;
    flyToBag(colorOf(product, color).cut?.front || colorOf(product, color).front, imgRef?.current);
    ui({ quick: null });
    if (buyNow) router.push('/checkout'); else { toast(`${product.name} is in your bag`); setTimeout(() => ui({ cartOpen: true }), 700); }
  };
  return (
    <div className="grid gap-5">
      {product.colors.length > 0 && (
        <div>
          <p className="label">Colour <span className="font-normal text-mute">{color}</span></p>
          <div className="flex flex-wrap gap-2.5">{product.colors.map((c) => <Swatch key={c.name} hex={c.hex} title={`${c.name}${hydrated && colourStock(c.name) === 0 ? ' (sold out)' : ''}`} active={c.name === color} out={hydrated && colourStock(c.name) === 0} onClick={() => { setColor(c.name); if (product.sizes.length && !(variantOf(product, c.name, size)?.stock > 0)) setSize(firstSize(product, c.name, size)); }} size="h-9 w-9" />)}</div>
        </div>
      )}
      {product.sizes.length > 0 && (
        <div>
          <div className="mb-1.5 flex items-baseline justify-between">
            <p className="text-[13px] font-semibold">Size <span className="font-normal text-mute">{size}{rec && rec.size === size && ', your size'}</span></p>
            {product.chart && <button type="button" className="link flex items-center gap-1.5 text-[13px] font-semibold" onClick={() => setAdvisor((a) => !a)} aria-expanded={advisor}><Ruler className="h-3.5 w-3.5" />{rec ? `Your size is ${rec.size}` : 'Find my size'}</button>}
          </div>
          <div className="flex flex-wrap gap-2">
            {product.sizes.map((s) => { const st = hydrated ? variantOf(product, color, s)?.stock ?? 0 : 1; return (
              <button key={s} type="button" disabled={st === 0} onClick={() => setSize(s)} aria-pressed={s === size} title={st === 0 ? 'Sold out' : st <= 3 ? `${st} left` : 'In stock'}
                className={cls('relative min-w-[52px] border px-3 py-2.5 text-[15px] font-semibold tabnum transition-colors', s === size ? 'border-ink bg-ink text-paper' : st === 0 ? 'border-line text-mute/50 line-through' : 'border-line hover:border-ink')}>
                {s}{st > 0 && st <= 3 && <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full border-2 border-paper bg-alert" />}{rec?.size === s && <span className="absolute inset-x-0 -bottom-[3px] h-[3px] bg-tag" />}
              </button>); })}
          </div>
          <AnimatePresence initial={false}>{advisor && <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden"><div className="pt-3"><FitAdvisor product={product} color={color} onPick={(s) => { setSize(s); setAdvisor(false); }} /></div></motion.div>}</AnimatePresence>
          {guide && product.chart && <div className="mt-4 border border-line p-3"><SizeTable chartId={product.chart} active={size} yours={rec?.size} sizes={product.sizes} compact onPick={(s) => { if ((variantOf(product, color, s)?.stock ?? 0) > 0) setSize(s); else toast(`${s} is sold out in ${color}`, 'err'); }} /></div>}
        </div>
      )}
      <div className={cls('flex min-h-[26px] flex-wrap items-center gap-x-3 gap-y-1 text-[15px] transition-colors', pulse && 'text-live')} aria-live="polite">
        {stock > 5 ? <span className="flex items-center gap-2 font-semibold"><LiveDot />In stock at the shop{metre ? `, ${stock} m on the roll` : ''}</span> : stock > 0 ? <span className="flex items-center gap-2 font-semibold text-alert"><span className="h-2 w-2 rounded-full bg-alert" />Only {stock}{metre ? ' m' : ''} left</span> : <span className="font-semibold text-alert">Sold out{size ? ` in ${color}, ${size}` : ''}.</span>}
        {elsewhere.length > 0 && <span className="text-mute">Still here in {elsewhere.map((c, i) => <span key={c.name}>{i > 0 && ', '}<button type="button" className="link font-semibold text-ink" onClick={() => setColor(c.name)}>{c.name}</button></span>)}.</span>}
        <AnimatePresence>{pulse && <motion.span initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} className="flex items-center gap-1.5 bg-live px-2 py-0.5 text-[12px] font-semibold text-white"><Store className="h-3.5 w-3.5" />Stock just changed at the counter</motion.span>}</AnimatePresence>
      </div>
      <div className="flex flex-wrap gap-3">
        <Qty value={qty} onChange={setQty} min={metre ? 0.5 : 1} step={metre ? 0.5 : 1} max={Math.max(stock, metre ? 0.5 : 1)} unit={metre ? ' m' : ''} />
        <button type="button" className="btn-ink flex-1" disabled={stock <= 0} onClick={() => add(false)}><ShoppingBag className="h-[18px] w-[18px]" />{stock <= 0 ? 'Sold out' : 'Add to bag'}</button>
        {!compact && <button type="button" className="btn-tag w-full sm:w-auto" disabled={stock <= 0} onClick={() => add(true)}>Buy now</button>}
      </div>
    </div>
  );
}

// ---------- quick add ----------
export function QuickView() {
  const id = useStore((s) => s.quick), ui = useStore((s) => s.ui), product = useStore((s) => s.products.find((p) => p.id === s.quick));
  const [color, setColor] = useState(''); const [size, setSize] = useState(''); const img = useRef(null);
  useEffect(() => { if (product) { const c = firstColor(product); setColor(c); setSize(firstSize(product, c)); } }, [product?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const c = product ? colorOf(product, color) : null;
  return (
    <Modal open={!!id && !!product} onClose={() => ui({ quick: null })} wide label="Quick add">
      {product && c && (
        <div className="grid sm:grid-cols-2">
          <div ref={img} className="studio relative aspect-[4/5] sm:aspect-auto sm:min-h-[520px]"><AnimatePresence mode="wait"><motion.img key={c.front} src={c.front} alt={product.name} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} className="absolute inset-0 h-full w-full" /></AnimatePresence></div>
          <div className="p-6 sm:p-8">
            <h2 className="pr-8 text-[20px] font-semibold">{product.name}</h2>
            <p className="font-si text-mute">{product.si}</p>
            <Price product={product} big className="mt-3" />
            <div className="mt-5"><BuyBox product={product} color={color} setColor={setColor} size={size} setSize={setSize} imgRef={img} compact /></div>
            <Link href={`/product/${product.slug}`} onClick={() => ui({ quick: null })} className="link mt-5 inline-flex items-center gap-1.5 text-[15px] font-semibold">{product.model3d?.enabled ? 'See it in 3D and read the details' : 'Read the details'}<ArrowRight className="h-4 w-4" /></Link>
          </div>
        </div>
      )}
    </Modal>
  );
}

// ---------- what goes with it ----------
export function useMatches(product, colorName, n = 3) {
  const products = useStore((s) => s.products);
  return useMemo(() => {
    if (!product || !['top', 'bottom'].includes(product.fit)) return [];
    const want = product.fit === 'top' ? 'bottom' : 'top', hex = colorOf(product, colorName).hex, kids = product.dept === 'kids';
    const out = [];
    products.forEach((p) => { if (!p.published || p.fit !== want || (p.dept === 'kids') !== kids || (p.dept !== product.dept && !kids)) return; let best = null; p.colors.forEach((c) => { if (!p.variants.some((v) => v.color === c.name && v.stock > 0)) return; const m = pair(hex, c.hex); if (!best || m.score > best.m.score) best = { c, m }; }); if (best) out.push({ product: p, color: best.c, ...best.m }); });
    return out.sort((a, b) => b.score - a.score).slice(0, n);
  }, [products, product, colorName, n]);
}
export function MatchWith({ product, color }) {
  const matches = useMatches(product, color); const offers = useStore((s) => s.offers); const season = useSeason();
  if (!matches.length) return null;
  return (
    <section className="mt-8 border-t border-line pt-5">
      <h2 className="text-[18px] font-semibold">Goes with the {color.toLowerCase()} one</h2>
      <ul className="mt-3 grid gap-3">
        {matches.map((m) => (
          <li key={m.product.id}><Link href={`/product/${m.product.slug}?colour=${encodeURIComponent(m.color.name)}`} className="group flex items-center gap-4">
            <span className="studio block h-20 w-16 shrink-0 overflow-hidden"><img src={m.color.front} alt="" className="h-full w-full" /></span>
            <span className="min-w-0 flex-1"><span className="block truncate font-semibold group-hover:underline">{m.product.name}</span><span className="flex items-center gap-1.5 text-[13px] text-mute"><span className="h-3 w-3 rounded-full border border-black/15" style={{ background: m.color.hex }} />{m.color.name}, {m.label.toLowerCase()}</span></span>
            <span className="font-semibold tabnum">{rs(priceOf(m.product, offers, season?.id).price)}</span>
          </Link></li>
        ))}
      </ul>
    </section>
  );
}
// The size chart. With `active` it marks the chosen size, and `onPick` lets a row be chosen.
export const SizeTable = ({ chartId, active, onPick, yours, sizes, compact = false }) => {
  const unit = useStore((s) => s.unit) || 'cm', ui = useStore((s) => s.ui);
  const c = CHARTS[chartId]; if (!c) return null; const extra = !compact && c.rows[0].waist;
  const f = (cm) => (unit === 'in' ? inch(cm) : cm);
  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-3">
        <p className="text-[13px] font-semibold">{compact ? 'Size guide' : c.title}</p>
        <div className="flex overflow-hidden rounded-full border border-line text-[12px] font-medium" role="group" aria-label="Units">{['cm', 'in'].map((u) => <button key={u} type="button" onClick={() => ui({ unit: u })} aria-pressed={unit === u} className={cls('px-3 py-1', unit === u ? 'bg-ink text-paper' : 'hover:bg-chalk')}>{u}</button>)}</div>
      </div>
      <div className="overflow-x-auto">
        <table className={cls('w-full border-collapse text-left tabnum', compact ? 'text-[13px]' : 'min-w-[420px] text-[15px]')}>
          <thead><tr className="border-b border-line text-[12px] text-mute"><th className="py-1.5 pr-3 font-medium">Size</th>{c.rows[0].g > 0 && <th className="py-1.5 pr-3 font-medium">Garment {c.gLabel.toLowerCase()}</th>}{c.rows[0].len > 0 && <th className="py-1.5 pr-3 font-medium">Length</th>}<th className="py-1.5 pr-3 font-medium">{c.measure === 'height' ? 'Height' : `Fits ${c.measure === 'waist' ? 'waist' : c.gLabel.toLowerCase()}`}</th>{extra && <><th className="py-1.5 pr-3 font-medium">Waist</th><th className="py-1.5 font-medium">Hip</th></>}</tr></thead>
          <tbody>{c.rows.filter((r) => !sizes?.length || sizes.includes(r.size)).map((r) => { const on = r.size === active; return (
            <tr key={r.size} onClick={onPick ? () => onPick(r.size) : undefined} className={cls('border-b border-line', onPick && 'cursor-pointer', on ? 'bg-ink text-paper' : onPick && 'hover:bg-chalk')}>
              <td className="py-1.5 pl-2 pr-3 font-semibold">{r.size}{yours === r.size && <span className={cls('ml-1.5 rounded-full px-1.5 py-0.5 text-[10px] font-medium', on ? 'bg-paper text-ink' : 'bg-tag text-tag-ink')}>yours</span>}</td>
              {r.g > 0 && <td className="py-1.5 pr-3">{f(r.g)}</td>}{r.len > 0 && <td className="py-1.5 pr-3">{f(r.len)}</td>}<td className="py-1.5 pr-3">{f(r.lo)}–{f(r.hi)}</td>{extra && <><td className="py-1.5 pr-3">{f(r.waist[0])}–{f(r.waist[1])}</td><td className="py-1.5">{f(r.hip[0])}–{f(r.hip[1])}</td></>}
            </tr>); })}</tbody>
        </table>
      </div>
      <p className="mt-1.5 text-[12px] text-mute">All in {unit === 'in' ? 'inches' : 'centimetres'}. Garment {c.gLabel.toLowerCase()} is measured all the way round.{c.note ? ` ${c.note}` : ''}</p>
    </div>
  );
};
