import { Ionicons } from '@expo/vector-icons';
import { useAudioPlayer } from 'expo-audio';
import * as Haptics from 'expo-haptics';
import { useKeepAwake } from 'expo-keep-awake';
import * as ScreenOrientation from 'expo-screen-orientation';
import { DeviceMotion } from 'expo-sensors';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MimeStripes } from '../components/MimeStripes';
import { dealCards } from '../data/decks';
import { colors, fonts, radii, spacing, typography } from '../theme';
import type { AnswerStatus, Preferences, RoundAnswer, RoundConfig, RoundResult, SeenCards } from '../types';

type GameMode = 'calibrating' | 'countdown' | 'playing';

// Tilt (radians) past the centre that counts as a gesture, and how close to the centre
// the phone has to come back before the next gesture is accepted.
const TILT_TRIGGER = 0.52;
const TILT_REARM = 0.2;

const TIME_TRACK_HEIGHT = 8;
const MIME_EDGE_WIDTH = 24;

/**
 * Lays a card's term out in at most two lines, breaking only between words and
 * keeping the two lines as even as possible. With the line count fixed, iOS can't
 * split a long word across lines (e.g. "supermercad / o"): if a word doesn't fit,
 * the text shrinks instead.
 */
function cardLines(term: string): string[] {
  const words = term.trim().split(/\s+/);
  if (words.length < 2) return [term.trim()];
  let best: string[] = [term.trim()];
  let bestWidth = Infinity;
  for (let index = 1; index < words.length; index += 1) {
    const first = words.slice(0, index).join(' ');
    const second = words.slice(index).join(' ');
    const width = Math.max(first.length, second.length);
    if (width < bestWidth) {
      bestWidth = width;
      best = [first, second];
    }
  }
  return best;
}

/** Shortest signed difference between two angles, in (-π, π]. */
function angleDelta(angle: number, reference: number) {
  const delta = angle - reference;
  return Math.atan2(Math.sin(delta), Math.cos(delta));
}

