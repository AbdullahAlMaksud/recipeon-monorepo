import {
  Tabs,
  TabList,
  TabTrigger,
  TabSlot,
  type TabTriggerSlotProps,
  type TabListProps,
} from 'expo-router/ui';
import { Pressable, View, type PressableProps } from 'react-native';
import { useTranslation } from 'react-i18next';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';

import {
  HistoryTabIcon,
  HomeTabIcon,
  ProfileTabIcon,
  SavedTabIcon,
} from '@/components/tab-icons';
import { Text } from './shared';

export const AppTabs = () => {
  const { t } = useTranslation();
  const { theme } = useUnistyles();

  return (
    <Tabs>
      <TabSlot style={{ height: '100%' }} />
      <TabList asChild>
        <CustomTabList>
          <TabTrigger name="index" href="/" asChild>
            <TabButton icon={(focused) => <HomeTabIcon color={focused ? theme.colors.primary : theme.colors.tabInactive} focused={focused} />}>
              {t('tabs.home', 'হোম')}
            </TabButton>
          </TabTrigger>
          <TabTrigger name="favorites" href="/favorites" asChild>
            <TabButton icon={(focused) => <SavedTabIcon color={focused ? theme.colors.primary : theme.colors.tabInactive} focused={focused} />}>
              {t('tabs.favorites', 'পছন্দ')}
            </TabButton>
          </TabTrigger>
          <TabTrigger name="history" href="/history" asChild>
            <TabButton icon={(focused) => <HistoryTabIcon color={focused ? theme.colors.primary : theme.colors.tabInactive} focused={focused} />}>
              {t('tabs.history', 'ইতিহাস')}
            </TabButton>
          </TabTrigger>
          <TabTrigger name="profile" href="/profile" asChild>
            <TabButton icon={(focused) => <ProfileTabIcon color={focused ? theme.colors.primary : theme.colors.tabInactive} focused={focused} />}>
              {t('tabs.profile', 'প্রোফাইল')}
            </TabButton>
          </TabTrigger>
        </CustomTabList>
      </TabList>
    </Tabs>
  );
};

export default AppTabs;

function TabButton({
  children,
  isFocused,
  icon,
  ...props
}: TabTriggerSlotProps & { icon?: (focused: boolean) => React.ReactNode }) {
  styles.useVariants({ focused: Boolean(isFocused) });
  return (
    <Pressable {...(props as PressableProps)} style={styles.tabButton}>
      {icon ? icon(Boolean(isFocused)) : null}
      <Text size="caption" weight={isFocused ? 'bold' : 'medium'} style={styles.tabLabel}>
        {children}
      </Text>
    </Pressable>
  );
}

function CustomTabList({ children }: TabListProps) {
  return (
    <View style={styles.tabListContainer}>
      <View style={styles.tabListInner}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create((theme, rt) => ({
  tabListContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingBottom: rt.insets.bottom,
    backgroundColor: theme.colors.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderTopWidth: 1.5,
    borderTopColor: theme.colors.border,
    shadowColor: theme.colors.shadow,
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 8,
  },
  tabListInner: {
    flexDirection: 'row',
    height: 68,
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: theme.spacing.md,
  },
  tabButton: {
    flex: 1,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    gap: 4,
  },
  tabLabel: {
    fontSize: 11,
    lineHeight: 14,
    variants: {
      focused: {
        true: {
          color: theme.colors.primary,
        },
        false: {
          color: theme.colors.tabInactive,
        },
      },
    },
  },
}));
