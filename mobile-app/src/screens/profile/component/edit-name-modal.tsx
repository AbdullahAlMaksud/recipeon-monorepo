import Ionicons from '@react-native-vector-icons/ionicons';
import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  TextInput,
  View,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';

import { Text } from '@/components/shared';

export interface EditNameModalProps {
  visible: boolean;
  initialName: string;
  onSave: (newName: string) => void;
  onClose: () => void;
}

export const EditNameModal = ({
  visible,
  initialName,
  onSave,
  onClose,
}: EditNameModalProps) => {
  const { t } = useTranslation();
  const { theme } = useUnistyles();
  const [draft, setDraft] = useState(initialName);
  const [prevVisible, setPrevVisible] = useState(visible);
  const [prevInitialName, setPrevInitialName] = useState(initialName);

  if (visible !== prevVisible || initialName !== prevInitialName) {
    setPrevVisible(visible);
    setPrevInitialName(initialName);
    if (visible) {
      setDraft(initialName);
    }
  }

  const handleSave = () => {
    const trimmed = draft.trim();
    if (trimmed) {
      onSave(trimmed);
    }
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.backdrop}>
        <Pressable style={styles.backdropDismiss} onPress={onClose} />

        <View style={styles.modalCard}>
          {/* Header */}
          <View style={styles.modalHeader}>
            <View style={styles.iconBox}>
              <Ionicons name="pencil" size={18} color={theme.colors.primary} />
            </View>
            <View style={styles.titleCol}>
              <Text weight="bold" size="lead" style={styles.title}>
                {t('profile.editName', 'নাম পরিবর্তন')}
              </Text>
              <Text size="caption" tone="muted">
                {t('profile.namePlaceholder', 'আপনার প্রোফাইলের নাম লিখুন')}
              </Text>
            </View>
            <Pressable
              onPress={onClose}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Close modal"
              style={styles.closeBtn}>
              <Ionicons name="close" size={20} color={theme.colors.textSubtle} />
            </Pressable>
          </View>

          {/* Text Input */}
          <View style={styles.inputWrapper}>
            <TextInput
              value={draft}
              onChangeText={setDraft}
              placeholder={t('profile.namePlaceholder', 'নাম লিখুন...')}
              placeholderTextColor={theme.colors.placeholder}
              style={styles.input}
              autoFocus
              maxLength={30}
              returnKeyType="done"
              onSubmitEditing={handleSave}
            />
            {draft ? (
              <Pressable
                onPress={() => setDraft('')}
                hitSlop={8}
                style={styles.clearBtn}>
                <Ionicons
                  name="close-circle"
                  size={18}
                  color={theme.colors.placeholder}
                />
              </Pressable>
            ) : null}
          </View>

          {/* Action Buttons */}
          <View style={styles.btnRow}>
            <Pressable
              onPress={onClose}
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.cancelBtn,
                pressed && styles.pressed,
              ]}>
              <Text weight="medium" tone="muted">
                {t('profile.cancel', 'বাতিল')}
              </Text>
            </Pressable>

            <Pressable
              onPress={handleSave}
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.saveBtn,
                pressed && styles.pressed,
              ]}>
              <Text weight="bold" style={styles.saveBtnText}>
                {t('profile.save', 'সংরক্ষণ করুন')}
              </Text>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create((theme) => ({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  backdropDismiss: {
    ...StyleSheet.absoluteFillObject,
  },
  modalCard: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: theme.colors.surface,
    borderRadius: 24,
    padding: 22,
    gap: 18,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 10,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: theme.colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleCol: {
    flex: 1,
    gap: 2,
  },
  title: {
    color: theme.colors.text,
  },
  closeBtn: {
    padding: 6,
    borderRadius: 16,
    backgroundColor: theme.colors.surfaceMuted,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.surfaceMuted,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: theme.colors.primary,
    paddingHorizontal: 14,
    height: 50,
  },
  input: {
    flex: 1,
    fontSize: 16,
    fontFamily: theme.fonts.semibold,
    color: theme.colors.text,
    paddingVertical: 0,
  },
  clearBtn: {
    padding: 4,
  },
  btnRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 4,
  },
  cancelBtn: {
    flex: 1,
    height: 46,
    borderRadius: 23,
    backgroundColor: theme.colors.surfaceMuted,
    borderWidth: 1,
    borderColor: theme.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveBtn: {
    flex: 1.5,
    height: 46,
    borderRadius: 23,
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: theme.colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 3,
  },
  saveBtnText: {
    color: theme.colors.onPrimary,
    fontSize: 14.5,
  },
  pressed: {
    opacity: 0.8,
  },
}));

export default EditNameModal;