export function GameScreen({
  config,
  preferences,
  seenCards,
  onFinish,
}: {
  config: RoundConfig;
  preferences: Preferences;
  seenCards: SeenCards;
  onFinish: (result: RoundResult, shownCardIds: string[]) => void;
}) {
  useKeepAwake();
  const insets = useSafeAreaInsets();
  const [cards] = useState(() => dealCards(config.deck.cards, seenCards));
  const [mode, setMode] = useState<GameMode>('calibrating');
  const [countdown, setCountdown] = useState(3);
  const [timeLeft, setTimeLeft] = useState(config.duration);
  const [cardIndex, setCardIndex] = useState(0);
  const [feedback, setFeedback] = useState<AnswerStatus | null>(null);
  const [motionAvailable, setMotionAvailable] = useState(true);

  const correctPlayer = useAudioPlayer(require('../../assets/sounds/correct.wav'));
  const passPlayer = useAudioPlayer(require('../../assets/sounds/pass.wav'));
  const tickPlayer = useAudioPlayer(require('../../assets/sounds/tick.wav'));

  // Forward/back tilt of the phone around its long edge, taken from the gravity vector.
  const latestTiltRef = useRef(0);
  const neutralTiltRef = useRef(0);
  const motionArmedRef = useRef(true);
  const answersRef = useRef<RoundAnswer[]>([]);
  const shownCardIdsRef = useRef(new Set<string>());
  const finishedRef = useRef(false);
  const feedbackRef = useRef<AnswerStatus | null>(null);
  const modeRef = useRef<GameMode>('calibrating');
  const advanceTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const recordAnswerRef = useRef<(status: AnswerStatus) => void>(() => undefined);

  const currentCard = cards[cardIndex % cards.length]!;
  const wordLines = useMemo(() => cardLines(currentCard.term), [currentCard.term]);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  // Includes the card left on screen when time runs out: the group already saw it.
  useEffect(() => {
    if (mode === 'playing') shownCardIdsRef.current.add(currentCard.id);
  }, [currentCard.id, mode]);

  useEffect(() => {
    void ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.LANDSCAPE_LEFT);
    return () => {
      void ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP);
      if (advanceTimeoutRef.current) clearTimeout(advanceTimeoutRef.current);
    };
  }, []);

  const finishRound = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    onFinish({
      ...config,
      id: `${Date.now()}`,
      playedAt: new Date().toISOString(),
      answers: answersRef.current,
    }, [...shownCardIdsRef.current]);
  }, [config, onFinish]);

  useEffect(() => {
    if (mode !== 'playing') return;
    const timer = setInterval(() => setTimeLeft((value) => Math.max(0, value - 1)), 1000);
    return () => clearInterval(timer);
  }, [mode]);

  useEffect(() => {
    if (mode === 'playing' && timeLeft === 0) finishRound();
  }, [finishRound, mode, timeLeft]);

  useEffect(() => {
    if (mode !== 'countdown') return;
    if (preferences.soundEnabled) {
      void tickPlayer.seekTo(0);
      tickPlayer.play();
    }
    if (preferences.hapticsEnabled) void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    const timer = setTimeout(() => {
      if (countdown === 1) {
        // The centre is taken now, when the phone is already on the forehead,
        // not when the button was pressed with the phone still in hand.
        neutralTiltRef.current = latestTiltRef.current;
        motionArmedRef.current = true;
        setTimeLeft(config.duration);
        setMode('playing');
      } else {
        setCountdown((value) => value - 1);
      }
    }, 850);
    return () => clearTimeout(timer);
  }, [config.duration, countdown, mode, preferences.hapticsEnabled, preferences.soundEnabled, tickPlayer]);

  const recordAnswer = useCallback((status: AnswerStatus) => {
    if (modeRef.current !== 'playing' || feedbackRef.current || finishedRef.current) return;
    feedbackRef.current = status;
    setFeedback(status);
    answersRef.current = [...answersRef.current, { ...currentCard, status }];

    if (preferences.soundEnabled) {
      const player = status === 'correct' ? correctPlayer : passPlayer;
      void player.seekTo(0);
      player.play();
    }
    if (preferences.hapticsEnabled) {
      void Haptics.notificationAsync(
        status === 'correct' ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Warning,
      );
    }

    advanceTimeoutRef.current = setTimeout(() => {
      setCardIndex((index) => index + 1);
      feedbackRef.current = null;
      setFeedback(null);
    }, 430);
  }, [correctPlayer, currentCard, passPlayer, preferences.hapticsEnabled, preferences.soundEnabled]);

  useEffect(() => {
    recordAnswerRef.current = recordAnswer;
  }, [recordAnswer]);

  useEffect(() => {
    let subscription: ReturnType<typeof DeviceMotion.addListener> | undefined;
    void DeviceMotion.isAvailableAsync().then((available) => {
      setMotionAvailable(available);
      if (!available) return;
      DeviceMotion.setUpdateInterval(80);
      subscription = DeviceMotion.addListener((measurement) => {
        // Gravity alone (minus the user's own movement), in the phone's frame.
        // Unlike the Euler roll angle, atan2 of gravity stays smooth when the phone
        // is held upright, which is exactly where it sits during a round.
        const withGravity = measurement.accelerationIncludingGravity;
        if (!withGravity) return;
        const gx = withGravity.x - (measurement.acceleration?.x ?? 0);
        const gz = withGravity.z - (measurement.acceleration?.z ?? 0);
        const tilt = Math.atan2(gx, -gz);
        latestTiltRef.current = tilt;
        if (modeRef.current !== 'playing') return;
        const delta = angleDelta(tilt, neutralTiltRef.current);
        if (!motionArmedRef.current) {
          if (Math.abs(delta) < TILT_REARM) motionArmedRef.current = true;
          return;
        }
        if (delta > TILT_TRIGGER) {
          motionArmedRef.current = false;
          recordAnswerRef.current('passed');
        } else if (delta < -TILT_TRIGGER) {
          motionArmedRef.current = false;
          recordAnswerRef.current('correct');
        }
      });
    });
    return () => subscription?.remove();
  }, []);

  const startCountdown = () => {
    setCountdown(3);
    setMode('countdown');
  };

  const confirmExit = () => {
    Alert.alert('¿Terminar la ronda?', 'Se guardarán las tarjetas que ya jugaron.', [
      { text: 'Seguir jugando', style: 'cancel' },
      { text: 'Terminar', style: 'destructive', onPress: finishRound },
    ]);
  };

  const onDeck = config.deck.onColor;
  const { silent } = config.deck;
  const paddingLeft = Math.max(insets.left, silent ? MIME_EDGE_WIDTH : 0);
  const paddingRight = Math.max(insets.right, silent ? MIME_EDGE_WIDTH : 0);
  const mimeEdges = silent ? (
    <>
      <MimeStripes count={15} style={[styles.mimeEdge, { left: 0 }]} />
      <MimeStripes count={15} style={[styles.mimeEdge, { right: 0 }]} />
    </>
  ) : null;

  if (mode === 'calibrating') {
    return (
      <View
        style={[
          styles.readyScreen,
          {
            backgroundColor: config.deck.color,
            paddingTop: insets.top + spacing.lg,
            paddingBottom: insets.bottom + spacing.lg,
            paddingLeft: paddingLeft + spacing.xxl,
            paddingRight: paddingRight + spacing.xxl,
          },
        ]}
      >
        <StatusBar hidden />
        {mimeEdges}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Salir de la ronda"
          hitSlop={8}
          onPress={confirmExit}
          style={[styles.closeButton, { top: insets.top + spacing.md, right: paddingRight + spacing.lg }]}
        >
          <Ionicons color={onDeck} name="close" size={30} />
        </Pressable>
        <View style={styles.readyCopy}>
          <Text accessibilityRole="header" style={[styles.readyTitle, { color: onDeck }]}>Ponte el iPhone en la frente</Text>
          <Text style={[styles.readyText, { color: onDeck }]}>
            Toca Empezar y colócalo con la pantalla hacia el grupo. Al terminar la cuenta atrás, esa posición será el centro.
          </Text>
          {!motionAvailable ? (
            <Text style={[styles.noMotion, { color: onDeck }]}>Este iPhone no detecta movimiento. Juega con los botones de la pantalla.</Text>
          ) : null}
          <Pressable
            accessibilityRole="button"
            onPress={startCountdown}
            style={({ pressed }) => [styles.calibrateButton, { backgroundColor: onDeck }, pressed && styles.pressed]}
          >
            <Text style={[styles.calibrateLabel, { color: config.deck.color }]}>Empezar</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  if (mode === 'countdown') {
    return (
      <View style={[styles.countdownScreen, { backgroundColor: config.deck.color }]}>
        <StatusBar hidden />
        {mimeEdges}
        {/* The phone is already on the forehead: the group is who reads this. */}
        {silent ? <Text style={[styles.countdownRule, { color: onDeck }]}>Nadie habla</Text> : null}
        <Text accessibilityLiveRegion="assertive" style={[styles.countdownNumber, { color: onDeck }]}>{countdown}</Text>
        <Text style={[styles.countdownHint, { color: onDeck }]}>
          {silent ? 'Actúen la palabra, sin sonidos' : 'Quédate quieto: esta posición será el centro'}
        </Text>
      </View>
    );
  }

  const isCorrect = feedback === 'correct';
  // Mime rounds are played on ink, so passing flashes white instead to stay noticeable.
  const restingColor = silent ? colors.ink : colors.paper;
  const passColor = silent ? colors.paper : colors.pass;
  const surface = feedback ? (isCorrect ? colors.correct : passColor) : restingColor;
  const foreground = surface === colors.paper ? colors.ink : colors.white;
  const timeColor = feedback || silent ? foreground : config.deck.color;
  const urgent = timeLeft <= 10;
  const remaining = `${Math.max(0, Math.min(1, timeLeft / config.duration)) * 100}%` as const;

  return (
    <View
      style={[
        styles.game,
        {
          backgroundColor: surface,
          paddingTop: insets.top + spacing.md,
          paddingBottom: insets.bottom + spacing.md,
          paddingLeft: paddingLeft + spacing.lg,
          paddingRight: paddingRight + spacing.lg,
        },
      ]}
    >
      <StatusBar hidden />
      {feedback ? null : mimeEdges}
      <View pointerEvents="none" style={[styles.timeTrack, silent && styles.timeTrackSilent]}>
        <View style={[styles.timeFill, { width: remaining, backgroundColor: timeColor }, feedback && styles.timeFillFeedback]} />
      </View>

      <View style={styles.gameHeader}>
        <Text
          accessibilityLabel={`${timeLeft} segundos`}
          accessibilityLiveRegion={timeLeft <= 5 ? 'assertive' : 'none'}
          style={[styles.timerText, { color: urgent && !feedback ? colors.urgent : foreground }]}
        >
          {timeLeft}
        </Text>
        <Text numberOfLines={1} style={[styles.roundName, { color: foreground }]}>
          {config.playerName ? `${config.playerName}, ${config.deck.title}` : config.deck.title}
        </Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Terminar ronda" hitSlop={10} onPress={confirmExit} style={styles.gameClose}>
          <Ionicons color={foreground} name="close" size={28} />
        </Pressable>
      </View>

      <View style={styles.wordArea}>
        {feedback ? (
          <View accessibilityLiveRegion="assertive" style={styles.feedbackContent}>
            <Ionicons color={foreground} name={isCorrect ? 'checkmark' : 'arrow-forward'} size={64} />
            <Text style={[styles.feedbackTitle, { color: foreground }]}>{isCorrect ? '¡Correcto!' : 'Paso'}</Text>
          </View>
        ) : (
          <Text
            accessibilityLabel={currentCard.term}
            adjustsFontSizeToFit
            minimumFontScale={0.25}
            numberOfLines={wordLines.length}
            style={[styles.word, { color: foreground }]}
          >
            {wordLines.join('\n')}
          </Text>
        )}
      </View>

      <View style={[styles.controls, feedback && styles.controlsHidden]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Pasar tarjeta"
          disabled={Boolean(feedback)}
          onPress={() => recordAnswer('passed')}
          style={({ pressed }) => [styles.controlButton, styles.passButton, { borderColor: foreground }, pressed && (silent ? styles.pressed : styles.passPressed)]}
        >
          <Text style={[styles.controlLabel, { color: foreground }]}>Pasar</Text>
        </Pressable>
        {silent ? (
          <View style={styles.silentHint}>
            <Ionicons color={foreground} name="volume-mute" size={24} />
            <Text style={[styles.controlLabel, { color: foreground }]}>Sin hablar</Text>
          </View>
        ) : (
          <Text style={styles.neutralText}>Inclina o toca</Text>
        )}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Marcar como correcta"
          disabled={Boolean(feedback)}
          onPress={() => recordAnswer('correct')}
          style={({ pressed }) => [styles.controlButton, styles.correctButton, pressed && styles.pressed]}
        >
          <Text style={[styles.controlLabel, { color: colors.white }]}>Correcto</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  readyScreen: { flex: 1, justifyContent: 'center' },
  closeButton: { position: 'absolute', width: 48, height: 48, alignItems: 'center', justifyContent: 'center', zIndex: 1 },
  readyCopy: { maxWidth: 560 },
  readyTitle: { fontFamily: fonts.black, fontSize: 40, lineHeight: 43, letterSpacing: -1.3 },
  readyText: { ...typography.body, marginTop: spacing.sm, opacity: 0.9 },
  noMotion: { ...typography.bodyStrong, marginTop: spacing.md },
  calibrateButton: { alignSelf: 'flex-start', minWidth: 220, height: 58, paddingHorizontal: spacing.xl, borderRadius: radii.md, alignItems: 'center', justifyContent: 'center', marginTop: spacing.xl },
  calibrateLabel: { fontFamily: fonts.extraBold, fontSize: 18, lineHeight: 22 },
  pressed: { opacity: 0.8 },
  countdownScreen: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  mimeEdge: { top: 0, bottom: 0, width: MIME_EDGE_WIDTH },
  countdownRule: { ...typography.title },
  countdownNumber: { fontFamily: fonts.black, fontSize: 180, lineHeight: 190, letterSpacing: -6 },
  countdownHint: { ...typography.bodyStrong, opacity: 0.9 },
  game: { flex: 1 },
  timeTrack: { position: 'absolute', top: 0, left: 0, right: 0, height: TIME_TRACK_HEIGHT, backgroundColor: 'rgba(20,26,51,0.08)' },
  timeTrackSilent: { backgroundColor: '#4A5170' },
  timeFill: { height: '100%' },
  timeFillFeedback: { opacity: 0.45 },
  gameHeader: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  timerText: { fontFamily: fonts.black, fontSize: 34, lineHeight: 38, letterSpacing: -1, minWidth: 56, fontVariant: ['tabular-nums'] },
  roundName: { ...typography.bodyStrong, flex: 1, textAlign: 'center' },
  gameClose: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  wordArea: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: spacing.xxl },
  word: { fontFamily: fonts.black, fontSize: 112, lineHeight: 118, textAlign: 'center', letterSpacing: -3.6 },
  feedbackContent: { alignItems: 'center' },
  feedbackTitle: { fontFamily: fonts.black, fontSize: 56, lineHeight: 62, letterSpacing: -1.8, marginTop: spacing.xs },
  controls: { minHeight: 62, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md },
  controlsHidden: { opacity: 0 },
  controlButton: { height: 58, minWidth: 160, paddingHorizontal: spacing.xl, borderRadius: radii.md, alignItems: 'center', justifyContent: 'center' },
  passButton: { borderWidth: 2 },
  passPressed: { backgroundColor: colors.lineSoft },
  correctButton: { backgroundColor: colors.correct },
  controlLabel: { fontFamily: fonts.extraBold, fontSize: 18, lineHeight: 22 },
  silentHint: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  neutralText: { ...typography.label, color: colors.muted },
});
