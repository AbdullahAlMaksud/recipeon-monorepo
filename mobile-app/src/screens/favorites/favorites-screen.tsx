import Ionicons from '@react-native-vector-icons/ionicons';
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback } from 'react';
import { FlatList, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useUnistyles } from 'react-native-unistyles';

import { EmptyState } from '@/components/empty-state';
import { RecipeCard } from '@/components/recipe-card';
import { Text } from '@/components/shared';
import { toLocalizedNumber } from '@/lib/format';
import { useFavorites } from '@/store/favorites';
import { favoritesStyles } from './component';

export const FavoritesScreen = () => {
  const { t, i18n } = useTranslation();
  const { theme } = useUnistyles();
  const router = useRouter();
  const items = useFavorites((s) => s.items);
  const loadFromDatabase = useFavorites((s) => s.loadFromDatabase);
  const recipes = Object.values(items);
  const currentLang = i18n.language || 'bn';

  useFocusEffect(
    useCallback(() => {
      loadFromDatabase().catch(() => {});
    }, [loadFromDatabase]),
  );

  return (
    <View style={favoritesStyles.screen}>
      <FlatList
        data={recipes}
        keyExtractor={(r) => r.id}
        contentContainerStyle={favoritesStyles.content}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View style={favoritesStyles.header}>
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
};

export default FavoritesScreen;
