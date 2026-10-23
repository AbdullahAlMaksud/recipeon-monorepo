import Ionicons from '@react-native-vector-icons/ionicons';
import { Pressable, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useUnistyles } from 'react-native-unistyles';

import { RecipeImage } from '@/components/recipe-image';
import { Text } from '@/components/shared';
import {
  formatTime,
  getLocalizedDifficulty,
  getRecipeName,
} from '@/lib/format';
import type { SuggestedRecipe } from '@/lib/types';
import { resultsStyles } from './results.styles';

interface RecipeSuggestionCardProps {
  recipe: SuggestedRecipe;
  onPress: () => void;
}

export const RecipeSuggestionCard = ({
  recipe,
  onPress,
}: RecipeSuggestionCardProps) => {
  const { t, i18n } = useTranslation();
  const { theme } = useUnistyles();
  const currentLang = i18n.language || 'bn';

  if (!recipe) return null;

  const rawTitle = getRecipeName(recipe, currentLang);
  const title = typeof rawTitle === 'string' ? rawTitle : String(rawTitle || '');

  const imageUrl =
    (typeof recipe.image === 'string' ? recipe.image : '') ||
    (Array.isArray(recipe.coverImages) && typeof recipe.coverImages[0] === 'string'
      ? recipe.coverImages[0]
      : '');

  const cookTime = Number(recipe.cookTimeMin) || 30;
  const timeFormatted = formatTime(cookTime, currentLang);

  const rawDifficulty = recipe.difficulty || 'medium';
  const difficultyFormatted = getLocalizedDifficulty(rawDifficulty, currentLang);
  const isAi = recipe.source === 'ai' || (recipe as any).sourceType === 'ai';

  const avgRating = Number(recipe.averageRating) || 0;
  const matchPercent = Number(recipe.matchPercent);

  const rawDesc = recipe.descriptionBn || (recipe as any).description || '';
  const descriptionText =
    typeof rawDesc === 'string'
      ? rawDesc
      : typeof (rawDesc as any)?.bn === 'string'
      ? (rawDesc as any).bn
      : '';

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={title}
      style={({ pressed }) => [
        resultsStyles.recipeCard,
        pressed && resultsStyles.recipePressed,
      ]}>
      {/* Left Thumbnail */}
      <View style={resultsStyles.recipeThumbWrapper}>
        <RecipeImage
          uri={imageUrl}
          alt={title}
          style={resultsStyles.recipeImage}
          fallbackIconSize={32}
          showBrandText
        />
      </View>

      {/* Right Content */}
      <View style={resultsStyles.recipeContent}>
        {/* Source Badge (Catalog vs AI), Verified Badge & Match % */}
        <View style={resultsStyles.recipeSourceBadgeRow}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <View style={isAi ? resultsStyles.aiBadge : resultsStyles.catalogBadge}>
              <Ionicons
                name={isAi ? 'sparkles' : 'book-outline'}
                size={11}
                color={isAi ? '#6D28D9' : theme.colors.primary}
              />
              <Text style={isAi ? resultsStyles.aiBadgeText : resultsStyles.catalogBadgeText}>
                {isAi ? t('results.aiTag', 'AI সাজেশন') : t('results.catalogTag', 'আসল রেসিপি')}
              </Text>
            </View>

            {recipe.isVerified && (
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 3,
                  backgroundColor: '#ECFDF5',
                  paddingHorizontal: 6,
                  paddingVertical: 2,
                  borderRadius: 6,
                }}>
                <Ionicons name="shield-checkmark" size={10} color="#059669" />
                <Text size="caption" style={{ color: '#059669', fontSize: 10, fontWeight: '700' }}>
                  {currentLang === 'en' ? 'Verified' : 'যাচাইকৃত'}
                </Text>
              </View>
            )}
          </View>

          {!isNaN(matchPercent) && matchPercent > 0 && (
            <View style={resultsStyles.matchPercentBadge}>
              <Text style={resultsStyles.matchPercentText}>{Math.round(matchPercent)}%</Text>
            </View>
          )}
        </View>

        {/* Title */}
        <Text numberOfLines={1} style={resultsStyles.recipeTitle}>
          {title}
        </Text>

        {/* Meta row: Time & Difficulty with chevron */}
        <View style={resultsStyles.recipeMetaRow}>
          <View style={resultsStyles.recipeMetaItems}>
            <View style={resultsStyles.recipeMetaItem}>
              <Ionicons
                name="time-outline"
                size={13}
                color={theme.colors.textMuted}
              />
              <Text style={resultsStyles.recipeMetaText}>{timeFormatted}</Text>
            </View>
            <View style={resultsStyles.recipeMetaItem}>
              <Ionicons
                name="restaurant-outline"
                size={13}
                color={theme.colors.textMuted}
              />
              <Text style={resultsStyles.recipeMetaText}>
                {difficultyFormatted}
              </Text>
            </View>
            {avgRating > 0 && (
              <View style={resultsStyles.recipeMetaItem}>
                <Ionicons name="star" size={12} color="#F59E0B" />
                <Text style={resultsStyles.recipeMetaText}>
                  {avgRating.toFixed(1)}
                </Text>
              </View>
            )}
          </View>
          <Ionicons
            name="chevron-forward"
            size={16}
            color={theme.colors.textMuted}
          />
        </View>

        {/* Description */}
        <Text numberOfLines={2} style={resultsStyles.recipeDesc}>
          {descriptionText}
        </Text>
      </View>
    </Pressable>
  );
};
