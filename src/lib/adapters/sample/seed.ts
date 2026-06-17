// =============================================================================
// Deterministic helpers for sample-data generation.
//
// Sample values are derived from a seed (commodity+region) so that a given
// filter combination always renders the same numbers within a build — this
// keeps charts stable across refreshes while still looking like real walks.
// =============================================================================

/** Cheap string hash → 32-bit int. */
export function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** mulberry32 PRNG — small, fast, deterministic. */
export function makeRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function round(value: number, dp = 2): number {
  const f = 10 ** dp;
  return Math.round(value * f) / f;
}

/** ISO date (YYYY-MM-DD) for `monthsAgo` months before `from`. */
export function isoMonthsAgo(monthsAgo: number, from = new Date()): string {
  const d = new Date(from.getFullYear(), from.getMonth() - monthsAgo, 1);
  return d.toISOString().slice(0, 10);
}

export function isoDaysAgo(daysAgo: number, from = new Date()): string {
  const d = new Date(from.getTime() - daysAgo * 24 * 60 * 60 * 1000);
  return d.toISOString();
}

/**
 * Builds a trailing 12-month monthly price walk around `base` with a gentle
 * drift and seeded noise. Returns oldest → newest.
 */
export function buildHistory(base: number, seed: number, months = 12, volatility = 0.04) {
  const rng = makeRng(seed);
  const drift = (rng() - 0.5) * 0.02; // small monthly drift
  const points: { date: string; value: number }[] = [];
  let value = base * (1 - drift * months); // start so we drift toward `base`
  for (let i = months - 1; i >= 0; i--) {
    const shock = (rng() - 0.5) * 2 * volatility;
    value = value * (1 + drift + shock);
    points.push({ date: isoMonthsAgo(i), value: round(value, 2) });
  }
  // Normalise so the latest point lands near `base`.
  const scale = base / points[points.length - 1].value;
  return points.map((p) => ({ date: p.date, value: round(p.value * scale, 2) }));
}
