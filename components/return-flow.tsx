'use client';
import { useState, type ReactNode } from 'react';
import { Btn } from './ui';

const OPTS = [
  ['size', 'It’s smaller than I expected'],
  ['laptop', 'My laptop doesn’t fit properly'],
  ['colour', 'The colour looks different'],
  ['two', 'I ordered two and I’m keeping one'],
  ['dmg', 'It arrived damaged or wrong'],
  ['mind', 'I changed my mind'],
] as const;
type Reason = (typeof OPTS)[number][0];
const CODE: Record<Reason, string> = { size: 'size_smaller', laptop: 'laptop_fit', colour: 'colour_mismatch', two: 'bracketing', dmg: 'damaged_or_wrong', mind: 'changed_mind' };
const DONE = {
  kept: 'Glad that helped. The return is cancelled.',
  exch: 'Exchange booked. Pickup and the new bag are on the way.',
  returned: 'Return booked. Pickup is free and the refund follows QC.',
};

function Nudge({ children, warn }: { children: ReactNode; warn?: boolean }) {
  return <div className={`space-y-2.5 rounded-xl border bg-surface p-3.5 text-[13px] ${warn ? 'border-warn' : 'border-line'}`}>{children}</div>;
}

export function ReturnFlow() {
  const [reason, setReason] = useState<Reason | null>(null);
  const [laptop, setLaptop] = useState<string | null>(null);
  const [out, setOut] = useState<keyof typeof DONE | null>(null);
  const reset = () => { setReason(null); setLaptop(null); setOut(null); };
  const end = (o: keyof typeof DONE) => setOut(o);

  const keep = (
    <div className="flex flex-wrap gap-2">
      <Btn kind="primary" small onClick={() => end('kept')}>That helps, keep it</Btn>
      <Btn small onClick={() => end('returned')}>Continue with return</Btn>
    </div>
  );

  let body: ReactNode;
  if (!reason) {
    body = (
      <>
        <div><div className="label">Return · order BZ-48213</div>
          <h3 className="mt-1 text-[16px] font-semibold leading-snug">Why are you returning the Commuter 28L in Sage Green?</h3></div>
        <div className="space-y-2">{OPTS.map(([k, l]) => (
          <button key={k} onClick={() => setReason(k)} className="w-full rounded-xl border border-line bg-surface px-3.5 py-3 text-left text-[14px] transition-colors hover:border-ink">{l}</button>
        ))}</div>
      </>
    );
  } else if (out) {
    body = (<><Nudge><b className="text-[14px]">{DONE[out]}</b><p className="text-ink-2">Your reason is saved with the order.</p></Nudge><Btn small onClick={reset}>Start again</Btn></>);
  } else {
    let nudge: ReactNode = null;
    if (reason === 'size') nudge = <Nudge><b>Here is what fits</b><p className="text-ink-2">28 L holds a 15.6″ laptop, a lunch box, a 1 L bottle and a light jacket.</p>{keep}</Nudge>;
    if (reason === 'laptop' && !laptop) nudge = (
      <Nudge><b>Which laptop do you have?</b>
        <div className="flex flex-wrap gap-2">{['13″', '14″', '15″', '16″'].map(l => <Btn key={l} small onClick={() => setLaptop(l)}>{l}</Btn>)}</div></Nudge>
    );
    if (reason === 'laptop' && laptop) nudge = laptop === '16″' ? (
      <Nudge warn><b>16″ is above our 15.6″ rating</b><p className="text-ink-2">It fits tightly and strains the zip. We would rather you return it than force it.</p>
        <div className="flex gap-2"><Btn kind="primary" small onClick={() => end('returned')}>Return it</Btn><Btn small onClick={() => end('kept')}>Keep it anyway</Btn></div></Nudge>
    ) : (
      <Nudge><b>Your {laptop} laptop fits</b><p className="text-ink-2">Use the padded back compartment, not the front pocket.</p>{keep}</Nudge>
    );
    if (reason === 'colour') nudge = (
      <Nudge><b>Sage Green reads greyer in daylight</b>
        <div className="grid grid-cols-2 gap-2"><div><div className="h-10 rounded-lg" style={{ background: '#9DB09B' }} /><div className="mt-1 text-[11.5px] text-ink-3">Studio</div></div>
          <div><div className="h-10 rounded-lg" style={{ background: '#8A9A8C' }} /><div className="mt-1 text-[11.5px] text-ink-3">Daylight</div></div></div>
        <p className="text-ink-2">Want another colour? Exchange is free.</p>
        <div className="flex flex-wrap gap-2"><Btn kind="primary" small onClick={() => end('exch')}>Exchange for Black</Btn><Btn small onClick={() => end('kept')}>Keep it</Btn><Btn small onClick={() => end('returned')}>Return</Btn></div></Nudge>
    );
    if (reason === 'two') nudge = <Nudge><b>Pick the one to send back</b><p className="text-ink-2">Pickup is free.</p><Btn kind="primary" small onClick={() => end('returned')}>Book pickup</Btn></Nudge>;
    if (reason === 'dmg') nudge = <Nudge><b>Sorry about that</b><p className="text-ink-2">We will send a replacement and prioritise the pickup.</p><Btn kind="primary" small onClick={() => end('returned')}>Book pickup</Btn></Nudge>;
    if (reason === 'mind') nudge = <Nudge><b>No problem</b><p className="text-ink-2">Pickup is free.</p><Btn kind="primary" small onClick={() => end('returned')}>Book pickup</Btn></Nudge>;
    body = (
      <>
        <div><div className="label">Your reason</div>
          <div className="flex items-center justify-between gap-2"><b className="text-[14px]">{OPTS.find(o => o[0] === reason)![1]}</b>
            <button onClick={reset} className="text-[12.5px] text-accent underline underline-offset-2">Change</button></div></div>
        {nudge}
      </>
    );
  }

  const dash = <span className="text-ink-3">—</span>;
  return (
    <div className="grid gap-8 md:grid-cols-[320px_minmax(0,1fr)]">
      <div className="mx-auto w-full max-w-[320px] rounded-[34px] border border-line bg-canvas p-3 shadow-card">
        <div className="mx-auto mb-3 h-1 w-16 rounded-full bg-line" />
        <div className="min-h-[470px] space-y-3.5 rounded-[24px] bg-surface p-4">{body}
          <p className="pt-2 text-[11.5px] text-ink-3">A nudge never blocks a return.</p></div>
      </div>
      <div className="space-y-5">
        <div>
          <div className="label mb-2">Saved with every return</div>
          <pre className="overflow-x-auto rounded-xl border border-line bg-surface p-4 font-mono text-[12.5px] leading-[1.8]">
            <Row k="order_id" v="BZ-48213" /><Row k="sku" v="COMMUTER-28L-SAGE" /><Row k="ad_creative" v="A (matched by ad ID)" />
            <Row k="reason_code" v={reason ? CODE[reason] : dash} /><Row k="laptop_size" v={reason === 'laptop' ? (laptop ?? dash) : dash} />
            <Row k="nudge_shown" v={reason ? 'yes' : dash} /><Row k="outcome" v={out ?? dash} />
          </pre>
        </div>
        <p className="max-w-[46ch] text-[13.5px] text-ink-2">Some laptops do fit and the customer has not used the right compartment. Catching that early saves the sale. Run it as an A/B test with return rate and satisfaction both watched.</p>
      </div>
    </div>
  );
}
function Row({ k, v }: { k: string; v: ReactNode }) {
  return <div className="flex gap-4"><span className="w-28 shrink-0 text-ink-3">{k}</span><span>{v}</span></div>;
}
