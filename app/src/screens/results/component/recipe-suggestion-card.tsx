import Ionicons from '@react-native-vector-icons/ionicons';
import { Image } from 'expo-image';
import { Pressable, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useUnistyles } from 'react-native-unistyles';

import potIcon from '@/public/images/icon/pot.png';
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

  const title = getRecipeName(recipe, currentLang);
  const imageUrl = recipe.image || recipe.coverImages?.[0];
  const timeFormatted = formatTime(recipe.cookTimeMin, currentLang);
  const difficultyFormatted = getLocalizedDifficulty(
    recipe.difficulty,
    currentLang,
  );
  const isAi = recipe.source === 'ai';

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
        {imageUrl ? (
          <Image
            source={{ uri: imageUrl }}
            style={resultsStyles.recipeImage}
            contentFit="cover"
            transition={200}
            accessibilityLabel={title}
          />
        ) : (
          <View style={resultsStyles.recipeThumbFallback}>
            <Image
              source={potIcon}
              style={resultsStyles.recipeThumbFallbackIcon}
              contentFit="contain"
            />
            <Text style={resultsStyles.recipeThumbFallbackText}>Patil</Text>
          </View>
        )}
      </View>

      {/* Right Content */}
      <View style={resultsStyles.recipeContent}>
        {/* Source Badge (Catalog vs AI) & Match % */}
        <View style={resultsStyles.recipeSourceBadgeRow}>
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
          {recipe.matchPercent !== undefined && (
            <View style={resultsStyles.matchPercentBadge}>
              <Text style={resultsStyles.matchPercentText}>{recipe.matchPercent}%</Text>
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
          </View>
          <Ionicons
            name="chevron-forward"
            size={16}
            color={theme.colors.textMuted}
          />
        </View>

        {/* Description */}
        <Text numberOfLines={2} style={resultsStyles.recipeDesc}>
          {recipe.descriptionBn}
        </Text>
      </View>
    </Pressable>
  );
};
