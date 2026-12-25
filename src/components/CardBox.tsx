import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';

import { Button } from './Buttons';
import { MimeStripes } from './MimeStripes';
import { useReduceMotion } from '../lib/useReduceMotion';
import { colors, fonts, spacing } from '../theme';
import type { ResolvedDeck } from '../types';

const STRIP = { min: 54, max: 96 };
const OPEN_EXTRA = 170;
const OUTLINE = 3;
const STRIPES_WIDTH = 26;
const TILTS = ['-0.7deg', '0.6deg', '-0.5deg', '0.7deg'];

/**
 * The decks as cards in a box, each one in front of the last, so every name shows.
 * One card is open; the ones in front of it slide down to make room.
 */
export function CardBox({
  decks,
  openDeckId,
  room,
  bottomInset,
  onOpen,
  onPlay,
}: {
  decks: ResolvedDeck[];
  openDeckId: string;
  /** Height between the top of the box and the bottom of the screen. */
  room: number;
  bottomInset: number;
  onOpen: (deckId: string) => void;
  onPlay: (deckId: string) => void;
}) {
  const reduceMotion = useReduceMotion();
  const [bodyHeights, setBodyHeights] = useState<Record<string, number>>({});
  const openIndex = Math.max(0, decks.findIndex((deck) => deck.id === openDeckId));
  // 0 when a card sits right after the previous one, 1 when it has moved down for the open card.
  const slides = useRef(decks.map((_, index) => new Animated.Value(index > openIndex ? 1 : 0))).current;

  useEffect(() => {
    Animated.parallel(
      slides.map((slide, index) =>
        Animated.timing(slide, {
          toValue: index > openIndex ? 1 : 0,
          duration: reduceMotion ? 0 : 300,
          easing: Easing.bezier(0.2, 0.8, 0.2, 1),
          useNativeDriver: true,
        }),
      ),
    ).start();
  }, [openIndex, reduceMotion, slides]);

  const bodyHeight = Math.max(0, ...Object.values(bodyHeights));
  const usable = room - bottomInset;
  const stripFor = (extra: number) => (usable - extra) / decks.length;
  const minExtra = stripFor(OPEN_EXTRA) >= STRIP.min ? Math.max(OPEN_EXTRA, bodyHeight) : bodyHeight || OPEN_EXTRA;
  const strip = Math.floor(Math.min(STRIP.max, Math.max(STRIP.min, stripFor(minExtra))));
  // The open card takes what the strips leave, so the cards always reach the bottom.
  const extra = Math.max(minExtra, usable - decks.length * strip);
  // Long enough for the last card to run off the screen when it is the open one.
  const cardHeight = strip + extra + bottomInset + 40;

  return (
    <View style={[styles.box, { minHeight: decks.length * strip + extra + bottomInset }]}>
      {decks.map((deck, index) => {
        const isOpen = index === openIndex;
        const top = index * strip;
        const translateY = slides[index]!.interpolate({ inputRange: [0, 1], outputRange: [top, top + extra] });
        // The home indicator's space would show the first line of the last card's text while it is closed.
        const bodyOpacity = slides[index]!.interpolate({ inputRange: [0, 1], outputRange: [1, 0] });
        return (
          <Animated.View
            key={deck.id}
            style={[
              styles.card,
              { height: cardHeight, backgroundColor: deck.color, transform: [{ translateY }, { rotate: TILTS[index % TILTS.length]! }] },
            ]}
          >
            {deck.silent ? <MimeStripes count={Math.round(cardHeight / 11)} style={styles.stripes} /> : null}
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ expanded: isOpen }}
              onPress={() => onOpen(deck.id)}
              style={[styles.strip, { height: strip - OUTLINE }, deck.silent && styles.besideStripes]}
            >
              <Text adjustsFontSizeToFit maxFontSizeMultiplier={1.2} minimumFontScale={0.6} numberOfLines={1} style={[styles.name, { color: deck.onColor }]}>
                {deck.title}
              </Text>
            </Pressable>
            <Animated.View
              aria-hidden={!isOpen}
              onLayout={(event) => {
                const { height } = event.nativeEvent.layout;
                setBodyHeights((heights) => (heights[deck.id] === height ? heights : { ...heights, [deck.id]: height }));
              }}
              pointerEvents={isOpen ? 'auto' : 'none'}
              style={[styles.body, deck.silent && styles.besideStripes, { opacity: bodyOpacity }]}
            >
              <Text maxFontSizeMultiplier={1.6} style={[styles.description, { color: deck.onColor }]}>{deck.description}</Text>
              <Button accessibilityHint={`Abre una ronda de ${deck.title}`} variant="light" onPress={() => onPlay(deck.id)}>Jugar</Button>
            </Animated.View>
          </Animated.View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { flexGrow: 1, overflow: 'hidden' },
  card: {
    position: 'absolute',
    top: OUTLINE,
    left: 10 - OUTLINE,
    right: 10 - OUTLINE,
    borderRadius: 22 + OUTLINE,
    borderWidth: OUTLINE,
    borderColor: colors.table,
    overflow: 'hidden',
  },
  stripes: { top: 0, right: 0, bottom: 0, width: STRIPES_WIDTH },
  strip: { justifyContent: 'center', paddingHorizontal: 20 },
  besideStripes: { paddingRight: STRIPES_WIDTH + 20 },
  name: { fontFamily: fonts.black, fontSize: 30, lineHeight: 36, letterSpacing: -1.35 },
  body: { gap: spacing.lg, paddingHorizontal: 20, paddingBottom: 20 },
  description: { minHeight: 52, maxWidth: 320, fontFamily: fonts.medium, fontSize: 19, lineHeight: 26 },
});
