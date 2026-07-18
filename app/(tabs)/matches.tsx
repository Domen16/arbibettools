import { useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ConnectionBadge } from '@/components/connection-badge';
import { EmptyState } from '@/components/empty-state';
import { FilterChips } from '@/components/filter-chips';
import { LeagueSection, type LeagueGroup } from '@/components/league-section';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Sans } from '@/constants/fonts';
import { useColors } from '@/hooks/use-colors';
import { useEvents } from '@/hooks/use-events';
import { useOddsSocket } from '@/hooks/use-odds-socket';
import { useSettings } from '@/hooks/use-settings';
import type { MatchEvent } from '@/services/types';

const FILTERS = [
  { label: 'Upcoming', value: 'pending' },
  { label: 'Live', value: 'live' },
  { label: 'All', value: 'pending,live' },
] as const;

export default function MatchesScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const c = useColors();
  const { settings, hasApiKey } = useSettings();
  const [filter, setFilter] = useState<string>('pending,live');

  const { data, loading, refreshing, error, refetch } = useEvents(filter);
  const { socketStatus } = useOddsSocket({ status: 'live' });

  const [overrides, setOverrides] = useState<Record<string, boolean>>({});

  const groups = useMemo<LeagueGroup[]>(() => {
    const byLeague = new Map<string, MatchEvent[]>();
    for (const m of data) {
      const key = m.league?.name || 'Other';
      const list = byLeague.get(key);
      if (list) list.push(m);
      else byLeague.set(key, [m]);
    }
    const result: LeagueGroup[] = [];
    for (const [league, matches] of byLeague) {
      const liveCount = matches.filter((m) => (m.status ?? '').toLowerCase() === 'live').length;
      result.push({ league, matches, liveCount });
    }
    result.sort(
      (a, b) =>
        b.liveCount - a.liveCount || b.matches.length - a.matches.length || a.league.localeCompare(b.league)
    );
    return result;
  }, [data]);

  const isExpanded = useCallback(
    (league: string, index: number) => overrides[league] ?? index === 0,
    [overrides]
  );
  const toggle = useCallback((league: string, index: number) => {
    setOverrides((prev) => ({ ...prev, [league]: !(prev[league] ?? index === 0) }));
  }, []);
  const openMatch = useCallback(
    (id: number) => router.push({ pathname: '/match/[id]', params: { id: String(id) } }),
    [router]
  );

  return (
    <ThemedView style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <ThemedText type="title">Matches</ThemedText>
          <ConnectionBadge status={socketStatus} />
        </View>
        <ThemedText style={[styles.subtitle, { color: c.muted }]}>
          {settings.sport}
          {groups.length > 0 ? ` · ${data.length} matches · ${groups.length} leagues` : ''}
        </ThemedText>
        <View style={styles.chips}>
          <FilterChips options={FILTERS} value={filter} onChange={setFilter} />
        </View>
      </View>

      {loading && !refreshing ? (
        <View style={styles.center}>
          <ActivityIndicator color={c.accent} />
        </View>
      ) : (
        <FlatList
          data={groups}
          keyExtractor={(item) => item.league}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          renderItem={({ item, index }) => (
            <LeagueSection
              group={item}
              expanded={isExpanded(item.league, index)}
              onToggle={() => toggle(item.league, index)}
              onOpenMatch={openMatch}
            />
          )}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refetch} tintColor={c.accent} />}
          ListEmptyComponent={
            error ? (
              <EmptyState
                icon={hasApiKey ? 'error-outline' : 'vpn-key'}
                tone="error"
                title={hasApiKey ? 'Could not load matches' : 'API key required'}
                message={error}
              />
            ) : (
              <EmptyState
                icon="event-busy"
                title="No matches"
                message="No fixtures for this filter. Try another filter or change the sport in Settings."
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
  header: { paddingHorizontal: 20, paddingTop: 8 },
  titleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  subtitle: { fontSize: 13, fontFamily: Sans.medium, marginTop: 4, textTransform: 'capitalize' },
  chips: { paddingTop: 14, paddingBottom: 6 },
  list: { paddingHorizontal: 20, paddingBottom: 32, paddingTop: 4, gap: 12 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
