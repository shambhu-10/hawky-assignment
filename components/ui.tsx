'use client';
import { useEffect, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { X } from 'lucide-react';

export const cx = (...a: (string | false | null | undefined)[]) => a.filter(Boolean).join(' ');

export function Segmented<T extends string>({ options, value, onChange, label }: {
  options: { v: T; l: string }[]; value: T; onChange: (v: T) => void; label: string;
}) {
  return (
    <div role="group" aria-label={label} className="inline-flex rounded-lg bg-soft p-0.5">
      {options.map(o => (
        <button key={o.v} aria-pressed={o.v === value} onClick={() => onChange(o.v)}
          className={cx('rounded-md px-3 py-1.5 text-[13px] font-medium transition-colors',
            o.v === value ? 'bg-surface text-ink shadow-card ring-1 ring-line' : 'text-ink-2 hover:text-ink')}>
          {o.l}
        </button>
      ))}
    </div>
  );
}

type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & { kind?: 'primary' | 'secondary' | 'ghost'; small?: boolean };
export function Btn({ kind = 'secondary', small, className, ...p }: BtnProps) {
  return (
    <button {...p} className={cx(
      'inline-flex items-center justify-center gap-1.5 rounded-lg font-medium transition-colors disabled:cursor-default disabled:opacity-50',
      small ? 'h-8 px-3 text-[13px]' : 'h-9 px-4 text-[13.5px]',
      kind === 'primary' && 'bg-ink text-white hover:bg-[#232a35]',
      kind === 'secondary' && 'border border-line bg-surface text-ink hover:border-ink-3',
      kind === 'ghost' && 'text-ink-2 hover:bg-soft hover:text-ink',
      className)} />
  );
}

const TONES = { loss: 'bg-loss', gain: 'bg-gain', warn: 'bg-warn', accent: 'bg-accent', mute: 'bg-ink-3' } as const;
export function Dot({ tone = 'mute' }: { tone?: keyof typeof TONES }) {
  return <span aria-hidden className={cx('inline-block h-2 w-2 shrink-0 rounded-full', TONES[tone])} />;
}

export const Src = () => <sup title="Stated on the discovery call" className="ml-0.5 cursor-help text-ink-3">{'†'}</sup>;
export const Footnote = () => (
  <p className="pt-2 text-[12px] text-ink-3">{'†'} Stated on the discovery call. All other figures are sample data.</p>
);

export function Card({ title, aside, children, className }: { title?: ReactNode; aside?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={cx('rounded-xl border border-line bg-surface shadow-card', className)}>
      {title && (
        <header className="flex items-center justify-between gap-3 px-5 pt-4">
          <h2 className="text-[13.5px] font-semibold">{title}</h2>
          {aside && <div className="text-[12px] text-ink-3">{aside}</div>}
        </header>
      )}
      {children}
    </section>
  );
}

export function PageHead({ step, title, right }: { step: string; title: string; right?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 pb-6">
      <div>
        <div className="label">{step}</div>
        <h1 className="mt-1 text-[26px] font-semibold leading-tight tracking-[-0.02em]">{title}</h1>
      </div>
      {right}
    </div>
  );
}

export function Drawer({ open, onClose, eyebrow, title, children, footer }: {
  open: boolean; onClose: () => void; eyebrow?: string; title: string; children: ReactNode; footer?: ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const h = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50">
      <button aria-label="Close panel" className="absolute inset-0 bg-ink/30" onClick={onClose} />
      <aside role="dialog" aria-modal="true" aria-label={title} className="absolute right-0 top-0 flex h-full w-full max-w-[460px] flex-col bg-surface shadow-pop">
        <header className="flex items-start justify-between gap-4 border-b border-line px-6 py-4">
          <div className="min-w-0">
            {eyebrow && <div className="label">{eyebrow}</div>}
            <h2 className="mt-0.5 text-[17px] font-semibold leading-snug">{title}</h2>
          </div>
          <button aria-label="Close" onClick={onClose} className="rounded-md p-1.5 text-ink-2 hover:bg-soft"><X size={18} /></button>
        </header>
        <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
        {footer && <footer className="border-t border-line px-6 py-4">{footer}</footer>}
      </aside>
    </div>
  );
}
