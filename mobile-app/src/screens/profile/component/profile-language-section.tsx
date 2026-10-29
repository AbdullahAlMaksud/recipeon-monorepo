import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import { Pressable, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useUnistyles } from 'react-native-unistyles';

import { Text } from '@/components/shared';
import type { SupportedLanguage } from '@/lib/i18n';
import { profileStyles } from './profile.styles';

export interface ProfileLanguageSectionProps {
  currentLang: SupportedLanguage;
  onSelectLanguage: (lang: SupportedLanguage) => void;
  onOpenLanguageModal?: () => void;
}

export const ProfileLanguageSection = ({
  currentLang,
  onOpenLanguageModal,
}: ProfileLanguageSectionProps) => {
  const { t } = useTranslation();
  const { theme } = useUnistyles();

  return (
    <View style={profileStyles.section}>
      <Text size="lead" weight="semibold">
        {t('profile.languageSection', 'ভাষা নির্বাচন')}
      </Text>
      <View style={profileStyles.card}>
        <Pressable
          onPress={onOpenLanguageModal}
          accessibilityRole="button"
          accessibilityLabel={t('profile.languageSection', 'ভাষা পরিবর্তন')}
          style={({ pressed }) => [
            profileStyles.settingRow,
            pressed && profileStyles.pressed,
          ]}>
          <View style={profileStyles.settingRowLeft}>
            <View style={profileStyles.settingIconBox}>
              <Ionicons
                name="language-outline"
                size={20}
                color={theme.colors.primary}
              />
            </View>
            <View style={profileStyles.settingTextCol}>
              <Text weight="semibold">{t('profile.languageSection', 'ভাষা')}</Text>
              <Text size="caption" tone="muted">
                {currentLang === 'bn' ? 'বাংলা (ডিফল্ট)' : 'English'}
              </Text>
            </View>
          </View>
          <View style={profileStyles.settingRowRight}>
            <View style={profileStyles.settingValueChip}>
              <Text size="caption" tone="primary" weight="bold">
                {currentLang === 'bn' ? 'বাংলা' : 'English'}
              </Text>
            </View>
            <Ionicons
              name="chevron-forward"
              size={18}
              color={theme.colors.textSubtle}
            />
          </View>
        </Pressable>
      </View>
    </View>
  );
};

export default ProfileLanguageSection;
