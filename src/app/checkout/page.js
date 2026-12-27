'use client';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Banknote, ReceiptText, CreditCard, Truck, Store, Lock, ShoppingBag, AlertCircle, Award, Clock, Eye, EyeOff, Loader2 } from 'lucide-react';
import SlipUpload, { BankDetails } from '@/components/SlipUpload';
import { Field, Empty, Brand } from '@/components/ui';
import { useStore, useUser } from '@/lib/store';
import { useCart, useSeason, useHydrated } from '@/lib/hooks';
import { DISTRICTS, deliveryFee, etaFor } from '@/lib/districts';
import { rs, lkr, cls, phoneOk, normPhone, day } from '@/lib/format';

function Step({ n, title, children }) {
  return <section className="border-t border-line py-7 first:border-t-0 first:pt-0"><h2 className="flex items-baseline gap-3 text-[20px] font-semibold"><span className="display text-[26px]">{n}</span>{title}</h2><div className="mt-5">{children}</div></section>;
}
function Choice({ on, onClick, icon: Icon, title, children, right }) {
  return (
    <button type="button" role="radio" aria-checked={on} onClick={onClick} className={cls('flex w-full items-start gap-4 border p-4 text-left transition-colors', on ? 'border-ink bg-chalk shadow-[inset_4px_0_0_rgb(var(--ink))]' : 'border-line hover:border-ink')}>
      <span className={cls('mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border-2', on ? 'border-ink' : 'border-mute/50')}>{on && <span className="h-2.5 w-2.5 rounded-full bg-ink" />}</span>
      <span className="min-w-0 flex-1"><span className="flex items-center gap-2 font-semibold"><Icon className="h-[18px] w-[18px]" />{title}</span><span className="mt-0.5 block text-[14px] text-mute">{children}</span></span>
      {right && <span className="shrink-0 font-semibold tabnum">{right}</span>}
    </button>
  );
}

