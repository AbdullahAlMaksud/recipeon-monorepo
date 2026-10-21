import Ionicons from '@react-native-vector-icons/ionicons';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  TextInput,
  View,
} from 'react-native';
import { Image } from 'expo-image';
import { useTranslation } from 'react-i18next';
import { UnistylesRuntime } from 'react-native-unistyles';

import { FilterPill } from '@/components/filter-pill';
import potIcon from '@/public/images/icon/pot.png';
import { HomeBottomBar } from '@/components/home/home-bottom-bar';
import HomeHeader from '@/components/home/home-header';
import { HomeHero } from '@/components/home/home-hero';
import { homeStyles } from '@/components/home/home.styles';
import { Text } from '@/components/text';
import { useIngredients } from '@/hooks/use-recipes';
import {
  CATEGORY_ORDER,
  getIngredientName,
  getLocalizedCategory,
  toLocalizedNumber,
} from '@/lib/format';
import { FEATURED_ORDER, INGREDIENT_IMAGES } from '@/lib/ingredient-images';
import type { Category, Ingredient } from '@/lib/types';
import { useFridge } from '@/store/fridge';

export default function PatilScreen() {
  const { t, i18n } = useTranslation();
  const theme = UnistylesRuntime.getTheme();
  const router = useRouter();
  const { data, isPending, isError, error, refetch } = useIngredients();
  const selected = useFridge((s) => s.selected);
  const toggle = useFridge((s) => s.toggle);
  const clear = useFridge((s) => s.clear);

  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<Category | 'all'>('all');

  const currentLang = i18n.language || 'bn';

  const displayedItems = useMemo(() => {
    if (!data) return [];
    const q = query.trim().toLowerCase();

    const filtered = data.filter((item) => {
      const matchesQuery =
        !q ||
        item.nameEn.toLowerCase().includes(q) ||
        item.nameBn.includes(q);
      const matchesCategory =
        activeCategory === 'all' || item.category === activeCategory;
      return matchesQuery && matchesCategory;
    });

    if (q || activeCategory !== 'all') return filtered;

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
  }, [data, query, activeCategory]);

  const count = selected.length;

  return (
    <View style={homeStyles.screen}>
      <ScrollView
        contentContainerStyle={homeStyles.content}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}>
        {/* Brand Header */}
        <HomeHeader />

        {/* Search Bar */}
        <View style={homeStyles.searchBar}>
          <Ionicons
            name="search-outline"
            size={18}
            color={theme.colors.placeholder}
            style={homeStyles.searchIcon}
          />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder={t('home.searchPlaceholder')}
            placeholderTextColor={theme.colors.placeholder}
            selectionColor={theme.colors.primary}
            style={homeStyles.searchInput}
            returnKeyType="search"
            clearButtonMode="while-editing"
            accessibilityLabel={t('home.searchA11y')}
          />
          {query ? (
            <Pressable onPress={() => setQuery('')} hitSlop={8}>
              <Ionicons
                name="close-circle"
                size={18}
                color={theme.colors.placeholder}
                style={homeStyles.clearSearchIcon}
              />
            </Pressable>
          ) : null}
        </View>

        {/* Hero Card Banner */}
        <HomeHero />

        {/* Category Filters */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={homeStyles.categoryScroll}
          contentContainerStyle={homeStyles.categoryRow}>
          <FilterPill
            label={t('categories.all')}
            selected={activeCategory === 'all'}
            onPress={() => setActiveCategory('all')}
          />
          {CATEGORY_ORDER.map((cat) => (
            <FilterPill
              key={cat}
              label={getLocalizedCategory(cat, currentLang)}
              selected={activeCategory === cat}
              onPress={() => setActiveCategory(cat)}
            />
          ))}
        </ScrollView>

        {/* Section Title with count & clear */}
        <View style={homeStyles.sectionTitleRow}>
          <View style={homeStyles.sectionTitleLeft}>
            <Text weight="bold" style={homeStyles.sectionTitle}>
              {t('home.ingredientSectionTitle')}
            </Text>
            {data ? (
              <Text style={homeStyles.itemCountBadge}>
                ({toLocalizedNumber(displayedItems.length, currentLang)} {t('home.availableCount')})
              </Text>
            ) : null}
          </View>
          {count > 0 ? (
            <Pressable onPress={clear} hitSlop={8}>
              <Text style={homeStyles.clearBtnText}>{t('home.clearSelection')}</Text>
            </Pressable>
          ) : null}
        </View>

        {/* Loading and Error states */}
        {isPending ? (
          <View style={{ alignItems: 'center', paddingVertical: 40, gap: 12 }}>
            <ActivityIndicator size="large" color={theme.colors.primary} />
            <Text tone="muted">{t('home.loadingIngredients')}</Text>
          </View>
        ) : isError ? (
          <View style={{ alignItems: 'center', paddingVertical: 40, gap: 12 }}>
            <Text tone="danger">
              {error instanceof Error ? error.message : t('home.errorLoading')}
            </Text>
            <Pressable
              onPress={() => refetch()}
              style={{
                backgroundColor: theme.colors.primary,
                paddingHorizontal: 16,
                paddingVertical: 8,
                borderRadius: 8,
              }}>
              <Text style={{ color: theme.colors.onPrimary }}>{t('common.retry')}</Text>
            </Pressable>
          </View>
        ) : displayedItems.length === 0 ? (
          <View style={{ alignItems: 'center', paddingVertical: 40, gap: 8 }}>
            <Text size="lead" weight="bold">
              {t('home.noMatchTitle')}
            </Text>
            <Text tone="muted">{t('home.noMatchDesc')}</Text>
          </View>
        ) : (
          /* Ingredient Cards Grid */
          <View style={homeStyles.grid}>
            {displayedItems.map((item) => {
              const itemKey = item.slug || item.id;
              const isSelected = Boolean(
                selected.includes(itemKey) || (item._id && selected.includes(item._id)),
              );
              const primaryName = getIngredientName(item, currentLang);
              const secondaryName =
                currentLang === 'en' ? item.nameBn : item.nameEn;
              const photoUrl = item.image || INGREDIENT_IMAGES[itemKey] || INGREDIENT_IMAGES[item.slug];

              return (
                <Pressable
                  key={item._id || itemKey}
                  onPress={() => toggle(itemKey)}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: isSelected }}
                  accessibilityLabel={primaryName}
                  style={({ pressed }) => [
                    homeStyles.card,
                    isSelected && homeStyles.cardSelected,
                    pressed && homeStyles.pressed,
                  ]}>
                  {isSelected && (
                    <View style={homeStyles.checkBadge}>
                      <Ionicons name="checkmark" size={11} color="#FFFFFF" />
                    </View>
                  )}
                  <View style={homeStyles.cardImageWrapper}>
                    {photoUrl ? (
                      <Image
                        source={{ uri: photoUrl }}
                        style={homeStyles.cardImage}
                        contentFit="cover"
                        transition={200}
                        accessibilityLabel={primaryName}
                      />
                    ) : (
                      <View style={homeStyles.fallbackImageContainer}>
                        <Image
                          source={potIcon}
                          style={homeStyles.fallbackIcon}
                          contentFit="contain"
                          accessibilityLabel={primaryName}
                        />
                      </View>
                    )}
                  </View>
                  <View style={homeStyles.cardTextCol}>
                    <Text
                      weight={isSelected ? 'bold' : 'medium'}
                      numberOfLines={1}
                      style={[
                        homeStyles.cardName,
                        isSelected && homeStyles.cardNameSelected,
                      ]}>
                      {primaryName}
                    </Text>
                    <Text
                      size="caption"
                      numberOfLines={1}
                      style={homeStyles.cardSubName}>
                      {secondaryName}
                    </Text>
                  </View>
                </Pressable>
              );
            })}
          </View>
        )}
      </ScrollView>

      {/* Floating Bottom Action Bar */}
      <HomeBottomBar
        count={count}
        isPending={false}
        onSubmit={() => router.push('/results')}
      />
    </View>
  );
}
