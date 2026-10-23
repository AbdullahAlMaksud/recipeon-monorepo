import React from 'react';
import { Pressable, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { Text } from '@/components/shared';
import type { SupportedLanguage } from '@/lib/i18n';
import { profileStyles } from './profile.styles';

export interface ProfileLanguageSectionProps {
  currentLang: SupportedLanguage;
  onSelectLanguage: (lang: SupportedLanguage) => void;
}

export const ProfileLanguageSection = ({
  currentLang,
  onSelectLanguage,
}: ProfileLanguageSectionProps) => {
  const { t } = useTranslation();

  return (
    <View style={profileStyles.section}>
      <Text size="lead" weight="semibold">
        {t('profile.languageSection')}
      </Text>
      <View style={profileStyles.card}>
        {/* Bangla Option */}
        <Pressable
          onPress={() => onSelectLanguage('bn')}
          accessibilityRole="button"
          accessibilityLabel="Select Bengali language"
          style={({ pressed }) => [
            profileStyles.langOption,
            currentLang === 'bn' && profileStyles.langOptionActive,
            pressed && profileStyles.pressed,
          ]}>
          <View style={profileStyles.langLeft}>
            <View style={profileStyles.langBadge}>
              <Text style={profileStyles.langBadgeText}>BN</Text>
            </View>
            <View>
              <Text weight="semibold" style={profileStyles.langName}>
                {t('profile.bangla')}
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
          accessibilityRole="button"
          accessibilityLabel="Select English language"
          style={({ pressed }) => [
            profileStyles.langOption,
            currentLang === 'en' && profileStyles.langOptionActive,
            pressed && profileStyles.pressed,
          ]}>
          <View style={profileStyles.langLeft}>
            <View style={profileStyles.langBadge}>
              <Text style={profileStyles.langBadgeText}>EN</Text>
            </View>
            <View>
              <Text weight="semibold" style={profileStyles.langName}>
                {t('profile.english')}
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
