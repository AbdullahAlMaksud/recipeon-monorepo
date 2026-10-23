import Ionicons from '@react-native-vector-icons/ionicons';
import { Stack, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useUnistyles } from 'react-native-unistyles';

import { EmptyState } from '@/components/empty-state';
import {
  CookingModal,
  NutritionTable,
  RecipeBottomBar,
  RecipeHero,
  RecipeInfo,
  RecipeIngredients,
  RecipeSteps,
  recipeStyles,
} from './component';
import { useRecipeById } from '@/services';
import { useFavorites } from '@/store/favorites';
import { userDataRepository } from '@/db';

export const RecipeScreen = () => {
  const { t, i18n } = useTranslation();
  const { theme } = useUnistyles();
  const { id } = useLocalSearchParams<{ id: string }>();
  const recipe = useRecipeById(id);
  const isFavorite = useFavorites((s) => (id ? Boolean(s.items[id]) : false));
  const toggleFavorite = useFavorites((s) => s.toggle);

  const [cookingModalVisible, setCookingModalVisible] = useState(false);
  const currentLang = i18n.language || 'bn';

  React.useEffect(() => {
    if (recipe) {
      userDataRepository.recordHistory(recipe, 'view').catch(() => {});
    }
  }, [recipe]);

  if (!recipe) {
    return (
      <View style={recipeStyles.screen}>
        <Stack.Screen options={{ headerShown: false }} />
        <StatusBar style="dark" />
        <EmptyState
          icon={<Ionicons name="search-outline" size={42} color={theme.colors.placeholder} />}
          title={t('recipe.notFound', 'রেসিপি পাওয়া যায়নি')}
          message={t('common.error', 'কোনো সমস্যা হয়েছে')}
        />
      </View>
    );
  }

  return (
    <View style={recipeStyles.screen}>
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar style="light" />

      {/* Fixed Full-bleed Hero Image Carousel with Floating Header Buttons */}
      <RecipeHero
        recipe={recipe}
        isFavorite={isFavorite}
        onToggleFavorite={() => toggleFavorite(recipe)}
      />

      {/* Curved White Content Card - Scroll occurs ONLY within this white section */}
      <View style={recipeStyles.bodyCardWrapper}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={recipeStyles.scrollContainer}>
          {/* Title, Meta, and Description */}
          <RecipeInfo recipe={recipe} currentLang={currentLang} />

          <View style={recipeStyles.divider} />

          {/* Ingredients Section with Image Thumbnails */}
          <RecipeIngredients
            ingredients={recipe.ingredients || []}
            currentLang={currentLang}
          />

          {/* Cooking Steps, Tips, and YouTube Video */}
          <RecipeSteps recipe={recipe} currentLang={currentLang} />

          {/* Nutrition Table (if available) */}
          {recipe.nutrition ? (
            <View style={{ marginTop: 24 }}>
              <NutritionTable nutrition={recipe.nutrition} lang={currentLang} />
            </View>
          ) : null}
        </ScrollView>
      </View>

      {/* Sticky Bottom Bar with "Start Cooking" Button */}
      <RecipeBottomBar onStartCooking={() => setCookingModalVisible(true)} />

      {/* Interactive Step-by-Step Cooking Modal */}
      <CookingModal
        visible={cookingModalVisible}
        recipe={recipe}
        currentLang={currentLang}
        onClose={() => setCookingModalVisible(false)}
      />
    </View>
  );
};

export default RecipeScreen;
