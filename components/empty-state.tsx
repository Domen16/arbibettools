import { StyleSheet, View } from 'react-native';

import { Sans } from '@/constants/fonts';
import { AppIcon, type AppIconName } from '@/components/icon';
import { ThemedText } from '@/components/themed-text';
import { useColors } from '@/hooks/use-colors';

type Props = {
  icon?: AppIconName;
  title: string;
  message?: string;
  tone?: 'default' | 'error';
};

export function EmptyState({ icon = 'inbox', title, message, tone = 'default' }: Props) {
  const c = useColors();
  const color = tone === 'error' ? c.negative : c.faint;

  return (
    <View style={styles.wrap}>
      <AppIcon name={icon} size={42} color={color} />
      <ThemedText type="defaultSemiBold" style={styles.title}>
        {title}
      </ThemedText>
      {message ? <ThemedText style={[styles.message, { color: c.muted }]}>{message}</ThemedText> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', justifyContent: 'center', paddingVertical: 64, paddingHorizontal: 32, gap: 10 },
  title: { textAlign: 'center' },
  message: { textAlign: 'center', fontSize: 14, lineHeight: 20, fontFamily: Sans.regular },
});
