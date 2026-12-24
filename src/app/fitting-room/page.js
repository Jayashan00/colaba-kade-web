'use client';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Shuffle, ShoppingBag, RotateCw, Loader2, Check, AlertTriangle, Ruler, Hand } from 'lucide-react';
import { Swatch, LiveDot } from '@/components/ui';
import { firstColor, firstSize } from '@/components/Product';
import { hasWebGL } from '@/components/three/Viewer3D';
import { useStore, priceOf, variantOf, colorOf } from '@/lib/store';
import { useSeason, useHydrated, useMedia } from '@/lib/hooks';
import { recommend, ROOM_TEXT } from '@/lib/sizing';
import { pair } from '@/lib/colour';
import { rs, cls } from '@/lib/format';

const GarmentStage = dynamic(() => import('@/components/three/GarmentStage'), { ssr: false });
const SAY = { 'Classic pair': 'Light against dark. It always works.', 'Tone on tone': 'Two shades from the same family. Calm and put together.', 'Easy match': 'One of these is a neutral, so the pair is safe.', 'Very close shades': 'Almost the same colour, which can read as a uniform.', 'Bold contrast': 'Opposite colours. Loud, and it can look great.', Colourful: 'Two strong colours. Good for a party.', 'A loud mix': 'These two fight each other. Try one of the colours below.' };
const WHO = [['women', 'Women'], ['men', 'Men'], ['kids', 'Kids']];
import { sourceOf, sizeStretch } from '@/components/three/Viewer3D';

function Piece({ label, list, sel, onSel, who, fit }) {
  const offers = useStore((s) => s.offers); const season = useSeason();
  const p = list.find((x) => x.id === sel.id); if (!p) return null;
  const rec = p.chart ? recommend(p.chart, { ...(fit?.[who] || {}), who }) : null;
  const v = variantOf(p, sel.color, sel.size);
  return (
    <div className="border-t border-line pt-4">
      <div className="flex items-baseline justify-between"><h2 className="text-[18px] font-semibold">{label}</h2><Link href={`/product/${p.slug}?colour=${encodeURIComponent(sel.color)}`} className="link text-[13px]">Details</Link></div>
      <ul className="no-scrollbar -mx-1 mt-3 flex gap-2 overflow-x-auto px-1 pb-1">
        {list.map((x) => <li key={x.id} className="shrink-0"><button type="button" onClick={() => { const c = firstColor(x); onSel({ id: x.id, color: c, size: firstSize(x, c, x.chart ? recommend(x.chart, { ...(fit?.[who] || {}), who })?.size : '') }); }} aria-pressed={x.id === p.id} aria-label={x.name} title={x.name} className={cls('block h-[96px] w-[76px] overflow-hidden border-2 bg-chalk transition-colors', x.id === p.id ? 'border-ink' : 'border-transparent hover:border-line')}><img src={x.colors[0].cut?.front || x.colors[0].front} alt="" className="h-full w-full object-contain p-1.5" /></button></li>)}
      </ul>
      <p className="mt-3 flex items-baseline justify-between gap-3"><span className="font-semibold">{p.name}</span><span className="shrink-0 font-semibold tabnum">{rs(priceOf(p, offers, season?.id).price)}</span></p>
      <div className="mt-2.5 flex flex-wrap items-center gap-x-5 gap-y-3">
        <div className="flex gap-2">{p.colors.map((c) => { const out = !p.variants.some((y) => y.color === c.name && y.stock > 0); return <Swatch key={c.name} hex={c.hex} title={c.name + (out ? ' (sold out)' : '')} out={out} active={c.name === sel.color} onClick={() => onSel({ ...sel, color: c.name, size: firstSize(p, c.name, sel.size) })} size="h-8 w-8" />; })}</div>
        <div className="flex flex-wrap gap-1.5">{p.sizes.map((s) => { const st = variantOf(p, sel.color, s)?.stock || 0; return <button key={s} type="button" disabled={st === 0} onClick={() => onSel({ ...sel, size: s })} aria-pressed={s === sel.size} className={cls('relative min-w-[44px] border px-2 py-1.5 text-[14px] font-medium tabnum', s === sel.size ? 'border-ink bg-ink text-paper' : st === 0 ? 'border-line text-mute/50 line-through' : 'border-line hover:border-ink')}>{s}{rec?.size === s && <span className="absolute inset-x-0 -bottom-[3px] h-[3px] bg-tag" />}</button>; })}</div>
      </div>
      <p className="mt-2.5 flex flex-wrap items-center gap-x-3 text-[13px]">
        {v && v.stock > 0 ? <span className={cls('flex items-center gap-1.5 font-semibold', v.stock <= 3 && 'text-alert')}>{v.stock > 3 ? <LiveDot /> : <span className="h-2 w-2 rounded-full bg-alert" />}{v.stock > 3 ? `${v.stock} at the shop` : `Only ${v.stock} left`}</span> : <span className="font-semibold text-alert">Sold out in this size and colour</span>}
        {rec && <span className="text-mute">{rec.size === sel.size ? `${sel.size} is your size: ${ROOM_TEXT[rec.room].toLowerCase()}.` : `Your size here is ${rec.size}.`}</span>}
      </p>
    </div>
  );
}

