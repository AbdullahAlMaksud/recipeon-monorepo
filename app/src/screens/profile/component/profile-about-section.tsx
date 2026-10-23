import React from 'react';
import { Linking, Pressable, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { Text } from '@/components/shared';
import { profileStyles } from './profile.styles';

export const ProfileAboutSection = () => {
  const { t } = useTranslation();

  return (
    <View style={profileStyles.section}>
      <Text size="lead" weight="semibold">
        {t('profile.aboutSection')}
      </Text>
      <View style={profileStyles.card}>
        <View style={profileStyles.row}>
          <Text weight="medium">{t('profile.version')}</Text>
          <Text tone="muted">{t('profile.versionVal')}</Text>
        </View>
        <View style={profileStyles.divider} />
        {/* <View style={profileStyles.row}>
          <Text weight="medium">{t('profile.catalogTitle')}</Text>
          <Text tone="muted">{t('profile.catalogVal')}</Text>
        </View> */}
        <View style={profileStyles.row}>
          <Text weight='medium' tone="muted">{t('profile.developer')}</Text>
          <Pressable style={profileStyles.developerLink} onPress={() => Linking.openURL('https://abdullahalmaksud.com')}>
            <Text tone='primary' weight='semibold'>{t('profile.developerName')}</Text>
          </Pressable>
        </View>

      </View>
    </View>
  );
};
