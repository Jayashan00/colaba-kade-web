'use client';
import { Suspense, useEffect, useMemo, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { X, Phone, MapPin, Printer, CheckCircle2, AlertTriangle, XCircle, Loader2, RefreshCw, ZoomIn, Truck, Store, Search, PackageCheck, Ban, Clock, StickyNote, ChevronRight } from 'lucide-react';
import { Drawer, Modal, Barcode, Brand } from '@/components/ui';
import { PageHead, StatusPill, PayBadge, CheckBadge, SlipChecks, Th, Td } from '@/components/admin/ui';
import { useStore, loadSlip } from '@/lib/store';
import { useNow } from '@/lib/hooks';
import { nextStep, NEXT_LABEL, STATUS, PAY_LABEL } from '@/lib/orders';
import { chime } from '@/lib/sound';
import { rs, cls, ago, dateTime, day, mmss, waLink } from '@/lib/format';

const TABS = [['todo', 'To confirm', (o) => o.status === 'awaiting'], ['pack', 'To pack', (o) => ['confirmed', 'packing'].includes(o.status)], ['ready', 'Ready', (o) => o.status === 'ready'], ['way', 'On the way', (o) => o.status === 'shipped'], ['done', 'Delivered', (o) => o.status === 'delivered'], ['problem', 'Rejected or cancelled', (o) => ['rejected', 'cancelled'].includes(o.status)], ['all', 'All', () => true]];
const REASONS = ['The amount on the slip is less than the order total.', 'We could not read the slip. Please send a clearer photo.', 'The money was sent to a different account.', 'This slip was already used for another order.'];

function SlipPanel({ order }) {
  const setSlipCheck = useStore((s) => s.setSlipCheck); const [img, setImg] = useState(null); const [zoom, setZoom] = useState(false); const [raw, setRaw] = useState(false);
  const check = order.payment.check;
  useEffect(() => { let on = true; loadSlip(order.id).then((d) => on && setImg(d || null)); return () => { on = false; }; }, [order.id, check?.at]);
  return (
    <div className="grid gap-4 sm:grid-cols-[150px_minmax(0,1fr)]">
      <button type="button" onClick={() => img && setZoom(true)} className="group relative block aspect-[3/4] w-full overflow-hidden border border-line bg-chalk" aria-label="Enlarge the slip">
        {img ? <img src={img} alt="Bank slip" className="h-full w-full object-cover object-top" /> : <span className="grid h-full place-items-center p-3 text-center text-[12px] text-mute">Slip picture is not on this device</span>}
        {img && <span className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-1.5 bg-ink/80 py-1.5 text-[12px] font-semibold text-paper"><ZoomIn className="h-3.5 w-3.5" />Enlarge</span>}
      </button>
      <div className="min-w-0">
        {!check || check.status === 'reading' ? <p className="flex items-center gap-2 bg-chalk p-3 text-[15px] font-semibold"><Loader2 className="h-4 w-4 animate-spin" />Reading the slip. The first one takes a few seconds.</p> : (
          <>
            <SlipChecks check={check} />
            <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px]"><button type="button" className="link flex items-center gap-1.5 font-semibold" onClick={() => setSlipCheck(order.id, null)}><RefreshCw className="h-3.5 w-3.5" />Read it again</button>{check.text && <button type="button" className="link" onClick={() => setRaw((r) => !r)}>{raw ? 'Hide' : 'Show'} what was read</button>}</p>
            {raw && <pre className="mt-2 max-h-40 overflow-auto whitespace-pre-wrap bg-chalk p-2 text-[12px] leading-snug">{check.text}</pre>}
          </>
        )}
        <p className="mt-3 text-[12px] text-mute">The slip reader only compares what is printed on the slip with the order. Check your bank account before sending high-value orders.</p>
      </div>
      <Modal open={zoom} onClose={() => setZoom(false)} label="Bank slip" wide><div className="bg-chalk p-3">{img && <img src={img} alt="Bank slip, full size" className="mx-auto max-h-[84vh]" />}</div></Modal>
    </div>
  );
}

const Sec = ({ title, children, right }) => <section className="border-b border-line px-5 py-4"><div className="mb-2.5 flex items-center justify-between"><h3 className="font-sans text-[13px] font-semibold tracking-normal text-mute">{title}</h3>{right}</div>{children}</section>;

function OrderPanel({ order, onClose }) {
  const s = useStore(); const now = useNow(1000); const products = s.products;
  const [rejecting, setRejecting] = useState(false); const [reason, setReason] = useState(REASONS[0]); const [cancelling, setCancelling] = useState(false);
  useEffect(() => { setRejecting(false); setCancelling(false); if (!order.adminSeen) s.markSeen(order.id); }, [order.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const waiting = order.status === 'awaiting', left = order.confirmBy - (now || Date.now()), bank = order.payment.method === 'bank';
  const next = nextStep(order); const c = order.customer; const closed = ['cancelled', 'rejected', 'delivered'].includes(order.status);
  return (
    <>
      <div className="flex shrink-0 items-start justify-between gap-3 border-b border-line px-5 py-4">
        <div><p className="flex flex-wrap items-center gap-2.5"><span className="display text-[30px] tabnum">{order.id}</span><StatusPill order={order} /></p><p className="mt-1 text-[13px] text-mute">Placed {dateTime(order.createdAt)} ({ago(order.createdAt, now || Date.now())})</p></div>
        <button onClick={onClose} aria-label="Close" className="grid h-10 w-10 place-items-center hover:bg-chalk"><X className="h-5 w-5" /></button>
      </div>
      <div className="flex-1 overflow-y-auto">
        {waiting && <div className={cls('flex items-center gap-3 px-5 py-3 text-[15px] font-semibold', left > 0 ? 'bg-tag text-tag-ink' : 'bg-alert text-white')}><Clock className="h-5 w-5" />{left > 0 ? <>The customer was promised an answer in <span className="tabnum">{mmss(left)}</span></> : <>Overdue by <span className="tabnum">{mmss(-left)}</span>. The customer is still waiting.</>}</div>}
        <Sec title="Customer">
          <p className="text-lg font-semibold">{c.name}</p>
          <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-[15px]"><a className="link flex items-center gap-1.5 tabnum" href={`tel:${c.phone}`}><Phone className="h-4 w-4" />{c.phone}</a><a className="link flex items-center gap-1.5" target="_blank" rel="noreferrer" href={waLink('94' + c.phone.slice(1), `Hello ${c.name.split(' ')[0]}, this is Kolamba Kade about your order ${order.id}.`)}><Brand name="whatsapp" className="h-4 w-4" />WhatsApp</a></p>
          <p className="mt-2 flex gap-2 text-[15px]">{order.method === 'pickup' ? <><Store className="mt-0.5 h-4 w-4 shrink-0" />Collecting at the shop</> : <><MapPin className="mt-0.5 h-4 w-4 shrink-0" />{[c.address, c.city, c.district].filter(Boolean).join(', ')}</>}</p>
          {c.note && <p className="mt-2 flex gap-2 bg-chalk p-2 text-[14px]"><StickyNote className="mt-0.5 h-4 w-4 shrink-0" />{c.note}</p>}
        </Sec>
        <Sec title={`Items (${order.items.reduce((a, i) => a + Math.ceil(i.qty), 0)})`}>
          <ul className="grid gap-2.5">{order.items.map((i) => { const v = products.find((p) => p.id === i.productId)?.variants.find((x) => x.id === i.variantId); return (
            <li key={i.variantId} className="flex items-center gap-3"><span className="studio block h-14 w-11 shrink-0"><img src={i.image} alt="" className="h-full w-full object-contain p-1" /></span><span className="min-w-0 flex-1"><span className="block truncate text-[15px] font-semibold">{i.name}</span><span className="block text-[13px] text-mute">{[i.color, i.size && `Size ${i.size}`].filter(Boolean).join(', ')} <span className="tabnum">· {i.sku}</span>{v && <span className={cls('ml-1', v.stock <= 1 && 'font-semibold text-alert')}> · {v.stock} left on the shelf</span>}</span></span><span className="text-right text-[15px] tabnum"><span className="block font-semibold">{i.qty}{i.unit === 'm' ? ' m' : ' ×'}</span><span className="text-[13px] text-mute">{rs(i.price * i.qty)}</span></span></li>); })}</ul>
          <dl className="mt-3 grid gap-1 border-t border-line pt-3 text-[14px]"><div className="flex justify-between"><dt>Items</dt><dd className="tabnum">{rs(order.subtotal)}</dd></div>{order.discount > 0 && <div className="flex justify-between"><dt>Code {order.coupon}</dt><dd className="tabnum">− {rs(order.discount)}</dd></div>}{order.giftUsed > 0 && <div className="flex justify-between"><dt>Gift voucher {order.giftCode}</dt><dd className="tabnum">− {rs(order.giftUsed)}</dd></div>}{order.pointsUsed > 0 && <div className="flex justify-between"><dt>{order.pointsUsed} reward points</dt><dd className="tabnum">− {rs(order.pointsUsed)}</dd></div>}<div className="flex justify-between"><dt>Delivery</dt><dd className="tabnum">{order.deliveryFee ? rs(order.deliveryFee) : 'Free'}</dd></div><div className="flex justify-between text-lg font-semibold"><dt>Total</dt><dd className="tabnum">{rs(order.total)}</dd></div></dl>
        </Sec>
        <Sec title="Payment" right={<span className="text-[13px] font-semibold">{PAY_LABEL[order.payment.method]}</span>}>
          {bank ? <SlipPanel order={order} /> : <p className="text-[15px]">{order.method === 'pickup' ? `Collect ${rs(order.total)} at the counter.` : `The courier collects ${rs(order.total)} in cash.`}{waiting && ' Call the customer first if the order is large or the address is unclear.'}</p>}
          {order.status === 'rejected' && order.payment.reason && <p className="mt-3 border-l-4 border-alert bg-alert/5 p-2.5 text-[14px]"><b>Sent to the customer:</b> {order.payment.reason}</p>}
        </Sec>
        {!waiting && !['rejected', 'cancelled'].includes(order.status) && (
          <Sec title={order.method === 'pickup' ? 'Collection' : 'Delivery'}>
            {order.method === 'pickup' ? <p className="text-[15px]">The customer collects at the shop and is told when it is ready.</p> : (
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block"><span className="label">Courier</span><input className="field py-2" value={order.courier} onChange={(e) => s.patchOrder(order.id, { courier: e.target.value })} /></label>
                <label className="block"><span className="label">Delivery number</span><input className="field py-2 tabnum" value={order.deliveryId} onChange={(e) => s.patchOrder(order.id, { deliveryId: e.target.value.toUpperCase() })} /></label>
                {order.eta && <p className="flex items-center gap-2 text-[15px] sm:col-span-2"><Truck className="h-4 w-4" />Customer was told: arriving <b>{day(order.eta.from)} to {day(order.eta.to)}</b></p>}
              </div>
            )}
          </Sec>
        )}
        <Sec title="History">
          <ol className="grid gap-1.5 text-[14px]">{order.timeline.map((t, i) => <li key={i} className="flex gap-3"><span className="w-[118px] shrink-0 text-mute tabnum">{dateTime(t.at)}</span><span><b>{t.status === 'placed' ? 'Order placed' : STATUS[t.status]?.label || t.status}</b>{t.note && <span className="text-mute"> · {t.note}</span>}</span></li>)}</ol>
        </Sec>
        {/* printed on the packing slip */}
        <div className="print-area hidden print:block">
          <div className="flex items-start justify-between border-b-2 border-black pb-3"><div><p style={{ fontSize: 26, fontWeight: 900 }}>කොළඹ කඩේ</p><p>Packing slip</p></div><div className="text-right"><p style={{ fontSize: 22, fontWeight: 800 }}>{order.id}</p><p>{dateTime(order.createdAt)}</p></div></div>
          <div className="grid grid-cols-2 gap-6 py-4"><div><p className="font-semibold">Send to</p><p>{c.name}</p><p>{order.method === 'pickup' ? 'Collecting at the shop' : [c.address, c.city, c.district].filter(Boolean).join(', ')}</p><p>{c.phone}</p>{c.note && <p>Note: {c.note}</p>}</div><div className="text-right">{order.deliveryId && <><p className="font-semibold">{order.courier} {order.deliveryId}</p><Barcode value={order.deliveryId} height={44} className="ml-auto h-14" /></>}<p className="mt-2 font-semibold">{order.payment.method === 'cod' ? `Collect ${rs(order.total)}` : 'Paid by bank transfer'}</p></div></div>
          <table className="w-full border-collapse text-left"><thead><tr className="border-y border-black"><th className="py-1.5">Item</th><th>Colour</th><th>Size</th><th>Code</th><th className="text-right">Qty</th><th className="w-12 text-right">Packed</th></tr></thead><tbody>{order.items.map((i) => <tr key={i.variantId} className="border-b border-gray-300"><td className="py-1.5">{i.name}</td><td>{i.color}</td><td>{i.size || 'One size'}</td><td>{i.sku}</td><td className="text-right">{i.qty}{i.unit === 'm' ? ' m' : ''}</td><td className="text-right">☐</td></tr>)}</tbody></table>
        </div>
      </div>
      {/* actions */}
      <div className="shrink-0 border-t border-line bg-paper px-5 py-4">
        {rejecting ? (
          <div><p className="mb-2 text-[15px] font-semibold">Tell the customer why</p><div className="grid gap-1.5">{REASONS.map((r) => <label key={r} className="flex cursor-pointer items-start gap-2 text-[14px]"><input type="radio" name="why" className="mt-1" checked={reason === r} onChange={() => setReason(r)} />{r}</label>)}</div><div className="mt-3 flex gap-2"><button className="btn bg-alert text-white hover:bg-ink" onClick={() => { s.rejectPayment(order.id, reason); s.toast('Slip rejected. The customer can send a new one.'); setRejecting(false); }}>Reject and tell the customer</button><button className="btn-ghost" onClick={() => setRejecting(false)}>Back</button></div></div>
        ) : cancelling ? (
          <div><p className="text-[15px] font-semibold">Cancel {order.id}?</p><p className="text-[14px] text-mute">The items go back on the shelf and the customer sees the order as cancelled.</p><div className="mt-3 flex gap-2"><button className="btn bg-alert text-white hover:bg-ink" onClick={() => { s.cancelOrder(order.id, 'Cancelled by the shop'); s.toast('Order cancelled'); setCancelling(false); }}>Yes, cancel it</button><button className="btn-ghost" onClick={() => setCancelling(false)}>Keep it</button></div></div>
        ) : (
          <div className="flex flex-wrap items-center gap-2">
            {waiting && <button className="btn bg-live text-white hover:bg-ink" onClick={() => { s.confirmOrder(order.id, bank ? 'Payment checked' : ''); chime('ok'); s.toast(`${order.id} confirmed. The customer has been told.`); }}><CheckCircle2 className="h-[18px] w-[18px]" />{bank ? 'Approve payment and confirm' : 'Confirm order'}</button>}
            {waiting && bank && <button className="btn-line" onClick={() => setRejecting(true)}><XCircle className="h-[18px] w-[18px]" />Reject slip</button>}
            {next && <button className="btn-ink" onClick={() => { s.advanceOrder(order.id, next); s.toast(`${order.id}: ${STATUS[next].label.toLowerCase()}`); }}><PackageCheck className="h-[18px] w-[18px]" />{order.method === 'pickup' && next === 'delivered' ? 'Mark as collected' : NEXT_LABEL[next]}</button>}
            {!waiting && !['rejected', 'cancelled'].includes(order.status) && <button className="btn-line" onClick={() => window.print()}><Printer className="h-[18px] w-[18px]" />Packing slip</button>}
            {!closed && <button className="btn-ghost ml-auto text-mute" onClick={() => setCancelling(true)}><Ban className="h-4 w-4" />Cancel order</button>}
          </div>
        )}
      </div>
    </>
  );
}

function Orders() {
  const orders = useStore((s) => s.orders); const sp = useSearchParams(); const router = useRouter(); const now = useNow(5000);
  const [tab, setTab] = useState('todo'); const [q, setQ] = useState('');
  const openId = sp.get('open'); const open = orders.find((o) => o.id === openId);
  const setOpen = (id) => router.replace(id ? `/admin/orders?open=${id}` : '/admin/orders', { scroll: false });
  const counts = useMemo(() => Object.fromEntries(TABS.map(([id, , f]) => [id, orders.filter(f).length])), [orders]);
  useEffect(() => { if (counts.todo === 0 && tab === 'todo' && !openId) setTab(counts.pack ? 'pack' : 'all'); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const list = useMemo(() => { const t = q.trim().toLowerCase(); const f = TABS.find((x) => x[0] === tab)[2]; return orders.filter((o) => (t ? [o.id, o.customer.name, o.customer.phone, o.deliveryId].join(' ').toLowerCase().includes(t) : f(o))).sort((a, b) => (tab === 'todo' ? a.createdAt - b.createdAt : b.createdAt - a.createdAt)); }, [orders, tab, q]);
  return (
    <>
      <PageHead title="Orders" sub="New orders arrive here the moment they are placed. Confirm them, pack them, hand them to the courier.">
        <label className="relative"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-mute" /><input className="field w-[250px] py-2 pl-9" placeholder="Order number, name or mobile" value={q} onChange={(e) => setQ(e.target.value)} /></label>
      </PageHead>
      <div className="no-scrollbar flex gap-1 overflow-x-auto border-b border-line">{TABS.map(([id, label]) => <button key={id} onClick={() => { setTab(id); setQ(''); }} className={cls('flex shrink-0 items-center gap-2 px-3.5 py-2.5 text-[14px] font-semibold', tab === id && !q ? 'bg-ink text-paper' : 'hover:bg-paper')}>{label}<span className={cls('grid h-5 min-w-5 place-items-center rounded-full px-1.5 text-[11px] tabnum', id === 'todo' && counts[id] > 0 ? 'bg-tag text-tag-ink' : tab === id && !q ? 'bg-paper/20' : 'bg-line')}>{counts[id]}</span></button>)}</div>
      <div className="overflow-x-auto border border-t-0 border-line bg-paper">
        {list.length === 0 ? <p className="p-10 text-center text-mute">{q ? 'No order matches that search.' : 'Nothing here right now.'}</p> : (
          <table className="w-full min-w-[820px] border-collapse">
            <thead><tr className="border-b border-line"><Th>Order</Th><Th>Customer</Th><Th>Items</Th><Th className="text-right">Total</Th><Th>Payment</Th><Th>Status</Th><Th>Placed</Th><Th /></tr></thead>
            <tbody>{list.map((o) => { const left = o.confirmBy - (now || Date.now()); return (
              <tr key={o.id} onClick={() => setOpen(o.id)} className={cls('cursor-pointer border-b border-line last:border-b-0 hover:bg-chalk', openId === o.id && 'bg-chalk', !o.adminSeen && 'shadow-[inset_4px_0_0_rgb(var(--tag))]')}>
                <Td><span className="font-semibold tabnum">{o.id}</span></Td>
                <Td><span className="block text-[15px] font-semibold leading-tight">{o.customer.name}</span><span className="text-[13px] text-mute">{o.method === 'pickup' ? 'Collecting' : o.customer.district}</span></Td>
                <Td><span className="flex items-center gap-2"><span className="flex -space-x-2.5">{o.items.slice(0, 3).map((i) => <span key={i.variantId} className="studio block h-10 w-8 border border-paper"><img src={i.image} alt="" className="h-full w-full object-contain" /></span>)}</span><span className="text-[13px] text-mute tabnum">{o.items.reduce((a, i) => a + Math.ceil(i.qty), 0)}</span></span></Td>
                <Td className="text-right font-semibold tabnum">{rs(o.total)}</Td>
                <Td><PayBadge order={o} />{o.status === 'awaiting' && <span className="mt-0.5 block"><CheckBadge check={o.payment.check} /></span>}</Td>
                <Td><StatusPill order={o} /></Td>
                <Td><span className="block text-[13px] tabnum">{ago(o.createdAt, now || Date.now())}</span>{o.status === 'awaiting' && <span className={cls('text-[12px] font-semibold tabnum', left <= 0 ? 'text-alert' : 'text-mute')}>{left > 0 ? `${mmss(left)} to answer` : 'overdue'}</span>}</Td>
                <Td><ChevronRight className="h-4 w-4 text-mute" /></Td>
              </tr>); })}</tbody>
          </table>
        )}
      </div>
      <Drawer open={!!open} onClose={() => setOpen(null)} label="Order" width="max-w-[620px]">{open && <OrderPanel order={open} onClose={() => setOpen(null)} />}</Drawer>
    </>
  );
}
export default function OrdersPage() { return <Suspense fallback={<p className="text-mute">Loading orders…</p>}><Orders /></Suspense>; }
