import type { PropsWithChildren } from 'react';
import { Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';

import { MimeStripes } from './MimeStripes';
import { colors, fonts, radii, spacing } from '../theme';
import type { ResolvedDeck } from '../types';

const STEP = 7;

/** A card face with the edges of two more cards showing beneath it, like a deck on a table. */
export function CardStack({
  color,
  backColor,
  pressed = false,
  style,
  faceStyle,
  children,
}: PropsWithChildren<{
  color: string;
  backColor: string;
  pressed?: boolean;
  style?: ViewStyle;
  faceStyle?: ViewStyle;
}>) {
  return (
    <View style={[{ paddingBottom: STEP * 2 }, style]}>
      <View style={[styles.back, { backgroundColor: backColor, top: STEP * 2, bottom: 0, left: 16, right: 16 }]} />
      <View style={[styles.back, { backgroundColor: backColor, top: STEP, bottom: STEP, left: 8, right: 8 }]} />
      <View style={[styles.face, { backgroundColor: color }, pressed && styles.facePressed, faceStyle]}>{children}</View>
    </View>
  );
}

/** Playing-card corner: the value on top, a short word under it. Flipped for the opposite corner. */
export function CornerIndex({
  value,
  label,
  color,
  flipped = false,
}: {
  value: string | number;
  label: string;
  color: string;
  flipped?: boolean;
}) {
  return (
    <View
      accessibilityElementsHidden={flipped}
      importantForAccessibility={flipped ? 'no-hide-descendants' : 'auto'}
      style={[styles.index, flipped && styles.indexFlipped]}
    >
      <Text style={[styles.indexValue, { color }]}>{value}</Text>
      <Text style={[styles.indexLabel, { color }]}>{label}</Text>
    </View>
  );
}

export function DeckCard({
  deck,
  onPress,
  compact = false,
}: {
  deck: ResolvedDeck;
  onPress?: () => void;
  compact?: boolean;
}) {
  const count = deck.cards.length;
  const face = (pressed: boolean) => (
    <CardStack color={deck.color} backColor={deck.back} pressed={pressed}>
      <View style={[styles.deckFace, compact && styles.deckFaceCompact]}>
        {deck.silent ? <MimeStripes count={8} style={styles.deckStripes} /> : null}
        <View style={styles.deckTop}>
          <View style={deck.silent && styles.onStripes}>
            <CornerIndex value={count} label="tarjetas" color={deck.silent ? colors.ink : deck.onColor} />
          </View>
          <View style={deck.silent && styles.onStripes}>
            <Text style={[styles.deckEmoji, compact && styles.deckEmojiCompact]}>{deck.emoji}</Text>
          </View>
        </View>
        <View style={styles.deckText}>
          <Text style={[styles.deckTitle, compact && styles.deckTitleCompact, { color: deck.onColor }]}>{deck.title}</Text>
          {compact ? null : <Text style={[styles.deckDescription, { color: deck.onColor }]}>{deck.description}</Text>}
        </View>
        {compact ? null : <CornerIndex flipped value={count} label="tarjetas" color={deck.onColor} />}
      </View>
    </CardStack>
  );

  if (!onPress) {
    return <View accessible accessibilityLabel={`${deck.title}. ${count} tarjetas.`}>{face(false)}</View>;
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${deck.title}. ${deck.description} ${count} tarjetas.`}
      accessibilityHint="Prepara una ronda con este mazo"
      onPress={onPress}
    >
      {({ pressed }) => face(pressed)}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  back: { position: 'absolute', borderRadius: radii.card, borderWidth: 1.5, borderColor: colors.table },
  face: { borderRadius: radii.card, overflow: 'hidden' },
  facePressed: { transform: [{ translateY: STEP }] },
  index: { alignSelf: 'flex-start', alignItems: 'center' },
  indexFlipped: { position: 'absolute', right: spacing.lg, bottom: spacing.lg, transform: [{ rotate: '180deg' }] },
  indexValue: { fontFamily: fonts.black, fontSize: 26, lineHeight: 28, letterSpacing: -0.5 },
  indexLabel: { fontFamily: fonts.bold, fontSize: 10, lineHeight: 12, opacity: 0.85 },
  deckFace: { minHeight: 200, padding: spacing.lg, justifyContent: 'space-between' },
  deckFaceCompact: { minHeight: 140 },
  deckTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  deckEmoji: { fontSize: 44, lineHeight: 52 },
  deckEmojiCompact: { fontSize: 36, lineHeight: 44 },
  deckStripes: { top: 0, left: 0, right: 0, height: 88 },
  onStripes: { paddingHorizontal: spacing.sm, paddingVertical: 2, borderRadius: radii.sm, borderWidth: 3, borderColor: colors.ink, backgroundColor: colors.paper },
  deckText: { paddingRight: 72, marginTop: spacing.lg },
  deckTitle: { fontFamily: fonts.black, fontSize: 38, lineHeight: 40, letterSpacing: -1.3 },
  deckTitleCompact: { fontSize: 32, lineHeight: 34, letterSpacing: -1 },
  deckDescription: { fontFamily: fonts.medium, fontSize: 15, lineHeight: 21, marginTop: spacing.sm, opacity: 0.88 },
});
