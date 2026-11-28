'use client';
import { useEffect, useState, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { AlertTriangle, ArrowRight, Check, Eye, Minus, SlidersHorizontal } from 'lucide-react';
import { CREATIVES, type Creative } from '@/lib/data';
import { econ, fmt, status } from '@/lib/econ';
import { useStore } from '@/lib/store';
import { Bar, ColourPair, Dumbbell, LaptopGauge } from '@/components/charts';
import { Btn, Card, cx, Dot, Drawer, Footnote, PageHead, Segmented, Src } from '@/components/ui';

type Rank = 'adj' | 'meta' | 'contr';
const ST = {
  loss: ['Loses money', 'loss'], even: ['Break-even', 'warn'], profit: ['Profitable', 'gain'], paused: ['Paused', 'mute'],
} as const;
const CLAIM = {
  conflict: [AlertTriangle, 'text-loss', 'Conflict'], review: [Eye, 'text-warn', 'Review'], pass: [Check, 'text-gain', 'Matches'], nospec: [Minus, 'text-ink-3', 'No spec'],
} as const;

function Block({ label, children }: { label: string; children: ReactNode }) {
  return <div className="mt-6"><div className="label mb-2">{label}</div>{children}</div>;
}

function Visual({ c }: { c: Creative }) {
  if (c.visual === 'laptop') return <Block label="Laptop size"><LaptopGauge limit={15.6} claim={16} /></Block>;
  if (c.visual === 'colour') return <Block label="Colour"><ColourPair a="#D98E87" b="#B58A80" la="In the reel" lb="In person, per customers" /></Block>;
  if (c.visual === 'scale') return (
    <Block label="Scale">
      <div className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-line bg-line text-[13px]">
        <div className="bg-surface p-3"><div className="text-ink-3">In the video</div><div className="mt-0.5 font-medium">13″ laptop, petite creator, wide shot</div></div>
        <div className="bg-surface p-3"><div className="text-ink-3">On the spec</div><div className="mt-0.5 font-medium">28 L, laptop up to 15.6″</div></div>
      </div>
    </Block>
  );
  return null;
}

export default function Ads() {
  const router = useRouter();
  const { C, M, setC, setM, paused, togglePause, actions, assign, focusAd, setFocusAd } = useStore();
  const [rank, setRank] = useState<Rank>('adj');
  const [sel, setSel] = useState<string | null>(null);
  const [tune, setTune] = useState(false);
  useEffect(() => { if (focusAd) { setSel(focusAd); setFocusAd(null); } }, [focusAd, setFocusAd]);

  const a = { C, M };
  const rows = CREATIVES.map(c => ({ c, e: econ(c, a), st: status(c, a, !!paused[c.id]) }));
  const key = { adj: (r: (typeof rows)[number]) => r.e.adj, meta: (r: (typeof rows)[number]) => r.c.roas, contr: (r: (typeof rows)[number]) => r.e.contr }[rank];
  rows.sort((x, y) => key(y) - key(x));
  const traps = rows.filter(r => r.c.roas >= 3 && r.e.contr < 0);

  const c = CREATIVES.find(x => x.id === sel) ?? null;
  const e = c && econ(c, a), st = c && status(c, a, !!paused[c.id]);
  const act = c?.key ? actions.find(x => x.key === c.key) : undefined;
  const first = act?.owner.split(' ')[0];

  return (
    <>
      <PageHead step="Step 3 of 4 · Decide" title="Which ads still pay after returns"
        right={
          <div className="flex flex-wrap items-center gap-2">
            <Segmented label="Rank by" value={rank} onChange={setRank} options={[{ v: 'adj', l: 'After returns' }, { v: 'meta', l: 'Meta ROAS' }, { v: 'contr', l: 'Contribution' }]} />
            <Btn small onClick={() => setTune(t => !t)} aria-expanded={tune}><SlidersHorizontal size={14} /> Assumptions</Btn>
          </div>
        } />

      {tune && (
        <div className="mb-5 flex flex-wrap items-end gap-6 rounded-xl border border-line bg-surface p-4 shadow-card">
          <label className="block"><span className="label">Cost per return (₹)</span>
            <input type="number" min={0} step={10} value={C} onChange={e => setC(Math.max(0, +e.target.value || 0))} className="mt-1 block h-9 w-32 rounded-lg border border-line px-3 text-[14px]" /></label>
          <label className="block"><span className="label">Margin before ads and returns (%)</span>
            <input type="number" min={0} max={90} step={1} value={M} onChange={e => setM(Math.min(90, Math.max(0, +e.target.value || 0)))} className="mt-1 block h-9 w-32 rounded-lg border border-line px-3 text-[14px]" /></label>
          <p className="max-w-[420px] text-[12.5px] text-ink-3">Reverse pickup is ₹140–180<Src />. The rest is an estimate. Contribution = kept revenue × margin − return handling − spend.</p>
        </div>
      )}

      {traps.length > 0 && (
        <div className="mb-5 flex items-center gap-3 rounded-xl border border-loss/25 bg-loss-bg px-4 py-3 text-[13.5px]">
          <AlertTriangle size={17} className="shrink-0 text-loss" />
          <span><b>{traps.length} {traps.length > 1 ? 'ads pass' : 'ad passes'} the 3× scale rule<Src /> and {traps.length > 1 ? 'lose' : 'loses'} money after returns.</b>{' '}
            <span className="text-ink-2">{fmt.L(traps.reduce((s, r) => s + r.c.spend, 0))} of monthly spend.</span></span>
        </div>
      )}

      <Card>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-[13.5px]">
            <thead>
              <tr className="border-b border-line text-left">
                {['Creative', 'Spend', 'ROAS', 'Returned', 'Contribution', 'Status'].map((h, i) => (
                  <th key={h} className={cx('label px-5 py-3 font-normal', (i === 1 || i === 3 || i === 4) && 'text-right')}>
                    {h}{h === 'ROAS' && <span className="ml-2 normal-case tracking-normal text-ink-3">○ Meta  ● after returns</span>}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map(({ c: r, e: x, st: s }) => (
                <tr key={r.id} className={cx('border-b border-line last:border-0 hover:bg-canvas', sel === r.id && 'bg-canvas')}>
                  <td className="px-5 py-3.5">
                    <button onClick={() => setSel(r.id)} className="text-left">
                      <span className="block font-medium underline-offset-2 hover:underline">{r.name}</span>
                      <span className="block text-[12px] text-ink-3">{r.fmt} · {r.prod}</span>
                    </button>
                  </td>
                  <td className="tnum px-5 py-3.5 text-right text-ink-2">{fmt.L(r.spend)}</td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3"><Dumbbell meta={r.roas} adj={x.adj} loss={x.contr < 0} />
                      <span className="tnum w-[88px] text-[12.5px] text-ink-2">{fmt.x(r.roas)} → <b className="text-ink">{fmt.x(x.adj)}</b></span></div>
                  </td>
                  <td className="tnum px-5 py-3.5 text-right">{fmt.p(r.r)}<div className="text-[11.5px] text-ink-3">{x.matched < 120 ? 'low sample' : `n=${x.matched}`}</div></td>
                  <td className={cx('tnum px-5 py-3.5 text-right font-semibold', x.contr < 0 && 'text-loss')}>{fmt.Ls(x.contr)}</td>
                  <td className="px-5 py-3.5"><span className="flex items-center gap-1.5 whitespace-nowrap text-[12.5px] text-ink-2"><Dot tone={ST[s][1]} />{ST[s][0]}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
        <div><Footnote /><p className="text-[12px] text-ink-3">Return rates use orders matched to an ad (~40% of orders<Src />). Under 120 matched orders is marked low sample.</p></div>
        <Btn kind="primary" onClick={() => router.push('/actions/')}>Review the fixes <ArrowRight size={15} /></Btn>
      </div>

      <Drawer open={!!c} onClose={() => setSel(null)} eyebrow={c ? `${c.fmt} · ${c.prod}` : ''} title={c?.name ?? ''}
        footer={c && (
          <div>
            <div className="flex flex-wrap gap-2">
              {act && <Btn kind="primary" disabled={act.s !== 'suggested'} onClick={() => assign(act.key)}>{act.s === 'suggested' ? `Assign to ${first}` : act.s === 'assigned' ? `Assigned to ${first}` : 'Done'}</Btn>}
              {e && (e.contr < 0 || paused[c.id]) && <Btn onClick={() => togglePause(c.id)}>{paused[c.id] ? 'Resume ad' : 'Pause ad'}</Btn>}
              {act && act.s !== 'suggested' && <Btn kind="ghost" onClick={() => router.push('/actions/')}>View board</Btn>}
            </div>
            <p className="mt-2 text-[11.5px] text-ink-3">Prototype: assigning and pausing change this page only. Nothing is sent to Meta.</p>
          </div>
        )}>
        {c && e && st && (
          <>
            <div className="grid grid-cols-3 gap-4">
              {[['Meta ROAS', fmt.x(c.roas), ''], ['After returns', fmt.x(e.adj), ''], ['Contribution', fmt.Ls(e.contr), e.contr < 0 ? 'text-loss' : '']].map(([l, v, cl]) => (
                <div key={l}><div className="text-[12px] text-ink-3">{l}</div><div className={cx('tnum text-[22px] font-semibold tracking-tight', cl)}>{v}</div></div>
              ))}
            </div>
            <div className="mt-2 flex items-center gap-1.5 text-[12.5px] text-ink-2"><Dot tone={ST[st][1]} />{ST[st][0]} · {fmt.p(c.r)} of orders returned</div>

            <Visual c={c} />

            <Block label="Promise against the spec">
              <ul className="divide-y divide-line">
                {c.claims.map(k => {
                  const [Icon, tone, word] = CLAIM[k.s];
                  return (
                    <li key={k.c} className="flex gap-3 py-2.5">
                      <Icon size={16} className={cx('mt-0.5 shrink-0', tone)} aria-label={word} />
                      <div className="min-w-0 flex-1"><div className="text-[13.5px] font-medium">{k.c}</div><div className="text-[12.5px] text-ink-3">{k.f}</div></div>
                      <span className={cx('text-[12px]', tone)}>{word}</span>
                    </li>
                  );
                })}
              </ul>
            </Block>

            <Block label="Why customers return after this ad">
              <div className="space-y-2">
                {c.reasons.map(([n, v]) => (
                  <div key={n} className="grid grid-cols-[minmax(0,1fr)_96px_36px] items-center gap-3 text-[13px]">
                    <span className="truncate">{n}</span><Bar value={v} max={60} /><span className="tnum text-right font-semibold">{v}%</span>
                  </div>
                ))}
              </div>
            </Block>

            <Block label="Suggested fix"><p className="rounded-lg bg-gain-bg px-3.5 py-3 text-[13.5px]">{c.fix}</p></Block>
          </>
        )}
      </Drawer>
    </>
  );
}
