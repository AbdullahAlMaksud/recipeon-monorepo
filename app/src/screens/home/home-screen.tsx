import { useRouter } from 'expo-router';
import React, { useCallback, useMemo, useState } from 'react';
import {
  Animated,
  LayoutChangeEvent,
  View,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { UnistylesRuntime } from 'react-native-unistyles';

import { HomeBottomBar } from '@/components/home/home-bottom-bar';
import { FEATURED_ORDER } from '@/lib/ingredient-images';
import type { Category, Ingredient } from '@/lib/types';
import { useIngredients, type IngredientFilterOptions } from '@/services';
import { useFridge } from '@/store/fridge';
import {
  HomeBrandHeader,
  HomeCategoryPills,
  HomeFilterModal,
  HomeHeaderBackground,
  HomeHero,
  HomeIngredientGrid,
  HomeSearchBar,
  homeStyles,
} from './component';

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
    staple: 'false',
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

  // Animated scroll value and interpolations created stably in useMemo
  const {
    scrollY,
    bannerHeight,
    bannerMarginBottom,
    bannerOpacity,
    bannerTranslateY,
    bannerScale,
    borderOpacity,
  } = useMemo(() => {
    const BANNER_HEIGHT = 140;
    const BANNER_COLLAPSE_DISTANCE = 160;
    const animScroll = new Animated.Value(0);

    return {
      scrollY: animScroll,
      bannerHeight: animScroll.interpolate({
        inputRange: [0, BANNER_COLLAPSE_DISTANCE],
        outputRange: [BANNER_HEIGHT, 0],
        extrapolate: 'clamp',
      }),
      bannerMarginBottom: animScroll.interpolate({
        inputRange: [0, BANNER_COLLAPSE_DISTANCE],
        outputRange: [10, 0],
        extrapolate: 'clamp',
      }),
      bannerOpacity: animScroll.interpolate({
        inputRange: [0, 110],
        outputRange: [1, 0],
        extrapolate: 'clamp',
      }),
      bannerTranslateY: animScroll.interpolate({
        inputRange: [0, BANNER_COLLAPSE_DISTANCE],
        outputRange: [0, -35],
        extrapolate: 'clamp',
      }),
      bannerScale: animScroll.interpolate({
        inputRange: [-120, 0, BANNER_COLLAPSE_DISTANCE],
        outputRange: [1.12, 1, 0.96],
        extrapolate: 'clamp',
      }),
      borderOpacity: animScroll.interpolate({
        inputRange: [0, 30],
        outputRange: [0, 1],
        extrapolate: 'clamp',
      }),
    };
  }, []);

  const onScroll = useMemo(
    () =>
      Animated.event(
        [{ nativeEvent: { contentOffset: { y: scrollY } } }],
        { useNativeDriver: false },
      ),
    [scrollY],
  );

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
          onRetry={() => refetch()}
          currentLang={currentLang}
        />
      </Animated.ScrollView>

      {/* Sticky Header with Parallax Collapsible Banner */}
      <View
        style={homeStyles.stickyHeaderWrapper}
        onLayout={onHeaderLayout}
        pointerEvents="box-none">
        {/* Header Background (Culinary Produce Cover & Fade Gradient) */}
        <HomeHeaderBackground scrollY={scrollY} />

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

          {/* Parallax Collapsible Hero Banner */}
          <Animated.View
            pointerEvents="box-none"
            style={[
              homeStyles.heroBannerWrapper,
              {
                height: bannerHeight,
                opacity: bannerOpacity,
                marginBottom: bannerMarginBottom,
              },
            ]}>
            <Animated.View
              style={[
                homeStyles.heroBannerInner,
                {
                  transform: [
                    { translateY: bannerTranslateY },
                    { scale: bannerScale },
                  ],
                },
              ]}>
              <HomeHero onPressAction={() => router.push('/results')} />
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
          style={[homeStyles.stickyHeaderBorder, { opacity: borderOpacity }]}
          pointerEvents="none"
        />
      </View>

      {/* Floating Bottom Action Bar */}
      <HomeBottomBar
        count={count}
        isPending={false}
        onSubmit={() => router.push('/results')}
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
