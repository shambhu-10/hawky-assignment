import { COLOURS, MATCH, REASONS, type ColourKey, type Creative } from './data';

export type Assumptions = { C: number; M: number }; // C: cost per return (INR), M: margin before ads and returns (%)

// Return-adjusted economics for one creative. Money in lakh.
export function econ(c: Creative, a: Assumptions) {
  const gross = c.spend * c.roas;
  const orders = (gross * 1e5) / c.aov;
  const kept = gross * (1 - c.r);
  const handling = (orders * c.r * a.C) / 1e5;
  return {
    gross, orders, kept, handling,
    adj: (kept - handling) / c.spend,
    contr: (kept * a.M) / 100 - handling - c.spend,
    matched: Math.round(orders * MATCH),
  };
}

export type Status = 'loss' | 'even' | 'profit' | 'paused';
export function status(c: Creative, a: Assumptions, paused: boolean): Status {
  if (paused) return 'paused';
  const { contr } = econ(c, a);
  if (contr < 0) return 'loss';
  return contr / c.spend < 0.05 ? 'even' : 'profit';
}

// Reason mix (% of returns) for one colour, or weighted across all.
export function mixFor(colour: ColourKey): number[] {
  const keys = (colour === 'All' ? Object.keys(COLOURS) : [colour]) as (keyof typeof COLOURS)[];
  const total = keys.reduce((s, k) => s + COLOURS[k].orders * COLOURS[k].rate, 0);
  return REASONS.map((_, i) => keys.reduce((s, k) => s + (COLOURS[k].mix[i] * COLOURS[k].orders * COLOURS[k].rate), 0) / total);
}

export function colourTotals(colour: ColourKey) {
  const keys = (colour === 'All' ? Object.keys(COLOURS) : [colour]) as (keyof typeof COLOURS)[];
  const orders = keys.reduce((s, k) => s + COLOURS[k].orders, 0);
  const returns = keys.reduce((s, k) => s + COLOURS[k].orders * COLOURS[k].rate, 0);
  return { orders, returns, rate: returns / orders };
}

export const fmt = {
  L: (x: number) => `₹${Math.abs(x).toFixed(2)}L`,
  Ls: (x: number) => `${x < 0 ? '−' : '+'}₹${Math.abs(x).toFixed(2)}L`,
  x: (x: number) => `${x.toFixed(1)}×`,
  n: (x: number) => Math.round(x).toLocaleString('en-IN'),
  p: (x: number) => `${+(x * 100).toFixed(1)}%`,
};
