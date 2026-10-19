import { Stack, useLocalSearchParams } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import type { ReactNode } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { Button } from '@/components/button';
import { EmptyState } from '@/components/empty-state';
import { Pill } from '@/components/pill';
import { ProgressBar } from '@/components/progress-bar';
import { RecipeThumb } from '@/components/recipe-card';
import { Text } from '@/components/text';
import { useRecipeById } from '@/hooks/use-recipes';
import { DIFFICULTY_BN, formatTime, toBn } from '@/lib/format';
import type { RecipeIngredient } from '@/lib/types';
import { useFavorites } from '@/store/favorites';

export default function RecipeScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const recipe = useRecipeById(id);
  const isFavorite = useFavorites((s) => (id ? Boolean(s.items[id]) : false));
  const toggleFavorite = useFavorites((s) => s.toggle);

  if (!recipe) {
    return (
      <View style={styles.screen}>
        <EmptyState
          emoji="🔍"
          title="রেসিপিটি খুঁজে পাওয়া যায়নি"
          message="সাজেশনের তালিকা থেকে আবার খুলুন।"
        />
      </View>
    );
  }

  const required = recipe.ingredients.filter((i) => !i.optional && i.status !== 'staple');
  const have = required.filter((i) => i.status === 'have');
  const missing = required.filter((i) => i.status === 'missing');
  const extras = recipe.ingredients.filter((i) => i.optional || i.status === 'staple');
  const ready = missing.length === 0;

  return (
    <View style={styles.screen}>
      <Stack.Screen
        options={{
          title: '',
          headerRight: () => (
            <Pressable
              onPress={() => toggleFavorite(recipe)}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel={isFavorite ? 'প্রিয় থেকে সরান' : 'প্রিয়তে যোগ করুন'}
              style={styles.heart}>
              <Text style={styles.heartIcon}>{isFavorite ? '❤️' : '🤍'}</Text>
            </Pressable>
          ),
        }}
      />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <RecipeThumb recipe={recipe} width="100%" height={200} radius={24} />

        <View style={styles.titleBlock}>
          <View style={styles.titleRow}>
            <Text size="heading" weight="bold" style={styles.title}>
              {recipe.nameBn}
            </Text>
            {recipe.source === 'ai' ? <Pill label="✨ AI" tone="primary" /> : null}
          </View>
          {recipe.nameEn ? (
            <Text size="small" tone="muted">
              {recipe.nameEn}
            </Text>
          ) : null}
          <Text tone="muted">{recipe.descriptionBn}</Text>
        </View>

        <View style={styles.meta}>
          <Pill label={`⏱ ${formatTime(recipe.cookTimeMin)}`} />
          <Pill label={`👤 ${toBn(recipe.servings)} জন`} />
          <Pill label={`🔥 ${DIFFICULTY_BN[recipe.difficulty]}`} />
        </View>

        <View style={styles.summary}>
          <View style={styles.summaryTop}>
            <Text weight="semibold">
              {ready
                ? '✓ সব দরকারি উপকরণ আছে'
                : `${toBn(have.length)}/${toBn(required.length)}টি উপকরণ আছে`}
            </Text>
            <Text size="small" weight="semibold" tone={ready ? 'success' : 'muted'}>
              {toBn(recipe.matchPercent)}%
            </Text>
          </View>
          <ProgressBar value={recipe.matchPercent} ready={ready} />
          {!ready ? (
            <Text size="small" tone="danger">
              লাগবে: {recipe.missing.join(', ')}
            </Text>
          ) : null}
        </View>

        {recipe.source === 'ai' ? (
          <View style={styles.notice}>
            <Text size="small">
              ✨ এই রেসিপিটি AI-এর বানানো। রান্না শুরুর আগে উপকরণ ও ধাপ একবার নিজে দেখে নিন।
            </Text>
          </View>
        ) : null}

        <Section title="উপকরণ">
          <View style={styles.card}>
            {[...have, ...missing].map((ing, idx) => (
              <IngredientRow key={`r${idx}`} ingredient={ing} divider={idx > 0} />
            ))}
          </View>
          {extras.length > 0 ? (
            <>
              <Text size="small" weight="semibold" tone="muted">
                ঘরে থাকা মসলাপাতি ও ঐচ্ছিক
              </Text>
              <View style={styles.card}>
                {extras.map((ing, idx) => (
                  <IngredientRow key={`e${idx}`} ingredient={ing} divider={idx > 0} />
                ))}
              </View>
            </>
          ) : null}
        </Section>

        <Section title="রান্নার পদ্ধতি">
          {recipe.stepsBn.map((step, idx) => (
            <View key={idx} style={styles.step}>
              <View style={styles.stepNum}>
                <Text size="small" weight="bold" tone="onPrimary">
                  {toBn(idx + 1)}
                </Text>
              </View>
              <Text style={styles.stepText}>{step}</Text>
            </View>
          ))}
        </Section>

        {recipe.tipsBn ? (
          <View style={styles.notice}>
            <Text size="small">💡 {recipe.tipsBn}</Text>
          </View>
        ) : null}
      </ScrollView>

      <View style={styles.bar}>
        <Button
          title="ইউটিউবে ভিডিও দেখুন"
          icon="▶"
          size="lg"
          onPress={() => WebBrowser.openBrowserAsync(recipe.videoUrl)}
        />
      </View>
    </View>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <Text size="title" weight="bold">
        {title}
      </Text>
      {children}
    </View>
  );
}

