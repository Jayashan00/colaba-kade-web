'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { PackageSearch } from 'lucide-react';
import { Field } from '@/components/ui';
import { useStore } from '@/lib/store';
import { normPhone } from '@/lib/format';

export default function TrackPage() {
  const router = useRouter(); const orders = useStore((s) => s.orders);
  const [id, setId] = useState(''); const [phone, setPhone] = useState(''); const [err, setErr] = useState('');
  const go = (e) => {
    e.preventDefault(); const want = id.trim().toUpperCase().replace(/^(\d)/, 'KK-$1');
    const o = orders.find((x) => x.id === want || x.deliveryId === want);
    if (!o || o.customer.phone !== normPhone(phone)) return setErr('We could not find an order with that number and mobile. Check both and try again.');
    try { sessionStorage.setItem('kk-unlocked', JSON.stringify([o.id])); } catch { /* ignore */ }
    router.push(`/order/${o.id}`);
  };
  return (
    <div className="wrap grid gap-10 pb-10 pt-10 lg:grid-cols-2 lg:pt-16">
      <div><PackageSearch className="h-9 w-9" strokeWidth={1.5} /><h1 className="display mt-4 text-[26px] sm:text-[32px]">Where is my order?</h1><p className="mt-4 max-w-[44ch] text-lg text-mute">Enter the order number from your confirmation, or the delivery number, with the mobile number you ordered with.</p></div>
      <form onSubmit={go} className="grid content-start gap-4 border border-line p-6 sm:p-8">
        <Field label="Order or delivery number" hint="It looks like KK-10432 or KD12345678."><input className="field uppercase" value={id} onChange={(e) => { setId(e.target.value); setErr(''); }} placeholder="KK-10432" /></Field>
        <Field label="Mobile number" error={err}><input className="field" inputMode="tel" value={phone} onChange={(e) => { setPhone(e.target.value); setErr(''); }} placeholder="077 123 4567" /></Field>
        <button className="btn-ink" disabled={!id.trim() || !phone.trim()}>Find my order</button>
      </form>
    </div>
  );
}
