import Ionicons from '@react-native-vector-icons/ionicons';
import { Pressable, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useUnistyles } from 'react-native-unistyles';

import { Text } from '@/components/shared';
import { resultsStyles } from './results.styles';

interface ResultsHeaderProps {
  title?: string;
  onBack: () => void;
}

export const ResultsHeader = ({ title, onBack }: ResultsHeaderProps) => {
  const { t } = useTranslation();
  const { theme } = useUnistyles();
  const displayTitle = title || t('results.heading', 'Recipe Suggestions');

  return (
    <View style={resultsStyles.header}>
      <Pressable
        onPress={onBack}
        hitSlop={12}
        accessibilityRole="button"
        accessibilityLabel={t('recipe.goBack', 'Go Back')}
        style={resultsStyles.backBtn}>
        <Ionicons name="arrow-back" size={24} color={theme.colors.text} />
      </Pressable>
      <Text style={resultsStyles.headerTitle} numberOfLines={1}>
        {displayTitle}
      </Text>
    </View>
  );
};
