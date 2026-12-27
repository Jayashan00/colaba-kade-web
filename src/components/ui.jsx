'use client';
import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Minus, Plus } from 'lucide-react';
import { siWhatsapp, siFacebook, siInstagram, siTiktok, siVisa, siMastercard } from 'simple-icons';
import { rs, rs2, cls } from '@/lib/format';
import { usePrice, useLockScroll, useEscape } from '@/lib/hooks';

// official brand glyphs (Simple Icons), never hand-drawn lookalikes
const BRANDS = { whatsapp: siWhatsapp, facebook: siFacebook, instagram: siInstagram, tiktok: siTiktok, visa: siVisa, mastercard: siMastercard };
export const Brand = ({ name, className = 'h-5 w-5' }) => <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true"><path d={BRANDS[name]?.path} /></svg>;

export function Price({ product, className = '', big = false }) {
  const pr = usePrice(product); const per = product.unit === 'm' ? ' / m' : '';
  return (
    <span className={cls('inline-flex flex-wrap items-baseline gap-x-2 tabnum', className)}>
      <span className={cls('font-bold', big ? 'text-[28px] leading-none' : 'text-[15px]')}>{rs2(pr.price)}<span className="text-[0.72em] font-normal text-mute">{per}</span></span>
      {pr.was > 0 && <s className={cls('text-mute', big ? 'text-lg' : 'text-[13px]')}>{rs2(pr.was)}</s>}
    </span>
  );
}
// the badge on discounted items
export function SwingTag({ children, className = '' }) {
  return <span className={cls('inline-block bg-tag px-2 py-1 text-[12px] font-semibold leading-none text-tag-ink', className)}>{children}</span>;
}
export const LiveDot = ({ className = '' }) => <span className={cls('inline-block h-2 w-2 rounded-full bg-live animate-pulse-dot', className)} />;

export function Qty({ value, onChange, min = 1, max = 99, step = 1, unit = '', small = false }) {
  const b = cls('grid place-items-center border-line text-ink hover:bg-chalk disabled:opacity-30', small ? 'h-8 w-8' : 'h-[46px] w-11');
  return (
    <span className="inline-flex items-stretch border border-line">
      <button type="button" className={cls(b, 'border-r')} onClick={() => onChange(Math.max(min, +(value - step).toFixed(1)))} disabled={value <= min} aria-label="Less"><Minus className="h-4 w-4" /></button>
      <span className={cls('grid min-w-[3rem] place-items-center px-2 text-[15px] font-semibold tabnum', small && 'min-w-[2.4rem] text-sm')} aria-live="polite">{value}{unit}</span>
      <button type="button" className={cls(b, 'border-l')} onClick={() => onChange(Math.min(max, +(value + step).toFixed(1)))} disabled={value >= max} aria-label="More"><Plus className="h-4 w-4" /></button>
    </span>
  );
}

export function Modal({ open, onClose, children, wide = false, label = 'Dialog', bare = false }) {
  useLockScroll(open); useEscape(open, onClose);
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[80] flex items-end justify-center sm:items-center sm:p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>
          <div className="absolute inset-0 bg-black/55" onClick={onClose} />
          <motion.div role="dialog" aria-modal="true" aria-label={label} initial={{ y: 28, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 20, opacity: 0 }} transition={{ type: 'spring', stiffness: 380, damping: 32 }}
            className={cls('relative max-h-[92dvh] w-full overflow-y-auto shadow-pop', bare ? '' : 'bg-paper', wide ? 'sm:max-w-5xl' : 'sm:max-w-lg')}>
            {!bare && <button onClick={onClose} aria-label="Close" className="absolute right-2 top-2 z-10 grid h-10 w-10 place-items-center hover:bg-chalk"><X className="h-5 w-5" /></button>}
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
export function Drawer({ open, onClose, children, side = 'right', label = 'Panel', width = 'max-w-[460px]' }) {
  useLockScroll(open); useEscape(open, onClose);
  const from = side === 'right' ? { x: '100%' } : side === 'left' ? { x: '-100%' } : { y: '100%' };
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[70]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>
          <div className="absolute inset-0 bg-black/50" onClick={onClose} />
          <motion.aside role="dialog" aria-modal="true" aria-label={label} initial={from} animate={{ x: 0, y: 0 }} exit={from} transition={{ type: 'tween', duration: 0.26, ease: [0.2, 0.8, 0.2, 1] }}
            className={cls('absolute flex flex-col bg-paper shadow-pop', side === 'bottom' ? 'inset-x-0 bottom-0 max-h-[88dvh]' : cls('inset-y-0 w-full', width, side === 'right' ? 'right-0' : 'left-0'))}>
            {children}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
export const Field = ({ label, hint, error, children, className = '' }) => (
  <label className={cls('block', className)}>
    <span className="label">{label}</span>
    {children}
    {error ? <span className="mt-1 block text-[13px] font-semibold text-alert">{error}</span> : hint ? <span className="mt-1 block text-[13px] text-mute">{hint}</span> : null}
  </label>
);
export const Swatch = ({ hex, active, out, onClick, title, size = 'h-8 w-8' }) => (
  <button type="button" title={title} aria-label={title} aria-pressed={active} onClick={onClick}
    className={cls('relative shrink-0 rounded-full border transition-transform', size, active ? 'border-ink ring-2 ring-ink ring-offset-2' : 'border-black/15 hover:scale-110')} style={{ background: hex }}>
    {out && <span className="absolute inset-0 grid place-items-center"><span className="h-px w-[130%] rotate-45 bg-ink/70" /></span>}
  </button>
);
// tilts toward the pointer; used on offer cards
export function Tilt({ children, className = '', max = 9 }) {
  const ref = useRef(null);
  const move = (e) => { const el = ref.current; if (!el) return; const r = el.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5; el.style.transform = `perspective(900px) rotateY(${x * max}deg) rotateX(${-y * max}deg)`; el.style.setProperty('--gx', `${(x + 0.5) * 100}%`); el.style.setProperty('--gy', `${(y + 0.5) * 100}%`); };
  const leave = () => { if (ref.current) ref.current.style.transform = 'perspective(900px) rotateY(0deg) rotateX(0deg)'; };
  return <div ref={ref} onPointerMove={move} onPointerLeave={leave} className={cls('preserve-3d transition-transform duration-200 ease-out will-change-transform', className)}>{children}</div>;
}
export function Barcode({ value, height = 46, className = '' }) {
  const ref = useRef(null);
  useEffect(() => { let off = false; import('jsbarcode').then((m) => { if (!off && ref.current) try { m.default(ref.current, value, { format: 'CODE128', displayValue: false, margin: 0, height, width: 1.6, background: 'transparent' }); } catch { /* bad value */ } }); return () => { off = true; }; }, [value, height]);
  return <svg ref={ref} className={className} aria-label={`Barcode ${value}`} />;
}
export const Empty = ({ icon: Icon, title, children }) => (
  <div className="mx-auto max-w-md py-16 text-center">
    {Icon && <Icon className="mx-auto h-9 w-9" strokeWidth={1.5} />}
    <h2 className="mt-4 text-[20px] font-semibold">{title}</h2>
    <div className="mt-2 text-mute">{children}</div>
  </div>
);
