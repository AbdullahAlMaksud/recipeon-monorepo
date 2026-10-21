import Ionicons from '@react-native-vector-icons/ionicons';
import { Stack, useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, Pressable, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useUnistyles } from 'react-native-unistyles';

import { EmptyState } from '@/components/empty-state';
import { IngredientSelectorModal } from '@/components/results/ingredient-selector-modal';
import { RecipeSuggestionCard } from '@/components/results/recipe-suggestion-card';
import { ResultsHeader } from '@/components/results/results-header';
import { resultsStyles } from '@/components/results/results.styles';
import { SelectedIngredientsBar } from '@/components/results/selected-ingredients-bar';
import { RecipeCardSkeleton } from '@/components/skeleton';
import { Text } from '@/components/text';
import { useIngredients, useSuggestions } from '@/hooks/use-recipes';
import { useFridge } from '@/store/fridge';

type FilterType = 'all' | 'catalog' | 'ai';

const ResultsScreen = () => {
  const { t } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { theme } = useUnistyles();

  const selected = useFridge((s) => s.selected);
  const toggle = useFridge((s) => s.toggle);
  const clear = useFridge((s) => s.clear);

  const { data: ingredients } = useIngredients();
  const { data, isPending, isError, error, refetch } = useSuggestions(selected);

  const [modalVisible, setModalVisible] = useState(false);
  const [filter, setFilter] = useState<FilterType>('all');

  const counts = useMemo(() => {
    const all = data?.suggestions ?? [];
    const catalog = all.filter((r) => r.source === 'catalog').length;
    const ai = all.filter((r) => r.source === 'ai').length;
    return { all: all.length, catalog, ai };
  }, [data]);

  const filteredSuggestions = useMemo(() => {
    const all = data?.suggestions ?? [];
    if (filter === 'catalog') return all.filter((r) => r.source === 'catalog');
    if (filter === 'ai') return all.filter((r) => r.source === 'ai');
    return all;
  }, [data, filter]);

  const handleBack = () => {
    router.back();
  };

  const handleOpenRecipe = (recipeId: string) => {
    router.push({
      pathname: '/recipe/[id]',
      params: { id: recipeId },
    });
  };

  return (
    <View style={[resultsStyles.screen, { paddingTop: insets.top }]}>
      <Stack.Screen options={{ headerShown: false }} />

      {/* Header */}
      <ResultsHeader onBack={handleBack} />

      {/* Selected Ingredients Row & Action Bar */}
      <SelectedIngredientsBar
        selectedIds={selected}
        ingredients={ingredients}
        onOpenSelector={() => setModalVisible(true)}
        onToggle={toggle}
        onClearAll={clear}
      />

      {/* Filter Tabs (All / Catalog / AI) */}
      {!isPending && !isError && counts.all > 0 && (
        <View style={resultsStyles.filterRow}>
          <Pressable
            onPress={() => setFilter('all')}
            accessibilityRole="tab"
            accessibilityState={{ selected: filter === 'all' }}
            style={[
              resultsStyles.filterChip,
              filter === 'all' && resultsStyles.filterChipActive,
            ]}>
            <Text
              style={[
                resultsStyles.filterChipText,
                filter === 'all' && resultsStyles.filterChipTextActive,
              ]}>
              {t('results.filterAll', 'সব')} ({counts.all})
            </Text>
          </Pressable>

          <Pressable
            onPress={() => setFilter('catalog')}
            accessibilityRole="tab"
            accessibilityState={{ selected: filter === 'catalog' }}
            style={[
              resultsStyles.filterChip,
              filter === 'catalog' && resultsStyles.filterChipActive,
            ]}>
            <Ionicons
              name="book-outline"
              size={12}
              color={filter === 'catalog' ? '#FFFFFF' : theme.colors.textMuted}
            />
            <Text
              style={[
                resultsStyles.filterChipText,
                filter === 'catalog' && resultsStyles.filterChipTextActive,
              ]}>
              {t('results.filterCatalog', 'আসল রেসিপি')} ({counts.catalog})
            </Text>
          </Pressable>

          <Pressable
            onPress={() => setFilter('ai')}
            accessibilityRole="tab"
            accessibilityState={{ selected: filter === 'ai' }}
            style={[
              resultsStyles.filterChip,
              filter === 'ai' && resultsStyles.filterChipAiActive,
            ]}>
            <Ionicons
              name="sparkles"
              size={12}
              color={filter === 'ai' ? '#FFFFFF' : '#7C3AED'}
            />
            <Text
              style={[
                resultsStyles.filterChipText,
                filter === 'ai' && resultsStyles.filterChipAiTextActive,
              ]}>
              {t('results.filterAi', 'AI আইডিয়া')} ({counts.ai})
            </Text>
          </Pressable>
        </View>
      )}

      {/* Suggestions List */}
      {isPending ? (
        <View style={resultsStyles.listContent}>
          <Text tone="muted">{t('home.finding', 'Finding recipes...')}</Text>
          {[0, 1, 2, 3].map((i) => (
            <RecipeCardSkeleton key={i} />
          ))}
        </View>
      ) : isError ? (
        <View style={resultsStyles.emptyContainer}>
          <EmptyState
            icon={
              <Ionicons
                name="cloud-offline-outline"
                size={40}
                color={theme.colors.danger}
              />
            }
            title={t('common.error', 'Something went wrong')}
            message={error instanceof Error ? error.message : t('common.error')}
            actionLabel={t('common.retry', 'Try Again')}
            onAction={() => refetch()}
          />
        </View>
      ) : (
        <FlatList
          data={filteredSuggestions}
          keyExtractor={(item) => item._id || item.slug || item.id}
          contentContainerStyle={resultsStyles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={resultsStyles.emptyContainer}>
              <EmptyState
                icon={
                  <Ionicons
                    name="restaurant-outline"
                    size={40}
                    color={theme.colors.primary}
                  />
                }
                title={
                  counts.all > 0
                    ? t('results.noFilterMatch', 'এই ফিল্টারে কোনো রেসিপি নেই')
                    : t('results.noResultsTitle', 'No matching recipes found')
                }
                message={
                  counts.all > 0
                    ? t(
                        'results.tryAnotherFilter',
                        'অন্য ফিল্টারে ক্লিক করে সব রেসিপি দেখুন।',
                      )
                    : t(
                        'results.noResultsDesc',
                        'None of the recipes match your current ingredients. Try adding more ingredients.',
                      )
                }
                actionLabel={
                  counts.all > 0
                    ? t('results.filterAll', 'সব দেখুন')
                    : t('results.changeIngredients', 'Add Ingredients')
                }
                onAction={() =>
                  counts.all > 0 ? setFilter('all') : setModalVisible(true)
                }
              />
            </View>
          }
          renderItem={({ item }) => (
            <RecipeSuggestionCard
              recipe={item}
              onPress={() => handleOpenRecipe(item.slug || item.id)}
            />
          )}
        />
      )}

      {/* Ingredient Selector & Plus-Minus Modal */}
      <IngredientSelectorModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
      />
    </View>
  );
};

export default ResultsScreen;
