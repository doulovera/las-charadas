import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import { Button, IconButton, LinkButton } from '../components/Buttons';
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
  onDelete,
  onDeleteAll,
  onEndGame,
  onResume,
}: {
  games: GamesState;
  onBack: () => void;
  onDelete: (gameId: string) => void;
  onDeleteAll: () => void;
  onEndGame: () => void;
  onResume: () => void;
}) {
  const { current, past } = games;
  const isPlaying = current.players.length > 0;

  return (
    <Page>
      <ScreenHeader title="Marcador" onBack={onBack} />
      {isPlaying ? (
        <View style={styles.current}>
          <Text accessibilityRole="header" maxFontSizeMultiplier={1.4} style={styles.title}>{describeLeader(current)}</Text>
          <Standings game={current} />
          <Button onPress={onEndGame}>Terminar partida</Button>
        </View>
      ) : null}

      {past.length ? (
        <>
          <View style={styles.pastHeader}>
            <Text accessibilityRole="header" style={styles.pastTitle}>Partidas anteriores</Text>
            <LinkButton onPress={onDeleteAll}>Borrar todas</LinkButton>
          </View>
          <View style={styles.pastList}>
            {past.map((game, index) => (
              <View key={game.id} style={[styles.pastGame, index > 0 && styles.pastDivider]}>
                <View style={styles.pastCopy}>
                  <Text style={styles.pastWinner}>{describeLeader(game, true)}</Text>
                  <Text style={styles.pastText}>
                    {getStandings(game).map((standing) => `${standing.name} ${standing.points}`).join(', ')}
                  </Text>
                  <Text style={styles.pastText}>{formatDate(game.startedAt)}</Text>
                  {index === 0 && !isPlaying ? <LinkButton onPress={onResume}>Seguir esta partida</LinkButton> : null}
                </View>
                <IconButton
                  icon={<Ionicons color={colors.ink} name="close" size={22} />}
                  label={`Borrar la partida del ${formatDate(game.startedAt)}: ${describeLeader(game, true)}`}
                  onPress={() => onDelete(game.id)}
                />
              </View>
            ))}
          </View>
        </>
      ) : isPlaying ? null : (
        <Text style={styles.empty}>No queda ninguna partida guardada.</Text>
      )}
    </Page>
  );
}

const styles = StyleSheet.create({
  current: { gap: spacing.lg, marginBottom: spacing.xxl },
  title: { ...typography.display, fontSize: 42, color: colors.ink },
  pastHeader: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', columnGap: spacing.md, marginBottom: spacing.sm },
  pastTitle: { ...typography.heading, color: colors.ink },
  pastList: { backgroundColor: colors.paper, borderRadius: radii.card, overflow: 'hidden' },
  pastGame: { flexDirection: 'row', alignItems: 'flex-start', paddingLeft: spacing.lg, paddingRight: spacing.xs, paddingVertical: spacing.md },
  pastDivider: { borderTopWidth: 2, borderTopColor: colors.table },
  pastCopy: { flex: 1 },
  pastWinner: { ...typography.heading, color: colors.ink },
  pastText: { fontFamily: typography.body.fontFamily, fontSize: 16, lineHeight: 23, color: colors.muted },
  empty: { ...typography.body, fontSize: 19, color: colors.ink },
});
