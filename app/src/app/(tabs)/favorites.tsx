import Ionicons from '@react-native-vector-icons/ionicons';
import { useRouter } from 'expo-router';
import { FlatList, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';

import { EmptyState } from '@/components/empty-state';
import { RecipeCard } from '@/components/recipe-card';
import { Text } from '@/components/text';
import { toLocalizedNumber } from '@/lib/format';
import { useFavorites } from '@/store/favorites';

export default function FavoritesScreen() {
  const { t, i18n } = useTranslation();
  const { theme } = useUnistyles();
  const router = useRouter();
  const items = useFavorites((s) => s.items);
  const recipes = Object.values(items);
  const currentLang = i18n.language || 'bn';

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
              {t('favorites.title')}
            </Text>
            {recipes.length > 0 ? (
              <Text tone="muted">
                {toLocalizedNumber(recipes.length, currentLang)} {t('common.items')} {t('common.selected')}
              </Text>
            ) : null}
          </View>
        }
        ListEmptyComponent={
          <EmptyState
            icon={<Ionicons name="bookmark-outline" size={40} color={theme.colors.primary} />}
            title={t('favorites.emptyTitle')}
            message={t('favorites.emptyDesc')}
            actionLabel={t('favorites.browseRecipes')}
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
  header: {
    gap: theme.spacing.xs,
    paddingBottom: theme.spacing.sm,
  },
}));
