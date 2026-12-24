'use client';
import Link from 'next/link';
import { useRef, useState } from 'react';
import { CalendarDays, Hand, Ban, ChevronDown, ExternalLink, Plus, Trash2, Eye, ImagePlus, RotateCcw } from 'lucide-react';
import { PageHead, Card, Toggle, Th, Td } from '@/components/admin/ui';
import { useStore, uid } from '@/lib/store';
import { useSeason } from '@/lib/hooks';
import { seasonList, seasonDefaults } from '@/lib/seasons';
import { cls } from '@/lib/format';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const FX = [['', 'No animation'], ['snow', 'Falling snow'], ['lights', 'Floating golden lights'], ['fireworks', 'Fireworks'], ['confetti', 'Confetti']];
// a season photo the shop uploads: shrunk to a web size and kept with the season
function photoUrl(file) {
  return new Promise((res, rej) => { const r = new FileReader(); r.onerror = () => rej(new Error('That picture could not be read.')); r.onload = () => { const img = new Image(); img.onerror = () => rej(new Error('That file is not a picture.')); img.onload = () => { const k = Math.min(1, 1400 / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); res(c.toDataURL('image/jpeg', 0.8)); }; img.src = r.result; }; r.readAsDataURL(file); });
}
const pretty = (md) => `${parseInt(md.slice(3), 10)} ${MONTHS[parseInt(md.slice(0, 2), 10) - 1]}`;

function DayPick({ value, onChange, label }) {
  const [m, d] = value.split('-');
  return <span className="inline-flex items-center gap-1" aria-label={label}><select className="field w-auto py-1.5 pr-7 text-[14px]" value={d} onChange={(e) => onChange(`${m}-${e.target.value}`)}>{Array.from({ length: 31 }, (_, i) => String(i + 1).padStart(2, '0')).map((x) => <option key={x} value={x}>{parseInt(x, 10)}</option>)}</select><select className="field w-auto py-1.5 pr-7 text-[14px]" value={m} onChange={(e) => onChange(`${e.target.value}-${d}`)}>{MONTHS.map((x, i) => <option key={x} value={String(i + 1).padStart(2, '0')}>{x}</option>)}</select></span>;
}

