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
import { StyleSheet, UnistylesRuntime } from 'react-native-unistyles';

import { Text } from '@/components/text';
import { useIngredients } from '@/hooks/use-recipes';
import { FEATURED_ORDER, INGREDIENT_IMAGES } from '@/lib/ingredient-images';
import type { Ingredient } from '@/lib/types';
import { useFridge } from '@/store/fridge';

export default function FreshBiteScreen() {
  const theme = UnistylesRuntime.getTheme();
  const router = useRouter();
  const { data, isPending, isError, error, refetch } = useIngredients();
  const selected = useFridge((s) => s.selected);
  const toggle = useFridge((s) => s.toggle);
  const clear = useFridge((s) => s.clear);

  const [query, setQuery] = useState('');

  // Sort and filter items to match the FreshBite screenshot
  const displayedItems = useMemo(() => {
    if (!data) return [];
    const q = query.trim().toLowerCase();

    const filtered = data.filter(
      (item) =>
        !q ||
        item.nameEn.toLowerCase().includes(q) ||
        item.nameBn.includes(q),
    );

    if (q) return filtered;

    // Put the featured screenshot items first in exact order
    const featured: Ingredient[] = [];
    const rest: Ingredient[] = [];

    FEATURED_ORDER.forEach((id) => {
      const match = filtered.find((i) => i.id === id);
      if (match) featured.push(match);
    });

    filtered.forEach((item) => {
      if (!FEATURED_ORDER.includes(item.id)) {
        rest.push(item);
      }
    });

    return [...featured, ...rest];
  }, [data, query]);

  const count = selected.length;

  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}>

        {/* Top Header: FreshBite Logo + Profile Button */}
        <View style={styles.topHeader}>
          <View style={styles.brandGroup}>
            <View style={styles.leafIconBox}>
              <Text style={styles.leafEmoji}>🍃</Text>
            </View>
            <View style={styles.titleColumn}>
              <Text size="heading" weight="bold" style={styles.brandTitle}>
                FreshBite
              </Text>
              <Text size="caption" style={styles.brandSubtitle}>
                Cook something good
              </Text>
            </View>
          </View>

          <Pressable
            onPress={() => router.push('/profile')}
            accessibilityRole="button"
            accessibilityLabel="Profile"
            style={({ pressed }) => [styles.profileBtn, pressed && styles.pressed]}>
            <Text style={styles.profileIcon}>👤</Text>
          </Pressable>
        </View>

        {/* Search Bar */}
        <View style={styles.searchBar}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search ingredients..."
            placeholderTextColor="#9CA3AF"
            selectionColor={theme.colors.primary}
            style={styles.searchInput}
            returnKeyType="search"
            clearButtonMode="while-editing"
            accessibilityLabel="Search ingredients"
          />
          {query ? (
            <Pressable onPress={() => setQuery('')} hitSlop={8}>
              <Text style={styles.clearSearchIcon}>✕</Text>
            </Pressable>
          ) : null}
        </View>

        {/* Hero Card Banner */}
        <View style={styles.heroCard}>
          <View style={styles.heroTextContent}>
            <Text weight="bold" style={styles.heroHeading}>
              Turn your{'\n'}ingredients into{'\n'}something delicious
            </Text>
            <View style={styles.heroSubRow}>
              <Text style={styles.heroSubtitle}>
                Select what you have,{'\n'}we&apos;ll suggest recipes!
              </Text>
              <Text style={styles.sparkle}>✨</Text>
            </View>
          </View>
          <View style={styles.heroImageBox}>
            <Image
              source={require('@/assets/images/hero-produce.jpg')}
              style={styles.heroImage}
              contentFit="cover"
              transition={200}
            />
          </View>
        </View>

        {/* Section Header: Select Ingredients + Counter & Clear */}
        <View style={styles.sectionHeaderRow}>
          <Text size="lead" weight="bold" style={styles.sectionHeading}>
            Select Ingredients
          </Text>
          <View style={styles.counterRow}>
            <Text size="small" style={styles.counterText}>
              {count} selected
            </Text>
            {count > 0 ? (
              <Pressable onPress={clear} hitSlop={8} accessibilityRole="button">
                <Text size="small" weight="bold" style={styles.clearBtnText}>
                  Clear
                </Text>
              </Pressable>
            ) : null}
          </View>
        </View>

        {/* Loading / Error States */}
        {isPending ? (
          <View style={styles.centerBlock}>
            <ActivityIndicator color={theme.colors.primary} size="large" />
          </View>
        ) : null}

        {isError ? (
          <View style={styles.centerBlock}>
            <Text style={styles.centerText}>{error.message}</Text>
            <Pressable onPress={() => refetch()} style={styles.retryBtn}>
              <Text weight="bold" style={styles.retryBtnText}>
                Try Again
              </Text>
            </Pressable>
          </View>
        ) : null}

        {data && displayedItems.length === 0 ? (
          <View style={styles.emptySearch}>
            <Text style={styles.emptyEmoji}>🔍</Text>
            <Text tone="muted" style={styles.centerText}>
              No ingredients found for &quot;{query}&quot;.
            </Text>
          </View>
        ) : null}

        {/* 4-Columns Ingredients Grid */}
        <View style={styles.grid}>
          {displayedItems.map((item) => {
            const isSelected = selected.includes(item.id);
            const imageUrl = INGREDIENT_IMAGES[item.id];
            // Format label: "Rui (carp)" -> "Fish" to match screenshot
            const label =
              item.id === 'rui-fish'
                ? 'Fish'
                : item.id === 'red-lentil' || item.id === 'moong-dal'
                  ? 'Lentil'
                  : item.nameEn;

            return (
              <Pressable
                key={item.id}
                onPress={() => toggle(item.id)}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: isSelected }}
                accessibilityLabel={label}
                style={({ pressed }) => [
                  styles.card,
                  isSelected && styles.cardSelected,
                  pressed && styles.cardPressed,
                ]}>
                {/* Selection Checkmark Badge */}
                {isSelected ? (
                  <View style={styles.checkBadge}>
                    <Text style={styles.checkText}>✓</Text>
                  </View>
                ) : null}

                {/* Ingredient Image or Emoji */}
                <View style={styles.imageWrapper}>
                  {imageUrl ? (
                    <Image
                      source={{ uri: imageUrl }}
                      style={styles.cardImage}
                      contentFit="cover"
                      transition={150}
                    />
                  ) : (
                    <Text style={styles.cardEmoji}>{item.emoji}</Text>
                  )}
                </View>

                {/* Ingredient Name */}
                <Text
                  size="caption"
                  weight={isSelected ? 'bold' : 'medium'}
                  numberOfLines={1}
                  style={[
                    styles.cardTitle,
                    isSelected && styles.cardTitleSelected,
                  ]}>
                  {label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>

      {/* Floating Recipe Suggestion Bar when ingredients selected */}
      {count > 0 ? (
        <View style={styles.floatingBar}>
          <View style={styles.floatingInfo}>
            <Text size="small" weight="bold" style={styles.floatingCountText}>
              {count} {count === 1 ? 'ingredient' : 'ingredients'}
            </Text>
            <Text size="caption" tone="muted">
              ready to cook
            </Text>
          </View>

          <Pressable
            onPress={() => router.push('/results')}
            style={({ pressed }) => [
              styles.suggestBtn,
              pressed && styles.suggestBtnPressed,
            ]}
            accessibilityRole="button"
            accessibilityLabel="Suggest Recipes">
            <Text style={styles.suggestBtnIcon}>🍳</Text>
            <Text weight="bold" style={styles.suggestBtnText}>
              Suggest Recipes
            </Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create((theme, rt) => ({
  screen: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  content: {
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
    paddingTop: rt.insets.top + theme.spacing.md,
    paddingBottom: rt.insets.bottom + 110,
    paddingHorizontal: theme.spacing.lg,
    gap: theme.spacing.lg,
  },

  /* Header */
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 2,
  },
  brandGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  leafIconBox: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: theme.colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  leafEmoji: {
    fontSize: 22,
  },
  titleColumn: {
    justifyContent: 'center',
  },
  brandTitle: {
    fontSize: 20,
    lineHeight: 24,
    color: '#142617',
    fontFamily: theme.fonts.bold,
  },
  brandSubtitle: {
    fontSize: 12,
    lineHeight: 16,
    color: '#667B6A',
  },
  profileBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
  },
  profileIcon: {
    fontSize: 18,
  },
  pressed: {
    opacity: 0.75,
  },

  /* Search Bar */
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.pill,
    borderWidth: 1,
    borderColor: theme.colors.border,
    paddingHorizontal: 16,
    height: 48,
    gap: 10,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
  },
  searchIcon: {
    fontSize: 16,
    color: '#9CA3AF',
  },
  searchInput: {
    flex: 1,
    fontFamily: theme.fonts.regular,
    fontSize: 15,
    color: theme.colors.text,
    paddingVertical: 0,
  },
  clearSearchIcon: {
    fontSize: 14,
    color: '#9CA3AF',
    paddingHorizontal: 4,
  },

  /* Hero Card Banner */
  heroCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#E5F3E7',
    borderRadius: 24,
    paddingVertical: 18,
    paddingHorizontal: 18,
    overflow: 'hidden',
    position: 'relative',
  },
  heroTextContent: {
    flex: 1.15,
    gap: 6,
    paddingRight: 6,
  },
  heroHeading: {
    fontSize: 17,
    lineHeight: 23,
    color: '#163821',
    fontFamily: theme.fonts.bold,
  },
  heroSubRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 4,
    marginTop: 4,
  },
  heroSubtitle: {
    fontSize: 11.5,
    lineHeight: 16,
    color: '#3E664A',
    fontFamily: theme.fonts.medium,
  },
  sparkle: {
    fontSize: 12,
  },
  heroImageBox: {
    flex: 0.85,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  heroImage: {
    width: 124,
    height: 104,
    borderRadius: 16,
  },

  /* Section Header */
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  sectionHeading: {
    fontSize: 18,
    color: '#142617',
    fontFamily: theme.fonts.bold,
  },
  counterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  counterText: {
    color: '#667B6A',
    fontSize: 13,
  },
  clearBtnText: {
    color: theme.colors.primary,
    fontSize: 13,
  },

  /* 4-Columns Ingredients Grid */
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    justifyContent: 'flex-start',
  },
  card: {
    width: '22.7%',
    minWidth: 70,
    aspectRatio: 0.88,
    backgroundColor: theme.colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#EAEFEA',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 6,
    gap: 5,
    position: 'relative',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1.5 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
  },
  cardSelected: {
    borderColor: theme.colors.primary,
    borderWidth: 2,
    backgroundColor: '#EDF7EE',
  },
  cardPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.96 }],
  },
  checkBadge: {
    position: 'absolute',
    top: 5,
    right: 5,
    width: 17,
    height: 17,
    borderRadius: 9,
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  checkText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: 'bold',
    lineHeight: 12,
  },
  imageWrapper: {
    width: 44,
    height: 44,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  cardImage: {
    width: '100%',
    height: '100%',
    borderRadius: 8,
  },
  cardEmoji: {
    fontSize: 28,
  },
  cardTitle: {
    fontSize: 11.5,
    color: '#1F2937',
    textAlign: 'center',
  },
  cardTitleSelected: {
    color: theme.colors.primary,
    fontWeight: 'bold',
  },

  /* Feedback states */
  centerBlock: {
    alignItems: 'center',
    gap: theme.spacing.md,
    paddingVertical: theme.spacing.xxl,
  },
  centerText: {
    textAlign: 'center',
    color: theme.colors.textMuted,
  },
  retryBtn: {
    backgroundColor: theme.colors.primary,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: theme.radius.pill,
  },
  retryBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
  },
  emptySearch: {
    alignItems: 'center',
    gap: 8,
    paddingVertical: theme.spacing.xl,
  },
  emptyEmoji: {
    fontSize: 32,
  },

  /* Floating Suggestion Pill */
  floatingBar: {
    position: 'absolute',
    left: theme.spacing.lg,
    right: theme.spacing.lg,
    maxWidth: '100%',
    alignSelf: 'center',
    bottom: rt.insets.bottom,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.spacing.md,
    paddingVertical: 10,
    paddingHorizontal: 16,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.pill,
    borderWidth: 1,
    borderColor: '#D4E7D7',
    elevation: 12,
    shadowColor: theme.colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.22,
    shadowRadius: 16,
    zIndex: 80,
  },
  floatingInfo: {
    flex: 1,
    gap: 1,
  },
  floatingCountText: {
    color: theme.colors.primary,
    fontSize: 14,
  },
  suggestBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: theme.colors.primary,
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: theme.radius.pill,
    elevation: 3,
    shadowColor: theme.colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  suggestBtnPressed: {
    opacity: 0.88,
    transform: [{ scale: 0.98 }],
  },
  suggestBtnIcon: {
    fontSize: 15,
  },
  suggestBtnText: {
    color: '#FFFFFF',
    fontSize: 13.5,
    fontFamily: theme.fonts.bold,
  },
}));
