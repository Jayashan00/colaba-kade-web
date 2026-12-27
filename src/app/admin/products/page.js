'use client';
import dynamic from 'next/dynamic';
import { useMemo, useRef, useState } from 'react';
import { Plus, Search, X, Box, Trash2, Eye, ImagePlus, Loader2, CheckCircle2, AlertTriangle, Palette } from 'lucide-react';
import { Drawer, Field } from '@/components/ui';
import { PageHead, Toggle, Th, Td } from '@/components/admin/ui';
import { useStore, totalStock, uid } from '@/lib/store';
import { DEPTS, kebab } from '@/data/catalogue.mjs';
import { CHARTS } from '@/lib/sizing';
import { rs, cls } from '@/lib/format';
import { makeCutout } from '@/lib/cutout';
import { dyeCutout } from '@/lib/garment';

const Viewer3D = dynamic(() => import('@/components/three/Viewer3D'), { ssr: false });
// shrink a photo in the browser before keeping it
function toDataUrl(file, max = 820) {
  return new Promise((resolve, reject) => {
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => { const r = Math.min(1, max / Math.max(img.width, img.height)); const c = document.createElement('canvas'); c.width = Math.round(img.width * r); c.height = Math.round(img.height * r); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); let out = c.toDataURL('image/webp', 0.82); if (!out.startsWith('data:image/webp')) out = c.toDataURL(file.type === 'image/png' ? 'image/png' : 'image/jpeg', 0.82); resolve(out); };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('That file is not a picture.')); }; img.src = url;
  });
}
const blank = () => ({ id: uid('p-'), code: 'KK ' + (7000 + Math.floor(Math.random() * 2900)), slug: '', name: '', si: '', categoryId: 'tshirts', dept: 'men', brand: '', material: '', unit: 'pcs', price: 0, mrp: 0, sizes: ['S', 'M', 'L'], chart: 'mens-top', fit: 'top', lenCm: 94, desc: '', colors: [{ name: 'Colour 1', hex: '#888888', front: '', back: '', alt: '', cut: { front: '', back: '' } }], model3d: { enabled: true, mode: 'auto' }, variants: [], tags: ['new'], published: false, createdAt: Date.now(), sold: 0, isNew: true });

function Photo({ label, value, onChange, state }) {
  const ref = useRef(null); const toast = useStore((s) => s.toast);
  return (
    <div className="relative">
      <button type="button" onClick={() => ref.current?.click()} className="studio relative grid h-[112px] w-[90px] place-items-center overflow-hidden border border-line hover:border-ink" aria-label={`Upload ${label.toLowerCase()} photo`}>
        {value ? <img src={value} alt="" className="h-full w-full" /> : <ImagePlus className="h-6 w-6 text-mute" />}
        <span className="absolute inset-x-0 bottom-0 bg-ink/80 py-0.5 text-center text-[11px] font-medium text-paper">{label}</span>
        {state === 'working' && <span className="absolute inset-0 grid place-items-center bg-paper/70"><Loader2 className="h-5 w-5 animate-spin" /></span>}
      </button>
      {value && <button type="button" onClick={() => onChange('')} aria-label={`Remove ${label.toLowerCase()} photo`} className="absolute -right-2 -top-2 grid h-6 w-6 place-items-center rounded-full border border-line bg-paper text-mute hover:text-alert"><X className="h-3.5 w-3.5" /></button>}
      <input ref={ref} type="file" accept="image/*" className="hidden" onChange={async (e) => { const f = e.target.files?.[0]; e.target.value = ''; if (!f) return; try { onChange(await toDataUrl(f)); } catch (err) { toast(err.message, 'err'); } }} />
    </div>
  );
}
// the garment as the 3D view will use it, on a chequered ground so the removed background is plain to see
function Cut({ src, label, state, onPick }) {
  const ref = useRef(null); const toast = useStore((s) => s.toast);
  return (
    <span className="relative block">
      <button type="button" onClick={() => ref.current?.click()} title={`Use a photo of the garment on its own for the 3D ${label.toLowerCase()}`} className="relative block h-[112px] w-[90px] overflow-hidden border border-line hover:border-ink" style={{ background: 'repeating-conic-gradient(#e9e9e9 0% 25%, #fff 0% 50%) 0 0 / 14px 14px' }}>
        {src ? <img src={src} alt="The garment cut out of its photo" className="h-full w-full object-contain" /> : <span className="grid h-full place-items-center"><ImagePlus className="h-6 w-6 text-mute" /></span>}
        <span className="absolute inset-x-0 bottom-0 bg-ink/80 py-0.5 text-center text-[11px] font-medium text-paper">3D {label.toLowerCase()}</span>
        {state === 'working' && <span className="absolute inset-0 grid place-items-center bg-paper/70"><Loader2 className="h-5 w-5 animate-spin" /></span>}
      </button>
      <input ref={ref} type="file" accept="image/*" className="hidden" onChange={async (e) => { const f = e.target.files?.[0]; e.target.value = ''; if (!f) return; try { onPick(await toDataUrl(f)); } catch (err) { toast(err.message, 'err'); } }} />
    </span>
  );
}

