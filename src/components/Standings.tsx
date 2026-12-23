import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import { IconButton } from './Buttons';
import { getStandings } from '../lib/game';
import { colors, deckPalette, fonts, radii, spacing, typography } from '../theme';
import type { Game } from '../types';

function describeRounds(rounds: number) {
  if (rounds === 0) return 'Todavía no juega';
  return rounds === 1 ? '1 ronda' : `${rounds} rondas`;
}

export function Standings({
  game,
  highlight,
  onRemove,
}: {
  game: Game;
  highlight?: string;
  onRemove?: (name: string) => void;
}) {
  return (
    <View style={styles.list}>
      {getStandings(game).map((standing, index) => {
        const isLeader = standing.position === 1 && standing.points > 0;
        return (
          <View key={standing.name} style={[styles.row, index > 0 && styles.divider, standing.name === highlight && styles.highlight]}>
            <View style={[styles.position, isLeader && styles.leader]}>
              <Text style={styles.positionText}>{standing.rounds ? standing.position : '–'}</Text>
            </View>
            <View style={styles.copy}>
              <Text numberOfLines={1} style={styles.name}>{standing.name}</Text>
              <Text style={styles.rounds}>{describeRounds(standing.rounds)}</Text>
            </View>
            <Text accessibilityLabel={`${standing.points} puntos`} style={styles.points}>{standing.points}</Text>
            {onRemove ? (
              <View style={styles.remove}>
                <IconButton
                  label={`Quitar a ${standing.name}`}
                  icon={<Ionicons color={colors.muted} name="close" size={20} />}
                  onPress={() => onRemove(standing.name)}
                />
              </View>
            ) : null}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { backgroundColor: colors.paper, borderRadius: radii.card, overflow: 'hidden' },
  row: { minHeight: 64, flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.lg, paddingVertical: spacing.sm },
  divider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.line },
  highlight: { backgroundColor: colors.correctSoft },
  position: { width: 34, height: 34, borderRadius: radii.sm, alignItems: 'center', justifyContent: 'center', marginRight: spacing.md },
  leader: { backgroundColor: deckPalette.marigold.color },
  positionText: { fontFamily: fonts.black, fontSize: 18, lineHeight: 22, color: colors.ink },
  copy: { flex: 1 },
  name: { ...typography.bodyStrong, color: colors.ink },
  rounds: { ...typography.small, color: colors.muted },
  points: { fontFamily: fonts.black, fontSize: 30, lineHeight: 34, letterSpacing: -0.8, color: colors.ink, fontVariant: ['tabular-nums'], marginLeft: spacing.md },
  remove: { marginLeft: spacing.xs, marginRight: -spacing.md },
});
