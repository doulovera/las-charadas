import type { PropsWithChildren, ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, fonts, radii, spacing } from '../theme';

type ButtonProps = PropsWithChildren<{
  onPress: () => void;
  variant?: 'primary' | 'outline' | 'ghost';
  disabled?: boolean;
  icon?: ReactNode;
  accessibilityHint?: string;
}>;

export function Button({
  children,
  onPress,
  variant = 'primary',
  disabled = false,
  icon,
  accessibilityHint,
}: ButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityHint={accessibilityHint}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        styles[variant],
        pressed && !disabled && (variant === 'primary' ? styles.pressedSolid : styles.pressedLight),
        disabled && styles.disabled,
      ]}
    >
      {icon ? <View style={styles.icon}>{icon}</View> : null}
      <Text style={[styles.label, variant === 'primary' ? styles.lightLabel : styles.darkLabel]}>{children}</Text>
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
    paddingHorizontal: spacing.xl,
    borderRadius: radii.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  primary: { backgroundColor: colors.ink },
  outline: { borderWidth: 2, borderColor: colors.ink },
  ghost: {},
  label: { fontFamily: fonts.extraBold, fontSize: 17, lineHeight: 22 },
  lightLabel: { color: colors.white },
  darkLabel: { color: colors.ink },
  icon: { marginRight: spacing.sm },
  pressedSolid: { opacity: 0.82 },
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
