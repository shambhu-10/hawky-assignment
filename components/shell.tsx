'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, type ReactNode } from 'react';
import { FileText, Gauge, Info, ListChecks, Megaphone, RotateCcw } from 'lucide-react';

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
import { StoreProvider, useStore } from '@/lib/store';
import { cx, Drawer } from './ui';

const NAV = [
  { href: '/', label: 'Overview', icon: Gauge },
  { href: '/returns/', label: 'Returns', icon: RotateCcw },
  { href: '/ads/', label: 'Ads', icon: Megaphone },
  { href: '/actions/', label: 'Actions', icon: ListChecks },
];

function Brand() {
  return (
    <div className="flex items-center gap-2.5">
      <span className="grid h-7 w-7 place-items-center rounded-lg bg-ink text-[13px] font-bold text-white">B</span>
      <div className="leading-tight">
        <div className="text-[14px] font-semibold tracking-tight">Breltz</div>
        <div className="text-[11.5px] text-ink-3">Returns Console</div>
      </div>
    </div>
  );
}

function Nav() {
  const path = usePathname().replace(/\/$/, '') || '/';
  const { assigned } = useStore();
  return (
    <nav aria-label="Main" className="flex flex-wrap gap-1 lg:flex-col">
      {NAV.map(({ href, label, icon: Icon }, i) => {
        const on = (href.replace(/\/$/, '') || '/') === path;
        return (
          <Link key={href} href={href} aria-current={on ? 'page' : undefined}
            className={cx('flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13.5px] font-medium transition-colors',
              on ? 'bg-soft text-ink' : 'text-ink-2 hover:bg-soft/70 hover:text-ink')}>
            <Icon size={16} strokeWidth={1.9} />
            <span>{label}</span>
            {href === '/actions/' && assigned > 0 && <span className="tnum ml-auto rounded-full bg-ink px-1.5 text-[11px] font-semibold text-white">{assigned}</span>}
            {href !== '/actions/' && <span className="label ml-auto hidden lg:block">{i + 1}</span>}
          </Link>
        );
      })}
    </nav>
  );
}

function Frame({ children }: { children: ReactNode }) {
  const [about, setAbout] = useState(false);
  const { toast } = useStore();
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[232px_minmax(0,1fr)]">
      <aside className="border-b border-line bg-surface px-4 py-3 lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:justify-between lg:border-b-0 lg:border-r lg:px-4 lg:py-5">
        <div className="flex flex-wrap items-center justify-between gap-3 lg:block">
          <Brand />
          <div className="lg:mt-8"><Nav /></div>
        </div>
        <div className="hidden space-y-3 lg:block">
          <button onClick={() => setAbout(true)} className="flex w-full items-center gap-2 rounded-lg border border-line px-3 py-2 text-left text-[12.5px] text-ink-2 hover:border-ink-3">
            <Info size={14} /> Sample data
          </button>
          <a href={`${BASE}/breltz-one-pager.pdf`} target="_blank" rel="noreferrer" className="flex w-full items-center gap-2 rounded-lg border border-line px-3 py-2 text-[12.5px] text-ink-2 hover:border-ink-3">
            <FileText size={14} /> Process note (PDF)
          </a>
          <div className="px-1 text-[11.5px] text-ink-3">Prototype by Hawky.ai</div>
        </div>
      </aside>
      <main className="min-w-0 px-5 py-8 sm:px-8 lg:px-10 lg:py-10">
        <div className="mx-auto max-w-[1120px]">{children}</div>
        <div className="mx-auto mt-10 flex max-w-[1120px] items-center justify-between gap-4 lg:hidden">
          <button onClick={() => setAbout(true)} className="text-[12.5px] text-ink-2 underline underline-offset-2">About this data</button>
          <a href={`${BASE}/breltz-one-pager.pdf`} target="_blank" rel="noreferrer" className="text-[12.5px] text-ink-2 underline underline-offset-2">Process note (PDF)</a>
        </div>
      </main>
      <Drawer open={about} onClose={() => setAbout(false)} eyebrow="About" title="A prototype with sample data">
        <ul className="space-y-4 text-[14px] text-ink-2">
          <li><b className="text-ink">Not connected.</b> No live link to Shopify, Meta, Unicommerce, Freshdesk, Amazon or Myntra.</li>
          <li><b className="text-ink">Figures marked {'†'}</b> were stated on the discovery call: channel return rates, grade A share, COD and RTO shares, the 3{'×'} scale rule and 40% attribution.</li>
          <li><b className="text-ink">Everything else is illustrative.</b> Per-ad ROAS, return rates, reason mixes and the cost model are there to show how the screens behave.</li>
          <li><b className="text-ink">Claim checks</b> on numbers and listed features run on fixed rules. Scale and colour are flagged for a person.</li>
        </ul>
      </Drawer>
      <div role="status" aria-live="polite" className={cx('pointer-events-none fixed bottom-6 left-1/2 z-[60] -translate-x-1/2 rounded-lg bg-ink px-4 py-2.5 text-[13px] text-white shadow-pop transition-opacity', toast ? 'opacity-100' : 'opacity-0')}>{toast}</div>
    </div>
  );
}

export function Shell({ children }: { children: ReactNode }) {
  return <StoreProvider><Frame>{children}</Frame></StoreProvider>;
}
