'use client';
import { MapPin, Clock, Phone, Truck, RotateCcw, Banknote, ReceiptText, Store } from 'lucide-react';
import { SizeTable } from '@/components/Product';
import { Brand } from '@/components/ui';
import { useStore } from '@/lib/store';
import { CHARTS } from '@/lib/sizing';
import { rs, waLink } from '@/lib/format';

export default function AboutPage() {
  const s = useStore((x) => x.settings); const { shop, delivery } = s;
  const zones = [['Colombo district', delivery.A], ['Gampaha and Kalutara', delivery.B], ['Everywhere else on the island', delivery.C]];
  return (
    <div className="wrap pb-10 pt-8 lg:pt-12">
      <div className="grid gap-10 border-b border-line pb-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <div><h1 className="display text-[26px] sm:text-[32px]">The shop behind the site</h1><p className="mt-5 max-w-[56ch] text-lg text-mute">{shop.name} sells clothing for the whole family. This site is the same shop: what you see here is on the shelves, and the stock numbers come from the till at the counter.</p></div>
        <div className="border border-line p-6">
          <h2 className="text-[20px] font-semibold">Visit us</h2>
          <ul className="mt-4 grid gap-3 text-[15px]"><li className="flex gap-3"><MapPin className="mt-0.5 h-5 w-5 shrink-0" />{shop.address.join(', ')}</li><li className="flex gap-3"><Clock className="mt-0.5 h-5 w-5 shrink-0" />{shop.hours}</li><li className="flex gap-3"><Phone className="mt-0.5 h-5 w-5 shrink-0" /><a className="link" href={`tel:${shop.phone.replace(/\s/g, '')}`}>{shop.phone}</a></li></ul>
          <a href={waLink(shop.whatsapp, 'Hello Kolamba Kade')} target="_blank" rel="noreferrer" className="btn-ink mt-5"><Brand name="whatsapp" className="h-[18px] w-[18px]" />WhatsApp the shop</a>
        </div>
      </div>
      <section id="delivery" className="scroll-mt-28 grid gap-8 border-b border-line py-10 lg:grid-cols-[280px_minmax(0,1fr)]">
        <h2 className="display text-[24px] sm:text-[28px]">Delivery and returns</h2>
        <div className="grid gap-6">
          <div><p className="flex items-center gap-2 text-lg font-semibold"><Truck className="h-5 w-5" />Delivery</p>
            <table className="mt-3 w-full max-w-2xl border-collapse text-left text-[15px]"><thead><tr className="border-b border-line text-[13px]"><th className="py-2 pr-4">Where</th><th className="py-2 pr-4">Cost</th><th className="py-2">Arrives in</th></tr></thead><tbody>{zones.map(([n, z]) => <tr key={n} className="border-b border-line"><td className="py-2.5 pr-4">{n}</td><td className="py-2.5 pr-4 font-semibold tabnum">{rs(z.fee)}</td><td className="py-2.5">{z.days[0]} to {z.days[1]} working days</td></tr>)}</tbody></table>
            <p className="mt-3 max-w-[62ch] text-mute">Delivery is free on orders over {rs(delivery.freeOver)}. {delivery.pickup && 'Collecting at the shop is always free. '}Days are counted from the moment the shop confirms your order. Couriers do not deliver on Sundays.</p></div>
          <div><p className="flex items-center gap-2 text-lg font-semibold"><RotateCcw className="h-5 w-5" />Exchanges</p><p className="mt-2 max-w-[62ch] text-mute">Bring or send an item back within 7 days with your order number, unworn and with its tag, and we will exchange it. Items bought on offer are exchanged, not refunded. Fabric cut from the roll cannot be returned unless it is faulty.</p></div>
        </div>
      </section>
      <section id="pay" className="scroll-mt-28 grid gap-8 border-b border-line py-10 lg:grid-cols-[280px_minmax(0,1fr)]">
        <h2 className="display text-[24px] sm:text-[28px]">Ways to pay</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          {s.payments.cod && <div className="border border-line p-5"><Banknote className="h-6 w-6" /><p className="mt-3 text-lg font-semibold">Cash on delivery</p><p className="mt-1 text-[15px] text-mute">Pay the courier in cash when the parcel reaches you. No card and no bank visit needed.</p></div>}
          {s.payments.bank && <div className="border border-line p-5"><ReceiptText className="h-6 w-6" /><p className="mt-3 text-lg font-semibold">Bank transfer with the slip</p><p className="mt-1 text-[15px] text-mute">Transfer or deposit the amount, upload a photo of the slip at checkout, and the shop confirms your order, usually within {s.confirmMinutes} minutes.</p></div>}
          {delivery.pickup && <div className="border border-line p-5"><Store className="h-6 w-6" /><p className="mt-3 text-lg font-semibold">Pay at the counter</p><p className="mt-1 text-[15px] text-mute">Order online, collect at the shop, and pay there in cash or by card.</p></div>}
        </div>
      </section>
      <section id="sizes" className="scroll-mt-28 grid gap-8 py-10 lg:grid-cols-[280px_minmax(0,1fr)]">
        <div><h2 className="display text-[24px] sm:text-[28px]">Size charts</h2><p className="mt-3 text-mute">Measure over light clothing, with the tape snug but not tight.</p></div>
        <div className="grid gap-8">{Object.entries(CHARTS).map(([id, c]) => <div key={id}><h3 className="mb-2 font-sans text-lg font-semibold tracking-normal">{c.title}</h3><SizeTable chartId={id} /></div>)}</div>
      </section>
    </div>
  );
}
