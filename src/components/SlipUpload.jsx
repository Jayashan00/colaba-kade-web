'use client';
import { useRef, useState } from 'react';
import { Upload, X, Copy, Check, FileImage, FlaskConical, Loader2 } from 'lucide-react';
import { useStore } from '@/lib/store';
import { fileToSlip, makeSampleSlip } from '@/lib/slipcheck';
import { rs, cls } from '@/lib/format';

function CopyLine({ label, value }) {
  const [ok, setOk] = useState(false);
  return (
    <div className="flex items-center justify-between gap-3 border-b border-line py-2 last:border-b-0">
      <span><span className="block text-[12px] text-mute">{label}</span><span className="font-semibold tabnum">{value}</span></span>
      <button type="button" onClick={() => { navigator.clipboard?.writeText(String(value).replace(/\s/g, '')).then(() => { setOk(true); setTimeout(() => setOk(false), 1600); }); }} className="flex items-center gap-1.5 px-2 py-1.5 text-[13px] font-semibold hover:bg-paper" aria-label={`Copy ${label}`}>{ok ? <Check className="h-4 w-4 text-live" /> : <Copy className="h-4 w-4" />}{ok ? 'Copied' : 'Copy'}</button>
    </div>
  );
}
export function BankDetails({ total }) {
  const banks = useStore((s) => s.settings.banks);
  return (
    <div className="grid gap-3">
      {banks.map((b) => (
        <div key={b.id} className="bg-chalk px-4 py-2">
          <CopyLine label="Bank and branch" value={`${b.bank}, ${b.branch}`} /><CopyLine label="Account name" value={b.holder} /><CopyLine label="Account number" value={b.account} /><CopyLine label="Amount to send" value={rs(total)} />
        </div>
      ))}
    </div>
  );
}
// value: { dataUrl, hash, w, h, sample?, wrong?, ref? } | null
export default function SlipUpload({ total, name, value, onChange }) {
  const input = useRef(null); const [busy, setBusy] = useState(false); const [err, setErr] = useState(''); const [over, setOver] = useState(false);
  const settings = useStore((s) => s.settings);
  const take = async (file) => { if (!file) return; setErr(''); setBusy(true); try { onChange(await fileToSlip(file)); } catch (e) { setErr(e.message); } setBusy(false); };
  const sample = (wrong) => { setErr(''); onChange(makeSampleSlip({ total, bank: settings.banks[0], name, wrong })); };
  return (
    <div>
      {value ? (
        <div className="flex items-center gap-4 border border-line p-3">
          <img src={value.dataUrl} alt="Your slip" className="h-24 w-20 border border-line object-cover object-top" />
          <div className="min-w-0 flex-1"><p className="flex items-center gap-2 font-semibold"><Check className="h-4 w-4 text-live" />Slip attached{value.sample && <span className="bg-ink px-1.5 py-0.5 text-[11px] text-paper">practice</span>}</p><p className="text-[13px] text-mute">The shop will check it against your order.</p></div>
          <button type="button" onClick={() => onChange(null)} className="flex items-center gap-1 px-2 py-2 text-[13px] font-semibold hover:bg-chalk"><X className="h-4 w-4" />Remove</button>
        </div>
      ) : (
        <button type="button" onClick={() => input.current?.click()} onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={(e) => { e.preventDefault(); setOver(false); take(e.dataTransfer.files?.[0]); }}
          className={cls('flex w-full flex-col items-center gap-2 border-2 border-dashed px-4 py-7 text-center transition-colors', over ? 'border-ink bg-tag/30' : 'border-mute/40 hover:border-ink')}>
          {busy ? <Loader2 className="h-7 w-7 animate-spin" /> : <Upload className="h-7 w-7" strokeWidth={1.6} />}
          <span className="font-semibold">Upload the bank slip</span>
          <span className="flex items-center gap-1.5 text-[13px] text-mute"><FileImage className="h-4 w-4" />A photo of the paper slip or a screenshot of the transfer</span>
        </button>
      )}
      <input ref={input} type="file" accept="image/*" className="hidden" onChange={(e) => { take(e.target.files?.[0]); e.target.value = ''; }} />
      {err && <p className="mt-2 text-[13px] font-semibold text-alert">{err}</p>}
      {settings.demo && !value && (
        <p className="mt-3 flex flex-wrap items-center gap-2 text-[13px]"><FlaskConical className="h-4 w-4" /><span className="text-mute">Trying the preview?</span><button type="button" className="link font-semibold" onClick={() => sample(false)}>Use a practice slip</button><span className="text-mute">or</span><button type="button" className="link font-semibold" onClick={() => sample(true)}>one with the wrong amount</button></p>
      )}
    </div>
  );
}
