import { StyleSheet, Text, View } from 'react-native';

import { Button } from '../components/Buttons';
import { FitText } from '../components/FitText';
import { Page } from '../components/Screen';
import { Standings } from '../components/Standings';
import { describeLeader, getLeaders } from '../lib/game';
import { formatNames } from '../lib/text';
import { deckPalette, fonts, spacing } from '../theme';
import type { Game } from '../types';

const { marigold } = deckPalette;

export function FinalScreen({
  game,
  onDone,
  onRematch,
  onResume,
}: {
  game: Game;
  onDone: () => void;
  onRematch: () => void;
  onResume: () => void;
}) {
  const leaders = getLeaders(game);
  return (
    <Page
      color={marigold.color}
      bottom={
        <>
          <Button onPress={onDone}>Listo</Button>
          <View style={styles.rematch}><Button variant="outline" onPress={onRematch}>Otra con los mismos</Button></View>
          <Button variant="ghost" onPress={onResume}>Volver a la partida</Button>
        </>
      }
    >
      <View
        accessible
        accessibilityLabel={leaders.length > 1 ? `Empate entre ${formatNames(leaders)}` : describeLeader(game, true)}
        accessibilityRole="header"
        style={styles.result}
      >
        <Text maxFontSizeMultiplier={1.3} style={styles.lead}>
          {leaders.length > 1 ? 'Empate entre' : leaders.length ? 'Ganó' : 'Nadie sumó'}
        </Text>
        {leaders.length > 1 ? (
          <Text maxFontSizeMultiplier={1.2} style={styles.tied}>{formatNames(leaders)}</Text>
        ) : (
          <FitText color={marigold.onColor} max={150}>{leaders[0] ?? 'puntos'}</FitText>
        )}
      </View>
      <Standings game={game} />
    </Page>
  );
}

const styles = StyleSheet.create({
  result: { marginTop: spacing.xl, marginBottom: spacing.xl },
  lead: { fontFamily: fonts.black, fontSize: 40, lineHeight: 44, letterSpacing: -1.4, color: marigold.onColor },
  tied: { fontFamily: fonts.black, fontSize: 52, lineHeight: 57, letterSpacing: -2.3, color: marigold.onColor },
  rematch: { marginTop: spacing.xs },
});
