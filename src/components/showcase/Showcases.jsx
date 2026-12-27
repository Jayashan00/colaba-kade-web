'use client';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, X, Box, Moon, Sun } from 'lucide-react';
import { Drawer } from '../ui';
import { firstColor, firstSize } from '../Product';
import { useStore, variantOf, totalStock } from '@/lib/store';
import { useHydrated, useInView, usePrice, useEscape } from '@/lib/hooks';
import { flyToBag } from '@/lib/fly';
import { pair } from '@/lib/colour';
import { rs, cls } from '@/lib/format';

const Viewer3D = dynamic(() => import('../three/Viewer3D'), { ssr: false, loading: () => <div className="aspect-[4/5] w-full" /> });

// Every showcase takes its garments from the live product list: anything published, in stock and with a cut-out
// (made automatically when the shop adds a photo). Newest first, so a product added today is in the showcases today.
export function useShowItems(filter) {
  const products = useStore((s) => s.products);
  return useMemo(() => products.filter((p) => p.published && p.colors.some((c) => c.cut?.front) && totalStock(p) > 0 && (!filter || filter(p))).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)), [products, filter]);
}
const cutOf = (p, name) => { const c = (name && p.colors.find((x) => x.name === name)) || p.colors.find((x) => x.cut?.front) || p.colors[0]; return c.cut?.front || c.front; };
const Tag = ({ p, className = '' }) => { const pr = usePrice(p); return <span className={cls('price-tag tabnum', className)}>{rs(pr.price)}</span>; };
const Cost = ({ p }) => { const pr = usePrice(p); return <>{rs(pr.price)}</>; };
const Head = ({ kicker, title, dark }) => <div className="text-center"><p className={cls('text-[11px] font-semibold uppercase tracking-[.34em]', dark ? 'text-white/60' : 'text-mute')}>{kicker}</p><h2 className="mt-2 font-heavy text-[clamp(30px,5vw,62px)] uppercase leading-none tracking-[-.01em]">{title}</h2></div>;
const Arrow = ({ dir, onClick, label, dark }) => <button type="button" aria-label={label} onClick={onClick} className={cls('absolute top-1/2 z-20 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full border transition-colors', dir < 0 ? 'left-2 sm:left-5' : 'right-2 sm:right-5', dark ? 'border-white/40 text-white hover:bg-white hover:text-ink' : 'border-black/25 bg-paper/70 text-ink hover:bg-ink hover:text-paper')}>{dir < 0 ? <ArrowLeft className="h-4 w-4" /> : <ArrowRight className="h-4 w-4" />}</button>;
const TOPS = (p) => p.fit === 'top', BOTTOMS = (p) => p.fit === 'bottom';

// colour, size and "Add to cart — price" in one small block; used by the rack, the shelf zoom and the looks panel
export function MiniBuy({ product, color, setColor, dark = false, onAdded, fromRef }) {
  const hydrated = useHydrated(); const addToCart = useStore((s) => s.addToCart), toast = useStore((s) => s.toast); const pr = usePrice(product);
  const [size, setSize] = useState(() => firstSize(product, color));
  useEffect(() => { setSize((s) => ((variantOf(product, color, s)?.stock || 0) > 0 ? s : firstSize(product, color, s))); }, [product, color]);
  const v = variantOf(product, color, size), stock = hydrated ? v?.stock ?? 0 : 1;
  const add = () => { if (!v || !addToCart(product.id, v.id, 1)) return; flyToBag(cutOf(product, color), fromRef?.current); toast(`${product.name}, ${[color, size].filter(Boolean).join(', ')} is in your bag`); onAdded?.(); };
  const pill = (on, out) => cls('h-8 min-w-[38px] rounded-full border px-2.5 text-[11.5px] font-semibold uppercase transition-colors', out ? 'cursor-not-allowed border-transparent opacity-35 line-through' : on ? (dark ? 'border-white bg-white text-ink' : 'border-ink bg-ink text-paper') : dark ? 'border-white/35 hover:border-white' : 'border-black/20 hover:border-ink');
  return (
    <div className="grid justify-items-center gap-3">
      {product.colors.length > 1 && setColor && <div className="flex flex-wrap justify-center gap-1.5">{product.colors.map((c) => <button key={c.name} type="button" title={c.name} aria-label={c.name} aria-pressed={c.name === color} onClick={() => setColor(c.name)} className={cls('h-[22px] w-[22px] rounded-full border', c.name === color ? 'ring-2 ring-ink ring-offset-2' : 'border-black/20')} style={{ background: c.hex }} />)}</div>}
      {product.sizes.length > 0 && <div className="flex flex-wrap justify-center gap-1.5">{product.sizes.map((s) => { const out = hydrated && (variantOf(product, color, s)?.stock || 0) <= 0; return <button key={s} type="button" disabled={out} aria-pressed={s === size} onClick={() => setSize(s)} className={pill(s === size, out)}>{s}</button>; })}</div>}
      <button type="button" disabled={stock <= 0} onClick={add} className={cls('h-11 rounded-full px-7 text-[12px] font-bold uppercase tracking-[.14em] transition-colors disabled:opacity-40', dark ? 'bg-white text-ink hover:bg-tag hover:text-white' : 'bg-ink text-paper hover:bg-tag')}>{stock > 0 ? `Add to cart \u2014 ${rs(pr.price)}` : 'Sold out'}</button>
      {hydrated && stock > 0 && stock <= 4 && <p className="text-[12px] font-semibold text-alert">Only {stock} left at the shop</p>}
    </div>
  );
}

