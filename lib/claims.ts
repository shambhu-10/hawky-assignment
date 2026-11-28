// Deterministic claim check against the Commuter 28L v2 spec card. No AI: numbers and listed features only.
export type ClaimResult = { tone: 'bad' | 'good' | 'warn' | 'mute'; title: string; note: string };

export function checkClaim(text: string): ClaimResult[] {
  const s = text.toLowerCase();
  const out: ClaimResult[] = [];
  const lap = s.match(/(\d{2}(?:\.\d)?)\s*(?:-|\s)?\s*(?:inch|in\b|"|”|″)/);
  if (lap) {
    const n = parseFloat(lap[1]);
    out.push(n > 15.6
      ? { tone: 'bad', title: 'Conflict', note: `Rated up to 15.6″, claim says ${n}″. Use “Fits laptops up to 15.6″”.` }
      : { tone: 'good', title: 'Matches', note: `${n}″ is within the 15.6″ rating.` });
  }
  const cap = s.match(/(\d{2})\s*(?:l\b|litre|liter)/);
  if (cap) {
    const n = parseInt(cap[1], 10);
    out.push(n !== 28
      ? { tone: 'bad', title: 'Conflict', note: `The v2 holds 28 L. ${n} L was the old Commuter 30.` }
      : { tone: 'good', title: 'Matches', note: '28 L is the v2 capacity.' });
  }
  const feature = ['waterproof', 'water-resistant', 'water resistant', 'anti-theft', 'tsa', 'lifetime'].find(w => s.includes(w));
  if (feature) out.push({ tone: 'warn', title: 'Not on the spec card', note: `“${feature}” needs product sign-off before ads can use it.` });
  if (!out.length) out.push({ tone: 'mute', title: 'Nothing to check', note: 'Scale and colour claims go to a person.' });
  return out;
}
