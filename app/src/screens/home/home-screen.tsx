import { useRouter } from 'expo-router';
import React, { useCallback, useMemo, useState } from 'react';
import { LayoutChangeEvent, RefreshControl, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';
import { UnistylesRuntime } from 'react-native-unistyles';

import { FEATURED_ORDER } from '@/lib/ingredient-images';
import type { Category, Ingredient } from '@/lib/types';
import { useIngredients, useSync, type IngredientFilterOptions } from '@/services';
import { useFridge } from '@/store/fridge';
import {
  HomeBottomBar,
  HomeBrandHeader,
  HomeCategoryPills,
  HomeFilterModal,
  HomeHeaderBackground,
  HomeHero,
  HomeIngredientGrid,
  HomeSearchBar,
  homeStyles,
} from './component';

// Module-level constants so they never change between renders
const BANNER_HEIGHT = 140;
const BANNER_COLLAPSE_DISTANCE = 160;

export const HomeScreen = () => {
  const { i18n } = useTranslation();
  const router = useRouter();

  const selected = useFridge((s) => s.selected);
  const toggle = useFridge((s) => s.toggle);
  const clear = useFridge((s) => s.clear);

  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<Category | 'all'>('all');
  const [filterModalVisible, setFilterModalVisible] = useState(false);

  const [filterOptions, setFilterOptions] = useState<IngredientFilterOptions>({
    category: 'all',
    staple: 'all',
    sortBy: 'category',
    order: 'asc',
  });

  const currentLang = i18n.language || 'bn';

  // Construct combined query params for server fetch
  const effectiveFilterParams = useMemo<IngredientFilterOptions>(() => {
    return {
      ...filterOptions,
      category: activeCategory !== 'all' ? activeCategory : filterOptions.category,
      search: query.trim() || undefined,
    };
  }, [filterOptions, activeCategory, query]);

  // Fetch from server / local fallback with TanStack Query
  const { data, isPending, isError, error, refetch } = useIngredients(effectiveFilterParams);
  const { isSyncing, sync: triggerSync } = useSync();

  // Sort and display featured ingredients cleanly
  const displayedItems = useMemo(() => {
    if (!data) return [];
    const q = query.trim().toLowerCase();

    // Secondary client-side refinement if needed
    const filtered = data.filter((item) => {
      const matchesQuery =
        !q ||
        item.nameEn.toLowerCase().includes(q) ||
        item.nameBn.includes(q);
      const matchesCategory =
        activeCategory === 'all' || item.category === activeCategory;
      return matchesQuery && matchesCategory;
    });

    if (q || activeCategory !== 'all' || filterOptions.sortBy !== 'category') {
      return filtered;
    }

    const featured: Ingredient[] = [];
    const rest: Ingredient[] = [];

    FEATURED_ORDER.forEach((slug) => {
      const match = filtered.find((i) => i.slug === slug || i.id === slug);
      if (match) featured.push(match);
    });

    filtered.forEach((item) => {
      const itemKey = item.slug || item.id;
      if (!FEATURED_ORDER.includes(itemKey)) {
        rest.push(item);
      }
    });

    return [...featured, ...rest];
  }, [data, query, activeCategory, filterOptions.sortBy]);

  const count = selected.length;

  const hasActiveFilters = Boolean(
    filterOptions.staple !== 'false' ||
    filterOptions.sortBy !== 'category' ||
    filterOptions.order !== 'asc',
  );

  const handleApplyFilter = (newFilters: IngredientFilterOptions) => {
    setFilterOptions(newFilters);
    if (newFilters.category) {
      setActiveCategory(newFilters.category as any);
    }
  };

  const handleCategorySelect = (cat: Category | 'all') => {
    setActiveCategory(cat);
    setFilterOptions((prev) => ({ ...prev, category: cat }));
  };

  // Track initial expanded header height for precise ScrollView paddingTop
  const fallbackHeaderHeight = UnistylesRuntime.insets.top + 348;
  const [headerHeight, setHeaderHeight] = useState<number>(fallbackHeaderHeight);
  const [headerMeasured, setHeaderMeasured] = useState(false);

  const onHeaderLayout = useCallback(
    (e: LayoutChangeEvent) => {
      if (headerMeasured) return;
      const measured = Math.round(e.nativeEvent.layout.height);
      if (measured > 240) {
        setHeaderMeasured(true);
        setHeaderHeight(measured);
      }
    },
    [headerMeasured],
  );

  // Scroll position lives on the UI thread. Handler runs there too, so the
  // parallax never depends on JS thread load.
  const scrollY = useSharedValue(0);

  const onScroll = useAnimatedScrollHandler((event) => {
    scrollY.value = event.contentOffset.y;
  });

  // Every range starts at 0 and is clamped, so iOS bounce (negative offsets)
  // can never make the header jump.
  const bannerWrapperStyle = useAnimatedStyle(() => ({
    height: interpolate(
      scrollY.value,
      [0, BANNER_COLLAPSE_DISTANCE],
      [BANNER_HEIGHT, 0],
      Extrapolation.CLAMP,
    ),
    marginBottom: interpolate(
      scrollY.value,
      [0, BANNER_COLLAPSE_DISTANCE],
      [10, 0],
      Extrapolation.CLAMP,
    ),
    opacity: interpolate(
      scrollY.value,
      [0, 110],
      [1, 0],
      Extrapolation.CLAMP,
    ),
  }));

  const bannerInnerStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateY: interpolate(
          scrollY.value,
          [0, BANNER_COLLAPSE_DISTANCE],
          [0, -35],
          Extrapolation.CLAMP,
        ),
      },
      {
        scale: interpolate(
          scrollY.value,
          [0, BANNER_COLLAPSE_DISTANCE],
          [1, 0.96],
          Extrapolation.CLAMP,
        ),
      },
    ],
  }));

  const borderStyle = useAnimatedStyle(() => ({
    opacity: interpolate(
      scrollY.value,
      [0, 30],
      [0, 1],
      Extrapolation.CLAMP,
    ),
  }));

  const handleOpenResults = useCallback(() => router.push('/results'), [router]);

  return (
    <View style={homeStyles.screen}>
      <Animated.ScrollView
        contentContainerStyle={[
          homeStyles.content,
          { paddingTop: headerHeight },
        ]}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
        scrollEventThrottle={16}
        refreshControl={
          <RefreshControl
            refreshing={isSyncing}
            onRefresh={() => {
              triggerSync(true);
              refetch();
            }}
          />
        }
        onScroll={onScroll}>
        {/* Ingredient Cards Grid */}
        <HomeIngredientGrid
          items={displayedItems}
          selected={selected}
          onToggle={toggle}
          onClear={clear}
          isPending={isPending}
          isError={isError}
          error={error}
          onRetry={() => {
            triggerSync(true);
            refetch();
          }}
          currentLang={currentLang}
        />
      </Animated.ScrollView>

      {/* Sticky Header with Parallax Collapsible Banner */}
      <View
        style={homeStyles.stickyHeaderWrapper}
        onLayout={onHeaderLayout}
        pointerEvents="box-none">
        {/* Header Background (Culinary Produce Cover & Fade Gradient) */}
        <HomeHeaderBackground scrollY={scrollY} expandedHeight={headerHeight} />

        <View style={homeStyles.stickyHeaderInner}>
          {/* Brand Header */}
          <HomeBrandHeader />

          {/* Search Bar with Filter Button */}
          <HomeSearchBar
            query={query}
            onChangeQuery={setQuery}
            onOpenFilter={() => setFilterModalVisible(true)}
            hasActiveFilters={hasActiveFilters}
          />

          {/* Parallax Collapsible Hero Banner.
              Outer wrapper shrinks + clips; the inner block keeps a FIXED
              height so the hero card is never re-laid-out while scrolling. */}
          <Animated.View
            pointerEvents="box-none"
            style={[
              homeStyles.heroBannerWrapper,
              { overflow: 'hidden' },
              bannerWrapperStyle,
            ]}>
            <Animated.View
              style={[
                homeStyles.heroBannerInner,
                { height: BANNER_HEIGHT, flexShrink: 0 },
                bannerInnerStyle,
              ]}>
              <HomeHero onPressAction={handleOpenResults} />
            </Animated.View>
          </Animated.View>

          {/* Category Filter Pills */}
          <HomeCategoryPills
            activeCategory={activeCategory}
            onSelectCategory={handleCategorySelect}
            currentLang={currentLang}
          />
        </View>

        {/* Sticky Header Bottom Border Divider */}
        <Animated.View
          style={[homeStyles.stickyHeaderBorder, borderStyle]}
          pointerEvents="none"
        />
      </View>

      {/* Floating Bottom Action Bar */}
      <HomeBottomBar
        count={count}
        isPending={false}
        onSubmit={handleOpenResults}
        onAiSubmit={() =>
          router.push({
            pathname: '/results',
            params: { tab: 'ai', auto: '1' },
          })
        }
      />

      {/* Filter Modal */}
      <HomeFilterModal
        visible={filterModalVisible}
        currentFilters={filterOptions}
        onApply={handleApplyFilter}
        onClose={() => setFilterModalVisible(false)}
        currentLang={currentLang}
      />
    </View>
  );
};

export default HomeScreen;