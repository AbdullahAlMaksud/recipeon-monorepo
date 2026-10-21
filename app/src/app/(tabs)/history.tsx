import Ionicons from '@react-native-vector-icons/ionicons';
import { useRouter } from 'expo-router';
import { FlatList, Pressable, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';

import potIcon from '@/public/images/icon/pot.png';
import { Image } from 'expo-image';
import { EmptyState } from '@/components/empty-state';
import { Text } from '@/components/text';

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

export default function HistoryScreen() {
  const { t, i18n } = useTranslation();
  const { theme } = useUnistyles();
  const router = useRouter();
  const currentLang = i18n.language || 'bn';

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
                styles.card,
                pressed && styles.cardPressed,
              ]}>
              <View style={styles.emojiBox}>
                <Image source={potIcon} style={{ width: 22, height: 22 }} contentFit="contain" />
              </View>
              <View style={styles.info}>
                <Text weight="semibold" size="body">
                  {title}
                </Text>
                <Text size="caption" tone="muted">
                  {subTitle}
                </Text>
              </View>
              <View style={styles.right}>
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
  cardPressed: {
    opacity: 0.8,
  },
  emojiBox: {
    width: 48,
    height: 48,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: {
    fontSize: 24,
  },
  info: {
    flex: 1,
    gap: 2,
  },
  right: {
    alignItems: 'flex-end',
    gap: 4,
  },
}));
