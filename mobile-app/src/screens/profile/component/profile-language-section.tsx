import React from 'react';
import { Pressable, View } from 'react-native';
import { useTranslation } from 'react-i18next';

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
  onSelectLanguage,
}: ProfileLanguageSectionProps) => {
  const { t } = useTranslation();

  return (
    <View style={profileStyles.section}>
      <Text size="lead" weight="semibold">
        {t('profile.languageSection', 'অ্যাপের ভাষা')}
      </Text>
      <View style={profileStyles.card}>
        {/* Bangla Option */}
        <Pressable
          onPress={() => onSelectLanguage('bn')}
          accessibilityRole="radio"
          accessibilityState={{ checked: currentLang === 'bn' }}
          accessibilityLabel={t('profile.bangla', 'বাংলা')}
          style={({ pressed }) => [
            profileStyles.langOption,
            currentLang === 'bn' && profileStyles.langOptionActive,
            pressed && profileStyles.pressed,
          ]}>
          <View style={profileStyles.langLeft}>
            <View
              style={[
                profileStyles.langBadge,
                currentLang === 'bn' && profileStyles.langBadgeActive,
              ]}>
              <Text
                weight="bold"
                style={[
                  profileStyles.langBadgeText,
                  currentLang === 'bn' && profileStyles.langBadgeTextActive,
                ]}>
                বাং
              </Text>
            </View>
            <View>
              <Text weight="semibold" style={profileStyles.langName}>
                {t('profile.bangla', 'বাংলা')}
              </Text>
              <Text size="caption" tone="muted">
                বাংলা (ডিফল্ট)
              </Text>
            </View>
          </View>
          <View
            style={[
              profileStyles.radioCircle,
              currentLang === 'bn' && profileStyles.radioCircleActive,
            ]}>
            {currentLang === 'bn' && <View style={profileStyles.radioDot} />}
          </View>
        </Pressable>

        <View style={profileStyles.divider} />

        {/* English Option */}
        <Pressable
          onPress={() => onSelectLanguage('en')}
          accessibilityRole="radio"
          accessibilityState={{ checked: currentLang === 'en' }}
          accessibilityLabel={t('profile.english', 'English')}
          style={({ pressed }) => [
            profileStyles.langOption,
            currentLang === 'en' && profileStyles.langOptionActive,
            pressed && profileStyles.pressed,
          ]}>
          <View style={profileStyles.langLeft}>
            <View
              style={[
                profileStyles.langBadge,
                currentLang === 'en' && profileStyles.langBadgeActive,
              ]}>
              <Text
                weight="bold"
                style={[
                  profileStyles.langBadgeText,
                  currentLang === 'en' && profileStyles.langBadgeTextActive,
                ]}>
                EN
              </Text>
            </View>
            <View>
              <Text weight="semibold" style={profileStyles.langName}>
                {t('profile.english', 'English')}
              </Text>
              <Text size="caption" tone="muted">
                English
              </Text>
            </View>
          </View>
          <View
            style={[
              profileStyles.radioCircle,
              currentLang === 'en' && profileStyles.radioCircleActive,
            ]}>
            {currentLang === 'en' && <View style={profileStyles.radioDot} />}
          </View>
        </Pressable>
      </View>
    </View>
  );
};

export default ProfileLanguageSection;
