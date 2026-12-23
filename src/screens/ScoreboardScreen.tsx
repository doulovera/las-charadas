import { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';

import { Button } from '../components/Buttons';
import { PlayerInput } from '../components/PlayerInput';
import { Page, ScreenHeader } from '../components/Screen';
import { Standings } from '../components/Standings';
import { describeLeader, getStandings } from '../lib/game';
import { colors, radii, spacing, typography } from '../theme';
import type { GamesState } from '../types';

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('es', { day: 'numeric', month: 'long' });
}

export function ScoreboardScreen({
  games,
  onBack,
  onAddPlayer,
  onRemovePlayer,
  onNewGame,
}: {
  games: GamesState;
  onBack: () => void;
  onAddPlayer: (name: string) => void;
  onRemovePlayer: (name: string) => void;
  onNewGame: (keepPlayers: boolean) => void;
}) {
  const [draft, setDraft] = useState('');
  const { current, past } = games;

  const addDraft = () => {
    onAddPlayer(draft);
    setDraft('');
  };

  const confirmRemove = (name: string) => {
    if (!current.rounds.some((round) => round.playerName === name)) {
      onRemovePlayer(name);
      return;
    }
    Alert.alert(`¿Quitar a ${name}?`, 'También se borrarán sus puntos de esta partida.', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Quitar', style: 'destructive', onPress: () => onRemovePlayer(name) },
    ]);
  };

  const confirmNewGame = () => {
    Alert.alert('¿Empezar otra partida?', 'El marcador actual se guardará en partidas anteriores.', [
      { text: 'Con los mismos jugadores', onPress: () => onNewGame(true) },
      { text: 'Con otros jugadores', onPress: () => onNewGame(false) },
      { text: 'Cancelar', style: 'cancel' },
    ]);
  };

  return (
    <Page bottom={current.rounds.length ? <Button onPress={confirmNewGame}>Nueva partida</Button> : undefined}>
      <ScreenHeader title="Marcador" onBack={onBack} />
      <Text accessibilityRole="header" style={styles.title}>
        {current.rounds.length ? describeLeader(current) : '¿Quiénes juegan?'}
      </Text>
      <Text style={styles.subtitle}>
        {current.rounds.length
          ? 'Cada acierto suma un punto.'
          : 'Agrega personas o equipos. Los puntos de cada ronda se suman aquí.'}
      </Text>

      {current.players.length ? (
        <View style={styles.standings}><Standings game={current} onRemove={confirmRemove} /></View>
      ) : null}
      <PlayerInput value={draft} onChange={setDraft} onAdd={addDraft} />

      {past.length ? (
        <>
          <Text accessibilityRole="header" style={styles.pastHeading}>Partidas anteriores</Text>
          <View style={styles.pastList}>
            {past.map((game, index) => (
              <View key={game.id} style={[styles.pastGame, index > 0 && styles.pastDivider]}>
                <Text style={styles.pastWinner}>{describeLeader(game, true)}</Text>
                <Text style={styles.pastText}>
                  {getStandings(game).map((standing) => `${standing.name} ${standing.points}`).join(', ')}
                </Text>
                <Text style={styles.pastText}>{formatDate(game.startedAt)}</Text>
              </View>
            ))}
          </View>
        </>
      ) : null}
    </Page>
  );
}

const styles = StyleSheet.create({
  title: { ...typography.title, color: colors.ink },
  subtitle: { ...typography.body, color: colors.ink, marginTop: spacing.sm, marginBottom: spacing.xl },
  standings: { marginBottom: spacing.sm },
  pastHeading: { ...typography.heading, color: colors.ink, marginTop: spacing.xxl, marginBottom: spacing.md },
  pastList: { backgroundColor: colors.paper, borderRadius: radii.card, overflow: 'hidden' },
  pastGame: { paddingHorizontal: spacing.lg, paddingVertical: spacing.md },
  pastDivider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.line },
  pastWinner: { ...typography.bodyStrong, color: colors.ink },
  pastText: { ...typography.small, color: colors.muted },
});
