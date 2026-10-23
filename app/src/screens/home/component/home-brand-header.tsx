import { Image } from 'expo-image';
import React from 'react';
import { View } from 'react-native';
import { useTranslation } from 'react-i18next';

import potIcon from '@/public/images/icon/pot.png';
import { Text } from '@/components/shared';
import { homeStyles } from './home.styles';

export const HomeBrandHeader = () => {
  const { t } = useTranslation();

  return (
    <View style={homeStyles.topHeader}>
      <View style={homeStyles.brandGroup}>
        <View style={homeStyles.leafIconBox}>
          <Image
            source={potIcon}
            style={homeStyles.brandIcon}
            contentFit="contain"
          />
        </View>
        <View style={homeStyles.titleColumn}>
          <Text size="heading" weight="bold" style={homeStyles.brandTitle}>
            {t('home.brandTitle', 'পাতিল')}
          </Text>
          <Text size="caption" style={homeStyles.brandSubtitle}>
            {t('home.brandSubtitle', 'রান্নার সহজ সঙ্গী')}
          </Text>
        </View>
      </View>
    </View>
  );
};

export default HomeBrandHeader;
