import { useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ArbCard } from '@/components/arb-card';
import { BrandLogo } from '@/components/brand-logo';
import { EmptyState } from '@/components/empty-state';
import { FilterChips } from '@/components/filter-chips';
import { LivePill } from '@/components/live-pill';
import { StatTile } from '@/components/stat-tile';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Sans } from '@/constants/fonts';
import { useArbitrage } from '@/hooks/use-arbitrage';
import { useColors } from '@/hooks/use-colors';
import { useSettings } from '@/hooks/use-settings';
import { getDemoArbs } from '@/services/demo-data';
import { formatAgo, formatPercent } from '@/utils/format';

const SORTS = [
  { label: 'Top profit', value: 'profit' },
  { label: 'Newest', value: 'newest' },
] as const;

export default function SurebetsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const c = useColors();
  const { settings, hasApiKey } = useSettings();
  const { data, loading, refreshing, error, loadedAt, refetch } = useArbitrage();
  const [sort, setSort] = useState<'profit' | 'newest'>('profit');

  // Tick so the "Updated" tile counts up.
  const [, setTick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 1000);
    return () => clearInterval(id);
  }, []);

  // Real API results plus sample surebets for the current sport (demo).
  const combined = useMemo(
    () => [...data, ...getDemoArbs(settings.sport)],
    [data, settings.sport]
  );

  const sorted = useMemo(() => {
    if (sort === 'profit') {
      return [...combined].sort((a, b) => (b.profitMargin ?? 0) - (a.profitMargin ?? 0));
    }
    return combined;
  }, [combined, sort]);

  const { best, avg } = useMemo(() => {
    if (!combined.length) return { best: 0, avg: 0 };
    const margins = combined.map((b) => b.profitMargin ?? 0);
    return {
      best: Math.max(...margins),
      avg: margins.reduce((s, m) => s + m, 0) / margins.length,
    };
  }, [combined]);

  return (
    <ThemedView style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <View style={styles.brandRow}>
          <View style={styles.brand}>
            <BrandLogo size={26} />
            <ThemedText style={styles.wordmark}>ArbiBet</ThemedText>
          </View>
          <LivePill status={loadedAt ? 'open' : hasApiKey ? 'connecting' : 'idle'} />
        </View>

        <ThemedText type="title" style={styles.title}>
          Surebets
        </ThemedText>
        <ThemedText style={[styles.subtitle, { color: c.muted }]}>
          {combined.length} opportunities · {settings.bookmakers.length} bookmakers
        </ThemedText>

        <View style={styles.tiles}>
          <StatTile label="Best margin" value={combined.length ? `+${formatPercent(best)}` : '—'} tone="positive" />
          <StatTile label="Avg margin" value={combined.length ? formatPercent(avg) : '—'} />
          <StatTile label="Updated" value={formatAgo(loadedAt)} />
        </View>

        <View style={styles.chips}>
          <FilterChips options={SORTS} value={sort} onChange={setSort} />
        </View>
      </View>

      {loading && !refreshing ? (
        <View style={styles.center}>
          <ActivityIndicator color={c.accent} />
        </View>
      ) : (
        <FlatList
          data={sorted}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <ArbCard
              bet={item}
              onPress={
                item.demo
                  ? undefined
                  : () => router.push({ pathname: '/match/[id]', params: { id: String(item.eventId) } })
              }
            />
          )}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refetch} tintColor={c.accent} />}
          ListEmptyComponent={
            error ? (
              <EmptyState
                icon={hasApiKey ? 'error-outline' : 'vpn-key'}
                tone="error"
                title={hasApiKey ? 'Could not load surebets' : 'API key required'}
                message={error}
              />
            ) : (
              <EmptyState
                icon="search"
                title="No surebets right now"
                message="No guaranteed-profit bets across your bookmakers. Pull to refresh, or add more bookmakers in Settings."
              />
            )
          }
        />
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 20, paddingTop: 8, gap: 0 },
  brandRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  wordmark: { fontSize: 17, fontFamily: Sans.extrabold, letterSpacing: -0.2 },
  title: { marginTop: 16 },
  subtitle: { fontSize: 13, fontFamily: Sans.medium, marginTop: 2 },
  tiles: { flexDirection: 'row', gap: 8, marginTop: 14 },
  chips: { paddingTop: 14, paddingBottom: 4 },
  list: { paddingHorizontal: 20, paddingBottom: 32, paddingTop: 4, gap: 12 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
