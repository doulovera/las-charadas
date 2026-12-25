import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { IconButton } from '../components/Buttons';
import { CardBox } from '../components/CardBox';
import { FitText } from '../components/FitText';
import { WheelFace } from '../components/WheelFace';
import { colors, fonts, radii, spacing, typography } from '../theme';
import type { ResolvedDeck } from '../types';

const SHORT_SCREEN = 740;

export function HomeScreen({
  decks,
  openDeckId,
  playerName,
  hasScoreboard,
  onOpenDeck,
  onOpenPlayers,
  onOpenScoreboard,
  onOpenSettings,
  onOpenWheel,
  onPlay,
}: {
  decks: ResolvedDeck[];
  openDeckId: string;
  /** Whose turn it is, once there are players. */
  playerName?: string;
  hasScoreboard: boolean;
  onOpenDeck: (deckId: string) => void;
  onOpenPlayers: () => void;
  onOpenScoreboard: () => void;
  onOpenSettings: () => void;
  onOpenWheel: () => void;
  onPlay: (deckId: string) => void;
}) {
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const isShort = height < SHORT_SCREEN;
  const playersLabel = playerName ? 'Cambiar jugador' : 'Jugar en grupo';
  const [viewport, setViewport] = useState(height);
  const [boxTop, setBoxTop] = useState(0);

  return (
    <ScrollView
      alwaysBounceVertical={false}
      contentContainerStyle={styles.content}
      onLayout={(event) => setViewport(event.nativeEvent.layout.height)}
      showsVerticalScrollIndicator={false}
      style={styles.page}
    >
      <View onLayout={(event) => setBoxTop(event.nativeEvent.layout.height)} style={{ paddingTop: insets.top }}>
        <View style={styles.topBar}>
          <Text maxFontSizeMultiplier={1.15} numberOfLines={1} style={styles.wordmark}>Las Charadas</Text>
          {hasScoreboard ? (
            <Pressable accessibilityRole="button" onPress={onOpenScoreboard} style={({ pressed }) => [styles.scoreboard, pressed && styles.pressed]}>
              <Text maxFontSizeMultiplier={1.3} style={styles.scoreboardLabel}>Marcador</Text>
            </Pressable>
          ) : null}
          <IconButton label="Ajustes" icon={<Ionicons color={colors.ink} name="settings-outline" size={24} />} onPress={onOpenSettings} />
        </View>

        <View style={[styles.hero, isShort && styles.heroShort]}>
          {playerName ? (
            <View accessible accessibilityLabel={`¿Qué jugamos, ${playerName}?`} accessibilityRole="header">
              <Text maxFontSizeMultiplier={1.1} style={[styles.lead, isShort && styles.leadShort]}>¿Qué jugamos,</Text>
              <FitText color={colors.ink} max={isShort ? 68 : 98}>{`${playerName}?`}</FitText>
            </View>
          ) : (
            <Text accessibilityRole="header" maxFontSizeMultiplier={1.15} style={[styles.headline, isShort && styles.headlineShort]}>
              {'¿Qué\njugamos?'}
            </Text>
          )}
        </View>
        <View style={[styles.pills, isShort && styles.pillsShort]}>
          <Pressable
            accessibilityLabel={playersLabel}
            accessibilityRole="button"
            onPress={onOpenPlayers}
            style={({ pressed }) => [styles.pill, pressed && styles.pillPressed]}
          >
            <Ionicons color={colors.ink} name="people-outline" size={24} />
            <Text maxFontSizeMultiplier={1.6} style={styles.pillLabel}>{playersLabel}</Text>
          </Pressable>
          <Pressable
            accessibilityLabel="Que elija la ruleta"
            accessibilityRole="button"
            onPress={onOpenWheel}
            style={({ pressed }) => [styles.pill, pressed && styles.pillPressed]}
          >
            <WheelFace decks={decks} size={24} />
            <Text maxFontSizeMultiplier={1.6} style={styles.pillLabel}>Ruleta</Text>
          </Pressable>
        </View>
      </View>

      <CardBox
        bottomInset={insets.bottom}
        decks={decks}
        openDeckId={openDeckId}
        room={viewport - boxTop}
        onOpen={onOpenDeck}
        onPlay={onPlay}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.table },
  content: { flexGrow: 1 },
  topBar: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: spacing.xs, paddingLeft: spacing.xl, paddingRight: spacing.md },
  wordmark: { flex: 1, fontFamily: fonts.black, fontSize: 20, lineHeight: 24, letterSpacing: -0.4, color: colors.ink },
  scoreboard: { minHeight: 44, justifyContent: 'center', paddingHorizontal: spacing.sm },
  scoreboardLabel: { ...typography.bodyStrong, fontSize: 19, color: colors.ink },
  pressed: { opacity: 0.55 },
  hero: { minHeight: 150, justifyContent: 'center', paddingHorizontal: spacing.xl },
  heroShort: { minHeight: 106 },
  lead: { fontFamily: fonts.black, fontSize: 39, lineHeight: 43, letterSpacing: -1.6, color: colors.ink },
  leadShort: { fontSize: 30, lineHeight: 33, letterSpacing: -1.2 },
  headline: { fontFamily: fonts.black, fontSize: 64, lineHeight: 66, letterSpacing: -2.9, color: colors.ink },
  headlineShort: { fontSize: 48, lineHeight: 50, letterSpacing: -2.1 },
  pills: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.xs,
    marginBottom: spacing.md,
    paddingLeft: spacing.xl,
    paddingRight: spacing.md,
  },
  pillsShort: { marginBottom: spacing.sm },
  pill: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingLeft: spacing.md,
    paddingRight: spacing.lg,
    borderRadius: radii.md,
    backgroundColor: colors.paper,
  },
  pillPressed: { backgroundColor: colors.lineSoft },
  pillLabel: { fontFamily: fonts.extraBold, fontSize: 18, lineHeight: 23, letterSpacing: -0.3, color: colors.ink },
});
