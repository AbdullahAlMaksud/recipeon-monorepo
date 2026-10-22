import Ionicons from '@react-native-vector-icons/ionicons';
import { Image } from 'expo-image';
import React from 'react';
import { ActivityIndicator, Pressable, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useUnistyles } from 'react-native-unistyles';

import potIcon from '@/public/images/icon/pot.png';
import { Text } from '@/components/text';
import { getIngredientName, toLocalizedNumber } from '@/lib/format';
import { INGREDIENT_IMAGES } from '@/lib/ingredient-images';
import type { Ingredient } from '@/lib/types';
import { homeStyles } from './home.styles';

export interface HomeIngredientGridProps {
  items: Ingredient[];
  selected: string[];
  onToggle: (id: string) => void;
  onClear: () => void;
  isPending: boolean;
  isError: boolean;
  error: unknown;
  onRetry: () => void;
  currentLang: string;
}

export const HomeIngredientGrid = ({
  items,
  selected,
  onToggle,
  onClear,
  isPending,
  isError,
  error,
  onRetry,
  currentLang,
}: HomeIngredientGridProps) => {
  const { t } = useTranslation();
  const { theme } = useUnistyles();

  const count = selected.length;

  return (
    <View style={{ gap: 14 }}>
      {/* Section Title with count & clear */}
      <View style={homeStyles.sectionTitleRow}>
        <View style={homeStyles.sectionTitleLeft}>
          <Text weight="bold" style={homeStyles.sectionTitle}>
            {t('home.ingredientSectionTitle', 'উপকরণ নির্বাচন করুন')}
          </Text>
          <Text style={homeStyles.itemCountBadge}>
            ({toLocalizedNumber(items.length, currentLang)} {t('home.availableCount', 'উপলব্ধ')})
          </Text>
        </View>
        {count > 0 ? (
          <Pressable onPress={onClear} hitSlop={8}>
            <Text style={homeStyles.clearBtnText}>
              {t('home.clearSelection', 'মুছে ফেলুন')}
            </Text>
          </Pressable>
        ) : null}
      </View>

      {/* Loading and Error states */}
      {isPending ? (
        <View style={{ alignItems: 'center', paddingVertical: 40, gap: 12 }}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <Text tone="muted">{t('home.loadingIngredients', 'উপকরণ লোড হচ্ছে...')}</Text>
        </View>
      ) : isError ? (
        <View style={{ alignItems: 'center', paddingVertical: 40, gap: 12 }}>
          <Text tone="danger">
            {error instanceof Error ? error.message : t('home.errorLoading', 'ডাটা লোড করা যায়নি')}
          </Text>
          <Pressable
            onPress={onRetry}
            style={{
              backgroundColor: theme.colors.primary,
              paddingHorizontal: 16,
              paddingVertical: 8,
              borderRadius: 8,
            }}>
            <Text style={{ color: theme.colors.onPrimary }}>{t('common.retry', 'আবার চেষ্টা করুন')}</Text>
          </Pressable>
        </View>
      ) : items.length === 0 ? (
        <View style={{ alignItems: 'center', paddingVertical: 40, gap: 8 }}>
          <Text size="lead" weight="bold">
            {t('home.noMatchTitle', 'কোনো উপকরণ মেলেনি')}
          </Text>
          <Text tone="muted">
            {t('home.noMatchDesc', 'অন্য কোনো নাম বা ফিল্টার দিয়ে চেষ্টা করুন')}
          </Text>
        </View>
      ) : (
        /* Ingredient Cards Grid */
        <View style={homeStyles.grid}>
          {items.map((item) => {
            const itemKey = item.slug || item.id;
            const isSelected = Boolean(
              selected.includes(itemKey) || (item._id && selected.includes(item._id)),
            );
            const primaryName = getIngredientName(item, currentLang);
            const secondaryName = currentLang === 'en' ? item.nameBn : item.nameEn;
            const photoUrl =
              item.image || INGREDIENT_IMAGES[itemKey] || INGREDIENT_IMAGES[item.slug];

            return (
              <Pressable
                key={item._id || itemKey}
                onPress={() => onToggle(itemKey)}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: isSelected }}
                accessibilityLabel={primaryName}
                style={({ pressed }) => [
                  homeStyles.card,
                  isSelected && homeStyles.cardSelected,
                  pressed && homeStyles.pressed,
                ]}>
                {isSelected && (
                  <View style={homeStyles.checkBadge}>
                    <Ionicons name="checkmark" size={12} color="#FFFFFF" />
                  </View>
                )}
                <View style={homeStyles.cardImageWrapper}>
                  {photoUrl ? (
                    <Image
                      source={{ uri: photoUrl }}
                      style={homeStyles.cardImage}
                      contentFit="cover"
                      transition={200}
                      accessibilityLabel={primaryName}
                    />
                  ) : (
                    <View style={homeStyles.fallbackImageContainer}>
                      <Image
                        source={potIcon}
                        style={homeStyles.fallbackIcon}
                        contentFit="contain"
                        accessibilityLabel={primaryName}
                      />
                    </View>
                  )}
                </View>
                <View style={homeStyles.cardTextCol}>
                  <Text
                    weight={isSelected ? 'bold' : 'medium'}
                    numberOfLines={1}
                    style={[
                      homeStyles.cardName,
                      isSelected && homeStyles.cardNameSelected,
                    ]}>
                    {primaryName}
                  </Text>
                  <Text
                    size="caption"
                    numberOfLines={1}
                    style={homeStyles.cardSubName}>
                    {secondaryName}
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </View>
      )}
    </View>
  );
};
