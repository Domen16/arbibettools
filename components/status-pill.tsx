import { StyleSheet, View } from 'react-native';

import { Sans } from '@/constants/fonts';
import { ThemedText } from '@/components/themed-text';
import { useColors } from '@/hooks/use-colors';
import type { EventStatus } from '@/services/types';

/** Small status pill: crimson outline for live, grey outline otherwise. */
export function StatusPill({ status, label }: { status?: EventStatus; label?: string }) {
  const c = useColors();
  const normalized = (status ?? 'pending').toLowerCase();
  const isLive = normalized === 'live';
  const color = isLive ? c.accent : c.faint;
  const text = label ?? (isLive ? 'LIVE' : normalized === 'finished' ? 'FT' : 'UPCOMING');

  return (
    <View style={[styles.pill, { borderColor: color }]}>
      {isLive && <View style={[styles.dot, { backgroundColor: color }]} />}
      <ThemedText style={[styles.text, { color }]}>{text}</ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    borderWidth: 1,
  },
  dot: { width: 6, height: 6, borderRadius: 999 },
  text: { fontSize: 10, fontFamily: Sans.extrabold, letterSpacing: 0.4 },
});
