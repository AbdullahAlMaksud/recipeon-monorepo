import Ionicons from '@react-native-vector-icons/ionicons';
import { GlassView } from 'expo-glass-effect';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useUnistyles } from 'react-native-unistyles';

import { SproutIcon } from '@/components/icons';
import { Text } from '@/components/text';
import { homeStyles } from './home.styles';

export interface HomeHeroProps {
  onPressAction?: () => void;
}

export const HomeHero = ({ onPressAction }: HomeHeroProps) => {
  const { t } = useTranslation();
  const { theme } = useUnistyles();
  const router = useRouter();

  const handleAction = () => {
    if (onPressAction) {
      onPressAction();
    } else {
      router.push('/results');
    }
  };

  return (
    <View style={homeStyles.heroCard}>
      {/* Background Linear Gradient */}
      <LinearGradient
        colors={
          theme.isDark
            ? [
                'rgba(28, 56, 38, 0.90)',
                'rgba(18, 38, 25, 0.85)',
                'rgba(12, 28, 18, 0.92)',
              ]
            : [
                'rgba(244, 252, 245, 0.92)',
                'rgba(234, 247, 237, 0.80)',
                'rgba(218, 244, 225, 0.72)',
              ]
        }
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      {/* Frosted Glass Layer */}
      <GlassView
        glassEffectStyle="regular"
        colorScheme={theme.isDark ? 'dark' : 'light'}
        tintColor={
          theme.isDark
            ? 'rgba(20, 44, 28, 0.25)'
            : 'rgba(255, 255, 255, 0.35)'
        }
        style={homeStyles.heroGlassInner}>
        {/* Large Decorative Sprout Icon with Reduced Opacity (Watermark) */}
        <View style={homeStyles.heroLeavesOverlay}>
          <SproutIcon
            size={120}
            color={theme.isDark ? '#4ADE80' : '#15803D'}
            style={{
              opacity: theme.isDark ? 0.12 : 0.10,
              transform: [{ rotate: '-10deg' }],
            }}
          />
        </View>

        {/* Hero Content Row: Text on Left, Bottom-Aligned Button on Right */}
        <View style={homeStyles.heroContentRow}>
          <View style={homeStyles.heroTextCol}>
            <Text style={homeStyles.heroTitle}>
              {t('home.heroTitle', 'আপনার উপকরণ দিয়ে\nতৈরি করুন দারুণ সব রান্না')}
            </Text>
            <Text style={homeStyles.heroSubtitle}>
              {t('home.heroSubtitle', 'ঘরের সাধারণ উপকরণ দিয়েই\nমজার সব রেসিপি খুঁজে নিন।')}
            </Text>
          </View>

          {/* Bottom-aligned Action Button */}
          <View style={homeStyles.heroBottomAction}>
            <Pressable
              onPress={handleAction}
              accessibilityRole="button"
              accessibilityLabel={t('home.findRecipes', 'রেসিপি খুঁজুন')}
              style={({ pressed }) => [
                homeStyles.heroArrowBtn,
                pressed && homeStyles.pressed,
              ]}>
              <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
            </Pressable>
          </View>
        </View>
      </GlassView>
    </View>
  );
};