function Editor({ draft, setDraft, onClose }) {
  const categories = useStore((s) => s.categories), saveProduct = useStore((s) => s.saveProduct), deleteProduct = useStore((s) => s.deleteProduct), toast = useStore((s) => s.toast), saveCategory = useStore((s) => s.saveCategory), brands = useStore((s) => s.site.brands);
  const [newType, setNewType] = useState(null);
  const addType = () => { const name = (newType || '').trim(); if (!name) return; const id = kebab(name); saveCategory({ id, name }); set({ categoryId: id }); setNewType(null); toast(`“${name}” added to the list of types`); };
  const [preview, setPreview] = useState(0); const [newSize, setNewSize] = useState('');
  const p = draft; const set = (patch) => setDraft({ ...p, ...patch });
  const sizes = p.sizes.length ? p.sizes : [''];
  const stockOf = (color, size) => p.variants.find((v) => v.color === color && v.size === size)?.stock ?? 0;
  const setStock = (color, size, n) => { const ex = p.variants.find((v) => v.color === color && v.size === size); const val = Math.max(0, parseInt(n, 10) || 0); set({ variants: ex ? p.variants.map((v) => (v === ex ? { ...v, stock: val } : v)) : [...p.variants, { id: `${p.id}.${kebab(color)}.${kebab(size) || 'one'}.${uid()}`, color, size, stock: val, sku: `${p.categoryId.slice(0, 3).toUpperCase()}-${String(Math.floor(Math.random() * 9000) + 1000)}`, barcode: '' }] }); };
  const [cutState, setCutState] = useState({}); // "<row>:<side>" → working | ok | fail
  const useDraft = useRef(p); useDraft.current = p;
  // a new photo: keep it, then cut the garment out of it for the 3D view (done here, once, so shoppers never wait for it)
  const setPhoto = async (i, side, url) => {
    setColor(i, { [side]: url, ...(side !== 'alt' && { cut: { front: '', back: '', ...p.colors[i].cut, [side]: '' } }) });
    if (side === 'alt' || !url) { setCutState((c) => ({ ...c, [`${i}:${side}`]: undefined })); return; }
    const k = `${i}:${side}`; setCutState((c) => ({ ...c, [k]: 'working' }));
    let cut = null; try { cut = await makeCutout(url, 760); } catch { cut = null; }
    setDraft((d) => (d && d.id === p.id && d.colors[i]?.[side] === url ? { ...d, colors: d.colors.map((c, j) => (j === i ? { ...c, cut: { front: '', back: '', ...c.cut, [side]: cut?.url || '' }, ...(side === 'front' && cut?.hex && c.hex === '#888888' && { hex: cut.hex }) } : c)) } : d));
    setCutState((c) => ({ ...c, [k]: cut ? 'ok' : 'fail' }));
  };
  // a photo of the garment on its own, used for the 3D view only (the shop photos stay as they are)
  const set3D = async (i, side, url) => {
    const k = `${i}:${side}`; setCutState((c) => ({ ...c, [k]: 'working' }));
    let cut = null; try { cut = await makeCutout(url, 760); } catch { cut = null; }
    if (cut) setDraft((d) => (d && d.id === p.id && d.colors[i] ? { ...d, colors: d.colors.map((c, j) => (j === i ? { ...c, from: '', front: c.front || cut.url, cut: { front: '', back: '', ...c.cut, [side]: cut.url }, ...(side === 'front' && cut.hex && c.hex === '#888888' && { hex: cut.hex }) } : c)) } : d));
    else toast('We could not tell the garment from the background in that photo.', 'err');
    setCutState((c) => ({ ...c, [k]: cut ? 'ok' : 'fail' }));
  };
  // another colour of the same garment without new photos: the cut-outs are dyed, folds and prints stay as photographed
  const dyeTimer = useRef(null);
  const dye = (i, hex, fromName) => {
    clearTimeout(dyeTimer.current);
    dyeTimer.current = setTimeout(async () => {
      const base = (useDraft.current?.colors || []).find((c) => c.name === fromName); if (!base?.cut?.front) return;
      setCutState((c) => ({ ...c, [`${i}:front`]: 'working' }));
      try {
        const front = await dyeCutout(base.cut.front, hex), back = base.cut.back ? await dyeCutout(base.cut.back, hex) : '';
        setDraft((d) => (d && d.id === p.id && d.colors[i]?.from === fromName && d.colors[i].hex === hex ? { ...d, colors: d.colors.map((c, j) => (j === i ? { ...c, front, back: '', alt: '', cut: { front, back } } : c)) } : d));
        setCutState((c) => ({ ...c, [`${i}:front`]: 'ok' }));
      } catch { setCutState((c) => ({ ...c, [`${i}:front`]: 'fail' })); }
    }, 350);
  };
  const addDyed = (i) => { const base = p.colors[i], n = p.colors.length, hex = '#1f4e9c'; set({ colors: [...p.colors, { name: `Colour ${n + 1}`, hex, from: base.name, front: '', back: '', alt: '', cut: { front: '', back: '' } }] }); setPreview(n); dye(n, hex, base.name); };
  const setColor = (i, patch) => { const old = p.colors[i].name; const colors = p.colors.map((c, j) => (j === i ? { ...c, ...patch } : patch.name != null && c.from === old ? { ...c, from: patch.name } : c)); set({ colors, variants: patch.name != null && patch.name !== old ? p.variants.map((v) => (v.color === old ? { ...v, color: patch.name } : v)) : p.variants }); };
  const save = () => {
    if (p.name.trim().length < 2) return toast('Give the product a name.', 'err');
    if (!(p.price > 0)) return toast('Set a price.', 'err');
    const variants = []; p.colors.forEach((c) => sizes.forEach((s) => { const ex = p.variants.find((v) => v.color === c.name && v.size === s); variants.push(ex || { id: `${p.id}.${kebab(c.name)}.${kebab(s) || 'one'}`, color: c.name, size: s, stock: 0, sku: `${p.categoryId.slice(0, 3).toUpperCase()}-${String(Math.floor(Math.random() * 9000) + 1000)}`, barcode: '' }); }));
    const { isNew, ...rest } = p;
    saveProduct({ ...rest, name: p.name.trim(), slug: p.slug || kebab(p.name) + (isNew ? '-' + uid().slice(0, 3) : ''), variants, model3d: { ...p.model3d, enabled: p.model3d.enabled && p.colors.some((c) => c.front) } });
    toast('Saved. It is live on the shop.'); onClose();
  };
  const c0 = p.colors[preview] || p.colors[0];
  return (
    <>
      <div className="flex shrink-0 items-center justify-between border-b border-line px-5 py-3.5"><h2 className="text-[20px] font-semibold">{p.isNew ? 'New product' : p.name}</h2><button onClick={onClose} aria-label="Close" className="grid h-10 w-10 place-items-center hover:bg-chalk"><X className="h-5 w-5" /></button></div>
      <div className="flex-1 overflow-y-auto px-5 py-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Name"><input className="field" value={p.name} onChange={(e) => set({ name: e.target.value })} /></Field>
          <Field label="Name in Sinhala"><input className="field font-si" value={p.si} onChange={(e) => set({ si: e.target.value })} /></Field>
          <Field label="Type" hint="Not in the list? Choose “Add a new type”. It joins the shop menu once the product is on the shop.">
            <select className="field" value={newType === null ? p.categoryId : '__new'} onChange={(e) => { if (e.target.value === '__new') setNewType(''); else { setNewType(null); set({ categoryId: e.target.value }); } }}>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}<option value="__new">+ Add a new type…</option></select>
            {newType !== null && <span className="mt-2 flex gap-2"><input autoFocus className="field py-2" aria-label="Name of the new type" placeholder="For example: Handbags" value={newType} onChange={(e) => setNewType(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addType(); } }} /><button type="button" className="btn-ink min-h-[40px] shrink-0 px-4 text-[13px]" onClick={addType}>Add</button></span>}
          </Field>
          <Field label="Department"><select className="field" value={p.dept} onChange={(e) => set({ dept: e.target.value })}>{DEPTS.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}</select></Field>
          <Field label={p.unit === 'm' ? 'Price per metre (Rs)' : 'Price (Rs)'}><input className="field tabnum" inputMode="numeric" value={p.price || ''} onChange={(e) => set({ price: parseInt(e.target.value.replace(/\D/g, ''), 10) || 0 })} /></Field>
          <Field label="Marked price, if higher (Rs)" hint="Shown crossed out next to the price."><input className="field tabnum" inputMode="numeric" value={p.mrp || ''} onChange={(e) => set({ mrp: parseInt(e.target.value.replace(/\D/g, ''), 10) || 0 })} /></Field>
          <Field label="Maker or brand" hint="Pick one of the shop's brands to show its mark on the photo."><input className="field" list="brand-list" value={p.brand} onChange={(e) => set({ brand: e.target.value })} /><datalist id="brand-list">{brands.map((b) => <option key={b.id} value={b.name} />)}</datalist></Field>
          <Field label="Product code" hint="Shown to customers as “Code”."><input className="field" value={p.code || ''} onChange={(e) => set({ code: e.target.value })} /></Field>
          <Field label="Fabric"><input className="field" value={p.material} onChange={(e) => set({ material: e.target.value })} /></Field>
          <Field label="Description" className="sm:col-span-2"><textarea className="field min-h-[84px]" value={p.desc} onChange={(e) => set({ desc: e.target.value })} /></Field>
          <Field label="Size chart"><select className="field" value={p.chart || ''} onChange={(e) => set({ chart: e.target.value || null })}><option value="">No chart</option>{Object.entries(CHARTS).map(([id, c]) => <option key={id} value={id}>{c.title}</option>)}</select></Field>
          <Field label="Worn as" hint="Decides which side it stands on in the fitting room."><select className="field" value={p.fit || ''} onChange={(e) => set({ fit: e.target.value || null, lenCm: e.target.value === 'bottom' ? 104 : 94 })}><option value="">Not worn (fabric, home)</option><option value="top">Top</option><option value="bottom">Bottom</option><option value="dress">Dress or frock</option></select></Field>
        </div>
        <div className="mt-5 flex flex-wrap gap-x-8 gap-y-3 border-y border-line py-4 text-[15px]">
          <label className="flex items-center gap-3 font-semibold"><Toggle on={p.published} onChange={(v) => set({ published: v })} label="On the shop" />On the shop</label>
          <label className="flex items-center gap-3 font-semibold"><Toggle on={p.tags.includes('new')} onChange={(v) => set({ tags: v ? [...p.tags, 'new'] : p.tags.filter((t) => t !== 'new') })} label="New in" />Marked “New in”</label>
          <label className="flex items-center gap-3 font-semibold"><Toggle on={p.tags.includes('featured')} onChange={(v) => set({ tags: v ? [...p.tags, 'featured'] : p.tags.filter((t) => t !== 'featured') })} label="Our pick" />Our pick</label>
          <label className="flex items-center gap-3 font-semibold"><Toggle on={p.tags.includes('trending')} onChange={(v) => set({ tags: v ? [...p.tags, 'trending'] : p.tags.filter((t) => t !== 'trending') })} label="Trending" />Trending</label>
        </div>

        <h3 className="mt-6 text-[15px] font-semibold">Colours and photos</h3>
        <p className="text-[13px] text-mute">Upload the photos you take for the shop. For the 3D view the garment should be <b className="font-semibold text-ink">on its own</b>: laid flat, on a hanger or on a mannequin, once from the front and once from the back. If your shop photos have a model in them, add garment-only photos in the two 3D boxes; the model photos stay in the gallery.</p>
        <ul className="mt-3 grid gap-3">
          {p.colors.map((c, i) => { const st = cutState[`${i}:front`], stB = cutState[`${i}:back`]; const working = st === 'working' || stB === 'working'; return (
            <li key={i} className="border border-line p-3">
              <div className="flex flex-wrap items-start gap-3">
                <Photo label="Front" value={c.from ? '' : c.front} state={c.from ? undefined : st} onChange={(v) => { if (c.from) setColor(i, { from: '' }); setPhoto(i, 'front', v); }} /><Photo label="Back" value={c.back} state={c.from ? undefined : stB} onChange={(v) => setPhoto(i, 'back', v)} /><Photo label="Extra" value={c.alt} onChange={(v) => setPhoto(i, 'alt', v)} />
                <div className="grid min-w-[200px] flex-1 gap-2">
                  <div className="flex items-end gap-2"><Field label="Colour name" className="min-w-0 flex-1"><input className="field py-2" value={c.name} onChange={(e) => setColor(i, { name: e.target.value })} /></Field><label className="block"><span className="label">{c.from ? 'Dye to' : 'Swatch'}</span><input type="color" value={c.hex} onChange={(e) => { setColor(i, { hex: e.target.value }); if (c.from) dye(i, e.target.value, c.from); }} className="h-[42px] w-14 cursor-pointer border border-line bg-paper p-1" /></label></div>
                  <div className="flex flex-wrap items-center gap-2"><button type="button" onClick={() => setPreview(i)} className={cls('btn min-h-[38px] border px-3 text-[13px]', preview === i ? 'border-ink bg-ink text-paper' : 'border-line')}><Eye className="h-4 w-4" />Preview in 3D</button>{p.colors.length > 1 && <button type="button" onClick={() => { set({ colors: p.colors.filter((_, j) => j !== i).map((x) => (x.from === c.name ? { ...x, from: '' } : x)), variants: p.variants.filter((v) => v.color !== c.name) }); setPreview(0); setCutState({}); }} className="btn min-h-[38px] px-2 text-[13px] text-mute hover:text-alert"><Trash2 className="h-4 w-4" />Remove colour</button>}</div>
                </div>
              </div>
              {p.model3d.mode !== 'panel' && <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-line pt-3">
                <Cut src={c.cut?.front} label="Front" state={st} onPick={(v) => set3D(i, 'front', v)} /><Cut src={c.cut?.back} label="Back" state={stB} onPick={(v) => set3D(i, 'back', v)} />
                <div className="min-w-[200px] flex-1 text-[13px]" role="status">
                  {working ? <p className="flex items-center gap-2"><Loader2 className="h-4 w-4 animate-spin" />{c.from ? 'Dyeing the garment to this colour.' : 'Cutting the garment out of the photo for the 3D view. The first photo takes a little longer.'}</p>
                    : c.cut?.front ? <p className="flex items-start gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-live" /><span>{c.from ? `Dyed from “${c.from}”. Folds, prints and trims stay as photographed. Change the “Dye to” colour and it is dyed again.` : c.cut.back ? 'Ready for 3D, front and back. These two pictures are what the 3D view is built from: check that only the garment shows.' : 'Ready for 3D from the front. Add a back photo and it turns all the way round.'}</span></p>
                    : st === 'fail' ? <p className="flex items-start gap-2"><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-alert" /><span>We could not tell the garment from the background in this photo. The photo is still shown on the shop. For 3D, try one where the whole garment is in view against a plainer background.</span></p>
                    : <p className="text-mute">{c.front ? <>The 3D shape has not been made yet. <button type="button" className="link text-ink" onClick={() => setPhoto(i, 'front', c.front)}>Make it now</button></> : 'Add a front photo, or a garment-only photo in the 3D boxes.'}</p>}
                  {c.cut?.front && !c.from && !working && <button type="button" className="link mt-2 flex items-center gap-1.5 font-medium text-ink" onClick={() => addDyed(i)}><Palette className="h-4 w-4" />Add this garment in another colour, without new photos</button>}
                </div>
              </div>}
            </li>); })}
        </ul>
        <button type="button" className="btn-line mt-3 min-h-[40px] text-[14px]" onClick={() => set({ colors: [...p.colors, { name: `Colour ${p.colors.length + 1}`, hex: '#888888', front: '', back: '', alt: '', cut: { front: '', back: '' } }] })}><Plus className="h-4 w-4" />Add a colour</button>

        <div className="mt-6 grid gap-4 border border-line p-4 sm:grid-cols-[minmax(0,1fr)_260px]">
          <div>
            <label className="flex items-center gap-3 text-[15px] font-semibold"><Toggle on={p.model3d.enabled} onChange={(v) => set({ model3d: { ...p.model3d, enabled: v } })} label="3D view" /><Box className="h-4 w-4" />Show this product in 3D</label>
            <p className="mt-2 text-[13px] text-mute">The 3D shape is built from your photos, so the whole garment should be in the picture. Straight-on photos work best. Shoppers still see the ordinary photos first and open 3D when they want it.</p>
            <Field label="How to build the 3D shape" className="mt-3"><select className="field" value={p.model3d.mode} onChange={(e) => set({ model3d: { ...p.model3d, mode: e.target.value } })}><option value="auto">Cut the garment out of the photo for me</option><option value="cutout">My photos already have a transparent background</option><option value="panel">Folded or packed item: keep it as a flat panel</option></select></Field>
          </div>
          <div>{p.model3d.enabled && c0?.front ? <Viewer3D key={c0.front.slice(-40) + (c0.cut?.front || '').slice(-40) + (c0.cut?.back || '').slice(-40) + p.model3d.mode} product={{ ...p, colors: p.colors }} color={c0.name} size={p.sizes[0] || ''} compact /> : <p className="grid aspect-[4/5] place-items-center bg-chalk p-4 text-center text-[13px] text-mute">{c0?.front ? 'Switch 3D on to preview it here.' : 'Upload a front photo to preview it in 3D.'}</p>}</div>
        </div>

        <h3 className="mt-6 text-[15px] font-semibold">Sizes and stock</h3>
        <p className="text-[13px] text-mute">When the POS link is live these numbers come from the counter. Until then you can set them here.</p>
        <div className="mt-3 overflow-x-auto">
          <table className="border-collapse text-[14px]">
            <thead><tr><th className="pr-3 text-left text-[12px] text-mute">Size</th>{p.colors.map((c) => <th key={c.name} className="px-1 pb-1.5 text-left text-[12px] font-semibold"><span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-full border border-black/20" style={{ background: c.hex }} />{c.name}</span></th>)}<th /></tr></thead>
            <tbody>{sizes.map((s) => <tr key={s || 'one'}><td className="pr-3 font-semibold tabnum">{s || 'One size'}</td>{p.colors.map((c) => { const n = stockOf(c.name, s); return <td key={c.name} className="p-1"><input className={cls('field w-[76px] px-2 py-1.5 text-center tabnum', n === 0 ? 'border-alert/50 text-alert' : n <= 2 && 'border-[#B7791F]/60')} inputMode="numeric" value={n} onChange={(e) => setStock(c.name, s, e.target.value)} aria-label={`${c.name} ${s || 'one size'} stock`} /></td>; })}<td>{s && <button type="button" onClick={() => set({ sizes: p.sizes.filter((x) => x !== s), variants: p.variants.filter((v) => v.size !== s) })} aria-label={`Remove size ${s}`} className="grid h-8 w-8 place-items-center text-mute hover:text-alert"><X className="h-4 w-4" /></button>}</td></tr>)}</tbody>
          </table>
        </div>
        <form className="mt-2 flex gap-2" onSubmit={(e) => { e.preventDefault(); const v = newSize.trim().toUpperCase(); if (v && !p.sizes.includes(v)) set({ sizes: [...p.sizes, v] }); setNewSize(''); }}><input className="field w-[120px] py-2" placeholder="Add a size" value={newSize} onChange={(e) => setNewSize(e.target.value)} /><button className="btn-line min-h-[40px] px-3 text-[14px]" disabled={!newSize.trim()}>Add</button></form>
      </div>
      <div className="flex shrink-0 items-center gap-2 border-t border-line px-5 py-3.5"><button className="btn-ink" onClick={save}>Save product</button><button className="btn-ghost" onClick={onClose}>Close without saving</button>{!p.isNew && <button className="btn-ghost ml-auto text-mute hover:text-alert" onClick={() => { if (window.confirm(`Remove ${p.name} from the shop for good?`)) { deleteProduct(p.id); toast('Product removed'); onClose(); } }}><Trash2 className="h-4 w-4" />Delete</button>}</div>
    </>
  );
}

