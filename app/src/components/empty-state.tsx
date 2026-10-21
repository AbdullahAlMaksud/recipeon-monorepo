import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { Button } from './button';
import { Text } from './text';

type Props = {
  icon?: React.ReactNode;
  emoji?: string;
  title: string;
  message?: string;
  actionLabel?: string;
  onAction?: () => void;
};

export function EmptyState({ icon, emoji, title, message, actionLabel, onAction }: Props) {
  return (
    <View style={styles.wrap}>
      <View style={styles.badge}>
        {icon ? icon : <Text style={styles.emoji}>{emoji}</Text>}
      </View>
      <Text size="lead" weight="semibold" style={styles.center}>
        {title}
      </Text>
      {message ? (
        <Text tone="muted" style={styles.center}>
          {message}
        </Text>
      ) : null}
      {actionLabel && onAction ? <Button title={actionLabel} onPress={onAction} /> : null}
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  wrap: {
    alignItems: 'center',
    gap: theme.spacing.md,
    paddingVertical: theme.spacing.huge,
    paddingHorizontal: theme.spacing.xl,
  },
  badge: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.primarySoft,
  },
  emoji: { fontSize: 44, lineHeight: 56 },
  center: { textAlign: 'center' },
}));
