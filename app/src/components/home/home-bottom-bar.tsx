import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import { ActivityIndicator, Pressable, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useUnistyles } from 'react-native-unistyles';

import { Text } from '@/components/text';
import { toLocalizedNumber } from '@/lib/format';
import { homeStyles } from './home.styles';

export interface HomeBottomBarProps {
  count: number;
  isPending: boolean;
  onSubmit: () => void;
  onAiSubmit?: () => void;
}

export const HomeBottomBar = ({
  count,
  isPending,
  onSubmit,
  onAiSubmit,
}: HomeBottomBarProps) => {
  const { t, i18n } = useTranslation();
  const { theme } = useUnistyles();

  if (count === 0) return null;

  const countText =
    count === 1
      ? t('home.selectedOne')
      : t('home.selectedMultiple', { count: toLocalizedNumber(count, i18n.language) });

  return (
    <View style={homeStyles.floatingBar}>
      <View style={homeStyles.floatingLeft}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Ionicons name="checkmark-circle" size={17} color={theme.colors.primary} />
          <Text weight="bold" style={homeStyles.floatingCount}>
            {countText}
          </Text>
        </View>
        <Text style={homeStyles.floatingSub}>
          {t('home.heroSubtitle', 'ঘরের সাধারণ উপকরণ দিয়েই মজার সব রেসিপি')}
        </Text>
      </View>

      <View style={homeStyles.floatingBtnGroup}>
        {onAiSubmit && (
          <Pressable
            onPress={onAiSubmit}
            disabled={isPending}
            accessibilityRole="button"
            accessibilityLabel="AI রেসিপি"
            style={({ pressed }) => [
              homeStyles.floatingAiBtn,
              pressed && homeStyles.pressed,
            ]}>
            <Ionicons name="sparkles" size={15} color="#FFFFFF" />
            <Text style={homeStyles.floatingAiBtnText}>AI</Text>
          </Pressable>
        )}

        <Pressable
          onPress={onSubmit}
          disabled={isPending}
          accessibilityRole="button"
          accessibilityLabel={t('home.findRecipes')}
          style={({ pressed }) => [
            homeStyles.floatingBtn,
            pressed && homeStyles.pressed,
          ]}>
          {isPending ? (
            <>
              <ActivityIndicator color={theme.colors.onPrimary} size="small" />
              <Text style={homeStyles.floatingBtnText}>{t('home.finding')}</Text>
            </>
          ) : (
            <>
              <Ionicons name="restaurant-outline" size={16} color={theme.colors.onPrimary} />
              <Text style={homeStyles.floatingBtnText}>{t('home.findRecipes')}</Text>
              <Ionicons name="arrow-forward" size={15} color={theme.colors.onPrimary} />
            </>
          )}
        </Pressable>
      </View>
    </View>
  );
};

export default HomeBottomBar;
