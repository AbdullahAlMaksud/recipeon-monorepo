import { Tabs } from 'expo-router';
import type { ComponentProps } from 'react';
import { Pressable, View } from 'react-native';
import { StyleSheet, UnistylesRuntime } from 'react-native-unistyles';

import { Text } from '@/components/text';

type TabBarProps = Parameters<NonNullable<ComponentProps<typeof Tabs>['tabBar']>>[0];

function HomeTabIcon({ color }: { color: string }) {
  return (
    <View style={iconStyles.box}>
      <View
        style={[
          iconStyles.roof,
          { borderBottomColor: color },
        ]}
      />
      <View style={[iconStyles.houseBody, { backgroundColor: color }]}>
        <View style={iconStyles.door} />
      </View>
    </View>
  );
}

function SavedTabIcon({ color, focused }: { color: string; focused: boolean }) {
  return (
    <View style={iconStyles.box}>
      <View
        style={[
          iconStyles.bookmark,
          {
            borderColor: color,
            backgroundColor: focused ? color : 'transparent',
            borderWidth: focused ? 0 : 2,
          },
        ]}>
        <View style={iconStyles.bookmarkNotch} />
      </View>
    </View>
  );
}

function HistoryTabIcon({ color }: { color: string }) {
  return (
    <View style={iconStyles.box}>
      <View style={[iconStyles.clockCircle, { borderColor: color }]}>
        <View style={[iconStyles.clockHour, { backgroundColor: color }]} />
        <View style={[iconStyles.clockMin, { backgroundColor: color }]} />
      </View>
    </View>
  );
}

function ProfileTabIcon({ color, focused }: { color: string; focused: boolean }) {
  return (
    <View style={iconStyles.box}>
      <View
        style={[
          iconStyles.avatarHead,
          {
            borderColor: color,
            backgroundColor: focused ? color : 'transparent',
            borderWidth: focused ? 0 : 1.8,
          },
        ]}
      />
      <View
        style={[
          iconStyles.avatarBody,
          {
            borderColor: color,
            backgroundColor: focused ? color : 'transparent',
            borderWidth: focused ? 0 : 1.8,
          },
        ]}
      />
    </View>
  );
}

const iconStyles = StyleSheet.create((theme) => ({
  box: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roof: {
    width: 0,
    height: 0,
    borderLeftWidth: 9,
    borderRightWidth: 9,
    borderBottomWidth: 7,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
  },
  houseBody: {
    width: 13,
    height: 9,
    borderBottomLeftRadius: 2,
    borderBottomRightRadius: 2,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  door: {
    width: 4,
    height: 5,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 1,
    borderTopRightRadius: 1,
  },
  bookmark: {
    width: 15,
    height: 19,
    borderRadius: 2.5,
    overflow: 'hidden',
    position: 'relative',
  },
  bookmarkNotch: {
    position: 'absolute',
    bottom: -1,
    left: 1.5,
    width: 0,
    height: 0,
    borderLeftWidth: 5,
    borderRightWidth: 5,
    borderBottomWidth: 4,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderBottomColor: theme.colors.surface,
  },
  clockCircle: {
    width: 19,
    height: 19,
    borderRadius: 10,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  clockHour: {
    width: 1.8,
    height: 6,
    position: 'absolute',
    top: 3,
    borderRadius: 1,
  },
  clockMin: {
    width: 5,
    height: 1.8,
    position: 'absolute',
    right: 3,
    borderRadius: 1,
  },
  avatarHead: {
    width: 9,
    height: 9,
    borderRadius: 5,
  },
  avatarBody: {
    width: 16,
    height: 7,
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
    marginTop: 2,
  },
}));

const TAB_CONFIG: Record<
  string,
  { label: string; renderIcon: (props: { color: string; focused: boolean }) => React.ReactNode }
> = {
  index: {
    label: 'Home',
    renderIcon: ({ color }) => <HomeTabIcon color={color} />,
  },
  favorites: {
    label: 'Saved',
    renderIcon: ({ color, focused }) => <SavedTabIcon color={color} focused={focused} />,
  },
  history: {
    label: 'History',
    renderIcon: ({ color }) => <HistoryTabIcon color={color} />,
  },
  profile: {
    label: 'Profile',
    renderIcon: ({ color, focused }) => <ProfileTabIcon color={color} focused={focused} />,
  },
};

function FreshBiteTabBar({ state, navigateToTab, emitter }: TabBarProps) {
  const theme = UnistylesRuntime.getTheme();

  return (
    <View style={styles.barContainer}>
      <View style={styles.barInner}>
        {state.routes.map((route, index) => {
          const isFocused = state.index === index;
          const config = TAB_CONFIG[route.name] ?? {
            label: route.name,
            renderIcon: ({ color }) => <HomeTabIcon color={color} />,
          };
          const color = isFocused ? theme.colors.primary : '#9CA3AF';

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
                  { color: isFocused ? theme.colors.primary : '#9CA3AF' },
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
        sceneStyle: { backgroundColor: theme.colors.background },
      }}
      tabBar={(props) => <FreshBiteTabBar {...props} />}>
      <Tabs.Screen name="index" options={{ title: 'Home' }} />
      <Tabs.Screen name="favorites" options={{ title: 'Saved' }} />
      <Tabs.Screen name="history" options={{ title: 'History' }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile' }} />
    </Tabs>
  );
}

const styles = StyleSheet.create((theme, rt) => ({
  barContainer: {
    backgroundColor: theme.colors.surface,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    elevation: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    paddingBottom: Math.max(rt.insets.bottom, 12),
  },
  barInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingTop: 8,
    paddingHorizontal: theme.spacing.sm,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    paddingVertical: 4,
  },
  tabItemPressed: {
    opacity: 0.7,
  },
  tabLabel: {
    fontSize: 11,
  },
}));
