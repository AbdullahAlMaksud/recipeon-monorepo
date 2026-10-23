import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import { Modal, Pressable, ScrollView, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';

import { Pill } from '@/components/pill';
import { Text } from '@/components/shared';
import { FONT_PRESETS, useSettings, type FontPresetKey } from '@/store/settings';

interface FontModalProps {
  visible: boolean;
  onClose: () => void;
}

export const FontModal = ({ visible, onClose }: FontModalProps) => {
  const { t, i18n } = useTranslation();
  const { theme } = useUnistyles();
  const { fontPreset, setFontPreset } = useSettings();
  const isBangla = i18n.language === 'bn';

  const presetList = Object.values(FONT_PRESETS);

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
                  name="text-outline"
                  size={20}
                  color={theme.colors.primary}
                />
              </View>
              <View style={styles.headerTextCol}>
                <Text size="lead" weight="bold">
                  {t('profile.fontModalTitle')}
                </Text>
                <Text size="caption" tone="muted">
                  {t('profile.fontModalDesc')}
                </Text>
              </View>
            </View>
            <Pressable
              onPress={onClose}
              hitSlop={12}
              accessibilityRole="button"
              accessibilityLabel={t('profile.closeModal')}
              style={({ pressed }) => [
                styles.closeBtn,
                pressed && styles.pressed,
              ]}>
              <Ionicons name="close" size={18} color={theme.colors.textMuted} />
            </Pressable>
          </View>

          {/* Font List */}
          <ScrollView
            style={styles.scrollView}
            contentContainerStyle={styles.fontList}
            showsVerticalScrollIndicator={false}>
            {presetList.map((preset) => {
              const isSelected = fontPreset === preset.id;
              const name = isBangla ? preset.nameBn : preset.nameEn;
              const tag = isBangla ? preset.tagBn : preset.tagEn;

              return (
                <Pressable
                  key={preset.id}
                  onPress={() => setFontPreset(preset.id as FontPresetKey)}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: isSelected }}
                  style={({ pressed }) => [
                    styles.fontCard,
                    isSelected && styles.fontCardActive,
                    pressed && styles.pressed,
                  ]}>
                  {/* Top Row: Name, Badge & Radio */}
                  <View style={styles.fontTopRow}>
                    <View style={styles.fontNameWrapper}>
                      <Text
                        weight="bold"
                        style={[
                          styles.fontName,
                          { fontFamily: preset.fonts.bold },
                        ]}>
                        {name}
                      </Text>
                      {preset.id === 'hind' && (
                        <Pill label={isBangla ? 'ডিফল্ট' : 'Default'} tone="primary" />
                      )}
                    </View>

                    <View
                      style={[
                        styles.radioCircle,
                        isSelected && styles.radioCircleActive,
                      ]}>
                      {isSelected && <View style={styles.radioDot} />}
                    </View>
                  </View>

                  {/* Subtitle Tag */}
                  <Text size="caption" tone="muted" style={styles.fontTag}>
                    {tag}
                  </Text>

                  {/* Live Font Sample Box */}
                  <View
                    style={[
                      styles.previewBox,
                      isSelected && styles.previewBoxActive,
                    ]}>
                    <Text
                      style={[
                        styles.previewSample,
                        { fontFamily: preset.fonts.medium },
                      ]}>
                      {isBangla ? preset.sample : t('profile.fontSample')}
                    </Text>
                  </View>
                </Pressable>
              );
            })}
          </ScrollView>

          {/* Done Button */}
          <Pressable
            onPress={onClose}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.doneButton,
              pressed && styles.pressed,
            ]}>
            <Text weight="bold" style={styles.doneButtonText}>
              {t('profile.closeModal')}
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
    maxWidth: 440,
    maxHeight: '84%',
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.xl,
    padding: theme.spacing.lg,
    gap: theme.spacing.md,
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
  scrollView: {
    maxHeight: 420,
  },
  fontList: {
    gap: theme.spacing.md,
    paddingVertical: 2,
  },
  fontCard: {
    padding: theme.spacing.md,
    borderRadius: theme.radius.lg,
    borderWidth: 1.5,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
    gap: theme.spacing.xs,
  },
  fontCardActive: {
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.primarySoft,
  },
  fontTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  fontNameWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  fontName: {
    fontSize: 16,
    color: theme.colors.text,
  },
  fontTag: {
    fontSize: 12,
  },
  previewBox: {
    backgroundColor: theme.colors.surfaceMuted,
    borderRadius: theme.radius.md,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    marginTop: 4,
  },
  previewBoxActive: {
    backgroundColor: theme.colors.surface,
  },
  previewSample: {
    fontSize: 14.5,
    lineHeight: 22,
    color: theme.colors.text,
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
