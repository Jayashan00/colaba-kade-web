'use client';
import Link from 'next/link';
import { Phone, Mail, MapPin, Clock, Banknote, ReceiptText, CreditCard } from 'lucide-react';
import { Mark } from './Logo';
import { Brand, LiveDot } from './ui';
import { useDepts } from './Header';
import { useStore } from '@/lib/store';
import { waLink } from '@/lib/format';

export default function Footer() {
  const { shop, payments } = useStore((s) => s.settings); const depts = useDepts();
  const social = Object.entries(shop.social || {}).filter(([, v]) => v);
  const h = 'text-[13px] font-semibold uppercase tracking-wide', a = 'hover:underline';
  return (
    <footer className="mt-20 bg-chalk pb-20 lg:pb-0">
      <div className="wrap grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <p className={h}>Reach us</p>
          <ul className="mt-4 grid gap-2.5 text-[14px]">
            <li className="flex gap-2.5"><MapPin className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.6} /><span>{shop.name}<br />{shop.address.join(', ')}</span></li>
            <li className="flex gap-2.5"><Clock className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.6} />{shop.hours}</li>
            <li className="flex gap-2.5"><Phone className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.6} /><a className={a} href={`tel:${shop.phone.replace(/\s/g, '')}`}>{shop.phone}</a></li>
            <li className="flex gap-2.5"><Mail className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.6} /><a className={a} href={`mailto:${shop.email}`}>{shop.email}</a></li>
          </ul>
          <p className="mt-4 flex gap-2"><a href={waLink(shop.whatsapp, 'Hello Kolamba Kade')} target="_blank" rel="noreferrer" aria-label="WhatsApp" className="grid h-9 w-9 place-items-center rounded-full bg-paper hover:bg-ink hover:text-paper"><Brand name="whatsapp" className="h-4 w-4" /></a>{social.map(([k, v]) => <a key={k} href={v} target="_blank" rel="noreferrer" aria-label={k} className="grid h-9 w-9 place-items-center rounded-full bg-paper hover:bg-ink hover:text-paper"><Brand name={k} className="h-4 w-4" /></a>)}</p>
        </div>
        <nav aria-label="Products"><p className={h}>Products</p><ul className="mt-4 grid gap-2 text-[14px]"><li><Link className={a} href="/shop?sort=new">Latest products</Link></li>{depts.map((d) => <li key={d.id}><Link className={a} href={`/shop?dept=${d.id}`}>{d.name}</Link></li>)}<li><Link className={a} href="/gift-cards">Gift vouchers</Link></li><li><Link className={a} href="/showroom">3D showroom</Link></li><li><Link className={a} href="/shop?offer=1">Offers</Link></li><li><Link className={a} href="/fitting-room">3D fitting room</Link></li></ul></nav>
        <nav aria-label="Help"><p className={h}>Help</p><ul className="mt-4 grid gap-2 text-[14px]">{[['/track', 'Track my order'], ['/about#delivery', 'Delivery'], ['/about#pay', 'Ways to pay'], ['/about#sizes', 'Size charts'], ['/account', 'My account']].map(([href, t]) => <li key={href}><Link className={a} href={href}>{t}</Link></li>)}</ul></nav>
        <nav aria-label="About"><p className={h}>About us</p><ul className="mt-4 grid gap-2 text-[14px]"><li><Link className={a} href="/about">About the shop</Link></li><li><Link className={a} href="/about#delivery">Return and exchange policy</Link></li><li><Link className={a} href="/admin">Shop staff sign-in</Link></li></ul>
          <Mark className="mt-5 h-16 w-auto" /></nav>
      </div>
      <div className="border-t border-line">
        <div className="wrap flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-4 text-[12px] text-mute">
          <span>Copyright © {new Date().getFullYear()} {shop.name}. All rights reserved.</span>
          <span className="flex items-center gap-2"><LiveDot />Stock follows the shop counter</span>
          <span className="flex items-center gap-4">{payments.cod && <span className="flex items-center gap-1.5"><Banknote className="h-4 w-4" strokeWidth={1.6} />Cash on delivery</span>}{payments.bank && <span className="flex items-center gap-1.5"><ReceiptText className="h-4 w-4" strokeWidth={1.6} />Bank slip</span>}{payments.card && <span className="flex items-center gap-2"><CreditCard className="h-4 w-4" strokeWidth={1.6} /><Brand name="visa" className="h-5 w-8" /><Brand name="mastercard" className="h-5 w-6" /></span>}</span>
        </div>
      </div>
    </footer>
  );
}
