import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import { Pressable, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useUnistyles } from 'react-native-unistyles';

import { Text } from '@/components/shared';
import type { FontPreset, ThemePreference } from '@/store/settings';
import { profileStyles } from './profile.styles';

export interface ProfileAppearanceSectionProps {
  isBangla: boolean;
  themePreference: ThemePreference;
  currentFontPreset: FontPreset;
  onOpenThemeModal: () => void;
  onOpenFontModal: () => void;
}

export const ProfileAppearanceSection = ({
  isBangla,
  themePreference,
  currentFontPreset,
  onOpenThemeModal,
  onOpenFontModal,
}: ProfileAppearanceSectionProps) => {
  const { t } = useTranslation();
  const { theme } = useUnistyles();

  const getThemeIcon = () => {
    switch (themePreference) {
      case 'dark':
        return <Ionicons name="moon" size={13} color={theme.colors.primary} />;
      case 'light':
        return <Ionicons name="sunny" size={14} color={theme.colors.primary} />;
      default:
        return <Ionicons name="phone-portrait-outline" size={13} color={theme.colors.primary} />;
    }
  };

  const getThemeText = () => {
    switch (themePreference) {
      case 'dark':
        return t('profile.themeDark', 'Dark');
      case 'light':
        return t('profile.themeLight', 'Light');
      default:
        return t('profile.themeSystem', 'Auto');
    }
  };

  return (
    <View style={profileStyles.section}>
      <Text size="lead" weight="semibold">
        {isBangla ? 'থিম ও ফন্ট সেটিংস' : 'Theme & Font Settings'}
      </Text>
      <View style={profileStyles.card}>
        {/* Theme Setting Row */}
        <Pressable
          onPress={onOpenThemeModal}
          accessibilityRole="button"
          accessibilityLabel={t('profile.themeSection')}
          style={({ pressed }) => [
            profileStyles.settingRow,
            pressed && profileStyles.pressed,
          ]}>
          <View style={profileStyles.settingRowLeft}>
            <View style={profileStyles.settingIconBox}>
              <Ionicons name="color-palette-outline" size={20} color={theme.colors.primary} />
            </View>
            <View style={profileStyles.settingTextCol}>
              <Text weight="semibold">{t('profile.themeSection')}</Text>
              <Text size="caption" tone="muted">
                {themePreference === 'system'
                  ? t('profile.themeSystem')
                  : themePreference === 'dark'
                  ? t('profile.themeDark')
                  : t('profile.themeLight')}
              </Text>
            </View>
          </View>
          <View style={profileStyles.settingRowRight}>
            <View style={profileStyles.settingValueChip}>
              {getThemeIcon()}
              <Text size="caption" tone="primary" weight="bold">
                {getThemeText()}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={theme.colors.textSubtle} />
          </View>
        </Pressable>

        <View style={profileStyles.divider} />

        {/* Font Setting Row */}
        <Pressable
          onPress={onOpenFontModal}
          accessibilityRole="button"
          accessibilityLabel={t('profile.fontSection')}
          style={({ pressed }) => [
            profileStyles.settingRow,
            pressed && profileStyles.pressed,
          ]}>
          <View style={profileStyles.settingRowLeft}>
            <View style={profileStyles.settingIconBox}>
              <Ionicons name="text-outline" size={20} color={theme.colors.primary} />
            </View>
            <View style={profileStyles.settingTextCol}>
              <Text weight="semibold">{t('profile.fontSection')}</Text>
              <Text size="caption" tone="muted">
                {isBangla ? currentFontPreset.tagBn : currentFontPreset.tagEn}
              </Text>
            </View>
          </View>
          <View style={profileStyles.settingRowRight}>
            <Text tone="primary" weight="bold">
              {isBangla ? currentFontPreset.nameBn : currentFontPreset.nameEn}
            </Text>
            <Ionicons name="chevron-forward" size={18} color={theme.colors.textSubtle} />
          </View>
        </Pressable>
      </View>
    </View>
  );
};
