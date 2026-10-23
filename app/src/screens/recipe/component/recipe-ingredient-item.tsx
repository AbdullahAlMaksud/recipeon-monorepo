import Ionicons from '@react-native-vector-icons/ionicons';
import { Image } from 'expo-image';
import React from 'react';
import { View } from 'react-native';
import { useUnistyles } from 'react-native-unistyles';

import { Text } from '@/components/shared';
import { INGREDIENT_IMAGES } from '@/lib/ingredient-images';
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
  const { theme } = useUnistyles();

  const slug = ingredient.ingredientSlug || ingredient.itemId || '';
  const photoUrl =
    ingredient.image ||
    ingredient.imageUrl ||
    INGREDIENT_IMAGES[slug] ||
    INGREDIENT_IMAGES[slug.toLowerCase()] ||
    '';

  const primaryName = currentLang === 'en' && ingredient.nameEn ? ingredient.nameEn : ingredient.nameBn;
  const secondaryName = currentLang === 'en' ? ingredient.nameBn : ingredient.nameEn;

  return (
    <View style={recipeStyles.ingredientRow}>
      <View style={recipeStyles.ingredientLeft}>
        {photoUrl ? (
          <Image
            source={{ uri: photoUrl }}
            style={recipeStyles.ingredientThumb}
            contentFit="cover"
            transition={200}
            accessibilityLabel={primaryName}
          />
        ) : (
          <View style={recipeStyles.ingredientThumbFallback}>
            <Ionicons name="nutrition-outline" size={20} color={theme.colors.textMuted} />
          </View>
        )}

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