export default function FittingRoom() {
  const products = useStore((s) => s.products), offers = useStore((s) => s.offers), fit = useStore((s) => s.fit), setFit = useStore((s) => s.setFit), addToCart = useStore((s) => s.addToCart), toast = useStore((s) => s.toast), ui = useStore((s) => s.ui);
  const season = useSeason(); const hydrated = useHydrated(); const small = useMedia('(max-width: 640px)');
  const [who, setWho] = useState('men'); const [mode, setMode] = useState('pair');
  const [top, setTop] = useState(null), [bottom, setBottom] = useState(null), [dress, setDress] = useState(null);
  const [status, setStatus] = useState('loading'); const [auto, setAuto] = useState(true); const [view, setView] = useState('front'); const [snap, setSnap] = useState(0); const [gl, setGl] = useState(true);
  useEffect(() => { setGl(hasWebGL()); }, []);
  const pool = useMemo(() => { const ok = (p) => p.published && p.model3d?.enabled && p.dept === who; return { tops: products.filter((p) => ok(p) && p.fit === 'top'), bottoms: products.filter((p) => ok(p) && p.fit === 'bottom'), dresses: products.filter((p) => ok(p) && p.fit === 'dress') }; }, [products, who]);
  const whos = useMemo(() => WHO.filter(([id]) => products.some((p) => p.published && p.model3d?.enabled && p.dept === id && p.fit)), [products]);
  useEffect(() => { if (hydrated && whos.length && !whos.some(([id]) => id === who)) setWho(whos[0][0]); }, [hydrated, whos, who]);
  const init = (p) => { if (!p) return null; const c = firstColor(p); const w = who; return { id: p.id, color: c, size: firstSize(p, c, p.chart ? recommend(p.chart, { ...(fit?.[w] || {}), who: w })?.size : '') }; };
  useEffect(() => { setTop(init(pool.tops[0])); setBottom(init(pool.bottoms[0])); setDress(init(pool.dresses[0])); if (!pool.dresses.length) setMode('pair'); if (!pool.bottoms.length && pool.dresses.length) setMode('dress'); }, [who, hydrated]); // eslint-disable-line react-hooks/exhaustive-deps
  const P = (sel, list) => (sel ? list.find((x) => x.id === sel.id) : null);
  const tp = P(top, pool.tops), bp = P(bottom, pool.bottoms), dp = P(dress, pool.dresses);
  const wearing = mode === 'dress' ? [[dp, dress]] : [[tp, top], [bp, bottom]];
  const pieces = wearing.filter(([p]) => p);

  // The outfit as it is worn: the top above, the bottom below, overlapping at the waist, each stretched to its chosen size.
  const items = useMemo(() => {
    const piece = (id, p, sel, extra) => { const { sx, sy } = sizeStretch(p.chart, sel.size); return { id, ...sourceOf(p, colorOf(p, sel.color)), sx, sy, ...extra }; };
    if (mode === 'dress' && dp) return [piece('dress', dp, dress, { fit: { w: 1.6, h: 2.5 } })];
    const out = [];
    if (bp && bottom) out.push(piece('bottom', bp, bottom, tp ? { fit: { w: 0.98, h: 1.8 }, anchor: 'top', y: 0.3 } : { fit: { w: 1.5, h: 2.4 } }));
    if (tp && top) out.push(piece('top', tp, top, bp ? { fit: { w: 1.5, h: 1.28 }, anchor: 'bottom', y: 0.14, z: 0.16 } : { fit: { w: 1.8, h: 2.2 } }));
    return out;
  }, [mode, tp, bp, dp, top, bottom, dress]);

  const match = mode === 'pair' && tp && bp ? pair(colorOf(tp, top.color).hex, colorOf(bp, bottom.color).hex) : null;
  const better = useMemo(() => (match && match.score < 0.7 && bp ? bp.colors.filter((c) => c.name !== bottom.color && bp.variants.some((v) => v.color === c.name && v.stock > 0)).map((c) => ({ c, m: pair(colorOf(tp, top.color).hex, c.hex) })).filter((x) => x.m.score > match.score).sort((a, b) => b.m.score - a.m.score).slice(0, 3) : []), [match, bp, tp, top, bottom]);
  const total = pieces.reduce((a, [p]) => a + priceOf(p, offers, season?.id).price, 0);
  const allIn = pieces.length > 0 && pieces.every(([p, s]) => (variantOf(p, s.color, s.size)?.stock || 0) > 0);
  const addAll = () => { let n = 0; pieces.forEach(([p, s]) => { const v = variantOf(p, s.color, s.size); if (v && addToCart(p.id, v.id, 1)) n++; }); if (n) { toast(n === 1 ? 'Added to your bag' : `${n} pieces added to your bag`); ui({ cartOpen: true }); } };
  const shuffle = () => { const r = (a) => a[Math.floor(Math.random() * a.length)]; if (mode === 'dress') { setDress(init(r(pool.dresses))); return; } const t = r(pool.tops), b = r(pool.bottoms); const tc = r(t.colors.filter((c) => t.variants.some((v) => v.color === c.name && v.stock > 0)).concat(t.colors[0])).name, bc = r(b.colors).name; setTop({ id: t.id, color: tc, size: firstSize(t, tc, top?.size) }); setBottom({ id: b.id, color: bc, size: firstSize(b, bc, bottom?.size) }); };
  const me = fit?.[who] || {};
  const setMe = (k, v) => setFit({ ...(fit || {}), [who]: { pref: 'regular', ...me, [k]: v.replace(/[^\d.]/g, '').slice(0, 5) } });

  return (
    <div className="wrap pb-8 pt-6 lg:pt-8">
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-3 border-b border-line pb-4">
        <div><h1 className="text-[24px] font-semibold sm:text-[28px]">3D fitting room</h1><p className="mt-1 max-w-[64ch] text-[14px] text-mute">Put a top and a bottom together as an outfit, turn it round, and check the colours, your size and the shop’s stock before you add anything to your bag.</p></div>
        {whos.length > 1 && <div className="flex overflow-hidden rounded-full border border-line text-[14px] font-medium" role="group" aria-label="Who is it for">{whos.map(([id, label]) => <button key={id} type="button" onClick={() => setWho(id)} aria-pressed={who === id} className={cls('px-5 py-2', who === id ? 'bg-ink text-paper' : 'hover:bg-chalk')}>{label}</button>)}</div>}
      </div>
      <div className="grid grid-cols-1 gap-x-10 gap-y-6 pt-5 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <div className="lg:sticky lg:top-[88px] lg:self-start">
          <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#f4f4f4] sm:aspect-square lg:aspect-auto lg:h-[min(calc(100vh-290px),660px)] lg:min-h-[500px]">
            {hydrated && gl && items.length > 0 && <GarmentStage items={items} view={view} snap={snap} autoRotate={auto} zoom={items.length > 1 ? 6.3 : 5.4} onStatus={setStatus} seg={200} startAngle={-0.4} />}
            {!gl && <div className="absolute inset-0 flex flex-col items-center justify-center p-8">{pieces.map(([p, s]) => <img key={p.id} src={colorOf(p, s.color).cut?.front || colorOf(p, s.color).front} alt={p.name} className="max-h-[48%] max-w-full object-contain" />)}</div>}
            {gl && status === 'loading' && <div className="absolute inset-0 grid place-items-center"><Loader2 className="h-7 w-7 animate-spin" /></div>}
            <p className="pointer-events-none absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-paper/90 px-3 py-1 text-[12px]"><Hand className="h-3.5 w-3.5" />Drag to turn</p>
            <div className="absolute right-3 top-3 flex flex-col gap-1.5">
              <button type="button" onClick={() => setAuto((a) => !a)} aria-pressed={auto} aria-label="Turn by itself" title="Turn by itself" className={cls('grid h-9 w-9 place-items-center rounded-full border', auto ? 'border-ink bg-ink text-paper' : 'border-line bg-paper hover:border-ink')}><RotateCw className="h-4 w-4" /></button>
              <button type="button" onClick={shuffle} aria-label="Try another combination" title="Try another combination" className="grid h-9 w-9 place-items-center rounded-full border border-line bg-paper hover:border-ink"><Shuffle className="h-4 w-4" /></button>
            </div>
            {items.length > 0 && items.every((i) => i.back) && <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 overflow-hidden rounded-full border border-line bg-paper text-[13px] font-medium">{['front', 'back'].map((v) => <button key={v} type="button" onClick={() => { setView(v); setSnap((n) => n + 1); setAuto(false); }} className={cls('px-4 py-1.5 capitalize', view === v ? 'bg-ink text-paper' : 'hover:bg-chalk')}>{v}</button>)}</div>}
            <AnimatePresence mode="wait">{match && <motion.div key={match.label + top?.color + bottom?.color} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className={cls('absolute left-3 top-12 flex items-center gap-2 rounded-full px-3 py-1.5 text-[13px] font-medium', match.score >= 0.7 ? 'bg-live text-white' : 'bg-ink text-paper')}>{match.score >= 0.7 ? <Check className="h-4 w-4" /> : <AlertTriangle className="h-4 w-4" />}{match.label}</motion.div>}</AnimatePresence>
          </div>
        </div>
        <div className="grid min-w-0 grid-cols-1 content-start gap-6">
          {pool.dresses.length > 0 && pool.bottoms.length > 0 && <div className="flex border border-line text-[15px] font-semibold" role="group" aria-label="What to try">{[['pair', 'Top and bottom'], ['dress', who === 'kids' ? 'Frock' : 'Dress']].map(([id, label]) => <button key={id} type="button" onClick={() => setMode(id)} aria-pressed={mode === id} className={cls('flex-1 px-4 py-2.5', mode === id ? 'bg-ink text-paper' : 'hover:bg-chalk')}>{label}</button>)}</div>}
          {mode === 'pair' ? <>{top && <Piece label="Top" list={pool.tops} sel={top} onSel={setTop} who={who} fit={fit} />}{bottom && <Piece label="Bottom" list={pool.bottoms} sel={bottom} onSel={setBottom} who={who} fit={fit} />}</> : dress && <Piece label={who === 'kids' ? 'Frock' : 'Dress'} list={pool.dresses} sel={dress} onSel={setDress} who={who} fit={fit} />}
          {match && (
            <div className="border border-line p-4">
              <p className="font-semibold">{colorOf(tp, top.color).name} with {colorOf(bp, bottom.color).name.toLowerCase()}: {match.label.toLowerCase()}</p>
              <div className="mt-2 flex h-2 gap-0.5">{[0.2, 0.4, 0.6, 0.8, 1].map((t) => <span key={t} className={cls('flex-1', match.score >= t - 0.1 ? 'bg-ink' : 'bg-line')} />)}</div>
              <p className="mt-2 text-[15px] text-mute">{SAY[match.label]}</p>
              {better.length > 0 && <p className="mt-3 flex flex-wrap items-center gap-2 text-[14px]"><span className="font-semibold">Try the {bp.name.toLowerCase()} in</span>{better.map(({ c, m }) => <button key={c.name} type="button" onClick={() => setBottom({ ...bottom, color: c.name, size: firstSize(bp, c.name, bottom.size) })} className="chip hover:border-ink"><span className="h-3.5 w-3.5 rounded-full border border-black/20" style={{ background: c.hex }} />{c.name}<span className="text-mute">{m.label.toLowerCase()}</span></button>)}</p>}
            </div>
          )}
          <div className="bg-chalk p-4">
            <p className="flex items-center gap-2 font-semibold"><Ruler className="h-4 w-4" />My size</p>
            <div className="mt-3 grid grid-cols-2 gap-3 sm:max-w-sm">
              <label className="block"><span className="label">{who === 'kids' ? "Child's height" : 'Height'}</span><span className="relative block"><input className="field pr-11" inputMode="numeric" placeholder={who === 'kids' ? '110' : '168'} value={me.height || ''} onChange={(e) => setMe('height', e.target.value)} /><span className="absolute right-3 top-1/2 -translate-y-1/2 text-[13px] text-mute">cm</span></span></label>
              {who !== 'kids' && <label className="block"><span className="label">Weight</span><span className="relative block"><input className="field pr-11" inputMode="numeric" placeholder="65" value={me.weight || ''} onChange={(e) => setMe('weight', e.target.value)} /><span className="absolute right-3 top-1/2 -translate-y-1/2 text-[13px] text-mute">kg</span></span></label>}
            </div>
            <p className="mt-2 text-[13px] text-mute">We mark your size on every piece with a coloured bar. It is kept on this device for next time.</p>
          </div>
          <div className="sticky bottom-[64px] z-10 -mx-4 flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-line bg-paper px-4 py-4 lg:static lg:mx-0 lg:px-0">
            <p><span className="block text-[13px] text-mute">{pieces.length === 1 ? 'One piece' : `The ${pieces.length} pieces`}</span><span className="text-[26px] font-semibold leading-none tabnum">{rs(total)}</span></p>
            <button type="button" className="btn-ink flex-1" disabled={!allIn} onClick={addAll}><ShoppingBag className="h-[18px] w-[18px]" />{allIn ? (pieces.length > 1 ? 'Add the outfit to my bag' : 'Add to my bag') : 'A size here is sold out'}</button>
          </div>
        </div>
      </div>
    </div>
  );
}
