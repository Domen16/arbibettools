import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

import { Sans } from '@/constants/fonts';
import { Mono } from '@/components/mono';
import { ThemedText } from '@/components/themed-text';
import { useColors } from '@/hooks/use-colors';
import type { ThemeColors } from '@/constants/theme';
import type { LiveUpdate } from '@/hooks/use-odds-socket';
import type { Market, OddsResponse } from '@/services/types';
import { parseOdds } from '@/utils/format';

type Props = {
  odds: OddsResponse;
  /** Live per-bookmaker overrides keyed by bookmaker name. */
  live?: Record<string, LiveUpdate>;
};

function moneyline(markets: Market[]): { home?: string; draw?: string; away?: string } | null {
  const ml = markets.find((m) => /^(ml|moneyline|1x2)$/i.test(m.name));
  const entry = ml?.odds?.[0];
  if (!entry) return null;
  return { home: entry.home, draw: entry.draw, away: entry.away };
}

export function OddsTable({ odds, live }: Props) {
  const c = useColors();

  const rows = useMemo(() => {
    return Object.entries(odds.bookmakers ?? {}).map(([book, markets]) => {
      const liveMarkets = live?.[book]?.markets;
      const source = liveMarkets && liveMarkets.length ? liveMarkets : markets;
      return { book, ml: moneyline(source), isLive: Boolean(liveMarkets?.length) };
    });
  }, [odds.bookmakers, live]);

  const best = useMemo(() => {
    const b = { home: 0, draw: 0, away: 0 };
    for (const r of rows) {
      b.home = Math.max(b.home, parseOdds(r.ml?.home) ?? 0);
      b.draw = Math.max(b.draw, parseOdds(r.ml?.draw) ?? 0);
      b.away = Math.max(b.away, parseOdds(r.ml?.away) ?? 0);
    }
    return b;
  }, [rows]);

  const hasDraw = rows.some((r) => r.ml?.draw != null);

  return (
    <View style={[styles.table, { backgroundColor: c.card, borderColor: c.border }]}>
      <View style={[styles.row, styles.headerRow, { borderBottomColor: c.hairline }]}>
        <ThemedText style={[styles.bookCell, styles.headerText, { color: c.faint }]}>BOOKMAKER</ThemedText>
        <ThemedText style={[styles.oddCol, styles.headerText, { color: c.faint }]}>1</ThemedText>
        {hasDraw && <ThemedText style={[styles.oddCol, styles.headerText, { color: c.faint }]}>X</ThemedText>}
        <ThemedText style={[styles.oddCol, styles.headerText, { color: c.faint }]}>2</ThemedText>
      </View>

      {rows.map((r, i) => (
        <View
          key={r.book}
          style={[styles.row, { borderBottomColor: c.hairline }, i === rows.length - 1 && styles.lastRow]}>
          <View style={styles.bookCell}>
            <ThemedText style={[styles.bookName, { color: c.text }]} numberOfLines={1}>
              {r.book}
            </ThemedText>
            {r.isLive && <View style={[styles.liveDot, { backgroundColor: c.accent }]} />}
          </View>
          <OddCell value={r.ml?.home} best={best.home} c={c} />
          {hasDraw && <OddCell value={r.ml?.draw} best={best.draw} c={c} />}
          <OddCell value={r.ml?.away} best={best.away} c={c} />
        </View>
      ))}

      {rows.length === 0 && (
        <ThemedText style={[styles.empty, { color: c.faint }]}>
          No moneyline odds for the selected bookmakers.
        </ThemedText>
      )}
    </View>
  );
}

function OddCell({ value, best, c }: { value?: string; best: number; c: ThemeColors }) {
  const n = parseOdds(value);
  const isBest = n != null && best > 0 && n >= best;
  return (
    <View style={styles.oddCol}>
      <Mono
        weight={isBest ? 'bold' : 'medium'}
        style={[
          styles.oddText,
          { color: isBest ? c.positive : c.muted },
          isBest && { backgroundColor: c.positiveBg },
        ]}>
        {value ?? '—'}
      </Mono>
    </View>
  );
}

const styles = StyleSheet.create({
  table: { borderWidth: 1, borderRadius: 16, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, paddingHorizontal: 14, paddingVertical: 12 },
  lastRow: { borderBottomWidth: 0 },
  headerRow: { paddingVertical: 9 },
  headerText: { fontSize: 11, fontFamily: Sans.bold, letterSpacing: 0.5 },
  bookCell: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 6 },
  bookName: { fontSize: 14, fontFamily: Sans.semibold, flexShrink: 1 },
  liveDot: { width: 6, height: 6, borderRadius: 999 },
  oddCol: { width: 52, alignItems: 'center' },
  oddText: {
    fontSize: 14,
    textAlign: 'center',
    minWidth: 42,
    paddingVertical: 3,
    borderRadius: 7,
    overflow: 'hidden',
  },
  empty: { padding: 16, textAlign: 'center', fontSize: 13, fontFamily: Sans.medium },
});
