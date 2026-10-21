import { useState } from 'react';
import { Alert, Pressable, ScrollView, TextInput, View } from 'react-native';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { useTranslation } from 'react-i18next';
import { StyleSheet, UnistylesRuntime } from 'react-native-unistyles';

import defaultUserIcon from '@/public/images/icon/user.png';
import { FontModal } from '@/components/font-modal';
import { Pill } from '@/components/pill';
import { Text } from '@/components/text';
import { ThemeModal } from '@/components/theme-modal';
import { setAppLanguage, type SupportedLanguage } from '@/lib/i18n';
import { useProfile } from '@/store/profile';
import { FONT_PRESETS, useSettings } from '@/store/settings';

export default function ProfileScreen() {
  const { t, i18n } = useTranslation();
  const theme = UnistylesRuntime.getTheme();
  const currentLang = (i18n.language || 'bn') as SupportedLanguage;

  const { name, avatarUri, setName, setAvatarUri } = useProfile();
  const { themePreference, fontPreset } = useSettings();
  const [isEditingName, setIsEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState(name);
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

  const handleRemoveImage = () => {
    setAvatarUri(null);
  };

  const handleStartEditName = () => {
    setNameDraft(name);
    setIsEditingName(true);
  };

  const handleSaveName = () => {
    setName(nameDraft);
    setIsEditingName(false);
  };

  const handleCancelName = () => {
    setNameDraft(name);
    setIsEditingName(false);
  };

  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}>
        {/* Profile Header */}
        <View style={styles.header}>
          <View style={styles.avatarWrapper}>
            <Pressable
              onPress={handlePickImage}
              accessibilityRole="button"
              accessibilityLabel={t('profile.changePhoto')}
              style={({ pressed }) => [
                styles.avatar,
                pressed && styles.pressed,
              ]}>
              <Image
                source={avatarUri ? { uri: avatarUri } : defaultUserIcon}
                placeholder={defaultUserIcon}
                style={styles.avatarImage}
                contentFit="cover"
                transition={200}
              />
            </Pressable>
            <Pressable
              onPress={handlePickImage}
              accessibilityRole="button"
              accessibilityLabel={t('profile.changePhoto')}
              style={({ pressed }) => [
                styles.cameraBadge,
                pressed && styles.pressed,
              ]}>
              <Text style={styles.cameraBadgeIcon}>📷</Text>
            </Pressable>
          </View>

          {/* Photo Actions */}
          <View style={styles.photoActions}>
            <Pressable
              onPress={handlePickImage}
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.actionChip,
                pressed && styles.pressed,
              ]}>
              <Text style={styles.actionChipIcon}>📷</Text>
              <Text size="caption" weight="medium">
                {t('profile.changePhoto')}
              </Text>
            </Pressable>
            {avatarUri ? (
              <Pressable
                onPress={handleRemoveImage}
                accessibilityRole="button"
                style={({ pressed }) => [
                  styles.actionChip,
                  pressed && styles.pressed,
                ]}>
                <Text style={styles.actionChipIcon}>🗑️</Text>
                <Text size="caption" tone="danger" weight="medium">
                  {t('profile.removePhoto')}
                </Text>
              </Pressable>
            ) : null}
          </View>

          {/* Name Display or Edit */}
          {isEditingName ? (
            <View style={styles.nameEditBox}>
              <TextInput
                value={nameDraft}
                onChangeText={setNameDraft}
                placeholder={t('profile.namePlaceholder')}
                placeholderTextColor={theme.colors.placeholder}
                style={styles.nameInput}
                autoFocus
                maxLength={30}
                returnKeyType="done"
                onSubmitEditing={handleSaveName}
              />
              <View style={styles.nameBtnRow}>
                <Pressable
                  onPress={handleSaveName}
                  accessibilityRole="button"
                  style={({ pressed }) => [
                    styles.nameBtn,
                    styles.nameBtnSave,
                    pressed && styles.pressed,
                  ]}>
                  <Text weight="semibold" style={styles.nameBtnSaveText}>
                    {t('profile.save')}
                  </Text>
                </Pressable>
                <Pressable
                  onPress={handleCancelName}
                  accessibilityRole="button"
                  style={({ pressed }) => [
                    styles.nameBtn,
                    styles.nameBtnCancel,
                    pressed && styles.pressed,
                  ]}>
                  <Text weight="medium" tone="muted">
                    {t('profile.cancel')}
                  </Text>
                </Pressable>
              </View>
            </View>
          ) : (
            <Pressable
              onPress={handleStartEditName}
              accessibilityRole="button"
              accessibilityLabel={t('profile.editName')}
              style={({ pressed }) => [
                styles.nameRow,
                pressed && styles.pressed,
              ]}>
              <Text size="heading" weight="bold">
                {name || t('profile.chefName')}
              </Text>
              <View style={styles.editIconBadge}>
                <Text style={styles.editPencilIcon}>✏️</Text>
              </View>
            </Pressable>
          )}

          <Text tone="muted">{t('profile.chefBio')}</Text>
          <Pill label={t('profile.freeMember')} />
        </View>

        {/* Language Selection Section */}
        <View style={styles.section}>
          <Text size="lead" weight="semibold">
            {t('profile.languageSection')}
          </Text>
          <View style={styles.card}>
            {/* Bangla Option */}
            <Pressable
              onPress={() => handleLanguageChange('bn')}
              accessibilityRole="button"
              accessibilityLabel="Select Bengali language"
              style={({ pressed }) => [
                styles.langOption,
                currentLang === 'bn' && styles.langOptionActive,
                pressed && styles.pressed,
              ]}>
              <View style={styles.langLeft}>
                <Text style={styles.langFlag}>🇧🇩</Text>
                <View>
                  <Text weight="semibold" style={styles.langName}>
                    {t('profile.bangla')}
                  </Text>
                  <Text size="caption" tone="muted">
                    বাংলা (ডিফল্ট)
                  </Text>
                </View>
              </View>
              <View
                style={[
                  styles.radioCircle,
                  currentLang === 'bn' && styles.radioCircleActive,
                ]}>
                {currentLang === 'bn' && <View style={styles.radioDot} />}
              </View>
            </Pressable>

            <View style={styles.divider} />

            {/* English Option */}
            <Pressable
              onPress={() => handleLanguageChange('en')}
              accessibilityRole="button"
              accessibilityLabel="Select English language"
              style={({ pressed }) => [
                styles.langOption,
                currentLang === 'en' && styles.langOptionActive,
                pressed && styles.pressed,
              ]}>
              <View style={styles.langLeft}>
                <Text style={styles.langFlag}>🇺🇸</Text>
                <View>
                  <Text weight="semibold" style={styles.langName}>
                    {t('profile.english')}
                  </Text>
                  <Text size="caption" tone="muted">
                    English
                  </Text>
                </View>
              </View>
              <View
                style={[
                  styles.radioCircle,
                  currentLang === 'en' && styles.radioCircleActive,
                ]}>
                {currentLang === 'en' && <View style={styles.radioDot} />}
              </View>
            </Pressable>
          </View>
        </View>

        {/* Dietary Preferences */}
        <View style={styles.section}>
          <Text size="lead" weight="semibold">
            {t('profile.dietarySection')}
          </Text>
          <View style={styles.card}>
            <View style={styles.row}>
              <Text weight="medium">{t('profile.halalRecipes')}</Text>
              <Text tone="primary" weight="bold">
                {t('profile.halalActive')}
              </Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.row}>
              <Text weight="medium">{t('profile.spiceLevel')}</Text>
              <Text tone="muted">{t('profile.spiceMedium')}</Text>
            </View>
          </View>
        </View>

        {/* Appearance & Customization Section */}
        <View style={styles.section}>
          <Text size="lead" weight="semibold">
            {isBangla ? 'থিম ও ফন্ট সেটিংস' : 'Theme & Font Settings'}
          </Text>
          <View style={styles.card}>
            {/* Theme Setting Row */}
            <Pressable
              onPress={() => setThemeModalVisible(true)}
              accessibilityRole="button"
              accessibilityLabel={t('profile.themeSection')}
              style={({ pressed }) => [
                styles.settingRow,
                pressed && styles.pressed,
              ]}>
              <View style={styles.settingRowLeft}>
                <View style={styles.settingIconBox}>
                  <Text style={styles.settingIcon}>🎨</Text>
                </View>
                <View style={styles.settingTextCol}>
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
              <View style={styles.settingRowRight}>
                <Text tone="primary" weight="bold">
                  {themePreference === 'system'
                    ? '⚙️ Auto'
                    : themePreference === 'dark'
                    ? '🌙 Dark'
                    : '☀️ Light'}
                </Text>
                <Text style={styles.chevron}>›</Text>
              </View>
            </Pressable>

            <View style={styles.divider} />

            {/* Font Setting Row */}
            <Pressable
              onPress={() => setFontModalVisible(true)}
              accessibilityRole="button"
              accessibilityLabel={t('profile.fontSection')}
              style={({ pressed }) => [
                styles.settingRow,
                pressed && styles.pressed,
              ]}>
              <View style={styles.settingRowLeft}>
                <View style={styles.settingIconBox}>
                  <Text style={styles.settingIcon}>✍️</Text>
                </View>
                <View style={styles.settingTextCol}>
                  <Text weight="semibold">{t('profile.fontSection')}</Text>
                  <Text size="caption" tone="muted">
                    {isBangla ? currentFontPreset.tagBn : currentFontPreset.tagEn}
                  </Text>
                </View>
              </View>
              <View style={styles.settingRowRight}>
                <Text tone="primary" weight="bold">
                  {isBangla ? currentFontPreset.nameBn : currentFontPreset.nameEn}
                </Text>
                <Text style={styles.chevron}>›</Text>
              </View>
            </Pressable>
          </View>
        </View>

        {/* About App */}
        <View style={styles.section}>
          <Text size="lead" weight="semibold">
            {t('profile.aboutSection')}
          </Text>
          <View style={styles.card}>
            <View style={styles.row}>
              <Text weight="medium">{t('profile.version')}</Text>
              <Text tone="muted">{t('profile.versionVal')}</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.row}>
              <Text weight="medium">{t('profile.catalogTitle')}</Text>
              <Text tone="muted">{t('profile.catalogVal')}</Text>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Theme Selection Modal */}
      <ThemeModal
        visible={themeModalVisible}
        onClose={() => setThemeModalVisible(false)}
      />

      {/* Font Selection Modal */}
      <FontModal
        visible={fontModalVisible}
        onClose={() => setFontModalVisible(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create((theme, rt) => ({
  screen: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  content: {
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
    paddingTop: rt.insets.top + theme.spacing.xl,
    paddingBottom: rt.insets.bottom + 100,
    paddingHorizontal: theme.spacing.lg,
    gap: theme.spacing.xl,
  },
  header: {
    alignItems: 'center',
    gap: theme.spacing.xs,
    paddingVertical: theme.spacing.md,
  },
  avatarWrapper: {
    position: 'relative',
    marginBottom: theme.spacing.xs,
  },
  avatar: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: theme.colors.surfaceMuted,
    borderWidth: 2,
    borderColor: theme.colors.primary,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  cameraBadge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: theme.colors.background,
    shadowColor: theme.colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 3,
    elevation: 3,
  },
  cameraBadgeIcon: {
    fontSize: 14,
  },
  photoActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    marginTop: 2,
    marginBottom: 4,
  },
  actionChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: 5,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  actionChipDanger: {
    borderColor: theme.colors.border,
  },
  actionChipIcon: {
    fontSize: 12,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.xs,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 4,
    borderRadius: theme.radius.md,
  },
  editIconBadge: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: theme.colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  editPencilIcon: {
    fontSize: 12,
  },
  nameEditBox: {
    width: '100%',
    maxWidth: 260,
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  nameInput: {
    width: '100%',
    height: 42,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.md,
    borderWidth: 1.5,
    borderColor: theme.colors.primary,
    paddingHorizontal: theme.spacing.md,
    color: theme.colors.text,
    fontSize: 16,
    textAlign: 'center',
    fontFamily: theme.fonts.semibold,
  },
  nameBtnRow: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
  },
  nameBtn: {
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: 6,
    borderRadius: theme.radius.pill,
  },
  nameBtnSave: {
    backgroundColor: theme.colors.primary,
  },
  nameBtnSaveText: {
    color: theme.colors.onPrimary,
    fontSize: 13,
  },
  nameBtnCancel: {
    backgroundColor: theme.colors.surfaceMuted,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  section: {
    gap: theme.spacing.sm,
  },
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: theme.spacing.md,
    gap: theme.spacing.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  divider: {
    height: 1,
    backgroundColor: theme.colors.border,
  },
  langOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: theme.spacing.xs,
    paddingHorizontal: theme.spacing.xs,
    borderRadius: theme.radius.md,
  },
  langOptionActive: {
    backgroundColor: theme.colors.primarySoft,
  },
  langLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md,
  },
  langFlag: {
    fontSize: 26,
  },
  langName: {
    fontSize: 16,
  },
  radioCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: theme.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioCircleActive: {
    borderColor: theme.colors.primary,
  },
  radioDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: theme.colors.primary,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: theme.spacing.xs,
  },
  settingRowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md,
    flex: 1,
  },
  settingIconBox: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: theme.colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingIcon: {
    fontSize: 18,
  },
  settingTextCol: {
    gap: 2,
    flex: 1,
  },
  settingRowRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  chevron: {
    fontSize: 22,
    lineHeight: 22,
    color: theme.colors.textSubtle,
  },
  pressed: {
    opacity: 0.8,
  },
}));
