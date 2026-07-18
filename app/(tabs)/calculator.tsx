import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Mono } from '@/components/mono';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Sans } from '@/constants/fonts';
import { type ThemeColors } from '@/constants/theme';
import { useColors } from '@/hooks/use-colors';

const money = (n: number) => n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const int = (n: number) => Math.round(n).toLocaleString('en-US');

export default function CalculatorScreen() {
  const insets = useSafeAreaInsets();
  const c = useColors();

  const [oddsA, setOddsA] = useState(2.1);
  const [oddsB, setOddsB] = useState(2.05);
  const [bank, setBank] = useState(1000);

  const adjOdds = (set: (fn: (v: number) => number) => void, delta: number) =>
    set((v) => Math.max(1.01, +(v + delta).toFixed(2)));
  const adjBank = (delta: number) => setBank((v) => Math.max(100, v + delta));

  const v = useMemo(() => {
    const inv = 1 / oddsA + 1 / oddsB;
    const stakeA = (bank * (1 / oddsA)) / inv;
    const stakeB = (bank * (1 / oddsB)) / inv;
    const ret = stakeA * oddsA;
    const profit = ret - bank;
    const roi = (profit / bank) * 100;
    const isArb = inv < 1;
    return {
      stakeA,
      stakeB,
      ret,
      profit,
      roi,
      isArb,
      pctA: (stakeA / bank) * 100,
    };
  }, [oddsA, oddsB, bank]);

  const statusColor = v.isArb ? c.positive : c.accent;
  const statusBg = v.isArb ? c.positiveBg : c.accentSoft;

  return (
    <ThemedView style={styles.container}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingTop: insets.top + 8, paddingBottom: insets.bottom + 32 }]}
        showsVerticalScrollIndicator={false}>
        <View style={styles.headerBlock}>
          <ThemedText type="title">Calculator</ThemedText>
          <ThemedText style={[styles.subtitle, { color: c.muted }]}>
            Split a bankroll across two legs
          </ThemedText>
        </View>

        {/* Status card */}
        <View style={[styles.statusCard, { backgroundColor: statusBg }]}>
          <ThemedText style={[styles.statusLabel, { color: statusColor }]}>
            {(v.isArb ? 'Guaranteed profit' : 'No arbitrage — you would lose').toUpperCase()}
          </ThemedText>
          <Mono weight="bold" style={[styles.profit, { color: statusColor }]}>
            {v.profit >= 0 ? '+$' : '−$'}
            {money(Math.abs(v.profit))}
          </Mono>
          <View style={styles.statusMeta}>
            <ThemedText style={[styles.metaItem, { color: c.muted }]}>
              ROI{' '}
              <Mono weight="bold" style={{ color: statusColor }}>
                {v.roi >= 0 ? '+' : '−'}
                {Math.abs(v.roi).toFixed(2)}%
              </Mono>
            </ThemedText>
            <ThemedText style={[styles.metaItem, { color: c.muted }]}>
              Return{' '}
              <Mono weight="bold" style={{ color: c.text }}>
                ${money(v.ret)}
              </Mono>
            </ThemedText>
          </View>
        </View>

        {/* Inputs */}
        <View style={[styles.inputsCard, { backgroundColor: c.card, borderColor: c.border }]}>
          <View>
            <ThemedText style={[styles.inputLabel, { color: c.muted }]}>Bankroll</ThemedText>
            <View style={styles.stepperRow}>
              <StepBtn label="−" c={c} onPress={() => adjBank(-100)} big />
              <View style={styles.stepperValue}>
                <Mono weight="bold" style={[styles.bankValue, { color: c.text }]}>
                  ${int(bank)}
                </Mono>
              </View>
              <StepBtn label="+" c={c} onPress={() => adjBank(100)} big />
            </View>
          </View>

          <View style={styles.oddsRow}>
            <OddsStepper
              label="Odds A (Home)"
              value={oddsA}
              c={c}
              onDec={() => adjOdds(setOddsA, -0.05)}
              onInc={() => adjOdds(setOddsA, 0.05)}
            />
            <OddsStepper
              label="Odds B (Away)"
              value={oddsB}
              c={c}
              onDec={() => adjOdds(setOddsB, -0.05)}
              onInc={() => adjOdds(setOddsB, 0.05)}
            />
          </View>
        </View>

        {/* Stake split */}
        <ThemedText style={[styles.sectionTitle, { color: c.text }]}>Stake split</ThemedText>
        <View style={styles.splitBar}>
          <View style={{ width: `${v.pctA}%`, backgroundColor: c.positive }} />
          <View style={{ width: `${100 - v.pctA}%`, backgroundColor: c.accent }} />
        </View>
        <View style={styles.legs}>
          <LegCard label="Leg A" dotColor={c.positive} stake={int(v.stakeA)} odds={oddsA.toFixed(2)} c={c} />
          <LegCard label="Leg B" dotColor={c.accent} stake={int(v.stakeB)} odds={oddsB.toFixed(2)} c={c} />
        </View>
      </ScrollView>
    </ThemedView>
  );
}

