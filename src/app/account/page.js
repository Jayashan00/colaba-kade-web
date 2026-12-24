'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { User, Package, Ruler, Award, LogOut, ChevronRight, Heart } from 'lucide-react';
import { Field } from '@/components/ui';
import { useStore, useUser } from '@/lib/store';
import { useHydrated } from '@/lib/hooks';
import { statusLabel, STATUS } from '@/lib/orders';
import { estimate } from '@/lib/sizing';
import { DISTRICTS } from '@/lib/districts';
import { rs, cls, day } from '@/lib/format';

const tone = { tag: 'bg-tag text-tag-ink', ink: 'bg-ink text-paper', live: 'bg-live text-white', alert: 'bg-alert text-white', mute: 'bg-chalk text-mute' };
export default function AccountPage() {
  const user = useUser(); const hydrated = useHydrated();
  const orders = useStore((s) => s.orders), mine = useStore((s) => s.myOrders), openAuth = useStore((s) => s.openAuth), logout = useStore((s) => s.logout), updateUser = useStore((s) => s.updateUser), fit = useStore((s) => s.fit), setFit = useStore((s) => s.setFit), toast = useStore((s) => s.toast), settings = useStore((s) => s.settings);
  const [tab, setTab] = useState('orders'); const [d, setD] = useState(null);
  useEffect(() => { if (user) setD({ name: user.name, email: user.email || '', address: user.address?.address || '', city: user.address?.city || '', district: user.address?.district || 'Colombo' }); }, [user?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!hydrated) return <div className="wrap py-24 text-mute">Opening your account…</div>;
  const list = orders.filter((o) => (user && (o.userId === user.id || o.customer.phone === user.phone)) || (!user && mine.includes(o.id)));
  const Orders = () => list.length === 0 ? <p className="py-10 text-mute">No orders yet. <Link href="/shop" className="link font-semibold text-ink">Find something you like</Link>.</p> : (
    <ul className="divide-y divide-line border-y border-line">
      {list.map((o) => (
        <li key={o.id}><Link href={`/order/${o.id}`} className="group flex items-center gap-4 py-4">
          <span className="flex -space-x-4">{o.items.slice(0, 3).map((i) => <span key={i.variantId} className="studio block h-16 w-[52px] border border-paper"><img src={i.image} alt="" className="h-full w-full object-contain p-1" /></span>)}</span>
          <span className="min-w-0 flex-1"><span className="flex flex-wrap items-center gap-x-3 gap-y-1"><span className="font-semibold tabnum group-hover:underline">{o.id}</span><span className={cls('px-2 py-0.5 text-[12px] font-semibold', tone[STATUS[o.status]?.tone])}>{statusLabel(o)}</span></span><span className="block text-[13px] text-mute">{day(o.createdAt)}, {o.items.length} {o.items.length === 1 ? 'item' : 'items'}{o.eta && !['delivered', 'cancelled', 'rejected'].includes(o.status) ? `, arriving ${day(o.eta.from)} to ${day(o.eta.to)}` : ''}</span></span>
          <span className="font-semibold tabnum">{rs(o.total)}</span><ChevronRight className="h-4 w-4 text-mute" />
        </Link></li>
      ))}
    </ul>
  );
  if (!user) return (
    <div className="wrap pb-10 pt-10 lg:pt-16">
      <div className="grid gap-10 lg:grid-cols-2">
        <div><User className="h-9 w-9" strokeWidth={1.5} /><h1 className="display mt-4 text-[26px] sm:text-[32px]">Your account</h1><p className="mt-4 max-w-[44ch] text-lg text-mute">Sign in with the mobile number you ordered with to follow your orders, keep your sizes and see your loyalty points.</p><div className="mt-7 flex flex-wrap gap-3"><button className="btn-ink" onClick={() => openAuth('in')}>Sign in</button><button className="btn-line" onClick={() => openAuth('up')}>Create an account</button></div></div>
        {list.length > 0 && <div><h2 className="mb-3 text-[18px] font-semibold">Orders placed on this device</h2><Orders /></div>}
      </div>
    </div>
  );
  const tabs = [['orders', Package, 'Orders'], ['sizes', Ruler, 'My sizes'], ['details', User, 'Details']];
  const who = [['women', "Women's"], ['men', "Men's"], ['kids', "Child's"]];
  return (
    <div className="wrap pb-10 pt-8 lg:pt-12">
      <div className="flex flex-wrap items-end justify-between gap-6 border-b border-line pb-5">
        <div><h1 className="display text-[26px] sm:text-[32px]">Hello, {user.name.split(' ')[0]}</h1><p className="mt-2 text-mute tabnum">{user.phone}</p></div>
        {settings.loyalty.enabled && <div className="flex items-center gap-4 bg-tag px-5 py-3 text-tag-ink"><Award className="h-8 w-8" strokeWidth={1.6} /><div><p className="text-[30px] font-bold leading-none tabnum">{user.points || 0}</p><p className="text-[13px] font-semibold">loyalty points, good at the shop counter too</p></div></div>}
      </div>
      <div className="grid grid-cols-1 gap-x-12 gap-y-6 pt-6 lg:grid-cols-[220px_minmax(0,1fr)]">
        <nav className="flex gap-1 overflow-x-auto lg:flex-col" aria-label="Account sections">
          {tabs.map(([id, I, label]) => <button key={id} onClick={() => setTab(id)} aria-current={tab === id} className={cls('flex shrink-0 items-center gap-2.5 px-3.5 py-2.5 text-left font-semibold', tab === id ? 'bg-ink text-paper' : 'hover:bg-chalk')}><I className="h-4 w-4" />{label}</button>)}
          <Link href="/wishlist" className="flex shrink-0 items-center gap-2.5 px-3.5 py-2.5 font-semibold hover:bg-chalk"><Heart className="h-4 w-4" />Saved</Link>
          <button onClick={() => { logout(); toast('Signed out'); }} className="flex shrink-0 items-center gap-2.5 px-3.5 py-2.5 text-left font-semibold text-mute hover:bg-chalk hover:text-ink"><LogOut className="h-4 w-4" />Sign out</button>
        </nav>
        <div>
          {tab === 'orders' && <Orders />}
          {tab === 'sizes' && (
            <div className="grid gap-5">
              <p className="max-w-[60ch] text-mute">Fill in what you know. The shop marks your size on every garment and in the fitting room. Height and weight are enough; a tape measure is better.</p>
              {who.map(([id, label]) => { const v = fit?.[id] || {}; const est = estimate({ ...v, who: id }); const set = (k, val) => setFit({ ...(fit || {}), [id]: { pref: 'regular', ...v, [k]: val.replace(/[^\d.]/g, '').slice(0, 5) } }); const inp = (k, lab, unit, ph) => <Field label={lab}><span className="relative block"><input className="field pr-11" inputMode="numeric" value={v[k] || ''} onChange={(e) => set(k, e.target.value)} placeholder={ph} /><span className="absolute right-3 top-1/2 -translate-y-1/2 text-[13px] text-mute">{unit}</span></span></Field>; return (
                <fieldset key={id} className="border border-line p-4 sm:p-5">
                  <legend className="px-2 text-lg font-semibold">{label} sizes</legend>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{inp('height', 'Height', 'cm', id === 'kids' ? '110' : '168')}{id !== 'kids' && inp('weight', 'Weight', 'kg', '65')}{id !== 'kids' && inp('chest', id === 'women' ? 'Bust' : 'Chest', 'cm', est.chest ? `about ${est.chest}` : '')}{id !== 'kids' && inp('waist', 'Waist', 'cm', est.waist ? `about ${est.waist}` : '')}</div>
                </fieldset>); })}
            </div>
          )}
          {tab === 'details' && d && (
            <form className="grid max-w-xl gap-4" onSubmit={(e) => { e.preventDefault(); updateUser({ name: d.name.trim() || user.name, email: d.email, address: { address: d.address, city: d.city, district: d.district } }); toast('Details saved'); }}>
              <Field label="Name"><input className="field" value={d.name} onChange={(e) => setD({ ...d, name: e.target.value })} /></Field>
              <Field label="Email"><input className="field" value={d.email} onChange={(e) => setD({ ...d, email: e.target.value })} /></Field>
              <Field label="Delivery address"><input className="field" value={d.address} onChange={(e) => setD({ ...d, address: e.target.value })} placeholder="House number and street" /></Field>
              <div className="grid grid-cols-2 gap-4"><Field label="Town or city"><input className="field" value={d.city} onChange={(e) => setD({ ...d, city: e.target.value })} /></Field><Field label="District"><select className="field" value={d.district} onChange={(e) => setD({ ...d, district: e.target.value })}>{DISTRICTS.map((x) => <option key={x.name}>{x.name}</option>)}</select></Field></div>
              <button className="btn-ink justify-self-start">Save details</button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
