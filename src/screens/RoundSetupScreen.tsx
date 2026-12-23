import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Button } from '../components/Buttons';
import { DeckCard } from '../components/Cards';
import { Page, ScreenHeader } from '../components/Screen';
import { colors, fonts, radii, spacing, typography } from '../theme';
import type { ResolvedDeck, RoundConfig } from '../types';

const DURATIONS = [30, 60, 90];

export function RoundSetupScreen({
  deck,
  onBack,
  onPlay,
  onTutorial,
}: {
  deck: ResolvedDeck;
  onBack: () => void;
  onPlay: (config: RoundConfig) => void;
  onTutorial: (config: RoundConfig) => void;
}) {
  const [duration, setDuration] = useState(60);
  const [playerName, setPlayerName] = useState('');
  const config = (): RoundConfig => ({ deck, duration, playerName: playerName.trim() });

  return (
    <Page
      bottom={
        <>
          <Button onPress={() => onPlay(config())}>Jugar</Button>
          <Button variant="ghost" onPress={() => onTutorial(config())}>Ver cómo se juega</Button>
        </>
      }
    >
      <ScreenHeader title="Preparar ronda" onBack={onBack} />
      <DeckCard compact deck={deck} />

      <View style={styles.section}>
        <Text style={styles.label}>Duración</Text>
        <View accessibilityRole="radiogroup" style={styles.durations}>
          {DURATIONS.map((value) => {
            const active = value === duration;
            return (
              <Pressable
                key={value}
                accessibilityRole="radio"
                accessibilityLabel={`${value} segundos`}
                accessibilityState={{ checked: active }}
                onPress={() => setDuration(value)}
                style={({ pressed }) => [styles.duration, active && styles.durationActive, pressed && !active && styles.pressed]}
              >
                <Text style={[styles.durationNumber, active && styles.durationTextActive]}>{value}</Text>
                <Text style={[styles.durationUnit, active && styles.durationTextActive]}>segundos</Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.label}>¿Quién adivina?</Text>
        <TextInput
          accessibilityLabel="Nombre de la persona o equipo"
          autoCorrect={false}
          clearButtonMode="while-editing"
          maxLength={24}
          onChangeText={setPlayerName}
          placeholder="Una persona o un equipo"
          placeholderTextColor="#8A90A3"
          returnKeyType="done"
          style={styles.input}
          value={playerName}
        />
        <Text style={styles.help}>Opcional. Aparece en el resultado de la ronda.</Text>
      </View>
    </Page>
  );
}

const styles = StyleSheet.create({
  section: { marginTop: spacing.xxl },
  label: { ...typography.heading, color: colors.ink, marginBottom: spacing.md },
  durations: { flexDirection: 'row', gap: spacing.sm },
  duration: {
    flex: 1,
    minHeight: 84,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.md,
    borderWidth: 2,
    borderColor: colors.line,
  },
  durationActive: { backgroundColor: colors.ink, borderColor: colors.ink },
  pressed: { backgroundColor: colors.lineSoft },
  durationNumber: { fontFamily: fonts.black, fontSize: 30, lineHeight: 34, letterSpacing: -0.8, color: colors.ink, fontVariant: ['tabular-nums'] },
  durationUnit: { ...typography.label, color: colors.muted },
  durationTextActive: { color: colors.white },
  input: {
    ...typography.body,
    minHeight: 56,
    paddingHorizontal: spacing.lg,
    borderRadius: radii.md,
    backgroundColor: colors.paper,
    color: colors.ink,
  },
  help: { ...typography.small, color: colors.muted, marginTop: spacing.sm },
});
