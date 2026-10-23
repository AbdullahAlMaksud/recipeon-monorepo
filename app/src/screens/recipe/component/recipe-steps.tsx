import Ionicons from '@react-native-vector-icons/ionicons';
import * as WebBrowser from 'expo-web-browser';
import React from 'react';
import { Pressable, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useUnistyles } from 'react-native-unistyles';

import { Text } from '@/components/shared';
import { toLocalizedNumber } from '@/lib/format';
import type { SuggestedRecipe } from '@/lib/types';
import { recipeStyles } from './recipe.styles';

interface RecipeStepsProps {
  recipe: SuggestedRecipe;
  currentLang: string;
}

export const RecipeSteps: React.FC<RecipeStepsProps> = ({ recipe, currentLang }) => {
  const { t } = useTranslation();
  const { theme } = useUnistyles();

  const steps = recipe.stepsBn || [];
  const tips = recipe.tipsBn || '';
  const videoUrl = recipe.videoUrl || '';

  if (steps.length === 0 && !tips && !videoUrl) return null;

  return (
    <View style={recipeStyles.stepsContainer}>
      <View style={recipeStyles.divider} />

      <Text style={recipeStyles.sectionTitle}>
        {t('recipe.stepsTitle', 'Cooking Steps')}
      </Text>

      {steps.map((step, idx) => (
        <View key={idx} style={recipeStyles.stepItem}>
          <View style={recipeStyles.stepBadge}>
            <Text style={recipeStyles.stepBadgeText}>
              {toLocalizedNumber(idx + 1, currentLang)}
            </Text>
          </View>
          <Text style={recipeStyles.stepDescription}>{step}</Text>
        </View>
      ))}

      {tips ? (
        <View style={recipeStyles.tipsBox}>
          <Ionicons name="bulb-outline" size={18} color={theme.colors.primary} />
          <Text style={recipeStyles.tipsText}>{tips}</Text>
        </View>
      ) : null}

      {videoUrl ? (
        <Pressable
          onPress={() => WebBrowser.openBrowserAsync(videoUrl)}
          style={recipeStyles.videoBtn}
          accessibilityRole="button"
          accessibilityLabel={t('recipe.watchVideo', 'Watch Video Recipe')}>
          <Ionicons name="play-circle-outline" size={20} color={theme.colors.primary} />
          <Text style={recipeStyles.videoBtnText}>
            {t('recipe.watchVideo', 'Watch Video Recipe')}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
};
