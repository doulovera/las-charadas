import type { PropsWithChildren, ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, fonts, radii, spacing, typography } from '../theme';

type ButtonProps = PropsWithChildren<{
  onPress: () => void;
  /** `light` is the main button on a deck color. */
  variant?: 'primary' | 'light' | 'outline' | 'ghost';
  disabled?: boolean;
  /** Text color of an outline or ghost button on a deck color. */
  color?: string;
  icon?: ReactNode;
  accessibilityHint?: string;
}>;

export function Button({
  children,
  onPress,
  variant = 'primary',
  disabled = false,
  color = colors.ink,
  icon,
  accessibilityHint,
}: ButtonProps) {
  const isSolid = variant === 'primary' || variant === 'light';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityHint={accessibilityHint}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        styles[variant],
        pressed && !disabled && (isSolid ? styles.pressedSolid : styles.pressedClear),
        disabled && styles.disabled,
      ]}
    >
      {icon ? <View style={styles.icon}>{icon}</View> : null}
      <Text maxFontSizeMultiplier={1.4} style={[styles.label, { color: isSolid ? (variant === 'primary' ? colors.white : colors.ink) : color }]}>{children}</Text>
    </Pressable>
  );
}

/** Quiet underlined action, for what nobody has to do. */
export function LinkButton({
  children,
  onPress,
  color = colors.ink,
  accessibilityLabel,
}: PropsWithChildren<{ onPress: () => void; color?: string; accessibilityLabel?: string }>) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={({ pressed }) => [styles.link, pressed && styles.pressedClear]}
    >
      <Text maxFontSizeMultiplier={1.5} style={[styles.linkLabel, { color }]}>{children}</Text>
    </Pressable>
  );
}

export function IconButton({
  label,
  icon,
  onPress,
}: {
  label: string;
  icon: ReactNode;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={10}
      onPress={onPress}
      style={({ pressed }) => [styles.iconButton, pressed && styles.pressedLight]}
    >
      {icon}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 56,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radii.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  primary: { backgroundColor: colors.ink },
  light: { backgroundColor: colors.paper },
  outline: { borderWidth: 2, borderColor: colors.ink },
  ghost: {},
  label: { fontFamily: fonts.extraBold, fontSize: 19, lineHeight: 24, letterSpacing: -0.3, textAlign: 'center', flexShrink: 1 },
  link: { minHeight: 44, justifyContent: 'center' },
  linkLabel: { ...typography.bodyStrong, textDecorationLine: 'underline' },
  icon: { marginRight: spacing.sm },
  pressedSolid: { opacity: 0.82 },
  pressedClear: { opacity: 0.55 },
  pressedLight: { backgroundColor: colors.lineSoft },
  disabled: { opacity: 0.4 },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
