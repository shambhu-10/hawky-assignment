'use client';
import { useState } from 'react';
import { CheckCircle2, Circle, RotateCcw, XCircle } from 'lucide-react';
import { LISTING, SPEC, type Cell } from '@/lib/data';
import { checkClaim } from '@/lib/claims';
import { useStore } from '@/lib/store';
import { Btn, Card, cx, Dot, Footnote, PageHead } from '@/components/ui';
import { ReturnFlow } from '@/components/return-flow';

type Tab = 'board' | 'listings' | 'flow';
const TABS: [Tab, string][] = [['board', 'Board'], ['listings', 'Specs and listings'], ['flow', 'Return flow']];
const COLS = [['suggested', 'Suggested'], ['assigned', 'Assigned'], ['done', 'Done']] as const;
const initials = (n: string) => n.split(' ').map(w => w[0]).join('');

function Board() {
  const { actions, advance } = useStore();
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {COLS.map(([s, label]) => {
        const items = actions.filter(a => a.s === s);
        return (
          <div key={s} className="min-w-0 rounded-xl bg-soft p-2.5">
            <div className="flex items-center justify-between px-2 pb-2 pt-1"><span className="text-[13px] font-semibold">{label}</span><span className="tnum text-[12.5px] text-ink-3">{items.length}</span></div>
            <ul className="space-y-2">
              {items.map(a => (
                <li key={a.key} className={cx('rounded-lg border border-line bg-surface p-3.5 shadow-card', s === 'done' && 'opacity-60')}>
                  <h3 className={cx('text-[13.5px] font-medium leading-snug', s === 'done' && 'line-through')}>{a.t}</h3>
                  <p className="mt-1 line-clamp-2 text-[12.5px] text-ink-3">{a.why}</p>
                  <div className="mt-3 flex items-center justify-between gap-2 text-[12px] text-ink-2">
                    <span className="flex items-center gap-2"><span className="grid h-6 w-6 place-items-center rounded-full bg-ink text-[10px] font-semibold text-white">{initials(a.owner)}</span>{a.owner.split(' ')[0]}</span>
                    <span>{a.due}</span>
                  </div>
                  <div className="mt-2 flex items-center justify-between gap-2 border-t border-line pt-2">
                    <span className="min-w-0 truncate text-[12px] text-ink-3">Watch: {a.metric}</span>
                    <Btn small kind={s === 'suggested' ? 'primary' : 'secondary'} onClick={() => advance(a.key)}>
                      {s === 'suggested' ? 'Assign' : s === 'assigned' ? 'Done' : <RotateCcw size={13} aria-label="Reopen" />}
                    </Btn>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </div>
  );
}

const ICON = { ok: <CheckCircle2 size={16} className="text-gain" />, bad: <XCircle size={16} className="text-loss" />, na: <Circle size={16} className="text-ink-3" /> };
function Cell_({ c }: { c: Cell }) {
  return <div className="flex items-center gap-2" title={c[0] === 'na' ? 'Not checked yet' : undefined}>{ICON[c[0]]}<span className="text-[12.5px] text-ink-2">{c[1]}</span></div>;
}

function Listings() {
  const [text, setText] = useState('Fits up to 16-inch laptops');
  const res = checkClaim(text);
  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)]">
      <div className="space-y-5">
        <Card title="Spec card" aside="Commuter 28L">
          <dl className="px-5 pb-4 pt-2">
            {SPEC.map(([k, v]) => <div key={k} className="flex justify-between gap-4 border-b border-line py-2 text-[13.5px] last:border-0"><dt className="text-ink-3">{k}</dt><dd className="text-right font-medium">{v}</dd></div>)}
          </dl>
        </Card>
        <Card title="Try the claim check" aside="fixed rules">
          <div className="space-y-3 px-5 pb-5 pt-3">
            <input aria-label="Claim to check" value={text} onChange={e => setText(e.target.value)} className="h-10 w-full rounded-lg border border-line px-3 text-[14px]" />
            <div className="flex flex-wrap gap-1.5">
              {['Fits up to 16-inch laptops', '30 litre backpack', 'Fits laptops up to 15.6 in.', 'Waterproof'].map(s => <button key={s} onClick={() => setText(s)} className="rounded-full border border-line px-2.5 py-1 text-[12px] text-ink-2 hover:border-ink-3">{s}</button>)}
            </div>
            <ul className="space-y-2">
              {res.map(r => (
                <li key={r.title + r.note} className="flex gap-2.5 text-[13px]">
                  <span className="mt-1.5"><Dot tone={r.tone === 'bad' ? 'loss' : r.tone === 'good' ? 'gain' : r.tone === 'warn' ? 'warn' : 'mute'} /></span>
                  <span><b>{r.title}.</b> <span className="text-ink-2">{r.note}</span></span>
                </li>
              ))}
            </ul>
          </div>
        </Card>
      </div>
      <Card title="Listing consistency" aside="spec card against each channel">
        <div className="overflow-x-auto px-2 pb-2 pt-1">
          <table className="w-full min-w-[480px] text-left">
            <thead><tr className="label">{['Check', 'Website', 'Amazon', 'Myntra'].map(h => <th key={h} className="px-3 py-2.5 font-normal">{h}</th>)}</tr></thead>
            <tbody>
              {LISTING.map(r => (
                <tr key={r.k} className="border-t border-line">
                  <td className="px-3 py-3 text-[13.5px] font-medium">{r.k}</td>
                  <td className="px-3 py-3"><Cell_ c={r.web} /></td><td className="px-3 py-3"><Cell_ c={r.amz} /></td><td className="px-3 py-3"><Cell_ c={r.myn} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="flex items-center gap-4 border-t border-line px-5 py-3 text-[12px] text-ink-3">
          <span className="flex items-center gap-1.5">{ICON.ok} Matches</span><span className="flex items-center gap-1.5">{ICON.bad} Mismatch or missing</span><span className="flex items-center gap-1.5">{ICON.na} Not checked yet</span>
        </p>
      </Card>
    </div>
  );
}

export default function Actions() {
  const [tab, setTab] = useState<Tab>('board');
  return (
    <>
      <PageHead step="Step 4 of 4 · Fix and prevent" title="Fix the promise, then prevent the return" />
      <div role="tablist" className="mb-6 flex gap-1 border-b border-line">
        {TABS.map(([k, l]) => (
          <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)}
            className={cx('-mb-px border-b-2 px-3 py-2.5 text-[13.5px] font-medium', tab === k ? 'border-ink text-ink' : 'border-transparent text-ink-2 hover:text-ink')}>{l}</button>
        ))}
      </div>
      {tab === 'board' && <Board />}
      {tab === 'listings' && <Listings />}
      {tab === 'flow' && <Card className="p-6"><ReturnFlow /></Card>}
      <div className="mt-6"><Footnote /></div>
    </>
  );
}
