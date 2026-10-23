import React from 'react';
import { Pressable, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { Text } from '@/components/shared';
import { ChefHatIcon } from './chef-hat-icon';
import { recipeStyles } from './recipe.styles';

interface RecipeBottomBarProps {
  onStartCooking: () => void;
}

export const RecipeBottomBar: React.FC<RecipeBottomBarProps> = ({ onStartCooking }) => {
  const { t, i18n } = useTranslation();
  const label = t(
    'recipe.startCooking',
    i18n.language === 'en' ? 'Start Cooking' : 'রান্না শুরু করুন',
  );

  return (
    <View style={recipeStyles.bottomBar}>
      <Pressable
        onPress={onStartCooking}
        style={recipeStyles.startCookingBtn}
        accessibilityRole="button"
        accessibilityLabel={label}>
        <ChefHatIcon size={22} color="#FFFFFF" />
        <Text style={recipeStyles.startCookingText}>
          {label}
        </Text>
      </Pressable>
    </View>
  );
};
