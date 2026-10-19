import { useEffect, useState } from 'react';
import { Animated, View, type DimensionValue } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

type Props = { width?: DimensionValue; height: number; radius?: number };

/** Pulsing placeholder block. */
export function Skeleton({ width = '100%', height, radius = 8 }: Props) {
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
    <Animated.View style={{ opacity }}>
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
}));
