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

import { Text } from '@/components/text';

interface ImageCarouselProps {
  images: string[];
  height?: number;
  borderRadius?: number;
  altText?: string;
}

export function ImageCarousel({
  images,
  height = 240,
  borderRadius = 24,
  altText = 'Recipe Cover',
}: ImageCarouselProps) {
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
        style={styles.scrollView}>
        {images.map((img, idx) => (
          <View key={`img-${idx}`} style={[styles.slide, { height }]}>
            <Image
              source={{ uri: img }}
              style={styles.image}
              contentFit="cover"
              transition={250}
              accessibilityLabel={`${altText} ${idx + 1}`}
            />
          </View>
        ))}
      </ScrollView>

      {/* Floating Badge (e.g. 1/3) */}
      <View style={styles.counterBadge}>
        <Text style={styles.counterText}>
          {activeIndex + 1}/{images.length}
        </Text>
      </View>

      {/* Pagination Dots */}
      <View style={styles.dotsRow}>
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
    </View>
  );
}

const screenWidth = Dimensions.get('window').width;

const styles = StyleSheet.create((theme) => ({
  singleContainer: {
    width: '100%',
    overflow: 'hidden',
    backgroundColor: theme.colors.surfaceMuted,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  carouselContainer: {
    width: '100%',
    overflow: 'hidden',
    backgroundColor: theme.colors.surfaceMuted,
    position: 'relative',
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  scrollView: {
    flex: 1,
  },
  slide: {
    width: Math.min(screenWidth - 32, 720),
    height: '100%',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  counterBadge: {
    position: 'absolute',
    top: 14,
    right: 14,
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  counterText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  dotsRow: {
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
    width: 20,
    backgroundColor: theme.colors.primary,
  },
  inactiveDot: {
    width: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.6)',
  },
}));
