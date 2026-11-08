import { Image } from 'expo-image';
import React, { useEffect } from 'react';
import { View } from 'react-native';
import { useTranslation } from 'react-i18next';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
  Easing,
  runOnJS,
} from 'react-native-reanimated';
import { StyleSheet } from 'react-native-unistyles';

import potIcon from '@/assets/images/icon/pot.png';
import { Text } from '@/components/shared';

interface WelcomeSyncScreenProps {
  visible: boolean;
  onDismissed?: () => void;
}

export const WelcomeSyncScreen: React.FC<WelcomeSyncScreenProps> = ({
  visible,
  onDismissed,
}) => {
  const { t } = useTranslation();

  // Animation values
  const opacity = useSharedValue(visible ? 1 : 0);
  const pulseScale = useSharedValue(1);

  useEffect(() => {
    if (visible) {
      opacity.value = withTiming(1, {
        duration: 350,
        easing: Easing.out(Easing.ease),
      });
    } else {
      opacity.value = withTiming(
        0,
        {
          duration: 400,
          easing: Easing.inOut(Easing.ease),
        },
        (finished) => {
          if (finished && onDismissed) {
            runOnJS(onDismissed)();
          }
        },
      );
    }
  }, [visible, opacity, onDismissed]);

  useEffect(() => {
    pulseScale.value = withRepeat(
      withSequence(
        withTiming(1.06, { duration: 1400, easing: Easing.inOut(Easing.ease) }),
        withTiming(1, { duration: 1400, easing: Easing.inOut(Easing.ease) }),
      ),
      -1,
      true,
    );
  }, [pulseScale]);

  const animatedContainerStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  const animatedLogoStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulseScale.value }],
  }));

  return (
    <Animated.View
      pointerEvents={visible ? 'auto' : 'none'}
      style={[styles.container, animatedContainerStyle]}>
      {/* Background Decorators */}
      <View style={styles.topOrb} />
      <View style={styles.bottomOrb} />

      {/* Main Content Area */}
      <View style={styles.content}>
        {/* Animated Brand Logo */}
        <Animated.View style={[styles.logoBadge, animatedLogoStyle]}>
          <Image
            source={potIcon}
            style={styles.logoImage}
            contentFit="contain"
            priority="high"
          />
        </Animated.View>

        {/* Brand Name & Tagline */}
        <View style={styles.titleSection}>
          <Text weight="bold" style={styles.brandTitle}>
            {t('common.appName', 'রেসিপিয়ন')}
          </Text>
          <Text weight="medium" style={styles.tagline}>
            রান্নার সহজ সমাধান আপনার হাতের মুঠোয়
          </Text>
        </View>

        {/* Welcome Message Card */}
        <View style={styles.welcomeCard}>
          <Text weight="bold" size="lead" style={styles.welcomeHeading}>
            রেসিপিয়ন-এ আপনাকে স্বাগতম! ✨
          </Text>
          <Text tone="muted" style={styles.welcomeDesc}>
            প্রথমবার ব্যবহারের জন্য প্রয়োজনীয় সব রেসিপি ও উপকরণের তথ্য প্রস্তুত করা হচ্ছে। একবার সিঙ্ক হলে পরবর্তীতে সম্পূর্ণ অফলাইনে অ্যাপটি ব্যবহার করতে পারবেন।
          </Text>
        </View>

        {/* Highlights Preview */}
        <View style={styles.featuresRow}>
          <View style={styles.featureItem}>
            <Text style={styles.featureEmoji}>🍲</Text>
            <Text weight="semibold" style={styles.featureText}>
              ৩০০+ রেসিপি
            </Text>
          </View>
          <View style={styles.featureDivider} />
          <View style={styles.featureItem}>
            <Text style={styles.featureEmoji}>🥬</Text>
            <Text weight="semibold" style={styles.featureText}>
              স্মার্ট উপকরণ ফিল্টার
            </Text>
          </View>
          <View style={styles.featureDivider} />
          <View style={styles.featureItem}>
            <Text style={styles.featureEmoji}>📶</Text>
            <Text weight="semibold" style={styles.featureText}>
              ১০০% অফলাইন
            </Text>
          </View>
        </View>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create((theme, rt) => ({
  container: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: theme.colors.background,
    zIndex: 90,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.xl,
    paddingTop: rt.insets.top,
    paddingBottom: rt.insets.bottom,
  },
  topOrb: {
    position: 'absolute',
    top: -80,
    left: -60,
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: theme.colors.primarySoft,
    opacity: 0.5,
  },
  bottomOrb: {
    position: 'absolute',
    bottom: -100,
    right: -80,
    width: 320,
    height: 320,
    borderRadius: 160,
    backgroundColor: theme.colors.surfaceMuted,
    opacity: 0.6,
  },
  content: {
    width: '100%',
    maxWidth: 400,
    alignItems: 'center',
    gap: theme.spacing.xl,
  },
  logoBadge: {
    width: 104,
    height: 104,
    borderRadius: 52,
    backgroundColor: theme.colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: theme.colors.primary,
    shadowColor: theme.colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 8,
  },
  logoImage: {
    width: 60,
    height: 60,
  },
  titleSection: {
    alignItems: 'center',
    gap: 6,
  },
  brandTitle: {
    fontSize: 34,
    color: theme.colors.text,
    fontFamily: theme.fonts.bold,
    letterSpacing: -0.5,
  },
  tagline: {
    fontSize: 14.5,
    color: theme.colors.textMuted,
    textAlign: 'center',
  },
  welcomeCard: {
    width: '100%',
    backgroundColor: theme.colors.surface,
    borderRadius: 20,
    padding: theme.spacing.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
    alignItems: 'center',
    gap: 8,
    shadowColor: theme.colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
  },
  welcomeHeading: {
    color: theme.colors.text,
    textAlign: 'center',
    fontSize: 18,
  },
  welcomeDesc: {
    textAlign: 'center',
    fontSize: 13,
    lineHeight: 20,
  },
  featuresRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    width: '100%',
    paddingVertical: theme.spacing.sm,
    backgroundColor: theme.colors.surfaceMuted,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: theme.colors.borderSubtle,
  },
  featureItem: {
    alignItems: 'center',
    gap: 3,
    flex: 1,
  },
  featureEmoji: {
    fontSize: 18,
  },
  featureText: {
    fontSize: 11,
    color: theme.colors.textMuted,
    textAlign: 'center',
  },
  featureDivider: {
    width: 1,
    height: 24,
    backgroundColor: theme.colors.border,
  },
}));

export default WelcomeSyncScreen;
