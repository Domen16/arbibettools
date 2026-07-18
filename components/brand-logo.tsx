/**
 * ArbiBet Tools logo mark. Renders the generated app-icon PNG (crimson badge +
 * rising-odds arrow) so there's no native SVG dependency. Regenerate the source
 * art with `node scripts/gen-icons.mjs`.
 */
import { Image } from 'expo-image';

export function BrandLogo({ size = 40 }: { size?: number }) {
  return (
    <Image
      source={require('@/assets/images/icon.png')}
      style={{ width: size, height: size }}
      contentFit="contain"
      accessibilityLabel="ArbiBet Tools logo"
    />
  );
}