function SeasonCard({ s, active, mode }) {
  const setOv = useStore((x) => x.setSeasonOverride), setSeason = useStore((x) => x.setSeason), ui = useStore((x) => x.ui), toast = useStore((x) => x.toast);
  const [open, setOpen] = useState(false); const file = useRef(null);
  const vars = Object.fromEntries(Object.entries(s.vars).map(([k, v]) => ['--' + k, v]));
  const own = s.photo !== seasonDefaults(s.id).photo;
  const show = () => { setSeason({ mode: 'manual', manual: s.id }); ui({ popupSeen: { ...useStore.getState().popupSeen, [s.id]: false } }); toast(`The shop is now dressed for ${s.name}`); };
  return (
    <li className={cls('border bg-paper', active ? 'border-ink shadow-[0_0_0_2px_rgb(var(--ink))]' : 'border-line')}>
      <div className="flex items-stretch">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <div style={vars} className="relative w-[120px] shrink-0 overflow-hidden bg-ribbon"><img src={s.photo} alt="" className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: s.focus || '50% 50%' }} /></div>
        <div className="min-w-0 flex-1 p-3.5">
          <div className="flex items-start justify-between gap-2"><div><p className="flex flex-wrap items-center gap-2 text-lg font-semibold leading-tight">{s.name}{active && <span className="bg-live px-1.5 py-0.5 text-[11px] font-semibold text-white">Showing now</span>}</p><p className="font-si text-[14px] text-mute">{s.local}</p></div><span style={vars} className="flex shrink-0 gap-1" aria-hidden="true"><span className="h-5 w-5 border border-black/10 bg-ribbon" /><span className="h-5 w-5 border border-black/10 bg-tag" /></span></div>
          <p className="mt-1.5 text-[13px] text-mute">{mode === 'auto' ? (s.enabled ? `Turns on by itself ${pretty(s.from)} to ${pretty(s.to)}` : 'Switched off in the calendar') : `${pretty(s.from)} to ${pretty(s.to)}`}</p>
          <div className="mt-2.5 flex flex-wrap items-center gap-2"><button className="btn-line min-h-[36px] px-3 text-[13px]" onClick={show}><Eye className="h-4 w-4" />Show it now</button><button className="btn-ghost min-h-[36px] px-2 text-[13px]" onClick={() => setOpen((o) => !o)} aria-expanded={open}>Edit<ChevronDown className={cls('h-4 w-4 transition-transform', open && 'rotate-180')} /></button></div>
        </div>
      </div>
      {open && (
        <div className="grid gap-4 border-t border-line p-4">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3"><label className="flex items-center gap-2.5 text-[14px] font-semibold"><Toggle small on={s.enabled} onChange={(v) => setOv(s.id, { enabled: v })} label="In the calendar" />In the calendar</label><span className="flex flex-wrap items-center gap-2 text-[14px]">From <DayPick label="From" value={s.from} onChange={(v) => setOv(s.id, { from: v })} /> to <DayPick label="To" value={s.to} onChange={(v) => setOv(s.id, { to: v })} /></span></div>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block"><span className="label">Animation</span><select className="field py-2" value={s.fx.effect || ''} onChange={(e) => setOv(s.id, { fx: { effect: e.target.value } })}>{FX.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></label>
            <div><span className="label">Season photograph</span><div className="flex flex-wrap items-center gap-2"><button type="button" className="btn-line min-h-[42px] px-3 text-[13px]" onClick={() => file.current?.click()}><ImagePlus className="h-4 w-4" />Use our own photo</button>{own && <button type="button" className="btn-ghost min-h-[42px] px-2 text-[13px]" onClick={() => setOv(s.id, { photo: seasonDefaults(s.id).photo, focus: seasonDefaults(s.id).focus })}><RotateCcw className="h-4 w-4" />Back to the first one</button>}</div><input ref={file} type="file" accept="image/*" className="hidden" onChange={async (e) => { const f = e.target.files?.[0]; e.target.value = ''; if (!f) return; try { setOv(s.id, { photo: await photoUrl(f), focus: '50% 50%' }); toast('Season photo changed'); } catch (err) { toast(err.message, 'err'); } }} /></div>
          </div>
          <p className="-mt-2 text-[12px] text-mute">The photo shows in the welcome offer and on the first banner of the home page. A wide picture works best: your Vesak lanterns, your Avurudu table, your shop front.</p>
          <label className="block"><span className="label">Line in the ribbon at the top</span><input className="field py-2" value={s.ribbon} onChange={(e) => setOv(s.id, { ribbon: e.target.value })} /></label>
          <div className="grid gap-3 sm:grid-cols-2"><label className="block"><span className="label">Welcome offer: heading</span><input className="field py-2" value={s.popup.title} onChange={(e) => setOv(s.id, { popup: { ...s.popup, title: e.target.value } })} /></label><label className="block"><span className="label">Offer code shown (optional)</span><input className="field py-2 uppercase" value={s.popup.code} onChange={(e) => setOv(s.id, { popup: { ...s.popup, code: e.target.value.toUpperCase().trim() } })} /></label><label className="block sm:col-span-2"><span className="label">Welcome offer: message</span><textarea className="field min-h-[64px] py-2" value={s.popup.body} onChange={(e) => setOv(s.id, { popup: { ...s.popup, body: e.target.value } })} /></label></div>
        </div>
      )}
    </li>
  );
}
export default function SeasonsAdmin() {
  const season = useStore((s) => s.season), setSeason = useStore((s) => s.setSeason), offers = useStore((s) => s.offers), coupons = useStore((s) => s.coupons), categories = useStore((s) => s.categories), saveOffer = useStore((s) => s.saveOffer), deleteOffer = useStore((s) => s.deleteOffer), saveCoupon = useStore((s) => s.saveCoupon), deleteCoupon = useStore((s) => s.deleteCoupon), toast = useStore((s) => s.toast);
  const active = useSeason(); const list = seasonList(season);
  const [nc, setNc] = useState({ code: '', type: 'percent', value: 10, minSpend: 0 });
  const modes = [['auto', CalendarDays, 'Follow the calendar', 'Each season switches on and off on its dates.'], ['manual', Hand, 'I choose', 'Keep one season showing until you change it.'], ['off', Ban, 'No season', 'The everyday look, with no season dressing.']];
  const names = Object.fromEntries(list.map((s) => [s.id, s.name]));
  return (
    <>
      <PageHead title="Seasons and offers" sub="Dress the whole shop for Christmas, Avurudu, Vesak and the rest: colours, ribbon, a photograph, an animation and a welcome offer. Changes show on the shop straight away.">
        <Link href="/" target="_blank" className="btn-line min-h-[42px]"><ExternalLink className="h-4 w-4" />See the shop</Link>
      </PageHead>
      <div className="grid gap-2 sm:grid-cols-3">{modes.map(([id, I, t, d]) => <button key={id} onClick={() => setSeason({ mode: id })} aria-pressed={season.mode === id} className={cls('flex items-start gap-3 border p-4 text-left', season.mode === id ? 'border-ink bg-ink text-paper' : 'border-line bg-paper hover:border-ink')}><I className="mt-0.5 h-5 w-5 shrink-0" /><span><span className="block font-semibold">{t}</span><span className={cls('block text-[13px]', season.mode === id ? 'text-paper/70' : 'text-mute')}>{d}</span></span></button>)}</div>
      <p className="mt-3 text-[15px]">{active ? <>Showing on the shop now: <b>{active.name}</b>.</> : 'No season is showing on the shop right now.'}</p>
      <ul className="mt-4 grid items-start gap-3 xl:grid-cols-2">{list.map((s) => <SeasonCard key={s.id} s={s} active={active?.id === s.id} mode={season.mode} />)}</ul>

      <div className="mt-8 grid gap-3 xl:grid-cols-2">
        <Card title="Price cuts" pad={false} action={<button className="link flex items-center gap-1 text-[13px] font-semibold" onClick={() => saveOffer({ id: uid('of-'), name: 'New offer', type: 'percent', value: 10, scope: 'category', targets: [categories[0].id], season: '', active: false })}><Plus className="h-4 w-4" />Add</button>}>
          <div className="overflow-x-auto"><table className="w-full min-w-[560px] border-collapse">
            <thead><tr className="border-b border-line"><Th>Name</Th><Th>Cut</Th><Th>On</Th><Th>Runs</Th><Th>Live</Th><Th /></tr></thead>
            <tbody>{offers.map((o) => (
              <tr key={o.id} className="border-b border-line last:border-b-0">
                <Td><input className="w-full min-w-[120px] bg-transparent text-[14px] font-semibold outline-none focus:underline" value={o.name} onChange={(e) => saveOffer({ ...o, name: e.target.value })} aria-label="Offer name" /></Td>
                <Td><span className="flex items-center gap-1"><input className="field w-[58px] px-2 py-1 text-center tabnum" inputMode="numeric" value={o.value} onChange={(e) => saveOffer({ ...o, value: Math.min(o.type === 'percent' ? 90 : 99999, parseInt(e.target.value.replace(/\D/g, ''), 10) || 0) })} aria-label="Amount" /><select className="bg-transparent text-[13px] outline-none" value={o.type} onChange={(e) => saveOffer({ ...o, type: e.target.value })} aria-label="Kind"><option value="percent">%</option><option value="amount">Rs</option></select></span></Td>
                <Td><select className="field w-[150px] py-1 text-[13px]" value={o.scope === 'all' ? 'all' : o.scope === 'product' ? 'product' : o.targets[0]} onChange={(e) => saveOffer(e.target.value === 'all' ? { ...o, scope: 'all', targets: [] } : e.target.value === 'product' ? o : { ...o, scope: 'category', targets: [e.target.value] })} aria-label="Applies to"><option value="all">Everything</option>{o.scope === 'product' && <option value="product">{o.targets.length} chosen products</option>}{categories.map((c) => <option key={c.id} value={c.id}>{c.name}{o.scope === 'category' && o.targets.length > 1 && o.targets[0] === c.id ? ` + ${o.targets.length - 1} more` : ''}</option>)}</select></Td>
                <Td><select className="field w-[130px] py-1 text-[13px]" value={o.season} onChange={(e) => saveOffer({ ...o, season: e.target.value })} aria-label="Season"><option value="">All year</option>{list.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></Td>
                <Td><Toggle small on={o.active} onChange={(v) => saveOffer({ ...o, active: v })} label={`${o.name} live`} /></Td>
                <Td><button onClick={() => deleteOffer(o.id)} aria-label={`Delete ${o.name}`} className="grid h-8 w-8 place-items-center text-mute hover:text-alert"><Trash2 className="h-4 w-4" /></button></Td>
              </tr>))}</tbody>
          </table></div>
          <p className="border-t border-line px-4 py-2.5 text-[13px] text-mute">A cut tied to a season only applies while that season is showing. Where two cuts overlap, the customer gets the bigger one.</p>
        </Card>
        <Card title="Offer codes" pad={false}>
          <div className="overflow-x-auto"><table className="w-full min-w-[480px] border-collapse">
            <thead><tr className="border-b border-line"><Th>Code</Th><Th>Takes off</Th><Th>Bag of at least</Th><Th>Runs</Th><Th>Live</Th><Th /></tr></thead>
            <tbody>{coupons.map((c) => (
              <tr key={c.code} className="border-b border-line last:border-b-0">
                <Td><span className="bg-tag px-2 py-0.5 text-[13px] font-bold text-tag-ink">{c.code}</span></Td>
                <Td><span className="text-[14px] font-semibold tabnum">{c.type === 'percent' ? `${c.value}%` : `Rs ${c.value.toLocaleString()}`}</span></Td>
                <Td><span className="text-[14px] tabnum">{c.minSpend ? `Rs ${c.minSpend.toLocaleString()}` : 'Any'}</span></Td>
                <Td><span className="text-[13px]">{c.season ? names[c.season] : 'All year'}</span></Td>
                <Td><Toggle small on={c.active} onChange={(v) => saveCoupon({ ...c, active: v })} label={`${c.code} live`} /></Td>
                <Td><button onClick={() => deleteCoupon(c.code)} aria-label={`Delete ${c.code}`} className="grid h-8 w-8 place-items-center text-mute hover:text-alert"><Trash2 className="h-4 w-4" /></button></Td>
              </tr>))}</tbody>
          </table></div>
          <form className="flex flex-wrap items-end gap-2 border-t border-line p-4" onSubmit={(e) => { e.preventDefault(); const code = nc.code.trim().toUpperCase(); if (code.length < 3) return toast('A code needs at least 3 letters.', 'err'); if (coupons.some((c) => c.code === code)) return toast('That code already exists.', 'err'); saveCoupon({ code, type: nc.type, value: Number(nc.value) || 0, minSpend: Number(nc.minSpend) || 0, season: '', active: true, note: nc.type === 'percent' ? `${nc.value}% off` : `Rs ${nc.value} off` }); setNc({ code: '', type: 'percent', value: 10, minSpend: 0 }); toast(`Code ${code} is live`); }}>
            <label className="block"><span className="label">New code</span><input className="field w-[130px] py-2 uppercase" value={nc.code} onChange={(e) => setNc({ ...nc, code: e.target.value })} /></label>
            <label className="block"><span className="label">Takes off</span><span className="flex"><input className="field w-[72px] py-2 tabnum" inputMode="numeric" value={nc.value} onChange={(e) => setNc({ ...nc, value: e.target.value.replace(/\D/g, '') })} /><select className="field w-auto border-l-0 py-2 pr-7" value={nc.type} onChange={(e) => setNc({ ...nc, type: e.target.value })}><option value="percent">%</option><option value="amount">Rs</option></select></span></label>
            <label className="block"><span className="label">Bag of at least (Rs)</span><input className="field w-[120px] py-2 tabnum" inputMode="numeric" value={nc.minSpend} onChange={(e) => setNc({ ...nc, minSpend: e.target.value.replace(/\D/g, '') })} /></label>
            <button className="btn-ink min-h-[42px]"><Plus className="h-4 w-4" />Add code</button>
          </form>
        </Card>
      </div>
    </>
  );
}
