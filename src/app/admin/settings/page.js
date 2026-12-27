'use client';
import { useState } from 'react';
import { Plus, Trash2, RotateCcw, Eraser } from 'lucide-react';
import { PageHead, Card, Toggle, Row } from '@/components/admin/ui';
import { Field } from '@/components/ui';
import { useStore, uid } from '@/lib/store';

const num = (v) => parseInt(String(v).replace(/\D/g, ''), 10) || 0;
export default function SettingsAdmin() {
  const s = useStore((x) => x.settings), setSettings = useStore((x) => x.setSettings), clearDemoOrders = useStore((x) => x.clearDemoOrders), resetDemo = useStore((x) => x.resetDemo), toast = useStore((x) => x.toast);
  const [shop, setShop] = useState(s.shop);
  const d = s.delivery; const setD = (patch) => setSettings({ delivery: { ...d, ...patch } });
  const zone = (k, label) => (
    <div className="grid grid-cols-[minmax(0,1fr)_100px_150px] items-center gap-2 border-b border-line py-2.5 last:border-b-0">
      <p className="text-[15px] font-semibold">{label}</p>
      <label className="relative block"><span className="sr-only">Fee for {label}</span><input className="field py-1.5 pl-8 tabnum" inputMode="numeric" value={d[k].fee} onChange={(e) => setD({ [k]: { ...d[k], fee: num(e.target.value) } })} /><span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[13px] text-mute">Rs</span></label>
      <span className="flex items-center gap-1.5 text-[13px]"><input aria-label={`${label} fastest days`} className="field w-12 px-1 py-1.5 text-center tabnum" inputMode="numeric" value={d[k].days[0]} onChange={(e) => setD({ [k]: { ...d[k], days: [num(e.target.value), d[k].days[1]] } })} />to<input aria-label={`${label} slowest days`} className="field w-12 px-1 py-1.5 text-center tabnum" inputMode="numeric" value={d[k].days[1]} onChange={(e) => setD({ [k]: { ...d[k], days: [d[k].days[0], num(e.target.value)] } })} />days</span>
    </div>
  );
  return (
    <>
      <PageHead title="Settings" sub="How the shop presents itself, delivers and takes payment." />
      <Card title="Pay in instalments lines" className="mb-3">
        <p className="mb-2 text-[13px] text-mute">Each partner you switch on adds a line under every price, like “or pay in 3 x Rs 631.66 with KOKO”. <b className="text-ink">Switch a partner on only once the shop has a merchant account with it.</b> In this preview the lines are for show; paying through a partner is connected in the build phase.</p>
        <div className="grid gap-2 lg:grid-cols-3">{(s.instalments || []).map((x) => { const put = (patch) => setSettings({ instalments: s.instalments.map((y) => (y.id === x.id ? { ...y, ...patch } : y)) }); return (
          <div key={x.id} className="grid gap-2 border border-line p-3">
            <div className="flex items-center justify-between gap-3"><input aria-label="Partner name" className="field py-1.5 font-bold" value={x.name} onChange={(e) => put({ name: e.target.value })} /><Toggle on={x.on} onChange={(v) => put({ on: v })} label={`${x.name} line`} /></div>
            <div className="grid grid-cols-2 gap-2 text-[13px]"><label>Payments<input className="field mt-1 py-1.5 text-center tabnum" inputMode="numeric" value={x.parts} onChange={(e) => put({ parts: Math.max(2, Math.min(12, num(e.target.value))) })} /></label><label>Wording<select className="field mt-1 py-1.5" value={x.style} onChange={(e) => put({ style: e.target.value })}><option value="pay">or pay in 3 x …</option><option value="cashback">3 X … or cashback</option><option value="upto">or up to 4 x …</option></select></label></div>
            {x.style === 'cashback' && <label className="text-[13px]">Cashback percent<input className="field mt-1 py-1.5 text-center tabnum" inputMode="numeric" value={x.cashback || 0} onChange={(e) => put({ cashback: num(e.target.value) })} /></label>}
            <label className="text-[13px]">What the small “i” says<textarea className="field mt-1 py-1.5" rows={2} value={x.info || ''} onChange={(e) => put({ info: e.target.value })} /></label>
          </div>); })}</div>
      </Card>
      <div className="grid gap-3 xl:grid-cols-2">
        <Card title="Shop details">
          <form className="grid gap-3 sm:grid-cols-2" onSubmit={(e) => { e.preventDefault(); setSettings({ shop }); toast('Shop details saved'); }}>
            <Field label="Shop name"><input className="field py-2" value={shop.name} onChange={(e) => setShop({ ...shop, name: e.target.value })} /></Field>
            <Field label="Phone"><input className="field py-2" value={shop.phone} onChange={(e) => setShop({ ...shop, phone: e.target.value })} /></Field>
            <Field label="WhatsApp number" hint="With the country code, like 94771234567."><input className="field py-2" value={shop.whatsapp} onChange={(e) => setShop({ ...shop, whatsapp: e.target.value.replace(/\D/g, '') })} /></Field>
            <Field label="Email"><input className="field py-2" value={shop.email} onChange={(e) => setShop({ ...shop, email: e.target.value })} /></Field>
            <Field label="Address" className="sm:col-span-2"><input className="field py-2" value={shop.address.join(', ')} onChange={(e) => setShop({ ...shop, address: e.target.value.split(',').map((x) => x.trim()) })} /></Field>
            <Field label="Opening hours" className="sm:col-span-2"><input className="field py-2" value={shop.hours} onChange={(e) => setShop({ ...shop, hours: e.target.value })} /></Field>
            <button className="btn-ink justify-self-start">Save shop details</button>
          </form>
        </Card>
        <Card title="Confirming orders">
          <Row label="Promise an answer within" hint="Customers see a countdown for this long after ordering."><span className="flex items-center gap-2"><input aria-label="Minutes" className="field w-16 py-1.5 text-center tabnum" inputMode="numeric" value={s.confirmMinutes} onChange={(e) => setSettings({ confirmMinutes: Math.max(1, Math.min(120, num(e.target.value))) })} />minutes</span></Row>
          <Row label="Ring the bell for a new order" hint="Plays in any open admin page."><Toggle on={s.sound} onChange={(v) => setSettings({ sound: v })} label="Order bell" /></Row>
          <Row label="Chat button" hint="The green WhatsApp button on every page. It opens a chat with the shop's WhatsApp number."><Toggle on={s.chat !== false} onChange={(v) => setSettings({ chat: v })} label="Chat button" /></Row>
          <Row label="Rewards button" hint="Opens the points panel for the customer."><Toggle on={s.rewardsButton !== false} onChange={(v) => setSettings({ rewardsButton: v })} label="Rewards button" /></Row>
          <Row label="Show prices in US dollars too" hint="Adds the currency switch. Orders are still charged in rupees."><Toggle on={!!s.currency?.usd} onChange={(v) => setSettings({ currency: { ...s.currency, usd: v } })} label="US dollar prices" /></Row>
          <Row label="Rupees to one US dollar"><input aria-label="Rupees to one US dollar" className="field w-24 py-1.5 text-center tabnum" inputMode="numeric" value={s.currency?.rate || 300} onChange={(e) => setSettings({ currency: { ...s.currency, rate: num(e.target.value) || 1 } })} /></Row>
          <Row label="Loyalty points" hint="The same points the POS gives at the counter."><Toggle on={s.loyalty.enabled} onChange={(v) => setSettings({ loyalty: { ...s.loyalty, enabled: v } })} label="Loyalty points" /></Row>
          <Row label="One point for every"><span className="flex items-center gap-2">Rs<input aria-label="Rupees per point" className="field w-20 py-1.5 text-center tabnum" inputMode="numeric" value={s.loyalty.rsPerPoint} onChange={(e) => setSettings({ loyalty: { ...s.loyalty, rsPerPoint: Math.max(1, num(e.target.value)) } })} />spent</span></Row>
        </Card>
        <Card title="Delivery">
          {zone('A', 'Colombo district')}{zone('B', 'Gampaha and Kalutara')}{zone('C', 'Rest of the island')}
          <Row label="Free delivery for bags over"><span className="flex items-center gap-2">Rs<input aria-label="Free delivery threshold" className="field w-24 py-1.5 text-center tabnum" inputMode="numeric" value={d.freeOver} onChange={(e) => setD({ freeOver: num(e.target.value) })} /></span></Row>
          <Row label="Let customers collect at the shop"><Toggle on={d.pickup} onChange={(v) => setD({ pickup: v })} label="Collect at the shop" /></Row>
        </Card>
        <Card title="Ways to pay">
          <Row label="Cash on delivery"><Toggle on={s.payments.cod} onChange={(v) => setSettings({ payments: { ...s.payments, cod: v } })} label="Cash on delivery" /></Row>
          <Row label="Bank transfer with a slip" hint="The customer uploads the slip; you approve it in Orders."><Toggle on={s.payments.bank} onChange={(v) => setSettings({ payments: { ...s.payments, bank: v } })} label="Bank transfer" /></Row>
          <Row label="Card payments" hint="Shows the card option at checkout. Taking real card payments needs a gateway account (PayHere, a bank IPG or similar), connected in the build phase."><Toggle on={s.payments.card} onChange={(v) => setSettings({ payments: { ...s.payments, card: v } })} label="Card payments" /></Row>
          <p className="mb-2 mt-4 text-[13px] font-semibold">Bank accounts shown at checkout</p>
          <ul className="grid gap-2">{s.banks.map((b, i) => { const up = (k) => (e) => setSettings({ banks: s.banks.map((x, j) => (j === i ? { ...x, [k]: e.target.value } : x)) }); return (
            <li key={b.id} className="grid grid-cols-2 gap-2 border border-line p-2.5"><input aria-label="Bank" className="field py-1.5" value={b.bank} onChange={up('bank')} placeholder="Bank" /><input aria-label="Branch" className="field py-1.5" value={b.branch} onChange={up('branch')} placeholder="Branch" /><input aria-label="Account name" className="field py-1.5" value={b.holder} onChange={up('holder')} placeholder="Account name" /><span className="flex gap-2"><input aria-label="Account number" className="field py-1.5 tabnum" value={b.account} onChange={up('account')} placeholder="Account number" />{s.banks.length > 1 && <button onClick={() => setSettings({ banks: s.banks.filter((_, j) => j !== i) })} aria-label="Remove account" className="grid w-9 shrink-0 place-items-center text-mute hover:text-alert"><Trash2 className="h-4 w-4" /></button>}</span></li>); })}</ul>
          <button className="btn-line mt-2 min-h-[38px] text-[14px]" onClick={() => setSettings({ banks: [...s.banks, { id: uid('b'), bank: '', branch: '', holder: s.shop.name, account: '' }] })}><Plus className="h-4 w-4" />Add an account</button>
        </Card>
        <Card title="Preview tools" className="xl:col-span-2">
          <Row label="Preview helpers" hint="Shows the “Preview guide” button and the practice bank slips. Switch off when the shop goes live."><Toggle on={s.demo} onChange={(v) => setSettings({ demo: v })} label="Preview helpers" /></Row>
          <div className="mt-3 flex flex-wrap gap-2"><button className="btn-line" onClick={() => { clearDemoOrders(); toast('Sample orders removed'); }}><Eraser className="h-4 w-4" />Remove the sample orders</button><button className="btn-line" onClick={() => { if (window.confirm('Put everything in this browser back to how the preview started?')) { resetDemo(); toast('Preview reset'); } }}><RotateCcw className="h-4 w-4" />Reset the whole preview</button></div>
          <p className="mt-3 text-[13px] text-mute">Everything in this preview is saved in this browser only. Another phone or computer starts with a fresh copy.</p>
        </Card>
      </div>
    </>
  );
}
