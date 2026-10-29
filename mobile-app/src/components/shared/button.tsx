import { Pressable } from 'react-native';
import { StyleSheet, type UnistylesVariants } from 'react-native-unistyles';

import { Text } from './text';

type Props = UnistylesVariants<typeof styles> & {
  title: string;
  onPress?: () => void;
  icon?: React.ReactNode;
  accessibilityLabel?: string;
};

export function Button({ title, onPress, icon, variant, size, disabled, accessibilityLabel }: Props) {
  styles.useVariants({ variant, size, disabled });

  const tone = variant === 'secondary' ? undefined : variant === 'ghost' ? 'primary' : 'onPrimary';

  return (
    <Pressable
      onPress={onPress}
      disabled={Boolean(disabled)}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityState={{ disabled: Boolean(disabled) }}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}>
      {icon ? (typeof icon === 'string' ? <Text style={styles.icon}>{icon}</Text> : icon) : null}
      <Text weight="semibold" tone={tone} size={size === 'lg' ? 'lead' : 'body'}>
        {title}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create((theme) => ({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.sm,
    borderRadius: theme.radius.pill,
    variants: {
      variant: {
        default: { backgroundColor: theme.colors.primary },
        primary: { backgroundColor: theme.colors.primary },
        secondary: {
          backgroundColor: theme.colors.surfaceMuted,
          borderWidth: 1,
          borderColor: theme.colors.border,
        },
        ghost: { backgroundColor: 'transparent' },
      },
      size: {
        default: { paddingHorizontal: theme.spacing.xl, paddingVertical: theme.spacing.md },
        md: { paddingHorizontal: theme.spacing.xl, paddingVertical: theme.spacing.md },
        lg: { paddingHorizontal: theme.spacing.xxl, paddingVertical: theme.spacing.lg },
      },
      disabled: {
        true: { opacity: 0.4 },
        false: { opacity: 1 },
        default: { opacity: 1 },
      },
    },
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
  icon: {
    fontSize: 18,
    lineHeight: 24,
  },
}));
