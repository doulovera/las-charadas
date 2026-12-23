import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { IconButton } from '../components/Buttons';
import { DeckCard } from '../components/Cards';
import { Page } from '../components/Screen';
import { getRegion } from '../data/regions';
import { describeLeader } from '../lib/game';
import { colors, fonts, radii, spacing, typography } from '../theme';
import type { Game, RegionCode, ResolvedDeck } from '../types';

export function HomeScreen({
  regionCode,
  decks,
  game,
  onOpenScoreboard,
  onSelectDeck,
  onOpenSettings,
}: {
  regionCode: RegionCode;
  decks: ResolvedDeck[];
  game: Game;
  onOpenScoreboard: () => void;
  onSelectDeck: (deck: ResolvedDeck) => void;
  onOpenSettings: () => void;
}) {
  const region = getRegion(regionCode);

  return (
    <Page>
      <View style={styles.topBar}>
        <Text style={styles.wordmark}>Las Charadas</Text>
        <IconButton label="Ajustes" icon={<Ionicons color={colors.ink} name="settings-outline" size={24} />} onPress={onOpenSettings} />
      </View>

      <Text accessibilityRole="header" style={styles.title}>Elige un mazo</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Palabras de ${region.name}. Cambiar país.`}
        hitSlop={8}
        onPress={onOpenSettings}
        style={({ pressed }) => [styles.region, pressed && styles.pressed]}
      >
        <Text style={styles.regionText}>
          {region.flag}  {regionCode === 'GENERAL' ? 'Español general' : `Palabras de ${region.name}`}
        </Text>
        <Text style={styles.regionAction}>Cambiar</Text>
      </Pressable>

      <Pressable
        accessibilityRole="button"
        accessibilityHint="Abre el marcador"
        onPress={onOpenScoreboard}
        style={({ pressed }) => [styles.scoreboard, pressed && styles.scoreboardPressed]}
      >
        <View style={styles.scoreboardCopy}>
          <Text numberOfLines={1} style={styles.scoreboardTitle}>{game.rounds.length ? describeLeader(game) : 'Marcador'}</Text>
          <Text numberOfLines={1} style={styles.scoreboardText}>
            {game.players.length ? game.players.join(', ') : 'Agrega a los jugadores o equipos'}
          </Text>
        </View>
        <Ionicons color={colors.muted} name="chevron-forward" size={20} />
      </Pressable>

      <View style={styles.deckList}>
        {decks.map((deck) => (
          <DeckCard key={deck.id} deck={deck} onPress={() => onSelectDeck(deck)} />
        ))}
      </View>
    </Page>
  );
}

const styles = StyleSheet.create({
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginRight: -spacing.md, marginBottom: spacing.xl },
  wordmark: { fontFamily: fonts.black, fontSize: 20, lineHeight: 24, letterSpacing: -0.4, color: colors.ink },
  title: { ...typography.display, color: colors.ink },
  region: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', gap: spacing.md, marginTop: spacing.sm, marginBottom: spacing.xl, paddingVertical: spacing.xs },
  pressed: { opacity: 0.55 },
  regionText: { ...typography.bodyStrong, color: colors.ink },
  regionAction: { ...typography.bodyStrong, color: colors.muted, textDecorationLine: 'underline' },
  scoreboard: { minHeight: 64, flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.lg, paddingVertical: spacing.md, marginBottom: spacing.xl, borderRadius: radii.card, backgroundColor: colors.paper },
  scoreboardPressed: { backgroundColor: colors.lineSoft },
  scoreboardCopy: { flex: 1, marginRight: spacing.sm },
  scoreboardTitle: { ...typography.bodyStrong, color: colors.ink },
  scoreboardText: { ...typography.small, color: colors.muted },
  deckList: { gap: spacing.xl },
});
