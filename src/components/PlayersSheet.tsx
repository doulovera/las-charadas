import { Ionicons } from '@expo/vector-icons';
import { type ComponentRef, useEffect, useRef, useState } from 'react';
import {
  Animated, Easing, Keyboard, KeyboardAvoidingView, Modal, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button, IconButton, LinkButton } from './Buttons';
import { NameCard } from './NameCard';
import { PlayerInput } from './PlayerInput';
import { claimTitle, formatNames, formatPoints } from '../lib/text';
import { getStandings, getTurn } from '../lib/game';
import { useReduceMotion } from '../lib/useReduceMotion';
import { colors, fonts, radii, spacing, typography } from '../theme';
import type { Game, ResolvedDeck } from '../types';

export function PlayersSheet({
  visible,
  game,
  decks,
  lastPlayers,
  onAdd,
  onChoose,
  onClaim,
  onClose,
  onEndGame,
  onRemove,
  onReuse,
}: {
  visible: boolean;
  game: Game;
  decks: ResolvedDeck[];
  /** Who played the last finished game. */
  lastPlayers: string[];
  onAdd: (name: string) => void;
  onChoose: (name: string) => void;
  onClaim: (roundId: string, name: string) => void;
  onClose: () => void;
  onEndGame: () => void;
  onRemove: (name: string) => void;
  onReuse: () => void;
}) {
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const reduceMotion = useReduceMotion();
  const [isMounted, setIsMounted] = useState(visible);
  const [keyboardVisible, setKeyboardVisible] = useState(false);
  const [draft, setDraft] = useState('');
  const [claimedId, setClaimedId] = useState<string | null>(null);
  const progress = useRef(new Animated.Value(0)).current;
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const scrollHeightRef = useRef(0);
  const rowsRef = useRef({ count: game.players.length, bottom: 0 });

  useEffect(() => {
    if (visible) setIsMounted(true);
    Animated.timing(progress, {
      toValue: visible ? 1 : 0,
      duration: reduceMotion ? 0 : 280,
      easing: Easing.bezier(0.2, 0.8, 0.2, 1),
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (!finished || visible) return;
      setIsMounted(false);
      setDraft('');
      setClaimedId(null);
    });
  }, [progress, reduceMotion, visible]);

  useEffect(() => {
    const subscriptions = [
      Keyboard.addListener('keyboardWillShow', () => setKeyboardVisible(true)),
      Keyboard.addListener('keyboardWillHide', () => setKeyboardVisible(false)),
    ];
    return () => subscriptions.forEach((subscription) => subscription.remove());
  }, []);

  const addDraft = () => {
    if (draft.trim()) onAdd(draft);
    setDraft('');
  };

  // Text left in the field counts: they typed it and tapped the button right there.
  const close = () => {
    addDraft();
    Keyboard.dismiss();
    onClose();
  };

  const turn = getTurn(game);
  const points = new Map(getStandings(game).map((standing) => [standing.name, standing.points]));
  const claimed = game.unclaimed.find((round) => round.id === claimedId);
  const hasPlayers = game.players.length > 0;

  return (
    <Modal animationType="none" onRequestClose={close} transparent visible={isMounted}>
      <KeyboardAvoidingView behavior="padding" style={styles.container}>
        <Animated.View style={[StyleSheet.absoluteFill, styles.shade, { opacity: progress }]}>
          <Pressable accessibilityLabel="Cerrar" accessibilityRole="button" onPress={close} style={StyleSheet.absoluteFill} />
        </Animated.View>
        <Animated.View
          accessibilityViewIsModal
          onAccessibilityEscape={close}
          style={[
            styles.sheet,
            {
              marginTop: insets.top + spacing.lg,
              paddingBottom: keyboardVisible ? spacing.md : insets.bottom + spacing.md,
              transform: [{ translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [height, 0] }) }],
            },
          ]}
        >
          {claimed ? (
            <ScrollView alwaysBounceVertical={false} keyboardShouldPersistTaps="handled" style={styles.scroll}>
              <NameCard
                flat
                action="Guardar"
                players={game.players}
                title={claimTitle(claimed.points)}
                onCancel={() => setClaimedId(null)}
                onName={(name) => {
                  onClaim(claimed.id, name);
                  setClaimedId(null);
                }}
              />
            </ScrollView>
          ) : (
            <>
              <View style={styles.titleRow}>
                <Text accessibilityRole="header" maxFontSizeMultiplier={1.3} style={styles.title}>Jugadores</Text>
                {hasPlayers ? <LinkButton onPress={onEndGame}>Terminar partida</LinkButton> : null}
              </View>
              <ScrollView
                ref={scrollRef}
                alwaysBounceVertical={false}
                keyboardShouldPersistTaps="handled"
                onLayout={(event) => { scrollHeightRef.current = event.nativeEvent.layout.height; }}
                style={styles.scroll}
              >
                <Text style={styles.hint}>
                  {hasPlayers ? 'Toca un nombre para darle el turno.' : 'Para llevar turnos y puntos.'}
                </Text>
                {hasPlayers ? (
                  <View
                    onLayout={(event) => {
                      const { y, height: rowsHeight } = event.nativeEvent.layout;
                      const isNew = game.players.length > rowsRef.current.count;
                      rowsRef.current = { count: game.players.length, bottom: y + rowsHeight };
                      // Keeps the name that was just added in view.
                      if (isNew) scrollRef.current?.scrollTo({ y: Math.max(0, y + rowsHeight - scrollHeightRef.current), animated: !reduceMotion });
                    }}
                    style={styles.rows}
                  >
                    {game.players.map((player) => {
                      const isNext = player === turn;
                      const color = isNext ? colors.white : colors.ink;
                      const score = formatPoints(points.get(player) ?? 0);
                      return (
                        <View key={player} style={[styles.row, isNext && styles.rowNext]}>
                          <Pressable
                            accessibilityHint={isNext ? undefined : 'Le da el turno'}
                            accessibilityLabel={`${player}, ${isNext ? 'le toca, ' : ''}${score}`}
                            accessibilityRole="button"
                            accessibilityState={{ selected: isNext }}
                            onPress={() => onChoose(player)}
                            style={({ pressed }) => [styles.player, pressed && styles.pressed]}
                          >
                            <Text maxFontSizeMultiplier={1.3} numberOfLines={1} style={[styles.playerName, { color }]}>{player}</Text>
                            {isNext ? <Text maxFontSizeMultiplier={1.3} style={[styles.next, { color }]}>Le toca</Text> : null}
                            <Text maxFontSizeMultiplier={1.3} style={[styles.points, { color }]}>{score}</Text>
                          </Pressable>
                          <IconButton
                            icon={<Ionicons color={color} name="close" size={22} />}
                            label={`Quitar a ${player}`}
                            onPress={() => onRemove(player)}
                          />
                        </View>
                      );
                    })}
                  </View>
                ) : lastPlayers.length ? (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Usar estos nombres de la última vez: ${formatNames(lastPlayers)}`}
                    onPress={onReuse}
                    style={({ pressed }) => [styles.reuse, pressed && styles.pressed]}
                  >
                    <Text style={styles.reuseLead}>La última vez</Text>
                    <Text style={styles.reuseNames}>{formatNames(lastPlayers)}</Text>
                    <Text style={styles.reuseAction}>Usar estos nombres</Text>
                  </Pressable>
                ) : null}
                {game.unclaimed.length ? (
                  <View style={styles.unclaimed}>
                    <Text accessibilityRole="header" style={styles.unclaimedTitle}>Rondas sin nombre</Text>
                    {game.unclaimed.map((round) => {
                      const deck = decks.find((item) => item.id === round.deckId);
                      const label = `${deck ? `${deck.title}, ` : ''}${formatPoints(round.points)}`;
                      return (
                        <Pressable
                          key={round.id}
                          accessibilityLabel={`${label}. Poner nombre`}
                          accessibilityRole="button"
                          onPress={() => setClaimedId(round.id)}
                          style={({ pressed }) => [styles.unclaimedRow, pressed && styles.pressed]}
                        >
                          <View style={[styles.swatch, { backgroundColor: deck?.color ?? colors.line }]} />
                          <Text style={styles.unclaimedText}>{label}</Text>
                          <Text style={styles.unclaimedAction}>Poner nombre</Text>
                        </Pressable>
                      );
                    })}
                  </View>
                ) : null}
              </ScrollView>
              <PlayerInput action="Agregar" value={draft} onChange={setDraft} onSubmit={addDraft} />
              <Button onPress={close}>Listo</Button>
            </>
          )}
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'flex-end' },
  shade: { backgroundColor: 'rgba(20,26,51,0.55)' },
  sheet: {
    flexShrink: 1,
    gap: spacing.md,
    paddingHorizontal: 20,
    paddingTop: spacing.lg,
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    backgroundColor: colors.paper,
  },
  scroll: { flexGrow: 0, flexShrink: 1 },
  titleRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', columnGap: spacing.md },
  title: { ...typography.title, color: colors.ink },
  hint: { ...typography.body, color: colors.ink, marginBottom: spacing.md },
  rows: { gap: 6 },
  row: { flexDirection: 'row', alignItems: 'center', paddingRight: spacing.xs, borderRadius: radii.md, backgroundColor: colors.table },
  rowNext: { backgroundColor: colors.ink },
  player: { flex: 1, minHeight: 50, flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingLeft: spacing.lg, paddingVertical: spacing.xs },
  pressed: { opacity: 0.6 },
  playerName: { flexShrink: 1, fontFamily: fonts.extraBold, fontSize: 20, lineHeight: 26, letterSpacing: -0.4 },
  next: { fontFamily: fonts.medium, fontSize: 16, lineHeight: 21 },
  points: { ...typography.bodyStrong, marginLeft: 'auto' },
  reuse: { gap: 2, padding: spacing.lg, borderRadius: radii.md, backgroundColor: colors.table },
  reuseLead: { fontFamily: fonts.medium, fontSize: 16, lineHeight: 21, color: colors.ink },
  reuseNames: { ...typography.heading, color: colors.ink },
  reuseAction: { ...typography.bodyStrong, marginTop: 6, textDecorationLine: 'underline', color: colors.ink },
  unclaimed: { marginTop: spacing.lg },
  unclaimedTitle: { ...typography.bodyStrong, fontFamily: fonts.extraBold, color: colors.ink },
  unclaimedRow: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.xs },
  swatch: { width: 18, height: 24, borderRadius: 5 },
  unclaimedText: { flex: 1, fontFamily: fonts.medium, fontSize: 17, lineHeight: 22, color: colors.ink },
  unclaimedAction: { ...typography.bodyStrong, textDecorationLine: 'underline', color: colors.ink },
});
