import Ionicons from '@react-native-vector-icons/ionicons';
import { Pressable, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';
import { formatTime, getRecipeName, toLocalizedNumber } from '@/lib/format';
import type { SuggestedRecipe } from '@/lib/types';

import { Pill } from './pill';
import { ProgressBar } from './progress-bar';
import { Text } from './shared';

import { RecipeImage } from './recipe-image';

/** Cover photo if the recipe has one, otherwise a stylized placeholder tile with branded potIcon. */
export function RecipeThumb({
  recipe,
  width,
  height,
  radius = 16,
}: {
  recipe: SuggestedRecipe;
  width: number | `${number}%`;
  height: number;
  radius?: number;
}) {
  const { i18n } = useTranslation();
  const title = getRecipeName(recipe, i18n.language);
  const imageUrl = recipe.image || recipe.coverImages?.[0];
  const iconSize = typeof width === 'number' ? Math.min(width * 0.42, 42) : 42;

  return (
    <RecipeImage
      uri={imageUrl}
      alt={title}
      style={{ width, height, borderRadius: radius }}
      fallbackIconSize={iconSize}
      showBrandText
    />
  );
}

export function RecipeCard({ recipe, onPress }: { recipe: SuggestedRecipe; onPress: () => void }) {
  const { t, i18n } = useTranslation();
  const { theme } = useUnistyles();
  const currentLang = i18n.language || 'bn';
  const ready = recipe.missing.length === 0;
  const title = getRecipeName(recipe, currentLang);

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={title}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
      <RecipeThumb recipe={recipe} width={96} height={96} />

      <View style={styles.body}>
        <View style={styles.titleRow}>
          <Text size="lead" weight="bold" numberOfLines={1} style={styles.title}>
            {title}
          </Text>
          {recipe.isVerified ? (
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 2,
                backgroundColor: '#ECFDF5',
                paddingHorizontal: 5,
                paddingVertical: 1,
                borderRadius: 4,
              }}>
              <Ionicons name="shield-checkmark" size={10} color="#059669" />
              <Text size="caption" style={{ color: '#059669', fontSize: 9, fontWeight: '700' }}>
                {currentLang === 'en' ? 'Verified' : 'যাচাইকৃত'}
              </Text>
            </View>
          ) : null}
          {recipe.source === 'ai' ? <Pill label={t('results.aiTag')} tone="primary" /> : null}
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Ionicons name="time-outline" size={13} color={theme.colors.textMuted} />
          <Text size="small" tone="muted">
            {formatTime(recipe.cookTimeMin, currentLang)}
          </Text>
          <Text size="small" tone="muted">·</Text>
          <Ionicons name="people-outline" size={13} color={theme.colors.textMuted} />
          <Text size="small" tone="muted">
            {toLocalizedNumber(recipe.servings, currentLang)} {t('common.servings')}
          </Text>
          {recipe.averageRating !== undefined && recipe.averageRating > 0 ? (
            <>
              <Text size="small" tone="muted">·</Text>
              <Ionicons name="star" size={12} color="#F59E0B" />
              <Text size="small" tone="muted">
                {recipe.averageRating.toFixed(1)}
              </Text>
            </>
          ) : null}
        </View>

        <View style={styles.matchRow}>
          <View style={styles.bar}>
            <ProgressBar value={recipe.matchPercent} ready={ready} />
          </View>
          <Text size="caption" weight="semibold" tone={ready ? 'success' : 'muted'}>
            {ready ? t('status.have') : `${toLocalizedNumber(recipe.matchPercent, currentLang)}%`}
          </Text>
        </View>

        {!ready && recipe.missing.length > 0 ? (
          <Text size="caption" tone="muted" numberOfLines={1}>
            {t('status.missing')}: {recipe.missing.join(', ')}
          </Text>
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create((theme) => ({
  tile: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.primarySoft,
  },
  card: {
    flexDirection: 'row',
    gap: theme.spacing.md,
    padding: theme.spacing.md,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
  },
  pressed: {
    opacity: 0.9,
    transform: [{ scale: 0.99 }],
  },
  body: {
    flex: 1,
    justifyContent: 'center',
    gap: theme.spacing.xs,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  title: { flexShrink: 1 },
  matchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    marginTop: theme.spacing.xs,
  },
  bar: { flex: 1 },
}));
