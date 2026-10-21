import { Tabs } from 'expo-router';
import type { ComponentProps } from 'react';
import { Pressable, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { StyleSheet, UnistylesRuntime } from 'react-native-unistyles';

import {
  HistoryTabIcon,
  HomeTabIcon,
  ProfileTabIcon,
  SavedTabIcon,
} from '@/components/tab-icons';
import { Text } from '@/components/text';

type TabBarProps = Parameters<NonNullable<ComponentProps<typeof Tabs>['tabBar']>>[0];

function PatilTabBar({ state, navigateToTab, emitter }: TabBarProps) {
  const { t } = useTranslation();
  const theme = UnistylesRuntime.getTheme();

  const tabConfigs: Record<
    string,
    { label: string; renderIcon: (props: { color: string; focused: boolean }) => React.ReactNode }
  > = {
    index: {
      label: t('tabs.home'),
      renderIcon: ({ color }) => <HomeTabIcon color={color} />,
    },
    favorites: {
      label: t('tabs.favorites'),
      renderIcon: ({ color, focused }) => <SavedTabIcon color={color} focused={focused} />,
    },
    history: {
      label: t('tabs.history'),
      renderIcon: ({ color }) => <HistoryTabIcon color={color} />,
    },
    profile: {
      label: t('tabs.profile'),
      renderIcon: ({ color, focused }) => <ProfileTabIcon color={color} focused={focused} />,
    },
  };

  return (
    <View style={styles.barContainer}>
      <View style={styles.barInner}>
        {state.routes.map((route, index) => {
          const isFocused = state.index === index;
          const config = tabConfigs[route.name] ?? {
            label: route.name,
            renderIcon: ({ color }) => <HomeTabIcon color={color} />,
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
              {config.renderIcon({ color, focused: isFocused })}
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
}

export default function AppTabs() {
  const theme = UnistylesRuntime.getTheme();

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
}

const styles = StyleSheet.create((theme, rt) => ({
  barContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingBottom: rt.insets.bottom,
    backgroundColor: theme.colors.surface,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    shadowColor: theme.colors.shadow,
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 8,
  },
  barInner: {
    flexDirection: 'row',
    height: 60,
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: theme.spacing.md,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    gap: 4,
  },
  tabItemPressed: {
    opacity: 0.7,
  },
  tabLabel: {
    fontSize: 11,
    lineHeight: 14,
  },
}));
