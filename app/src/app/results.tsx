import Ionicons from '@react-native-vector-icons/ionicons';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  View,
} from 'react-native';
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
import {
  useAiSuggestions,
  useCatalogSuggestions,
  useIngredients,
} from '@/hooks/use-recipes';
import { toLocalizedNumber } from '@/lib/format';
import { useFridge } from '@/store/fridge';

type FilterType = 'all' | 'catalog' | 'ai';

const ResultsScreen = () => {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { theme } = useUnistyles();
  const currentLang = i18n.language || 'bn';

  const { tab: initialTab, auto } = useLocalSearchParams<{ tab?: string; auto?: string }>();

  const selected = useFridge((s) => s.selected);
  const toggle = useFridge((s) => s.toggle);
  const clear = useFridge((s) => s.clear);

  const selectedKey = useMemo(() => [...selected].sort().join(','), [selected]);

  // Active filter tab: 'all' | 'catalog' | 'ai'
  const [filter, setFilter] = useState<FilterType>(
    initialTab === 'ai' ? 'ai' : initialTab === 'catalog' ? 'catalog' : 'all',
  );

  const [modalVisible, setModalVisible] = useState(false);

  // AI request state management (manual on-demand or auto param)
  const [isAiRequested, setIsAiRequested] = useState(auto === '1');
  const [lastAiKey, setLastAiKey] = useState<string>(auto === '1' ? selectedKey : '');

  // 1. TanStack Query: Ingredients metadata
  const { data: ingredients } = useIngredients();

  // 2. TanStack Query: Catalog suggestions (fast, instant)
  const {
    data: catalogData = [],
    isPending: isCatalogPending,
    isError: isCatalogError,
    error: catalogError,
    refetch: refetchCatalog,
  } = useCatalogSuggestions(selected);

  // 3. TanStack Query: On-demand AI suggestions (triggered by specific button / AI tab)
  const {
    data: aiData = [],
    isFetching: isAiFetching,
    isError: isAiError,
    error: aiError,
    refetch: refetchAiQuery,
  } = useAiSuggestions(selected, { enabled: isAiRequested && selected.length > 0 });

  // Trigger AI generation on demand
  const handleGenerateAi = useCallback(() => {
    setIsAiRequested(true);
    setLastAiKey(selectedKey);
    refetchAiQuery();
  }, [refetchAiQuery, selectedKey]);

  const catalogRecipes = useMemo(() => catalogData || [], [catalogData]);
  const aiRecipes = useMemo(() => aiData || [], [aiData]);

  // Combined recipes: AI generated recipes placed prominently at top, then catalog picks
  const allRecipes = useMemo(() => {
    return [...aiRecipes, ...catalogRecipes];
  }, [aiRecipes, catalogRecipes]);

  const counts = useMemo(
    () => ({
      all: allRecipes.length,
      catalog: catalogRecipes.length,
      ai: aiRecipes.length,
    }),
    [allRecipes.length, catalogRecipes.length, aiRecipes.length],
  );

  const currentList = useMemo(() => {
    if (filter === 'catalog') return catalogRecipes;
    if (filter === 'ai') return aiRecipes;
    return allRecipes;
  }, [filter, catalogRecipes, aiRecipes, allRecipes]);

  // Check if ingredients have changed since last AI generation
  const hasIngredientsChangedSinceAi =
    aiRecipes.length > 0 && lastAiKey !== '' && lastAiKey !== selectedKey;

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

      {/* Filter Tabs: সব / আসল রেসিপি / এআই রেসিপি */}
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
            {t('results.filterAi', 'এআই রেসিপি')} ({counts.ai})
          </Text>
        </Pressable>
      </View>

      {/* Main Content Area */}
      {selected.length === 0 ? (
        <View style={resultsStyles.emptyContainer}>
          <EmptyState
            icon={
              <Ionicons
                name="basket-outline"
                size={40}
                color={theme.colors.primary}
              />
            }
            title={t('results.noResultsTitle', 'কোনো উপাদান নির্বাচিত নেই')}
            message="উপাদান বাছাই করতে নিচের বাটনে চাপ দিন।"
            actionLabel={t('results.changeIngredients', 'উপাদান যোগ করুন')}
            onAction={() => setModalVisible(true)}
          />
        </View>
      ) : filter === 'ai' && isAiFetching ? (
        /* AI Generation Loading State */
        <View style={resultsStyles.listContent}>
          <View style={resultsStyles.aiLoadingContainer}>
            <ActivityIndicator size="large" color="#7C3AED" />
            <Text style={resultsStyles.aiLoadingTitle}>
              জেমিনি এআই আপনার ফ্রিজের উপাদান দিয়ে রেসিপি তৈরি করছে...
            </Text>
            <Text style={resultsStyles.aiLoadingSub}>
              নির্বাচিত {toLocalizedNumber(selected.length, currentLang)}টি উপাদান বিশ্লেষণ করে নতুন ঘরোয়া বাঙালি রেসিপির আইডিয়া সাজানো হচ্ছে।
            </Text>
          </View>
          {[0, 1].map((i) => (
            <RecipeCardSkeleton key={i} />
          ))}
        </View>
      ) : filter === 'ai' && aiRecipes.length === 0 ? (
        /* Specific AI Generator Prompt Card when no AI recipes generated yet */
        <View style={resultsStyles.listContent}>
          <View style={resultsStyles.aiPromptCard}>
            <View style={resultsStyles.aiPromptIconWrapper}>
              <Ionicons name="sparkles" size={26} color="#7C3AED" />
            </View>
            <Text style={resultsStyles.aiPromptTitle}>
              জেমিনি এআই দিয়ে নতুন রেসিপি তৈরি করুন
            </Text>
            <Text style={resultsStyles.aiPromptDesc}>
              ক্যাটালগের বাইরে আপনার বাছাই করা {toLocalizedNumber(selected.length, currentLang)}টি উপাদান দিয়ে সম্পূর্ণ নতুন ও উদ্ভাবনী বাঙালি রেসিপি তৈরি করতে নিচের বাটনে চাপ দিন।
            </Text>

            <Pressable
              onPress={handleGenerateAi}
              disabled={isAiFetching}
              style={({ pressed }) => [
                resultsStyles.aiGenerateBtn,
                pressed && { opacity: 0.85 },
              ]}>
              <Ionicons name="sparkles" size={16} color="#FFFFFF" />
              <Text style={resultsStyles.aiGenerateBtnText}>এআই আইডিয়া আনুন</Text>
            </Pressable>

            {isAiError && (
              <View style={{ marginTop: 8, alignItems: 'center', gap: 6 }}>
                <Text tone="danger" size="caption">
                  {aiError instanceof Error ? aiError.message : 'এআই রেসিপি আনতে সমস্যা হয়েছে।'}
                </Text>
                <Pressable onPress={handleGenerateAi}>
                  <Text style={{ color: '#7C3AED', fontWeight: 'bold', fontSize: 13 }}>
                    আবার চেষ্টা করুন
                  </Text>
                </Pressable>
              </View>
            )}
          </View>
        </View>
      ) : isCatalogPending && filter !== 'ai' ? (
        /* Catalog Loading State */
        <View style={resultsStyles.listContent}>
          <Text tone="muted">{t('home.finding', 'রেসিপি খোঁজা হচ্ছে...')}</Text>
          {[0, 1, 2].map((i) => (
            <RecipeCardSkeleton key={i} />
          ))}
        </View>
      ) : isCatalogError && filter === 'catalog' ? (
        <View style={resultsStyles.emptyContainer}>
          <EmptyState
            icon={
              <Ionicons
                name="cloud-offline-outline"
                size={40}
                color={theme.colors.danger}
              />
            }
            title={t('common.error', 'কিছু একটা ভুল হয়েছে')}
            message={catalogError instanceof Error ? catalogError.message : t('common.error')}
            actionLabel={t('common.retry', 'আবার চেষ্টা করুন')}
            onAction={() => refetchCatalog()}
          />
        </View>
      ) : (
        /* Recipes FlatList */
        <FlatList
          data={currentList}
          keyExtractor={(item) => item._id || item.slug || item.id}
          contentContainerStyle={resultsStyles.listContent}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            filter === 'ai' && aiRecipes.length > 0 ? (
              <View style={{ gap: 8, marginBottom: 4 }}>
                {hasIngredientsChangedSinceAi && (
                  <View style={resultsStyles.aiTeaserCard}>
                    <View style={resultsStyles.aiTeaserLeft}>
                      <Text style={resultsStyles.aiTeaserTitle}>উপকরণ পরিবর্তন হয়েছে</Text>
                      <Text style={resultsStyles.aiTeaserSub}>
                        নতুন উপাদান দিয়ে এআই রেসিপি তৈরি করতে রিফেচ করুন
                      </Text>
                    </View>
                    <Pressable
                      onPress={handleGenerateAi}
                      disabled={isAiFetching}
                      style={resultsStyles.aiTeaserBtn}>
                      <Text style={resultsStyles.aiTeaserBtnText}>রিফেচ</Text>
                    </Pressable>
                  </View>
                )}
                <View style={resultsStyles.aiActionBar}>
                  <Text style={resultsStyles.aiActionText}>
                    জেমিনি এআই উদ্ভাবিত রেসিপি ({toLocalizedNumber(aiRecipes.length, currentLang)}টি)
                  </Text>
                  <Pressable
                    onPress={handleGenerateAi}
                    disabled={isAiFetching}
                    style={resultsStyles.aiRefetchBtn}>
                    {isAiFetching ? (
                      <ActivityIndicator size="small" color="#7C3AED" />
                    ) : (
                      <>
                        <Ionicons name="refresh" size={13} color="#7C3AED" />
                        <Text style={resultsStyles.aiRefetchBtnText}>আরও আইডিয়া</Text>
                      </>
                    )}
                  </Pressable>
                </View>
              </View>
            ) : filter === 'all' && aiRecipes.length === 0 && !isAiFetching ? (
              /* Teaser card in All tab encouraging AI generation */
              <View style={resultsStyles.aiTeaserCard}>
                <View style={resultsStyles.aiTeaserLeft}>
                  <Text style={resultsStyles.aiTeaserTitle}>এআই দিয়ে নতুন রেসিপি চান?</Text>
                  <Text style={resultsStyles.aiTeaserSub}>
                    আপনার ফ্রিজের উপাদান দিয়ে জেমিনি এআই তৈরি করবে স্পেশাল রেসিপি
                  </Text>
                </View>
                <Pressable
                  onPress={() => {
                    setFilter('ai');
                    handleGenerateAi();
                  }}
                  style={resultsStyles.aiTeaserBtn}>
                  <Text style={resultsStyles.aiTeaserBtnText}>এআই বানান</Text>
                </Pressable>
              </View>
            ) : undefined
          }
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
                    : t('results.noResultsTitle', 'কোনো মিল পাওয়া যায়নি')
                }
                message={
                  counts.all > 0
                    ? t(
                        'results.tryAnotherFilter',
                        'অন্য ফিল্টারে ক্লিক করে সব রেসিপি দেখুন।',
                      )
                    : t(
                        'results.noResultsDesc',
                        'আপনার বাছাই করা উপকরণ দিয়ে কোনো রেসিপি মেলেনি। আরো কিছু উপকরণ যোগ করে দেখুন।',
                      )
                }
                actionLabel={
                  counts.all > 0
                    ? t('results.filterAll', 'সব দেখুন')
                    : t('results.changeIngredients', 'উপকরণ পরিবর্তন করুন')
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
