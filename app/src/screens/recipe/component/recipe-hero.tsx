import Ionicons from '@react-native-vector-icons/ionicons';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useUnistyles } from 'react-native-unistyles';

import type { SuggestedRecipe } from '@/lib/types';
import { recipeStyles } from './recipe.styles';

interface RecipeHeroProps {
  recipe: SuggestedRecipe;
  isFavorite: boolean;
  onToggleFavorite: () => void;
}

export const RecipeHero: React.FC<RecipeHeroProps> = ({
  recipe,
  isFavorite,
  onToggleFavorite,
}) => {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { theme } = useUnistyles();

  const heroImageUri =
    (Array.isArray(recipe.coverImages) && recipe.coverImages[0]) ||
    recipe.image ||
    '';

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(tabs)');
    }
  };

  return (
    <View style={recipeStyles.heroContainer}>
      {heroImageUri ? (
        <Image
          source={{ uri: heroImageUri }}
          style={recipeStyles.heroImage}
          contentFit="cover"
          transition={250}
        />
      ) : (
        <View
          style={[
            recipeStyles.heroImage,
            { backgroundColor: theme.colors.surfaceMuted, alignItems: 'center', justifyContent: 'center' },
          ]}>
          <Ionicons name="restaurant-outline" size={64} color={theme.colors.border} />
        </View>
      )}

      {/* Floating Header Buttons */}
      <View style={[recipeStyles.floatingHeader, { top: Math.max(insets.top, 16) }]}>
        <Pressable
          onPress={handleBack}
          style={recipeStyles.iconButton}
          accessibilityRole="button"
          accessibilityLabel="Go back"
          hitSlop={8}>
          <Ionicons name="arrow-back" size={22} color="#1E293B" />
        </Pressable>

        <Pressable
          onPress={onToggleFavorite}
          style={recipeStyles.iconButton}
          accessibilityRole="button"
          accessibilityLabel={isFavorite ? 'Remove from saved' : 'Save recipe'}
          hitSlop={8}>
          <Ionicons
            name={isFavorite ? 'bookmark' : 'bookmark-outline'}
            size={22}
            color={isFavorite ? theme.colors.primary : '#1E293B'}
          />
        </Pressable>
      </View>
    </View>
  );
};
