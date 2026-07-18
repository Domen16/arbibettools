import { useMemo, useState } from 'react';
import {
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  TextInput,
  View,
  type ViewStyle,
} from 'react-native';

import { AppIcon } from '@/components/icon';
import { ThemedText } from '@/components/themed-text';
import { Sans } from '@/constants/fonts';
import { useColors } from '@/hooks/use-colors';

export type PickerItem = { label: string; value: string; sublabel?: string };

type Props = {
  visible: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  items: PickerItem[];
  selected: string[];
  multi?: boolean;
  searchable?: boolean;
  searchPlaceholder?: string;
  /** Optional node rendered above the list (e.g. a plan-limit banner). */
  banner?: React.ReactNode;
  onChange: (values: string[]) => void;
};

export function PickerModal({
  visible,
  onClose,
  title,
  subtitle,
  items,
  selected,
  multi = false,
  searchable = false,
  searchPlaceholder = 'Search',
  banner,
  onChange,
}: Props) {
  const c = useColors();
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((i) => i.label.toLowerCase().includes(q));
  }, [items, query]);

  const toggle = (value: string) => {
    if (multi) {
      onChange(
        selected.includes(value) ? selected.filter((v) => v !== value) : [...selected, value]
      );
    } else {
      onChange([value]);
      onClose();
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.overlay} onPress={onClose}>
        <Pressable
          style={[styles.sheet, { backgroundColor: c.background }] as ViewStyle}
          onPress={(e) => e.stopPropagation()}>
          <View style={[styles.handle, { backgroundColor: c.border }]} />

          <View style={styles.header}>
            <View style={styles.headerText}>
              <ThemedText style={styles.title}>{title}</ThemedText>
              {subtitle ? (
                <ThemedText style={[styles.subtitle, { color: c.muted }]}>{subtitle}</ThemedText>
              ) : null}
            </View>
            <Pressable onPress={onClose} hitSlop={10} style={[styles.doneBtn, { backgroundColor: c.accent }]}>
              <ThemedText style={styles.doneText}>Done</ThemedText>
            </Pressable>
          </View>

          {searchable && (
            <View style={[styles.search, { backgroundColor: c.card, borderColor: c.border }]}>
              <AppIcon name="search" size={17} color={c.faint} />
              <TextInput
                value={query}
                onChangeText={setQuery}
                placeholder={searchPlaceholder}
                placeholderTextColor={c.faint}
                autoCapitalize="none"
                autoCorrect={false}
                style={[styles.searchInput, { color: c.text }]}
              />
            </View>
          )}

          {banner}

          <FlatList
            data={filtered}
            keyExtractor={(item) => item.value}
            keyboardShouldPersistTaps="handled"
            style={styles.list}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            renderItem={({ item }) => {
              const isSel = selected.includes(item.value);
              return (
                <Pressable
                  onPress={() => toggle(item.value)}
                  style={({ pressed }) => [
                    styles.row,
                    { backgroundColor: c.card, borderColor: isSel ? c.accent : c.border },
                    pressed && { opacity: 0.7 },
                  ]}>
                  <View style={styles.rowText}>
                    <ThemedText style={[styles.rowLabel, { color: c.text }]}>{item.label}</ThemedText>
                    {item.sublabel ? (
                      <ThemedText style={[styles.rowSub, { color: c.faint }]}>{item.sublabel}</ThemedText>
                    ) : null}
                  </View>
                  {isSel ? (
                    <AppIcon name={multi ? 'check-box' : 'check-circle'} size={22} color={c.accent} />
                  ) : (
                    <AppIcon
                      name={multi ? 'check-box-outline-blank' : 'radio-button-unchecked'}
                      size={22}
                      color={c.faint}
                    />
                  )}
                </Pressable>
              );
            }}
            ListEmptyComponent={
              <ThemedText style={[styles.empty, { color: c.faint }]}>No matches.</ThemedText>
            }
          />
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' },
  sheet: {
    maxHeight: '82%',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 24,
  },
  handle: { alignSelf: 'center', width: 40, height: 5, borderRadius: 999, marginBottom: 12 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 12 },
  headerText: { flex: 1, gap: 2 },
  title: { fontSize: 20, fontFamily: Sans.extrabold, letterSpacing: -0.4 },
  subtitle: { fontSize: 13, fontFamily: Sans.medium },
  doneBtn: { paddingHorizontal: 18, paddingVertical: 9, borderRadius: 11 },
  doneText: { color: '#fff', fontFamily: Sans.bold, fontSize: 14 },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 46,
    marginBottom: 10,
  },
  searchInput: { flex: 1, fontSize: 15, fontFamily: Sans.medium },
  list: { flexGrow: 0 },
  listContent: { gap: 8, paddingBottom: 8 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 13,
  },
  rowText: { flex: 1, gap: 2 },
  rowLabel: { fontSize: 15, fontFamily: Sans.semibold },
  rowSub: { fontSize: 12, fontFamily: Sans.medium },
  empty: { textAlign: 'center', paddingVertical: 24, fontSize: 14, fontFamily: Sans.medium },
});
