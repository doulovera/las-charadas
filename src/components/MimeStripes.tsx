import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors } from '../theme';

/** The mime's striped shirt: marks the decks that are played without speaking. */
export function MimeStripes({ count, style }: { count: number; style?: StyleProp<ViewStyle> }) {
  return (
    <View pointerEvents="none" style={[styles.stripes, style]}>
      {Array.from({ length: count }, (_, index) => (
        <View key={index} style={[styles.stripe, { backgroundColor: index % 2 === 0 ? colors.paper : colors.ink }]} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  stripes: { position: 'absolute', overflow: 'hidden' },
  stripe: { flex: 1 },
});
