import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';

export interface TabIconProps {
  color: string;
  focused?: boolean;
  size?: number;
}

export const HomeTabIcon = ({ color, focused = false, size = 23 }: TabIconProps) => {
  return (
    <Ionicons
      name={focused ? 'home' : 'home-outline'}
      size={size}
      color={color}
    />
  );
};

export const SavedTabIcon = ({ color, focused = false, size = 23 }: TabIconProps) => {
  return (
    <Ionicons
      name={focused ? 'bookmark' : 'bookmark-outline'}
      size={size}
      color={color}
    />
  );
};

export const HistoryTabIcon = ({ color, focused = false, size = 23 }: TabIconProps) => {
  return (
    <Ionicons
      name={focused ? 'time' : 'time-outline'}
      size={size}
      color={color}
    />
  );
};

export const ProfileTabIcon = ({ color, focused = false, size = 23 }: TabIconProps) => {
  return (
    <Ionicons
      name={focused ? 'person' : 'person-outline'}
      size={size}
      color={color}
    />
  );
};
