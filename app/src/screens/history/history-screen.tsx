import Ionicons from '@react-native-vector-icons/ionicons';
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { Alert, FlatList, Pressable, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useUnistyles } from 'react-native-unistyles';

import { EmptyState } from '@/components/empty-state';
import { RecipeImage } from '@/components/recipe-image';
import { Text } from '@/components/shared';
import { userDataRepository, type UserHistoryItem } from '@/db';
import { toLocalizedNumber } from '@/lib/format';
import { getRecipeCoverUrls } from '@/services/image.service';
import { historyStyles } from './component';

export const HistoryScreen = () => {
  const { t, i18n } = useTranslation();
  const { theme } = useUnistyles();
  const router = useRouter();
  const currentLang = i18n.language || 'bn';

  const [history, setHistory] = useState<UserHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  const loadHistory = useCallback(async () => {
    try {
      const items = await userDataRepository.getHistory(100);
      setHistory(items);
    } catch (err) {
      if (__DEV__) {
        console.warn('[HistoryScreen] Failed to load history:', err);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadHistory();
    }, [loadHistory]),
  );

  const handleClearHistory = () => {
    Alert.alert(
      t('history.clearTitle', 'ইতিহাস মুছবেন?'),
      t('history.clearConfirm', 'আপনার সংরক্ষিত সমস্ত রান্নার ও দেখার ইতিহাস মুছে ফেলা হবে।'),
      [
        { text: t('common.cancel', 'বাতিল'), style: 'cancel' },
        {
          text: t('common.clear', 'মুছুন'),
          style: 'destructive',
          onPress: async () => {
            await userDataRepository.clearHistory();
            setHistory([]);
          },
        },
      ],
    );
  };

  return (
    <View style={historyStyles.screen}>
      <FlatList
        data={history}
        keyExtractor={(item) => item.id}
        contentContainerStyle={historyStyles.content}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View style={historyStyles.header}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <Text size="heading" weight="bold">
                {t('history.title', 'ইতিহাস')}
              </Text>
              {history.length > 0 && (
                <Pressable
                  onPress={handleClearHistory}
                  hitSlop={8}
                  style={({ pressed }) => [{ opacity: pressed ? 0.6 : 1 }]}>
                  <Text size="caption" tone="muted" weight="medium" style={{ color: theme.colors.danger }}>
                    {t('common.clear', 'মুছুন')}
                  </Text>
                </Pressable>
              )}
            </View>
            <Text tone="muted">{t('history.subtitle', 'আপনার সাম্প্রতিক দেখা ও রান্নার রেকর্ড')}</Text>
          </View>
        }
        ListEmptyComponent={
          !loading ? (
            <EmptyState
              icon={<Ionicons name="time-outline" size={40} color={theme.colors.primary} />}
              title={t('history.emptyTitle', 'কোনো ইতিহাস পাওয়া যায়নি')}
              message={t('history.emptyDesc', 'আপনি যে রেসিপিগুলো দেখবেন বা রান্না করবেন সেগুলো এখানে দেখা যাবে।')}
              actionLabel={t('home.findRecipes', 'রেসিপি খুঁজুন')}
              onAction={() => router.navigate('/')}
            />
          ) : undefined
        }
        renderItem={({ item }) => {
          const rec = item.recipe;
          const title = currentLang === 'en' ? (rec.titleEn || rec.titleBn) : rec.titleBn;
          const subTitle = currentLang === 'en' ? rec.titleBn : rec.titleEn;
          const isCooked = item.actionType === 'cook';
          const coverUrls = getRecipeCoverUrls(rec.image, rec.coverImages);

          return (
            <Pressable
              onPress={() =>
                router.push({
                  pathname: '/recipe/[id]',
                  params: { id: item.recipeId },
                })
              }
              style={({ pressed }) => [
                historyStyles.card,
                pressed && historyStyles.cardPressed,
              ]}>
              <View style={historyStyles.emojiBox}>
                <RecipeImage
                  uri={coverUrls.primary}
                  style={{ width: 48, height: 48, borderRadius: theme.radius.md }}
                />
              </View>
              <View style={historyStyles.info}>
                <Text weight="semibold" size="body" numberOfLines={1}>
                  {title}
                </Text>
                {subTitle ? (
                  <Text size="caption" tone="muted" numberOfLines={1}>
                    {subTitle}
                  </Text>
                ) : null}
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 }}>
                  <View
                    style={{
                      paddingHorizontal: 6,
                      paddingVertical: 2,
                      borderRadius: 4,
                      backgroundColor: isCooked ? theme.colors.primarySoft : theme.colors.surfaceMuted,
                    }}>
                    <Text
                      size="caption"
                      style={{
                        fontSize: 11,
                        color: isCooked ? theme.colors.primary : theme.colors.textMuted,
                        fontFamily: theme.fonts.medium,
                      }}>
                      {isCooked
                        ? t('history.cooked', 'রান্না সম্পন্ন')
                        : t('history.viewed', 'দেখা হয়েছে')}
                    </Text>
                  </View>
                </View>
              </View>
              <View style={historyStyles.right}>
                {rec.timeMin ? (
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                    <Ionicons name="time-outline" size={12} color={theme.colors.textMuted} />
                    <Text size="caption" tone="muted">
                      {toLocalizedNumber(rec.timeMin, currentLang)} {t('common.mins', 'মি')}
                    </Text>
                  </View>
                ) : null}
              </View>
            </Pressable>
          );
        }}
      />
    </View>
  );
};

export default HistoryScreen;

