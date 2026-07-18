import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Switch, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppIcon } from '@/components/icon';
import { PickerModal, type PickerItem } from '@/components/picker-modal';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Sans } from '@/constants/fonts';
import { Brand, type ThemeColors } from '@/constants/theme';
import { useColors } from '@/hooks/use-colors';
import { useSettings } from '@/hooks/use-settings';
import { getBookmakers, getSelectedBookmakers, getSports } from '@/services/odds-api';
import type { Bookmaker, Sport } from '@/services/types';

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const c = useColors();
  const { settings, update, hasApiKey } = useSettings();

  const [sports, setSports] = useState<Sport[]>([]);
  const [bookmakers, setBookmakers] = useState<Bookmaker[]>([]);
  const [allowed, setAllowed] = useState<string[] | null>(null);
  const [loadingMeta, setLoadingMeta] = useState(true);
  const [picker, setPicker] = useState<null | 'sport' | 'bookmakers'>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [s, b] = await Promise.all([getSports(), getBookmakers()]);
        if (!active) return;
        setSports(Array.isArray(s) ? s : []);
        setBookmakers(Array.isArray(b) ? b : []);
      } catch {
        // sports/bookmakers are non-critical for settings
      } finally {
        if (active) setLoadingMeta(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!hasApiKey) {
      setAllowed(null);
      return;
    }
    let active = true;
    getSelectedBookmakers(settings.apiKey)
      .then((res) => active && setAllowed(res.bookmakers ?? []))
      .catch(() => active && setAllowed(null));
    return () => {
      active = false;
    };
  }, [hasApiKey, settings.apiKey]);

  const sportItems: PickerItem[] = useMemo(
    () => (sports.length ? sports : [{ name: 'Football', slug: 'football' }]).map((s) => ({ label: s.name, value: s.slug })),
    [sports]
  );

  const bookmakerItems: PickerItem[] = useMemo(() => {
    const names = new Set(bookmakers.map((b) => b.name));
    const extras = settings.bookmakers.filter((n) => !names.has(n)).map((name) => ({ name, active: true }));
    const all = [...extras, ...bookmakers].filter((b) => settings.bookmakers.includes(b.name) || b.active !== false);
    all.sort((a, b) => {
      const sa = settings.bookmakers.includes(a.name) ? 0 : 1;
      const sb = settings.bookmakers.includes(b.name) ? 0 : 1;
      return sa - sb || a.name.localeCompare(b.name);
    });
    return all.map((b) => ({ label: b.name, value: b.name }));
  }, [bookmakers, settings.bookmakers]);

  const sportName = sportItems.find((s) => s.value === settings.sport)?.label ?? settings.sport;

  const allowedMismatch =
    allowed && allowed.length > 0 && [...allowed].sort().join() !== [...settings.bookmakers].sort().join();

  return (
    <ThemedView style={styles.container}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingTop: insets.top + 8, paddingBottom: insets.bottom + 32 }]}
        showsVerticalScrollIndicator={false}>
        <ThemedText type="title">Settings</ThemedText>

        {/* Feed */}
        <Section label="Feed" c={c}>
          <View style={[styles.card, { backgroundColor: c.card, borderColor: c.border, padding: 0 }]}>
            <NavRow
              label="Sport"
              value={loadingMeta ? '…' : sportName}
              c={c}
              onPress={() => setPicker('sport')}
              first
            />
            <NavRow
              label="Bookmakers"
              value={`${settings.bookmakers.length} selected`}
              c={c}
              onPress={() => setPicker('bookmakers')}
            />
          </View>
          <ThemedText style={[styles.hint, { color: c.faint }]}>
            Bookmakers power arbitrage and the odds table. Pick at least two.
          </ThemedText>
        </Section>

        {/* Appearance */}
        <Section label="Appearance" c={c}>
          <View style={[styles.card, { backgroundColor: c.card, borderColor: c.border, padding: 0 }]}>
            <View style={[styles.settingRow, { borderBottomColor: c.hairline, borderBottomWidth: 1 }]}>
              <ThemedText style={styles.settingLabel}>Theme</ThemedText>
              <View style={[styles.segment, { backgroundColor: c.surfaceMuted }]}>
                <SegmentItem label="Light" active={c.scheme === 'light'} c={c} />
                <SegmentItem label="Dark" active={c.scheme === 'dark'} c={c} />
              </View>
            </View>
            <View style={styles.settingRow}>
              <ThemedText style={styles.settingLabel}>Surebet alerts</ThemedText>
              <Switch
                value={settings.alerts}
                onValueChange={(v) => update({ alerts: v })}
                trackColor={{ true: Brand.red, false: c.surfaceMuted }}
                thumbColor="#fff"
              />
            </View>
          </View>
          <ThemedText style={[styles.hint, { color: c.faint }]}>Theme follows your device appearance.</ThemedText>
        </Section>
      </ScrollView>

      <PickerModal
        visible={picker === 'sport'}
        onClose={() => setPicker(null)}
        title="Sport"
        items={sportItems}
        selected={[settings.sport]}
        onChange={(v) => update({ sport: v[0] })}
      />

      <PickerModal
        visible={picker === 'bookmakers'}
        onClose={() => setPicker(null)}
        title="Bookmakers"
        subtitle={`${settings.bookmakers.length} selected`}
        items={bookmakerItems}
        selected={settings.bookmakers}
        multi
        searchable
        searchPlaceholder={`Search ${bookmakers.length} bookmakers`}
        banner={
          allowed ? (
            <View style={[styles.warnBanner, { backgroundColor: c.warningBg, borderColor: c.warningBorder }]}>
              <AppIcon name="info-outline" size={16} color={c.warning} />
              <ThemedText style={[styles.warnText, { color: c.warningText }]}>
                Your plan allows {allowed.length}: {allowed.join(', ')}. Others return “access denied”.
                {allowedMismatch ? ' ' : ''}
                {allowedMismatch && (
                  <ThemedText onPress={() => update({ bookmakers: allowed })} style={[styles.warnLink, { color: c.accent }]}>
                    Use my plan’s books
                  </ThemedText>
                )}
              </ThemedText>
            </View>
          ) : null
        }
        onChange={(v) => update({ bookmakers: v })}
      />
    </ThemedView>
  );
}

