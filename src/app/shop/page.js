'use client';
import { Suspense, useEffect, useMemo, useState } from 'react';
import { useSearchParams, useRouter, usePathname } from 'next/navigation';
import { SlidersHorizontal, X, Box, Check, SearchX } from 'lucide-react';
import { ProductCard } from '@/components/Product';
import { Drawer, Empty } from '@/components/ui';
import { useStore, priceOf, totalStock } from '@/lib/store';
import { useSeason } from '@/lib/hooks';
import { family, FAMILIES } from '@/lib/colour';
import { DEPTS } from '@/data/catalogue.mjs';
import { useDepts } from '@/components/Header';
import { rs, cls } from '@/lib/format';

const SIZE_ORDER = ['0-3M', '3-6M', '6-12M', '2-3Y', '4-5Y', '6-7Y', '8-9Y', 'S', 'S/M', 'M', 'L', 'L/XL', 'XL', 'XXL', '15', '15.5', '16', '16.5', '24', '26', '28', '30', '32', '34', '36', '38'];
const SORTS = [['featured', 'Our picks first'], ['new', 'Newest first'], ['low', 'Price, low to high'], ['high', 'Price, high to low'], ['popular', 'Most bought']];
const list = (v) => (v || '').split(',').filter(Boolean);

function Check2({ on, onChange, children, count }) {
  return <label className="flex cursor-pointer items-center gap-2.5 py-1.5 text-[15px]"><input type="checkbox" className="peer sr-only" checked={on} onChange={(e) => onChange(e.target.checked)} /><span className={cls('grid h-[18px] w-[18px] shrink-0 place-items-center border peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2', on ? 'border-ink bg-ink text-paper' : 'border-mute/50')}>{on && <Check className="h-3.5 w-3.5" strokeWidth={3} />}</span><span className="flex-1">{children}</span>{count != null && <span className="text-[13px] text-mute tabnum">{count}</span>}</label>;
}
function Group({ title, children }) { return <div className="border-t border-line py-4 first:border-t-0 first:pt-0"><p className="mb-2 text-[13px] font-semibold">{title}</p>{children}</div>; }

function Filters({ f, set, facets, bounds }) {
  const depts = useDepts();
  const [lo, setLo] = useState(f.min ?? bounds[0]), [hi, setHi] = useState(f.max ?? bounds[1]);
  useEffect(() => { setLo(f.min ?? bounds[0]); setHi(f.max ?? bounds[1]); }, [f.min, f.max, bounds[0], bounds[1]]); // eslint-disable-line react-hooks/exhaustive-deps
  const commit = () => set({ min: lo > bounds[0] ? lo : '', max: hi < bounds[1] ? hi : '' });
  const toggle = (key, arr, v) => set({ [key]: arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v] });
  const step = 50;
  return (
    <div>
      <Group title="Department">
        <div className="flex flex-wrap gap-1.5">{[['', 'All'], ...depts.map((d) => [d.id, d.name])].map(([id, name]) => <button key={id} type="button" onClick={() => set({ dept: id, cat: [] })} className={cls('border px-3.5 py-1.5 text-[14px]', f.dept === id ? 'border-ink bg-ink text-paper' : 'border-line hover:border-ink')}>{name}</button>)}</div>
      </Group>
      {facets.cats.length > 1 && <Group title="Type">{facets.cats.map((c) => <Check2 key={c.id} on={f.cats.includes(c.id)} onChange={() => toggle('cat', f.cats, c.id)} count={c.n}>{c.name} <span className="font-si text-[13px] text-mute">{c.si}</span></Check2>)}</Group>}
      {bounds[1] > bounds[0] && (
        <Group title="Price">
          <div className="range2" onPointerUp={commit} onKeyUp={commit}>
            <div className="absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2 bg-line" />
            <div className="absolute top-1/2 h-0.5 -translate-y-1/2 bg-ink" style={{ left: `${((lo - bounds[0]) / (bounds[1] - bounds[0])) * 100}%`, right: `${100 - ((hi - bounds[0]) / (bounds[1] - bounds[0])) * 100}%` }} />
            <input type="range" aria-label="Lowest price" min={bounds[0]} max={bounds[1]} step={step} value={lo} onChange={(e) => setLo(Math.min(+e.target.value, hi - step))} />
            <input type="range" aria-label="Highest price" min={bounds[0]} max={bounds[1]} step={step} value={hi} onChange={(e) => setHi(Math.max(+e.target.value, lo + step))} />
          </div>
          <p className="mt-1 flex justify-between text-[14px] font-semibold tabnum"><span>{rs(lo)}</span><span>{rs(hi)}</span></p>
        </Group>
      )}
      {facets.sizes.length > 0 && <Group title="Size"><div className="flex flex-wrap gap-1.5">{facets.sizes.map((s) => <button key={s} type="button" aria-pressed={f.sizes.includes(s)} onClick={() => toggle('size', f.sizes, s)} className={cls('min-w-[44px] border px-2 py-1.5 text-[14px] tabnum', f.sizes.includes(s) ? 'border-ink bg-ink text-paper' : 'border-line hover:border-ink')}>{s}</button>)}</div></Group>}
      {facets.colours.length > 0 && <Group title="Colour"><div className="grid grid-cols-2 gap-x-3">{facets.colours.map(([name, hex, n]) => <button key={name} type="button" aria-pressed={f.colours.includes(name)} onClick={() => toggle('colour', f.colours, name)} className="flex items-center gap-2 py-1.5 text-left text-[15px]"><span className={cls('h-5 w-5 shrink-0 rounded-full border', f.colours.includes(name) ? 'border-ink ring-2 ring-ink ring-offset-1' : 'border-black/20')} style={{ background: hex }} /><span className={cls('flex-1', f.colours.includes(name) && 'font-semibold')}>{name}</span><span className="text-[13px] text-mute tabnum">{n}</span></button>)}</div></Group>}
      <Group title="Show only">
        <Check2 on={f.stock} onChange={(v) => set({ stock: v })}>In stock now</Check2>
        <Check2 on={f.offer} onChange={(v) => set({ offer: v })}>On offer</Check2>
        <Check2 on={f.three} onChange={(v) => set({ '3d': v })}><span className="inline-flex items-center gap-1.5"><Box className="h-4 w-4" />Has a 3D view</span></Check2>
      </Group>
    </div>
  );
}

