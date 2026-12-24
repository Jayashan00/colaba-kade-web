'use client';
import { useNow } from '@/lib/hooks';
import { cls } from '@/lib/format';

// the end of the coming Sunday, local time: weekly offers finish then
export const endOfWeek = (now = Date.now()) => { const d = new Date(now); d.setHours(23, 59, 59, 0); d.setDate(d.getDate() + ((7 - d.getDay()) % 7)); return d.getTime(); };
export default function Countdown({ to, className = '' }) {
  const now = useNow(1000); const end = to || (now ? endOfWeek(now) : 0);
  const left = now ? Math.max(0, end - now) : 0;
  const parts = [['Days', Math.floor(left / 864e5)], ['Hours', Math.floor(left / 36e5) % 24], ['Min', Math.floor(left / 6e4) % 60], ['Sec', Math.floor(left / 1000) % 60]];
  return (
    <div className={cls('flex gap-2', className)} role="timer" aria-label="Time left">
      {parts.map(([label, v]) => (
        <div key={label} className="w-[58px] bg-ink py-2 text-center text-paper">
          <div className="text-[24px] font-semibold leading-none tabnum">{now ? String(v).padStart(2, '0') : '--'}</div>
          <div className="mt-1 text-[10px] uppercase tracking-wide opacity-70">{label}</div>
        </div>
      ))}
    </div>
  );
}
