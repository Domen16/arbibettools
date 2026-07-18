import { useRouter, useLocalSearchParams } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useMemo } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppIcon } from '@/components/icon';
import { ConnectionBadge } from '@/components/connection-badge';
import { EmptyState } from '@/components/empty-state';
import { OddsTable } from '@/components/odds-table';
import { StatusPill } from '@/components/status-pill';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Sans } from '@/constants/fonts';
import { useColors } from '@/hooks/use-colors';
import { useOdds } from '@/hooks/use-odds';
import { useOddsSocket } from '@/hooks/use-odds-socket';
import { detectSurebet, formatKickoff, formatPercent } from '@/utils/format';

export default function MatchDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const c = useColors();

  const { data, loading, error } = useOdds(id);
  const { socketStatus, updates, lastMessageAt } = useOddsSocket({ eventIds: id, status: 'live' });
  const liveForEvent = id ? updates[id] : undefined;

  const isLive = (data?.status ?? '').toLowerCase() === 'live';

  const surebet = useMemo(() => {
    if (!data) return null;
    const rows = Object.entries(data.bookmakers ?? {}).map(([book, markets]) => {
      const ml = markets.find((m) => /^(ml|moneyline|1x2)$/i.test(m.name))?.odds?.[0];
      return { book, home: ml?.home, draw: ml?.draw, away: ml?.away };
    });
    return detectSurebet(rows);
  }, [data]);

  const marketCount = data
    ? Object.values(data.bookmakers ?? {}).reduce((n, m) => n + m.length, 0)
    : 0;

  return (
    <ThemedView style={styles.container}>
      {/* Custom header */}
      <View style={[styles.navbar, { paddingTop: insets.top + 8, borderBottomColor: c.hairline }]}>
        <Pressable onPress={() => router.back()} style={styles.back} hitSlop={10}>
          <AppIcon name="chevron-left" size={26} color={c.text} />
          <ThemedText style={[styles.backText, { color: c.text }]}>Matches</ThemedText>
        </Pressable>
        <ConnectionBadge status={socketStatus} />
      </View>

      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 32 }]} showsVerticalScrollIndicator={false}>
        {loading ? (
          <View style={styles.center}>
            <ActivityIndicator color={c.accent} />
          </View>
        ) : error && !data ? (
          <EmptyState icon="error-outline" tone="error" title="Could not load odds" message={error} />
        ) : data ? (
          <>
            <View style={[styles.hero, { backgroundColor: c.card, borderColor: c.border }]}>
              <StatusPill status={data.status} label={isLive ? 'LIVE' : undefined} />
              <View style={styles.heroTeams}>
                <ThemedText style={styles.heroTeam} numberOfLines={2}>
                  {data.home}
                </ThemedText>
                <ThemedText style={[styles.heroVs, { color: c.faint }]}>vs</ThemedText>
                <ThemedText style={styles.heroTeam} numberOfLines={2}>
                  {data.away}
                </ThemedText>
              </View>
              <ThemedText style={[styles.heroMeta, { color: c.faint }]}>
                {[data.league?.name, data.date ? formatKickoff(data.date) : null].filter(Boolean).join(' · ')}
              </ThemedText>
            </View>

            <View style={styles.sectionHeader}>
              <ThemedText style={styles.sectionTitle}>Moneyline (1X2)</ThemedText>
              <ThemedText style={[styles.hint, { color: c.faint }]}>Best price highlighted</ThemedText>
            </View>
            <OddsTable odds={data} live={liveForEvent} />

            {surebet && (
              <View style={[styles.surebet, { backgroundColor: c.positiveBg, borderColor: c.positiveBorder }]}>
                <AppIcon name="check-circle" size={20} color={c.positive} />
                <ThemedText style={[styles.surebetText, { color: c.positive }]}>
                  Surebet available — {formatPercent(surebet.margin)} guaranteed across{' '}
                  {surebet.books.join(' + ')}.
                </ThemedText>
              </View>
            )}

            {data.urls && Object.keys(data.urls).length > 0 && (
              <>
                <ThemedText style={[styles.sectionTitle, styles.placeBet]}>Place a bet</ThemedText>
                <View style={styles.links}>
                  {Object.entries(data.urls).map(([book, url]) => (
                    <Pressable
                      key={book}
                      onPress={() => WebBrowser.openBrowserAsync(url)}
                      style={[styles.linkChip, { borderColor: c.border, backgroundColor: c.card }]}>
                      <ThemedText style={[styles.linkText, { color: c.accent }]}>{book}</ThemedText>
                      <AppIcon name="north-east" size={14} color={c.accent} />
                    </Pressable>
                  ))}
                </View>
              </>
            )}

            <ThemedText style={[styles.footNote, { color: c.faint }]}>
              {marketCount} markets · {Object.keys(data.bookmakers ?? {}).length} bookmakers
              {lastMessageAt ? ` · live ${new Date(lastMessageAt).toLocaleTimeString()}` : ''}
            </ThemedText>
          </>
        ) : (
          <EmptyState icon="inbox" title="No odds" message="No odds returned for this match." />
        )}
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  navbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 10,
    borderBottomWidth: 1,
  },
  back: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  backText: { fontSize: 15, fontFamily: Sans.semibold },
  content: { padding: 20, gap: 14 },
  center: { paddingVertical: 80, alignItems: 'center' },
  hero: { borderRadius: 20, borderWidth: 1, padding: 20, alignItems: 'center', gap: 12 },
  heroTeams: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 14 },
  heroTeam: { flex: 1, fontSize: 18, fontFamily: Sans.bold, textAlign: 'center' },
  heroVs: { fontSize: 14, fontFamily: Sans.semibold },
  heroMeta: { fontSize: 12, fontFamily: Sans.medium, textAlign: 'center' },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: 6 },
  sectionTitle: { fontSize: 15, fontFamily: Sans.bold },
  hint: { fontSize: 12, fontFamily: Sans.medium },
  surebet: { flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 1, borderRadius: 14, padding: 13 },
  surebetText: { flex: 1, fontSize: 13, fontFamily: Sans.semibold, lineHeight: 18 },
  placeBet: { marginTop: 6 },
  links: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  linkChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 999,
    borderWidth: 1,
  },
  linkText: { fontSize: 13, fontFamily: Sans.semibold },
  footNote: { fontSize: 12, fontFamily: Sans.medium, lineHeight: 18, marginTop: 2 },
});
