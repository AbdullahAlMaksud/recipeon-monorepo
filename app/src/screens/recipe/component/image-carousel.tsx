import { useState } from 'react';
import {
  Dimensions,
  NativeScrollEvent,
  NativeSyntheticEvent,
  ScrollView,
  View,
} from 'react-native';
import { Image } from 'expo-image';
import { StyleSheet } from 'react-native-unistyles';

import { Text } from '@/components/shared';

interface ImageCarouselProps {
  images: string[];
  height?: number;
  borderRadius?: number;
  altText?: string;
}

export const ImageCarousel: React.FC<ImageCarouselProps> = ({
  images,
  height = 240,
  borderRadius = 24,
  altText = 'Recipe Cover',
}) => {
  const [activeIndex, setActiveIndex] = useState(0);

  if (!images || images.length === 0) {
    return null;
  }

  if (images.length === 1) {
    return (
      <View style={[styles.singleContainer, { height, borderRadius }]}>
        <Image
          source={{ uri: images[0] }}
          style={styles.image}
          contentFit="cover"
          transition={300}
          accessibilityLabel={altText}
        />
      </View>
    );
  }

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const slideSize = event.nativeEvent.layoutMeasurement.width;
    if (slideSize > 0) {
      const index = Math.round(event.nativeEvent.contentOffset.x / slideSize);
      if (index !== activeIndex && index >= 0 && index < images.length) {
        setActiveIndex(index);
      }
    }
  };

  return (
    <View style={[styles.carouselContainer, { height, borderRadius }]}>
      <ScrollView
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={handleScroll}
        scrollEventThrottle={16}
        style={styles.scrollView}>
        {images.map((imgUri, idx) => (
          <View key={`img-${idx}`} style={[styles.slide, { height }]}>
            <Image
              source={{ uri: imgUri }}
              style={styles.image}
              contentFit="cover"
              transition={300}
              accessibilityLabel={`${altText} ${idx + 1}`}
            />
          </View>
        ))}
      </ScrollView>

      {/* Pagination Indicator Dots */}
      <View style={styles.pagination}>
        {images.map((_, idx) => (
          <View
            key={`dot-${idx}`}
            style={[
              styles.dot,
              idx === activeIndex ? styles.activeDot : styles.inactiveDot,
            ]}
          />
        ))}
      </View>

      {/* Counter Badge */}
      <View style={styles.counterBadge}>
        <Text style={styles.counterText}>
          {activeIndex + 1}/{images.length}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create((theme) => ({
  singleContainer: {
    width: '100%',
    overflow: 'hidden',
    backgroundColor: theme.colors.surfaceMuted,
  },
  carouselContainer: {
    width: '100%',
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: theme.colors.surfaceMuted,
  },
  scrollView: {
    width: '100%',
  },
  slide: {
    width: Dimensions.get('window').width - 32, // Match screen padding bounds
    maxWidth: 688,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  pagination: {
    position: 'absolute',
    bottom: 12,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
  },
  dot: {
    height: 6,
    borderRadius: 3,
  },
  activeDot: {
    width: 18,
    backgroundColor: '#FFFFFF',
  },
  inactiveDot: {
    width: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
  },
  counterBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  counterText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '600',
  },
}));