export default function CheckoutPage() {
  const router = useRouter(); const hydrated = useHydrated(); const season = useSeason(); const cart = useCart(); const user = useUser();
  const settings = useStore((s) => s.settings), users = useStore((s) => s.users), placeOrder = useStore((s) => s.placeOrder), openAuth = useStore((s) => s.openAuth), toast = useStore((s) => s.toast);
  const [f, setF] = useState({ name: '', phone: '', email: '', address: '', city: '', district: 'Colombo', note: '' });
  const [method, setMethod] = useState('delivery'); const [pay, setPay] = useState(settings.payments.cod ? 'cod' : 'bank');
  const [slip, setSlip] = useState(null); const [password, setPassword] = useState(''); const [show, setShow] = useState(false);
  const [errors, setErrors] = useState({}); const [busy, setBusy] = useState(false); const [fail, setFail] = useState('');
  useEffect(() => { if (user) setF((x) => ({ ...x, name: x.name || user.name, phone: x.phone || user.phone, email: x.email || user.email || '', address: x.address || user.address?.address || '', city: x.city || user.address?.city || '', district: user.address?.district || x.district })); }, [user?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const up = (k) => (e) => { setF({ ...f, [k]: e.target.value }); if (errors[k]) setErrors({ ...errors, [k]: '' }); };
  const fee = cart.digitalOnly ? 0 : deliveryFee(settings, f.district, method, cart.afterDiscount), total = cart.payable + fee;
  const setGift = useStore((s) => s.setGift), usePts = useStore((s) => s.usePoints), dollars = useStore((s) => s.currency) === 'USD'; const [giftBox, setGiftBox] = useState('');
  useEffect(() => { if (hydrated && total === 0 && cart.lines.length && pay !== 'cod') setPay('cod'); }, [hydrated, total, cart.lines.length, pay]);
  useEffect(() => { if (hydrated && cart.digitalOnly && method !== 'pickup') setMethod('pickup'); }, [hydrated, cart.digitalOnly, method]);
  const eta = hydrated && method === 'delivery' ? etaFor(settings, f.district) : null;
  const known = useMemo(() => !user && phoneOk(f.phone) && users.some((u) => u.phone === normPhone(f.phone)), [users, f.phone, user]);

  const submit = async (e) => {
    e.preventDefault(); setFail('');
    const er = {};
    if (f.name.trim().length < 2) er.name = 'Enter your name.';
    if (!phoneOk(f.phone)) er.phone = 'Enter a mobile number like 077 123 4567.';
    if (f.email && !/^\S+@\S+\.\S+$/.test(f.email)) er.email = 'That email address does not look right.';
    if (method === 'delivery') { if (f.address.trim().length < 5) er.address = 'Enter the house number and street.'; if (f.city.trim().length < 2) er.city = 'Enter the town or city.'; }
    if (pay === 'bank' && !slip) er.slip = 'Upload the slip so the shop can confirm your payment.';
    if (!user && !known && password.length < 6) er.password = 'Choose a password of at least 6 characters.';
    setErrors(er);
    if (Object.keys(er).length) { document.getElementById('err-' + Object.keys(er)[0])?.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
    setBusy(true);
    try {
      const { order, created } = await placeOrder({ customer: { ...f, name: f.name.trim(), address: method === 'pickup' ? '' : f.address.trim(), city: method === 'pickup' ? '' : f.city.trim() }, method, payment: pay, password: user || known ? '' : password, slip: pay === 'bank' ? slip : null, seasonId: season?.id });
      router.push(`/order/${order.id}?new=1${created ? '&account=1' : ''}`);
    } catch (err) { setFail(err.message); setBusy(false); }
  };

  if (hydrated && cart.lines.length === 0 && !busy) return <div className="wrap"><Empty icon={ShoppingBag} title="Your bag is empty">Add something first, then come back to check out. <Link href="/shop" className="link font-semibold text-ink">Go to the shop</Link>.</Empty></div>;
  return (
    <form onSubmit={submit} className="wrap grid grid-cols-1 gap-x-14 gap-y-8 pb-10 pt-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:pt-12" noValidate>
      <div>
        <h1 className="display text-[26px] sm:text-[32px]">Checkout</h1>
        {!user && hydrated && <p className="mt-3 text-[15px] text-mute">Ordered before? <button type="button" className="link font-semibold text-ink" onClick={() => openAuth('in')}>Sign in</button> and we will fill this in for you.</p>}
        <div className="mt-8">
          <Step n="1" title="Who is it for?">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Full name" error={errors.name}><input id="err-name" className="field" value={f.name} onChange={up('name')} autoComplete="name" /></Field>
              <Field label="Mobile number" error={errors.phone} hint="We call or text this number about the order."><input id="err-phone" className="field" inputMode="tel" placeholder="077 123 4567" value={f.phone} onChange={up('phone')} autoComplete="tel" /></Field>
              <Field label="Email (optional)" error={errors.email} className="sm:col-span-2"><input id="err-email" className="field" inputMode="email" value={f.email} onChange={up('email')} autoComplete="email" /></Field>
            </div>
          </Step>
          <Step n="2" title="How should it reach you?">
            {cart.digitalOnly ? <p className="text-[15px] text-mute">Nothing needs to be delivered. Your voucher code shows on your order page as soon as the shop confirms the payment.</p> : <>
            <div className="grid gap-2.5 sm:grid-cols-2" role="radiogroup" aria-label="Delivery method">
              <Choice on={method === 'delivery'} onClick={() => setMethod('delivery')} icon={Truck} title="Deliver to my door" right={hydrated ? (deliveryFee(settings, f.district, 'delivery', cart.afterDiscount) ? rs(deliveryFee(settings, f.district, 'delivery', cart.afterDiscount)) : 'Free') : ''}>By courier, anywhere on the island.</Choice>
              {settings.delivery.pickup && <Choice on={method === 'pickup'} onClick={() => setMethod('pickup')} icon={Store} title="Collect at the shop" right="Free">We keep it packed at the counter for you.</Choice>}
            </div>
            {method === 'delivery' ? (
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <Field label="House number and street" error={errors.address} className="sm:col-span-2"><input id="err-address" className="field" value={f.address} onChange={up('address')} autoComplete="street-address" /></Field>
                <Field label="Town or city" error={errors.city}><input id="err-city" className="field" value={f.city} onChange={up('city')} autoComplete="address-level2" /></Field>
                <Field label="District"><select className="field" value={f.district} onChange={up('district')}>{DISTRICTS.map((d) => <option key={d.name}>{d.name}</option>)}</select></Field>
                <Field label="Note for the courier (optional)" className="sm:col-span-2"><input className="field" value={f.note} onChange={up('note')} placeholder="A landmark, or the best time to deliver" /></Field>
                {eta && <p className="flex items-center gap-2 text-[15px] sm:col-span-2"><Clock className="h-4 w-4" />Should arrive <b>{day(eta.from)} to {day(eta.to)}</b> once the shop confirms.</p>}
              </div>
            ) : <p className="mt-4 bg-chalk p-4 text-[15px]">Collect from <b>{settings.shop.address.join(', ')}</b>. {settings.shop.hours}. We text you when it is ready.</p>}
            </>}
          </Step>
          <Step n="3" title="How will you pay?">
            <div className="grid gap-2.5" role="radiogroup" aria-label="Payment method">
              {settings.payments.cod && <Choice on={pay === 'cod'} onClick={() => setPay('cod')} icon={Banknote} title={method === 'pickup' ? 'Pay at the counter' : 'Cash on delivery'}>{method === 'pickup' ? 'Pay in cash or by card when you collect.' : `Hand ${hydrated ? rs(total) : 'the amount'} in cash to the courier when the parcel arrives.`}</Choice>}
              {settings.payments.bank && <Choice on={pay === 'bank'} onClick={() => setPay('bank')} icon={ReceiptText} title="Bank transfer, with the slip">Send the money to our account, then upload a photo of the slip. We confirm as soon as we see it.</Choice>}
              {settings.payments.card && <div className="flex items-start gap-4 border border-dashed border-line p-4 text-mute"><CreditCard className="mt-0.5 h-5 w-5" /><span className="flex-1"><span className="flex items-center gap-2 font-semibold">Card <Brand name="visa" className="h-5 w-8" /><Brand name="mastercard" className="h-5 w-6" /></span><span className="mt-0.5 block text-[14px]">Card payments open once the payment gateway is connected.</span></span></div>}
            </div>
            {pay === 'bank' && (
              <div className="mt-5 grid gap-5" id="err-slip">
                <BankDetails total={total} />
                <SlipUpload total={total} name={f.name} value={slip} onChange={(v) => { setSlip(v); setErrors({ ...errors, slip: '' }); }} />
                {errors.slip && <p className="flex items-center gap-2 text-[15px] font-semibold text-alert"><AlertCircle className="h-4 w-4" />{errors.slip}</p>}
              </div>
            )}
          </Step>
          <Step n="4" title="Follow your order">
            {user ? <p className="bg-chalk p-4 text-[15px]">Signed in as <b>{user.name}</b>. This order will appear in your account.</p>
              : known ? <p className="bg-chalk p-4 text-[15px]">You already have an account with this number. The order will be added to it. <button type="button" className="link font-semibold" onClick={() => openAuth('in')}>Sign in</button> to see it with your other orders.</p>
                : <div className="max-w-md"><Field label="Choose a password" error={errors.password} hint="We set up an account with your mobile number, so you can come back and see where your order is."><span className="relative block"><input id="err-password" className="field pr-12" type={show ? 'text' : 'password'} value={password} onChange={(e) => { setPassword(e.target.value); if (errors.password) setErrors({ ...errors, password: '' }); }} autoComplete="new-password" /><button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? 'Hide password' : 'Show password'} className="absolute right-1 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center text-mute">{show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button></span></Field></div>}
          </Step>
        </div>
      </div>
      <aside className="lg:sticky lg:top-[88px] lg:self-start">
        <div className="border border-line">
          <h2 className="border-b border-line px-5 py-4 text-[18px] font-semibold">Your order</h2>
          <ul className="max-h-[320px] divide-y divide-line overflow-y-auto px-5">
            {cart.lines.map((l) => (
              <li key={l.variantId} className="flex gap-3 py-3">
                <span className="studio relative block h-[72px] w-[58px] shrink-0"><img src={l.color.front} alt="" className="h-full w-full object-contain p-1.5" /><span className="absolute -right-2 -top-2 grid h-5 min-w-5 place-items-center rounded-full bg-ink px-1 text-[11px] font-semibold text-paper tabnum">{l.qty}</span></span>
                <span className="min-w-0 flex-1"><span className="block truncate text-[15px] font-semibold">{l.product.name}</span><span className="block text-[13px] text-mute">{[l.variant.color, l.variant.size && `Size ${l.variant.size}`, l.product.unit === 'm' && `${l.qty} m`].filter(Boolean).join(', ')}</span></span>
                <span className="text-[15px] font-semibold tabnum">{rs(l.total)}</span>
              </li>
            ))}
          </ul>
          <dl className="grid gap-1.5 border-t border-line px-5 py-4 text-[15px]">
            <div className="flex justify-between"><dt>Items</dt><dd className="tabnum">{rs(cart.subtotal)}</dd></div>
            {cart.discount > 0 && <div className="flex justify-between font-semibold"><dt>Code {cart.coupon?.code}</dt><dd className="tabnum">− {rs(cart.discount)}</dd></div>}
            {cart.giftOff > 0 && <div className="flex justify-between font-semibold"><dt>Gift voucher {cart.gift?.code}</dt><dd className="tabnum">− {rs(cart.giftOff)}</dd></div>}
            {cart.pointsOff > 0 && <div className="flex justify-between font-semibold"><dt>{cart.pointsOff} reward points</dt><dd className="tabnum">− {rs(cart.pointsOff)}</dd></div>}
            <div className="flex justify-between"><dt>{cart.digitalOnly ? 'Voucher code, sent on your order page' : method === 'pickup' ? 'Collect at the shop' : `Delivery to ${f.district}`}</dt><dd className="tabnum">{fee ? rs(fee) : 'Free'}</dd></div>
            <div className="mt-2 flex items-baseline justify-between border-t border-line pt-3"><dt className="text-lg font-semibold">To pay</dt><dd className="text-[34px] font-bold leading-none tabnum">{rs(total)}</dd></div>
            {cart.saved > 0 && <p className="text-[13px] font-semibold text-live">You save {rs(cart.saved + cart.discount)} on this order.</p>}
            {dollars && <p className="text-[13px] text-mute">Prices are shown in US dollars for you. The shop charges in Sri Lankan rupees: <b className="text-ink">{lkr(total)}</b>.</p>}
          </dl>
          {!cart.digitalOnly && <div className="grid gap-3 border-t border-line px-5 py-4">
            <div><label htmlFor="gift-code" className="mb-1 block text-[13px] font-semibold">Gift voucher</label>
              {cart.gift ? <p className="flex items-center justify-between gap-3 text-[14px]"><span><b>{cart.gift.code}</b> takes {rs(cart.giftOff)} off{cart.gift.balance - cart.giftOff > 0 ? `, ${rs(cart.gift.balance - cart.giftOff)} stays on it` : ''}.</span><button type="button" className="link text-[13px] font-semibold" onClick={() => { setGift(''); setGiftBox(''); }}>Remove</button></p>
                : <div className="flex gap-2"><input id="gift-code" className="field py-2 uppercase" placeholder="KKG-XXXX-XXXX" value={giftBox} onChange={(e) => setGiftBox(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); setGift(giftBox); } }} /><button type="button" className="btn-line min-h-[40px] shrink-0 px-4 text-[13px]" onClick={() => setGift(giftBox)}>Use</button></div>}
              {cart.giftError && <p className="mt-1 text-[13px] font-semibold text-alert">{cart.giftError}</p>}</div>
            {settings.loyalty.enabled && cart.pointsHave > 0 && <label className="flex cursor-pointer items-center gap-3 text-[14px]"><input type="checkbox" className="h-5 w-5 accent-black" checked={usePts} onChange={(e) => useStore.setState({ usePoints: e.target.checked })} /><span>Use my <b>{cart.pointsHave} reward points</b> ({rs(Math.min(cart.pointsHave, cart.afterDiscount - cart.giftOff))} off)</span></label>}
          </div>}
          <div className="border-t border-line px-5 py-4">
            {fail && <p className="mb-3 flex items-start gap-2 text-[15px] font-semibold text-alert"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />{fail}</p>}
            <button className="btn-ink w-full text-[17px]" disabled={busy}>{busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <Lock className="h-4 w-4" />}Place order</button>
            <p className="mt-3 flex items-start gap-2 text-[13px] text-mute"><Clock className="mt-0.5 h-4 w-4 shrink-0" />The shop confirms within about {settings.confirmMinutes} minutes while it is open. Nothing is sent until then.</p>
            {cart.points > 0 && <p className="mt-1.5 flex items-start gap-2 text-[13px] text-mute"><Award className="mt-0.5 h-4 w-4 shrink-0" />You earn {cart.points} loyalty points when it is delivered.</p>}
          </div>
        </div>
      </aside>
    </form>
  );
}
