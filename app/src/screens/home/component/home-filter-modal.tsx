import Ionicons from '@react-native-vector-icons/ionicons';
import React, { useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';

import { Text } from '@/components/shared';
import { CATEGORY_ORDER, getLocalizedCategory } from '@/lib/format';
import type { IngredientFilterOptions } from '@/services';

export interface HomeFilterModalProps {
  visible: boolean;
  currentFilters: IngredientFilterOptions;
  onApply: (newFilters: IngredientFilterOptions) => void;
  onClose: () => void;
  currentLang: string;
}

export const HomeFilterModal = ({
  visible,
  currentFilters,
  onApply,
  onClose,
  currentLang,
}: HomeFilterModalProps) => {
  const { t } = useTranslation();
  const { theme } = useUnistyles();
  const insets = useSafeAreaInsets();

  const [selectedCategory, setSelectedCategory] = useState<string>(
    currentFilters.category || 'all',
  );
  const [selectedStaple, setSelectedStaple] = useState<'false' | 'true' | 'all'>(
    currentFilters.staple || 'false',
  );
  const [selectedSortBy, setSelectedSortBy] = useState<'category' | 'nameBn' | 'nameEn'>(
    (currentFilters.sortBy as any) || 'category',
  );
  const [selectedOrder, setSelectedOrder] = useState<'asc' | 'desc'>(
    currentFilters.order || 'asc',
  );

  const handleReset = () => {
    setSelectedCategory('all');
    setSelectedStaple('false');
    setSelectedSortBy('category');
    setSelectedOrder('asc');
  };

  const handleApply = () => {
    onApply({
      category: selectedCategory,
      staple: selectedStaple,
      sortBy: selectedSortBy,
      order: selectedOrder,
    });
    onClose();
  };

  const stapleOptions: { label: string; value: 'false' | 'true' | 'all' }[] = [
    { label: currentLang === 'en' ? 'Cooking items' : 'রান্নার মূল উপকরণ', value: 'false' },
    { label: currentLang === 'en' ? 'Pantry staples' : 'মসলা ও তেল', value: 'true' },
    { label: currentLang === 'en' ? 'All items' : 'সব আইটেম', value: 'all' },
  ];

  const sortOptions: { label: string; value: 'category' | 'nameBn' | 'nameEn' }[] = [
    { label: currentLang === 'en' ? 'By Category' : 'ক্যাটাগরি অনুসারে', value: 'category' },
    { label: currentLang === 'en' ? 'Bangla Name (অ-হ)' : 'বাংলা নাম (অ-হ)', value: 'nameBn' },
    { label: currentLang === 'en' ? 'English Name (A-Z)' : 'ইংরেজি নাম (A-Z)', value: 'nameEn' },
  ];

  const orderOptions: { label: string; value: 'asc' | 'desc' }[] = [
    { label: currentLang === 'en' ? 'Ascending (A-Z)' : 'আরোহী (সোজা)', value: 'asc' },
    { label: currentLang === 'en' ? 'Descending (Z-A)' : 'অবরোহী (উল্টো)', value: 'desc' },
  ];

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}>
      <View
        style={[
          styles.container,
          {
            paddingTop: Math.max(insets.top, 16),
            paddingBottom: Math.max(insets.bottom, 16),
          },
        ]}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <View style={styles.headerIconBox}>
              <Ionicons name="options-outline" size={20} color={theme.colors.primary} />
            </View>
            <Text size="heading" weight="bold" style={styles.headerTitle}>
              {currentLang === 'en' ? 'Filter Ingredients' : 'উপকরণ ফিল্টার'}
            </Text>
          </View>
          <Pressable
            onPress={onClose}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel="Close filter modal"
            style={styles.closeBtn}>
            <Ionicons name="close" size={22} color={theme.colors.text} />
          </Pressable>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}>
          {/* Section 1: Staple type */}
          <View style={styles.section}>
            <Text weight="bold" style={styles.sectionHeading}>
              {currentLang === 'en' ? 'Item Type' : 'উপকরণের ধরন'}
            </Text>
            <View style={styles.chipsRow}>
              {stapleOptions.map((opt) => {
                const isSelected = selectedStaple === opt.value;
                return (
                  <Pressable
                    key={opt.value}
                    onPress={() => setSelectedStaple(opt.value)}
                    accessibilityRole="button"
                    style={[
                      styles.chip,
                      isSelected && styles.chipActive,
                    ]}>
                    <Text
                      weight={isSelected ? 'bold' : 'medium'}
                      style={[
                        styles.chipText,
                        isSelected && styles.chipTextActive,
                      ]}>
                      {opt.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* Section 2: Category */}
          <View style={styles.section}>
            <Text weight="bold" style={styles.sectionHeading}>
              {currentLang === 'en' ? 'Category' : 'ক্যাটাগরি'}
            </Text>
            <View style={styles.chipsGrid}>
              <Pressable
                onPress={() => setSelectedCategory('all')}
                accessibilityRole="button"
                style={[
                  styles.chip,
                  selectedCategory === 'all' && styles.chipActive,
                ]}>
                <Text
                  weight={selectedCategory === 'all' ? 'bold' : 'medium'}
                  style={[
                    styles.chipText,
                    selectedCategory === 'all' && styles.chipTextActive,
                  ]}>
                  {t('categories.all', 'সব')}
                </Text>
              </Pressable>

              {CATEGORY_ORDER.map((cat) => {
                const isSelected = selectedCategory === cat;
                const label = getLocalizedCategory(cat, currentLang);
                return (
                  <Pressable
                    key={cat}
                    onPress={() => setSelectedCategory(cat)}
                    accessibilityRole="button"
                    style={[
                      styles.chip,
                      isSelected && styles.chipActive,
                    ]}>
                    <Text
                      weight={isSelected ? 'bold' : 'medium'}
                      style={[
                        styles.chipText,
                        isSelected && styles.chipTextActive,
                      ]}>
                      {label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* Section 3: Sort By */}
          <View style={styles.section}>
            <Text weight="bold" style={styles.sectionHeading}>
              {currentLang === 'en' ? 'Sort By' : 'সাজানোর নিয়ম'}
            </Text>
            <View style={styles.chipsRow}>
              {sortOptions.map((opt) => {
                const isSelected = selectedSortBy === opt.value;
                return (
                  <Pressable
                    key={opt.value}
                    onPress={() => setSelectedSortBy(opt.value)}
                    accessibilityRole="button"
                    style={[
                      styles.chip,
                      isSelected && styles.chipActive,
                    ]}>
                    <Text
                      weight={isSelected ? 'bold' : 'medium'}
                      style={[
                        styles.chipText,
                        isSelected && styles.chipTextActive,
                      ]}>
                      {opt.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* Section 4: Sort Order */}
          <View style={styles.section}>
            <Text weight="bold" style={styles.sectionHeading}>
              {currentLang === 'en' ? 'Sort Direction' : 'ক্রমধারা'}
            </Text>
            <View style={styles.chipsRow}>
              {orderOptions.map((opt) => {
                const isSelected = selectedOrder === opt.value;
                return (
                  <Pressable
                    key={opt.value}
                    onPress={() => setSelectedOrder(opt.value)}
                    accessibilityRole="button"
                    style={[
                      styles.chip,
                      isSelected && styles.chipActive,
                    ]}>
                    <Text
                      weight={isSelected ? 'bold' : 'medium'}
                      style={[
                        styles.chipText,
                        isSelected && styles.chipTextActive,
                      ]}>
                      {opt.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </ScrollView>

        {/* Footer Actions */}
        <View style={styles.footer}>
          <Pressable
            onPress={handleReset}
            accessibilityRole="button"
            accessibilityLabel="Reset filters"
            style={({ pressed }) => [
              styles.resetBtn,
              pressed && styles.pressed,
            ]}>
            <Text weight="semibold" tone="muted">
              {currentLang === 'en' ? 'Reset' : 'রিসেট করুন'}
            </Text>
          </Pressable>

          <Pressable
            onPress={handleApply}
            accessibilityRole="button"
            accessibilityLabel="Apply filters"
            style={({ pressed }) => [
              styles.applyBtn,
              pressed && styles.pressed,
            ]}>
            <Text weight="bold" style={styles.applyBtnText}>
              {currentLang === 'en' ? 'Apply Filters' : 'ফিল্টার প্রয়োগ করুন'}
            </Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create((theme) => ({
  container: {
    flex: 1,
    backgroundColor: theme.colors.surface,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  headerIconBox: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: theme.colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    color: theme.colors.text,
  },
  closeBtn: {
    padding: 6,
    borderRadius: 18,
    backgroundColor: theme.colors.surfaceMuted,
  },
  scrollContent: {
    padding: 20,
    gap: 22,
  },
  section: {
    gap: 10,
  },
  sectionHeading: {
    fontSize: 15,
    color: theme.colors.text,
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chipsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 18,
    backgroundColor: theme.colors.surfaceMuted,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  chipActive: {
    backgroundColor: theme.isDark ? '#265434' : '#143D2A',
    borderColor: theme.isDark ? '#3D8856' : '#143D2A',
  },
  chipText: {
    fontSize: 13,
    color: theme.colors.text,
  },
  chipTextActive: {
    color: '#FFFFFF',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 20,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  resetBtn: {
    flex: 1,
    height: 48,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: theme.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.surfaceMuted,
  },
  applyBtn: {
    flex: 2,
    height: 48,
    borderRadius: 24,
    backgroundColor: theme.isDark ? '#2D6B42' : '#143D2A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  applyBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
  },
  pressed: {
    opacity: 0.8,
  },
}));
