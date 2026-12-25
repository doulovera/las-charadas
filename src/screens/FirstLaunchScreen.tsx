import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Button } from '../components/Buttons';
import { PopcornBox } from '../components/PopcornBox';
import { Page } from '../components/Screen';
import { popcornWord } from '../data/decks';
import { getRegion, REGIONS } from '../data/regions';
import { deckPalette, fonts, radii, spacing } from '../theme';
import type { RegionCode } from '../types';

const { cobalt, marigold } = deckPalette;

export function FirstLaunchScreen({
  detectedRegion,
  onPlay,
  onSeeDecks,
}: {
  detectedRegion: RegionCode;
  onPlay: (region: RegionCode) => void;
  onSeeDecks: (region: RegionCode) => void;
}) {
  const [selected, setSelected] = useState(detectedRegion);

  return (
    <Page
      color={cobalt.color}
      bottom={
        <>
          <Button onPress={() => onPlay(selected)}>
            {selected === 'GENERAL' ? 'Jugar en español general' : `Jugar con palabras de ${getRegion(selected).name}`}
          </Button>
          <Button color={cobalt.onColor} variant="ghost" onPress={() => onSeeDecks(selected)}>Ver los mazos</Button>
        </>
      }
    >
      <Text maxFontSizeMultiplier={1.15} style={styles.wordmark}>Las Charadas</Text>
      <View style={styles.art}><PopcornBox /></View>
      <Text accessibilityRole="header" adjustsFontSizeToFit maxFontSizeMultiplier={1.3} minimumFontScale={0.6} numberOfLines={1} style={styles.question}>
        ¿Cómo le dices a esto?
      </Text>
      <View accessibilityRole="radiogroup" style={styles.grid}>
        {REGIONS.map(({ code, name }) => {
          const isSelected = code === selected;
          const color = isSelected ? marigold.onColor : cobalt.onColor;
          const word = code === 'GENERAL' ? 'otra' : popcornWord(code);
          return (
            <Pressable
              key={code}
              accessibilityRole="radio"
              accessibilityLabel={`${word}, ${name}`}
              accessibilityState={{ checked: isSelected }}
              onPress={() => setSelected(code)}
              style={({ pressed }) => [styles.option, isSelected && styles.optionSelected, pressed && !isSelected && styles.pressed]}
            >
              <Text adjustsFontSizeToFit maxFontSizeMultiplier={1.5} minimumFontScale={0.6} numberOfLines={1} style={[styles.word, { color }]}>{word}</Text>
              <Text maxFontSizeMultiplier={1.6} style={[styles.country, { color }]}>{name}</Text>
            </Pressable>
          );
        })}
      </View>
    </Page>
  );
}

const styles = StyleSheet.create({
  wordmark: { fontFamily: fonts.black, fontSize: 20, lineHeight: 44, letterSpacing: -0.4, color: cobalt.onColor },
  // Takes whatever height the question and the options leave.
  art: { flexGrow: 1, flexBasis: 96, maxHeight: 260, marginVertical: spacing.sm },
  question: { fontFamily: fonts.black, fontSize: 33, lineHeight: 40, letterSpacing: -1.5, color: cobalt.onColor, marginBottom: spacing.md },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginHorizontal: -spacing.sm },
  option: {
    flexGrow: 1,
    flexBasis: '45%',
    minHeight: 62,
    justifyContent: 'center',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: radii.md,
    backgroundColor: cobalt.back,
  },
  optionSelected: { backgroundColor: marigold.color },
  pressed: { opacity: 0.7 },
  word: { fontFamily: fonts.black, fontSize: 26, lineHeight: 30, letterSpacing: -1 },
  country: { fontFamily: fonts.medium, fontSize: 15, lineHeight: 19 },
});
