import { useEffect, useRef } from 'react';
import { Animated, type ViewStyle } from 'react-native';

/** A softly pulsing dot, matching the design's `abpulse` keyframe. */
export function PulseDot({
  color,
  size = 7,
  style,
}: {
  color: string;
  size?: number;
  style?: ViewStyle;
}) {
  const opacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 0.35, duration: 800, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 1, duration: 800, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [opacity]);

  return (
    <Animated.View
      style={[
        { width: size, height: size, borderRadius: 999, backgroundColor: color, opacity },
        style,
      ]}
    />
  );
}
