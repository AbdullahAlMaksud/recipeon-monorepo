import { StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedStyle,
  type SharedValue,
} from 'react-native-reanimated';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { StyleSheet as UniStyleSheet, useUnistyles } from 'react-native-unistyles';

import headerProduceImg from '@/assets/images/header-produce.jpg';

interface HomeHeaderBackgroundProps {
  scrollY: SharedValue<number>;
  /**
   * Fully expanded header height. The image is sized to this fixed value so
   * it is never re-laid-out while the header collapses; the container just
   * clips it.
   */
  expandedHeight: number;
}

const IMAGE_BLEED = 20;

export const HomeHeaderBackground = ({
  scrollY,
  expandedHeight,
}: HomeHeaderBackgroundProps) => {
  const { theme } = useUnistyles();

  // Gentle parallax shift, runs entirely on the UI thread.
  // Range starts at 0 + clamped, so overscroll never moves the image.
  const imageAnimatedStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateY: interpolate(
          scrollY.value,
          [0, 200],
          [0, -25],
          Extrapolation.CLAMP,
        ),
      },
    ],
  }));

  return (
    <View style={styles.container} pointerEvents="none">
      {/* Base theme background under the image */}
      <View style={styles.baseFill} />

      {/* Fresh culinary produce backdrop */}
      <Animated.View
        style={[
          styles.imageWrapper,
          { height: expandedHeight + IMAGE_BLEED },
          imageAnimatedStyle,
        ]}>
        <Image
          source={headerProduceImg}
          style={styles.image}
          contentFit="cover"
          contentPosition="top right"
          transition={200}
        />
      </Animated.View>

      {/* Smooth vertical fade to page background below the search bar */}
      <Svg
        style={StyleSheet.absoluteFill}
        preserveAspectRatio="none"
        width="100%"
        height="100%">
        <Defs>
          <LinearGradient id="patilHeaderGrad" x1="0" y1="0" x2="0" y2="1">
            <Stop
              offset="0%"
              stopColor={theme.isDark ? '#0E1710' : '#FAFDFB'}
              stopOpacity={theme.isDark ? 0.25 : 0}
            />
            <Stop
              offset="35%"
              stopColor={theme.isDark ? '#0E1710' : '#FAFDFB'}
              stopOpacity={theme.isDark ? 0.35 : 0}
            />
            <Stop
              offset="65%"
              stopColor={theme.colors.background}
              stopOpacity={theme.isDark ? 0.75 : 0.4}
            />
            <Stop
              offset="88%"
              stopColor={theme.colors.background}
              stopOpacity={theme.isDark ? 0.95 : 0.88}
            />
            <Stop
              offset="100%"
              stopColor={theme.colors.background}
              stopOpacity={1}
            />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#patilHeaderGrad)" />
      </Svg>
    </View>
  );
};

const styles = UniStyleSheet.create((theme) => ({
  container: {
    ...StyleSheet.absoluteFill,
    overflow: 'hidden',
  },
  baseFill: {
    ...StyleSheet.absoluteFill,
    backgroundColor: theme.colors.background,
  },
  imageWrapper: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },
  image: {
    width: '100%',
    height: '100%',
    opacity: theme.isDark ? 0.6 : 1.0,
  },
}));

export default HomeHeaderBackground;
