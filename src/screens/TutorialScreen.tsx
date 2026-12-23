import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import { Button } from '../components/Buttons';
import { MimeStripes } from '../components/MimeStripes';
import { Page, ScreenHeader } from '../components/Screen';
import { colors, fonts, radii, spacing, typography } from '../theme';
import type { RoundConfig } from '../types';

export function TutorialScreen({
  config,
  onBack,
  onStart,
}: {
  config: RoundConfig;
  onBack: () => void;
  onStart: () => void;
}) {
  const { deck } = config;
  const sampleWord = deck.cards[0]?.term ?? 'palabra';

  return (
    <Page bottom={<Button onPress={onStart}>Jugar</Button>}>
      <ScreenHeader title="Cómo se juega" onBack={onBack} />
      <Text accessibilityRole="header" style={styles.title}>El iPhone va en tu frente</Text>
      <Text style={styles.subtitle}>
        {deck.silent
          ? 'Con la pantalla mirando al grupo. Ellos actúan sin hablar ni hacer sonidos, y tú adivinas la palabra en voz alta.'
          : 'Con la pantalla mirando al grupo. Ellos actúan o dan pistas, y tú adivinas la palabra.'}
      </Text>

      <View accessible accessibilityLabel={`Ejemplo: un iPhone de lado mostrando la palabra ${sampleWord}`} style={styles.stage}>
        <View style={[styles.phone, { backgroundColor: deck.color }]}>
          {deck.silent ? (
            <>
              <MimeStripes count={9} style={[styles.phoneStripes, { left: 0 }]} />
              <MimeStripes count={9} style={[styles.phoneStripes, { right: 0 }]} />
            </>
          ) : null}
          <Text adjustsFontSizeToFit numberOfLines={1} style={[styles.phoneWord, { color: deck.onColor }]}>{sampleWord}</Text>
        </View>
      </View>

      <View style={styles.gestures}>
        <View style={styles.gesture}>
          <View style={[styles.swatch, { backgroundColor: colors.correct }]}>
            <Ionicons color={colors.white} name="arrow-up" size={26} />
          </View>
          <View style={styles.gestureCopy}>
            <Text style={styles.gestureTitle}>Inclina hacia arriba</Text>
            <Text style={styles.gestureText}>cuando aciertes.</Text>
          </View>
        </View>
        <View style={styles.gesture}>
          <View style={[styles.swatch, { backgroundColor: colors.pass }]}>
            <Ionicons color={colors.white} name="arrow-down" size={26} />
          </View>
          <View style={styles.gestureCopy}>
            <Text style={styles.gestureTitle}>Inclina hacia abajo</Text>
            <Text style={styles.gestureText}>para pasar a la siguiente.</Text>
          </View>
        </View>
      </View>

      <Text style={styles.note}>
        Si moverse no es cómodo, también puedes tocar los botones de la pantalla.
      </Text>
      <Text style={styles.note}>
        {config.playerName ? `Adivina ${config.playerName}. ` : ''}La ronda dura {config.duration} segundos.
      </Text>
    </Page>
  );
}

const styles = StyleSheet.create({
  title: { ...typography.title, color: colors.ink },
  subtitle: { ...typography.body, color: colors.ink, marginTop: spacing.sm },
  stage: { alignItems: 'center', marginVertical: spacing.xxl },
  phone: {
    width: 250,
    height: 118,
    borderRadius: 26,
    borderWidth: 6,
    borderColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    overflow: 'hidden',
  },
  phoneStripes: { top: 0, bottom: 0, width: 14 },
  phoneWord: { fontFamily: fonts.black, fontSize: 32, lineHeight: 36, letterSpacing: -0.8 },
  gestures: { gap: spacing.lg },
  gesture: { flexDirection: 'row', alignItems: 'center' },
  swatch: { width: 48, height: 48, borderRadius: radii.md, alignItems: 'center', justifyContent: 'center', marginRight: spacing.lg },
  gestureCopy: { flex: 1 },
  gestureTitle: { ...typography.bodyStrong, color: colors.ink },
  gestureText: { ...typography.body, color: colors.muted },
  note: { ...typography.small, color: colors.muted, marginTop: spacing.xl },
});
