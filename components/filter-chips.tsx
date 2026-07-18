import { Pressable, StyleSheet, View } from 'react-native';

import { Sans } from '@/constants/fonts';
import { ThemedText } from '@/components/themed-text';
import { useColors } from '@/hooks/use-colors';

export type ChipOption<T extends string> = { label: string; value: T };

/** Horizontal pill selector (Top profit / Newest, or Upcoming / Live / All). */
export function FilterChips<T extends string>({
  options,
  value,
  onChange,
}: {
  options: readonly ChipOption<T>[];
  value: T;
  onChange: (value: T) => void;
}) {
  const c = useColors();
  return (
    <View style={styles.row}>
      {options.map((o) => {
        const active = o.value === value;
        return (
          <Pressable
            key={o.value}
            onPress={() => onChange(o.value)}
            style={[
              styles.chip,
              { backgroundColor: active ? c.accent : c.card, borderColor: active ? c.accent : c.border },
            ]}>
            <ThemedText style={[styles.text, { color: active ? '#fff' : c.muted }]}>
              {o.label}
            </ThemedText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 8 },
  chip: { paddingHorizontal: 15, paddingVertical: 7, borderRadius: 999, borderWidth: 1 },
  text: { fontSize: 13, fontFamily: Sans.bold },
});
