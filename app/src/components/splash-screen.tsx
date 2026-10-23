import { Animated, Pressable, View } from 'react-native';
import { Image } from 'expo-image';
import { useTranslation } from 'react-i18next';
import { UnistylesRuntime } from 'react-native-unistyles';

import splashIconDark from '@/public/images/splash-icon-dark.png';
import splashIcon from '@/public/images/splash-icon.png';
import { Text } from '@/components/shared';

import { splashStyles } from './splash-screen.styles';
import { useSplashAnimation } from './use-splash-animation';

interface AnimatedSplashScreenProps {
  isReady: boolean;
  onFinish?: () => void;
}

export function AnimatedSplashScreen({ isReady, onFinish }: AnimatedSplashScreenProps) {
  const { t } = useTranslation();
  const theme = UnistylesRuntime.getTheme();
  const isDark = theme.isDark;

  const anim = useSplashAnimation(isReady, isDark, onFinish);

  const potSource = isDark ? splashIconDark : splashIcon;

  return (
    <Animated.View
      pointerEvents={anim.isExiting ? 'none' : 'auto'}
      style={[
        splashStyles.container,
        {
          opacity: anim.containerOpacity,
          transform: [{ scale: anim.containerScale }],
        },
      ]}>
      <Pressable
        onPress={anim.dismissSplash}
        style={splashStyles.container}
        accessibilityRole="button"
        accessibilityLabel={t('splash.skipLabel')}>
        <View style={splashStyles.contentContainer}>
          <View style={splashStyles.potWrapper}>
            <Animated.View
              style={[
                splashStyles.ambientHalo,
                {
                  transform: [{ scale: anim.glowScale }],
                  opacity: anim.glowOpacity,
                },
              ]}
            />

            <Animated.View
              style={[
                splashStyles.steamWisp1,
                {
                  opacity: anim.steam1Op,
                  transform: [{ translateY: anim.steam1Y }],
                },
              ]}
            />
            <Animated.View
              style={[
                splashStyles.steamWisp2,
                {
                  opacity: anim.steam2Op,
                  transform: [{ translateY: anim.steam2Y }, { rotate: '18deg' }],
                },
              ]}
            />

            <Animated.View
              style={[
                splashStyles.potIconBox,
                {
                  opacity: anim.potOpacity,
                  transform: [{ scale: anim.potScale }, { translateY: anim.potFloat }],
                },
              ]}>
              <Image
                source={potSource}
                style={splashStyles.potImage}
                contentFit="contain"
                priority="high"
              />
            </Animated.View>

            <Animated.View
              style={[
                splashStyles.shadow,
                {
                  transform: [{ scaleX: anim.shadowScale }],
                },
              ]}
            />
          </View>

          <Animated.View
            style={[
              splashStyles.brandSection,
              {
                opacity: anim.textOpacity,
                transform: [{ translateY: anim.textTranslateY }],
              },
            ]}>
            <View style={splashStyles.titleBadge}>
              <Text weight="bold" style={splashStyles.brandTitle}>
                {t('splash.brandName')}
              </Text>
            </View>

            <Text weight="medium" style={splashStyles.brandTagline}>
              {t('splash.tagline')}
            </Text>

            <Text style={splashStyles.brandDesc}>
              {t('splash.description')}
            </Text>
          </Animated.View>

          <Animated.View
            style={[
              splashStyles.bottomSection,
              { opacity: anim.badgeOpacity },
            ]}>
            <View style={splashStyles.loadingPill}>
              <Animated.View
                style={[
                  splashStyles.pulsingDot,
                  {
                    opacity: anim.pulseDot,
                  },
                ]}
              />
              <Text size="caption" weight="medium" style={splashStyles.pillText}>
                {t('splash.status')}
              </Text>
            </View>
          </Animated.View>
        </View>
      </Pressable>
    </Animated.View>
  );
}
