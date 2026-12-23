import { Ionicons } from '@expo/vector-icons';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { IconButton } from './Buttons';
import { regionExamples } from '../data/decks';
import { REGIONS } from '../data/regions';
import { colors, fonts, radii, spacing, typography } from '../theme';
import type { RegionCode } from '../types';

export function RegionPicker({
  visible,
  selected,
  onSelect,
  onClose,
}: {
  visible: boolean;
  selected: RegionCode;
  onSelect: (region: RegionCode) => void;
  onClose: () => void;
}) {
  const insets = useSafeAreaInsets();
  return (
    <Modal animationType="slide" presentationStyle="pageSheet" visible={visible} onRequestClose={onClose}>
      <View style={[styles.page, { paddingBottom: insets.bottom + spacing.lg }]}>
        <View style={styles.titleRow}>
          <Text accessibilityRole="header" style={styles.title}>Elige tu país</Text>
          <IconButton label="Cerrar" icon={<Ionicons color={colors.ink} name="close" size={26} />} onPress={onClose} />
        </View>
        <Text style={styles.subtitle}>Las tarjetas usarán las palabras de ese país.</Text>
        <View accessibilityRole="radiogroup" style={styles.list}>
          {REGIONS.map((region, index) => {
            const isSelected = selected === region.code;
            return (
              <Pressable
                key={region.code}
                accessibilityRole="radio"
                accessibilityState={{ checked: isSelected }}
                onPress={() => onSelect(region.code)}
                style={({ pressed }) => [styles.row, index > 0 && styles.rowDivider, pressed && styles.pressed]}
              >
                <Text style={styles.flag}>{region.flag}</Text>
                <View style={styles.rowCopy}>
                  <Text style={styles.name}>{region.name}</Text>
                  <Text numberOfLines={1} style={styles.examples}>{regionExamples(region.code).join(', ')}</Text>
                </View>
                {isSelected ? <Ionicons color={colors.ink} name="checkmark" size={24} /> : null}
              </Pressable>
            );
          })}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.table, paddingHorizontal: spacing.xl, paddingTop: spacing.xl },
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginRight: -spacing.md },
  title: { ...typography.title, color: colors.ink },
  subtitle: { ...typography.body, color: colors.muted, marginTop: spacing.xs, marginBottom: spacing.xl },
  list: { borderRadius: radii.card, backgroundColor: colors.paper, overflow: 'hidden' },
  row: { minHeight: 64, paddingHorizontal: spacing.lg, flexDirection: 'row', alignItems: 'center' },
  rowDivider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.line },
  pressed: { backgroundColor: colors.lineSoft },
  flag: { fontSize: 26, marginRight: spacing.md },
  rowCopy: { flex: 1, marginRight: spacing.sm },
  name: { fontFamily: fonts.bold, fontSize: 17, lineHeight: 22, color: colors.ink },
  examples: { ...typography.small, color: colors.muted },
});
