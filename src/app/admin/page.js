'use client';
import Link from 'next/link';
import { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { ChevronRight, Clock, PackageOpen, Truck, Wallet, TriangleAlert, Store } from 'lucide-react';
import { PageHead, Card, StatusPill, PayBadge, CheckBadge } from '@/components/admin/ui';
import { LiveDot } from '@/components/ui';
import { useStore } from '@/lib/store';
import { useNow, useSeason } from '@/lib/hooks';
import { rs, cls, ago, mmss, dayLong, time } from '@/lib/format';

const good = (o) => !['cancelled', 'rejected'].includes(o.status);
export default function Dashboard() {
  const orders = useStore((s) => s.orders), products = useStore((s) => s.products), posLog = useStore((s) => s.posLog); const now = useNow(1000); const season = useSeason();
  const t = now || Date.now();
  const d = useMemo(() => {
    const start = new Date(t); start.setHours(0, 0, 0, 0);
    const today = orders.filter((o) => o.createdAt >= start.getTime() && good(o));
    const waiting = orders.filter((o) => o.status === 'awaiting').sort((a, b) => a.createdAt - b.createdAt);
    const days = Array.from({ length: 14 }, (_, i) => { const a = new Date(start); a.setDate(a.getDate() - (13 - i)); const b = a.getTime() + 864e5; const list = orders.filter((o) => o.createdAt >= a.getTime() && o.createdAt < b && good(o)); return { day: a.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }), sales: list.reduce((x, o) => x + o.total, 0), orders: list.length }; });
    const sold = {}; orders.filter((o) => good(o) && o.createdAt > t - 14 * 864e5).forEach((o) => o.items.forEach((i) => { sold[i.productId] = (sold[i.productId] || 0) + Math.ceil(i.qty); }));
    const best = Object.entries(sold).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([id, n]) => ({ p: products.find((p) => p.id === id), n })).filter((x) => x.p);
    const low = []; products.forEach((p) => p.published && p.unit === 'pcs' && p.variants.forEach((v) => { if (v.stock <= 2) low.push({ p, v }); }));
    const fort = orders.filter((o) => good(o) && o.createdAt > t - 14 * 864e5); const bank = fort.filter((o) => o.payment.method === 'bank').length;
    return { today, waiting, days, best, low, toPack: orders.filter((o) => ['confirmed', 'packing'].includes(o.status)).length, out: orders.filter((o) => ['ready', 'shipped'].includes(o.status)).length, bankPct: fort.length ? Math.round((bank / fort.length) * 100) : 0, fortN: fort.length };
  }, [orders, products, Math.floor(t / 30000)]); // eslint-disable-line react-hooks/exhaustive-deps
  const Stat = ({ icon: I, label, value, note, href, hot }) => <Link href={href} className={cls('group block border p-4 transition-colors', hot ? 'border-ink bg-tag text-tag-ink' : 'border-line bg-paper hover:border-ink')}><p className="flex items-center justify-between text-[13px] font-semibold"><span className="flex items-center gap-2"><I className="h-4 w-4" />{label}</span><ChevronRight className="h-4 w-4 opacity-40 group-hover:opacity-100" /></p><p className={cls('mt-2 whitespace-nowrap font-bold leading-none tabnum', String(value).length > 5 ? 'text-[30px] leading-[40px]' : 'text-[40px]')}>{value}</p><p className={cls('mt-1.5 text-[13px]', hot ? 'font-semibold' : 'text-mute')}>{note}</p></Link>;
  const oldest = d.waiting[0];
  return (
    <>
      <PageHead title="Today at the Kade" sub={`${dayLong(t)}${season ? `. The shop is dressed for ${season.name}.` : '.'}`} />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <Stat icon={Clock} label="Waiting for you" value={d.waiting.length} hot={d.waiting.length > 0} href="/admin/orders" note={oldest ? (oldest.confirmBy > t ? `Oldest: ${mmss(oldest.confirmBy - t)} left to answer` : `Oldest is ${mmss(t - oldest.confirmBy)} overdue`) : 'Nothing to confirm'} />
        <Stat icon={PackageOpen} label="To pack" value={d.toPack} href="/admin/orders" note="Confirmed, not yet packed" />
        <Stat icon={Truck} label="Ready or on the way" value={d.out} href="/admin/orders" note="Packed or with the courier" />
        <Stat icon={Wallet} label="Web sales today" value={rs(d.today.reduce((a, o) => a + o.total, 0))} href="/admin/orders" note={`${d.today.length} ${d.today.length === 1 ? 'order' : 'orders'} so far`} />
        <Stat icon={TriangleAlert} label="Running low" value={d.low.length} href="/admin/pos" note="Sizes with 2 or fewer left" />
      </div>
      <div className="mt-3 grid gap-3 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <Card title="Web sales, last 14 days">
          <div className="h-[260px]"><ResponsiveContainer width="100%" height="100%"><BarChart data={d.days} margin={{ top: 8, right: 4, left: 0, bottom: 0 }}><CartesianGrid vertical={false} stroke="#E3E3DE" /><XAxis dataKey="day" tick={{ fontSize: 11, fill: '#6C6C67' }} tickLine={false} axisLine={{ stroke: '#000' }} interval={1} /><YAxis tick={{ fontSize: 11, fill: '#6C6C67' }} tickLine={false} axisLine={false} width={44} tickFormatter={(v) => (v >= 1000 ? `${Math.round(v / 1000)}k` : v)} /><Tooltip cursor={{ fill: '#F3F3F0' }} contentStyle={{ border: '1px solid #000', borderRadius: 0, fontSize: 13 }} formatter={(v, n) => (n === 'sales' ? [rs(v), 'Sales'] : [v, 'Orders'])} /><Bar dataKey="sales" fill="#000" maxBarSize={30} /></BarChart></ResponsiveContainer></div>
          <p className="mt-2 text-[13px] text-mute">{d.fortN} orders in the fortnight. {d.bankPct}% paid by bank slip, {100 - d.bankPct}% cash on delivery.</p>
        </Card>
        <Card title="Waiting for you" pad={false} action={<Link href="/admin/orders" className="link text-[13px] font-semibold">All orders</Link>}>
          {d.waiting.length === 0 ? <p className="p-6 text-center text-mute">All caught up. New orders ring the bell.</p> : <ul className="divide-y divide-line">{d.waiting.slice(0, 5).map((o) => <li key={o.id}><Link href={`/admin/orders?open=${o.id}`} className="flex items-center gap-3 px-4 py-3 hover:bg-chalk"><div className="min-w-0 flex-1"><p className="flex items-center gap-2"><span className="font-semibold tabnum">{o.id}</span><span className="font-semibold tabnum">{rs(o.total)}</span></p><p className="truncate text-[13px] text-mute">{o.customer.name}, {ago(o.createdAt, t)}</p><p className="mt-1 flex flex-wrap gap-2"><PayBadge order={o} /><CheckBadge check={o.payment.check} /></p></div><span className={cls('text-[13px] font-semibold tabnum', o.confirmBy <= t && 'text-alert')}>{o.confirmBy > t ? mmss(o.confirmBy - t) : 'overdue'}</span><ChevronRight className="h-4 w-4 text-mute" /></Link></li>)}</ul>}
        </Card>
      </div>
      <div className="mt-3 grid gap-3 lg:grid-cols-3">
        <Card title="Selling best on the web" pad={false}>
          <ul className="divide-y divide-line">{d.best.map(({ p, n }, i) => <li key={p.id} className="flex items-center gap-3 px-4 py-2.5"><span className="w-4 text-[13px] font-semibold text-mute tabnum">{i + 1}</span><span className="studio block h-12 w-10 shrink-0"><img src={p.colors[0].front} alt="" className="h-full w-full object-contain p-0.5" /></span><span className="min-w-0 flex-1 truncate text-[15px] font-semibold">{p.name}</span><span className="text-[13px] text-mute tabnum">{n} sold</span></li>)}</ul>
        </Card>
        <Card title="At the shop counter" pad={false} action={<span className="flex items-center gap-2 text-[12px] font-semibold"><LiveDot />live</span>}>
          {posLog.length === 0 ? <p className="p-6 text-center text-mute">Counter sales appear here as they happen.</p> : <ul className="divide-y divide-line">{posLog.slice(0, 6).map((e) => <li key={e.id} className="flex items-center gap-3 px-4 py-2.5"><Store className="h-4 w-4 shrink-0 text-mute" /><span className="min-w-0 flex-1"><span className="block truncate text-[14px] font-semibold">{e.text}</span><span className="text-[12px] text-mute tabnum">{e.kind === 'sale' ? `Sold 1, bill ${e.bill}` : `Received ${e.qty}, ${e.bill}`} · {time(e.at)}</span></span><span className={cls('text-[13px] font-semibold tabnum', e.left <= 2 && 'text-alert')}>{e.left} left</span></li>)}</ul>}
        </Card>
        <Card title="Running low" pad={false} action={<Link href="/admin/products" className="link text-[13px] font-semibold">Stock</Link>}>
          <ul className="max-h-[330px] divide-y divide-line overflow-y-auto">{d.low.slice(0, 12).map(({ p, v }) => <li key={v.id} className="flex items-center gap-3 px-4 py-2.5"><span className="min-w-0 flex-1"><span className="block truncate text-[14px] font-semibold">{p.name}</span><span className="text-[12px] text-mute">{[v.color, v.size].filter(Boolean).join(', ')}</span></span><span className={cls('px-2 py-0.5 text-[12px] font-semibold tabnum', v.stock === 0 ? 'bg-alert text-white' : 'bg-tag text-tag-ink')}>{v.stock === 0 ? 'Sold out' : `${v.stock} left`}</span></li>)}</ul>
        </Card>
      </div>
    </>
  );
}
