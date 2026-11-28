import { cx } from './ui';

// ROAS as Meta reports it vs after returns. Dashed line marks the 3x scale rule.
export function Dumbbell({ meta, adj, loss }: { meta: number; adj: number; loss: boolean }) {
  const x = (v: number) => 8 + (Math.max(0, v) / 5.5) * 184;
  return (
    <svg viewBox="0 0 200 22" className="h-[22px] w-[200px]" role="img" aria-label={`Meta ${meta.toFixed(1)}x, after returns ${adj.toFixed(1)}x`}>
      <line x1={x(3)} x2={x(3)} y1="1" y2="21" stroke="#D5D9DF" strokeDasharray="2 2" />
      <line x1={x(adj)} x2={x(meta)} y1="11" y2="11" stroke={loss ? '#D4401B' : '#8A929D'} strokeWidth="2" />
      <circle cx={x(meta)} cy="11" r="4.5" fill="#C3C9D1" />
      <circle cx={x(adj)} cy="11" r="4.5" fill={loss ? '#D4401B' : '#0F1319'} />
    </svg>
  );
}

// Horizontal bar with optional highlight colour. value is 0..max.
export function Bar({ value, max, tone = 'ink' }: { value: number; max: number; tone?: 'ink' | 'loss' | 'gain' | 'meta' }) {
  const bg = { ink: 'bg-ink', loss: 'bg-loss', gain: 'bg-gain', meta: 'bg-meta' }[tone];
  return (
    <div className="h-2 w-full rounded-full bg-soft">
      <div className={cx('h-2 rounded-full', bg)} style={{ width: `${Math.min(100, (value / max) * 100)}%` }} />
    </div>
  );
}

export function ChannelChart({ rows, target, bench }: { rows: { n: string; v: number; tone: 'ink' | 'gain' | 'loss' }[]; target: number; bench: number }) {
  const H = 168, max = 35;
  return (
    <div className="relative mt-4 px-5 pb-5">
      <div className="relative" style={{ height: H }}>
        {[10, 20, 30].map(g => (
          <div key={g} className="absolute inset-x-0 border-t border-soft" style={{ bottom: (g / max) * H }}>
            <span className="absolute -top-2 left-0 bg-surface pr-1 font-mono text-[10px] text-ink-3">{g}%</span>
          </div>
        ))}
        <div className="absolute inset-x-0 z-10 border-t border-dashed border-ink-2" style={{ bottom: (target / max) * H }} />
        <div className="absolute inset-x-8 bottom-0 top-0 flex items-end justify-around gap-6">
          {rows.map(r => (
            <div key={r.n} className="flex w-full max-w-[64px] flex-col items-center justify-end">
              <span className="tnum mb-1 text-[13px] font-semibold">{r.v}%</span>
              <div className={cx('w-full rounded-t-md', { ink: 'bg-ink', gain: 'bg-gain', loss: 'bg-loss' }[r.tone])} style={{ height: (r.v / max) * (H - 22) }} />
            </div>
          ))}
        </div>
      </div>
      <div className="mt-2 flex justify-around px-8 text-[12.5px] text-ink-2">{rows.map(r => <span key={r.n} className="w-full max-w-[64px] text-center">{r.n}</span>)}</div>
      <div className="mt-3 flex items-center gap-2 text-[12px] text-ink-2"><span className="w-4 border-t border-dashed border-ink-2" />Target {target}% <span className="sr-only">Amazon-level {bench}%</span></div>
    </div>
  );
}

// Claimed laptop size against the rated limit.
export function LaptopGauge({ limit, claim }: { limit: number; claim: number }) {
  const lo = 13, hi = 17, pos = (v: number) => `${((v - lo) / (hi - lo)) * 100}%`;
  return (
    <div className="px-1 pb-6 pt-8">
      <div className="relative h-2 rounded-full bg-soft">
        <div className="absolute inset-y-0 left-0 rounded-full bg-ink" style={{ width: pos(limit) }} />
        <div className="absolute -top-6 -translate-x-1/2 text-center" style={{ left: pos(limit) }}>
          <div className="whitespace-nowrap font-mono text-[10.5px] text-ink-2">Rated {limit}{'″'}</div>
        </div>
        <div className="absolute -top-1.5 h-5 w-0.5 bg-ink" style={{ left: pos(limit) }} />
        <div className="absolute top-3 -translate-x-1/2 whitespace-nowrap font-mono text-[10.5px] font-medium text-loss" style={{ left: pos(claim) }}>Ad says {claim}{'″'}</div>
        <div className="absolute -top-1 h-4 w-4 -translate-x-1/2 rounded-full border-2 border-surface bg-loss" style={{ left: pos(claim) }} />
      </div>
    </div>
  );
}

export function ColourPair({ a, b, la, lb }: { a: string; b: string; la: string; lb: string }) {
  return (
    <div className="grid grid-cols-2 gap-2">
      {[[a, la], [b, lb]].map(([c, l]) => (
        <div key={l}><div className="h-14 rounded-lg ring-1 ring-black/5" style={{ background: c }} /><div className="mt-1 text-[12px] text-ink-2">{l}</div></div>
      ))}
    </div>
  );
}