function Section({ label, c, children }: { label: string; c: ThemeColors; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <ThemedText style={[styles.sectionLabel, { color: c.faint }]}>{label.toUpperCase()}</ThemedText>
      <View style={styles.sectionBody}>{children}</View>
    </View>
  );
}

function NavRow({
  label,
  value,
  c,
  onPress,
  first,
}: {
  label: string;
  value: string;
  c: ThemeColors;
  onPress: () => void;
  first?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.navRow,
        !first && { borderTopColor: c.hairline, borderTopWidth: 1 },
        pressed && { opacity: 0.6 },
      ]}>
      <ThemedText style={styles.settingLabel}>{label}</ThemedText>
      <View style={styles.navRight}>
        <ThemedText style={[styles.navValue, { color: c.muted }]}>{value}</ThemedText>
        <AppIcon name="chevron-right" size={20} color={c.faint} />
      </View>
    </Pressable>
  );
}

function SegmentItem({ label, active, c }: { label: string; active: boolean; c: ThemeColors }) {
  return (
    <View style={[styles.segItem, active && { backgroundColor: c.card }]}>
      <ThemedText style={[styles.segText, { color: active ? c.text : c.faint }]}>{label}</ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingHorizontal: 20, gap: 22 },
  section: { gap: 6 },
  sectionLabel: { fontSize: 12, fontFamily: Sans.bold, letterSpacing: 0.4, marginLeft: 4 },
  sectionBody: { marginTop: 6, gap: 8 },
  card: { borderWidth: 1, borderRadius: 16, padding: 14 },
  hint: { fontSize: 12, fontFamily: Sans.medium, lineHeight: 18, marginLeft: 4 },
  navRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 14 },
  navRight: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  navValue: { fontSize: 15, fontFamily: Sans.semibold, textTransform: 'capitalize' },
  warnBanner: { flexDirection: 'row', gap: 8, borderWidth: 1, borderRadius: 12, padding: 12, marginBottom: 10 },
  warnText: { flex: 1, fontSize: 12, fontFamily: Sans.medium, lineHeight: 18 },
  warnLink: { fontFamily: Sans.bold },
  settingRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 14 },
  settingLabel: { fontSize: 15, fontFamily: Sans.medium },
  segment: { flexDirection: 'row', borderRadius: 999, padding: 3 },
  segItem: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 999 },
  segText: { fontSize: 12, fontFamily: Sans.bold },
});
