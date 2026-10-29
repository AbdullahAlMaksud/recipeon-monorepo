import Ionicons from '@react-native-vector-icons/ionicons';
import { Image } from 'expo-image';
import React, { useEffect, useState } from 'react';
import { Alert, Platform, Pressable, ToastAndroid, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { useUnistyles } from 'react-native-unistyles';

import potIcon from '@/assets/images/icon/pot.png';
import { Text } from '@/components/shared';
import { useSync } from '@/services';
import { homeStyles } from './home.styles';

export const HomeBrandHeader = () => {
  const { t } = useTranslation();
  const { theme } = useUnistyles();
  const { isSyncing, sync } = useSync();
  const [showSuccess, setShowSuccess] = useState(false);

  const rotation = useSharedValue(0);

  useEffect(() => {
    if (isSyncing) {
      rotation.value = 0;
      rotation.value = withRepeat(
        withTiming(360, { duration: 900, easing: Easing.linear }),
        -1,
        false,
      );
    } else {
      cancelAnimation(rotation);
      rotation.value = withTiming(0, { duration: 250 });
    }
  }, [isSyncing, rotation]);

  const animatedIconStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
  }));

  const handleSyncPress = async () => {
    if (isSyncing) return;
    try {
      // Force full bootstrap refresh with live progress modal
      const res = await sync(true, true, true);
      if (res?.success) {
        setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 2500);

        if (Platform.OS === 'android') {
          ToastAndroid.show(
            t('home.syncSuccess', 'অনলাইন ডেটাবেজের সাথে ডেটা আপডেট সম্পন্ন হয়েছে!'),
            ToastAndroid.SHORT,
          );
        }
      } else {
        if (Platform.OS === 'android') {
          ToastAndroid.show(
            t('home.syncFailed', 'ইন্টারনেট সংযোগ পাওয়া যায়নি। অফলাইন ডেটা সচল রয়েছে।'),
            ToastAndroid.LONG,
          );
        } else {
          Alert.alert(
            t('home.syncTitle', 'ডেটাবেজ সিংক'),
            t('home.syncFailedDesc', 'ইন্টারনেট সংযোগ পাওয়া যায়নি। অ্যাপটি অফলাইন ডেটা নিয়ে সচল রয়েছে।'),
          );
        }
      }
    } catch {
      if (Platform.OS === 'android') {
        ToastAndroid.show(
          t('home.syncFailed', 'ইন্টারনেট সংযোগ পাওয়া যায়নি। অফলাইন ডেটা সচল রয়েছে।'),
          ToastAndroid.SHORT,
        );
      }
    }
  };

  const iconColor = isSyncing
    ? theme.colors.primary
    : theme.isDark
      ? '#A1C4A8'
      : '#2E7D32';

  return (
    <View style={homeStyles.topHeader}>
      <View style={homeStyles.brandGroup}>
        <View style={homeStyles.leafIconBox}>
          <Image
            source={potIcon}
            style={homeStyles.brandIcon}
            contentFit="contain"
          />
        </View>
        <View style={homeStyles.titleColumn}>
          <Text size="heading" weight="bold" style={homeStyles.brandTitle}>
            {t('home.brandTitle', 'পাতিল')}
          </Text>
          <Text size="caption" style={homeStyles.brandSubtitle}>
            {t('home.brandSubtitle', 'রান্নার সহজ সঙ্গী')}
          </Text>
        </View>
      </View>

      {/* Resync Button in Top Right Corner */}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('home.resyncA11y', 'অনলাইন ডেটাবেজ আপডেট করুন')}
        accessibilityHint={t('home.resyncHint', 'অনলাইন সার্ভারের সাথে ডেটা সিংক করতে ট্যাপ করুন')}
        disabled={isSyncing}
        onPress={handleSyncPress}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        style={({ pressed }) => [
          homeStyles.resyncButton,
          isSyncing && homeStyles.resyncButtonActive,
          pressed && { opacity: 0.7, transform: [{ scale: 0.95 }] },
        ]}>
        {showSuccess && !isSyncing ? (
          <Ionicons
            name="checkmark-circle"
            size={22}
            color={theme.colors.primary}
          />
        ) : (
          <Animated.View style={animatedIconStyle}>
            <Ionicons
              name={isSyncing ? 'sync' : 'sync-outline'}
              size={20}
              color={iconColor}
            />
          </Animated.View>
        )}
      </Pressable>
    </View>
  );
};

export default HomeBrandHeader;
