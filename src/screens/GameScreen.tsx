import { Ionicons } from '@expo/vector-icons';
import { useAudioPlayer } from 'expo-audio';
import * as Haptics from 'expo-haptics';
import { useKeepAwake } from 'expo-keep-awake';
import * as ScreenOrientation from 'expo-screen-orientation';
import { DeviceMotion } from 'expo-sensors';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { LinkButton } from '../components/Buttons';
import { GestureBand, ROUND_BAND_HEIGHT, START_BAND_HEIGHT } from '../components/GestureBand';
import { MimeStripes } from '../components/MimeStripes';
import { dealCards } from '../data/decks';
import { splitLines } from '../lib/text';
import { angleDelta, PRACTICE_START, TILT_REARM, TILT_TRIGGER, trackPractice, type PracticeStep } from '../lib/tilt';
import { colors, fonts, radii, spacing, typography } from '../theme';
import type { AnswerStatus, Preferences, ResolvedDeck, RoundAnswer, RoundResult, SeenCards } from '../types';

type GameMode = 'practice' | 'ready' | 'countdown' | 'playing';

const DURATIONS = [30, 60, 90];
const TIME_TRACK_HEIGHT = 8;
const MIME_EDGE_WIDTH = 24;
const WORD_SIZE = 112;
const COUNTDOWN_SIZE = 180;
/** Kept free on the right of the start screen for the close button. */
const CLOSE_SPACE = 64;

/** VoiceOver's way to answer when the bands aren't there to be tapped. */
const ANSWER_ACTIONS = [
  { name: 'correct', label: 'La adiviné' },
  { name: 'passed', label: 'Paso' },
];

// The no-break spaces keep the last words of a title together.
const PRACTICE_COPY: Record<PracticeStep, { title: string; text: string }> = {
  up: { title: 'Prueba: inclina el teléfono hacia\u00a0arriba', text: 'Así avisas que adivinaste' },
  down: { title: 'Ahora inclínalo hacia abajo', text: 'Así pasas a la siguiente palabra' },
};

