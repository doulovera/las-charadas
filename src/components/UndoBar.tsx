import { useEffect, useRef } from 'react';
import { AccessibilityInfo, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, deckPalette, fonts, radii, spacing, typography } from '../theme';

const VISIBLE_MS = 10000;
/** VoiceOver needs time to announce it and to get to the button. */
const VISIBLE_WITH_SCREEN_READER_MS = 40000;

/** Sits under the screen instead of over it, so it never covers a button. */
export function UndoBar({ message, onUndo, onDismiss }: { message: string; onUndo: () => void; onDismiss: () => void }) {
  const insets = useSafeAreaInsets();
  const dismissRef = useRef(onDismiss);
  useEffect(() => {
    dismissRef.current = onDismiss;
  }, [onDismiss]);

  useEffect(() => {
    let isGone = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    // Waits for the sheet to close: VoiceOver drops what is said while the focus moves.
    const announcement = setTimeout(() => AccessibilityInfo.announceForAccessibility(`${message}. Botón Deshacer al final de la pantalla.`), 700);
    void AccessibilityInfo.isScreenReaderEnabled().then((screenReader) => {
      if (isGone) return;
      timer = setTimeout(() => dismissRef.current(), screenReader ? VISIBLE_WITH_SCREEN_READER_MS : VISIBLE_MS);
    });
    return () => {
      isGone = true;
      clearTimeout(announcement);
      clearTimeout(timer);
    };
  }, [message]);

  return (
    <View style={[styles.wrap, { paddingBottom: insets.bottom + spacing.sm }]}>
      <View style={styles.bar}>
        <Text maxFontSizeMultiplier={1.6} style={styles.message}>{message}</Text>
        <Pressable accessibilityRole="button" onPress={onUndo} style={({ pressed }) => [styles.undo, pressed && styles.pressed]}>
          <Text maxFontSizeMultiplier={1.6} style={styles.undoLabel}>Deshacer</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: spacing.lg, paddingTop: spacing.sm, backgroundColor: colors.table },
  bar: { minHeight: 60, flexDirection: 'row', alignItems: 'center', paddingLeft: spacing.lg, paddingRight: spacing.sm, borderRadius: radii.md, backgroundColor: colors.ink },
  message: { ...typography.bodyStrong, flex: 1, paddingVertical: spacing.sm, color: colors.white },
  undo: { minHeight: 48, justifyContent: 'center', paddingHorizontal: spacing.md },
  undoLabel: { ...typography.bodyStrong, fontFamily: fonts.extraBold, color: deckPalette.marigold.color },
  pressed: { opacity: 0.6 },
});
