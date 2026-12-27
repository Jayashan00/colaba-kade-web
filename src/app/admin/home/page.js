'use client';
import { useRef, useState } from 'react';
import { Plus, Trash2, ArrowUp, ArrowDown, Upload, RotateCcw, ExternalLink, Loader2, Film as FilmIcon } from 'lucide-react';
import { PageHead, Card, Toggle, Row } from '@/components/admin/ui';
import { Pic } from '@/components/Media';
import { useStore, uid } from '@/lib/store';
import { saveMedia, dropMedia, shrinkImage } from '@/lib/media';
import { makeCutout } from '@/lib/cutout';
import { DEPTS } from '@/data/catalogue.mjs';
import { cls } from '@/lib/format';

const num = (v) => parseInt(String(v).replace(/\D/g, ''), 10) || 0;
const T = ({ label, value, onChange, wide, hint, area }) => (
  <label className={cls('block', wide && 'sm:col-span-2')}><span className="mb-1 block text-[12.5px] font-semibold">{label}</span>
    {area ? <textarea className="field py-2" rows={2} value={value || ''} onChange={(e) => onChange(e.target.value)} /> : <input className="field py-2" value={value || ''} onChange={(e) => onChange(e.target.value)} />}
    {hint && <span className="mt-1 block text-[12px] text-mute">{hint}</span>}</label>
);
const Sel = ({ label, value, onChange, options }) => <label className="block"><span className="mb-1 block text-[12.5px] font-semibold">{label}</span><select className="field py-2" value={value} onChange={(e) => onChange(e.target.value)}>{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>;

// One picture slot: shows what is there now and takes a new photograph. The new one is shrunk and kept in the browser.
function ImgSlot({ value, onChange, label = 'Picture', max = 1920, ratio = 'aspect-[16/9]', cut = false }) {
  const input = useRef(null); const [busy, setBusy] = useState(false); const toast = useStore((s) => s.toast);
  const pick = async (file) => {
    if (!file) return; setBusy(true);
    try {
      let blob = await shrinkImage(file, max);
      if (cut) { const url = URL.createObjectURL(blob); const c = await makeCutout(url, 1100).catch(() => null); URL.revokeObjectURL(url); if (c) blob = await (await fetch(c.url)).blob(); else toast('We could not cut the person out of that photo, so it is used as it is. A plain background works best.', 'err'); }
      const ref = await saveMedia(blob); dropMedia(value); onChange(ref); toast(`${label} changed. It is on the shop now.`);
    } catch (e) { toast(e.message || 'That picture could not be used.', 'err'); }
    setBusy(false); if (input.current) input.current.value = '';
  };
  return (
    <div><span className="mb-1 block text-[12.5px] font-semibold">{label}</span>
      <div className={cls('relative overflow-hidden border border-line bg-chalk', ratio)}>
        {value ? <Pic src={value} alt="" className={cls('absolute inset-0 h-full w-full', cut ? 'object-contain p-2' : 'object-cover')} /> : <span className="absolute inset-0 grid place-items-center text-[12px] text-mute">No picture</span>}
        {busy && <span className="absolute inset-0 grid place-items-center bg-paper/70"><Loader2 className="h-6 w-6 animate-spin" /></span>}
      </div>
      <input ref={input} type="file" accept="image/*" className="sr-only" aria-label={`Choose a new ${label.toLowerCase()}`} onChange={(e) => pick(e.target.files?.[0])} />
      <button type="button" onClick={() => input.current?.click()} className="mt-1.5 inline-flex items-center gap-1.5 text-[13px] font-semibold underline underline-offset-4"><Upload className="h-3.5 w-3.5" />Use our own photo</button>
    </div>
  );
}
const Tools = ({ onUp, onDown, onDel }) => <span className="flex gap-1">{onUp && <button type="button" aria-label="Move up" onClick={onUp} className="grid h-8 w-8 place-items-center border border-line hover:border-ink"><ArrowUp className="h-4 w-4" /></button>}{onDown && <button type="button" aria-label="Move down" onClick={onDown} className="grid h-8 w-8 place-items-center border border-line hover:border-ink"><ArrowDown className="h-4 w-4" /></button>}<button type="button" aria-label="Remove" onClick={onDel} className="grid h-8 w-8 place-items-center border border-line text-alert hover:border-alert"><Trash2 className="h-4 w-4" /></button></span>;
const Reset = ({ k }) => { const resetSite = useStore((s) => s.resetSite); return <button type="button" onClick={() => resetSite(k)} className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-mute hover:text-ink"><RotateCcw className="h-3.5 w-3.5" />Back to the first version</button>; };
const AddBtn = ({ onClick, children }) => <button type="button" onClick={onClick} className="btn-line mt-3 min-h-[40px] px-4 text-[13px]"><Plus className="h-4 w-4" />{children}</button>;

export default function HomeAdmin() {
  const site = useStore((s) => s.site), setSite = useStore((s) => s.setSite), toast = useStore((s) => s.toast);
  const offers = useStore((s) => s.offers), coupons = useStore((s) => s.coupons), saveOffer = useStore((s) => s.saveOffer), deleteOffer = useStore((s) => s.deleteOffer), saveCoupon = useStore((s) => s.saveCoupon), deleteCoupon = useStore((s) => s.deleteCoupon);
  const categories = useStore((s) => s.categories), products = useStore((s) => s.products);
  const film = useRef(null); const [filmBusy, setFilmBusy] = useState(false);
  const put = (k, v) => setSite({ [k]: v }); const patch = (k, p) => setSite({ [k]: { ...site[k], ...p } });
  const upd = (k, id, p) => put(k, site[k].map((x) => (x.id === id ? { ...x, ...p } : x)));
  const del = (k, id) => { const x = site[k].find((y) => y.id === id); dropMedia(x?.img); dropMedia(x?.logo); put(k, site[k].filter((y) => y.id !== id)); };
  const move = (k, i, d) => { const a = [...site[k]], j = i + d; if (j < 0 || j >= a.length) return; [a[i], a[j]] = [a[j], a[i]]; put(k, a); };
  const pickFilm = async (file) => {
    if (!file) return; if (!/^video\//.test(file.type)) { toast('Choose an MP4 or WebM film.', 'err'); return; } if (file.size > 60e6) { toast('That film is over 60 MB. Export a shorter or smaller one (10 to 20 seconds at 720p is plenty).', 'err'); return; }
    setFilmBusy(true); try { const ref = await saveMedia(file); dropMedia(site.hero.video); patch('hero', { video: ref, poster: '' }); toast('The new film is on the home page.'); } catch { toast('This browser could not store that film.', 'err'); } setFilmBusy(false); if (film.current) film.current.value = '';
  };
  const POS = [['20% 30%', 'Left'], ['50% 30%', 'Centre'], ['72% 30%', 'Right'], ['50% 0%', 'Top'], ['50% 100%', 'Bottom']];
  return (
    <>
      <PageHead title="Home page and offers" sub="The film, banners, tiles, moving words, brands and offers on the shop's front page. A change here shows on the shop straight away."><a href="/" target="_blank" rel="noreferrer" className="btn-line min-h-[40px] px-4 text-[13px]"><ExternalLink className="h-4 w-4" />See the shop</a></PageHead>
      <div className="grid gap-3">
        <div className="grid gap-3 xl:grid-cols-2">
          <Card title="Message bar at the top">
            <Row label="Show the bar"><Toggle on={site.announce.on} onChange={(v) => patch('announce', { on: v })} label="Show the message bar" /></Row>
            <div className="pt-3"><T label="Message" value={site.announce.text} onChange={(v) => patch('announce', { text: v })} /></div>
          </Card>
          <Card title="Falling snow and the welcome offer">
            <Row label="Falling snow" hint="A light snowfall over the shop. Switch it off when the season is over."><Toggle on={!!site.fx.snow} onChange={(v) => patch('fx', { snow: v })} label="Falling snow" /></Row>
            <Row label="Welcome offer" hint="Shown once to a new visitor on the home page."><Toggle on={site.popup.on} onChange={(v) => patch('popup', { on: v })} label="Welcome offer" /></Row>
          </Card>
        </div>

        <Card title="Film at the top of the home page" action={<Reset k="hero" />}>
          <div className="grid gap-4 lg:grid-cols-[320px_1fr]">
            <div>
              <div className="relative aspect-video overflow-hidden border border-line bg-ink"><Pic src={site.hero.poster || '/video/hero-poster.webp'} alt="" className="absolute inset-0 h-full w-full object-cover opacity-80" />{filmBusy && <span className="absolute inset-0 grid place-items-center bg-paper/70"><Loader2 className="h-6 w-6 animate-spin" /></span>}</div>
              <input ref={film} type="file" accept="video/mp4,video/webm" className="sr-only" aria-label="Choose a film" onChange={(e) => pickFilm(e.target.files?.[0])} />
              <button type="button" onClick={() => film.current?.click()} className="mt-2 inline-flex items-center gap-1.5 text-[13px] font-semibold underline underline-offset-4"><FilmIcon className="h-4 w-4" />Use our own film (MP4 or WebM)</button>
              <p className="mt-1 text-[12px] text-mute">It plays silently on a loop. 10 to 20 seconds at 720p works best.</p>
            </div>
            <div className="grid content-start gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2"><Row label="Show the film"><Toggle on={site.hero.on} onChange={(v) => patch('hero', { on: v })} label="Show the film" /></Row></div>
              <T label="Headline" value={site.hero.title} onChange={(v) => patch('hero', { title: v })} /><T label="Button" value={site.hero.cta} onChange={(v) => patch('hero', { cta: v })} />
              <T label="Line under the headline" wide value={site.hero.sub} onChange={(v) => patch('hero', { sub: v })} /><T label="Button opens" value={site.hero.href} onChange={(v) => patch('hero', { href: v })} hint="For example /shop?dept=women" />
              <ImgSlot label="Still picture while the film loads" value={site.hero.poster} onChange={(v) => patch('hero', { poster: v })} />
            </div>
          </div>
        </Card>

        <Card title={`Banners (${site.slides.length})`} action={<Reset k="slides" />}>
          <ul className="grid gap-3">
            {site.slides.map((s, i) => (
              <li key={s.id} className="grid gap-3 border border-line p-3 lg:grid-cols-[240px_1fr_auto]">
                <ImgSlot label={`Banner ${i + 1}`} value={s.img} onChange={(v) => upd('slides', s.id, { img: v })} ratio="aspect-[12/5]" />
                <div className="grid gap-2 sm:grid-cols-3">
                  <Sel label="Lettering" value={s.style} onChange={(v) => upd('slides', s.id, { style: v })} options={[['serif', 'Magazine serif'], ['bold', 'Tall and bold'], ['script', 'Bold with handwriting'], ['classic', 'Classic with a button']]} />
                  <Sel label="Words in" value={s.tone} onChange={(v) => upd('slides', s.id, { tone: v })} options={[['dark', 'Black (light photo)'], ['light', 'White (dark photo)']]} />
                  <Sel label="Keep in view" value={POS.find(([p]) => p === s.pos) ? s.pos : s.pos || '50% 30%'} onChange={(v) => upd('slides', s.id, { pos: v })} options={POS.find(([p]) => p === s.pos) ? POS : [[s.pos || '50% 30%', 'As set'], ...POS]} />
                  <Sel label="Words on the" value={s.side || 'left'} onChange={(v) => upd('slides', s.id, { side: v })} options={[['left', 'Left'], ['right', 'Right']]} />
                  <T label="Small first line" value={s.kicker} onChange={(v) => upd('slides', s.id, { kicker: v })} /><T label="Big line" value={s.title} onChange={(v) => upd('slides', s.id, { title: v })} /><T label="Second big line" value={s.accent} onChange={(v) => upd('slides', s.id, { accent: v })} />
                  <T label="Line underneath" value={s.sub} onChange={(v) => upd('slides', s.id, { sub: v })} /><T label="Button (classic only)" value={s.cta} onChange={(v) => upd('slides', s.id, { cta: v })} /><T label="Opens" wide value={s.href} onChange={(v) => upd('slides', s.id, { href: v })} />
                </div>
                <Tools onUp={i ? () => move('slides', i, -1) : null} onDown={i < site.slides.length - 1 ? () => move('slides', i, 1) : null} onDel={() => del('slides', s.id)} />
              </li>
            ))}
          </ul>
          <AddBtn onClick={() => put('slides', [...site.slides, { id: uid('s'), img: '', pos: '50% 30%', style: 'serif', tone: 'dark', kicker: 'The', title: 'NEW COLLECTION', sub: '', cta: '', href: '/shop' }])}>Add a banner</AddBtn>
        </Card>

        <div className="grid gap-3 xl:grid-cols-2">
          <Card title="Shop by category tiles" action={<Reset k="categories" />}>
            <ul className="grid gap-3 sm:grid-cols-2">{site.categories.map((t, i) => <li key={t.id} className="grid gap-2 border border-line p-3"><ImgSlot label={`Tile ${i + 1}`} value={t.img} onChange={(v) => upd('categories', t.id, { img: v })} ratio="aspect-[4/3]" max={1400} /><T label="Name on the tile" value={t.title} onChange={(v) => upd('categories', t.id, { title: v })} /><T label="Opens" value={t.href} onChange={(v) => upd('categories', t.id, { href: v })} /><Tools onUp={i ? () => move('categories', i, -1) : null} onDown={i < site.categories.length - 1 ? () => move('categories', i, 1) : null} onDel={() => del('categories', t.id)} /></li>)}</ul>
            <AddBtn onClick={() => put('categories', [...site.categories, { id: uid('c'), img: '', title: 'NEW', href: '/shop' }])}>Add a tile</AddBtn>
          </Card>
          <Card title="Shop by collection tiles" action={<Reset k="collections" />}>
            <ul className="grid gap-3 sm:grid-cols-2">{site.collections.map((t, i) => <li key={t.id} className="grid content-start gap-2 border border-line p-3"><Sel label="Kind" value={t.kind} onChange={(v) => upd('collections', t.id, { kind: v })} options={[['photo', 'A photograph'], ['new', 'New arrivals card'], ['sale', 'Sale card'], ['gift', 'Gift vouchers card']]} />{t.kind === 'photo' && <ImgSlot label="Photograph" value={t.img} onChange={(v) => upd('collections', t.id, { img: v })} ratio="aspect-[5/6] max-h-[220px]" max={1200} />}<T label="Name under the tile" value={t.title} onChange={(v) => upd('collections', t.id, { title: v })} /><T label="Opens" value={t.href} onChange={(v) => upd('collections', t.id, { href: v })} /><Tools onUp={i ? () => move('collections', i, -1) : null} onDown={i < site.collections.length - 1 ? () => move('collections', i, 1) : null} onDel={() => del('collections', t.id)} /></li>)}</ul>
            <AddBtn onClick={() => put('collections', [...site.collections, { id: uid('k'), kind: 'photo', img: '', title: 'New collection', href: '/shop' }])}>Add a tile</AddBtn>
          </Card>
        </div>

        <Card title="Three-picture block with the moving words" action={<Reset k="mosaic" />}>
          <div className="grid gap-3 lg:grid-cols-3">{[['main', 'Large picture'], ['a', 'Top right'], ['b', 'Bottom right']].map(([k, l]) => <div key={k} className="grid content-start gap-2 border border-line p-3"><ImgSlot label={l} value={site.mosaic[k].img} onChange={(v) => patch('mosaic', { [k]: { ...site.mosaic[k], img: v } })} ratio="aspect-[4/3]" max={1600} /><T label="Words on the black bar" value={site.mosaic[k].title} onChange={(v) => patch('mosaic', { [k]: { ...site.mosaic[k], title: v } })} /><T label="Opens" value={site.mosaic[k].href} onChange={(v) => patch('mosaic', { [k]: { ...site.mosaic[k], href: v } })} /></div>)}</div>
          <div className="mt-3"><T label="Moving words under the large picture" value={site.mosaic.marquee} onChange={(v) => patch('mosaic', { marquee: v })} hint="Leave empty to hide the moving line." /></div>
        </Card>

        <div className="grid gap-3 xl:grid-cols-3">
          <Card title="Trending block" action={<Reset k="trending" />}>
            <T label="Giant moving word" value={site.trending.word} onChange={(v) => patch('trending', { word: v.toUpperCase() })} />
            <div className="mt-3"><ImgSlot cut label="Model in front of the word" value={site.trending.img} onChange={(v) => patch('trending', { img: v })} ratio="aspect-[4/5] max-h-[260px]" max={1400} /></div>
            <p className="mt-2 text-[12px] text-mute">The background is removed for you so the word can pass behind. A photo taken against a plain wall gives the cleanest edge. The products are the ones marked Trending in Products and stock.</p>
          </Card>
          <Card title="Men's block" action={<Reset k="mens" />}><ImgSlot label="Large picture" value={site.mens.img} onChange={(v) => patch('mens', { img: v })} ratio="aspect-[4/5] max-h-[260px]" max={1400} /><div className="mt-3 grid gap-2"><T label="Heading" value={site.mens.title} onChange={(v) => patch('mens', { title: v })} /><T label="Line under it" value={site.mens.sub} onChange={(v) => patch('mens', { sub: v })} /></div></Card>
          <Card title="Wide banner with handwriting" action={<Reset k="wide" />}><ImgSlot label="Picture" value={site.wide.img} onChange={(v) => patch('wide', { img: v })} ratio="aspect-[12/5]" /><div className="mt-3 grid gap-2"><T label="Handwritten line" value={site.wide.script} onChange={(v) => patch('wide', { script: v })} /><T label="Opens" value={site.wide.href} onChange={(v) => patch('wide', { href: v })} /></div></Card>
        </div>

        <div className="grid gap-3 xl:grid-cols-2">
          <Card title="Our brands" action={<Reset k="brands" />}>
            <p className="mb-3 text-[13px] text-mute">The names here are placeholders. Put in the brands the shop really stocks and upload each logo. A product shows a brand&rsquo;s mark when its brand name matches one of these exactly.</p>
            <ul className="grid gap-2">{site.brands.map((b) => <li key={b.id} className="grid grid-cols-[120px_1fr_150px_auto] items-end gap-2 border border-line p-2"><ImgSlot label="Logo" value={b.logo} onChange={(v) => upd('brands', b.id, { logo: v })} ratio="aspect-[5/2]" max={600} /><T label="Brand name" value={b.name} onChange={(v) => upd('brands', b.id, { name: v })} /><Sel label="Lettering without a logo" value={b.font} onChange={(v) => upd('brands', b.id, { font: v })} options={[['heavy', 'Heavy'], ['type', 'Typewriter'], ['script', 'Handwriting'], ['cond', 'Tall'], ['serif', 'Serif italic'], ['sans', 'Spaced capitals']]} /><Tools onDel={() => del('brands', b.id)} /></li>)}</ul>
            <AddBtn onClick={() => put('brands', [...site.brands, { id: uid('b'), name: 'New brand', font: 'heavy', logo: '' }])}>Add a brand</AddBtn>
          </Card>
          <div className="grid content-start gap-3">
            <Card title="Welcome offer" action={<Reset k="popup" />}>
              <div className="grid gap-3 sm:grid-cols-[150px_1fr]"><ImgSlot label="Picture" value={site.popup.img} onChange={(v) => patch('popup', { img: v })} ratio="aspect-[4/5]" max={1000} /><div className="grid content-start gap-2"><T label="Heading" value={site.popup.title} onChange={(v) => patch('popup', { title: v })} /><T area label="Message" value={site.popup.body} onChange={(v) => patch('popup', { body: v })} /><div className="grid grid-cols-2 gap-2"><Sel label="Code to show" value={site.popup.code || ''} onChange={(v) => patch('popup', { code: v })} options={[['', 'No code'], ...coupons.map((c) => [c.code, c.code])]} /><T label="Button opens" value={site.popup.href} onChange={(v) => patch('popup', { href: v })} /></div></div></div>
            </Card>
            <Card title="Pictures in the menu">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{DEPTS.filter((d) => products.some((p) => p.published && p.dept === d.id)).map((d) => <ImgSlot key={d.id} label={d.name} value={site.menu[d.id] || ''} onChange={(v) => patch('menu', { [d.id]: v })} ratio="aspect-[3/4]" max={900} />)}</div>
            </Card>
          </div>
        </div>

        <div className="grid gap-3 xl:grid-cols-2">
          <Card title="Offers" action={<button type="button" className="inline-flex items-center gap-1.5 text-[13px] font-semibold underline underline-offset-4" onClick={() => saveOffer({ id: uid('of-'), name: 'New offer', type: 'percent', value: 10, scope: 'category', targets: [], active: false })}><Plus className="h-4 w-4" />Add an offer</button>}>
            <ul className="grid gap-2">{offers.map((o) => (
              <li key={o.id} className="grid gap-2 border border-line p-3">
                <div className="grid grid-cols-[1fr_90px_auto_auto] items-end gap-2"><T label="Name shown on the price" value={o.name} onChange={(v) => saveOffer({ ...o, name: v })} /><T label="Percent off" value={String(o.value)} onChange={(v) => saveOffer({ ...o, type: 'percent', value: Math.min(90, num(v)) })} /><span className="pb-2"><Toggle on={o.active} onChange={(v) => saveOffer({ ...o, active: v })} label={`${o.name} is running`} /></span><Tools onDel={() => deleteOffer(o.id)} /></div>
                <div className="grid gap-2 sm:grid-cols-[170px_1fr]"><Sel label="Applies to" value={o.scope} onChange={(v) => saveOffer({ ...o, scope: v, targets: [] })} options={[['all', 'The whole shop'], ['category', 'Chosen categories'], ['product', 'Chosen products']]} />
                  {o.scope !== 'all' && <label className="block"><span className="mb-1 block text-[12.5px] font-semibold">{o.scope === 'category' ? 'Categories' : 'Products'} ({o.targets.length} chosen)</span><select multiple className="field h-[96px] py-1" value={o.targets} onChange={(e) => saveOffer({ ...o, targets: [...e.target.selectedOptions].map((x) => x.value) })}>{(o.scope === 'category' ? categories.filter((c) => products.some((p) => p.categoryId === c.id)).map((c) => [c.id, c.name]) : products.filter((p) => p.published).map((p) => [p.id, p.name])).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select><span className="mt-1 block text-[12px] text-mute">Hold Ctrl (or Cmd) to choose more than one.</span></label>}</div>
              </li>))}</ul>
          </Card>
          <Card title="Codes customers can type at checkout" action={<button type="button" className="inline-flex items-center gap-1.5 text-[13px] font-semibold underline underline-offset-4" onClick={() => saveCoupon({ code: 'NEW' + Math.floor(10 + Math.random() * 89), type: 'percent', value: 10, minSpend: 0, active: false, note: '' })}><Plus className="h-4 w-4" />Add a code</button>}>
            <ul className="grid gap-2">{coupons.map((c) => (
              <li key={c.code} className="grid grid-cols-2 items-end gap-2 border border-line p-3 sm:grid-cols-[minmax(110px,1.4fr)_minmax(110px,1fr)_70px_96px_auto_auto]">
                <T label="Code" value={c.code} onChange={(v) => saveCoupon({ ...c, code: v.toUpperCase().replace(/[^A-Z0-9]/g, '') }, c.code)} /><Sel label="Takes off" value={c.type} onChange={(v) => saveCoupon({ ...c, type: v })} options={[['percent', 'A percentage'], ['amount', 'Rupees']]} /><T label={c.type === 'percent' ? 'Percent' : 'Rs'} value={String(c.value)} onChange={(v) => saveCoupon({ ...c, value: num(v) })} /><T label="Bag at least Rs" value={String(c.minSpend || 0)} onChange={(v) => saveCoupon({ ...c, minSpend: num(v) })} /><span className="pb-2"><Toggle on={c.active} onChange={(v) => saveCoupon({ ...c, active: v })} label={`${c.code} works`} /></span><Tools onDel={() => deleteCoupon(c.code)} />
              </li>))}</ul>
          </Card>
        </div>
      </div>
    </>
  );
}
