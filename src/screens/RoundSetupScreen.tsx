import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Button } from '../components/Buttons';
import { DeckCard } from '../components/Cards';
import { PlayerInput } from '../components/PlayerInput';
import { Page, ScreenHeader } from '../components/Screen';
import { findPlayer, getNextPlayer } from '../lib/game';
import { colors, fonts, radii, spacing, typography } from '../theme';
import type { Game, ResolvedDeck, RoundConfig } from '../types';

const DURATIONS = [30, 60, 90];

export function RoundSetupScreen({
  deck,
  game,
  initialDuration,
  initialPlayerName,
  onAddPlayer,
  onBack,
  onPlay,
  onTutorial,
}: {
  deck: ResolvedDeck;
  game: Game;
  initialDuration: number;
  /** Defaults to whoever's turn it is. An empty string means nobody. */
  initialPlayerName?: string;
  onAddPlayer: (name: string) => void;
  onBack: () => void;
  onPlay: (config: RoundConfig) => void;
  onTutorial: (config: RoundConfig) => void;
}) {
  const [duration, setDuration] = useState(initialDuration);
  const [playerName, setPlayerName] = useState(() => initialPlayerName ?? getNextPlayer(game) ?? '');
  const [draft, setDraft] = useState('');

  const addDraft = () => {
    const name = draft.trim();
    if (!name) return playerName;
    const player = findPlayer(game, name) ?? name;
    onAddPlayer(player);
    setPlayerName(player);
    setDraft('');
    return player;
  };

  const config = (): RoundConfig => ({ deck, duration, playerName: addDraft() });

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
      {deck.silent ? (
        <View style={styles.silentRule}>
          <Ionicons color={colors.ink} name="volume-mute" size={24} />
          <Text style={styles.silentText}>El grupo actúa sin hablar ni hacer sonidos.</Text>
        </View>
      ) : null}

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
        {game.players.length ? (
          <View accessibilityRole="radiogroup" style={styles.players}>
            {game.players.map((player) => {
              const active = !draft.trim() && player === playerName;
              return (
                <Pressable
                  key={player}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: active }}
                  onPress={() => {
                    setDraft('');
                    setPlayerName(active ? '' : player);
                  }}
                  style={({ pressed }) => [styles.player, active && styles.durationActive, pressed && !active && styles.pressed]}
                >
                  <Text style={[styles.playerLabel, active && styles.durationTextActive]}>{player}</Text>
                </Pressable>
              );
            })}
          </View>
        ) : null}
        <PlayerInput value={draft} onChange={setDraft} onAdd={addDraft} />
        <Text style={styles.help}>Opcional. Los puntos se suman al marcador.</Text>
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
  players: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.sm },
  player: { minHeight: 48, justifyContent: 'center', paddingHorizontal: spacing.lg, borderRadius: radii.md, borderWidth: 2, borderColor: colors.line },
  playerLabel: { ...typography.bodyStrong, color: colors.ink },
  silentRule: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginTop: spacing.lg },
  silentText: { ...typography.bodyStrong, flex: 1, color: colors.ink },
  help: { ...typography.small, color: colors.muted, marginTop: spacing.sm },
});
