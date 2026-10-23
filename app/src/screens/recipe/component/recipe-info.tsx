import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import { View } from 'react-native';
import { useUnistyles } from 'react-native-unistyles';

import { Text } from '@/components/shared';
import { formatTime, getLocalizedDifficulty, getRecipeName } from '@/lib/format';
import type { SuggestedRecipe } from '@/lib/types';
import { recipeStyles } from './recipe.styles';

interface RecipeInfoProps {
  recipe: SuggestedRecipe;
  currentLang: string;
}

export const RecipeInfo: React.FC<RecipeInfoProps> = ({ recipe, currentLang }) => {
  const { theme } = useUnistyles();

  const primaryTitle = getRecipeName(recipe, currentLang);
  const secondaryTitle = currentLang === 'en' ? recipe.nameBn : recipe.nameEn;
  const description = recipe.descriptionBn;

  return (
    <View style={recipeStyles.titleBlock}>
      <Text style={recipeStyles.titleText}>{primaryTitle}</Text>

      {secondaryTitle && secondaryTitle !== primaryTitle ? (
        <Text size="small" tone="muted">
          {secondaryTitle}
        </Text>
      ) : null}

      {/* Meta Row: Cook time · Difficulty */}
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
      </View>

      {/* Description */}
      {description ? (
        <Text style={recipeStyles.descriptionText}>{description}</Text>
      ) : null}
    </View>
  );
};
