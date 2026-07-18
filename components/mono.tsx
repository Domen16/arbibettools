import { Text, type TextProps, type TextStyle } from 'react-native';

import { Mono as MonoFonts } from '@/constants/fonts';

type Weight = 'regular' | 'medium' | 'semibold' | 'bold';

/** Monospace text with tabular numerals — for odds, money and percentages. */
export function Mono({
  weight = 'medium',
  style,
  ...rest
}: TextProps & { weight?: Weight }) {
  return (
    <Text
      style={[{ fontFamily: MonoFonts[weight], fontVariant: ['tabular-nums'] } as TextStyle, style]}
      {...rest}
    />
  );
}
