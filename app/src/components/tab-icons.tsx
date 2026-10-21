import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

export function HomeTabIcon({ color }: { color: string }) {
  return (
    <View style={iconStyles.box}>
      <View style={[iconStyles.roof, { borderBottomColor: color }]} />
      <View style={[iconStyles.houseBody, { backgroundColor: color }]}>
        <View style={iconStyles.door} />
      </View>
    </View>
  );
}

export function SavedTabIcon({ color, focused }: { color: string; focused: boolean }) {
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

export function HistoryTabIcon({ color }: { color: string }) {
  return (
    <View style={iconStyles.box}>
      <View style={[iconStyles.clockCircle, { borderColor: color }]}>
        <View style={[iconStyles.clockHour, { backgroundColor: color }]} />
        <View style={[iconStyles.clockMin, { backgroundColor: color }]} />
      </View>
    </View>
  );
}

export function ProfileTabIcon({ color, focused }: { color: string; focused: boolean }) {
  return (
    <View style={iconStyles.box}>
      <View
        style={[
          iconStyles.avatarHead,
          {
            backgroundColor: focused ? color : 'transparent',
            borderColor: color,
            borderWidth: focused ? 0 : 2,
          },
        ]}
      />
      <View
        style={[
          iconStyles.avatarBody,
          {
            backgroundColor: focused ? color : 'transparent',
            borderColor: color,
            borderWidth: focused ? 0 : 2,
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
    backgroundColor: 'transparent',
    borderStyle: 'solid',
    borderLeftWidth: 10,
    borderRightWidth: 10,
    borderBottomWidth: 7,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
  },
  houseBody: {
    width: 14,
    height: 11,
    borderBottomLeftRadius: 2,
    borderBottomRightRadius: 2,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  door: {
    width: 4,
    height: 6,
    backgroundColor: theme.colors.surface,
    borderTopLeftRadius: 1,
    borderTopRightRadius: 1,
  },
  bookmark: {
    width: 14,
    height: 18,
    borderRadius: 2,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  bookmarkNotch: {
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
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  clockHour: {
    width: 1.8,
    height: 5,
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
