import { StyleSheet, View } from 'react-native';

import { Sans } from '@/constants/fonts';
import { Mono } from '@/components/mono';
import { ThemedText } from '@/components/themed-text';
import { useColors } from '@/hooks/use-colors';

/** A small labelled metric tile (Best margin / Avg margin / Updated). */
export function StatTile({
  label,
  value,
  tone = 'default',
}: {
  label: string;
  value: string;
  tone?: 'default' | 'positive';
}) {
  const c = useColors();
  return (
    <View style={[styles.tile, { backgroundColor: c.card, borderColor: c.border }]}>
      <ThemedText style={[styles.label, { color: c.faint }]}>{label}</ThemedText>
      <Mono weight="bold" style={[styles.value, { color: tone === 'positive' ? c.positive : c.text }]}>
        {value}
      </Mono>
    </View>
  );
}

const styles = StyleSheet.create({
  tile: { flex: 1, borderWidth: 1, borderRadius: 14, paddingVertical: 10, paddingHorizontal: 12 },
  label: { fontSize: 11, fontFamily: Sans.semibold },
  value: { fontSize: 18, marginTop: 2 },
});
