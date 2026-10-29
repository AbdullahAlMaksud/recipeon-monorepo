import React, { useState } from 'react';
import { Alert, ScrollView, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useTranslation } from 'react-i18next';

import { FontModal, LanguageModal, ThemeModal } from '@/components/modal';
import { setAppLanguage, type SupportedLanguage } from '@/lib/i18n';
import { useProfile } from '@/store/profile';
import { FONT_PRESETS, useSettings } from '@/store/settings';
import {
  EditNameModal,
  ProfileAboutSection,
  ProfileAppearanceSection,
  ProfileDietarySection,
  ProfileHeader,
  ProfileLanguageSection,
  profileStyles,
} from './component';

export const ProfileScreen = () => {
  const { t, i18n } = useTranslation();
  const currentLang = (i18n.language || 'en') as SupportedLanguage;

  const { name, avatarUri, setName, setAvatarUri } = useProfile();
  const { themePreference, fontPreset } = useSettings();
  const [editNameModalVisible, setEditNameModalVisible] = useState(false);
  const [languageModalVisible, setLanguageModalVisible] = useState(false);
  const [themeModalVisible, setThemeModalVisible] = useState(false);
  const [fontModalVisible, setFontModalVisible] = useState(false);

  const isBangla = currentLang === 'bn';
  const currentFontPreset = FONT_PRESETS[fontPreset] ?? FONT_PRESETS.hind;

  const handleLanguageChange = (lang: SupportedLanguage) => {
    setAppLanguage(lang);
  };

  const handlePickImage = async () => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        Alert.alert(t('profile.title'), t('profile.permissionDenied'));
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.85,
      });

      if (!result.canceled && result.assets?.[0]?.uri) {
        setAvatarUri(result.assets[0].uri);
      }
    } catch (e) {
      console.error('Failed to pick image:', e);
    }
  };

  return (
    <View style={profileStyles.screen}>
      <ScrollView
        contentContainerStyle={profileStyles.content}
        showsVerticalScrollIndicator={false}>
        {/* Profile Header with absolute top-right edit button */}
        <ProfileHeader
          name={name}
          avatarUri={avatarUri}
          onPickImage={handlePickImage}
          onOpenEditName={() => setEditNameModalVisible(true)}
        />

        {/* Language Selection */}
        <ProfileLanguageSection
          currentLang={currentLang}
          onSelectLanguage={handleLanguageChange}
          onOpenLanguageModal={() => setLanguageModalVisible(true)}
        />

        {/* Dietary Preferences */}
        <ProfileDietarySection />

        {/* Theme and Font Customization */}
        <ProfileAppearanceSection
          isBangla={isBangla}
          themePreference={themePreference}
          currentFontPreset={currentFontPreset}
          onOpenThemeModal={() => setThemeModalVisible(true)}
          onOpenFontModal={() => setFontModalVisible(true)}
        />

        {/* About App */}
        <ProfileAboutSection />
      </ScrollView>

      {/* Edit Name Modal */}
      <EditNameModal
        visible={editNameModalVisible}
        initialName={name}
        onSave={(newName) => setName(newName)}
        onClose={() => setEditNameModalVisible(false)}
      />

      {/* Language Modal */}
      <LanguageModal
        visible={languageModalVisible}
        currentLang={currentLang}
        onSelectLanguage={handleLanguageChange}
        onClose={() => setLanguageModalVisible(false)}
      />

      {/* Theme Modal */}
      <ThemeModal
        visible={themeModalVisible}
        onClose={() => setThemeModalVisible(false)}
      />

      {/* Font Modal */}
      <FontModal
        visible={fontModalVisible}
        onClose={() => setFontModalVisible(false)}
      />
    </View>
  );
};

export default ProfileScreen;