function IngredientRow({ ingredient, divider }: { ingredient: RecipeIngredient; divider: boolean }) {
  const state = ingredient.status === 'have' ? 'have' : ingredient.status === 'missing' && !ingredient.optional ? 'missing' : 'extra';
  styles.useVariants({ state });

  return (
    <View style={[styles.ingredient, divider && styles.divider]}>
      <View style={styles.mark}>
        <Text size="caption" weight="bold" style={styles.markText}>
          {state === 'have' ? '✓' : state === 'missing' ? '✗' : '•'}
        </Text>
      </View>
      <Text style={styles.ingredientName}>
        {ingredient.nameBn}
        {ingredient.optional ? ' (ঐচ্ছিক)' : ''}
      </Text>
      <Text size="small" tone="muted" style={styles.ingredientQty}>
        {ingredient.qtyBn}
      </Text>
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
    paddingTop: theme.spacing.sm,
    paddingBottom: theme.spacing.xl,
    paddingHorizontal: {
      xs: theme.spacing.lg,
      md: theme.spacing.xxl,
    },
    gap: theme.spacing.lg,
  },
  heart: { padding: theme.spacing.xs },
  heartIcon: { fontSize: 24, lineHeight: 32 },

  titleBlock: { gap: theme.spacing.xs },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm },
  title: { flexShrink: 1 },
  meta: { flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.sm },

  summary: {
    gap: theme.spacing.sm,
    padding: theme.spacing.lg,
    borderRadius: theme.radius.lg,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  summaryTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  notice: {
    padding: theme.spacing.lg,
    borderRadius: theme.radius.lg,
    backgroundColor: theme.colors.primarySoft,
  },

  section: { gap: theme.spacing.md },
  card: {
    borderRadius: theme.radius.lg,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    paddingHorizontal: theme.spacing.lg,
  },
  ingredient: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md,
    paddingVertical: theme.spacing.md,
  },
  divider: {
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  mark: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    variants: {
      state: {
        default: { backgroundColor: theme.colors.surfaceMuted },
        have: { backgroundColor: theme.colors.successSoft },
        missing: { backgroundColor: theme.colors.dangerSoft },
        extra: { backgroundColor: theme.colors.surfaceMuted },
      },
    },
  },
  markText: {
    variants: {
      state: {
        default: { color: theme.colors.textMuted },
        have: { color: theme.colors.success },
        missing: { color: theme.colors.danger },
        extra: { color: theme.colors.textMuted },
      },
    },
  },
  ingredientName: { flex: 1 },
  ingredientQty: { maxWidth: '45%', textAlign: 'right' },

  step: { flexDirection: 'row', gap: theme.spacing.md, alignItems: 'flex-start' },
  stepNum: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
    backgroundColor: theme.colors.primary,
  },
  stepText: { flex: 1 },

  bar: {
    paddingHorizontal: theme.spacing.lg,
    paddingTop: theme.spacing.md,
    paddingBottom: rt.insets.bottom + theme.spacing.md,
    backgroundColor: theme.colors.surface,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
}));
