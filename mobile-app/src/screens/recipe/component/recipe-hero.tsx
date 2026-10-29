import Ionicons from '@react-native-vector-icons/ionicons';
import { useRouter } from 'expo-router';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  ScrollView,
  useWindowDimensions,
  View,
} from 'react-native';
import { Image } from 'expo-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useUnistyles } from 'react-native-unistyles';

import { FALLBACK_RECIPE_COVERS } from '@/lib/fallback-covers';
import { getRecipeName } from '@/lib/format';
import type { SuggestedRecipe } from '@/lib/types';
import { recipeStyles } from './recipe.styles';

interface RecipeHeroProps {
  recipe: SuggestedRecipe;
  isFavorite: boolean;
  onToggleFavorite: () => void;
}

/**
 * Checks whether a candidate string is a valid remote HTTP/HTTPS image URL.
 * Rejects empty strings, local placeholders (/OWNER/), unhosted raw GitHub links,
 * and relative image keys (/image/...).
 */
function isValidRemoteCoverUrl(url: unknown): url is string {
  if (typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (!/^https?:\/\//i.test(trimmed)) return false;
  if (trimmed.includes('/OWNER/')) return false;
  if (trimmed.includes('raw.githubusercontent.com')) return false;
  if (trimmed.startsWith('image/') || trimmed.startsWith('/image/')) return false;
  return true;
}

export const RecipeHero: React.FC<RecipeHeroProps> = ({
  recipe,
  isFavorite,
  onToggleFavorite,
}) => {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { theme } = useUnistyles();
  const { width: screenWidth } = useWindowDimensions();

  const scrollRef = useRef<React.ElementRef<typeof ScrollView>>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const isInteracting = useRef(false);
  const pauseTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Track failed remote image URLs (network errors, 404s, etc.)
  const [failedUrls, setFailedUrls] = useState<Set<string>>(() => new Set());

  // Extract valid cover images, or fallback to the 4 local cover assets
  const images = useMemo(() => {
    const list: string[] = [];

    if (Array.isArray(recipe.coverImages) && recipe.coverImages.length > 0) {
      for (const item of recipe.coverImages) {
        if (isValidRemoteCoverUrl(item) && !failedUrls.has(item.trim())) {
          list.push(item.trim());
        }
      }
    }

    if (
      list.length === 0 &&
      isValidRemoteCoverUrl(recipe.image) &&
      !failedUrls.has(recipe.image.trim())
    ) {
      list.push(recipe.image.trim());
    }

    // Deduplicate any repeated remote URLs
    const uniqueList = Array.from(new Set(list));

    // Fall back to the 4 curated local cover assets if no valid remote images exist or all failed
    return uniqueList.length > 0 ? uniqueList : FALLBACK_RECIPE_COVERS;
  }, [recipe.coverImages, recipe.image, failedUrls]);

  // Keep active index in bounds when images list changes
  useEffect(() => {
    if (activeIndex >= images.length) {
      setActiveIndex(0);
    }
  }, [images.length, activeIndex]);

  // Auto-scrolling carousel effect
  useEffect(() => {
    if (images.length <= 1) return;

    const interval = setInterval(() => {
      if (isInteracting.current) return;

      setActiveIndex((prevIndex) => {
        const nextIndex = (prevIndex + 1) % images.length;
        scrollRef.current?.scrollTo({
          x: nextIndex * screenWidth,
          animated: true,
        });
        return nextIndex;
      });
    }, 3500);

    return () => clearInterval(interval);
  }, [images.length, screenWidth]);

  const handleScrollBegin = () => {
    isInteracting.current = true;
    if (pauseTimeoutRef.current) {
      clearTimeout(pauseTimeoutRef.current);
    }
  };

  const handleScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const offset = e.nativeEvent.contentOffset.x;
    const index = Math.round(offset / screenWidth);
    if (index >= 0 && index < images.length) {
      setActiveIndex(index);
    }

    // Resume auto-scrolling 2 seconds after user finishes manual swipe
    if (pauseTimeoutRef.current) {
      clearTimeout(pauseTimeoutRef.current);
    }
    pauseTimeoutRef.current = setTimeout(() => {
      isInteracting.current = false;
    }, 2000);
  };

  const handleImageError = (img: string | number | any) => {
    if (typeof img === 'string') {
      setFailedUrls((prev) => {
        const next = new Set(prev);
        next.add(img);
        return next;
      });
    }
  };

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(tabs)');
    }
  };

  return (
    <View style={recipeStyles.heroContainer}>
      {/* Auto-scrolling Image Carousel */}
      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScrollBeginDrag={handleScrollBegin}
        onMomentumScrollEnd={handleScrollEnd}
        scrollEventThrottle={16}
        style={{ width: '100%', height: '100%' }}>
        {images.map((img, idx) => (
          <View key={typeof img === 'string' ? img : idx} style={{ width: screenWidth, height: '100%' }}>
            <Image
              source={typeof img === 'string' ? { uri: img } : img}
              style={recipeStyles.heroImage}
              contentFit="cover"
              transition={300}
              priority="high"
              onError={() => handleImageError(img)}
              accessibilityLabel={`${getRecipeName(recipe, 'bn')} cover ${idx + 1}`}
            />
          </View>
        ))}
      </ScrollView>

      {/* Pagination Indicator Dots */}
      {images.length > 1 && (
        <View
          style={{
            position: 'absolute',
            bottom: 44, // Placed right above the -32px rounded sheet curve
            left: 0,
            right: 0,
            flexDirection: 'row',
            justifyContent: 'center',
            alignItems: 'center',
            gap: 6,
            zIndex: 8,
          }}>
          {images.map((_, idx) => {
            const isActive = idx === activeIndex;
            return (
              <View
                key={idx}
                style={{
                  height: 6,
                  width: isActive ? 22 : 6,
                  borderRadius: 3,
                  backgroundColor: isActive ? '#FFFFFF' : 'rgba(255, 255, 255, 0.55)',
                  shadowColor: '#000000',
                  shadowOffset: { width: 0, height: 1 },
                  shadowOpacity: 0.3,
                  shadowRadius: 2,
                  elevation: 2,
                }}
              />
            );
          })}
        </View>
      )}

      {/* Floating Header Buttons */}
      <View style={[recipeStyles.floatingHeader, { top: Math.max(insets.top, 16) }]}>
        <Pressable
          onPress={handleBack}
          style={recipeStyles.iconButton}
          accessibilityRole="button"
          accessibilityLabel="Go back"
          hitSlop={8}>
          <Ionicons name="arrow-back" size={22} color="#1E293B" />
        </Pressable>

        <Pressable
          onPress={onToggleFavorite}
          style={recipeStyles.iconButton}
          accessibilityRole="button"
          accessibilityLabel={isFavorite ? 'Remove from saved' : 'Save recipe'}
          hitSlop={8}>
          <Ionicons
            name={isFavorite ? 'bookmark' : 'bookmark-outline'}
            size={22}
            color={isFavorite ? theme.colors.primary : '#1E293B'}
          />
        </Pressable>
      </View>
    </View>
  );
};

