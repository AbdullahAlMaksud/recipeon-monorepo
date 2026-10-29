import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import { Modal, Pressable, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';

import { Text } from '@/components/shared';
import type { SupportedLanguage } from '@/lib/i18n';

interface LanguageModalProps {
  visible: boolean;
  currentLang: SupportedLanguage;
  onSelectLanguage: (lang: SupportedLanguage) => void;
  onClose: () => void;
}

export const LanguageModal = ({
  visible,
  currentLang,
  onSelectLanguage,
  onClose,
}: LanguageModalProps) => {
  const { t } = useTranslation();
  const { theme } = useUnistyles();

  const options: {
    key: SupportedLanguage;
    badge: string;
    title: string;
    subtitle: string;
  }[] = [
    {
      key: 'bn',
      badge: 'বাং',
      title: t('profile.bangla', 'বাংলা'),
      subtitle: 'বাংলা ভাষা (ডিফল্ট)',
    },
    {
      key: 'en',
      badge: 'EN',
      title: t('profile.english', 'English'),
      subtitle: 'English language',
    },
  ];

  const handleSelect = (lang: SupportedLanguage) => {
    onSelectLanguage(lang);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}>
      <Pressable style={styles.overlay} onPress={onClose}>
        <Pressable style={styles.container} onPress={(e) => e.stopPropagation()}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <View style={styles.iconBox}>
                <Ionicons
                  name="language-outline"
                  size={20}
                  color={theme.colors.primary}
                />
              </View>
              <View style={styles.headerTextCol}>
                <Text size="lead" weight="bold">
                  {t('profile.languageSection', 'ভাষা নির্বাচন')}
                </Text>
                <Text size="caption" tone="muted">
                  {t('profile.languageSubtitle', 'অ্যাপের ভাষা পরিবর্তন করুন')}
                </Text>
              </View>
            </View>
            <Pressable
              onPress={onClose}
              hitSlop={12}
              accessibilityRole="button"
              accessibilityLabel={t('profile.closeModal', 'বন্ধ করুন')}
              style={({ pressed }) => [
                styles.closeBtn,
                pressed && styles.pressed,
              ]}>
              <Ionicons name="close" size={18} color={theme.colors.textMuted} />
            </Pressable>
          </View>

          {/* Language Options */}
          <View style={styles.optionsList}>
            {options.map((opt) => {
              const isSelected = currentLang === opt.key;
              return (
                <Pressable
                  key={opt.key}
                  onPress={() => handleSelect(opt.key)}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: isSelected }}
                  style={({ pressed }) => [
                    styles.optionCard,
                    isSelected && styles.optionCardActive,
                    pressed && styles.pressed,
                  ]}>
                  <View style={styles.optionLeft}>
                    <View
                      style={[
                        styles.badgeBox,
                        isSelected && styles.badgeBoxActive,
                      ]}>
                      <Text
                        weight="bold"
                        style={[
                          styles.badgeText,
                          isSelected && styles.badgeTextActive,
                        ]}>
                        {opt.badge}
                      </Text>
                    </View>
                    <View style={styles.optionInfo}>
                      <Text
                        weight="semibold"
                        style={[
                          styles.optionTitle,
                          isSelected && { color: theme.colors.primary },
                        ]}>
                        {opt.title}
                      </Text>
                      <Text size="caption" tone="muted">
                        {opt.subtitle}
                      </Text>
                    </View>
                  </View>

                  <View
                    style={[
                      styles.radioCircle,
                      isSelected && styles.radioCircleActive,
                    ]}>
                    {isSelected && <View style={styles.radioDot} />}
                  </View>
                </Pressable>
              );
            })}
          </View>

          {/* Action Done */}
          <Pressable
            onPress={onClose}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.doneButton,
              pressed && styles.pressed,
            ]}>
            <Text weight="bold" style={styles.doneButtonText}>
              {t('profile.closeModal', 'ঠিক আছে')}
            </Text>
          </Pressable>
        </Pressable>
      </Pressable>
    </Modal>
  );
};

const styles = StyleSheet.create((theme) => ({
  overlay: {
    flex: 1,
    backgroundColor: theme.colors.overlay,
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.spacing.lg,
  },
  container: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.xl,
    padding: theme.spacing.xl,
    gap: theme.spacing.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
    shadowColor: theme.colors.shadow,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.spacing.md,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md,
    flex: 1,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: theme.colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTextCol: {
    flex: 1,
    gap: 2,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: theme.colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionsList: {
    gap: theme.spacing.sm,
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: theme.spacing.md,
    borderRadius: theme.radius.lg,
    borderWidth: 1.5,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
  },
  optionCardActive: {
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.primarySoft,
  },
  optionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md,
    flex: 1,
    paddingRight: theme.spacing.sm,
  },
  badgeBox: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: theme.colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  badgeBoxActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  badgeText: {
    fontSize: 13,
    color: theme.colors.textMuted,
  },
  badgeTextActive: {
    color: theme.colors.onPrimary,
  },
  optionInfo: {
    flex: 1,
    gap: 2,
  },
  optionTitle: {
    fontSize: 15,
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
  doneButton: {
    backgroundColor: theme.colors.primary,
    borderRadius: theme.radius.pill,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  doneButtonText: {
    color: theme.colors.onPrimary,
    fontSize: 15,
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.99 }],
  },
}));

export default LanguageModal;