function Shop() {
  const sp = useSearchParams(), router = useRouter(), pathname = usePathname();
  const products = useStore((s) => s.products), categories = useStore((s) => s.categories), offers = useStore((s) => s.offers); const season = useSeason();
  const [sheet, setSheet] = useState(false);
  const num = (k) => (sp.get(k) ? Number(sp.get(k)) : null);
  const f = { dept: sp.get('dept') || '', cats: list(sp.get('cat')), q: (sp.get('q') || '').trim(), offer: sp.get('offer') === '1', three: sp.get('3d') === '1', stock: sp.get('stock') === '1', sizes: list(sp.get('size')), colours: list(sp.get('colour')), min: num('min'), max: num('max'), sort: sp.get('sort') || 'featured', brand: sp.get('brand') || '' };
  const set = (patch) => { const n = new URLSearchParams(sp.toString()); Object.entries(patch).forEach(([k, v]) => { if (v === '' || v == null || v === false || (Array.isArray(v) && !v.length)) n.delete(k); else n.set(k, Array.isArray(v) ? v.join(',') : v === true ? '1' : String(v)); }); const qs = n.toString(); router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false }); };

  const { shown, facets, bounds } = useMemo(() => {
    const words = f.q.toLowerCase().split(/\s+/).filter(Boolean);
    const priced = products.filter((p) => p.published).map((p) => ({ p, pr: priceOf(p, offers, season?.id) }));
    const base = priced.filter(({ p }) => (!f.dept || p.dept === f.dept) && (!f.brand || p.brand === f.brand) && (!words.length || words.every((w) => [p.name, p.si, p.brand, p.material, categories.find((c) => c.id === p.categoryId)?.name, ...p.colors.map((c) => c.name)].join(' ').toLowerCase().includes(w))));
    const catCount = {}; base.forEach(({ p }) => { catCount[p.categoryId] = (catCount[p.categoryId] || 0) + 1; });
    const inCat = base.filter(({ p }) => !f.cats.length || f.cats.includes(p.categoryId));
    const sizes = [...new Set(inCat.flatMap(({ p }) => p.sizes))].sort((a, b) => SIZE_ORDER.indexOf(a) - SIZE_ORDER.indexOf(b));
    const fam = {}; inCat.forEach(({ p }) => new Set(p.colors.map((c) => family(c.hex))).forEach((n) => { fam[n] = (fam[n] || 0) + 1; }));
    const prices = inCat.map((x) => x.pr.price); const b = prices.length ? [Math.floor(Math.min(...prices) / 50) * 50, Math.ceil(Math.max(...prices) / 50) * 50] : [0, 0];
    let out = inCat.filter(({ p, pr }) => (!f.offer || pr.pct > 0) && (!f.three || p.model3d?.enabled) && (!f.stock || totalStock(p) > 0) && (f.min == null || pr.price >= f.min) && (f.max == null || pr.price <= f.max)
      && (!f.sizes.length || p.variants.some((v) => f.sizes.includes(v.size) && (!f.stock || v.stock > 0))) && (!f.colours.length || p.colors.some((c) => f.colours.includes(family(c.hex)))));
    const by = { featured: (a, b2) => (b2.p.tags.includes('featured') ? 1 : 0) - (a.p.tags.includes('featured') ? 1 : 0) || b2.p.sold - a.p.sold, new: (a, b2) => b2.p.createdAt - a.p.createdAt, low: (a, b2) => a.pr.price - b2.pr.price, high: (a, b2) => b2.pr.price - a.pr.price, popular: (a, b2) => b2.p.sold - a.p.sold }[f.sort] || (() => 0);
    out = [...out].sort(by);
    return { shown: out.map((x) => x.p), bounds: b, facets: { cats: categories.filter((c) => catCount[c.id]).map((c) => ({ ...c, n: catCount[c.id] })), sizes, colours: FAMILIES.filter(([n]) => fam[n]).map(([n, hex]) => [n, hex, fam[n]]) } };
  }, [products, categories, offers, season, sp]); // eslint-disable-line react-hooks/exhaustive-deps

  const title = f.q ? `“${f.q}”` : f.brand ? f.brand : f.offer && !f.dept && !f.cats.length ? 'Offers' : f.cats.length === 1 ? categories.find((c) => c.id === f.cats[0])?.name : f.dept ? DEPTS.find((d) => d.id === f.dept)?.name : 'Everything in the shop';
  const chips = [
    ...f.cats.map((id) => [categories.find((c) => c.id === id)?.name, () => set({ cat: f.cats.filter((x) => x !== id) })]),
    ...f.sizes.map((s) => [`Size ${s}`, () => set({ size: f.sizes.filter((x) => x !== s) })]),
    ...f.colours.map((s) => [s, () => set({ colour: f.colours.filter((x) => x !== s) })]),
    ...(f.min != null || f.max != null ? [[`${rs(f.min ?? bounds[0])} to ${rs(f.max ?? bounds[1])}`, () => set({ min: '', max: '' })]] : []),
    ...(f.stock ? [['In stock now', () => set({ stock: false })]] : []), ...(f.offer ? [['On offer', () => set({ offer: false })]] : []), ...(f.three ? [['3D view', () => set({ '3d': false })]] : []),
    ...(f.q ? [[`Search: ${f.q}`, () => set({ q: '' })]] : []),
  ];
  const clear = () => router.replace(f.dept ? `${pathname}?dept=${f.dept}` : pathname, { scroll: false });
  return (
    <div className="wrap pb-10 pt-8 lg:pt-12">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4 border-b border-line pb-5">
        <div><h1 className="display text-[26px] sm:text-[32px]">{title}</h1><p className="mt-2 text-mute tabnum">{shown.length} {shown.length === 1 ? 'style' : 'styles'}{f.cats.length === 1 && <span className="ml-2 font-si">{categories.find((c) => c.id === f.cats[0])?.si}</span>}</p></div>
        <div className="flex items-center gap-2">
          <button type="button" className="btn-line min-h-[44px] lg:hidden" onClick={() => setSheet(true)}><SlidersHorizontal className="h-4 w-4" />Filter{chips.length > 0 && ` (${chips.length})`}</button>
          <label className="flex items-center gap-2 text-[15px]"><span className="sr-only sm:not-sr-only sm:text-mute">Sort</span><select className="field min-h-[44px] w-auto py-2 pr-8 font-semibold" value={f.sort} onChange={(e) => set({ sort: e.target.value === 'featured' ? '' : e.target.value })}>{SORTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
        </div>
      </div>
      {chips.length > 0 && <div className="flex flex-wrap items-center gap-2 pt-4">{chips.map(([label, off]) => <button key={label} type="button" onClick={off} className="chip border-ink bg-ink text-paper hover:bg-paper hover:text-ink">{label}<X className="h-3.5 w-3.5" /></button>)}<button type="button" onClick={clear} className="link ml-1 text-[14px] font-semibold">Clear all</button></div>}
      <div className="grid grid-cols-1 gap-10 pt-7 lg:grid-cols-[250px_minmax(0,1fr)]">
        <aside className="hidden lg:block"><div className="sticky top-[92px] max-h-[calc(100vh-110px)] overflow-y-auto pr-2"><Filters f={f} set={set} facets={facets} bounds={bounds} /></div></aside>
        <div>
          {shown.length === 0 ? <Empty icon={SearchX} title="Nothing matches that">Loosen a filter or two, or <button className="link font-semibold text-ink" onClick={clear}>clear them all</button>.</Empty>
            : <div className="grid grid-cols-2 gap-x-2.5 gap-y-9 md:grid-cols-3 xl:grid-cols-4">{shown.map((p) => <ProductCard key={p.id} product={p} />)}</div>}
        </div>
      </div>
      <Drawer open={sheet} onClose={() => setSheet(false)} side="bottom" label="Filters">
        <div className="flex h-14 shrink-0 items-center justify-between border-b border-line px-4"><h2 className="text-[18px] font-semibold">Filter</h2><button onClick={() => setSheet(false)} aria-label="Close filters" className="grid h-11 w-11 place-items-center"><X className="h-5 w-5" /></button></div>
        <div className="flex-1 overflow-y-auto p-4"><Filters f={f} set={set} facets={facets} bounds={bounds} /></div>
        <div className="flex shrink-0 gap-2 border-t border-line p-3"><button className="btn-line flex-1" onClick={clear}>Clear</button><button className="btn-ink flex-[2]" onClick={() => setSheet(false)}>Show {shown.length} {shown.length === 1 ? 'style' : 'styles'}</button></div>
      </Drawer>
    </div>
  );
}
export default function ShopPage() { return <Suspense fallback={<div className="wrap py-24 text-mute">Opening the shop…</div>}><Shop /></Suspense>; }
