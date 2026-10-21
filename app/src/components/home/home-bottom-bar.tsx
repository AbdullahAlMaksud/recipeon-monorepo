import { ActivityIndicator, Pressable, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { UnistylesRuntime } from 'react-native-unistyles';

import { Text } from '@/components/text';
import { toLocalizedNumber } from '@/lib/format';
import { homeStyles } from './home.styles';
import Ionicons from '@react-native-vector-icons/ionicons';

interface HomeBottomBarProps {
  count: number;
  isPending: boolean;
  onSubmit: () => void;
}

export function HomeBottomBar({ count, isPending, onSubmit }: HomeBottomBarProps) {
  const { t, i18n } = useTranslation();
  const theme = UnistylesRuntime.getTheme();

  if (count === 0) return null;

  const countText =
    count === 1
      ? t('home.selectedOne')
      : t('home.selectedMultiple', { count: toLocalizedNumber(count, i18n.language) });

  return (
    <View style={homeStyles.floatingBar}>
      <View style={homeStyles.floatingLeft}>
        <Text weight="bold" style={homeStyles.floatingCount}>
          {countText}
        </Text>
        <Text style={homeStyles.floatingSub}>
          {t('home.heroSubtitle')}
        </Text>
      </View>

      <Pressable
        onPress={onSubmit}
        disabled={isPending}
        accessibilityRole="button"
        accessibilityLabel={t('home.findRecipes')}
        style={({ pressed }) => [
          homeStyles.floatingBtn,
          pressed && homeStyles.pressed,
        ]}>
        {isPending ? (
          <>
            <ActivityIndicator color={theme.colors.onPrimary} size="small" />
            <Text style={homeStyles.floatingBtnText}>{t('home.finding')}</Text>
          </>
        ) : (
          <>
            <Text style={homeStyles.floatingBtnText}>{t('home.findRecipes')}</Text>
            <Ionicons name="arrow-forward" size={16} color={theme.colors.onPrimary} />

          </>
        )}
      </Pressable>
    </View>
  );
}