export default function ProductsAdmin() {
  const products = useStore((s) => s.products), categories = useStore((s) => s.categories), patchProduct = useStore((s) => s.patchProduct);
  const [q, setQ] = useState(''); const [cat, setCat] = useState(''); const [draft, setDraft] = useState(null);
  const list = useMemo(() => { const t = q.trim().toLowerCase(); return products.filter((p) => p.dept !== 'gift' && (!cat || p.categoryId === cat) && (!t || [p.name, p.si, p.brand, ...p.variants.map((v) => v.sku)].join(' ').toLowerCase().includes(t))); }, [products, q, cat]);
  return (
    <>
      <PageHead title="Products and stock" sub="Everything on the shop. Open a product to change its price, photos, 3D view and the stock of every size and colour.">
        <label className="relative"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-mute" /><input className="field w-[210px] py-2 pl-9" placeholder="Name or item code" value={q} onChange={(e) => setQ(e.target.value)} /></label>
        <select className="field w-auto py-2" value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Type"><option value="">All types</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
        <button className="btn-ink min-h-[42px]" onClick={() => setDraft(blank())}><Plus className="h-4 w-4" />Add product</button>
      </PageHead>
      <div className="overflow-x-auto border border-line bg-paper">
        <table className="w-full min-w-[820px] border-collapse">
          <thead><tr className="border-b border-line"><Th>Product</Th><Th>Type</Th><Th className="text-right">Price</Th><Th>Stock by colour</Th><Th>3D</Th><Th>On the shop</Th></tr></thead>
          <tbody>{list.map((p) => { const total = totalStock(p); return (
            <tr key={p.id} className="cursor-pointer border-b border-line last:border-b-0 hover:bg-chalk" onClick={() => setDraft(JSON.parse(JSON.stringify(p)))}>
              <Td><span className="flex items-center gap-3"><span className={cls('studio block h-14 w-11 shrink-0 overflow-hidden', p.fit === 'bottom' && 'bottom')}>{p.colors[0].front && <img src={p.colors[0].front} alt="" className="h-full w-full" />}</span><span><span className="block text-[15px] font-semibold leading-tight">{p.name}</span><span className="font-si text-[13px] text-mute">{p.si}</span></span></span></Td>
              <Td><span className="text-[14px]">{categories.find((c) => c.id === p.categoryId)?.name}</span></Td>
              <Td className="text-right"><span className="font-semibold tabnum">{rs(p.price)}</span>{p.unit === 'm' && <span className="text-[12px] text-mute"> /m</span>}</Td>
              <Td><span className="flex flex-wrap items-center gap-x-3 gap-y-1">{p.colors.map((c) => { const n = p.variants.filter((v) => v.color === c.name).reduce((a, v) => a + v.stock, 0); return <span key={c.name} className="flex items-center gap-1.5 text-[13px] tabnum" title={c.name}><span className="h-3 w-3 rounded-full border border-black/20" style={{ background: c.hex }} /><span className={cls(n === 0 && 'font-semibold text-alert')}>{n}</span></span>; })}<span className={cls('ml-1 px-1.5 py-0.5 text-[12px] font-semibold tabnum', total === 0 ? 'bg-alert text-white' : total <= 5 ? 'bg-tag text-tag-ink' : 'bg-chalk')}>{total}{p.unit === 'm' ? ' m' : ''}</span></span></Td>
              <Td>{p.model3d?.enabled ? <span className="inline-flex items-center gap-1 border border-ink px-1.5 py-0.5 text-[12px] font-semibold"><Box className="h-3.5 w-3.5" />3D</span> : <span className="text-[13px] text-mute">Photo</span>}</Td>
              <Td><span onClick={(e) => e.stopPropagation()}><Toggle small on={p.published} onChange={(v) => patchProduct(p.id, { published: v })} label={`${p.name} on the shop`} /></span></Td>
            </tr>); })}</tbody>
        </table>
      </div>
      <Drawer open={!!draft} onClose={() => setDraft(null)} label="Product" width="max-w-[760px]">{draft && <Editor draft={draft} setDraft={setDraft} onClose={() => setDraft(null)} />}</Drawer>
    </>
  );
}
