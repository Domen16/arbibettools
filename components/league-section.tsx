import { Pressable, StyleSheet, View } from 'react-native';

import { Sans } from '@/constants/fonts';
import { AppIcon } from '@/components/icon';
import { MatchCard } from '@/components/match-card';
import { PulseDot } from '@/components/pulse-dot';
import { ThemedText } from '@/components/themed-text';
import { useColors } from '@/hooks/use-colors';
import type { MatchEvent } from '@/services/types';

export type LeagueGroup = {
  league: string;
  matches: MatchEvent[];
  liveCount: number;
};

type Props = {
  group: LeagueGroup;
  expanded: boolean;
  onToggle: () => void;
  onOpenMatch: (id: number) => void;
};

export function LeagueSection({ group, expanded, onToggle, onOpenMatch }: Props) {
  const c = useColors();

  return (
    <View style={[styles.wrap, { borderColor: c.border, backgroundColor: c.card }]}>
      <Pressable
        onPress={onToggle}
        style={({ pressed }) => [styles.header, pressed && { opacity: 0.7 }]}>
        <AppIcon name={expanded ? 'keyboard-arrow-down' : 'chevron-right'} size={22} color={c.faint} />
        <ThemedText style={styles.title} numberOfLines={1}>
          {group.league}
        </ThemedText>
        {group.liveCount > 0 && (
          <View style={[styles.livePill, { borderColor: c.accent }]}>
            <PulseDot color={c.accent} size={6} />
            <ThemedText style={[styles.liveText, { color: c.accent }]}>{group.liveCount}</ThemedText>
          </View>
        )}
        <View style={[styles.countBadge, { backgroundColor: c.surfaceMuted }]}>
          <ThemedText style={[styles.countText, { color: c.muted }]}>{group.matches.length}</ThemedText>
        </View>
      </Pressable>

      {expanded && (
        <View style={styles.body}>
          {group.matches.map((m) => (
            <MatchCard key={m.id} match={m} onPress={() => onOpenMatch(m.id)} />
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { borderRadius: 18, borderWidth: 1, overflow: 'hidden' },
  header: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 14, paddingVertical: 14 },
  title: { flex: 1, fontSize: 15, fontFamily: Sans.bold },
  livePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  liveText: { fontSize: 11, fontFamily: Sans.bold },
  countBadge: { minWidth: 26, alignItems: 'center', borderRadius: 999, paddingHorizontal: 9, paddingVertical: 2 },
  countText: { fontSize: 12, fontFamily: Sans.bold },
  body: { paddingHorizontal: 10, paddingBottom: 10, gap: 10 },
});
