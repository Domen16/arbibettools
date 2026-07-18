import { Colors, type ThemeColors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

/** Current theme's color tokens plus the scheme name. */
export function useColors(): ThemeColors & { scheme: 'light' | 'dark' } {
  const scheme = useColorScheme() ?? 'light';
  return { ...Colors[scheme], scheme };
}
