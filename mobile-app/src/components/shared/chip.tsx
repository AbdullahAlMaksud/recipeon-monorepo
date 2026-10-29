import { Pressable } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { Text } from './text';

type Props = {
  label: string;
  emoji: string;
  selected: boolean;
  onPress: () => void;
};

/** Selectable ingredient chip. */
export function Chip({ label, emoji, selected, onPress }: Props) {
  styles.useVariants({ selected });

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      style={({ pressed }) => [styles.chip, pressed && styles.pressed]}>
      <Text style={styles.emoji}>{emoji}</Text>
      <Text size="small" weight="medium" tone={selected ? 'onPrimary' : undefined} numberOfLines={1}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create((theme) => ({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    paddingLeft: theme.spacing.md,
    paddingRight: theme.spacing.lg,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.radius.pill,
    borderWidth: 1,
    variants: {
      selected: {
        true: { backgroundColor: theme.colors.primary, borderColor: theme.colors.primary },
        false: { backgroundColor: theme.colors.surface, borderColor: theme.colors.border },
      },
    },
  },
  pressed: {
    opacity: 0.8,
    transform: [{ scale: 0.97 }],
  },
  emoji: {
    fontSize: 20,
    lineHeight: 26,
  },
}));
