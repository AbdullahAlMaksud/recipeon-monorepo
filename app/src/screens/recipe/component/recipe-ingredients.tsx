import React from 'react';
import { View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { Text } from '@/components/shared';
import type { RecipeIngredient } from '@/lib/types';
import { RecipeIngredientItem } from './recipe-ingredient-item';
import { recipeStyles } from './recipe.styles';

interface RecipeIngredientsProps {
  ingredients: RecipeIngredient[];
  currentLang: string;
}

export const RecipeIngredients: React.FC<RecipeIngredientsProps> = ({
  ingredients,
  currentLang,
}) => {
  const { t } = useTranslation();

  return (
    <View style={recipeStyles.sectionHeader}>
      <Text style={recipeStyles.sectionTitle}>
        {t('recipe.ingredientsTitle', 'Ingredients')}
      </Text>

      <View style={[recipeStyles.ingredientList, { marginTop: 16 }]}>
        {ingredients.map((ing, idx) => (
          <RecipeIngredientItem
            key={`${ing.ingredientSlug || ing.itemId || idx}-${idx}`}
            ingredient={ing}
            currentLang={currentLang}
          />
        ))}
      </View>
    </View>
  );
};
