import { View } from 'react-native';
import { StyleSheet, type UnistylesVariants } from 'react-native-unistyles';

import { Text } from './text';

type Props = UnistylesVariants<typeof styles> & { label: string };

/** Small rounded label: meta info, match status, "AI" marker. */
export function Pill({ label, tone }: Props) {
  styles.useVariants({ tone });

  const textTone =
    tone === 'success' || tone === 'danger' || tone === 'primary' ? tone : undefined;

  return (
    <View style={styles.pill}>
      <Text size="caption" weight="semibold" tone={textTone}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  pill: {
    alignSelf: 'flex-start',
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.radius.pill,
    variants: {
      tone: {
        default: { backgroundColor: theme.colors.surfaceMuted },
        neutral: { backgroundColor: theme.colors.surfaceMuted },
        primary: { backgroundColor: theme.colors.primarySoft },
        success: { backgroundColor: theme.colors.successSoft },
        danger: { backgroundColor: theme.colors.dangerSoft },
      },
    },
  },
}));
