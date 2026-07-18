/**
 * Thin wrapper over MaterialIcons that works on iOS, Android and web.
 * Used across ArbiBet screens so we can reference any Material icon by name
 * without maintaining an SF Symbol mapping table.
 */
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import type { ComponentProps } from 'react';
import type { OpaqueColorValue, StyleProp, TextStyle } from 'react-native';

export type AppIconName = ComponentProps<typeof MaterialIcons>['name'];

export function AppIcon({
  name,
  size = 24,
  color,
  style,
}: {
  name: AppIconName;
  size?: number;
  color: string | OpaqueColorValue;
  style?: StyleProp<TextStyle>;
}) {
  return <MaterialIcons name={name} size={size} color={color} style={style} />;
}
