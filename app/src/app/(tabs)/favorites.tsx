import { useRouter } from 'expo-router';
import { FlatList, View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { EmptyState } from '@/components/empty-state';
import { RecipeCard } from '@/components/recipe-card';
import { Text } from '@/components/text';
import { useFavorites } from '@/store/favorites';

export default function FavoritesScreen() {
  const router = useRouter();
  const items = useFavorites((s) => s.items);
  const recipes = Object.values(items);

  return (
    <View style={styles.screen}>
      <FlatList
        data={recipes}
        keyExtractor={(r) => r.id}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text size="heading" weight="bold">
              Saved Recipes
            </Text>
            {recipes.length > 0 ? (
              <Text tone="muted">{recipes.length} recipes saved</Text>
            ) : null}
          </View>
        }
        ListEmptyComponent={
          <EmptyState
            emoji="🔖"
            title="No saved recipes yet"
            message="Tap ♡ on any recipe to save it here for easy access."
            actionLabel="Explore Recipes"
            onAction={() => router.navigate('/')}
          />
        }
        renderItem={({ item }) => (
          <RecipeCard
            recipe={item}
            onPress={() => router.push({ pathname: '/recipe/[id]', params: { id: item.id } })}
          />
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
    paddingBottom: rt.insets.bottom + 90,
    paddingHorizontal: {
      xs: theme.spacing.lg,
      md: theme.spacing.xxl,
    },
    gap: theme.spacing.md,
  },
  header: { gap: theme.spacing.xs, paddingBottom: theme.spacing.sm },
}));
