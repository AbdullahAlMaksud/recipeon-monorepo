import { useRouter } from 'expo-router';
import { FlatList, View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { EmptyState } from '@/components/empty-state';
import { Text } from '@/components/text';

const SAMPLE_HISTORY = [
  {
    id: 'aloo-bhorta',
    title: 'Aloo Bhorta',
    titleBn: 'আলু ভর্তা',
    time: '25 min',
    date: 'Today, 1:30 PM',
    emoji: '🥔',
  },
  {
    id: 'dim-bhuna',
    title: 'Egg Curry (Dim Bhuna)',
    titleBn: 'ডিম ভুনা',
    time: '30 min',
    date: 'Yesterday',
    emoji: '🥚',
  },
];

export default function HistoryScreen() {
  const router = useRouter();

  return (
    <View style={styles.screen}>
      <FlatList
        data={SAMPLE_HISTORY}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text size="heading" weight="bold">
              History
            </Text>
            <Text tone="muted">Recently cooked & explored recipes</Text>
          </View>
        }
        ListEmptyComponent={
          <EmptyState
            emoji="🕒"
            title="No history yet"
            message="Recipes you explore and cook will appear here."
            actionLabel="Find Recipes"
            onAction={() => router.navigate('/')}
          />
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.emojiBox}>
              <Text style={styles.emoji}>{item.emoji}</Text>
            </View>
            <View style={styles.info}>
              <Text weight="semibold" size="body">
                {item.title}
              </Text>
              <Text size="small" tone="muted">
                {item.titleBn} • {item.time}
              </Text>
            </View>
            <Text size="caption" tone="muted">
              {item.date}
            </Text>
          </View>
        )}
      />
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
    paddingTop: rt.insets.top + theme.spacing.lg,
    paddingBottom: rt.insets.bottom + 100,
    paddingHorizontal: theme.spacing.lg,
    gap: theme.spacing.md,
  },
  header: { gap: theme.spacing.xs, paddingBottom: theme.spacing.sm },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.surface,
    padding: theme.spacing.md,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
    gap: theme.spacing.md,
  },
  emojiBox: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: theme.colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: {
    fontSize: 22,
  },
  info: {
    flex: 1,
    gap: 2,
  },
}));
