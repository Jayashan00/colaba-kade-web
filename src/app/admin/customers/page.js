'use client';
import { useMemo, useState } from 'react';
import { Search, UserCheck } from 'lucide-react';
import { PageHead, Th, Td } from '@/components/admin/ui';
import { Brand } from '@/components/ui';
import { useStore } from '@/lib/store';
import { rs, day, waLink } from '@/lib/format';

export default function CustomersAdmin() {
  const orders = useStore((s) => s.orders), users = useStore((s) => s.users); const [q, setQ] = useState('');
  const list = useMemo(() => {
    const by = {};
    orders.forEach((o) => { const k = o.customer.phone; const c = (by[k] = by[k] || { phone: k, name: o.customer.name, place: o.customer.district || '', n: 0, spent: 0, last: 0 }); if (!['cancelled', 'rejected'].includes(o.status)) { c.n += 1; c.spent += o.total; } c.last = Math.max(c.last, o.createdAt); });
    users.forEach((u) => { const c = (by[u.phone] = by[u.phone] || { phone: u.phone, name: u.name, place: u.address?.district || '', n: 0, spent: 0, last: u.createdAt }); c.account = true; c.points = u.points || 0; c.name = u.name; });
    const t = q.trim().toLowerCase();
    return Object.values(by).filter((c) => !t || (c.name + c.phone + c.place).toLowerCase().includes(t)).sort((a, b) => b.spent - a.spent);
  }, [orders, users, q]);
  return (
    <>
      <PageHead title="Customers" sub="Everyone who has ordered on the web. When the POS link is live, counter customers and their loyalty points join this list.">
        <label className="relative"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-mute" /><input className="field w-[240px] py-2 pl-9" placeholder="Name, mobile or district" value={q} onChange={(e) => setQ(e.target.value)} /></label>
      </PageHead>
      <div className="overflow-x-auto border border-line bg-paper">
        <table className="w-full min-w-[720px] border-collapse">
          <thead><tr className="border-b border-line"><Th>Customer</Th><Th>Mobile</Th><Th>District</Th><Th className="text-right">Orders</Th><Th className="text-right">Spent</Th><Th>Last order</Th><Th>Account</Th><Th /></tr></thead>
          <tbody>{list.map((c) => (
            <tr key={c.phone} className="border-b border-line last:border-b-0">
              <Td><span className="text-[15px] font-semibold">{c.name}</span></Td><Td><span className="text-[14px] tabnum">{c.phone}</span></Td><Td><span className="text-[14px]">{c.place}</span></Td>
              <Td className="text-right tabnum">{c.n}</Td><Td className="text-right font-semibold tabnum">{rs(c.spent)}</Td><Td><span className="text-[13px] text-mute">{day(c.last)}</span></Td>
              <Td>{c.account ? <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold"><UserCheck className="h-4 w-4 text-live" />{c.points} points</span> : <span className="text-[13px] text-mute">Guest</span>}</Td>
              <Td><a href={waLink('94' + c.phone.slice(1), `Hello ${c.name.split(' ')[0]}, this is Kolamba Kade.`)} target="_blank" rel="noreferrer" aria-label={`WhatsApp ${c.name}`} className="grid h-8 w-8 place-items-center hover:bg-chalk"><Brand name="whatsapp" className="h-4 w-4" /></a></Td>
            </tr>))}</tbody>
        </table>
        {list.length === 0 && <p className="p-10 text-center text-mute">No customers match that.</p>}
      </div>
    </>
  );
}
