import Ionicons from '@react-native-vector-icons/ionicons';
import * as WebBrowser from 'expo-web-browser';
import React, { useState } from 'react';
import { Modal, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useUnistyles } from 'react-native-unistyles';

import { Text } from '@/components/shared';
import { formatTime, toLocalizedNumber } from '@/lib/format';
import type { SuggestedRecipe } from '@/lib/types';
import { userDataRepository } from '@/db';
import { ChefHatIcon } from './chef-hat-icon';

interface CookingModalProps {
  visible: boolean;
  recipe: SuggestedRecipe;
  currentLang: string;
  onClose: () => void;
}

export const CookingModal: React.FC<CookingModalProps> = ({
  visible,
  recipe,
  currentLang,
  onClose,
}) => {
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const { theme } = useUnistyles();

  const [completedSteps, setCompletedSteps] = useState<Record<number, boolean>>({});

  const toggleStep = (index: number) => {
    setCompletedSteps((prev) => ({
      ...prev,
      [index]: !prev[index],
    }));
  };

  const steps = recipe.stepsBn || [];
  const completedCount = Object.values(completedSteps).filter(Boolean).length;
  const progressPercent = steps.length > 0 ? Math.round((completedCount / steps.length) * 100) : 0;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}>
      <View
        style={{
          flex: 1,
          backgroundColor: theme.colors.surface,
          paddingTop: Math.max(insets.top, 20),
        }}>
        {/* Header */}
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingHorizontal: 20,
            paddingBottom: 16,
            borderBottomWidth: 1,
            borderBottomColor: theme.colors.border,
          }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 }}>
            <View
              style={{
                width: 38,
                height: 38,
                borderRadius: 19,
                backgroundColor: theme.colors.primary,
                alignItems: 'center',
                justifyContent: 'center',
              }}>
              <ChefHatIcon size={20} color="#FFFFFF" />
            </View>
            <View style={{ flex: 1 }}>
              <Text size="body" weight="bold" numberOfLines={1}>
                {recipe.nameBn}
              </Text>
              <Text size="caption" tone="muted">
                {formatTime(recipe.cookTimeMin, currentLang)} · {toLocalizedNumber(completedCount, currentLang)}/{toLocalizedNumber(steps.length, currentLang)} {t('recipe.stepsCompleted', 'ধাপ সম্পন্ন')}
              </Text>
            </View>
          </View>

          <Pressable
            onPress={onClose}
            hitSlop={10}
            style={{
              width: 36,
              height: 36,
              borderRadius: 18,
              backgroundColor: theme.colors.surfaceMuted,
              alignItems: 'center',
              justifyContent: 'center',
            }}>
            <Ionicons name="close" size={20} color={theme.colors.text} />
          </Pressable>
        </View>

        {/* Progress Bar */}
        <View
          style={{
            height: 4,
            width: '100%',
            backgroundColor: theme.colors.surfaceMuted,
          }}>
          <View
            style={{
              height: '100%',
              width: `${progressPercent}%`,
              backgroundColor: theme.colors.primary,
            }}
          />
        </View>

        {/* Steps List */}
        <ScrollView
          contentContainerStyle={{
            padding: 20,
            paddingBottom: insets.bottom + 100,
            gap: 16,
          }}
          showsVerticalScrollIndicator={false}>
          {steps.map((step, idx) => {
            const isDone = Boolean(completedSteps[idx]);
            return (
              <Pressable
                key={idx}
                onPress={() => toggleStep(idx)}
                style={{
                  flexDirection: 'row',
                  alignItems: 'flex-start',
                  gap: 14,
                  padding: 16,
                  borderRadius: 16,
                  backgroundColor: isDone ? (theme.colors.primarySoft || '#F0FDF4') : theme.colors.surfaceMuted,
                  borderWidth: 1,
                  borderColor: isDone ? theme.colors.primary : theme.colors.border,
                }}>
                <View
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: 14,
                    backgroundColor: isDone ? theme.colors.primary : '#FFFFFF',
                    borderWidth: isDone ? 0 : 1.5,
                    borderColor: theme.colors.border,
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginTop: 2,
                  }}>
                  {isDone ? (
                    <Ionicons name="checkmark" size={16} color="#FFFFFF" />
                  ) : (
                    <Text size="caption" weight="bold" tone="muted">
                      {toLocalizedNumber(idx + 1, currentLang)}
                    </Text>
                  )}
                </View>

                <View style={{ flex: 1, gap: 4 }}>
                  <Text
                    style={{
                      fontSize: 15,
                      lineHeight: 22,
                      color: isDone ? theme.colors.textMuted : theme.colors.text,
                      textDecorationLine: isDone ? 'line-through' : 'none',
                    }}>
                    {step}
                  </Text>
                </View>
              </Pressable>
            );
          })}

          {recipe.tipsBn ? (
            <View
              style={{
                flexDirection: 'row',
                gap: 10,
                alignItems: 'flex-start',
                padding: 16,
                borderRadius: 16,
                backgroundColor: theme.colors.primarySoft || '#F0FDF4',
                marginTop: 8,
              }}>
              <Ionicons name="bulb-outline" size={18} color={theme.colors.primary} />
              <Text size="small" style={{ flex: 1, lineHeight: 20 }}>
                {recipe.tipsBn}
              </Text>
            </View>
          ) : null}

          {recipe.videoUrl ? (
            <Pressable
              onPress={() => WebBrowser.openBrowserAsync(recipe.videoUrl)}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                height: 48,
                borderRadius: 24,
                borderWidth: 1.5,
                borderColor: theme.colors.primary,
                marginTop: 8,
              }}>
              <Ionicons name="play-circle-outline" size={20} color={theme.colors.primary} />
              <Text size="small" weight="semibold" tone="primary">
                {t('recipe.watchVideo', 'ভিডিও রেসিপি দেখুন')}
              </Text>
            </Pressable>
          ) : null}
        </ScrollView>

        {/* Done Button */}
        <View
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            padding: 20,
            paddingBottom: Math.max(insets.bottom, 20),
            backgroundColor: theme.colors.surface,
            borderTopWidth: 1,
            borderTopColor: theme.colors.border,
          }}>
          <Pressable
            onPress={() => {
              if (completedCount > 0 || steps.length === 0) {
                userDataRepository.recordHistory(recipe, 'cook').catch(() => {});
              }
              onClose();
            }}
            style={{
              height: 52,
              borderRadius: 26,
              backgroundColor: theme.colors.primary,
              alignItems: 'center',
              justifyContent: 'center',
            }}>
            <Text weight="bold" style={{ color: '#FFFFFF', fontSize: 16 }}>
              {completedCount === steps.length ? t('recipe.finishCooking', 'রান্না সম্পন্ন হয়েছে!') : t('common.done', 'ঠিক আছে')}
            </Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
};
