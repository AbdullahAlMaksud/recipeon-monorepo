import { Image } from 'expo-image';
import { Pressable, View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { formatTime, toBn } from '@/lib/format';
import type { SuggestedRecipe } from '@/lib/types';

import { Pill } from './pill';
import { ProgressBar } from './progress-bar';
import { Text } from './text';

/** Photo if the recipe has one, otherwise a soft tile with its emoji. */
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
  if (recipe.image) {
    return (
      <Image
        source={{ uri: recipe.image }}
        style={{ width, height, borderRadius: radius }}
        contentFit="cover"
        transition={200}
        accessibilityLabel={recipe.nameBn}
      />
    );
  }
  return (
    <View style={[styles.tile, { width, height, borderRadius: radius }]}>
      <Text style={{ fontSize: Math.round(height * 0.42), lineHeight: Math.round(height * 0.55) }}>
        {recipe.emoji}
      </Text>
    </View>
  );
}

export function RecipeCard({ recipe, onPress }: { recipe: SuggestedRecipe; onPress: () => void }) {
  const ready = recipe.missing.length === 0;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={recipe.nameBn}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
      <RecipeThumb recipe={recipe} width={96} height={96} />

      <View style={styles.body}>
        <View style={styles.titleRow}>
          <Text size="lead" weight="bold" numberOfLines={1} style={styles.title}>
            {recipe.nameBn}
          </Text>
          {recipe.source === 'ai' ? <Pill label="✨ AI" tone="primary" /> : null}
        </View>

        <Text size="small" tone="muted">
          ⏱ {formatTime(recipe.cookTimeMin)} · 👤 {toBn(recipe.servings)} জন
        </Text>

        <View style={styles.matchRow}>
          <View style={styles.bar}>
            <ProgressBar value={recipe.matchPercent} ready={ready} />
          </View>
          <Text size="caption" weight="semibold" tone={ready ? 'success' : 'muted'}>
            {ready ? 'সব আছে' : `${toBn(recipe.matchPercent)}%`}
          </Text>
        </View>

        {!ready ? (
          <Text size="caption" tone="muted" numberOfLines={1}>
            লাগবে: {recipe.missing.join(', ')}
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
