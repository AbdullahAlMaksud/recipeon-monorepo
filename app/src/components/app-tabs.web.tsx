import {
  Tabs,
  TabList,
  TabTrigger,
  TabSlot,
  TabTriggerSlotProps,
  TabListProps,
} from 'expo-router/ui';
import { Pressable, View, type PressableProps } from 'react-native';
import { StyleSheet, UnistylesRuntime } from 'react-native-unistyles';

import { Text } from './text';

function HomeTabIcon({ color }: { color: string }) {
  return (
    <View style={{ width: 22, height: 22, alignItems: 'center', justifyContent: 'center' }}>
      <View
        style={{
          width: 0,
          height: 0,
          borderLeftWidth: 9,
          borderRightWidth: 9,
          borderBottomWidth: 7,
          borderLeftColor: 'transparent',
          borderRightColor: 'transparent',
          borderBottomColor: color,
        }}
      />
      <View
        style={{
          width: 13,
          height: 9,
          borderBottomLeftRadius: 2,
          borderBottomRightRadius: 2,
          backgroundColor: color,
          alignItems: 'center',
          justifyContent: 'flex-end',
        }}>
        <View style={{ width: 4, height: 5, backgroundColor: '#FFFFFF', borderTopLeftRadius: 1, borderTopRightRadius: 1 }} />
      </View>
    </View>
  );
}

function SavedTabIcon({ color }: { color: string }) {
  return (
    <View style={{ width: 15, height: 19, borderRadius: 2.5, backgroundColor: color, overflow: 'hidden' }} />
  );
}

function HistoryTabIcon({ color }: { color: string }) {
  return (
    <View style={{ width: 19, height: 19, borderRadius: 10, borderWidth: 2, borderColor: color }} />
  );
}

function ProfileTabIcon({ color }: { color: string }) {
  return (
    <View style={{ width: 20, height: 20, alignItems: 'center', justifyContent: 'center' }}>
      <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: color }} />
      <View style={{ width: 14, height: 6, borderTopLeftRadius: 7, borderTopRightRadius: 7, backgroundColor: color, marginTop: 2 }} />
    </View>
  );
}

export default function AppTabs() {
  const theme = UnistylesRuntime.getTheme();

  return (
    <Tabs>
      <TabSlot style={{ height: '100%' }} />
      <TabList asChild>
        <CustomTabList>
          <TabTrigger name="index" href="/" asChild>
            <TabButton icon={(focused) => <HomeTabIcon color={focused ? theme.colors.primary : '#9CA3AF'} />}>
              Home
            </TabButton>
          </TabTrigger>
          <TabTrigger name="favorites" href="/favorites" asChild>
            <TabButton icon={(focused) => <SavedTabIcon color={focused ? theme.colors.primary : '#9CA3AF'} />}>
              Saved
            </TabButton>
          </TabTrigger>
          <TabTrigger name="history" href="/history" asChild>
            <TabButton icon={(focused) => <HistoryTabIcon color={focused ? theme.colors.primary : '#9CA3AF'} />}>
              History
            </TabButton>
          </TabTrigger>
          <TabTrigger name="profile" href="/profile" asChild>
            <TabButton icon={(focused) => <ProfileTabIcon color={focused ? theme.colors.primary : '#9CA3AF'} />}>
              Profile
            </TabButton>
          </TabTrigger>
        </CustomTabList>
      </TabList>
    </Tabs>
  );
}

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

function CustomTabList(props: TabListProps) {
  return (
    <View {...props} style={styles.listContainer}>
      <View style={styles.inner}>{props.children}</View>
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  listContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 90,
  },
  inner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingVertical: 8,
    paddingHorizontal: theme.spacing.md,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    backgroundColor: theme.colors.surface,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    elevation: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    paddingVertical: 4,
  },
  tabLabel: {
    fontSize: 11,
    variants: {
      focused: {
        true: { color: theme.colors.primary },
        false: { color: '#9CA3AF' },
      },
    },
  },
}));
