import Ionicons from '@react-native-vector-icons/ionicons';
import { Image } from 'expo-image';
import { useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  TextInput,
  View,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { UnistylesRuntime } from 'react-native-unistyles';

import potIcon from '@/public/images/icon/pot.png';
import { Button } from '@/components/button';
import { FilterPill } from '@/components/filter-pill';
import { Text } from '@/components/text';
import { useIngredients } from '@/hooks/use-recipes';
import {
  CATEGORY_ORDER,
  getIngredientName,
  getLocalizedCategory,
  toLocalizedNumber,
} from '@/lib/format';
import { INGREDIENT_IMAGES } from '@/lib/ingredient-images';
import type { Category } from '@/lib/types';
import { useFridge } from '@/store/fridge';
import { resultsStyles } from './results.styles';

interface IngredientSelectorModalProps {
  visible: boolean;
  onClose: () => void;
}

export const IngredientSelectorModal = ({
  visible,
  onClose,
}: IngredientSelectorModalProps) => {
  const { t, i18n } = useTranslation();
  const theme = UnistylesRuntime.getTheme();
  const currentLang = i18n.language || 'bn';

  const { data: ingredients = [] } = useIngredients();
  const selected = useFridge((s) => s.selected);
  const toggle = useFridge((s) => s.toggle);

  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState<Category | 'all'>('all');

  const filteredIngredients = useMemo(() => {
    const q = search.trim().toLowerCase();
    return ingredients.filter((item) => {
      const matchesQuery =
        !q ||
        item.nameEn.toLowerCase().includes(q) ||
        item.nameBn.includes(q);
      const matchesCategory =
        activeCategory === 'all' || item.category === activeCategory;
      return matchesQuery && matchesCategory;
    });
  }, [ingredients, search, activeCategory]);

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}>
      <View style={resultsStyles.modalOverlay}>
        <View style={resultsStyles.modalContainer}>
          {/* Header */}
          <View style={resultsStyles.modalHeader}>
            <View style={resultsStyles.modalHeaderLeft}>
              <Text style={resultsStyles.modalTitle}>
                {t('results.manageModalTitle', 'Select Ingredients')}
              </Text>
              <View style={resultsStyles.modalBadge}>
                <Text style={resultsStyles.modalBadgeText}>
                  {toLocalizedNumber(selected.length, currentLang)}{' '}
                  {t('common.selected', 'Selected')}
                </Text>
              </View>
            </View>
            <Pressable
              onPress={onClose}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel={t('common.done', 'Done')}
              style={resultsStyles.modalCloseBtn}>
              <Ionicons name="close" size={18} color={theme.colors.text} />
            </Pressable>
          </View>

          {/* Search Box */}
          <View style={resultsStyles.modalSearchBox}>
            <Ionicons name="search" size={16} color={theme.colors.placeholder} />
            <TextInput
              value={search}
              onChangeText={setSearch}
              placeholder={t('results.searchIngredients', 'Search ingredients...')}
              placeholderTextColor={theme.colors.placeholder}
              style={resultsStyles.modalSearchInput}
              clearButtonMode="while-editing"
            />
            {search ? (
              <Pressable onPress={() => setSearch('')} hitSlop={6}>
                <Ionicons name="close-circle" size={16} color={theme.colors.textMuted} />
              </Pressable>
            ) : null}
          </View>

          {/* Category Filter Pills */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={resultsStyles.modalCategoryScroll}
            contentContainerStyle={resultsStyles.modalCategoryRow}>
            <FilterPill
              label={t('categories.all', 'All')}
              selected={activeCategory === 'all'}
              onPress={() => setActiveCategory('all')}
            />
            {CATEGORY_ORDER.map((cat) => (
              <FilterPill
                key={cat}
                label={getLocalizedCategory(cat, currentLang)}
                selected={activeCategory === cat}
                onPress={() => setActiveCategory(cat)}
              />
            ))}
          </ScrollView>

          {/* Ingredients Grid with +/- controls */}
          <ScrollView
            style={resultsStyles.modalScrollArea}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled">
            <View style={resultsStyles.modalGrid}>
              {filteredIngredients.map((item) => {
                const itemKey = item.slug || item.id;
                const isSelected =
                  selected.includes(itemKey) ||
                  (item._id ? selected.includes(item._id) : false);
                const name = getIngredientName(item, currentLang);
                const photoUrl =
                  item.image ||
                  INGREDIENT_IMAGES[itemKey] ||
                  INGREDIENT_IMAGES[item.slug];

                return (
                  <Pressable
                    key={item._id || itemKey}
                    onPress={() => toggle(itemKey)}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: isSelected }}
                    style={[
                      resultsStyles.modalItemCard,
                      isSelected && resultsStyles.modalItemSelected,
                    ]}>
                    {/* Item Image */}
                    <View style={resultsStyles.modalItemImageWrapper}>
                      {photoUrl ? (
                        <Image
                          source={{ uri: photoUrl }}
                          style={{ width: 44, height: 44 }}
                          contentFit="cover"
                        />
                      ) : (
                        <Image
                          source={potIcon}
                          style={{ width: 22, height: 22 }}
                          contentFit="contain"
                        />
                      )}
                    </View>

                    {/* Name */}
                    <Text numberOfLines={1} style={resultsStyles.modalItemName}>
                      {name}
                    </Text>

                    {/* Plus / Minus Action Button */}
                    <View style={resultsStyles.modalActionRow}>
                      <View
                        style={[
                          resultsStyles.modalActionBtn,
                          isSelected
                            ? resultsStyles.modalActionRemove
                            : resultsStyles.modalActionAdd,
                        ]}>
                        <Ionicons
                          name={isSelected ? 'remove' : 'add'}
                          size={15}
                          color="#FFFFFF"
                        />
                      </View>
                    </View>
                  </Pressable>
                );
              })}
            </View>
          </ScrollView>

          {/* Footer Done Button */}
          <View style={resultsStyles.modalFooter}>
            <Button
              title={t('results.viewRecipes', {
                count: toLocalizedNumber(selected.length, currentLang),
                defaultValue: `Done (${toLocalizedNumber(selected.length, currentLang)})`,
              })}
              onPress={onClose}
              size="lg"
            />
          </View>
        </View>
      </View>
    </Modal>
  );
};
