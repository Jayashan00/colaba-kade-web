'use client';
import Link from 'next/link';
import { Suspense, useEffect, useRef, useState } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Clock, Printer, PackageSearch, Truck, Store, AlertTriangle, UserCheck, Phone, FlaskConical, ArrowUpRight, Award, XCircle } from 'lucide-react';
import SlipUpload, { BankDetails } from '@/components/SlipUpload';
import { Barcode, Brand, Empty, Field } from '@/components/ui';
import { useStore, useUser } from '@/lib/store';
import { useHydrated, useNow } from '@/lib/hooks';
import { STATUS, statusLabel, stepsFor, PAY_LABEL } from '@/lib/orders';
import { chime } from '@/lib/sound';
import { rs, cls, day, dayLong, dateTime, time, mmss, normPhone, waLink } from '@/lib/format';
import { DEMO_ADMIN } from '@/config/shop';

const HEAD = {
  awaiting: (o) => (o.payment.method === 'bank' ? ['We are checking your slip.', 'Someone at the shop is comparing it with your order right now.'] : ['We are confirming your order.', 'Someone at the shop is checking that every item is on the shelf.']),
  confirmed: () => ['Confirmed. We are on it.', 'Your items are set aside and will be packed next.'],
  packing: () => ['Your order is being packed.', 'Folded, checked against the bill, and wrapped.'],
  ready: (o) => (o.method === 'pickup' ? ['Ready to collect.', 'It is packed and waiting for you at the counter.'] : ['Packed and waiting for the courier.', 'The courier collects from the shop every working day.']),
  shipped: () => ['On its way to you.', 'The courier will call before they arrive.'],
  delivered: (o) => (o.method === 'pickup' ? ['Collected. Thank you.', 'We hope it fits just right.'] : ['Delivered.', 'We hope it fits just right.']),
  rejected: () => ['We could not match your payment.', 'Nothing has been sent. Send a new slip below and we will look again.'],
  cancelled: () => ['This order was cancelled.', 'Nothing will be sent and nothing is owed.'],
};
const STEP_TEXT = { awaiting: 'Order placed', confirmed: 'Confirmed by the shop', packing: 'Packing', ready: 'Packed', shipped: 'With the courier', delivered: 'Delivered' };

