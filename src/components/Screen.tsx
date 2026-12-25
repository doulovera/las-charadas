import { Ionicons } from '@expo/vector-icons';
import type { PropsWithChildren, ReactNode } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { IconButton } from './Buttons';
import { colors, fonts, spacing } from '../theme';

export function Page({
  children,
  color = colors.table,
  bottom,
}: PropsWithChildren<{ color?: string; bottom?: ReactNode }>) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.page, { backgroundColor: color }]}>
      <ScrollView
        alwaysBounceVertical={false}
        automaticallyAdjustKeyboardInsets
        contentContainerStyle={styles.grow}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.content, { paddingTop: insets.top + spacing.sm, paddingBottom: bottom ? spacing.lg : insets.bottom + spacing.xl }]}>
          {children}
        </View>
      </ScrollView>
      {bottom ? <View style={[styles.bottom, { paddingBottom: insets.bottom + spacing.sm }]}>{bottom}</View> : null}
    </View>
  );
}

export function ScreenHeader({
  title,
  onBack,
}: {
  title: string;
  onBack: () => void;
}) {
  return (
    <View style={styles.header}>
      <View style={styles.headerSide}>
        <IconButton label="Volver" icon={<Ionicons color={colors.ink} name="chevron-back" size={26} />} onPress={onBack} />
      </View>
      <Text accessibilityRole="header" numberOfLines={1} style={styles.headerTitle}>{title}</Text>
      <View style={styles.headerSide} />
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  grow: { flexGrow: 1 },
  content: { flexGrow: 1, paddingHorizontal: spacing.xl },
  bottom: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    gap: spacing.xs,
  },
  header: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: -spacing.md,
    marginBottom: spacing.lg,
  },
  headerSide: { width: 60, alignItems: 'flex-start' },
  headerTitle: { fontFamily: fonts.extraBold, fontSize: 16, lineHeight: 21, color: colors.ink, textAlign: 'center', flex: 1 },
});