function StepBtn({ label, c, onPress, big }: { label: string; c: ThemeColors; onPress: () => void; big?: boolean }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        big ? styles.stepBtnBig : styles.stepBtn,
        { backgroundColor: c.background, borderColor: c.border, opacity: pressed ? 0.6 : 1 },
      ]}>
      <ThemedText style={[styles.stepBtnText, { color: c.text }]}>{label}</ThemedText>
    </Pressable>
  );
}

function OddsStepper({
  label,
  value,
  c,
  onDec,
  onInc,
}: {
  label: string;
  value: number;
  c: ThemeColors;
  onDec: () => void;
  onInc: () => void;
}) {
  return (
    <View style={styles.oddsCol}>
      <ThemedText style={[styles.inputLabel, { color: c.muted }]}>{label}</ThemedText>
      <View style={styles.oddsStepper}>
        <StepBtn label="−" c={c} onPress={onDec} />
        <Mono weight="bold" style={[styles.oddsValue, { color: c.text }]}>
          {value.toFixed(2)}
        </Mono>
        <StepBtn label="+" c={c} onPress={onInc} />
      </View>
    </View>
  );
}

function LegCard({
  label,
  dotColor,
  stake,
  odds,
  c,
}: {
  label: string;
  dotColor: string;
  stake: string;
  odds: string;
  c: ThemeColors;
}) {
  return (
    <View style={[styles.legCard, { backgroundColor: c.card, borderColor: c.border }]}>
      <View style={styles.legHead}>
        <View style={[styles.legDot, { backgroundColor: dotColor }]} />
        <ThemedText style={[styles.legLabel, { color: c.muted }]}>{label}</ThemedText>
      </View>
      <Mono weight="bold" style={[styles.legStake, { color: c.text }]}>
        ${stake}
      </Mono>
      <ThemedText style={[styles.legOdds, { color: c.faint }]}>
        @ <Mono style={{ color: c.faint }}>{odds}</Mono>
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingHorizontal: 20, gap: 14 },
  headerBlock: { marginBottom: 2 },
  subtitle: { fontSize: 13, fontFamily: Sans.medium, marginTop: 4 },
  statusCard: { borderRadius: 20, padding: 20, alignItems: 'center', gap: 4 },
  statusLabel: { fontSize: 12, fontFamily: Sans.bold, letterSpacing: 0.4 },
  profit: { fontSize: 44, letterSpacing: -1, lineHeight: 50 },
  statusMeta: { flexDirection: 'row', gap: 16, marginTop: 2 },
  metaItem: { fontSize: 13, fontFamily: Sans.medium },
  inputsCard: { borderWidth: 1, borderRadius: 18, padding: 16, gap: 16 },
  inputLabel: { fontSize: 13, fontFamily: Sans.semibold, marginBottom: 8 },
  stepperRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  stepperValue: { flex: 1, alignItems: 'center' },
  bankValue: { fontSize: 24 },
  stepBtn: {
    width: 34,
    height: 40,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepBtnBig: {
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepBtnText: { fontSize: 22, fontFamily: Sans.semibold, lineHeight: 26 },
  oddsRow: { flexDirection: 'row', gap: 12 },
  oddsCol: { flex: 1 },
  oddsStepper: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  oddsValue: { flex: 1, textAlign: 'center', fontSize: 20 },
  sectionTitle: { fontSize: 15, fontFamily: Sans.bold, marginTop: 6 },
  splitBar: { flexDirection: 'row', height: 12, borderRadius: 999, overflow: 'hidden' },
  legs: { flexDirection: 'row', gap: 12 },
  legCard: { flex: 1, borderWidth: 1, borderRadius: 16, padding: 14 },
  legHead: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 },
  legDot: { width: 9, height: 9, borderRadius: 3 },
  legLabel: { fontSize: 12, fontFamily: Sans.bold },
  legStake: { fontSize: 24 },
  legOdds: { fontSize: 12, fontFamily: Sans.medium, marginTop: 2 },
});
