'use client';
import dynamic from 'next/dynamic';
import { useEffect, useMemo, useState } from 'react';
import { RotateCw, ZoomIn, ZoomOut, Ruler, Hand, Loader2, ImageOff } from 'lucide-react';
import { CHARTS, inch } from '@/lib/sizing';
import { colorOf } from '@/lib/store';
import { cls } from '@/lib/format';

const GarmentStage = dynamic(() => import('./GarmentStage'), { ssr: false });
export const hasWebGL = () => { try { const c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'))); } catch { return false; } };
// what the 3D stage should load for a colour: the garment cut out of its photo (made when the photo was added)
export const sourceOf = (product, c) => (product.model3d?.mode === 'panel' ? { front: c.front, back: c.back || '', mode: 'panel' } : c.cut?.front ? { front: c.cut.front, back: c.cut.back || '', mode: 'cutout' } : { front: c.front, back: c.back || '', mode: product.model3d?.mode === 'cutout' ? 'cutout' : 'auto' });
export const has3D = (product, c) => !!product?.model3d?.enabled && !!(c?.cut?.front || c?.front);

// how much wider and longer one size is than the middle size of its chart (real figures from the size chart)
export function sizeStretch(chartId, size) {
  const chart = CHARTS[chartId]; if (!chart) return { sx: 1, sy: 1, row: null, chart: null };
  const rows = chart.rows, i = Math.max(0, rows.findIndex((r) => r.size === size)), row = rows[i], mid = rows[Math.floor((rows.length - 1) / 2)];
  const clamp = (v) => Math.max(0.84, Math.min(1.2, v));
  const sx = row.g && mid.g ? clamp(row.g / mid.g) : clamp(1 + (i - (rows.length - 1) / 2) * 0.04);
  const sy = row.len && mid.len ? clamp(row.len / mid.len) : 1 + (sx - 1) * 0.4;
  return { sx, sy, row, chart };
}
export const fmtLen = (cm, unit) => (unit === 'in' ? `${inch(cm)} in` : `${cm} cm`);

// One garment, built from its photographs, turned by dragging. Choosing a size stretches it by the size chart and
// (with the ruler on) lays the chest or waist and the length on it as measuring lines.
export default function Viewer3D({ product, color, size, className = '', compact = false, unit = 'cm', ruler = false, hang = false }) {
  const [view, setView] = useState('front'); const [snap, setSnap] = useState(0);
  const face = (v) => { setView(v); setSnap((n) => n + 1); };
  const [auto, setAuto] = useState(!ruler);
  const [zoom, setZoom] = useState(5);
  const [measure, setMeasure] = useState(ruler);
  const [status, setStatus] = useState('loading');
  const [gl, setGl] = useState(true);
  useEffect(() => { setGl(hasWebGL()); }, []);
  const c = colorOf(product, color);
  const { sx, sy, row, chart } = sizeStretch(product.chart, size);
  const src = sourceOf(product, c);
  const canMeasure = !!row && (row.g > 0 || row.len > 0);
  const lines = useMemo(() => {
    if (!measure || !canMeasure) return [];
    const out = [];
    if (row.g > 0) out.push(chart.measure === 'waist' ? { kind: 'across', at: 0.035, label: `Waist ${fmtLen(row.g, unit)}` } : { kind: 'across', at: 0.36, share: 0.56, label: `${chart.gLabel} ${fmtLen(row.g, unit)}` });
    if (row.len > 0) out.push({ kind: 'length', label: `Length ${fmtLen(row.len, unit)}` });
    return out;
  }, [measure, canMeasure, row, chart, unit]);
  // on the rack the garment hangs from its top edge, so every garment meets the hanger at the same height
  const items = useMemo(() => [{ id: 'g', ...src, sx, sy, lines, ...(hang ? { anchor: 'top', y: 0.98, fit: { w: 1.75, h: 1.9 } } : {}) }], [src.front, src.back, src.mode, sx, sy, lines, hang]); // eslint-disable-line react-hooks/exhaustive-deps
  const B = ({ label, active, onClick, children }) => <button type="button" aria-label={label} title={label} aria-pressed={active} onClick={onClick} className={cls('grid h-9 w-9 place-items-center rounded-full border transition-colors', active ? 'border-ink bg-ink text-paper' : 'border-line bg-paper/95 text-ink hover:border-ink')}>{children}</button>;

  if (!gl) return <div className={cls('relative aspect-[4/5] bg-[#f4f4f4]', className)}><img src={c.cut?.front || c.front} alt={product.name} className="absolute inset-0 h-full w-full object-contain p-6" /><p className="absolute inset-x-0 bottom-3 bg-paper/80 py-1 text-center text-[13px] text-mute">The 3D view needs WebGL, which this browser has switched off.</p></div>;
  return (
    <div className={cls('relative aspect-[4/5] w-full overflow-hidden bg-[#f4f4f4]', className)}>
      <GarmentStage items={items} view={view} snap={snap} autoRotate={auto && !measure} zoom={zoom} fit={{ w: measure ? 1.6 : 1.85, h: 2.15 }} onStatus={setStatus} startAngle={measure ? 0 : -0.5} />
      {status === 'loading' && <div className="absolute inset-0 grid place-items-center"><div className="flex flex-col items-center gap-2 text-[13px] text-mute"><Loader2 className="h-7 w-7 animate-spin text-ink" />{src.mode === 'auto' ? 'Preparing the 3D view…' : null}</div></div>}
      {status === 'error' && <div className="absolute inset-0 grid place-items-center text-mute"><ImageOff className="h-8 w-8" /></div>}
      <div className="pointer-events-none absolute left-3 top-3 max-w-[72%]">
        {measure && canMeasure ? <p className="inline-flex items-center gap-1.5 rounded-full bg-paper px-3 py-1 text-[12px] font-medium shadow-card"><Ruler className="h-3.5 w-3.5" />Size {size}, measured on the garment</p>
          : !compact && <p className="inline-flex items-center gap-1.5 rounded-full bg-paper/90 px-3 py-1 text-[12px]"><Hand className="h-3.5 w-3.5" />Drag to turn</p>}
      </div>
      {hang && <div className="pointer-events-none absolute inset-x-0 top-0" aria-hidden="true"><span className="absolute inset-x-0 top-[22px] h-[5px] bg-gradient-to-b from-[#d9d9d9] to-[#8f8f8f] shadow-[0_3px_5px_rgba(0,0,0,.2)]" /><span className="absolute left-1/2 top-[14px] h-[30px] w-[22px] -translate-x-1/2 rounded-t-full border-[3px] border-b-0 border-[#8a8a8a]" /><span className="absolute left-1/2 top-[42px] h-[26px] w-[3px] -translate-x-[11px] bg-[#8a8a8a]" /></div>}
      <div className="absolute right-3 top-3 flex flex-col gap-1.5">
        <B label="Turn by itself" active={auto && !measure} onClick={() => { setAuto((a) => !a || measure); setMeasure(false); }}><RotateCw className="h-4 w-4" /></B>
        <B label="Zoom in" onClick={() => setZoom((z) => Math.max(3, z - 0.6))}><ZoomIn className="h-4 w-4" /></B>
        <B label="Zoom out" onClick={() => setZoom((z) => Math.min(7.5, z + 0.6))}><ZoomOut className="h-4 w-4" /></B>
        {canMeasure && <B label="Show the measurements of this size" active={measure} onClick={() => { setMeasure((v) => !v); face('front'); }}><Ruler className="h-4 w-4" /></B>}
      </div>
      {src.back ? <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 overflow-hidden rounded-full border border-line bg-paper text-[13px] font-medium">
        {['front', 'back'].map((v) => <button key={v} type="button" onClick={() => { face(v); setAuto(false); setMeasure((m) => m && v === 'front'); }} className={cls('px-4 py-1.5 capitalize', view === v ? 'bg-ink text-paper' : 'hover:bg-chalk')}>{v}</button>)}
      </div> : !compact && <p className="absolute bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-paper/90 px-3 py-1 text-[12px] text-mute">Front and sides. Add a back photo to turn it right round.</p>}
    </div>
  );
}
