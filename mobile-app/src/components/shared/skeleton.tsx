import { useEffect, useState } from 'react';
import {
  Animated,
  View,
  type DimensionValue,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

type Props = {
  width?: DimensionValue;
  height: number;
  radius?: number;
  style?: StyleProp<ViewStyle>;
};

/** Pulsing placeholder block. */
export function Skeleton({ width = '100%', height, radius = 8, style }: Props) {
  const [opacity] = useState(() => new Animated.Value(0.5));

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 1, duration: 700, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.5, duration: 700, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [opacity]);

  return (
    <Animated.View style={[{ opacity }, style]}>
      <View style={[styles.block, { width, height, borderRadius: radius }]} />
    </Animated.View>
  );
}

/** Placeholder that mirrors the shape of a RecipeCard. */
export function RecipeCardSkeleton() {
  return (
    <View style={styles.card}>
      <Skeleton width={96} height={96} radius={16} />
      <View style={styles.lines}>
        <Skeleton width="70%" height={20} />
        <Skeleton width="45%" height={14} />
        <Skeleton width="85%" height={8} radius={4} />
      </View>
    </View>
  );
}

/** Placeholder that mirrors the shape of an IngredientCard in HomeScreen. */
export function IngredientCardSkeleton({ style }: { style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[styles.ingredientCard, style]}>
      <View style={styles.ingredientImageWrapper}>
        <Skeleton width={58} height={58} radius={29} />
      </View>
      <View style={styles.ingredientLines}>
        <Skeleton width={60} height={14} radius={4} />
        <Skeleton width={42} height={10} radius={4} />
      </View>
    </View>
  );
}

/** Grid of IngredientCardSkeletons for loading states. */
export function IngredientGridSkeleton({
  count = 9,
  style,
  cardStyle,
}: {
  count?: number;
  style?: StyleProp<ViewStyle>;
  cardStyle?: StyleProp<ViewStyle>;
}) {
  return (
    <View style={[styles.ingredientGrid, style]}>
      {Array.from({ length: count }).map((_, i) => (
        <IngredientCardSkeleton key={i} style={cardStyle} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  block: {
    backgroundColor: theme.colors.border,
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
  lines: {
    flex: 1,
    justifyContent: 'center',
    gap: theme.spacing.md,
  },
  ingredientGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  ingredientCard: {
    width: '31%',
    flexGrow: 1,
    minWidth: 100,
    backgroundColor: theme.colors.surface,
    borderRadius: 20,
    padding: 10,
    alignItems: 'center',
    gap: 6,
    elevation: 1,
  },
  ingredientImageWrapper: {
    width: 58,
    height: 58,
    borderRadius: 29,
    overflow: 'hidden',
    backgroundColor: theme.colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ingredientLines: {
    alignItems: 'center',
    width: '100%',
    gap: 4,
  },
}));
