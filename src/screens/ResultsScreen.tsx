import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { AccessibilityInfo, StyleSheet, Text, View } from 'react-native';

import { Button, LinkButton } from '../components/Buttons';
import { NameCard } from '../components/NameCard';
import { Page } from '../components/Screen';
import { findPlayer, getTurn } from '../lib/game';
import { claimTitle } from '../lib/text';
import { fonts, spacing, typography } from '../theme';
import type { Game, RoundResult } from '../types';

export function ResultsScreen({
  result,
  game,
  onAddPlayer,
  onClaim,
  onHome,
  onMove,
  onNext,
}: {
  result: RoundResult;
  game: Game;
  onAddPlayer: (name: string) => void;
  onClaim: (name: string) => void;
  onHome: () => void;
  /** `isTypo`: the name that loses the points was made up on this screen. */
  onMove: (name: string, isTypo: boolean) => void;
  onNext: () => void;
}) {
  const { deck } = result;
  const color = deck.onColor;
  const [openCard, setOpenCard] = useState<'owner' | 'next' | null>(null);
  const [groupStartedHere, setGroupStartedHere] = useState(false);
  const [namesFromHere, setNamesFromHere] = useState<string[]>([]);

  const correct = result.answers.filter((answer) => answer.status === 'correct').length;
  const owner = game.rounds.find((round) => round.id === result.id)?.playerName;
  const nextPlayer = getTurn(game);
  const playerCount = game.players.length;

  const saveName = (name: string) => {
    if (!findPlayer(game, name)) setNamesFromHere((names) => [...names, name.trim()]);
    if (!playerCount) setGroupStartedHere(true);
    if (owner) onMove(name, namesFromHere.includes(owner));
    else onClaim(name);
    setOpenCard(null);
    AccessibilityInfo.announceForAccessibility(`Guardado para ${findPlayer(game, name) ?? name.trim()}`);
  };

  const addNext = (name: string) => {
    onAddPlayer(name);
    setGroupStartedHere(true);
    setOpenCard(null);
  };

  return (
    <Page
      color={deck.color}
      bottom={
        <>
          <Button variant="light" onPress={onNext}>{nextPlayer ? `Sigue ${nextPlayer}` : 'Otra ronda'}</Button>
          <Button color={color} variant="ghost" onPress={onHome}>Elegir otro mazo</Button>
        </>
      }
    >
      <View accessible accessibilityRole="header" style={styles.score}>
        <Text maxFontSizeMultiplier={1.4} style={[styles.title, { color }]}>{owner ? `${owner} sumó` : 'Adivinaron'}</Text>
        <Text allowFontScaling={false} style={[styles.number, { color }]}>{correct}</Text>
      </View>

      <View style={styles.words}>
        {result.answers.map((answer, index) => {
          const isCorrect = answer.status === 'correct';
          return (
            <View
              key={`${answer.id}-${index}`}
              accessible
              accessibilityLabel={`${answer.term}: ${isCorrect ? 'acertada' : 'pasada'}`}
              style={[styles.word, !isCorrect && styles.passed]}
            >
              <Ionicons color={color} name={isCorrect ? 'checkmark' : 'arrow-down'} size={22} />
              <Text style={[styles.term, { color }]}>{answer.term}</Text>
            </View>
          );
        })}
      </View>

      {openCard === 'owner' ? (
        <NameCard
          action="Guardar"
          players={game.players.filter((player) => player !== owner)}
          title={claimTitle(correct)}
          onCancel={() => setOpenCard(null)}
          onName={saveName}
        />
      ) : openCard === 'next' ? (
        <NameCard action="Agregar" title="¿Quién sigue?" onCancel={() => setOpenCard(null)} onName={addNext} />
      ) : owner ? (
        <View>
          <View style={styles.line}>
            <Ionicons accessible={false} color={color} name="checkmark" size={22} />
            <Text style={[styles.lineText, { color }]}>Guardado para {owner}</Text>
            <LinkButton accessibilityLabel={`Cambiar. Guardado para ${owner}`} color={color} onPress={() => setOpenCard('owner')}>Cambiar</LinkButton>
          </View>
          {playerCount === 1 || groupStartedHere ? (
            <View style={styles.line}>
              <Ionicons accessible={false} color={color} name="people-outline" size={22} />
              <Text style={[styles.lineText, { color }]}>{playerCount === 1 ? `Juega ${game.players[0]}` : `Juegan ${playerCount}`}</Text>
              <LinkButton color={color} onPress={() => setOpenCard('next')}>{playerCount === 1 ? 'Agregar a otro' : 'Agregar otro'}</LinkButton>
            </View>
          ) : null}
        </View>
      ) : correct ? (
        <View style={styles.saveLine}>
          <Ionicons accessible={false} color={color} name="bookmark-outline" size={20} />
          <LinkButton color={color} onPress={() => setOpenCard('owner')}>Guardar con un nombre</LinkButton>
        </View>
      ) : null}
    </Page>
  );
}

const styles = StyleSheet.create({
  score: { marginTop: spacing.md },
  title: { fontFamily: fonts.black, fontSize: 34, lineHeight: 39, letterSpacing: -1.2 },
  number: { fontFamily: fonts.black, fontSize: 140, lineHeight: 146, letterSpacing: -6.3, paddingRight: 7, fontVariant: ['tabular-nums'] },
  words: { flexDirection: 'row', flexWrap: 'wrap', columnGap: '4%', rowGap: 10, marginBottom: spacing.xl },
  word: { width: '47%', flexDirection: 'row', gap: spacing.sm },
  passed: { opacity: 0.8 },
  term: { ...typography.bodyStrong, flex: 1, fontSize: 18 },
  line: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  lineText: { ...typography.bodyStrong, flex: 1 },
  saveLine: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
});
