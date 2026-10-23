import { Tabs } from 'expo-router';
import type { ComponentProps } from 'react';
import React from 'react';
import { Pressable, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';

import {
  HistoryTabIcon,
  HomeTabIcon,
  ProfileTabIcon,
  SavedTabIcon,
} from '@/components/tab-icons';
import { Text } from '@/components/shared';

type TabBarProps = Parameters<NonNullable<ComponentProps<typeof Tabs>['tabBar']>>[0];

const PatilTabBar = ({ state, navigateToTab, emitter }: TabBarProps) => {
  const { t } = useTranslation();
  const { theme } = useUnistyles();

  const tabConfigs: Record<
    string,
    { label: string; renderIcon: (props: { color: string; focused: boolean }) => React.ReactNode }
  > = {
    index: {
      label: t('tabs.home', 'হোম'),
      renderIcon: ({ color, focused }) => <HomeTabIcon color={color} focused={focused} size={23} />,
    },
    favorites: {
      label: t('tabs.favorites', 'পছন্দ'),
      renderIcon: ({ color, focused }) => <SavedTabIcon color={color} focused={focused} size={23} />,
    },
    history: {
      label: t('tabs.history', 'ইতিহাস'),
      renderIcon: ({ color, focused }) => <HistoryTabIcon color={color} focused={focused} size={23} />,
    },
    profile: {
      label: t('tabs.profile', 'প্রোফাইল'),
      renderIcon: ({ color, focused }) => <ProfileTabIcon color={color} focused={focused} size={23} />,
    },
  };

  return (
    <View style={styles.barContainer}>
      <View style={styles.barInner}>
        {state.routes.map((route, index) => {
          const isFocused = state.index === index;
          const config = tabConfigs[route.name] ?? {
            label: route.name,
            renderIcon: ({ color, focused }) => <HomeTabIcon color={color} focused={focused} />,
          };
          const color = isFocused ? theme.colors.primary : theme.colors.tabInactive;

          const onPress = () => {
            const event = emitter.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });

            if (!isFocused && !event.defaultPrevented) {
              navigateToTab(route.key);
            }
          };

          return (
            <Pressable
              key={route.key}
              onPress={onPress}
              accessibilityRole="tab"
              accessibilityState={{ selected: isFocused }}
              accessibilityLabel={config.label}
              style={({ pressed }) => [
                styles.tabItem,
                pressed && styles.tabItemPressed,
              ]}>
              <View style={[styles.iconBox, isFocused && styles.iconBoxFocused]}>
                {config.renderIcon({ color, focused: isFocused })}
              </View>
              <Text
                size="caption"
                weight={isFocused ? 'bold' : 'medium'}
                style={[
                  styles.tabLabel,
                  { color: isFocused ? theme.colors.primary : theme.colors.tabInactive },
                ]}>
                {config.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
};

export const AppTabs = () => {
  const { theme } = useUnistyles();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        headerShadowVisible: false,
        headerTintColor: theme.colors.text,
        headerStyle: { backgroundColor: theme.colors.background },
        headerTitleStyle: { fontFamily: theme.fonts.bold, color: theme.colors.text },
        headerBackButtonDisplayMode: 'minimal',
        tabBarStyle: { display: 'none' },
      }}
      tabBar={(props) => <PatilTabBar {...props} />}>
      <Tabs.Screen name="index" />
      <Tabs.Screen name="favorites" />
      <Tabs.Screen name="history" />
      <Tabs.Screen name="profile" />
    </Tabs>
  );
};

export default AppTabs;

const styles = StyleSheet.create((theme, rt) => ({
  barContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingBottom: rt.insets.bottom,
    backgroundColor: theme.colors.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderTopWidth: 1.5,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderTopColor: theme.colors.border,
    borderLeftColor: theme.colors.border,
    borderRightColor: theme.colors.border,
    shadowColor: theme.colors.shadow,
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: theme.isDark ? 0.3 : 0.08,
    shadowRadius: 10,
    elevation: 12,
  },
  barInner: {
    flexDirection: 'row',
    height: 68,
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: theme.spacing.md,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
    gap: 3,
  },
  tabItemPressed: {
    opacity: 0.75,
  },
  iconBox: {
    paddingHorizontal: 12,
    paddingVertical: 3,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBoxFocused: {
    backgroundColor: theme.isDark ? '#1C3E28' : '#E2EFE3',
  },
  tabLabel: {
    fontSize: 11.5,
    lineHeight: 15,
  },
}));