// ---------- 1. the rack: one garment on a hanger, turning; its colours hang beside it as tags ----------
const BOTH_SIDES = (p) => p.colors.some((c) => c.cut?.back);
export function Rack() {
  const list = useShowItems(BOTH_SIDES).slice(0, 12);
  const [i, setI] = useState(0); const p = list[((i % list.length) + list.length) % Math.max(1, list.length)];
  const [color, setColor] = useState(''); const [ref, seen] = useInView('300px'); const stage = useRef(null);
  useEffect(() => { if (p) setColor(firstColor(p)); }, [p?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!p) return null; const col = p.colors.find((c) => c.name === color) ? color : firstColor(p);
  return (
    <section ref={ref} className="concrete relative overflow-hidden py-12" aria-label="The rack">
      <Head kicker="Drag to turn" title="The rack" />
      <Arrow dir={-1} label="Previous garment" onClick={() => setI(i - 1)} /><Arrow dir={1} label="Next garment" onClick={() => setI(i + 1)} />
      <div className="mx-auto mt-4 grid max-w-[980px] items-start gap-4 px-12 sm:grid-cols-[minmax(0,430px)_auto] sm:justify-center sm:px-14">
        <div ref={stage} className="relative mx-auto w-full max-w-[430px]">{seen && <Viewer3D key={p.id} product={p} color={col} size={firstSize(p, col)} hang compact className="!bg-transparent" />}</div>
        <ul className="flex justify-center gap-3 pt-[22px] sm:flex-col sm:justify-start" aria-label="Colours on the rail">
          {p.colors.filter((c) => c.cut?.front).slice(0, 4).map((c) => (
            <li key={c.name}><button type="button" onClick={() => setColor(c.name)} aria-pressed={c.name === col} className={cls('relative block w-[62px] origin-top rounded-md border bg-paper px-1.5 pb-1.5 pt-2 shadow-card transition-transform hover:rotate-2 sm:w-[70px]', c.name === col ? 'border-ink' : 'border-transparent')}>
              <span className="absolute -top-[14px] left-1/2 h-[14px] w-px bg-[#777]" /><img src={c.cut.front} alt="" className="mx-auto h-[52px] w-full object-contain sm:h-[60px]" /><span className="mt-1 block truncate text-center text-[9.5px] font-bold uppercase tracking-[.08em]">{c.name}</span></button></li>
          ))}
        </ul>
      </div>
      <div className="mt-5 text-center"><Link href={`/product/${p.slug}`} className="font-heavy text-[17px] uppercase tracking-[.04em] hover:underline">{p.name}</Link><p className="mt-0.5 text-[12px] uppercase tracking-[.16em] text-mute">{col}</p></div>
      <div className="mt-3"><MiniBuy product={p} color={col} fromRef={stage} /></div>
    </section>
  );
}

// ---------- 2. the collection: garments on a turntable ----------
export function Orbit({ filter, title = 'The collection' }) {
  const list = useShowItems(filter).slice(0, 6), n = list.length; const ui = useStore((s) => s.ui);
  const wrap = useRef(null), ring = useRef(null), cards = useRef([]); const st = useRef({ a: 0, v: 0.1, drag: null, target: null, R: 300, moved: 0 });
  const [front, setFront] = useState(0); const [ref, seen] = useInView('200px');
  useEffect(() => {
    if (!seen || n < 3) return undefined; let raf; const step = 360 / n; const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const size = () => { if (wrap.current) st.current.R = Math.max(110, Math.min(wrap.current.clientWidth * 0.34, 380)); }; size(); window.addEventListener('resize', size);
    const tick = () => {
      const s = st.current;
      if (s.target != null) { const d = s.target - s.a; if (Math.abs(d) < 0.15) { s.a = s.target; s.target = null; } else s.a += d * 0.09; }
      else if (!s.drag) { s.v += ((calm ? 0 : 0.1) - s.v) * 0.03; s.a += s.v; }
      if (ring.current) ring.current.style.transform = `translateZ(${-s.R}px) rotateY(${s.a}deg)`;
      let best = 0, bz = -2;
      cards.current.forEach((el, k) => { if (!el) return; const th = k * step, z = Math.cos(((th + s.a) * Math.PI) / 180); el.style.transform = `translateX(-50%) rotateY(${th}deg) translateZ(${s.R}px) rotateY(${-th - s.a}deg)`; el.style.filter = `brightness(${0.78 + 0.22 * ((z + 1) / 2)})`; el.style.opacity = String(Math.max(0, Math.min(1, (z + 0.9) / 0.5))); el.style.pointerEvents = z < -0.5 ? 'none' : 'auto'; if (z > bz) { bz = z; best = k; } });
      setFront((f) => (f === best ? f : best)); raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick); return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', size); };
  }, [seen, n]);
  if (n < 3) return null; const step = 360 / n; const p = list[front] || list[0];
  const turn = (d) => { const s = st.current; s.target = Math.round((s.target ?? s.a) / step) * step - d * step; };
  const down = (e) => { st.current.drag = { x: e.clientX, a: st.current.a }; st.current.moved = 0; st.current.target = null; };
  const move = (e) => { const d = st.current.drag; if (!d) return; const dx = e.clientX - d.x; st.current.moved = Math.max(st.current.moved, Math.abs(dx)); st.current.v = (d.a + dx * 0.32 - st.current.a) * 0.6; st.current.a = d.a + dx * 0.32; };
  const up = () => { st.current.drag = null; };
  const pick = (k, id) => { if (st.current.moved > 6) return; if (k === front) ui({ quick: id }); else turn(((k - front + n + Math.floor(n / 2)) % n) - Math.floor(n / 2)); };
  return (
    <section ref={ref} className="concrete relative overflow-hidden py-12" aria-label={title}>
      <Head kicker="Spin to explore" title={title} />
      <Arrow dir={-1} label="Turn left" onClick={() => turn(-1)} /><Arrow dir={1} label="Turn right" onClick={() => turn(1)} />
      <div ref={wrap} className="stage3d relative mx-auto mt-6 h-[300px] max-w-[1100px] touch-pan-y select-none sm:h-[400px]" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerLeave={up} onPointerCancel={up} style={{ cursor: 'grab' }}>
        <div ref={ring} className="absolute inset-0">
          {list.map((x, k) => (
            <div key={x.id} ref={(el) => { cards.current[k] = el; }} className="absolute left-1/2 top-[8%] w-[clamp(110px,17vw,210px)]" style={{ transform: `translateX(-50%) rotateY(${k * step}deg) translateZ(300px) rotateY(${-k * step}deg)` }}>
              <button type="button" onClick={() => pick(k, x.id)} aria-label={x.name} className="relative block w-full">
                <Tag p={x} className="absolute left-1/2 top-[6%] z-10 -translate-x-1/2" />
                <img src={cutOf(x)} alt="" draggable="false" className="mx-auto h-[190px] w-full object-contain drop-shadow-[0_18px_18px_rgba(0,0,0,.22)] sm:h-[270px]" />
                <span className="floor-shadow mx-auto -mt-2 block h-5 w-[70%]" />
              </button>
            </div>
          ))}
        </div>
      </div>
      <div className="relative z-10 -mt-2 text-center"><p className="text-[15px] font-bold">{p.name}</p><p className="text-[13px] text-mute tabnum"><Cost p={p} /></p>
        <button type="button" onClick={() => ui({ quick: p.id })} className="mt-3 h-9 rounded-full border border-ink px-5 text-[11px] font-bold uppercase tracking-[.16em] hover:bg-ink hover:text-paper">See availability</button></div>
    </section>
  );
}

// ---------- 3. the lineup: a turning V with price tags ----------
export function Lineup({ filter, title = 'The lineup' }) {
  const list = useShowItems(filter).slice(0, 9), n = list.length; const ui = useStore((s) => s.ui); const [c, setC] = useState(0);
  if (n < 3) return null; const mid = ((c % n) + n) % n; const p = list[mid];
  return (
    <section className="concrete relative overflow-hidden py-12" aria-label={title}>
      <Head kicker="Just landed" title={title} />
      <Arrow dir={-1} label="Previous" onClick={() => setC(c - 1)} /><Arrow dir={1} label="Next" onClick={() => setC(c + 1)} />
      <div className="stage3d relative mx-auto mt-4 h-[280px] max-w-[1100px] sm:h-[400px]">
        {list.map((x, k) => { let slot = ((k - mid + n + Math.floor(n / 2)) % n) - Math.floor(n / 2); const far = Math.abs(slot) > 2; if (far) slot = slot < 0 ? -3 : 3; return (
          <button key={x.id} type="button" tabIndex={far ? -1 : 0} aria-label={x.name} onClick={() => (slot === 0 ? ui({ quick: x.id }) : setC(c + slot))}
            className="absolute left-1/2 top-[6%] w-[clamp(120px,19vw,240px)] transition-all duration-500 ease-out" style={{ transform: `translateX(calc(-50% + ${slot * 78}%)) translateZ(${-Math.abs(slot) * 150}px) rotateY(${slot * -14}deg)`, opacity: far ? 0 : 1, zIndex: 10 - Math.abs(slot), pointerEvents: far ? 'none' : 'auto', filter: `brightness(${1 - Math.abs(slot) * 0.07})` }}>
            <Tag p={x} className="absolute left-1/2 top-[8%] z-10 -translate-x-1/2" />
            <img src={cutOf(x)} alt="" className="mx-auto h-[200px] w-full object-contain drop-shadow-[0_18px_18px_rgba(0,0,0,.22)] sm:h-[300px]" /><span className="floor-shadow mx-auto -mt-2 block h-5 w-[70%]" />
          </button>); })}
      </div>
      <p className="relative z-10 text-center text-[15px]"><Link href={`/product/${p.slug}`} className="font-bold hover:underline">{p.name}</Link><span className="ml-3 text-mute tabnum"><Cost p={p} /></span></p>
    </section>
  );
}

// ---------- 4. the shelf wall: every product on its own shelf; click to zoom and buy ----------
export function ShelfWall({ filter, title = 'The top shelf', darkTitle = 'After dark' }) {
  const list = useShowItems(filter).slice(0, 10); const [dark, setDark] = useState(false); const [open, setOpen] = useState(null); const [color, setColor] = useState(''); const big = useRef(null);
  const p = list.find((x) => x.id === open); useEscape(!!p, () => setOpen(null));
  useEffect(() => { if (p) setColor(firstColor(p)); }, [p?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  if (list.length < 4) return null;
  return (
    <section className={cls('concrete relative overflow-hidden py-12 transition-colors duration-500', dark && 'dark')} aria-label={title}>
      <Head kicker="Fresh drops" title={dark ? darkTitle : title} dark={dark} />
      <button type="button" onClick={() => setDark(!dark)} aria-pressed={dark} className={cls('absolute right-3 top-3 flex h-9 items-center gap-2 rounded-full border px-3.5 text-[11px] font-bold uppercase tracking-[.12em] sm:right-6 sm:top-6', dark ? 'border-white/40 text-white hover:bg-white hover:text-ink' : 'border-black/25 hover:bg-ink hover:text-paper')}>{dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}{dark ? 'Daylight' : 'After dark'}</button>
      <ul className={cls('mx-auto mt-8 grid max-w-[1000px] grid-cols-2 gap-x-4 gap-y-12 px-4 transition-all duration-300 sm:grid-cols-3 lg:grid-cols-5', p && 'pointer-events-none scale-[.98] opacity-40')}>
        {list.map((x) => (
          <li key={x.id} className="text-center"><button type="button" onClick={() => setOpen(x.id)} aria-label={`${x.name}. Zoom and buy`} className="shelf-item group block w-full outline-none">
            <span className="flex h-[120px] items-end justify-center px-2"><img src={cutOf(x)} alt="" loading="lazy" className="max-h-full max-w-full object-contain drop-shadow-[0_10px_10px_rgba(0,0,0,.3)] transition-transform duration-300 group-hover:-translate-y-2 group-hover:scale-105 group-focus-visible:-translate-y-2" /></span>
            <span className="shelf-glass mx-auto block h-[10px] w-[94%] rounded-[2px] transition-all duration-300" /><Tag p={x} className="mt-[9px]" />
          </button></li>
        ))}
      </ul>
      <AnimatePresence>
        {p && (
          <motion.div role="dialog" aria-modal="true" aria-label={p.name} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className={cls('fixed inset-0 z-[60] grid place-items-center overflow-y-auto p-4 backdrop-blur-md', dark ? 'bg-black/60' : 'bg-[#e9e7e2]/70')} onClick={() => setOpen(null)}>
            <div className="grid w-full max-w-[860px] items-center gap-4 sm:grid-cols-[1.3fr_1fr] sm:gap-6" onClick={(e) => e.stopPropagation()}>
              <motion.img ref={big} key={color} src={cutOf(p, color)} alt={p.name} initial={{ scale: 0.55, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 220, damping: 22 }} className="mx-auto max-h-[34vh] w-auto max-w-full object-contain drop-shadow-[0_30px_30px_rgba(0,0,0,.4)] sm:max-h-[420px]" />
              <motion.div initial={{ y: 16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1 }} className="relative rounded-2xl bg-paper p-5 text-center text-ink shadow-pop">
                <button type="button" aria-label="Close" onClick={() => setOpen(null)} className="absolute right-2 top-2 grid h-9 w-9 place-items-center rounded-full hover:bg-chalk"><X className="h-4 w-4" /></button>
                <p className="pr-8 text-left text-[17px] font-bold">{p.name}</p><p className="mb-4 text-left text-[13px] text-mute">{color}</p>
                <MiniBuy product={p} color={color || firstColor(p)} setColor={setColor} fromRef={big} onAdded={() => setOpen(null)} />
                <Link href={`/product/${p.slug}`} className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-semibold underline underline-offset-4"><Box className="h-4 w-4" />Turn it in 3D</Link>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

// ---------- 5. the looks: whole outfits in a row; tap one to shop both pieces at once ----------
function useLooks() {
  const tops = useShowItems(TOPS), bottoms = useShowItems(BOTTOMS);
  return useMemo(() => {
    const out = [], used = new Set();
    for (const d of ['women', 'men']) for (const t of tops.filter((p) => p.dept === d)) {
      let best = null; for (const b of bottoms.filter((p) => p.dept === d && !used.has(p.id))) { const tc = t.colors.find((c) => c.cut?.front), bc = b.colors.find((c) => c.cut?.front); const m = pair(tc.hex, bc.hex); if (!best || m.score > best.m.score) best = { b, tc, bc, m }; }
      if (best) { used.add(best.b.id); out.push({ id: t.id + best.b.id, top: t, bottom: best.b, tc: best.tc, bc: best.bc, verdict: best.m.label }); }
    }
    const w = out.filter((l) => l.top.dept === 'women'), m = out.filter((l) => l.top.dept === 'men'), mix = [];
    for (let i = 0; i < 3; i++) { if (w[i]) mix.push(w[i]); if (m[i]) mix.push(m[i]); }
    return mix.slice(0, 5);
  }, [tops, bottoms]);
}
function LookItem({ p, c }) {
  const ref = useRef(null);
  return <div className="grid grid-cols-[92px_1fr] gap-4 border-b border-line py-4"><Link href={`/product/${p.slug}`} className="grid h-[110px] place-items-center rounded-lg bg-chalk p-2"><img ref={ref} src={c.cut.front} alt={p.name} className="max-h-full max-w-full object-contain" /></Link><div><p className="text-[14.5px] font-bold">{p.name}</p><p className="mb-2 text-[12.5px] text-mute">{c.name}</p><div className="[&>div]:justify-items-start"><MiniBuy product={p} color={c.name} fromRef={ref} /></div></div></div>;
}
export function Looks({ title = 'The runway' }) {
  const looks = useLooks(); const [open, setOpen] = useState(null); const look = looks.find((l) => l.id === open); const addToCart = useStore((s) => s.addToCart), toast = useStore((s) => s.toast), ui = useStore((s) => s.ui);
  if (looks.length < 2) return null;
  const both = () => { let n = 0; for (const [p, c] of [[look.top, look.tc], [look.bottom, look.bc]]) { const v = variantOf(p, c.name, firstSize(p, c.name)); if (v && v.stock > 0 && addToCart(p.id, v.id, 1)) n += 1; } if (n) { toast(n === 2 ? 'Both pieces are in your bag' : 'One piece is in your bag. The other is sold out.'); setOpen(null); setTimeout(() => ui({ cartOpen: true }), 500); } };
  return (
    <section className="concrete relative overflow-hidden py-12" aria-label={title}>
      <Head kicker="Tap a look to shop the whole outfit" title={title} />
      <ul className="mx-auto mt-8 flex max-w-[1100px] items-end justify-center gap-3 px-4 sm:gap-8">
        {looks.map((l, k) => (
          <li key={l.id} className={cls('w-[30%] max-w-[170px] sm:w-[19%]', k > 2 && 'hidden sm:block')}><button type="button" onClick={() => setOpen(l.id)} aria-label={`${l.top.name} with ${l.bottom.name}. Shop this look`} className="group block w-full animate-floaty" style={{ animationDelay: `${k * -1.1}s` }}>
            <span className="flex flex-col items-center transition-transform duration-300 group-hover:scale-105"><img src={l.tc.cut.front} alt="" loading="lazy" className="relative z-10 w-full object-contain drop-shadow-[0_8px_10px_rgba(0,0,0,.2)]" /><img src={l.bc.cut.front} alt="" loading="lazy" className="-mt-[16%] w-[66%] object-contain drop-shadow-[0_8px_10px_rgba(0,0,0,.2)]" /></span>
            <span className="floor-shadow mx-auto -mt-1 block h-4 w-[80%]" /></button></li>
        ))}
      </ul>
      <Drawer open={!!look} onClose={() => setOpen(null)} label="Shop this look" width="max-w-[400px]">
        {look && <>
          <div className="flex items-center justify-between border-b border-line px-5 py-4"><p className="text-[12px] font-bold uppercase tracking-[.2em]">Shop this look</p><button type="button" aria-label="Close" onClick={() => setOpen(null)} className="grid h-9 w-9 place-items-center rounded-full hover:bg-chalk"><X className="h-4 w-4" /></button></div>
          <div className="flex-1 overflow-y-auto px-5 py-2">
            {[[look.top, look.tc], [look.bottom, look.bc]].map(([p, c]) => <LookItem key={p.id} p={p} c={c} />)}
            {look.verdict && <p className="mt-4 rounded-lg bg-chalk px-3 py-2 text-center text-[13px] font-semibold">{look.verdict}</p>}
          </div>
          <div className="grid gap-2 border-t border-line p-5"><button type="button" onClick={both} className="btn-ink rounded-full">Add both to my bag</button><Link href="/fitting-room" className="btn-line rounded-full" onClick={() => setOpen(null)}>Open in the 3D fitting room</Link></div>
        </>}
      </Drawer>
    </section>
  );
}
export const SHOW_FILTERS = { tops: TOPS, bottoms: BOTTOMS, carry: (p) => p.dept === 'accessories', layers: (p) => ['outer', 'knitwear'].includes(p.categoryId) };
