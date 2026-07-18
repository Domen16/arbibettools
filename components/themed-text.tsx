import { StyleSheet, Text, type TextProps } from 'react-native';

import { Sans } from '@/constants/fonts';
import { useThemeColor } from '@/hooks/use-theme-color';

export type ThemedTextProps = TextProps & {
  lightColor?: string;
  darkColor?: string;
  type?: 'default' | 'title' | 'defaultSemiBold' | 'subtitle' | 'link';
};

export function ThemedText({
  style,
  lightColor,
  darkColor,
  type = 'default',
  ...rest
}: ThemedTextProps) {
  const color = useThemeColor({ light: lightColor, dark: darkColor }, 'text');

  return (
    <Text
      style={[
        { color },
        type === 'default' ? styles.default : undefined,
        type === 'title' ? styles.title : undefined,
        type === 'defaultSemiBold' ? styles.defaultSemiBold : undefined,
        type === 'subtitle' ? styles.subtitle : undefined,
        type === 'link' ? styles.link : undefined,
        style,
      ]}
      {...rest}
    />
  );
}

const styles = StyleSheet.create({
  default: {
    fontSize: 15,
    lineHeight: 22,
    fontFamily: Sans.regular,
  },
  defaultSemiBold: {
    fontSize: 15,
    lineHeight: 22,
    fontFamily: Sans.bold,
  },
  title: {
    fontSize: 30,
    lineHeight: 34,
    fontFamily: Sans.extrabold,
    letterSpacing: -0.8,
  },
  subtitle: {
    fontSize: 15,
    fontFamily: Sans.bold,
  },
  link: {
    lineHeight: 30,
    fontSize: 16,
    fontFamily: Sans.semibold,
    color: '#EE2B4E',
  },
});
