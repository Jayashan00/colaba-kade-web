'use client';
// Try the slip reader on any picture, without placing an order. Useful for checking how it copes with the slips
// your own customers send (paper deposit slips, CDM receipts, screenshots from banking apps).
import { useRef, useState } from 'react';
import { Upload, Loader2, FileImage, ScanLine, RotateCcw } from 'lucide-react';
import { Field } from '@/components/ui';
import { PageHead, Card, SlipChecks } from '@/components/admin/ui';
import { useStore } from '@/lib/store';
import { fileToSlip, makeSampleSlip, analyseSlip } from '@/lib/slipcheck';
import { rs, cls } from '@/lib/format';

const today = () => { const d = new Date(), p = (n) => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`; };
export default function SlipTest() {
  const settings = useStore((s) => s.settings), orders = useStore((s) => s.orders);
  const input = useRef(null); const [slip, setSlip] = useState(null); const [total, setTotal] = useState(1640); const [date, setDate] = useState(today());
  const [busy, setBusy] = useState(''); const [res, setRes] = useState(null); const [err, setErr] = useState(''); const [over, setOver] = useState(false);
  const take = async (file) => { if (!file) return; setErr(''); setRes(null); try { setSlip(await fileToSlip(file)); } catch (e) { setErr(e.message); } };
  const run = async () => {
    if (!slip || busy) return; setRes(null); setBusy('Reading the slip');
    const others = orders.filter((o) => o.payment.slip).map((o) => ({ id: o.id, hash: o.payment.slip.hash, ref: o.payment.check?.ref || o.payment.slip.ref }));
    const t0 = Date.now(), r = await analyseSlip({ dataUrl: slip.dataUrl, hash: slip.hash, order: { id: 'TEST', total: Number(total) || 0, createdAt: new Date(date + 'T12:00:00').getTime() || Date.now() }, banks: settings.banks, others, onStep: setBusy });
    setRes({ ...r, took: Math.round((Date.now() - t0) / 100) / 10 }); setBusy('');
  };
  return (
    <>
      <PageHead title="Slip reader" sub="Try the reader on any slip before you rely on it. It works on photos of paper slips and on screenshots from banking apps. Nothing here creates or changes an order." />
      <div className="grid gap-5 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)]">
        <Card title="1. The slip">
          {slip ? <div className="relative"><img src={slip.dataUrl} alt="The slip being tested" className="max-h-[420px] w-full border border-line object-contain" /><button type="button" onClick={() => { setSlip(null); setRes(null); }} className="btn-ghost mt-2 min-h-[38px] text-[13px]"><RotateCcw className="h-4 w-4" />Choose another picture</button></div> : (
            <button type="button" onClick={() => input.current?.click()} onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={(e) => { e.preventDefault(); setOver(false); take(e.dataTransfer.files?.[0]); }} className={cls('flex w-full flex-col items-center gap-2 border-2 border-dashed px-4 py-10 text-center', over ? 'border-ink bg-chalk' : 'border-mute/40 hover:border-ink')}>
              <Upload className="h-7 w-7" strokeWidth={1.6} /><span className="font-semibold">Upload a slip picture</span><span className="flex items-center gap-1.5 text-[13px] text-mute"><FileImage className="h-4 w-4" />JPG or PNG, a photo or a screenshot</span>
            </button>)}
          <input ref={input} type="file" accept="image/*" className="hidden" onChange={(e) => { take(e.target.files?.[0]); e.target.value = ''; }} />
          {err && <p className="mt-2 text-[13px] font-semibold text-alert">{err}</p>}
          {!slip && <p className="mt-3 text-[13px] text-mute">No slip to hand? <button type="button" className="link text-ink" onClick={() => { setRes(null); setSlip(makeSampleSlip({ total: Number(total) || 1640, bank: settings.banks[0], name: 'Test customer' })); }}>Use a practice slip</button> or <button type="button" className="link text-ink" onClick={() => { setRes(null); setSlip(makeSampleSlip({ total: Number(total) || 1640, bank: settings.banks[0], name: 'Test customer', wrong: true })); }}>one with the wrong amount</button>.</p>}
          <div className="mt-4 grid grid-cols-2 gap-3 border-t border-line pt-4">
            <Field label="Order total (Rs)"><input className="field tabnum" inputMode="numeric" value={total} onChange={(e) => setTotal(e.target.value.replace(/[^\d.]/g, ''))} /></Field>
            <Field label="Order date"><input className="field" type="date" value={date} onChange={(e) => setDate(e.target.value)} /></Field>
          </div>
          <p className="mt-2 text-[13px] text-mute">The reader compares the slip with these, and with the shop account{settings.banks[0] ? ` ending ${String(settings.banks[0].account).replace(/\D/g, '').slice(-4)}` : ''} from Settings.</p>
          <button type="button" className="btn-ink mt-4 w-full" disabled={!slip || !!busy} onClick={run}>{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ScanLine className="h-4 w-4" />}{busy || 'Check this slip'}</button>
        </Card>
        <Card title="2. What the reader found">
          {!res ? <p className="py-10 text-center text-mute">{busy ? `${busy}…` : 'Upload a slip and press “Check this slip”.'}</p> : (
            <>
              <SlipChecks check={res} />
              <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2 border-t border-line pt-4 text-[14px] sm:grid-cols-4">
                <div><dt className="text-[12px] text-mute">Amount read</dt><dd className="font-semibold tabnum">{res.amount != null ? rs(res.amount) : 'None'}</dd></div>
                <div><dt className="text-[12px] text-mute">Reference</dt><dd className="break-all font-semibold">{res.ref || 'None'}</dd></div>
                <div><dt className="text-[12px] text-mute">Bank</dt><dd className="font-semibold">{res.bank || 'Not recognised'}</dd></div>
                <div><dt className="text-[12px] text-mute">Time taken</dt><dd className="font-semibold tabnum">{res.took} s</dd></div>
              </dl>
              {res.tries?.length > 0 && <p className="mt-3 text-[13px] text-mute">Readings tried: {res.tries.map((t) => `${t.label.toLowerCase()} (${t.confidence}%)`).join(', ')}.</p>}
              <p className="mt-4 text-[13px] font-semibold">Text read from the slip</p>
              <pre className="mt-1 max-h-64 overflow-auto whitespace-pre-wrap bg-chalk p-3 text-[12px] leading-snug">{res.text || 'Nothing could be read.'}</pre>
            </>)}
          <p className="mt-4 border-t border-line pt-3 text-[12px] text-mute">The reader only compares what is printed on the slip with the order. It cannot see your bank account, so it never approves an order by itself: you always make the final decision, and for large orders you should check the money has arrived.</p>
        </Card>
      </div>
    </>
  );
}
