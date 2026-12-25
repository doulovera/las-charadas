import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';

import { RegionPicker } from '../components/RegionPicker';
import { Page, ScreenHeader } from '../components/Screen';
import { regionExamples } from '../data/decks';
import { getRegion } from '../data/regions';
import { colors, fonts, radii, spacing, typography } from '../theme';
import type { Preferences, RegionCode } from '../types';

export function SettingsScreen({
  preferences,
  onBack,
  onChange,
  onPractice,
}: {
  preferences: Preferences;
  onBack: () => void;
  onChange: (changes: Partial<Preferences>) => void;
  onPractice: () => void;
}) {
  const [pickerVisible, setPickerVisible] = useState(false);
  const region = getRegion(preferences.region);

  const selectRegion = (code: RegionCode) => {
    onChange({ region: code });
    setPickerVisible(false);
  };

  return (
    <Page>
      <ScreenHeader title="Ajustes" onBack={onBack} />

      <Text accessibilityRole="header" style={styles.sectionTitle}>Tu español</Text>
      <View style={styles.group}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`País: ${region.name}. Cambiar.`}
          onPress={() => setPickerVisible(true)}
          style={({ pressed }) => [styles.row, pressed && styles.pressed]}
        >
          <Text style={styles.flag}>{region.flag}</Text>
          <View style={styles.copy}>
            <Text style={styles.rowTitle}>{region.name}</Text>
            <Text numberOfLines={1} style={styles.rowValue}>{regionExamples(preferences.region).join(', ')}</Text>
          </View>
          <Ionicons color={colors.muted} name="chevron-forward" size={20} />
        </Pressable>
      </View>
      <Text style={styles.footnote}>Cambia las palabras de las tarjetas. La app sigue en español.</Text>

      <Text accessibilityRole="header" style={styles.sectionTitle}>Durante la ronda</Text>
      <View style={styles.group}>
        <View style={styles.row}>
          <Text style={styles.toggleLabel}>Sonidos</Text>
          <Switch
            accessibilityLabel="Sonidos"
            onValueChange={(value) => onChange({ soundEnabled: value })}
            trackColor={{ false: colors.line, true: colors.correct }}
            value={preferences.soundEnabled}
          />
        </View>
        <View style={[styles.row, styles.rowDivider]}>
          <Text style={styles.toggleLabel}>Vibración</Text>
          <Switch
            accessibilityLabel="Vibración"
            onValueChange={(value) => onChange({ hapticsEnabled: value })}
            trackColor={{ false: colors.line, true: colors.correct }}
            value={preferences.hapticsEnabled}
          />
        </View>
        <Pressable
          accessibilityLabel="Practicar los movimientos"
          accessibilityRole="button"
          onPress={onPractice}
          style={({ pressed }) => [styles.row, styles.rowDivider, pressed && styles.pressed]}
        >
          <Text style={styles.toggleLabel}>Practicar los movimientos</Text>
          <Ionicons color={colors.muted} name="chevron-forward" size={20} />
        </Pressable>
      </View>

      <View style={styles.about}>
        <Text style={styles.aboutTitle}>Las Charadas 1.0</Text>
        <Text style={styles.aboutText}>
          Para jugar en persona. No necesita cuenta ni internet, y todo se guarda en este teléfono.
        </Text>
      </View>

      <RegionPicker visible={pickerVisible} selected={preferences.region} onSelect={selectRegion} onClose={() => setPickerVisible(false)} />
    </Page>
  );
}

const styles = StyleSheet.create({
  sectionTitle: { ...typography.heading, color: colors.ink, marginBottom: spacing.md, marginTop: spacing.xl },
  group: { backgroundColor: colors.paper, borderRadius: radii.card, overflow: 'hidden' },
  row: { minHeight: 60, flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.lg, paddingVertical: spacing.md },
  rowDivider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.line },
  pressed: { backgroundColor: colors.lineSoft },
  flag: { fontSize: 28, marginRight: spacing.md },
  copy: { flex: 1, marginRight: spacing.sm },
  rowTitle: { fontFamily: fonts.bold, fontSize: 17, lineHeight: 22, color: colors.ink },
  rowValue: { ...typography.small, color: colors.muted },
  footnote: { ...typography.small, color: colors.muted, marginTop: spacing.sm, marginBottom: spacing.lg },
  toggleLabel: { fontFamily: fonts.bold, fontSize: 17, lineHeight: 22, color: colors.ink, flex: 1 },
  about: { marginTop: spacing.xxxl },
  aboutTitle: { ...typography.bodyStrong, color: colors.ink },
  aboutText: { ...typography.small, color: colors.muted, marginTop: spacing.xs },
});
