'use client';
import { useMemo } from 'react';
import { ExternalLink, Store, Server, Globe, ArrowRight, ScanBarcode, PackagePlus, FlaskConical } from 'lucide-react';
import { PageHead, Card, Toggle, Row, Th, Td } from '@/components/admin/ui';
import { LiveDot } from '@/components/ui';
import { useStore } from '@/lib/store';
import { useNow } from '@/lib/hooks';
import { cls, time, ago } from '@/lib/format';

const MAP = [['Product name, in English and Sinhala', 'products.nameEn, nameSi', 'Product name on the shop'], ['Price and marked price of each size and colour', 'variants.price, mrp', 'Price and the crossed-out price'], ['Stock of each size and colour', 'variants.stock (sum of stock movements)', '“In stock”, “Only 2 left”, “Sold out”'], ['Barcode and item code', 'variants.barcode, sku', 'Packing slip and order lines'], ['Promotions', 'promotions', 'Price cuts in Seasons and offers'], ['Customers and loyalty points', 'customers.points', 'Points in the customer’s account'], ['Web orders', 'sales (written back)', 'A bill at the counter, so stock and reports include web sales']];
export default function PosAdmin() {
  const settings = useStore((s) => s.settings), setSettings = useStore((s) => s.setSettings), posLog = useStore((s) => s.posLog), posEvent = useStore((s) => s.posEvent), products = useStore((s) => s.products), toast = useStore((s) => s.toast);
  const now = useNow(1000);
  const low = useMemo(() => { const out = []; products.forEach((p) => p.unit === 'pcs' && p.variants.forEach((v) => { if (v.stock <= 2) out.push({ p, v }); })); return out.sort((a, b) => a.v.stock - b.v.stock); }, [products]);
  const fire = (kind) => { const e = posEvent(kind); toast(e ? (kind === 'sale' ? `Counter sold 1 × ${e.text}. ${e.left} left.` : `Received ${e.qty} × ${e.text}.`) : 'Nothing to change right now.'); };
  const Node = ({ icon: I, title, sub, on }) => <div className={cls('flex-1 border p-4', on ? 'border-ink bg-ink text-paper' : 'border-line bg-paper')}><I className="h-6 w-6" strokeWidth={1.6} /><p className="mt-2 font-semibold">{title}</p><p className={cls('text-[13px]', on ? 'text-paper/70' : 'text-mute')}>{sub}</p></div>;
  return (
    <>
      <PageHead title="POS link" sub="The shop’s Nodemor POS keeps the stock. This site reads it, so a shirt sold at the counter disappears from the web a moment later, and a web order comes off the shelf count.">
        <a href={settings.shop.posUrl} target="_blank" rel="noreferrer" className="btn-line min-h-[42px]"><ExternalLink className="h-4 w-4" />Open the POS</a>
      </PageHead>
      <div className="flex items-start gap-3 border border-ink bg-tag p-4 text-tag-ink"><FlaskConical className="mt-0.5 h-5 w-5 shrink-0" /><p className="text-[15px]"><b>Preview mode.</b> This preview is not connected to the real POS yet. The counter activity below is simulated so you can see live stock working on the shop. The real connection is part of the build phase and uses the sync service the POS already has.</p></div>
      <div className="mt-3 flex flex-col items-stretch gap-2 md:flex-row md:items-center">
        <Node icon={Store} title="Counter" sub="Nodemor POS: every sale, return and delivery" on /><ArrowRight className="mx-auto h-5 w-5 shrink-0 rotate-90 md:rotate-0" />
        <Node icon={Server} title="Shop server" sub="The POS sync service keeps one master copy" /><ArrowRight className="mx-auto h-5 w-5 shrink-0 rotate-90 md:rotate-0" />
        <Node icon={Globe} title="This website" sub="Reads stock and prices; sends web orders back" on />
      </div>
      <div className="mt-3 grid gap-3 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
        <div className="grid content-start gap-3">
          <Card title="Simulated counter">
            <Row label="Keep the counter busy" hint="A sale or a delivery every so often, on its own."><Toggle on={settings.pos.demoFeed} onChange={(v) => setSettings({ pos: { ...settings.pos, demoFeed: v } })} label="Simulated counter" /></Row>
            <Row label="How often"><select className="field w-auto py-1.5" value={settings.pos.everySec} onChange={(e) => setSettings({ pos: { ...settings.pos, everySec: Number(e.target.value) } })}><option value={12}>Every 12 seconds</option><option value={35}>Every 35 seconds</option><option value={90}>Every minute and a half</option></select></Row>
            <div className="mt-3 flex flex-wrap gap-2"><button className="btn-ink" onClick={() => fire('sale')}><ScanBarcode className="h-[18px] w-[18px]" />Ring up a counter sale</button><button className="btn-line" onClick={() => fire('restock')}><PackagePlus className="h-[18px] w-[18px]" />Receive a delivery</button></div>
            <p className="mt-3 text-[13px] text-mute">Open a product on the shop in another tab, then ring up a sale here. Its stock line changes while you watch.</p>
          </Card>
          <Card title="What the site takes from the POS" pad={false}>
            <table className="w-full border-collapse text-[13px]"><thead><tr className="border-b border-line"><Th>From the POS</Th><Th>Record</Th><Th>Used for</Th></tr></thead><tbody>{MAP.map(([a, b, c]) => <tr key={a} className="border-b border-line last:border-b-0"><Td>{a}</Td><Td><code className="text-[12px] text-mute">{b}</code></Td><Td>{c}</Td></tr>)}</tbody></table>
          </Card>
        </div>
        <div className="grid content-start gap-3">
          <Card title="Counter activity" pad={false} action={<span className="flex items-center gap-2 text-[12px] font-semibold"><LiveDot />{settings.pos.demoFeed ? 'running' : 'paused'}</span>}>
            {posLog.length === 0 ? <p className="p-8 text-center text-mute">Nothing yet. Ring up a sale to see it land here.</p> : <ul className="max-h-[360px] divide-y divide-line overflow-y-auto">{posLog.map((e) => <li key={e.id} className="flex items-center gap-3 px-4 py-2.5"><span className={cls('grid h-8 w-8 shrink-0 place-items-center', e.kind === 'sale' ? 'bg-chalk' : 'bg-live/10 text-live')}>{e.kind === 'sale' ? <ScanBarcode className="h-4 w-4" /> : <PackagePlus className="h-4 w-4" />}</span><span className="min-w-0 flex-1"><span className="block truncate text-[14px] font-semibold">{e.text}</span><span className="text-[12px] text-mute tabnum">{e.kind === 'sale' ? 'Sold 1' : `Received ${e.qty}`} · {e.bill} · {time(e.at)} ({ago(e.at, now || Date.now())})</span></span><span className={cls('px-2 py-0.5 text-[12px] font-semibold tabnum', e.left <= 2 ? 'bg-tag text-tag-ink' : 'bg-chalk')}>{e.left} left</span></li>)}</ul>}
          </Card>
          <Card title={`Running low (${low.length})`} pad={false}>
            <div className="max-h-[320px] overflow-auto"><table className="w-full border-collapse"><thead><tr className="border-b border-line"><Th>Item</Th><Th>Colour, size</Th><Th>Code</Th><Th className="text-right">Left</Th></tr></thead><tbody>{low.map(({ p, v }) => <tr key={v.id} className="border-b border-line last:border-b-0"><Td><span className="text-[14px] font-semibold">{p.name}</span></Td><Td><span className="text-[13px]">{[v.color, v.size].filter(Boolean).join(', ')}</span></Td><Td><span className="text-[12px] text-mute tabnum">{v.sku}</span></Td><Td className="text-right"><span className={cls('px-2 py-0.5 text-[12px] font-semibold tabnum', v.stock === 0 ? 'bg-alert text-white' : 'bg-tag text-tag-ink')}>{v.stock}</span></Td></tr>)}</tbody></table></div>
          </Card>
        </div>
      </div>
    </>
  );
}
