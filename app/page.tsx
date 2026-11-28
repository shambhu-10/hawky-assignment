'use client';
import { useRouter } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import { BENCH, CREATIVES, LEAKS } from '@/lib/data';
import { econ, fmt } from '@/lib/econ';
import { useStore } from '@/lib/store';
import { Bar, ChannelChart } from '@/components/charts';
import { Btn, Card, Footnote, PageHead, Src } from '@/components/ui';

export default function Overview() {
  const router = useRouter();
  const { C, M, setColour } = useStore();

  const t = CREATIVES.reduce((a, c) => {
    const e = econ(c, { C, M });
    return { s: a.s + c.spend, g: a.g + e.gross, k: a.k + e.kept, h: a.h + e.handling };
  }, { s: 0, g: 0, k: 0, h: 0 });
  const metaRoas = t.g / t.s, adjRoas = (t.k - t.h) / t.s;

  const rows = LEAKS.map(l => ({ ...l, avoid: Math.max(0, l.orders * (l.rate - BENCH)) })).sort((a, b) => b.avoid - a.avoid);
  const totalAvoid = rows.reduce((s, r) => s + r.avoid, 0);

  const open = (r: (typeof rows)[number]) => {
    if (r.to === 'returns' && r.colour) setColour(r.colour);
    router.push(r.to === 'returns' ? '/returns/' : '/actions/');
  };

  return (
    <>
      <PageHead step="Step 1 of 4 · Spot the leak" title="Where returns cost Breltz margin" />

      <div className="grid divide-y divide-line rounded-xl border border-line bg-surface shadow-card md:grid-cols-3 md:divide-x md:divide-y-0">
        <div className="p-5">
          <div className="text-[12.5px] text-ink-2">Website returns<Src /></div>
          <div className="tnum mt-1 text-[36px] font-semibold leading-none tracking-[-0.03em]">21.5%</div>
          <div className="mt-3"><Bar value={21.5} max={35} /></div>
          <div className="mt-2 text-[12.5px] text-ink-3">Target under 12% in two quarters</div>
        </div>
        <div className="p-5">
          <div className="text-[12.5px] text-ink-2">Contribution margin<Src /></div>
          <div className="tnum mt-1 text-[36px] font-semibold leading-none tracking-[-0.03em]">9%</div>
          <div className="mt-3"><Bar value={9} max={25} tone="loss" /></div>
          <div className="mt-2 text-[12.5px] text-ink-3">Was 22%. Target 18% or more</div>
        </div>
        <div className="p-5">
          <div className="text-[12.5px] text-ink-2">ROAS, top 7 ads</div>
          <div className="tnum mt-1 flex items-baseline gap-2 text-[36px] font-semibold leading-none tracking-[-0.03em]">
            <span className="text-ink-3">{fmt.x(metaRoas)}</span><ArrowRight size={22} className="self-center text-ink-3" /><span>{fmt.x(adjRoas)}</span>
          </div>
          <div className="mt-3 flex gap-4 text-[12.5px] text-ink-3"><span>Meta reports</span><span className="text-ink">After returns</span></div>
        </div>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <Card title="Returns above Amazon-level, by product" aside="per month">
          <div className="px-5 pb-2 pt-3">
            <div className="grid grid-cols-[minmax(0,1fr)_64px_48px] gap-4 pb-2 label sm:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)_64px_52px]">
              <span>Product</span><span className="hidden sm:block" /><span className="text-right">Avoidable</span><span className="text-right">Rate</span>
            </div>
            {rows.map(r => (
              <button key={r.name + r.ch} onClick={() => open(r)}
                className="group -mx-2 grid w-[calc(100%+16px)] grid-cols-[minmax(0,1fr)_64px_48px] items-center gap-4 rounded-lg px-2 py-3 text-left hover:bg-canvas sm:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)_64px_52px]">
                <span className="min-w-0">
                  <span className="block text-[13.5px] font-medium sm:truncate">{r.name}</span>
                  <span className="block text-[12px] text-ink-3">{r.ch} · {r.driver}</span>
                </span>
                <span className="hidden sm:block"><Bar value={r.avoid} max={rows[0].avoid} tone={r.to === 'returns' ? 'ink' : 'meta'} /></span>
                <span className="tnum text-right text-[13.5px] font-semibold">{fmt.n(r.avoid)}</span>
                <span className="tnum text-right text-[13.5px] text-ink-2">{fmt.p(r.rate)}</span>
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-5 py-3 text-[13px]">
            <span className="text-ink-2">At Amazon-level these five would avoid</span>
            <span className="tnum font-semibold">{fmt.n(totalAvoid)} returns · about {fmt.L((totalAvoid * C) / 1e5)} a month</span>
          </div>
        </Card>

        <Card title="Returns by channel" aside={<>customer-initiated<Src /></>}>
          <ChannelChart target={12} bench={13.5} rows={[{ n: 'Website', v: 21.5, tone: 'ink' }, { n: 'Amazon', v: 13.5, tone: 'gain' }, { n: 'Myntra', v: 31, tone: 'loss' }]} />
          <p className="border-t border-line px-5 py-3 text-[12.5px] text-ink-2">Amazon has reviews, customer photos and a size image. Website and Myntra do not.</p>
        </Card>
      </div>

      <div className="mt-5 grid divide-y divide-line rounded-xl border border-line bg-surface shadow-card sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        {[
          ['~40%', 'of orders have a trusted source', true],
          ['Under half', 'of returns give a specific reason', true],
          ['None', 'of the returns are linked to an ad', false],
        ].map(([v, l, src]) => (
          <div key={l as string} className="flex items-baseline gap-3 px-5 py-4">
            <span className="tnum text-[20px] font-semibold tracking-tight">{v}{src ? <Src /> : null}</span>
            <span className="text-[13px] text-ink-2">{l}</span>
          </div>
        ))}
      </div>

      <div className="mt-6 flex items-center justify-between gap-4">
        <Footnote />
        <Btn kind="primary" onClick={() => { setColour('Sage Green'); router.push('/returns/'); }}>Investigate Sage Green <ArrowRight size={15} /></Btn>
      </div>
    </>
  );
}
