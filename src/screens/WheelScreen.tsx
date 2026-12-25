import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { Button, IconButton } from '../components/Buttons';
import { FitText } from '../components/FitText';
import { MIME_LABEL_LIMIT, WheelFace } from '../components/WheelFace';
import { splitLines } from '../lib/text';
import { useReduceMotion } from '../lib/useReduceMotion';
import { HUB_RADIUS, LABEL_LINE_HEIGHT, labelLayout, nextRotation, segmentAt } from '../lib/wheel';
import { colors, fonts, spacing } from '../theme';
import type { ResolvedDeck } from '../types';

const SPIN_MS = 2600;
const LABEL_LIMIT = 0.95;
const POINTER = { width: 48, height: 46, overlap: 18 };
const MAX_SIZE = 420;

export function WheelScreen({
  decks,
  hapticsEnabled,
  onClose,
  onPlay,
}: {
  decks: ResolvedDeck[];
  hapticsEnabled: boolean;
  onClose: () => void;
  onPlay: (deckId: string) => void;
}) {
  const insets = useSafeAreaInsets();
  const reduceMotion = useReduceMotion();
  const [area, setArea] = useState({ width: 0, height: 0 });
  /** Null while it spins. */
  const [drawn, setDrawn] = useState<ResolvedDeck | null>(null);
  const rotation = useRef(new Animated.Value(0)).current;
  const restingRef = useRef(0);

  const spin = useCallback(() => {
    setDrawn(null);
    const target = nextRotation(restingRef.current, decks.length);
    restingRef.current = target;
    Animated.timing(rotation, {
      toValue: target,
      duration: reduceMotion ? 0 : SPIN_MS,
      delay: reduceMotion ? 300 : 0,
      easing: Easing.bezier(0.12, 0.7, 0.1, 1),
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (!finished) return;
      const deck = decks[segmentAt(target, decks.length)]!;
      setDrawn(deck);
      AccessibilityInfo.announceForAccessibility(`Salió ${deck.title}`);
      if (hapticsEnabled) void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    });
  }, [decks, hapticsEnabled, reduceMotion, rotation]);

  // Only the first time: after that it spins when asked.
  const spinRef = useRef(spin);
  useEffect(() => {
    spinRef.current();
    return () => rotation.stopAnimation();
  }, [rotation]);

  const size = Math.max(0, Math.min(area.width, area.height - POINTER.height + POINTER.overlap, MAX_SIZE));
  const radius = size / 2;
  const hub = radius * HUB_RADIUS * 2;
  const turn = rotation.interpolate({ inputRange: [0, 360], outputRange: ['0deg', '360deg'] });
  const counterTurn = rotation.interpolate({ inputRange: [0, 360], outputRange: ['0deg', '-360deg'] });

  return (
    <View style={[styles.page, { paddingTop: insets.top + spacing.xs, paddingBottom: insets.bottom + spacing.sm }]}>
      <View style={styles.close}>
        <IconButton label="Cerrar la ruleta" icon={<Ionicons color={colors.ink} name="close" size={28} />} onPress={onClose} />
      </View>
      <View accessible accessibilityLabel={drawn ? `Salió ${drawn.title}` : 'Elige la ruleta'} accessibilityRole="header" style={styles.result}>
        <Text maxFontSizeMultiplier={1.2} style={styles.lead}>{drawn ? 'Salió' : 'Elige'}</Text>
        <FitText color={colors.ink} max={92}>{drawn ? drawn.title : 'la ruleta'}</FitText>
      </View>

      <View
        aria-hidden
        onLayout={(event) => setArea(event.nativeEvent.layout)}
        style={styles.wheelArea}
      >
        {size ? (
          <View style={{ width: size, height: size + POINTER.height - POINTER.overlap }}>
            <Animated.View style={[styles.disc, { width: size, height: size, transform: [{ rotate: turn }] }]}>
              <WheelFace detailed decks={decks} size={size} />
              {decks.map((deck, index) => {
                const lines = splitLines(deck.title);
                const { fontSize, distance } = labelLayout(lines, deck.silent ? MIME_LABEL_LIMIT : LABEL_LIMIT, decks.length);
                const angle = ((index + 0.5) * 2 * Math.PI) / decks.length;
                const boxWidth = radius;
                const lineHeight = fontSize * radius * LABEL_LINE_HEIGHT;
                const boxHeight = lineHeight * lines.length;
                return (
                  <Animated.View
                    key={deck.id}
                    style={[
                      styles.label,
                      {
                        width: boxWidth,
                        height: boxHeight,
                        left: radius + Math.sin(angle) * distance * radius - boxWidth / 2,
                        top: radius - Math.cos(angle) * distance * radius - boxHeight / 2,
                        // Turned back against the disc, like the cabins of a Ferris wheel.
                        transform: [{ rotate: counterTurn }],
                      },
                    ]}
                  >
                    <Text
                      allowFontScaling={false}
                      style={[styles.labelText, { color: deck.onColor, fontSize: fontSize * radius, lineHeight, letterSpacing: fontSize * radius * -0.04 }]}
                    >
                      {lines.join('\n')}
                    </Text>
                  </Animated.View>
                );
              })}
            </Animated.View>
            <View
              style={[
                styles.hub,
                { width: hub, height: hub, borderRadius: hub / 2, left: radius - hub / 2, bottom: radius - hub / 2 },
              ]}
            />
            <Svg height={POINTER.height} style={[styles.pointer, { left: radius - POINTER.width / 2 }]} viewBox="0 0 56 54" width={POINTER.width}>
              <Path
                d="M6 4h44a4 4 0 0 1 3.4 6L31 48a4 4 0 0 1-6.8 0L2.6 10A4 4 0 0 1 6 4Z"
                fill={colors.paper}
                stroke={colors.ink}
                strokeWidth={6}
              />
            </Svg>
          </View>
        ) : null}
      </View>

      <View
        aria-hidden={!drawn}
        pointerEvents={drawn ? 'auto' : 'none'}
        style={[styles.actions, !drawn && styles.hidden]}
      >
        <View style={styles.spinAgain}><Button variant="outline" onPress={spin}>Girar otra vez</Button></View>
        <View style={styles.action}>
          <Button
            onPress={() => {
              if (drawn) onPlay(drawn.id);
            }}
          >
            Jugar
          </Button>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.paper },
  close: { alignItems: 'flex-end', paddingRight: spacing.md },
  // Fixed, so the wheel doesn't move when the result changes the size of the text.
  result: { minHeight: 140, paddingHorizontal: spacing.xl },
  lead: { fontFamily: fonts.black, fontSize: 34, lineHeight: 38, letterSpacing: -1.2, color: colors.ink },
  wheelArea: { flex: 1, alignItems: 'center', justifyContent: 'center', marginHorizontal: spacing.xs },
  disc: { position: 'absolute', bottom: 0, left: 0 },
  label: { position: 'absolute', alignItems: 'center', justifyContent: 'center' },
  labelText: { fontFamily: fonts.black, textAlign: 'center' },
  hub: { position: 'absolute', borderWidth: 6, borderColor: colors.ink, backgroundColor: colors.paper },
  pointer: { position: 'absolute', top: 0 },
  actions: { flexDirection: 'row', alignItems: 'stretch', gap: spacing.md, paddingHorizontal: 20, paddingTop: spacing.lg },
  spinAgain: { flex: 1.25 },
  action: { flex: 1 },
  hidden: { opacity: 0 },
});
