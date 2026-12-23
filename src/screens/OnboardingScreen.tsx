import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Button } from '../components/Buttons';
import { RegionPicker } from '../components/RegionPicker';
import { Page } from '../components/Screen';
import { regionExamples } from '../data/decks';
import { getRegion } from '../data/regions';
import { colors, deckPalette, fonts, hardShadow, radii, spacing, typography } from '../theme';
import type { RegionCode } from '../types';

const FAN = [
  { ...deckPalette.tomato, rotate: '-8deg', lift: 10 },
  { color: colors.paper, onColor: colors.ink, rotate: '1deg', lift: 0 },
  { ...deckPalette.cobalt, rotate: '9deg', lift: 14 },
];

export function OnboardingScreen({
  detectedRegion,
  onComplete,
}: {
  detectedRegion: RegionCode;
  onComplete: (region: RegionCode) => void;
}) {
  const [selected, setSelected] = useState(detectedRegion);
  const [pickerVisible, setPickerVisible] = useState(false);
  const region = getRegion(selected);
  const isGeneral = selected === 'GENERAL';
  const words = regionExamples(selected);

  return (
    <Page
      bottom={
        <>
          <Button onPress={() => onComplete(selected)}>{isGeneral ? 'Usar español general' : `Usar palabras de ${region.name}`}</Button>
          <Button variant="ghost" onPress={() => setPickerVisible(true)}>Elegir otro país</Button>
        </>
      }
    >
      <Text style={styles.wordmark}>Las Charadas</Text>

      <Text accessibilityRole="header" style={styles.title}>¿De dónde es tu español?</Text>
      <Text style={styles.detected}>
        {isGeneral ? 'No reconocimos tu país, así que empezamos con español general.' : `Tu iPhone está configurado en ${region.name} ${region.flag}`}
      </Text>

      <View accessible accessibilityLabel={`Ejemplos de tarjetas: ${words.join(', ')}`} style={styles.fan}>
        {FAN.map((card, index) => (
          <View
            key={index}
            style={[
              styles.miniCard,
              { backgroundColor: card.color, transform: [{ translateY: card.lift }, { rotate: card.rotate }], zIndex: index === 1 ? 2 : 1 },
            ]}
          >
            <Text adjustsFontSizeToFit minimumFontScale={0.6} numberOfLines={1} style={[styles.miniWord, { color: card.onColor }]}>
              {words[index]}
            </Text>
          </View>
        ))}
      </View>

      <Text style={styles.explanation}>
        {isGeneral
          ? `Las tarjetas dirán ${words[0]}, ${words[1]} y ${words[2]}.`
          : `En ${region.name} las tarjetas dirán ${words[0]}, ${words[1]} y ${words[2]}.`}
      </Text>
      <Text style={styles.privacy}>
        Solo leemos la región del iPhone, no tu ubicación. No hace falta cuenta ni internet.
      </Text>

      <RegionPicker
        visible={pickerVisible}
        selected={selected}
        onClose={() => setPickerVisible(false)}
        onSelect={(code) => {
          setSelected(code);
          setPickerVisible(false);
        }}
      />
    </Page>
  );
}

const styles = StyleSheet.create({
  wordmark: { fontFamily: fonts.black, fontSize: 20, lineHeight: 24, letterSpacing: -0.4, color: colors.ink, marginTop: spacing.sm, marginBottom: spacing.xxxl },
  title: { ...typography.display, color: colors.ink, maxWidth: 340 },
  detected: { ...typography.body, color: colors.ink, marginTop: spacing.md },
  fan: { flexDirection: 'row', justifyContent: 'center', marginTop: spacing.xxl, marginBottom: spacing.xxl + spacing.md },
  miniCard: {
    width: 112,
    height: 150,
    marginHorizontal: -7,
    borderRadius: radii.md,
    paddingHorizontal: spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
    ...hardShadow,
  },
  miniWord: { fontFamily: fonts.black, fontSize: 19, lineHeight: 23, letterSpacing: -0.4 },
  explanation: { ...typography.body, color: colors.ink },
  privacy: { ...typography.small, color: colors.muted, marginTop: spacing.md },
});
