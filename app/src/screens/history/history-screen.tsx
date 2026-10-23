import Ionicons from '@react-native-vector-icons/ionicons';
import { useRouter } from 'expo-router';
import { FlatList, Pressable, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useUnistyles } from 'react-native-unistyles';
import { Image } from 'expo-image';

import potIcon from '@/public/images/icon/pot.png';
import { EmptyState } from '@/components/empty-state';
import { Text } from '@/components/shared';
import { historyStyles } from './component';

const SAMPLE_HISTORY = [
  {
    id: 'aloo-bhorta',
    titleEn: 'Aloo Bhorta',
    titleBn: 'আলু ভর্তা',
    timeMin: 25,
  },
  {
    id: 'dim-bhuna',
    titleEn: 'Egg Curry (Dim Bhuna)',
    titleBn: 'ডিম ভুনা',
    timeMin: 30,
  },
];

export const HistoryScreen = () => {
  const { t, i18n } = useTranslation();
  const { theme } = useUnistyles();
  const router = useRouter();
  const currentLang = i18n.language || 'bn';

  return (
    <View style={historyStyles.screen}>
      <FlatList
        data={SAMPLE_HISTORY}
        keyExtractor={(item) => item.id}
        contentContainerStyle={historyStyles.content}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View style={historyStyles.header}>
            <Text size="heading" weight="bold">
              {t('history.title')}
            </Text>
            <Text tone="muted">{t('history.subtitle')}</Text>
          </View>
        }
        ListEmptyComponent={
          <EmptyState
            icon={<Ionicons name="time-outline" size={40} color={theme.colors.primary} />}
            title={t('history.emptyTitle')}
            message={t('history.emptyDesc')}
            actionLabel={t('home.findRecipes')}
            onAction={() => router.navigate('/')}
          />
        }
        renderItem={({ item }) => {
          const title = currentLang === 'en' ? item.titleEn : item.titleBn;
          const subTitle = currentLang === 'en' ? item.titleBn : item.titleEn;
          return (
            <Pressable
              onPress={() =>
                router.push({
                  pathname: '/recipe/[id]',
                  params: { id: item.id },
                })
              }
              style={({ pressed }) => [
                historyStyles.card,
                pressed && historyStyles.cardPressed,
              ]}>
              <View style={historyStyles.emojiBox}>
                <Image source={potIcon} style={{ width: 22, height: 22 }} contentFit="contain" />
              </View>
              <View style={historyStyles.info}>
                <Text weight="semibold" size="body">
                  {title}
                </Text>
                <Text size="caption" tone="muted">
                  {subTitle}
                </Text>
              </View>
              <View style={historyStyles.right}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                  <Ionicons name="time-outline" size={12} color={theme.colors.textMuted} />
                  <Text size="caption" tone="muted">
                    {item.timeMin} {t('common.mins')}
                  </Text>
                </View>
              </View>
            </Pressable>
          );
        }}
      />
    </View>
  );
};

export default HistoryScreen;
