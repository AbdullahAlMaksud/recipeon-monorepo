import Ionicons from '@react-native-vector-icons/ionicons';
import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { SproutIcon } from '@/components/icons';
import { Text } from '@/components/text';
import { homeStyles } from './home.styles';

export interface HomeHeroProps {
  onPressAction?: () => void;
}

export const HomeHero = ({ onPressAction }: HomeHeroProps) => {
  const { t } = useTranslation();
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
      {/* Decorative sprout leaf in background */}
      <View style={homeStyles.heroLeavesOverlay}>
        <SproutIcon size={46} color="#8FC496" style={{ opacity: 0.55 }} />
      </View>

      {/* Hero Text Content */}
      <View style={homeStyles.heroTextCol}>
        <Text style={homeStyles.heroTitle}>
          {t('home.heroTitle', 'আপনার উপকরণ দিয়ে\nতৈরি করুন দারুণ সব রান্না')}
        </Text>
        <Text style={homeStyles.heroSubtitle}>
          {t('home.heroSubtitle', 'ঘরের সাধারণ উপকরণ দিয়েই\nমজার সব রেসিপি খুঁজে নিন।')}
        </Text>
      </View>

      {/* Right Circular Action Button */}
      <View style={homeStyles.heroRightAction}>
        <Pressable
          onPress={handleAction}
          accessibilityRole="button"
          accessibilityLabel="Explore recipes"
          style={({ pressed }) => [
            homeStyles.heroArrowBtn,
            pressed && homeStyles.pressed,
          ]}>
          <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
        </Pressable>
      </View>
    </View>
  );
};
