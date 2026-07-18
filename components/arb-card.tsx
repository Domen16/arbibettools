import { Pressable, StyleSheet, View } from 'react-native';

import { Sans } from '@/constants/fonts';
import { Mono } from '@/components/mono';
import { ThemedText } from '@/components/themed-text';
import { useColors } from '@/hooks/use-colors';
import type { ArbitrageBet } from '@/services/types';
import { arbStakes, formatPercent, parseOdds } from '@/utils/format';

const BANKROLL = 1000;

export function ArbCard({ bet, onPress }: { bet: ArbitrageBet; onPress?: () => void }) {
  const c = useColors();

  const profit = bet.profitMargin ?? 0;
  const title = bet.event?.home ? `${bet.event.home} vs ${bet.event.away}` : `Event #${bet.eventId}`;
  const market = `${bet.market?.name ?? 'Market'}${bet.market?.hdp != null ? ` ${bet.market.hdp}` : ''}`;

  const oddsA = parseOdds(bet.legs?.[0]?.odds);
  const oddsB = parseOdds(bet.legs?.[1]?.odds);
  const stakes = oddsA && oddsB ? arbStakes(oddsA, oddsB, BANKROLL) : null;
  const pctA = stakes ? (stakes.stakeA / BANKROLL) * 100 : 50;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: c.card, borderColor: c.border, opacity: pressed ? 0.9 : 1 },
      ]}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.titleRow}>
            <ThemedText style={styles.title} numberOfLines={1}>
              {title}
            </ThemedText>
            {bet.demo && (
              <View style={[styles.sampleTag, { borderColor: c.border }]}>
                <ThemedText style={[styles.sampleText, { color: c.faint }]}>SAMPLE</ThemedText>
              </View>
            )}
          </View>
          <ThemedText style={[styles.market, { color: c.faint }]}>{market}</ThemedText>
        </View>
        <Mono weight="bold" style={[styles.profit, { color: c.positive }]}>
          +{formatPercent(profit)}
        </Mono>
      </View>

      <View style={[styles.legs, { borderTopColor: c.hairline }]}>
        {bet.legs?.slice(0, 3).map((leg, i) => (
          <View key={`${leg.bookmaker}-${leg.side}-${i}`} style={styles.legRow}>
            <View style={styles.legLeft}>
              <View style={[styles.sideBadge, { backgroundColor: c.accentSoft }]}>
                <ThemedText style={[styles.sideText, { color: c.accent }]}>
                  {leg.side.toUpperCase()}
                </ThemedText>
              </View>
              <ThemedText style={[styles.book, { color: c.muted }]} numberOfLines={1}>
                {leg.bookmaker}
              </ThemedText>
            </View>
            <Mono weight="bold" style={[styles.odds, { color: c.text }]}>
              {leg.odds}
            </Mono>
          </View>
        ))}
      </View>

      {stakes && (
        <>
          <View style={styles.splitBar}>
            <View style={{ width: `${pctA}%`, backgroundColor: c.positive }} />
            <View style={{ width: `${100 - pctA}%`, backgroundColor: c.accent }} />
          </View>
          <View style={styles.footer}>
            <Mono style={[styles.footText, { color: c.muted }]}>
              ${stakes.stakeA.toFixed(0)} / ${stakes.stakeB.toFixed(0)}
            </Mono>
            <ThemedText style={[styles.footText, { color: c.muted }]}>
              →{' '}
              <Mono weight="bold" style={{ color: c.positive }}>
                ${stakes.profit.toFixed(2)}
              </Mono>{' '}
              on ${BANKROLL.toLocaleString()}
            </ThemedText>
          </View>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 18, borderWidth: 1, padding: 15, gap: 12 },
  header: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 },
  headerLeft: { flex: 1, gap: 2 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  title: { fontSize: 15, fontFamily: Sans.bold, flexShrink: 1 },
  sampleTag: { borderWidth: 1, borderRadius: 6, paddingHorizontal: 6, paddingVertical: 1 },
  sampleText: { fontSize: 9, fontFamily: Sans.extrabold, letterSpacing: 0.5 },
  market: { fontSize: 12, fontFamily: Sans.medium },
  profit: { fontSize: 20, lineHeight: 22 },
  legs: { borderTopWidth: 1, paddingTop: 12, gap: 9 },
  legRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  legLeft: { flexDirection: 'row', alignItems: 'center', gap: 9, flex: 1 },
  sideBadge: { paddingHorizontal: 7, paddingVertical: 3, borderRadius: 6 },
  sideText: { fontSize: 10, fontFamily: Sans.extrabold, letterSpacing: 0.3 },
  book: { fontSize: 13, fontFamily: Sans.semibold, flexShrink: 1 },
  odds: { fontSize: 15 },
  splitBar: { flexDirection: 'row', height: 7, borderRadius: 999, overflow: 'hidden' },
  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  footText: { fontSize: 12, fontFamily: Sans.medium },
});
