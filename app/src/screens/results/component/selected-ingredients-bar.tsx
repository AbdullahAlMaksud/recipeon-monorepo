import Ionicons from '@react-native-vector-icons/ionicons';
import { Image } from 'expo-image';
import { Pressable, ScrollView, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import potIcon from '@/public/images/icon/pot.png';
import { Text } from '@/components/shared';
import { getIngredientName, toLocalizedNumber } from '@/lib/format';
import { INGREDIENT_IMAGES } from '@/lib/ingredient-images';
import type { Ingredient } from '@/lib/types';
import { resultsStyles } from './results.styles';

interface SelectedIngredientsBarProps {
  selectedIds: string[];
  ingredients?: Ingredient[];
  onOpenSelector: () => void;
  onToggle: (id: string) => void;
  onClearAll: () => void;
}

export const SelectedIngredientsBar = ({
  selectedIds,
  ingredients = [],
  onOpenSelector,
  onToggle,
  onClearAll,
}: SelectedIngredientsBarProps) => {
  const { t, i18n } = useTranslation();
  const currentLang = i18n.language || 'bn';

  const ingredientMap = new Map(
    ingredients.map((item) => [item.slug || item.id, item]),
  );

  const selectedItems = selectedIds
    .map((id) => ingredientMap.get(id) || ingredients.find((i) => i._id === id || i.slug === id || i.id === id))
    .filter((i): i is Ingredient => Boolean(i));

  const totalCount = selectedIds.length;

  return (
    <View style={resultsStyles.selectedSection}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={resultsStyles.selectedRow}
        style={resultsStyles.selectedScroll}>
        {selectedItems.map((item) => {
          const itemKey = item.slug || item.id;
          const name = getIngredientName(item, currentLang);
          const photoUrl =
            item.image ||
            INGREDIENT_IMAGES[itemKey] ||
            INGREDIENT_IMAGES[item.slug];

          return (
            <Pressable
              key={item._id || itemKey}
              onPress={() => onToggle(itemKey)}
              accessibilityRole="button"
              accessibilityLabel={`${name}, tap to remove`}
              style={resultsStyles.selectedCard}>
              {/* Checkmark badge at top-right */}
              <View style={resultsStyles.checkBadge}>
                <Ionicons name="checkmark" size={11} color="#1A5328" />
              </View>

              {/* Photo or potIcon fallback */}
              <View style={resultsStyles.selectedCardImageWrapper}>
                {photoUrl ? (
                  <Image
                    source={{ uri: photoUrl }}
                    style={resultsStyles.selectedCardImage}
                    contentFit="cover"
                    transition={150}
                  />
                ) : (
                  <View style={resultsStyles.selectedFallback}>
                    <Image
                      source={potIcon}
                      style={resultsStyles.selectedFallbackIcon}
                      contentFit="contain"
                    />
                  </View>
                )}
              </View>

              {/* Title */}
              <Text numberOfLines={1} style={resultsStyles.selectedCardText}>
                {name}
              </Text>
            </Pressable>
          );
        })}

        {/* Plus / Add / Overflow Button */}
        <Pressable
          onPress={onOpenSelector}
          accessibilityRole="button"
          accessibilityLabel={t('results.addIngredients', 'Add Ingredients')}
          style={resultsStyles.morePill}>
          <Text style={resultsStyles.morePillText}>+1</Text>
        </Pressable>
      </ScrollView>

      {/* Summary row below */}
      <View style={resultsStyles.summaryRow}>
        <Text style={resultsStyles.selectedCountText}>
          {t('results.ingredientsSelected', {
            count: toLocalizedNumber(totalCount, currentLang),
            defaultValue: `${toLocalizedNumber(totalCount, currentLang)} ingredients selected`,
          })}
        </Text>
        {totalCount > 0 ? (
          <Pressable
            onPress={onClearAll}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={t('results.clearAll', 'Clear all')}
            style={resultsStyles.clearAllBtn}>
            <Text style={resultsStyles.clearAllText}>
              {t('results.clearAll', 'Clear all')}
            </Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
};
