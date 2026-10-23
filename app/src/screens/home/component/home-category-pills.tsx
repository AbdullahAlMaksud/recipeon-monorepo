import React from 'react';
import { Pressable, ScrollView } from 'react-native';
import { useTranslation } from 'react-i18next';

import { Text } from '@/components/shared';
import { CATEGORY_ORDER, getLocalizedCategory } from '@/lib/format';
import type { Category } from '@/lib/types';
import { homeStyles } from './home.styles';

export interface HomeCategoryPillsProps {
  activeCategory: Category | 'all';
  onSelectCategory: (cat: Category | 'all') => void;
  currentLang: string;
}

export const HomeCategoryPills = ({
  activeCategory,
  onSelectCategory,
  currentLang,
}: HomeCategoryPillsProps) => {
  const { t } = useTranslation();

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={homeStyles.categoryScroll}
      contentContainerStyle={homeStyles.categoryRow}>
      {/* "All" Option */}
      <Pressable
        onPress={() => onSelectCategory('all')}
        accessibilityRole="button"
        accessibilityLabel="Show all ingredients"
        style={({ pressed }) => [
          homeStyles.catPill,
          activeCategory === 'all' && homeStyles.catPillActive,
          pressed && homeStyles.pressed,
        ]}>
        <Text
          style={[
            homeStyles.catPillText,
            activeCategory === 'all' && homeStyles.catPillTextActive,
          ]}>
          {t('categories.all', 'সব')}
        </Text>
      </Pressable>

      {/* Categories from CATEGORY_ORDER */}
      {CATEGORY_ORDER.map((cat) => {
        const isSelected = activeCategory === cat;
        const label = getLocalizedCategory(cat, currentLang);
        return (
          <Pressable
            key={cat}
            onPress={() => onSelectCategory(cat)}
            accessibilityRole="button"
            accessibilityLabel={`Filter by ${label}`}
            style={({ pressed }) => [
              homeStyles.catPill,
              isSelected && homeStyles.catPillActive,
              pressed && homeStyles.pressed,
            ]}>
            <Text
              style={[
                homeStyles.catPillText,
                isSelected && homeStyles.catPillTextActive,
              ]}>
              {label}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
};
