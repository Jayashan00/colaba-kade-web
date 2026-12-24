'use client';
import dynamic from 'next/dynamic';
import { useEffect, useMemo, useState } from 'react';
import { RotateCw, ZoomIn, ZoomOut, Ruler, Hand, Loader2, ImageOff } from 'lucide-react';
import { CHARTS, inch } from '@/lib/sizing';
import { colorOf } from '@/lib/store';
import { cls } from '@/lib/format';

const GarmentStage = dynamic(() => import('./GarmentStage'), { ssr: false });
export const hasWebGL = () => { try { const c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'))); } catch { return false; } };
// what the 3D stage should load for a colour: the ready cut-out if there is one, otherwise the photo itself
export const sourceOf = (product, c) => (product.model3d?.mode === 'panel' ? { front: c.front, back: c.back || '', mode: 'panel' } : c.cut?.front ? { front: c.cut.front, back: c.cut.back || '', mode: 'cutout' } : { front: c.front, back: c.back || '', mode: product.model3d?.mode === 'cutout' ? 'cutout' : 'auto' });

// One garment, built from its photograph and turned by dragging. Size changes scale it slightly.
export default function Viewer3D({ product, color, size, className = '', compact = false }) {
  const [view, setView] = useState('front');
  const [auto, setAuto] = useState(true);
  const [zoom, setZoom] = useState(5);
  const [measure, setMeasure] = useState(false);
  const [status, setStatus] = useState('loading');
  const [unit, setUnit] = useState('cm');
  const [gl, setGl] = useState(true);
  useEffect(() => { setGl(hasWebGL()); }, []);
  const c = colorOf(product, color);
  const chart = CHARTS[product.chart];
  const idx = chart ? Math.max(0, chart.rows.findIndex((r) => r.size === size)) : 0;
  const row = chart?.rows[idx];
  const scale = chart ? 1 + (idx - (chart.rows.length - 1) / 2) * 0.03 : 1;
  const src = sourceOf(product, c);
  const items = useMemo(() => [{ id: 'g', ...src }], [src.front, src.back, src.mode]); // eslint-disable-line react-hooks/exhaustive-deps
  const fmt = (cm) => (unit === 'cm' ? `${cm} cm` : `${inch(cm)} in`);
  const canMeasure = !!row && (row.g > 0 || row.len > 0);
  const B = ({ label, active, onClick, children }) => <button type="button" aria-label={label} title={label} aria-pressed={active} onClick={onClick} className={cls('grid h-9 w-9 place-items-center rounded-full border transition-colors', active ? 'border-ink bg-ink text-paper' : 'border-line bg-paper/95 text-ink hover:border-ink')}>{children}</button>;

  if (!gl) return <div className={cls('studio relative aspect-[4/5]', className)}><img src={c.front} alt={product.name} className="absolute inset-0 h-full w-full" /><p className="absolute inset-x-0 bottom-3 bg-paper/80 py-1 text-center text-[13px] text-mute">The 3D view needs WebGL, which this browser has switched off.</p></div>;
  return (
    <div className={cls('relative aspect-[4/5] w-full overflow-hidden bg-[#f4f4f4]', className)}>
      <GarmentStage items={items} view={view} autoRotate={auto} scale={scale} zoom={zoom} onStatus={setStatus} startAngle={-0.5} />
      {status === 'loading' && <div className="absolute inset-0 grid place-items-center"><div className="flex flex-col items-center gap-2 text-[13px] text-mute"><Loader2 className="h-7 w-7 animate-spin text-ink" />{src.mode === 'auto' ? 'Preparing the 3D view…' : null}</div></div>}
      {status === 'error' && <div className="absolute inset-0 grid place-items-center text-mute"><ImageOff className="h-8 w-8" /></div>}
      <div className="pointer-events-none absolute left-3 top-3 max-w-[72%]">
        {measure && canMeasure ? (
          <div className="pointer-events-auto rounded bg-paper px-3 py-2 text-[13px] leading-snug shadow-card">
            <p className="font-semibold">Size {size}</p>
            {row.g > 0 && <p>{chart.gLabel} of the garment: {fmt(row.g)}</p>}
            {row.len > 0 && <p>Length: {fmt(row.len)}</p>}
            <p className="text-mute">Made for a {chart.measure} of {fmt(row.lo)} to {fmt(row.hi)}</p>
            <button type="button" className="link mt-1 text-[12px] text-mute" onClick={() => setUnit((u) => (u === 'cm' ? 'in' : 'cm'))}>Show in {unit === 'cm' ? 'inches' : 'centimetres'}</button>
          </div>
        ) : !compact && <p className="inline-flex items-center gap-1.5 rounded-full bg-paper/90 px-3 py-1 text-[12px]"><Hand className="h-3.5 w-3.5" />Drag to turn</p>}
      </div>
      <div className="absolute right-3 top-3 flex flex-col gap-1.5">
        <B label="Turn by itself" active={auto} onClick={() => setAuto((a) => !a)}><RotateCw className="h-4 w-4" /></B>
        <B label="Zoom in" onClick={() => setZoom((z) => Math.max(3, z - 0.6))}><ZoomIn className="h-4 w-4" /></B>
        <B label="Zoom out" onClick={() => setZoom((z) => Math.min(7.5, z + 0.6))}><ZoomOut className="h-4 w-4" /></B>
        {canMeasure && <B label="Show measurements" active={measure} onClick={() => setMeasure((v) => !v)}><Ruler className="h-4 w-4" /></B>}
      </div>
      {src.back ? <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 overflow-hidden rounded-full border border-line bg-paper text-[13px] font-medium">
        {['front', 'back'].map((v) => <button key={v} type="button" onClick={() => { setView(v); setAuto(false); }} className={cls('px-4 py-1.5 capitalize', view === v ? 'bg-ink text-paper' : 'hover:bg-chalk')}>{v}</button>)}
      </div> : !compact && <p className="absolute bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-paper/90 px-3 py-1 text-[12px] text-mute">Front and sides. This colour has no back photo yet.</p>}
    </div>
  );
}
