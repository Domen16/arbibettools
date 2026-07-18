import { StyleSheet, View } from 'react-native';

import { Sans } from '@/constants/fonts';
import { PulseDot } from '@/components/pulse-dot';
import { ThemedText } from '@/components/themed-text';
import { useColors } from '@/hooks/use-colors';
import type { SocketStatus } from '@/services/odds-socket';

/** Green "LIVE" pill used in screen headers (reflects the live WebSocket). */
export function LivePill({ status = 'open' }: { status?: SocketStatus }) {
  const c = useColors();
  const connected = status === 'open';
  const label = connected ? 'LIVE' : status === 'connecting' ? 'SYNC' : 'OFF';
  const color = connected ? c.positive : c.faint;

  return (
    <View style={[styles.pill, { backgroundColor: connected ? c.positiveBg : c.surfaceMuted }]}>
      {connected ? <PulseDot color={color} size={7} /> : <View style={[styles.dot, { backgroundColor: color }]} />}
      <ThemedText style={[styles.text, { color }]}>{label}</ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  dot: { width: 7, height: 7, borderRadius: 999 },
  text: { fontSize: 11, fontFamily: Sans.bold },
});
