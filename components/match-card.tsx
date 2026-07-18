import { Pressable, StyleSheet, View } from 'react-native';

import { Sans } from '@/constants/fonts';
import { Mono } from '@/components/mono';
import { StatusPill } from '@/components/status-pill';
import { ThemedText } from '@/components/themed-text';
import { useColors } from '@/hooks/use-colors';
import type { MatchEvent } from '@/services/types';
import { formatKickoff } from '@/utils/format';

export function MatchCard({ match, onPress }: { match: MatchEvent; onPress?: () => void }) {
  const c = useColors();
  const isLive = (match.status ?? '').toLowerCase() === 'live';
  const finished = (match.status ?? '').toLowerCase() === 'finished';
  const showScore = match.scores && (isLive || finished);
  const minuteLabel =
    isLive && match.clock?.minute != null
      ? `${match.clock.minute}'${match.clock.statusDetail ? ` · ${match.clock.statusDetail}` : ''}`
      : isLive
        ? 'In play'
        : formatKickoff(match.date);

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: c.cardAlt, borderColor: c.hairline, opacity: pressed ? 0.85 : 1 },
      ]}>
      <View style={styles.topRow}>
        <ThemedText style={[styles.league, { color: c.faint }]} numberOfLines={1}>
          {match.league?.name || match.sport?.name || 'Match'}
        </ThemedText>
        <StatusPill status={match.status} />
      </View>

      <View style={styles.teams}>
        <View style={styles.teamsCol}>
          <ThemedText style={styles.team} numberOfLines={1}>
            {match.home}
          </ThemedText>
          <ThemedText style={styles.team} numberOfLines={1}>
            {match.away}
          </ThemedText>
        </View>
        {showScore && match.scores ? (
          <View style={styles.scoreCol}>
            <Mono weight="bold" style={[styles.score, { color: isLive ? c.accent : c.text }]}>
              {match.scores.home}
            </Mono>
            <Mono weight="bold" style={[styles.score, { color: isLive ? c.accent : c.text }]}>
              {match.scores.away}
            </Mono>
          </View>
        ) : null}
      </View>

      <View style={styles.bottomRow}>
        <Mono style={[styles.kickoff, { color: isLive ? c.accent : c.faint }]}>{minuteLabel}</Mono>
        <ThemedText style={[styles.viewOdds, { color: c.accent }]}>View odds ›</ThemedText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 14, borderWidth: 1, padding: 13, gap: 8 },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  league: { fontSize: 12, fontFamily: Sans.medium, flex: 1 },
  teams: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  teamsCol: { gap: 5, flex: 1 },
  team: { fontSize: 15, fontFamily: Sans.bold },
  scoreCol: { alignItems: 'flex-end', gap: 5, paddingLeft: 12 },
  score: { fontSize: 15 },
  bottomRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  kickoff: { fontSize: 12, fontFamily: Sans.semibold },
  viewOdds: { fontSize: 13, fontFamily: Sans.semibold },
});
