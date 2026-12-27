import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { colors, fonts, radii, spacing, typography } from '../theme';

export function PlayerInput({
  value,
  action,
  placeholder = 'Nombre',
  autoFocus = false,
  onChange,
  onSubmit,
}: {
  value: string;
  action: string;
  placeholder?: string;
  autoFocus?: boolean;
  onChange: (value: string) => void;
  onSubmit: () => void;
}) {
  const canSubmit = value.trim().length > 0;
  return (
    <View style={styles.wrap}>
      <TextInput
        accessibilityLabel="Nombre de la persona o equipo"
        autoCapitalize="words"
        autoCorrect={false}
        autoFocus={autoFocus}
        maxFontSizeMultiplier={1.4}
        maxLength={24}
        onChangeText={onChange}
        onSubmitEditing={onSubmit}
        placeholder={placeholder}
        placeholderTextColor={colors.muted}
        returnKeyType="done"
        style={styles.input}
        // The return key adds the name and keeps the keyboard up for the next one.
        submitBehavior={canSubmit ? 'submit' : 'blurAndSubmit'}
        value={value}
      />
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled: !canSubmit }}
        disabled={!canSubmit}
        onPress={onSubmit}
        style={({ pressed }) => [styles.submit, !canSubmit && styles.submitDisabled, pressed && styles.pressed]}
      >
        <Text maxFontSizeMultiplier={1.4} style={styles.submitLabel}>{action}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', gap: spacing.sm },
  input: {
    flex: 1,
    minWidth: 0,
    minHeight: 56,
    paddingHorizontal: spacing.md,
    borderRadius: radii.md,
    borderWidth: 2,
    borderColor: colors.ink,
    backgroundColor: colors.paper,
    color: colors.ink,
    fontFamily: fonts.bold,
    fontSize: 19,
  },
  submit: { minHeight: 56, justifyContent: 'center', paddingHorizontal: spacing.lg, borderRadius: radii.md, backgroundColor: colors.ink },
  submitDisabled: { opacity: 0.45 },
  submitLabel: { ...typography.bodyStrong, fontFamily: fonts.extraBold, color: colors.white },
  pressed: { opacity: 0.82 },
});
