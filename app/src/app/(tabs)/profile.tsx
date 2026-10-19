import { View, ScrollView } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { Text } from '@/components/text';
import { Pill } from '@/components/pill';

export default function ProfileScreen() {

  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>👤</Text>
          </View>
          <Text size="heading" weight="bold">
            FreshBite Chef
          </Text>
          <Text tone="muted">Cooking something good every day</Text>
          <Pill label="Free Member" />
        </View>

        <View style={styles.section}>
          <Text size="lead" weight="semibold">
            Dietary Preferences
          </Text>
          <View style={styles.card}>
            <View style={styles.row}>
              <Text weight="medium">All Halal Recipes</Text>
              <Text tone="primary" weight="bold">Active</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.row}>
              <Text weight="medium">Spice Level</Text>
              <Text tone="muted">Medium 🌶️</Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text size="lead" weight="semibold">
            About App
          </Text>
          <View style={styles.card}>
            <View style={styles.row}>
              <Text weight="medium">Version</Text>
              <Text tone="muted">1.0.0 (FreshBite)</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.row}>
              <Text weight="medium">Catalog Ingredients</Text>
              <Text tone="muted">60+ Fresh Items</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create((theme, rt) => ({
  screen: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  content: {
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
    paddingTop: rt.insets.top + theme.spacing.xl,
    paddingBottom: rt.insets.bottom + 100,
    paddingHorizontal: theme.spacing.lg,
    gap: theme.spacing.xl,
  },
  header: {
    alignItems: 'center',
    gap: theme.spacing.xs,
    paddingVertical: theme.spacing.md,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: theme.colors.primarySoft,
    borderWidth: 2,
    borderColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: theme.spacing.xs,
  },
  avatarText: {
    fontSize: 38,
  },
  section: {
    gap: theme.spacing.sm,
  },
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: theme.spacing.md,
    gap: theme.spacing.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  divider: {
    height: 1,
    backgroundColor: theme.colors.border,
  },
}));
