'use client';
import Link from 'next/link';
import { useRef, useState } from 'react';
import { Gift, ShoppingBag, MessageSquareText, TicketCheck } from 'lucide-react';
import { useStore, GIFT_ID } from '@/lib/store';
import { useHydrated } from '@/lib/hooks';
import { flyToBag } from '@/lib/fly';
import { rs, cls } from '@/lib/format';

// Gift vouchers. One hidden product holds a variant for every design and amount, so a voucher goes through the bag
// and checkout like anything else. When the shop confirms the payment the voucher code appears on the order page.
export default function GiftCardsPage() {
  const product = useStore((s) => s.products.find((p) => p.id === GIFT_ID)), cards = useStore((s) => s.giftCards), addToCart = useStore((s) => s.addToCart), toast = useStore((s) => s.toast), ui = useStore((s) => s.ui);
  const hydrated = useHydrated(); const [design, setDesign] = useState('Navy'); const [size, setSize] = useState(''); const [code, setCode] = useState(''); const [found, setFound] = useState(undefined); const pic = useRef(null);
  if (!product) return <div className="wrap py-24 text-center text-mute">{hydrated ? 'Gift vouchers are not on sale right now.' : ''}</div>;
  const amount = size || product.sizes[1]; const v = product.variants.find((x) => x.color === design && x.size === amount); const c = product.colors.find((x) => x.name === design);
  const add = () => { if (!v || !addToCart(product.id, v.id, 1)) return; flyToBag(c.front.replace('.webp', '-card.webp'), pic.current); toast(`A ${amount} gift voucher is in your bag`); setTimeout(() => ui({ cartOpen: true }), 600); };
  const check = (e) => { e.preventDefault(); const g = cards.find((x) => x.code === code.trim().toUpperCase()); setFound(g || null); };
  const steps = [[ShoppingBag, 'Choose a design and an amount', 'Add it to your bag and check out as usual.'], [MessageSquareText, 'Get the code', 'When the shop confirms your payment, the voucher code shows on your order page.'], [Gift, 'Give it', 'Send the code to anyone. It does not have to be used all at once.'], [TicketCheck, 'Spend it', 'They type the code at checkout and the amount comes off their order.']];
  return (
    <div className="wrap pb-16 pt-6">
      <nav aria-label="You are here" className="text-[13px] text-mute"><Link href="/" className="hover:underline">Home</Link> &rsaquo; Gift vouchers</nav>
      <div className="mt-6 grid items-center gap-10 lg:grid-cols-2">
        <div ref={pic} className="grid place-items-center rounded-3xl bg-chalk p-8 sm:p-14"><img key={design} src={c.front.replace('.webp', '-card.webp')} alt={`${design} gift voucher`} className="w-full max-w-[520px] rotate-[-4deg] rounded-[18px] shadow-[0_30px_50px_-18px_rgba(0,0,0,.5)] transition-transform duration-500 hover:rotate-0" /></div>
        <div>
          <p className="font-script text-[46px] leading-none text-tag">The easy present</p>
          <h1 className="mt-2 text-[32px] font-extrabold leading-tight sm:text-[42px]">Kolamba Kade gift voucher</h1>
          <p className="mt-3 max-w-[52ch] text-[16px] text-[#444]">Let them choose. A voucher works on everything in the online shop and never runs out.</p>
          <p className="label mt-7">Design <span className="font-normal text-mute">{design}</span></p>
          <div className="flex flex-wrap gap-3">{product.colors.map((x) => <button key={x.name} type="button" aria-pressed={x.name === design} aria-label={`${x.name} design`} onClick={() => setDesign(x.name)} className={cls('w-[92px] overflow-hidden rounded-lg border-2 transition-transform hover:-translate-y-0.5', x.name === design ? 'border-ink' : 'border-transparent')}><img src={x.front.replace('.webp', '-card.webp')} alt="" className="w-full" /></button>)}</div>
          <p className="label mt-6">Amount</p>
          <div className="flex flex-wrap gap-2.5">{product.sizes.map((s) => <button key={s} type="button" aria-pressed={s === amount} onClick={() => setSize(s)} className={cls('h-12 min-w-[104px] border px-4 text-[15px] font-bold tabnum transition-colors', s === amount ? 'border-ink bg-ink text-paper' : 'border-line hover:border-ink')}>{rs(product.variants.find((x) => x.size === s).price)}</button>)}</div>
          <button type="button" onClick={add} className="btn-ink mt-7 h-[54px] w-full rounded-full text-[15px] font-bold sm:w-auto sm:px-12">Add to bag &mdash; {rs(v.price)}</button>
        </div>
      </div>
      <ol className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{steps.map(([I, t, d], i) => <li key={t} className="border-t-2 border-ink pt-4"><I className="h-7 w-7" strokeWidth={1.6} /><p className="mt-3 text-[16px] font-bold">{i + 1}. {t}</p><p className="mt-1 text-[14.5px] text-mute">{d}</p></li>)}</ol>
      <form onSubmit={check} className="mt-14 rounded-2xl bg-chalk p-6 sm:p-8">
        <h2 className="text-[20px] font-bold">Check a voucher</h2>
        <div className="mt-3 flex max-w-[520px] gap-2"><input className="field uppercase" placeholder="KKG-XXXX-XXXX" aria-label="Voucher code" value={code} onChange={(e) => { setCode(e.target.value); setFound(undefined); }} /><button className="btn-ink shrink-0" type="submit">Check</button></div>
        {found === null && <p className="mt-3 text-[14px] font-semibold text-alert">We cannot find a voucher with that code. Check the letters and try again.</p>}
        {found && <p className="mt-3 text-[15px]"><b>{rs(found.balance)}</b> left of {rs(found.amount)}. Type the code at checkout to use it.</p>}
      </form>
    </div>
  );
}
