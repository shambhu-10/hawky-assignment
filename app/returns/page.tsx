'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import { BENCH, CASES, COLOUR_KEYS, CREATIVES, GAP_REASONS, HYP, QUOTES, REASONS, TIMELINE, type Verdict } from '@/lib/data';
import { colourTotals, econ, fmt, mixFor, status } from '@/lib/econ';
import { useStore } from '@/lib/store';
import { Bar } from '@/components/charts';
import { Btn, Card, cx, Dot, Drawer, Footnote, PageHead, Segmented, Src } from '@/components/ui';

const VERDICT_TONE: Record<Verdict, 'accent' | 'warn' | 'gain' | 'loss'> = { Likely: 'accent', Open: 'warn', Unlikely: 'gain', Partly: 'warn', Doubtful: 'loss' };

export default function Returns() {
  const router = useRouter();
  const { colour, setColour, C, M, paused, setFocusAd } = useStore();
  const [caseId, setCaseId] = useState<string | null>(null);

  const t = colourTotals(colour);
  const mix = mixFor(colour);
  const gap = GAP_REASONS.reduce((s, i) => s + mix[i], 0);
  const order = (idx: number[]) => idx.map(i => [i, mix[i]] as const).sort((a, b) => b[1] - a[1]);
  const gapRows = order(GAP_REASONS);
  const otherRows = order(REASONS.map((_, i) => i).filter(i => !GAP_REASONS.includes(i)));

  const adIds = { All: ['A', 'B', 'C'], Black: ['A', 'B'], 'Sage Green': ['A', 'B'], 'Dusty Rose': ['C', 'A'] }[colour];
  const quotes = QUOTES.filter(q => colour === 'All' || q.tags.includes(colour) || q.tags.includes('size') || q.tags.includes('laptop')).slice(0, 4);
  const cases = CASES.filter(c => colour === 'All' || c.colour === colour);
  const open = CASES.find(c => c.id === caseId);

  const Row = ({ i, v, hot }: { i: number; v: number; hot: boolean }) => (
    <div className="grid grid-cols-[minmax(0,180px)_minmax(0,1fr)_40px] items-center gap-4 py-1.5 max-sm:grid-cols-[minmax(0,1fr)_40px]">
      <span className="text-[13.5px]">{REASONS[i]}</span>
      <div className="max-sm:order-3 max-sm:col-span-2"><Bar value={v} max={45} tone={hot ? 'loss' : 'meta'} /></div>
      <span className="tnum text-right text-[13.5px] font-semibold">{Math.round(v)}%</span>
    </div>
  );

  return (
    <>
      <PageHead step="Step 2 of 4 · Find the cause" title="Why customers send the Commuter back"
        right={<Segmented label="Colour" value={colour} onChange={setColour} options={COLOUR_KEYS.map(c => ({ v: c, l: c }))} />} />

      <div className="grid divide-y divide-line rounded-xl border border-line bg-surface shadow-card sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
        {[
          ['Orders', fmt.n(t.orders), 'Website, 30 days'],
          ['Return rate', fmt.p(t.rate), `Amazon-level ${fmt.p(BENCH)}`],
          ['Expectation gap', `${Math.round(gap)}%`, 'of returns'],
          ['Grade A on arrival', '75–80%', 'unused, resellable'],
        ].map(([l, v, s], i) => (
          <div key={l} className="px-5 py-4">
            <div className="text-[12.5px] text-ink-2">{l}{i === 3 && <Src />}</div>
            <div className="tnum mt-0.5 text-[26px] font-semibold tracking-[-0.02em]">{v}</div>
            <div className="text-[12.5px] text-ink-3">{s}</div>
          </div>
        ))}
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <Card title="Why they returned" aside="share of returns">
          <div className="px-5 pb-5 pt-3">
            <div className="flex items-center justify-between pb-1"><span className="label text-loss">Expectation gap</span><span className="tnum text-[12.5px] font-semibold text-loss">{Math.round(gap)}%</span></div>
            {gapRows.map(([i, v]) => <Row key={i} i={i} v={v} hot />)}
            <div className="label mb-1 mt-4">Everything else</div>
            {otherRows.map(([i, v]) => <Row key={i} i={i} v={v} hot={false} />)}
          </div>
        </Card>

        <div className="space-y-5">
          <Card title="Condition on arrival" aside={<>QC grade<Src /></>}>
            <div className="px-5 pb-5 pt-4">
              <div className="flex h-7 overflow-hidden rounded-md text-[11.5px] font-semibold text-white">
                <div className="grid place-items-center bg-gain" style={{ width: '78%' }}>A 78%</div>
                <div className="grid place-items-center bg-warn" style={{ width: '10%' }}>B</div>
                <div className="grid place-items-center bg-loss" style={{ width: '12%' }}>C</div>
              </div>
              <p className="mt-2 text-[12.5px] text-ink-3">The bags are fine. 12% sell as seconds at 40% off.</p>
            </div>
          </Card>
          <Card title="Ads selling this bag">
            <ul className="divide-y divide-line px-5 pb-1 pt-1">
              {adIds.map(id => {
                const c = CREATIVES.find(x => x.id === id)!, e = econ(c, { C, M }), st = status(c, { C, M }, !!paused[id]);
                return (
                  <li key={id} className="flex items-center justify-between gap-3 py-3">
                    <span className="min-w-0"><span className="block truncate text-[13.5px] font-medium">{c.name}</span>
                      <span className="tnum block text-[12px] text-ink-3">{fmt.x(c.roas)} Meta · {fmt.p(c.r)} returned</span></span>
                    <span className="flex items-center gap-1.5 text-[12.5px] text-ink-2"><Dot tone={st === 'loss' ? 'loss' : st === 'even' ? 'warn' : 'gain'} />{fmt.Ls(e.contr)}</span>
                  </li>
                );
              })}
            </ul>
            <div className="border-t border-line p-3">
              <Btn kind="ghost" small className="w-full justify-between" onClick={() => { setFocusAd(adIds[0]); router.push('/ads/'); }}>Check these ads after returns <ArrowRight size={14} /></Btn>
            </div>
          </Card>
        </div>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <Card title="In customers’ words">
          <ul className="space-y-2 px-5 pb-5 pt-3">
            {quotes.map(q => <li key={q.t} className="border-l-2 border-line pl-3 text-[13.5px] text-ink">{'“'}{q.t}{'”'}</li>)}
          </ul>
        </Card>
        <Card title="One order, start to finish" aside="replaces four tabs">
          <ul className="divide-y divide-line px-2 pb-2 pt-2">
            {cases.map(c => (
              <li key={c.id}>
                <button onClick={() => setCaseId(c.id)} className="flex w-full items-center justify-between gap-3 rounded-lg px-3 py-3 text-left hover:bg-canvas">
                  <span><span className="font-mono text-[12.5px]">{c.id}</span><span className="ml-2 text-[13.5px] text-ink-2">{c.colour} · {c.ad}</span></span>
                  <ArrowRight size={14} className="text-ink-3" />
                </button>
              </li>
            ))}
            {!cases.length && <li className="px-3 py-3 text-[13px] text-ink-3">No sample order for this view.</li>}
          </ul>
        </Card>
      </div>

      <Card title="What changed, and what else could explain it" className="mt-5">
        <div className="grid gap-px px-5 pt-4 sm:grid-cols-5">
          {TIMELINE.map(x => (
            <div key={x.d} className={cx('border-t-2 pr-3 pt-2', x.hot ? 'border-warn' : 'border-line')}>
              <div className="label">{x.d}</div><div className="text-[13px] font-medium">{x.t}</div>
            </div>
          ))}
        </div>
        <div className="divide-y divide-line px-5 pb-2 pt-4">
          {HYP.map(h => (
            <div key={h.h} className="grid grid-cols-[minmax(0,1.1fr)_90px_minmax(0,1.6fr)] items-baseline gap-4 py-2.5 max-md:grid-cols-[minmax(0,1fr)_90px]">
              <span className="text-[13.5px] font-medium">{h.h}</span>
              <span className="flex items-center gap-1.5 text-[12.5px] text-ink-2"><Dot tone={VERDICT_TONE[h.v]} />{h.v}</span>
              <span className="text-[12.5px] text-ink-3 max-md:col-span-2">{h.ev}</span>
            </div>
          ))}
        </div>
      </Card>

      <div className="mt-4"><Footnote /></div>

      <Drawer open={!!open} onClose={() => setCaseId(null)} eyebrow={open ? `${open.colour} · ${open.ad}` : ''} title={open ? `Order ${open.id}` : ''}>
        {open && (
          <ol className="relative space-y-5 border-l border-line pl-5">
            {open.steps.map(([k, v], i) => (
              <li key={k} className="relative">
                <span className={cx('absolute -left-[25px] top-1.5 h-2 w-2 rounded-full', i === open.steps.length - 1 ? 'bg-loss' : 'bg-ink-3')} />
                <div className="label">{k}</div>
                <div className={cx('text-[14px]', i === open.steps.length - 1 && 'font-semibold')}>{v}</div>
              </li>
            ))}
          </ol>
        )}
      </Drawer>
    </>
  );
}
