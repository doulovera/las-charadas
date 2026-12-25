import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { fonts } from '../theme';

const TRACKING = -0.045;
// Filling the exact width would let rounding cut the last letters.
const FILL = 0.97;

/** One line in Black, as large as its container allows up to `max`. */
export function FitText({ children, max, color }: { children: string; max: number; color: string }) {
  const [room, setRoom] = useState(0);
  const [naturalWidth, setNaturalWidth] = useState(0);
  const isMeasured = room > 0 && naturalWidth > 0;
  const size = isMeasured ? Math.min(max, Math.floor((max * room * FILL) / naturalWidth)) : max;
  const textStyle = (fontSize: number) => ({
    fontSize,
    // Leaves room for accented capitals.
    lineHeight: Math.ceil(fontSize * 1.1),
    letterSpacing: fontSize * TRACKING,
    // The tracking after the last letter would otherwise cut into it.
    paddingRight: Math.ceil(fontSize * -TRACKING),
  });
  return (
    <View onLayout={(event) => setRoom(event.nativeEvent.layout.width)}>
      <View aria-hidden pointerEvents="none" style={styles.ruler}>
        <Text
          allowFontScaling={false}
          numberOfLines={1}
          onLayout={(event) => setNaturalWidth(event.nativeEvent.layout.width)}
          style={[styles.text, textStyle(max)]}
        >
          {children}
        </Text>
      </View>
      <Text adjustsFontSizeToFit allowFontScaling={false} numberOfLines={1} style={[styles.text, textStyle(size), { color, opacity: isMeasured ? 1 : 0 }]}>
        {children}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  // A row much wider than the screen, so the text takes its natural width.
  ruler: { position: 'absolute', width: 4000, flexDirection: 'row', opacity: 0 },
  text: { fontFamily: fonts.black },
});
