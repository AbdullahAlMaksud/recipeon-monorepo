import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import { Pressable, TextInput, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useUnistyles } from 'react-native-unistyles';

import { homeStyles } from './home.styles';

export interface HomeSearchBarProps {
  query: string;
  onChangeQuery: (text: string) => void;
  onOpenFilter: () => void;
  hasActiveFilters?: boolean;
}

export const HomeSearchBar = ({
  query,
  onChangeQuery,
  onOpenFilter,
  hasActiveFilters = false,
}: HomeSearchBarProps) => {
  const { t } = useTranslation();
  const { theme } = useUnistyles();

  return (
    <View style={homeStyles.searchBar}>
      <Ionicons
        name="search-outline"
        size={20}
        color={theme.colors.placeholder}
        style={homeStyles.searchIcon}
      />
      <TextInput
        value={query}
        onChangeText={onChangeQuery}
        placeholder={t('home.searchPlaceholder', 'উপকরণ খুঁজুন...')}
        placeholderTextColor={theme.colors.placeholder}
        selectionColor={theme.colors.primary}
        style={homeStyles.searchInput}
        returnKeyType="search"
        clearButtonMode="never"
        accessibilityLabel={t('home.searchA11y', 'Search ingredients')}
      />
      {query ? (
        <Pressable
          onPress={() => onChangeQuery('')}
          hitSlop={8}
          accessibilityLabel="Clear search"
          style={homeStyles.clearSearchBtn}>
          <Ionicons
            name="close-circle"
            size={18}
            color={theme.colors.placeholder}
          />
        </Pressable>
      ) : null}

      <Pressable
        onPress={onOpenFilter}
        hitSlop={8}
        accessibilityRole="button"
        accessibilityLabel="Open filter settings"
        style={({ pressed }) => [
          homeStyles.filterBtn,
          hasActiveFilters && homeStyles.filterBtnActive,
          pressed && homeStyles.pressed,
        ]}>
        <Ionicons
          name="options-outline"
          size={20}
          color={hasActiveFilters ? theme.colors.primary : theme.colors.text}
        />
        {hasActiveFilters && <View style={homeStyles.filterBadgeDot} />}
      </Pressable>
    </View>
  );
};
