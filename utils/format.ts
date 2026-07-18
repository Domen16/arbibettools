/** Small formatting helpers for odds/arbitrage display. */

/** 0.0215 -> "2.15%" */
export function formatPercent(fraction: number, digits = 2): string {
  if (!Number.isFinite(fraction)) return '—';
  return `${(fraction * 100).toFixed(digits)}%`;
}

/** ISO date -> short local "Mon 15:00" style label. */
export function formatKickoff(iso?: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Stake split for a two-way arbitrage given decimal odds and a total bankroll.
 * Returns the stake per leg and the guaranteed return.
 */
export function arbStakes(oddsA: number, oddsB: number, total = 100) {
  const invA = 1 / oddsA;
  const invB = 1 / oddsB;
  const sum = invA + invB;
  const stakeA = (total * invA) / sum;
  const stakeB = (total * invB) / sum;
  const payout = stakeA * oddsA; // equals stakeB * oddsB
  return { stakeA, stakeB, payout, profit: payout - total };
}

/** Short "3s" / "4m" / "2h" elapsed label from a past timestamp. */
export function formatAgo(since: number | null, now = Date.now()): string {
  if (!since) return '—';
  const secs = Math.max(0, Math.round((now - since) / 1000));
  if (secs < 60) return `${secs}s`;
  const mins = Math.round(secs / 60);
  if (mins < 60) return `${mins}m`;
  return `${Math.round(mins / 60)}h`;
}

/** Parse a decimal-odds string safely. */
export function parseOdds(value?: string | number): number | null {
  if (value === undefined) return null;
  const n = typeof value === 'number' ? value : parseFloat(value);
  return Number.isFinite(n) ? n : null;
}

/**
 * Detect a moneyline surebet from the best price per outcome across bookmakers.
 * Returns the guaranteed margin (0.0482 = 4.82%) and the books to bet, or null.
 */
export function detectSurebet(
  perBookMoneyline: { book: string; home?: string; draw?: string; away?: string }[]
): { margin: number; books: string[] } | null {
  const best: Record<'home' | 'draw' | 'away', { v: number; book: string }> = {
    home: { v: 0, book: '' },
    draw: { v: 0, book: '' },
    away: { v: 0, book: '' },
  };
  let hasDraw = false;
  for (const row of perBookMoneyline) {
    (['home', 'draw', 'away'] as const).forEach((k) => {
      const n = parseOdds(row[k]);
      if (n == null) return;
      if (k === 'draw') hasDraw = true;
      if (n > best[k].v) best[k] = { v: n, book: row.book };
    });
  }
  const keys = hasDraw ? (['home', 'draw', 'away'] as const) : (['home', 'away'] as const);
  let sum = 0;
  for (const k of keys) {
    if (best[k].v <= 0) return null;
    sum += 1 / best[k].v;
  }
  if (sum >= 1) return null;
  const books = Array.from(new Set(keys.map((k) => best[k].book)));
  return { margin: 1 - sum, books };
}
