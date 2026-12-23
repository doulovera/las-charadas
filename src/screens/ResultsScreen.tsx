import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import { Button } from '../components/Buttons';
import { CardStack, CornerIndex } from '../components/Cards';
import { Page } from '../components/Screen';
import { Standings } from '../components/Standings';
import { findPlayer, getNextPlayer } from '../lib/game';
import { colors, fonts, radii, spacing, typography } from '../theme';
import type { Game, RoundResult } from '../types';

function verdict(correct: number) {
  if (correct >= 8) return '¡Imparables!';
  if (correct >= 4) return 'Buena ronda';
  if (correct >= 1) return 'Algo es algo';
  return 'La próxima sale';
}

export function ResultsScreen({
  result,
  game,
  onPlayAgain,
  onHome,
}: {
  result: RoundResult;
  game: Game;
  onPlayAgain: () => void;
  onHome: () => void;
}) {
  const { deck } = result;
  const correct = result.answers.filter((answer) => answer.status === 'correct').length;
  const nextPlayer = getNextPlayer(game);
  const passed = result.answers.length - correct;

  return (
    <Page
      bottom={
        <>
          <Button onPress={onPlayAgain}>{nextPlayer ? `Sigue: ${nextPlayer}` : 'Jugar otra ronda'}</Button>
          <Button variant="ghost" onPress={onHome}>Volver a los mazos</Button>
        </>
      }
    >
      <Text accessibilityRole="header" style={styles.title}>{verdict(correct)}</Text>
      <Text style={styles.subtitle}>
        {result.playerName || 'El grupo'} jugó {deck.title} durante {result.duration} segundos.
      </Text>

      <CardStack color={deck.color} backColor={deck.back} style={styles.scoreStack}>
        <View
          accessible
          accessibilityLabel={`${correct} ${correct === 1 ? 'acierto' : 'aciertos'}, ${passed} ${passed === 1 ? 'pasada' : 'pasadas'}`}
          style={styles.scoreFace}
        >
          <Text style={[styles.score, { color: deck.onColor }]}>{correct}</Text>
          <Text style={[styles.scoreLabel, { color: deck.onColor }]}>
            {correct === 1 ? 'acierto' : 'aciertos'}, {passed} {passed === 1 ? 'pasada' : 'pasadas'}
          </Text>
          <CornerIndex flipped value={correct} label="aciertos" color={deck.onColor} />
        </View>
      </CardStack>

      {game.rounds.length ? (
        <>
          <Text accessibilityRole="header" style={styles.reviewTitle}>Marcador</Text>
          <Standings game={game} highlight={findPlayer(game, result.playerName)} />
        </>
      ) : null}

      <Text accessibilityRole="header" style={styles.reviewTitle}>Las tarjetas</Text>
      {result.answers.length ? (
        <View style={styles.reviewList}>
          {result.answers.map((answer, index) => {
            const isCorrect = answer.status === 'correct';
            return (
              <View
                key={`${answer.id}-${index}`}
                accessible
                accessibilityLabel={`${answer.term}: ${isCorrect ? 'acertada' : 'pasada'}`}
                style={[styles.answerRow, index > 0 && styles.answerDivider]}
              >
                <Text style={[styles.answerTerm, !isCorrect && styles.answerPassed]}>{answer.term}</Text>
                {isCorrect ? (
                  <Ionicons color={colors.correct} name="checkmark" size={22} />
                ) : (
                  <Text style={styles.passedTag}>pasada</Text>
                )}
              </View>
            );
          })}
        </View>
      ) : (
        <Text style={styles.empty}>No se jugó ninguna tarjeta en esta ronda.</Text>
      )}
    </Page>
  );
}

const styles = StyleSheet.create({
  title: { ...typography.display, color: colors.ink, marginTop: spacing.xl },
  subtitle: { ...typography.body, color: colors.ink, marginTop: spacing.sm },
  scoreStack: { marginTop: spacing.xl },
  scoreFace: { minHeight: 220, padding: spacing.lg, justifyContent: 'flex-end' },
  score: { fontFamily: fonts.black, fontSize: 120, lineHeight: 122, letterSpacing: -5, fontVariant: ['tabular-nums'] },
  scoreLabel: { fontFamily: fonts.bold, fontSize: 17, lineHeight: 22, marginBottom: spacing.xs },
  reviewTitle: { ...typography.heading, color: colors.ink, marginTop: spacing.xxl, marginBottom: spacing.md },
  reviewList: { backgroundColor: colors.paper, borderRadius: radii.card, overflow: 'hidden' },
  answerRow: { minHeight: 52, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.lg },
  answerDivider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.line },
  answerTerm: { fontFamily: fonts.bold, fontSize: 17, lineHeight: 22, color: colors.ink, flex: 1, marginRight: spacing.md },
  answerPassed: { color: colors.muted, fontFamily: fonts.regular },
  passedTag: { ...typography.label, color: colors.muted },
  empty: { ...typography.body, color: colors.muted },
});
