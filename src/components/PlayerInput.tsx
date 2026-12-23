import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { colors, radii, spacing, typography } from '../theme';

export function PlayerInput({
  value,
  onChange,
  onAdd,
}: {
  value: string;
  onChange: (value: string) => void;
  onAdd: () => void;
}) {
  const canAdd = value.trim().length > 0;
  return (
    <View style={styles.wrap}>
      <TextInput
        accessibilityLabel="Nombre de la persona o equipo"
        autoCorrect={false}
        maxLength={24}
        onChangeText={onChange}
        onSubmitEditing={onAdd}
        placeholder="Agregar persona o equipo"
        placeholderTextColor="#8A90A3"
        returnKeyType="done"
        style={styles.input}
        submitBehavior={canAdd ? 'submit' : 'blurAndSubmit'}
        value={value}
      />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Agregar"
        accessibilityState={{ disabled: !canAdd }}
        disabled={!canAdd}
        hitSlop={6}
        onPress={onAdd}
        style={({ pressed }) => [styles.add, !canAdd && styles.addDisabled, pressed && styles.pressed]}
      >
        <Ionicons color={colors.white} name="add" size={24} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { minHeight: 56, flexDirection: 'row', alignItems: 'center', paddingRight: spacing.sm, borderRadius: radii.md, backgroundColor: colors.paper },
  input: { ...typography.body, flex: 1, minHeight: 56, paddingHorizontal: spacing.lg, color: colors.ink },
  add: { width: 40, height: 40, borderRadius: radii.sm, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.ink },
  addDisabled: { opacity: 0.25 },
  pressed: { opacity: 0.82 },
});
