import { Pressable } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { Text } from './shared';

type Props = {
  label: string;
  selected: boolean;
  onPress: () => void;
};

/** Small tab-like filter pill (category filter, result filter). */
export function FilterPill({ label, selected, onPress }: Props) {
  styles.useVariants({ selected });

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="tab"
      accessibilityState={{ selected }}
      style={({ pressed }) => [styles.pill, pressed && styles.pressed]}>
      <Text size="small" weight="semibold" style={styles.label}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create((theme) => ({
  pill: {
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.xs + 2,
    borderRadius: theme.radius.pill,
    variants: {
      selected: {
        true: { backgroundColor: theme.colors.text },
        false: { backgroundColor: theme.colors.surfaceMuted },
      },
    },
  },
  pressed: { opacity: 0.8 },
  label: {
    variants: {
      selected: {
        true: { color: theme.colors.background },
        false: { color: theme.colors.textMuted },
      },
    },
  },
}));
