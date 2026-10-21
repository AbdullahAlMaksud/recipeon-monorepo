import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { Text } from '@/components/text';
import { toLocalizedNumber } from '@/lib/format';
import type { Nutrition } from '@/lib/types';

interface NutritionTableProps {
  nutrition: Nutrition;
  lang?: string;
}

export function NutritionTable({ nutrition, lang = 'bn' }: NutritionTableProps) {
  const isBn = lang !== 'en';

  const rows = [
    {
      label: isBn ? 'প্রোটিন' : 'Protein',
      value: `${toLocalizedNumber(nutrition.protein, lang)} ${isBn ? 'গ্রাম' : 'g'}`,
      highlight: true,
      tag: 'build',
    },
    {
      label: isBn ? 'কার্বোহাইড্রেট' : 'Carbs',
      value: `${toLocalizedNumber(nutrition.carbs, lang)} ${isBn ? 'গ্রাম' : 'g'}`,
      highlight: false,
      tag: 'energy',
    },
    {
      label: isBn ? 'ফ্যাট' : 'Fat',
      value: `${toLocalizedNumber(nutrition.fat, lang)} ${isBn ? 'গ্রাম' : 'g'}`,
      highlight: false,
      tag: 'lipid',
    },
    {
      label: isBn ? 'খাদ্যআঁশ' : 'Dietary Fiber',
      value: `${toLocalizedNumber(nutrition.fiber, lang)} ${isBn ? 'গ্রাম' : 'g'}`,
      highlight: false,
      tag: 'digest',
    },
    {
      label: isBn ? 'সোডিয়াম' : 'Sodium',
      value: `${toLocalizedNumber(nutrition.sodium, lang)} ${isBn ? 'মিগ্রা' : 'mg'}`,
      highlight: false,
      tag: 'mineral',
    },
  ];

  return (
    <View style={styles.container}>
      {/* Serving Header */}
      <View style={styles.headerRow}>
        <View style={styles.headerLeft}>
          <Text weight="bold" size="title" style={styles.headerTitle}>
            {isBn ? 'পুষ্টি উপাদান ও ক্যালোরি' : 'Nutritional Value'}
          </Text>
          <Text size="caption" tone="muted">
            {isBn ? 'পরিবেশন আকার: ' : 'Serving size: '}
            {nutrition.servingSize}
          </Text>
        </View>

        {/* Big Calorie Box */}
        <View style={styles.calorieBox}>
          <Text size="heading" weight="bold" style={styles.calorieNumber}>
            {toLocalizedNumber(nutrition.calories, lang)}
          </Text>
          <Text size="caption" style={styles.calorieLabel}>
            {isBn ? 'ক্যালোরি' : 'kcal'}
          </Text>
        </View>
      </View>

      {/* Macros Grid */}
      <View style={styles.grid}>
        {rows.map((row, idx) => (
          <View
            key={`nut-${idx}`}
            style={[
              styles.row,
              idx < rows.length - 1 && styles.rowDivider,
            ]}>
            <View style={styles.rowLeft}>
              <View style={styles.bullet} />
              <Text weight={row.highlight ? 'semibold' : 'regular'} style={styles.rowLabel}>
                {row.label}
              </Text>
            </View>
            <Text weight="bold" style={styles.rowValue}>
              {row.value}
            </Text>
          </View>
        ))}
      </View>

      <Text size="caption" tone="muted" style={styles.aiFootnote}>
        {isBn
          ? '※ এআই দ্বারা আনুমানিক গণনা করা পুষ্টিমান'
          : '※ Estimated nutritional breakdown by AI'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  container: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: theme.spacing.lg,
    gap: theme.spacing.md,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: theme.spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  headerLeft: {
    flex: 1,
    gap: 4,
  },
  headerTitle: {
    color: theme.colors.text,
  },
  calorieBox: {
    backgroundColor: theme.colors.primarySoft,
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.primary,
  },
  calorieNumber: {
    color: theme.colors.primary,
    lineHeight: 28,
  },
  calorieLabel: {
    color: theme.colors.primary,
    fontWeight: '600',
    marginTop: -2,
  },
  grid: {
    gap: 2,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
  },
  rowDivider: {
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  bullet: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: theme.colors.primary,
  },
  rowLabel: {
    color: theme.colors.text,
  },
  rowValue: {
    color: theme.colors.text,
  },
  aiFootnote: {
    marginTop: 2,
    fontStyle: 'italic',
  },
}));
