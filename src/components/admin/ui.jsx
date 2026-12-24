'use client';
import { cls } from '@/lib/format';
import { STATUS, statusLabel } from '@/lib/orders';
import { CheckCircle2, AlertTriangle, XCircle, Loader2, Banknote, ReceiptText } from 'lucide-react';

export const PageHead = ({ title, sub, children }) => <div className="mb-6 flex flex-wrap items-end justify-between gap-4"><div><h1 className="display text-[28px]">{title}</h1>{sub && <p className="mt-1.5 max-w-[70ch] text-[15px] text-mute">{sub}</p>}</div><div className="flex flex-wrap items-center gap-2">{children}</div></div>;
export const Card = ({ title, action, children, className = '', pad = true }) => <section className={cls('border border-line bg-paper', className)}>{title && <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3"><h2 className="font-sans text-[15px] font-semibold tracking-normal">{title}</h2>{action}</div>}<div className={pad ? 'p-4' : ''}>{children}</div></section>;
export function Toggle({ on, onChange, label, small = false }) {
  return <button type="button" role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)} className={cls('relative shrink-0 rounded-full transition-colors', small ? 'h-5 w-9' : 'h-6 w-11', on ? 'bg-live' : 'bg-mute/40')}><span className={cls('absolute top-0.5 rounded-full bg-white shadow transition-all', small ? 'h-4 w-4' : 'h-5 w-5', on ? (small ? 'left-[18px]' : 'left-[22px]') : 'left-0.5')} /></button>;
}
export const Row = ({ label, hint, children }) => <div className="flex items-center justify-between gap-4 border-b border-line py-3 last:border-b-0"><div><p className="text-[15px] font-semibold">{label}</p>{hint && <p className="text-[13px] text-mute">{hint}</p>}</div><div className="shrink-0">{children}</div></div>;
const tone = { tag: 'bg-tag text-tag-ink', ink: 'bg-ink text-paper', live: 'bg-live text-white', alert: 'bg-alert text-white', mute: 'bg-line text-mute' };
export const StatusPill = ({ order, className = '' }) => <span className={cls('inline-block whitespace-nowrap px-2 py-0.5 text-[12px] font-semibold', tone[STATUS[order.status]?.tone], className)}>{statusLabel(order)}</span>;
export const PayBadge = ({ order }) => { const bank = order.payment.method === 'bank'; return <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-[13px]">{bank ? <ReceiptText className="h-4 w-4" /> : <Banknote className="h-4 w-4" />}{bank ? 'Bank slip' : order.method === 'pickup' ? 'At counter' : 'Cash on delivery'}</span>; };
export function CheckBadge({ check, className = '' }) {
  if (!check) return null;
  const m = { reading: [Loader2, 'Reading slip', 'bg-chalk text-ink', 'animate-spin'], match: [CheckCircle2, 'Slip matches', 'bg-live/10 text-live', ''], review: [AlertTriangle, 'Slip needs a look', 'bg-[#FFF3CD] text-ink', ''], mismatch: [XCircle, 'Slip does not match', 'bg-alert/10 text-alert', ''] }[check.status];
  if (!m) return null; const [I, label, c, spin] = m;
  return <span className={cls('inline-flex items-center gap-1 whitespace-nowrap px-1.5 py-0.5 text-[12px] font-semibold', c, className)}><I className={cls('h-3.5 w-3.5', spin)} />{label}</span>;
}
export const Th = ({ children, className = '' }) => <th className={cls('whitespace-nowrap px-3 py-2.5 text-left text-[12px] font-semibold text-mute', className)}>{children}</th>;
export const Td = ({ children, className = '' }) => <td className={cls('px-3 py-2.5 align-middle', className)}>{children}</td>;

// what the slip reader found, one line per check
const CHECK_ICON = { ok: [CheckCircle2, 'text-live'], warn: [AlertTriangle, 'text-[#B7791F]'], fail: [XCircle, 'text-alert'] };
export const SLIP_VERDICT = { match: ['Everything on the slip matches', 'bg-live text-white'], review: ['Have a look before you approve', 'bg-[#FFF3CD] text-ink'], mismatch: ['The slip does not match this order', 'bg-alert text-white'] };
export const SlipChecks = ({ check }) => (
  <>
    {SLIP_VERDICT[check.status] && <p className={cls('px-3 py-2 text-[15px] font-semibold', SLIP_VERDICT[check.status][1])}>{SLIP_VERDICT[check.status][0]}</p>}
    <ul className="mt-2 grid gap-2">{check.checks.map((c) => { const [I, col] = CHECK_ICON[c.state]; return <li key={c.id} className="flex gap-2.5"><I className={cls('mt-0.5 h-[18px] w-[18px] shrink-0', col)} /><span><span className="block text-[15px] font-semibold leading-snug">{c.label}</span><span className="block text-[13px] text-mute">{c.detail}</span></span></li>; })}</ul>
  </>
);
