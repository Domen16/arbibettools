import { StyleSheet, View } from 'react-native';

import { Sans } from '@/constants/fonts';
import { PulseDot } from '@/components/pulse-dot';
import { ThemedText } from '@/components/themed-text';
import { useColors } from '@/hooks/use-colors';
import type { SocketStatus } from '@/services/odds-socket';

const LABELS: Record<SocketStatus, string> = {
  idle: 'Offline',
  connecting: 'Connecting',
  open: 'Live',
  closed: 'Reconnecting',
  error: 'Reconnecting',
};

export function ConnectionBadge({ status }: { status: SocketStatus }) {
  const c = useColors();
  const open = status === 'open';
  const color = open ? c.positive : status === 'connecting' ? c.warning : c.faint;

  return (
    <View style={styles.wrap}>
      {open ? <PulseDot color={color} size={8} /> : <View style={[styles.dot, { backgroundColor: color }]} />}
      <ThemedText style={[styles.text, { color: c.muted }]}>{LABELS[status]}</ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: { width: 8, height: 8, borderRadius: 999 },
  text: { fontSize: 12, fontFamily: Sans.semibold },
});
