import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, fonts, spacing } from '../theme';

export const START_BAND_HEIGHT = 76;
export const ROUND_BAND_HEIGHT = 56;

/** What each tilt means, on the edge it points to. Also the button for it wherever `onPress` is given. */
export function GestureBand({
  gesture,
  silent = false,
  height,
  done = false,
  dimmed = false,
  onPress,
}: {
  gesture: 'up' | 'down';
  silent?: boolean;
  height: number;
  /** Practiced already. */
  done?: boolean;
  dimmed?: boolean;
  onPress?: () => void;
}) {
  const insets = useSafeAreaInsets();
  const isUp = gesture === 'up';
  // The mime deck is already ink, so its lower band is white.
  const background = isUp ? colors.correct : silent ? colors.paper : colors.ink;
  const color = !isUp && silent ? colors.ink : colors.white;
  const label = isUp ? 'Arriba: la adiviné' : 'Abajo: paso';
  const isLarge = height > ROUND_BAND_HEIGHT;
  return (
    <Pressable
      accessible
      accessibilityLabel={done ? `${label}. Listo` : label}
      accessibilityRole={onPress ? 'button' : 'text'}
      disabled={!onPress}
      onPress={onPress}
      style={({ pressed }) => [
        styles.band,
        {
          minHeight: height + (isUp ? insets.top : insets.bottom),
          paddingTop: isUp ? insets.top : 0,
          paddingBottom: isUp ? 0 : insets.bottom,
          backgroundColor: background,
        },
        dimmed && styles.dimmed,
        pressed && styles.pressed,
      ]}
    >
      <Ionicons color={color} name={done ? 'checkmark' : isUp ? 'arrow-up' : 'arrow-down'} size={isLarge ? 34 : 28} />
      <Text maxFontSizeMultiplier={1.3} style={[styles.label, isLarge && styles.labelLarge, { color }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  band: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.md },
  dimmed: { opacity: 0.35 },
  pressed: { opacity: 0.8 },
  label: { fontFamily: fonts.extraBold, fontSize: 21, lineHeight: 26, letterSpacing: -0.4 },
  labelLarge: { fontSize: 26, lineHeight: 32, letterSpacing: -0.5 },
});
