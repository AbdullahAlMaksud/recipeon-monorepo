import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import { View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useUnistyles } from 'react-native-unistyles';

import { Text } from '@/components/shared';
import { profileStyles } from './profile.styles';

export const ProfileDietarySection = () => {
  const { t } = useTranslation();
  const { theme } = useUnistyles();

  return (
    <View style={profileStyles.section}>
      <Text size="lead" weight="semibold">
        {t('profile.dietarySection')}
      </Text>
      <View style={profileStyles.card}>
        <View style={profileStyles.row}>
          <Text weight="medium">{t('profile.halalRecipes')}</Text>
          <View style={profileStyles.dietaryBadge}>
            <Ionicons name="checkmark-circle" size={15} color={theme.colors.primary} />
            <Text tone="primary" weight="bold">
              {t('profile.halalActive')}
            </Text>
          </View>
        </View>
        <View style={profileStyles.divider} />
        <View style={profileStyles.row}>
          <Text weight="medium">{t('profile.spiceLevel')}</Text>
          <Text tone="muted">{t('profile.spiceMedium')}</Text>
        </View>
      </View>
    </View>
  );
};
