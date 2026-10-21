import Ionicons from '@react-native-vector-icons/ionicons';
import { Stack, useLocalSearchParams } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import type { ReactNode } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useUnistyles } from 'react-native-unistyles';

import { Button } from '@/components/button';
import { EmptyState } from '@/components/empty-state';
import { Pill } from '@/components/pill';
import { ProgressBar } from '@/components/progress-bar';
import { RecipeThumb } from '@/components/recipe-card';
import { ImageCarousel } from '@/components/recipe/image-carousel';
import { NutritionTable } from '@/components/recipe/nutrition-table';
import { Text } from '@/components/text';
import { useRecipeById } from '@/hooks/use-recipes';
import {
  formatTime,
  getLocalizedDifficulty,
  getRecipeName,
  toLocalizedNumber,
} from '@/lib/format';
import type { RecipeIngredient } from '@/lib/types';
import { useFavorites } from '@/store/favorites';

import { recipeStyles } from '@/components/recipe/recipe.styles';

export default function RecipeScreen() {
  const { t, i18n } = useTranslation();
  const { theme } = useUnistyles();
  const { id } = useLocalSearchParams<{ id: string }>();
  const recipe = useRecipeById(id);
  const isFavorite = useFavorites((s) => (id ? Boolean(s.items[id]) : false));
  const toggleFavorite = useFavorites((s) => s.toggle);

  const currentLang = i18n.language || 'bn';

  if (!recipe) {
    return (
      <View style={recipeStyles.screen}>
        <EmptyState
          icon={
            <Ionicons
              name="search-outline"
              size={42}
              color={theme.colors.placeholder}
            />
          }
          title={t('recipe.notFound')}
          message={t('common.error')}
        />
      </View>
    );
  }

  const primaryTitle = getRecipeName(recipe, currentLang);
  const secondaryTitle = currentLang === 'en' ? recipe.nameBn : recipe.nameEn;

  const required = recipe.ingredients.filter(
    (i) => !i.optional && i.status !== 'staple',
  );
  const have = required.filter((i) => i.status === 'have');
  const missing = required.filter((i) => i.status === 'missing');
  const extras = recipe.ingredients.filter(
    (i) => i.optional || i.status === 'staple',
  );
  const ready = missing.length === 0;

  return (
    <View style={recipeStyles.screen}>
      <Stack.Screen
        options={{
          title: '',
          headerRight: () => (
            <Pressable
              onPress={() => toggleFavorite(recipe)}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel={
                isFavorite
                  ? t('recipe.removeFromFavorites')
                  : t('recipe.addToFavorites')
              }
              style={recipeStyles.heart}>
              <Ionicons
                name={isFavorite ? 'heart' : 'heart-outline'}
                size={22}
                color={isFavorite ? '#E53935' : theme.colors.text}
              />
            </Pressable>
          ),
        }}
      />

      <ScrollView
        contentContainerStyle={recipeStyles.content}
        showsVerticalScrollIndicator={false}>
        {recipe.coverImages && recipe.coverImages.length > 0 ? (
          <ImageCarousel
            images={recipe.coverImages}
            height={230}
            borderRadius={24}
            altText={primaryTitle}
          />
        ) : (
          <RecipeThumb recipe={recipe} width="100%" height={200} radius={24} />
        )}

        <View style={recipeStyles.titleBlock}>
          <View style={recipeStyles.titleRow}>
            <Text size="heading" weight="bold" style={recipeStyles.title}>
              {primaryTitle}
            </Text>
            {recipe.source === 'ai' ? (
              <Pill label={t('results.aiTag')} tone="primary" />
            ) : null}
          </View>
          {secondaryTitle ? (
            <Text size="small" tone="muted">
              {secondaryTitle}
            </Text>
          ) : null}
          <Text tone="muted">{recipe.descriptionBn}</Text>
        </View>

        <View style={recipeStyles.meta}>
          <Pill
            icon={<Ionicons name="time-outline" size={12} color={theme.colors.textMuted} />}
            label={formatTime(recipe.cookTimeMin, currentLang)}
          />
          <Pill
            icon={<Ionicons name="people-outline" size={12} color={theme.colors.textMuted} />}
            label={`${toLocalizedNumber(recipe.servings, currentLang)} ${t('common.servings')}`}
          />
          <Pill
            icon={<Ionicons name="flame-outline" size={12} color={theme.colors.textMuted} />}
            label={getLocalizedDifficulty(recipe.difficulty, currentLang)}
          />
        </View>

        <View style={recipeStyles.summary}>
          <View style={recipeStyles.summaryTop}>
            <Text weight="semibold">
              {ready
                ? t('results.allIngredientsHave')
                : `${toLocalizedNumber(have.length, currentLang)}/${toLocalizedNumber(required.length, currentLang)} ${t('common.items')} ${t('status.have')}`}
            </Text>
            <Text
              size="small"
              weight="semibold"
              tone={ready ? 'success' : 'muted'}>
              {toLocalizedNumber(recipe.matchPercent, currentLang)}%
            </Text>
          </View>
          <ProgressBar value={recipe.matchPercent} ready={ready} />
          {!ready && recipe.missing.length > 0 ? (
            <Text size="small" tone="danger">
              {t('status.missing')}: {recipe.missing.join(', ')}
            </Text>
          ) : null}
        </View>

        {recipe.source === 'ai' ? (
          <View style={recipeStyles.notice}>
            <Text size="small">
              ✨ {t('results.aiTag')} - {recipe.reasonBn}
            </Text>
          </View>
        ) : null}

        <Section title={t('recipe.ingredientsTitle')}>
          <View style={recipeStyles.card}>
            {[...have, ...missing].map((ing, idx) => (
              <IngredientRow
                key={`r${idx}`}
                ingredient={ing}
                divider={idx > 0}
                optionalText={t('status.optional')}
              />
            ))}
          </View>
          {extras.length > 0 ? (
            <>
              <Text size="small" weight="semibold" tone="muted">
                {t('status.staple')}
              </Text>
              <View style={recipeStyles.card}>
                {extras.map((ing, idx) => (
                  <IngredientRow
                    key={`e${idx}`}
                    ingredient={ing}
                    divider={idx > 0}
                    optionalText={t('status.optional')}
                  />
                ))}
              </View>
            </>
          ) : null}
        </Section>

        <Section title={t('recipe.stepsTitle')}>
          {recipe.stepsBn.map((step, idx) => (
            <View key={idx} style={recipeStyles.step}>
              <View style={recipeStyles.stepNum}>
                <Text size="small" weight="bold" tone="onPrimary">
                  {toLocalizedNumber(idx + 1, currentLang)}
                </Text>
              </View>
              <Text style={recipeStyles.stepText}>{step}</Text>
            </View>
          ))}
        </Section>

        {recipe.tipsBn ? (
          <View style={recipeStyles.notice}>
            <Ionicons name="bulb-outline" size={16} color={theme.colors.primary} />
            <Text size="small" style={{ flex: 1 }}>{recipe.tipsBn}</Text>
          </View>
        ) : null}

        {recipe.nutrition ? (
          <Section title={t('recipe.nutritionTitle', 'পুষ্টিগুণ ও ক্যালোরি')}>
            <NutritionTable nutrition={recipe.nutrition} lang={currentLang} />
          </Section>
        ) : null}
      </ScrollView>

      <View style={recipeStyles.bar}>
        <Button
          title={t('recipe.watchVideo')}
          icon={<Ionicons name="play" size={16} color="#FFFFFF" />}
          size="lg"
          onPress={() => WebBrowser.openBrowserAsync(recipe.videoUrl)}
        />
      </View>
    </View>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={recipeStyles.section}>
      <Text size="title" weight="bold">
        {title}
      </Text>
      {children}
    </View>
  );
}

function IngredientRow({
  ingredient,
  divider,
  optionalText,
}: {
  ingredient: RecipeIngredient;
  divider: boolean;
  optionalText: string;
}) {
  const state =
    ingredient.status === 'have'
      ? 'have'
      : ingredient.status === 'missing' && !ingredient.optional
        ? 'missing'
        : 'extra';
  recipeStyles.useVariants({ state });

  return (
    <View style={[recipeStyles.ingredient, divider && recipeStyles.divider]}>
      <View style={recipeStyles.mark}>
        <Ionicons
          name={state === 'have' ? 'checkmark' : state === 'missing' ? 'close' : 'ellipse'}
          size={state === 'extra' ? 7 : 11}
          color="#FFFFFF"
        />
      </View>
      <Text style={recipeStyles.ingredientName}>
        {ingredient.nameBn}
        {ingredient.optional ? ` (${optionalText})` : ''}
      </Text>
      <Text size="small" tone="muted" style={recipeStyles.ingredientQty}>
        {ingredient.qtyBn}
      </Text>
    </View>
  );
}
