import React from 'react';
import { View } from 'react-native';

import { IngredientImage } from '@/components/ingredient-image';
import { Text } from '@/components/shared';
import { getIngredientPhotoUrl } from '@/services/image.service';
import type { RecipeIngredient } from '@/lib/types';
import { recipeStyles } from './recipe.styles';

interface RecipeIngredientItemProps {
  ingredient: RecipeIngredient;
  currentLang: string;
}

export const RecipeIngredientItem: React.FC<RecipeIngredientItemProps> = ({
  ingredient,
  currentLang,
}) => {
  const slug = ingredient.ingredientSlug || ingredient.itemId || '';
  const photoUrl = getIngredientPhotoUrl(slug, ingredient.image || ingredient.imageUrl);

  const primaryName = currentLang === 'en' && ingredient.nameEn ? ingredient.nameEn : ingredient.nameBn;
  const secondaryName = currentLang === 'en' ? ingredient.nameBn : ingredient.nameEn;

  return (
    <View style={recipeStyles.ingredientRow}>
      <View style={recipeStyles.ingredientLeft}>
        <IngredientImage
          uri={photoUrl}
          alt={primaryName}
          style={recipeStyles.ingredientThumb}
          fallbackIconSize={22}
        />

        <View style={recipeStyles.ingredientNameCol}>
          <Text style={recipeStyles.ingredientName} numberOfLines={1}>
            {primaryName}
          </Text>
          {secondaryName && secondaryName !== primaryName ? (
            <Text style={recipeStyles.ingredientNameEn} numberOfLines={1}>
              {secondaryName}
            </Text>
          ) : null}
        </View>
      </View>

      <Text style={recipeStyles.ingredientQty}>
        {ingredient.qtyBn || ''}
      </Text>
    </View>
  );
};