function Ring({ left, total, late }) {
  const r = 54, c = 2 * Math.PI * r, t = Math.max(0, Math.min(1, left / total));
  return (
    <div className="relative h-[148px] w-[148px] shrink-0">
      <svg viewBox="0 0 128 128" className="h-full w-full -rotate-90"><circle cx="64" cy="64" r={r} fill="none" stroke="currentColor" strokeOpacity=".22" strokeWidth="8" /><circle cx="64" cy="64" r={r} fill="none" stroke="currentColor" strokeWidth="8" strokeDasharray={c} strokeDashoffset={c * (1 - t)} style={{ transition: 'stroke-dashoffset 1s linear' }} /></svg>
      <div className="absolute inset-0 grid place-items-center text-center"><div><p className="text-[34px] font-bold leading-none tabnum">{late ? <Clock className="mx-auto h-8 w-8" /> : mmss(left)}</p><p className="mt-1 text-[12px] font-semibold opacity-75">{late ? 'still checking' : 'or less'}</p></div></div>
    </div>
  );
}
function Timeline({ order }) {
  const steps = stepsFor(order); const at = (s) => (s === 'awaiting' ? order.createdAt : [...order.timeline].reverse().find((t) => t.status === s)?.at);
  const cur = steps.indexOf(order.status); const dead = cur < 0;
  return (
    <ol className="grid gap-0">
      {steps.map((s, i) => { const done = !dead && i < cur || (!dead && i === cur && s !== 'awaiting') || (s === 'awaiting'); const now = !dead && ((i === cur + 1 && order.status !== 'delivered') || (order.status === 'awaiting' && i === 1)); const label = s === 'ready' && order.method === 'pickup' ? 'Ready to collect' : s === 'delivered' && order.method === 'pickup' ? 'Collected' : STEP_TEXT[s]; return (
        <li key={s} className="relative flex gap-4 pb-6 last:pb-0">
          {i < steps.length - 1 && <span className={cls('absolute left-[13px] top-7 h-[calc(100%-28px)] w-0.5', done && !dead && i < cur ? 'bg-ink' : 'bg-line')} />}
          <span className={cls('relative z-[1] grid h-7 w-7 shrink-0 place-items-center rounded-full border-2', done ? 'border-ink bg-ink text-paper' : now ? 'border-ink bg-paper' : 'border-line bg-paper')}>{done ? <Check className="h-4 w-4" strokeWidth={3} /> : now ? <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-ink" /> : null}</span>
          <span className={cls('pt-0.5', !done && !now && 'text-mute')}><span className="block font-semibold leading-tight">{label}</span>{at(s) && done ? <span className="text-[13px] text-mute">{dateTime(at(s))}</span> : now ? <span className="text-[13px] text-mute">{order.status === 'awaiting' ? 'Happening now' : 'Next'}</span> : null}</span>
        </li>); })}
    </ol>
  );
}

function View() {
  const { id } = useParams(); const sp = useSearchParams(); const hydrated = useHydrated(); const now = useNow(1000); const user = useUser();
  const order = useStore((s) => s.orders.find((o) => o.id === id)), mine = useStore((s) => s.myOrders), settings = useStore((s) => s.settings), resubmitSlip = useStore((s) => s.resubmitSlip), toast = useStore((s) => s.toast);
  const [unlocked, setUnlocked] = useState(false); const [phone, setPhone] = useState(''); const [gateErr, setGateErr] = useState(''); const [slip, setSlip] = useState(null); const [stamp, setStamp] = useState(false);
  useEffect(() => { try { setUnlocked(JSON.parse(sessionStorage.getItem('kk-unlocked') || '[]').includes(id)); } catch { /* private mode */ } }, [id]);
  const prev = useRef(null);
  useEffect(() => { if (!order) return; if (prev.current === 'awaiting' && order.status === 'confirmed') { setStamp(true); chime('ok'); } prev.current = order.status; }, [order?.status]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!hydrated) return <div className="wrap py-24 text-mute">Finding your order…</div>;
  if (!order) return <div className="wrap"><Empty icon={PackageSearch} title={`No order called ${id}`}>Check the number on your confirmation, or <Link href="/track" className="link font-semibold text-ink">look it up with your mobile number</Link>.</Empty></div>;
  const allowed = mine.includes(id) || unlocked || (user && (order.userId === user.id || order.customer.phone === user.phone));
  if (!allowed) return (
    <div className="wrap max-w-lg py-16">
      <h1 className="display text-[30px] sm:text-[36px]">Order {order.id}</h1>
      <p className="mt-3 text-mute">To keep your details private, enter the mobile number this order was placed with.</p>
      <form className="mt-6 grid gap-4" onSubmit={(e) => { e.preventDefault(); if (normPhone(phone) === order.customer.phone) { try { sessionStorage.setItem('kk-unlocked', JSON.stringify([id])); } catch { /* ignore */ } setUnlocked(true); } else setGateErr('That number does not match this order.'); }}>
        <Field label="Mobile number" error={gateErr}><input className="field" inputMode="tel" value={phone} onChange={(e) => { setPhone(e.target.value); setGateErr(''); }} placeholder="077 123 4567" /></Field>
        <button className="btn-ink">Show my order</button>
      </form>
    </div>
  );

  const [h1, sub] = (HEAD[order.status] || HEAD.awaiting)(order);
  const waiting = order.status === 'awaiting', span = settings.confirmMinutes * 60000, left = now ? order.confirmBy - now : span, late = waiting && left <= 0;
  const live = !['rejected', 'cancelled'].includes(order.status);
  return (
    <div className="wrap pb-10 pt-8 lg:pt-12">
      <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[15px]"><span className="font-semibold tabnum">Order {order.id}</span><span className="text-mute">{dateTime(order.createdAt)}</span>{sp.get('account') === '1' && <span className="flex items-center gap-1.5 bg-chalk px-2 py-0.5 text-[13px] font-semibold"><UserCheck className="h-4 w-4" />Your account is ready. Sign in next time with {order.customer.phone}.</span>}</p>
      <section className={cls('relative mt-4 overflow-hidden border border-line', waiting ? 'bg-tag text-tag-ink' : order.status === 'rejected' ? 'bg-paper' : 'bg-chalk')}>
        <div className="flex flex-wrap items-center gap-x-10 gap-y-6 p-6 sm:p-10">
          {waiting && <Ring left={left} total={span} late={late} />}
          <div className="min-w-[260px] flex-1">
            <h1 className="display text-[26px] sm:text-[32px]">{h1}</h1>
            <p className="mt-3 max-w-[52ch] text-lg opacity-80">{late ? `This is taking longer than usual. If we need anything we will call you on ${order.customer.phone}.` : sub}</p>
            {waiting && !late && <p className="mt-2 text-[15px] opacity-80">Keep this page open and it will update by itself, or come back later with your order number.</p>}
            {order.status === 'rejected' && order.payment.reason && <p className="mt-4 flex items-start gap-2 border-l-4 border-alert bg-alert/5 p-3 font-semibold"><AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-alert" />The shop says: {order.payment.reason}</p>}
            {order.status === 'cancelled' && order.timeline.at(-1)?.note && <p className="mt-4 flex items-start gap-2 font-semibold"><XCircle className="mt-0.5 h-5 w-5 shrink-0" />{order.timeline.at(-1).note}</p>}
            {order.gifts?.length > 0 && <div className="mt-5 rounded-xl border-2 border-dashed border-current p-4"><p className="text-[13px] font-bold uppercase tracking-[.12em]">Your gift voucher{order.gifts.length > 1 ? 's' : ''}</p>{order.gifts.map((g) => <p key={g.code} className="mt-2 flex flex-wrap items-baseline gap-x-3"><span className="text-[22px] font-extrabold tracking-[.1em]">{g.code}</span><span className="tabnum">{rs(g.amount)}</span></p>)}<p className="mt-2 text-[14px] opacity-80">Send the code to the person you are giving it to. They type it at checkout, and it can be used in parts.</p></div>}
            {order.items.some((i) => i.gift) && !order.gifts?.length && order.status === 'awaiting' && <p className="mt-4 text-[15px] opacity-80">Your voucher code will show here as soon as the shop confirms the payment.</p>}
            {order.status === 'delivered' && order.points > 0 && <p className="mt-4 flex items-center gap-2 font-semibold"><Award className="h-5 w-5" />{order.points} loyalty points added to your account.</p>}
          </div>
          {live && !waiting && (
            <div className="flex flex-col items-center gap-3">
              <motion.div key={stamp ? 'new' : 'old'} initial={stamp ? { scale: 2.6, rotate: -18, opacity: 0 } : false} animate={{ scale: 1, rotate: -7, opacity: 1 }} transition={{ type: 'spring', stiffness: 320, damping: 16 }} className="-rotate-[7deg] border-[5px] border-live px-5 py-2 text-[34px] font-bold uppercase leading-none tracking-wide text-live">{order.status === 'delivered' ? (order.method === 'pickup' ? 'Collected' : 'Delivered') : 'Confirmed'}</motion.div>
            </div>
          )}
        </div>
        {order.eta && live && order.status !== 'delivered' && (
          <div className="flex flex-wrap items-center gap-x-10 gap-y-4 border-t border-line bg-paper px-6 py-5 sm:px-10">
            <div><p className="text-[13px] text-mute">Arriving</p><p className="text-[18px] font-semibold">{day(order.eta.from)} to {day(order.eta.to)}</p></div>
            <div><p className="text-[13px] text-mute">Delivery number</p><p className="text-[18px] font-semibold tabnum">{order.deliveryId}</p></div>
            <div><p className="text-[13px] text-mute">Courier</p><p className="text-[18px] font-semibold">{order.courier}</p></div>
            <Barcode value={order.deliveryId} height={40} className="ml-auto hidden h-12 sm:block" />
          </div>
        )}
        {order.method === 'pickup' && live && !waiting && order.status !== 'delivered' && <div className="flex items-center gap-3 border-t border-line bg-paper px-6 py-5 sm:px-10"><Store className="h-5 w-5" /><p>Collect from <b>{settings.shop.address.join(', ')}</b>. {settings.shop.hours}. Bring this order number.</p></div>}
      </section>

      {settings.demo && waiting && <p className="mt-3 flex flex-wrap items-center gap-2 border border-dashed border-ink p-3 text-[14px]"><FlaskConical className="h-4 w-4 shrink-0" /><span>Preview tip: play the shop. Open the <Link href="/admin" target="_blank" className="link inline-flex items-center gap-1 font-semibold">admin panel in a new tab<ArrowUpRight className="h-3.5 w-3.5" /></Link> ({DEMO_ADMIN.email} / {DEMO_ADMIN.password}), confirm this order, and watch this page change.</span></p>}

      {order.status === 'rejected' && (
        <section className="mt-6 grid gap-5 border border-line p-5 sm:p-7 lg:grid-cols-2">
          <div><h2 className="text-[20px] font-semibold">Send a new slip</h2><p className="mt-1 text-mute">Check the amount and the account number, then upload the slip again.</p><div className="mt-4"><BankDetails total={order.total} /></div></div>
          <div className="grid content-start gap-4"><SlipUpload total={order.total} name={order.customer.name} value={slip} onChange={setSlip} /><button className="btn-ink" disabled={!slip} onClick={async () => { await resubmitSlip(order.id, slip); setSlip(null); toast('New slip sent to the shop'); }}>Send it to the shop</button></div>
        </section>
      )}

      <div className="mt-8 grid grid-cols-1 gap-x-14 gap-y-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
        <section>
          <h2 className="text-[20px] font-semibold">Where it is</h2>
          <div className="mt-5"><Timeline order={order} /></div>
          <div className="mt-8 flex flex-wrap gap-3">
            <a className="btn-line" href={waLink(settings.shop.whatsapp, `Hello, this is about order ${order.id}.`)} target="_blank" rel="noreferrer"><Brand name="whatsapp" className="h-[18px] w-[18px]" />Message the shop</a>
            <a className="btn-ghost border border-line" href={`tel:${settings.shop.phone.replace(/\s/g, '')}`}><Phone className="h-4 w-4" />{settings.shop.phone}</a>
          </div>
        </section>
        <section className="print-area">
          <div className="border border-line">
            <div className="flex items-center justify-between gap-4 border-b border-line px-5 py-4"><div><p className="font-si text-lg font-bold leading-none">කොළඹ කඩේ</p><p className="mt-1 text-[13px] text-mute">Order {order.id}, {dayLong(order.createdAt)}, {time(order.createdAt)}</p></div><button type="button" onClick={() => window.print()} className="btn-ghost min-h-0 py-2 text-[13px] print:hidden"><Printer className="h-4 w-4" />Print</button></div>
            <ul className="divide-y divide-dashed divide-line px-5">
              {order.items.map((i) => <li key={i.variantId} className="flex items-center gap-3 py-3"><span className="studio block h-16 w-[52px] shrink-0"><img src={i.image} alt="" className="h-full w-full object-contain p-1" /></span><span className="min-w-0 flex-1"><span className="block truncate font-semibold">{i.name}</span><span className="block text-[13px] text-mute">{[i.color, i.size && `Size ${i.size}`, `${i.qty}${i.unit === 'm' ? ' m' : ' × ' + rs(i.price)}`].filter(Boolean).join(', ')}</span></span><span className="font-semibold tabnum">{rs(i.price * i.qty)}</span></li>)}
            </ul>
            <dl className="grid gap-1.5 border-t border-dashed border-ink px-5 py-4 text-[15px]">
              <div className="flex justify-between"><dt>Items</dt><dd className="tabnum">{rs(order.subtotal)}</dd></div>
              {order.discount > 0 && <div className="flex justify-between"><dt>Code {order.coupon}</dt><dd className="tabnum">− {rs(order.discount)}</dd></div>}
              {order.giftUsed > 0 && <div className="flex justify-between"><dt>Gift voucher {order.giftCode}</dt><dd className="tabnum">− {rs(order.giftUsed)}</dd></div>}
              {order.pointsUsed > 0 && <div className="flex justify-between"><dt>{order.pointsUsed} reward points</dt><dd className="tabnum">− {rs(order.pointsUsed)}</dd></div>}
              <div className="flex justify-between"><dt>{order.method === 'pickup' ? 'Collect at the shop' : 'Delivery'}</dt><dd className="tabnum">{order.deliveryFee ? rs(order.deliveryFee) : 'Free'}</dd></div>
              <div className="mt-1 flex items-baseline justify-between border-t border-line pt-2.5"><dt className="text-lg font-semibold">Total</dt><dd className="text-[30px] font-bold leading-none tabnum">{rs(order.total)}</dd></div>
            </dl>
            <div className="grid gap-4 border-t border-dashed border-ink px-5 py-4 text-[15px] sm:grid-cols-2">
              <div><p className="text-[13px] text-mute">Paying by</p><p className="font-semibold">{PAY_LABEL[order.payment.method]}</p><p className="text-[13px] text-mute">{{ review: 'Slip is being checked', verified: 'Payment received', cod: order.method === 'pickup' ? 'Pay at the counter' : 'Pay the courier in cash', paid: 'Paid', rejected: 'Slip not accepted' }[order.payment.state]}</p></div>
              <div><p className="text-[13px] text-mute">{order.method === 'pickup' ? 'Collecting' : 'Delivering to'}</p><p className="font-semibold">{order.customer.name}</p><p className="text-[13px] text-mute">{order.method === 'pickup' ? 'At the shop counter' : [order.customer.address, order.customer.city, order.customer.district].filter(Boolean).join(', ')}<br />{order.customer.phone}</p></div>
            </div>
            <div className="flex items-end justify-between gap-4 border-t border-line px-5 py-4"><Barcode value={order.id} height={38} className="h-11" /><p className="text-right text-[12px] text-mute">Exchange within 7 days with this order number.<br />Thank you. Please come again.</p></div>
          </div>
        </section>
      </div>
    </div>
  );
}
export default function OrderPage() { return <Suspense fallback={<div className="wrap py-24 text-mute">Finding your order…</div>}><View /></Suspense>; }
