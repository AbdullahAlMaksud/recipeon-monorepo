import Ionicons from '@react-native-vector-icons/ionicons';
import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useUnistyles } from 'react-native-unistyles';

import { Text } from '@/components/shared';
import { formatTime, getLocalizedDifficulty, getRecipeName, toLocalizedNumber } from '@/lib/format';
import type { SuggestedRecipe } from '@/lib/types';
import { useRecipeRating } from '@/services';
import { RatingModal } from './rating-modal';
import { recipeStyles } from './recipe.styles';

interface RecipeInfoProps {
  recipe: SuggestedRecipe;
  currentLang: string;
}

export const RecipeInfo: React.FC<RecipeInfoProps> = ({ recipe, currentLang }) => {
  useTranslation();
  const { theme } = useUnistyles();

  const primaryTitle = getRecipeName(recipe, currentLang);
  const secondaryTitle = currentLang === 'en' ? recipe.nameBn : recipe.nameEn;
  const description = recipe.descriptionBn;

  // Rating hook with recipe metadata for AI recipe support
  const { summary, isSubmitting, submitRating } = useRecipeRating(recipe.id, {
    nameBn: recipe.nameBn,
    sourceType: recipe.sourceType,
  });

  const [isRatingModalOpen, setIsRatingModalOpen] = useState(false);

  const avgRating = summary?.averageRating ?? recipe.averageRating ?? 0;
  const ratingCount = summary?.ratingCount ?? recipe.ratingCount ?? 0;
  const myRating = summary?.myRating ?? summary?.userRating ?? 0;

  const isVerified = Boolean(recipe.isVerified);
  const isAi = recipe.sourceType === 'ai' || recipe.source === 'ai';

  const handleRatingSubmit = async (star: number) => {
    return submitRating(star);
  };

  return (
    <View style={recipeStyles.titleBlock}>
      {/* Badges: Verified & Source Type */}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 }}>
        {isVerified && (
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 4,
              backgroundColor: '#ECFDF5',
              paddingHorizontal: 8,
              paddingVertical: 3,
              borderRadius: 6,
              borderWidth: 1,
              borderColor: '#A7F3D0',
            }}>
            <Ionicons name="shield-checkmark" size={13} color="#059669" />
            <Text size="caption" weight="bold" style={{ color: '#059669' }}>
              {currentLang === 'en' ? 'Verified' : 'যাচাইকৃত'}
            </Text>
          </View>
        )}

        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 4,
            backgroundColor: isAi ? '#F5F3FF' : theme.colors.surfaceMuted,
            paddingHorizontal: 8,
            paddingVertical: 3,
            borderRadius: 6,
          }}>
          <Ionicons
            name={isAi ? 'sparkles' : 'book-outline'}
            size={12}
            color={isAi ? '#7C3AED' : theme.colors.textMuted}
          />
          <Text
            size="caption"
            weight="medium"
            style={{ color: isAi ? '#7C3AED' : theme.colors.textMuted }}>
            {isAi
              ? currentLang === 'en'
                ? 'AI Generated'
                : 'AI রেসিপি'
              : currentLang === 'en'
                ? 'Catalog Recipe'
                : 'ক্যাটালগ'}
          </Text>
        </View>
      </View>

      <Text style={recipeStyles.titleText}>{primaryTitle}</Text>

      {secondaryTitle && secondaryTitle !== primaryTitle ? (
        <Text size="small" tone="muted">
          {secondaryTitle}
        </Text>
      ) : null}

      {/* Meta Row: Cook time · Difficulty · Compact Clickable Rating */}
      <View style={recipeStyles.metaRow}>
        <View style={recipeStyles.metaItem}>
          <Ionicons name="time-outline" size={16} color={theme.colors.textMuted} />
          <Text style={recipeStyles.metaText}>
            {formatTime(recipe.cookTimeMin, currentLang)}
          </Text>
        </View>

        <Text style={recipeStyles.metaDot}>·</Text>

        <View style={recipeStyles.metaItem}>
          <Ionicons name="flame-outline" size={16} color={theme.colors.textMuted} />
          <Text style={recipeStyles.metaText}>
            {getLocalizedDifficulty(recipe.difficulty, currentLang)}
          </Text>
        </View>

        <Text style={recipeStyles.metaDot}>·</Text>

        {/* Compact Clickable Rating Chip */}
        <Pressable
          onPress={() => setIsRatingModalOpen(true)}
          hitSlop={8}
          style={({ pressed }) => [
            recipeStyles.metaItem,
            {
              backgroundColor: pressed ? theme.colors.surfaceMuted : '#FFFBEB',
              paddingHorizontal: 8,
              paddingVertical: 3,
              borderRadius: 8,
              borderWidth: 1,
              borderColor: '#FDE68A',
            },
          ]}
          accessibilityRole="button"
          accessibilityLabel={currentLang === 'en' ? 'Rate recipe' : 'রেটিং দিন বা আপডেট করুন'}>
          <Ionicons name="star" size={14} color="#F59E0B" />
          <Text
            style={[
              recipeStyles.metaText,
              { color: '#B45309', fontWeight: '700', fontSize: 13 },
            ]}>
            {avgRating > 0 ? avgRating.toFixed(1) : currentLang === 'en' ? 'New' : 'নতুন'}
            {ratingCount > 0 ? ` (${toLocalizedNumber(ratingCount, currentLang)})` : ''}
          </Text>
          <Ionicons name="create-outline" size={12} color="#D97706" style={{ marginLeft: 2 }} />
        </Pressable>
      </View>

      {/* Description */}
      {description ? (
        <Text style={recipeStyles.descriptionText}>{description}</Text>
      ) : null}

      {/* Interactive Rating Modal */}
      <RatingModal
        visible={isRatingModalOpen}
        recipeName={primaryTitle}
        currentRating={myRating}
        averageRating={avgRating}
        ratingCount={ratingCount}
        currentLang={currentLang}
        isSubmitting={isSubmitting}
        onClose={() => setIsRatingModalOpen(false)}
        onSubmit={handleRatingSubmit}
      />
    </View>
  );
};

