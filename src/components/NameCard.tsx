import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Button } from './Buttons';
import { PlayerInput } from './PlayerInput';
import { colors, fonts, radii, spacing } from '../theme';

/** Asks for one name, in place: an existing player with a tap or a new one in the field. */
export function NameCard({
  title,
  players = [],
  action,
  flat = false,
  onName,
  onCancel,
}: {
  title: string;
  players?: string[];
  action: string;
  /** On a surface that is already white and has its own margins. */
  flat?: boolean;
  onName: (name: string) => void;
  onCancel: () => void;
}) {
  const [draft, setDraft] = useState('');
  return (
    <View style={[styles.card, flat && styles.flat]}>
      <Text accessibilityRole="header" style={styles.title}>{title}</Text>
      {players.length ? (
        <View style={styles.chips}>
          {players.map((player) => (
            <Pressable
              key={player}
              accessibilityRole="button"
              onPress={() => onName(player)}
              style={({ pressed }) => [styles.chip, pressed && styles.pressed]}
            >
              <Text style={styles.chipLabel}>{player}</Text>
            </Pressable>
          ))}
        </View>
      ) : null}
      <PlayerInput
        action={action}
        autoFocus={!players.length}
        placeholder={players.length ? 'Otro nombre' : 'Nombre'}
        value={draft}
        onChange={setDraft}
        onSubmit={() => {
          if (draft.trim()) onName(draft);
        }}
      />
      <Button variant="ghost" onPress={onCancel}>Ahora no</Button>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.md, padding: spacing.lg, paddingBottom: spacing.xs, borderRadius: radii.card, backgroundColor: colors.paper },
  flat: { padding: 0, paddingBottom: 0 },
  title: { fontFamily: fonts.black, fontSize: 22, lineHeight: 26, letterSpacing: -0.6, color: colors.ink },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: { minHeight: 48, maxWidth: '100%', justifyContent: 'center', paddingHorizontal: spacing.lg, paddingVertical: spacing.sm, borderRadius: radii.md, backgroundColor: colors.table },
  chipLabel: { fontFamily: fonts.extraBold, fontSize: 18, lineHeight: 23, color: colors.ink },
  pressed: { backgroundColor: colors.line },
});
