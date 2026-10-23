import React from 'react';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';

import { Text } from '@/components/shared';
import { ChefHatIcon } from './chef-hat-icon';
import { recipeStyles } from './recipe.styles';

interface RecipeBottomBarProps {
  onStartCooking: () => void;
}

export const RecipeBottomBar: React.FC<RecipeBottomBarProps> = ({ onStartCooking }) => {
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();

  return (
    <View style={[recipeStyles.bottomBar, { paddingBottom: Math.max(insets.bottom, 16) }]}>
      <Pressable
        onPress={onStartCooking}
        style={recipeStyles.startCookingBtn}
        accessibilityRole="button"
        accessibilityLabel={t('recipe.startCooking', 'Start Cooking')}>
        <ChefHatIcon size={22} color="#FFFFFF" />
        <Text style={recipeStyles.startCookingText}>
          {t('recipe.startCooking', 'Start Cooking')}
        </Text>
      </Pressable>
    </View>
  );
};