export function GameScreen({
  deck,
  playerName,
  initialDuration,
  startsWithPractice,
  preferences,
  seenCards,
  onExit,
  onFinish,
  onPracticed,
  onStart,
}: {
  deck: ResolvedDeck;
  /** Empty when nobody's name is on the round. */
  playerName: string;
  initialDuration: number;
  startsWithPractice: boolean;
  preferences: Preferences;
  seenCards: SeenCards;
  /** Left before the round started. */
  onExit: () => void;
  onFinish: (result: RoundResult, shownCardIds: string[]) => void;
  onPracticed: () => void;
  onStart: () => void;
}) {
  useKeepAwake();
  const insets = useSafeAreaInsets();
  const [cards] = useState(() => dealCards(deck.cards, seenCards));
  const [mode, setMode] = useState<GameMode>(startsWithPractice ? 'practice' : 'ready');
  const [practiceStep, setPracticeStep] = useState<PracticeStep>('up');
  const [duration, setDuration] = useState(initialDuration);
  const [countdown, setCountdown] = useState(3);
  const [timeLeft, setTimeLeft] = useState(initialDuration);
  const [cardIndex, setCardIndex] = useState(0);
  const [feedback, setFeedback] = useState<AnswerStatus | null>(null);
  const [motionAvailable, setMotionAvailable] = useState(true);
  /** Height between the bands. */
  const [middleHeight, setMiddleHeight] = useState(0);
  const [wordAreaHeight, setWordAreaHeight] = useState(0);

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
  const modeRef = useRef<GameMode>(mode);
  const practiceStepRef = useRef<PracticeStep>('up');
  const practiceTiltRef = useRef(PRACTICE_START);
  const advanceTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const recordAnswerRef = useRef<(status: AnswerStatus) => void>(() => undefined);
  const completePracticeRef = useRef<(step: PracticeStep) => void>(() => undefined);

  const currentCard = cards[cardIndex % cards.length]!;
  const wordLines = useMemo(() => splitLines(currentCard.term), [currentCard.term]);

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
      deck,
      duration,
      playerName,
      id: `${Date.now()}`,
      playedAt: new Date().toISOString(),
      answers: answersRef.current,
    }, [...shownCardIdsRef.current]);
  }, [deck, duration, onFinish, playerName]);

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
        setTimeLeft(duration);
        setMode('playing');
      } else {
        setCountdown((value) => value - 1);
      }
    }, 850);
    return () => clearTimeout(timer);
  }, [countdown, duration, mode, preferences.hapticsEnabled, preferences.soundEnabled, tickPlayer]);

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

  const finishPractice = () => {
    // Set here too, so a reading that arrives before the next render isn't taken for practice.
    modeRef.current = 'ready';
    setMode('ready');
    onPracticed();
  };

  const completePractice = (step: PracticeStep) => {
    if (modeRef.current !== 'practice' || practiceStepRef.current !== step) return;
    if (preferences.soundEnabled) {
      const player = step === 'up' ? correctPlayer : passPlayer;
      void player.seekTo(0);
      player.play();
    }
    if (preferences.hapticsEnabled) void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    if (step === 'down') {
      finishPractice();
      return;
    }
    practiceStepRef.current = 'down';
    setPracticeStep('down');
    AccessibilityInfo.announceForAccessibility(`${PRACTICE_COPY.down.title}. ${PRACTICE_COPY.down.text}`);
  };

  useEffect(() => {
    recordAnswerRef.current = recordAnswer;
    completePracticeRef.current = completePractice;
  });

  useEffect(() => {
    let subscription: ReturnType<typeof DeviceMotion.addListener> | undefined;
    let hasLeft = false;
    void DeviceMotion.isAvailableAsync().then((available) => {
      if (hasLeft) return;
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
        if (modeRef.current === 'practice') {
          // Upright, gravity runs along the phone and this tilt means nothing.
          const gy = withGravity.y - (measurement.acceleration?.y ?? 0);
          if (Math.abs(gy) > Math.hypot(gx, gz)) return;
          const step = practiceStepRef.current;
          const { state, done } = trackPractice(practiceTiltRef.current, step, tilt);
          practiceTiltRef.current = state;
          if (done) completePracticeRef.current(step);
          return;
        }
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
    return () => {
      hasLeft = true;
      subscription?.remove();
    };
  }, []);

  const startCountdown = () => {
    setCountdown(3);
    setMode('countdown');
    onStart();
  };

  const confirmExit = () => {
    Alert.alert('¿Terminar la ronda?', 'Se guardarán las tarjetas que ya jugaron.', [
      { text: 'Seguir jugando', style: 'cancel' },
      { text: 'Terminar', style: 'destructive', onPress: finishRound },
    ]);
  };

  const { color: deckColor, onColor: onDeck, silent } = deck;
  const paddingLeft = Math.max(insets.left, silent ? MIME_EDGE_WIDTH : 0);
  const paddingRight = Math.max(insets.right, silent ? MIME_EDGE_WIDTH : 0);
  const mimeEdges = silent ? (
    <>
      <MimeStripes count={15} style={[styles.mimeEdge, { left: 0 }]} />
      <MimeStripes count={15} style={[styles.mimeEdge, { right: 0 }]} />
    </>
  ) : null;

  if (mode === 'practice' || mode === 'ready') {
    const isPractice = mode === 'practice';
    const onUp = isPractice && practiceStep === 'up';
    const onDown = isPractice && practiceStep === 'down';
    const noMotion = motionAvailable ? null : (
      <Text maxFontSizeMultiplier={1.4} style={[styles.noMotion, isPractice && styles.centered, { color: onDeck }]}>
        Este teléfono no detecta movimiento. Juega con los botones de la pantalla.
      </Text>
    );
    return (
      <View style={[styles.screen, { backgroundColor: deckColor }]}>
        <StatusBar hidden />
        <GestureBand
          done={onDown}
          gesture="up"
          height={START_BAND_HEIGHT}
          silent={silent}
          onPress={onUp ? () => completePractice('up') : undefined}
        />
        <View onLayout={(event) => setMiddleHeight(event.nativeEvent.layout.height)} style={styles.middle}>
          {mimeEdges}
          <ScrollView
            alwaysBounceVertical={false}
            contentContainerStyle={[styles.startContent, { paddingLeft: paddingLeft + spacing.lg, paddingRight: paddingRight + CLOSE_SPACE }]}
          >
            {isPractice ? (
              // Centered on the screen, not on what the close button leaves.
              <View style={[styles.practice, { marginLeft: CLOSE_SPACE - spacing.lg }]}>
                <Text accessibilityRole="header" maxFontSizeMultiplier={1.2} style={[styles.startTitle, styles.centered, { color: onDeck }]}>
                  {PRACTICE_COPY[practiceStep].title}
                </Text>
                <Text maxFontSizeMultiplier={1.4} style={[styles.practiceText, { color: onDeck }]}>{PRACTICE_COPY[practiceStep].text}</Text>
                {noMotion}
                <LinkButton accessibilityLabel="Saltar la práctica" color={onDeck} onPress={finishPractice}>Saltar</LinkButton>
              </View>
            ) : (
              <>
                <View style={styles.startCopy}>
                  <Text accessibilityRole="header" maxFontSizeMultiplier={1.2} style={[styles.startTitle, { color: onDeck }]}>
                    {playerName ? `${playerName}, ponte el teléfono en\u00a0la\u00a0frente` : 'Ponte el teléfono en\u00a0la\u00a0frente'}
                  </Text>
                  {noMotion}
                </View>
                <View style={styles.startControls}>
                  <View accessibilityLabel="Duración" accessibilityRole="radiogroup" style={styles.durations}>
                    {DURATIONS.map((value) => {
                      const isSelected = value === duration;
                      return (
                        <Pressable
                          key={value}
                          accessibilityLabel={`${value} segundos`}
                          accessibilityRole="radio"
                          accessibilityState={{ checked: isSelected }}
                          onPress={() => setDuration(value)}
                          style={({ pressed }) => [styles.duration, isSelected && { borderColor: onDeck }, pressed && styles.pressed]}
                        >
                          <Text maxFontSizeMultiplier={1.3} style={[styles.durationLabel, { color: onDeck }]}>{value} s</Text>
                        </Pressable>
                      );
                    })}
                  </View>
                  <Pressable
                    accessibilityRole="button"
                    onPress={startCountdown}
                    style={({ pressed }) => [styles.startButton, { backgroundColor: onDeck }, pressed && styles.pressed]}
                  >
                    <Text maxFontSizeMultiplier={1.4} style={[styles.startLabel, { color: onDeck === colors.white ? deck.back : colors.white }]}>Empezar</Text>
                  </Pressable>
                </View>
              </>
            )}
          </ScrollView>
          <Pressable
            accessibilityLabel="Salir de la ronda"
            accessibilityRole="button"
            onPress={onExit}
            style={[styles.closeButton, { right: paddingRight + spacing.sm }]}
          >
            <Ionicons color={onDeck} name="close" size={30} />
          </Pressable>
        </View>
        <GestureBand
          dimmed={onUp}
          gesture="down"
          height={START_BAND_HEIGHT}
          silent={silent}
          onPress={onDown ? () => completePractice('down') : undefined}
        />
      </View>
    );
  }

  if (mode === 'countdown') {
    // Shrinks with the space between the bands, so the hints always fit around it.
    const numberSize = Math.min(COUNTDOWN_SIZE, Math.max(80, middleHeight - (silent ? 84 : 44)));
    return (
      <View style={[styles.screen, { backgroundColor: deckColor }]}>
        <StatusBar hidden />
        <GestureBand gesture="up" height={START_BAND_HEIGHT} silent={silent} />
        <View onLayout={(event) => setMiddleHeight(event.nativeEvent.layout.height)} style={[styles.middle, styles.countdown]}>
          {mimeEdges}
          {/* The phone is already on the forehead: the group is who reads this. */}
          {silent ? <Text maxFontSizeMultiplier={1.1} style={[styles.countdownRule, { color: onDeck }]}>Nadie habla</Text> : null}
          <Text
            accessibilityLiveRegion="assertive"
            allowFontScaling={false}
            style={[styles.countdownNumber, { color: onDeck, fontSize: numberSize, lineHeight: numberSize }]}
          >
            {countdown}
          </Text>
          <Text maxFontSizeMultiplier={1.1} style={[styles.countdownHint, { color: onDeck }]}>
            {silent ? 'Actúen la palabra, sin sonidos' : 'Quédate quieto: esta posición será el centro'}
          </Text>
        </View>
        <GestureBand gesture="down" height={START_BAND_HEIGHT} silent={silent} />
      </View>
    );
  }

  const isCorrect = feedback === 'correct';
  // Mime rounds are played on ink, so passing flashes white instead to stay noticeable.
  const restingColor = silent ? colors.ink : colors.paper;
  const passColor = silent ? colors.paper : colors.pass;
  const surface = feedback ? (isCorrect ? colors.correct : passColor) : restingColor;
  const foreground = surface === colors.paper ? colors.ink : colors.white;
  const timeColor = feedback || silent ? foreground : deckColor;
  const urgent = timeLeft <= 10;
  const remaining = `${Math.max(0, Math.min(1, timeLeft / duration)) * 100}%` as const;
  const wordSize = wordAreaHeight ? Math.min(WORD_SIZE, Math.floor(wordAreaHeight / wordLines.length / 1.15)) : WORD_SIZE;

  // The tilts are known by now, so the bands only stay where they are the only way to answer.
  const hasBands = !motionAvailable;
  // The bands cover the safe areas above and below. Without them, the round has to.
  const edges = hasBands ? { top: 0, bottom: 0, left: 0, right: 0 } : insets;

  return (
    <View style={[styles.screen, { backgroundColor: surface }]}>
      <StatusBar hidden />
      {hasBands ? (
        <GestureBand
          gesture="up"
          height={ROUND_BAND_HEIGHT}
          silent={silent}
          onPress={feedback ? undefined : () => recordAnswer('correct')}
        />
      ) : null}
      <View
        style={[
          styles.middle,
          {
            paddingTop: edges.top + TIME_TRACK_HEIGHT,
            paddingBottom: edges.bottom,
            paddingLeft: paddingLeft + spacing.lg,
            paddingRight: paddingRight + spacing.sm,
          },
        ]}
      >
        {feedback ? null : mimeEdges}
        <View
          pointerEvents="none"
          style={[styles.timeTrack, { top: edges.top, left: edges.left, right: edges.right }, silent && styles.timeTrackSilent]}
        >
          <View style={[styles.timeFill, { width: remaining, backgroundColor: timeColor }, feedback && styles.timeFillFeedback]} />
        </View>

        <View style={styles.gameHeader}>
          <Text
            accessibilityLabel={`${timeLeft} segundos`}
            accessibilityLiveRegion={timeLeft <= 5 ? 'assertive' : 'none'}
            maxFontSizeMultiplier={1.2}
            style={[styles.timerText, { color: urgent && !feedback ? colors.urgent : foreground }]}
          >
            {timeLeft}
          </Text>
          <View style={styles.roundInfo}>
            <Text maxFontSizeMultiplier={1.3} numberOfLines={1} style={[styles.roundName, { color: foreground }]}>
              {playerName ? `${playerName}, ${deck.title}` : deck.title}
            </Text>
            {silent && !feedback ? (
              <View style={styles.silentHint}>
                <Ionicons accessible={false} color={foreground} name="volume-mute" size={22} />
                <Text maxFontSizeMultiplier={1.3} style={[styles.roundName, { color: foreground }]}>Sin hablar</Text>
              </View>
            ) : null}
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel="Terminar ronda" onPress={confirmExit} style={styles.gameClose}>
            <Ionicons color={foreground} name="close" size={28} />
          </Pressable>
        </View>

        {/* The actions go here because iOS ignores them on a Text. */}
        <View
          accessible
          accessibilityActions={hasBands ? undefined : ANSWER_ACTIONS}
          accessibilityLabel={feedback ? (isCorrect ? '¡Correcto!' : 'Paso') : currentCard.term}
          onAccessibilityAction={(event) => recordAnswer(event.nativeEvent.actionName === 'correct' ? 'correct' : 'passed')}
          onLayout={(event) => setWordAreaHeight(event.nativeEvent.layout.height)}
          style={styles.wordArea}
        >
          {feedback ? (
            <View accessibilityLiveRegion="assertive" style={styles.feedbackContent}>
              <Ionicons accessible={false} color={foreground} name={isCorrect ? 'checkmark' : 'arrow-down'} size={64} />
              <Text maxFontSizeMultiplier={1.2} style={[styles.feedbackTitle, { color: foreground }]}>{isCorrect ? '¡Correcto!' : 'Paso'}</Text>
            </View>
          ) : (
            <Text
              adjustsFontSizeToFit
              allowFontScaling={false}
              minimumFontScale={0.25}
              numberOfLines={wordLines.length}
              style={[
                styles.word,
                { color: foreground, fontSize: wordSize, lineHeight: Math.floor(wordSize * 1.05), letterSpacing: wordSize * -0.032 },
              ]}
            >
              {wordLines.join('\n')}
            </Text>
          )}
        </View>
      </View>
      {hasBands ? (
        <GestureBand
          gesture="down"
          height={ROUND_BAND_HEIGHT}
          silent={silent}
          onPress={feedback ? undefined : () => recordAnswer('passed')}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  middle: { flex: 1 },
  mimeEdge: { top: 0, bottom: 0, width: MIME_EDGE_WIDTH },
  closeButton: { position: 'absolute', top: spacing.sm, width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.8 },
  startContent: { flexGrow: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.xl, paddingVertical: spacing.sm },
  startCopy: { flex: 1, maxWidth: 400 },
  startTitle: { fontFamily: fonts.black, fontSize: 38, lineHeight: 41, letterSpacing: -1.5 },
  centered: { textAlign: 'center' },
  noMotion: { ...typography.bodyStrong, marginTop: spacing.sm },
  practice: { flex: 1, alignItems: 'center' },
  practiceText: { ...typography.heading, textAlign: 'center', marginTop: spacing.sm, marginBottom: spacing.xs },
  startControls: { width: 290, gap: spacing.md },
  durations: { flexDirection: 'row', gap: 6 },
  duration: { flex: 1, minHeight: 48, alignItems: 'center', justifyContent: 'center', borderRadius: radii.md, borderWidth: 3, borderColor: 'transparent' },
  durationLabel: { fontFamily: fonts.extraBold, fontSize: 19, lineHeight: 24 },
  startButton: { minHeight: 72, alignItems: 'center', justifyContent: 'center', borderRadius: radii.md },
  startLabel: { fontFamily: fonts.black, fontSize: 26, lineHeight: 32, letterSpacing: -0.8 },
  countdown: { alignItems: 'center', justifyContent: 'center' },
  countdownRule: { ...typography.title },
  countdownNumber: { fontFamily: fonts.black, letterSpacing: -6 },
  countdownHint: { ...typography.bodyStrong, opacity: 0.9 },
  timeTrack: { position: 'absolute', height: TIME_TRACK_HEIGHT, backgroundColor: 'rgba(20,26,51,0.08)' },
  timeTrackSilent: { backgroundColor: '#4A5170' },
  timeFill: { height: '100%' },
  timeFillFeedback: { opacity: 0.45 },
  gameHeader: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  timerText: { fontFamily: fonts.black, fontSize: 34, lineHeight: 38, letterSpacing: -1, minWidth: 56, fontVariant: ['tabular-nums'] },
  roundInfo: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.lg },
  roundName: { ...typography.bodyStrong, flexShrink: 1 },
  gameClose: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  wordArea: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: spacing.xl },
  word: { fontFamily: fonts.black, textAlign: 'center' },
  feedbackContent: { alignItems: 'center' },
  feedbackTitle: { fontFamily: fonts.black, fontSize: 56, lineHeight: 62, letterSpacing: -1.8, marginTop: spacing.xs },
  silentHint: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
});
