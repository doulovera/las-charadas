import { Ionicons } from '@expo/vector-icons';
import type { PropsWithChildren, ReactNode } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { IconButton } from './Buttons';
import { colors, fonts, spacing } from '../theme';

export function Page({
  children,
  scroll = true,
  bottom,
}: PropsWithChildren<{ scroll?: boolean; bottom?: ReactNode }>) {
  const insets = useSafeAreaInsets();
  const content = (
    <View style={[styles.content, { paddingTop: insets.top + spacing.sm, paddingBottom: bottom ? spacing.xl : insets.bottom + spacing.xl }]}>
      {children}
    </View>
  );

  return (
    <View style={styles.page}>
      {scroll ? <ScrollView automaticallyAdjustKeyboardInsets contentContainerStyle={styles.grow} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>{content}</ScrollView> : content}
      {bottom ? <View style={[styles.bottom, { paddingBottom: insets.bottom + spacing.sm }]}>{bottom}</View> : null}
    </View>
  );
}

export function ScreenHeader({
  title,
  onBack,
  right,
}: {
  title?: string;
  onBack?: () => void;
  right?: ReactNode;
}) {
  return (
    <View style={styles.header}>
      <View style={styles.headerSide}>
        {onBack ? <IconButton label="Volver" icon={<Ionicons color={colors.ink} name="chevron-back" size={26} />} onPress={onBack} /> : null}
      </View>
      <Text accessibilityRole="header" numberOfLines={1} style={styles.headerTitle}>{title}</Text>
      <View style={[styles.headerSide, styles.headerRight]}>{right}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.table },
  grow: { flexGrow: 1 },
  content: { flexGrow: 1, paddingHorizontal: spacing.xl },
  bottom: {
    backgroundColor: colors.table,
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
  headerRight: { alignItems: 'flex-end' },
  headerTitle: { fontFamily: fonts.extraBold, fontSize: 16, lineHeight: 21, color: colors.ink, textAlign: 'center', flex: 1 },
});
