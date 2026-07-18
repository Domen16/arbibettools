/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

import { Platform } from 'react-native';

// ArbiBet Tools brand: crimson (from the ArbiBet Mobile design).
export const Brand = {
  red: '#EE2B4E',
  redBright: '#FF4E67',
  redDeep: '#C20E3A',
};

const tintColorLight = Brand.red;
const tintColorDark = Brand.redBright;

export const Colors = {
  light: {
    text: '#0E1116',
    background: '#F4F5F7',
    tint: tintColorLight,
    icon: '#6C727E',
    tabIconDefault: '#9AA0AA',
    tabIconSelected: tintColorLight,
    // Semantic tokens used across ArbiBet screens.
    card: '#FFFFFF',
    cardAlt: '#FAFBFC',
    border: '#ECEEF1',
    hairline: '#F1F2F4',
    muted: '#6C727E',
    faint: '#9AA0AA',
    positive: '#0B9E5B',
    positiveBg: '#E8F7EF',
    positiveBorder: '#CDEBDC',
    negative: '#DC2743',
    warning: '#B4791A',
    warningBg: '#FDF3E7',
    warningBorder: '#F5E2C4',
    warningText: '#8A5E13',
    live: '#EE2B4E',
    accent: tintColorLight,
    accentSoft: '#FDE7EC',
    surfaceMuted: '#F1F2F4',
  },
  dark: {
    text: '#EEF1F5',
    background: '#0C0E12',
    tint: tintColorDark,
    icon: '#8A909C',
    tabIconDefault: '#6A6F7A',
    tabIconSelected: tintColorDark,
    card: '#15181E',
    cardAlt: '#181B22',
    border: '#23262D',
    hairline: '#23262D',
    muted: '#8A909C',
    faint: '#6A6F7A',
    positive: '#2FCB7C',
    positiveBg: '#12271D',
    positiveBorder: '#1E3A2B',
    negative: '#FF6B82',
    warning: '#E0A53A',
    warningBg: '#241C0E',
    warningBorder: '#3A2E12',
    warningText: '#E0A53A',
    live: '#FF4E67',
    accent: tintColorDark,
    accentSoft: '#331319',
    surfaceMuted: '#20242B',
  },
};

export type ThemeColors = (typeof Colors)['light'];

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});
