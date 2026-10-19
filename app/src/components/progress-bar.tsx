import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

/** Thin horizontal bar. `value` is 0-100. */
export function ProgressBar({ value, ready }: { value: number; ready?: boolean }) {
  const pct = Math.max(0, Math.min(100, value));
  return (
    <View style={styles.track} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: pct }}>
      <View style={styles.fill(pct, Boolean(ready))} />
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  track: {
    height: 6,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.surfaceMuted,
    overflow: 'hidden',
  },
  fill: (pct: number, ready: boolean) => ({
    height: '100%',
    width: `${pct}%`,
    borderRadius: theme.radius.pill,
    backgroundColor: ready ? theme.colors.success : theme.colors.primary,
  }),
}));
