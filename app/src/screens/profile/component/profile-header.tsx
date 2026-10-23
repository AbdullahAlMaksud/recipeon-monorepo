import Ionicons from '@react-native-vector-icons/ionicons';
import MaterialDesignIcons from '@react-native-vector-icons/material-design-icons';

import { Image } from 'expo-image';
import React from 'react';
import { Pressable, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useUnistyles } from 'react-native-unistyles';

import defaultUserIcon from '@/public/images/icon/user.png';
import { Text } from '@/components/shared';
import { profileStyles } from './profile.styles';

export interface ProfileHeaderProps {
  name: string;
  avatarUri: string | null;
  onPickImage: () => void;
  onOpenEditName: () => void;
}

export const ProfileHeader = ({
  name,
  avatarUri,
  onPickImage,
  onOpenEditName,
}: ProfileHeaderProps) => {
  const { t } = useTranslation();
  const { theme } = useUnistyles();

  return (
    <View style={profileStyles.header}>
      {/* Absolute Edit Name Button in Top Right Corner */}
      <Pressable
        onPress={onOpenEditName}
        accessibilityRole="button"
        accessibilityLabel={t('profile.editName', 'Edit name')}
        style={({ pressed }) => [
          profileStyles.headerEditBtn,
          pressed && profileStyles.pressed,
        ]}>
        <MaterialDesignIcons name="pencil" size={17} color={theme.colors.primary} />
      </Pressable>

      {/* Avatar with Camera Badge */}
      <View style={profileStyles.avatarWrapper}>
        <Pressable
          onPress={onPickImage}
          accessibilityRole="button"
          accessibilityLabel={t('profile.changePhoto', 'Change photo')}
          style={({ pressed }) => [
            profileStyles.avatar,
            pressed && profileStyles.pressed,
          ]}>
          <Image
            source={avatarUri ? { uri: avatarUri } : defaultUserIcon}
            placeholder={defaultUserIcon}
            style={profileStyles.avatarImage}
            contentFit="cover"
            transition={200}
          />
        </Pressable>
        <Pressable
          onPress={onPickImage}
          accessibilityRole="button"
          accessibilityLabel={t('profile.changePhoto', 'Change photo')}
          style={({ pressed }) => [
            profileStyles.cameraBadge,
            pressed && profileStyles.pressed,
          ]}>
          <Ionicons name="camera" size={16} color={theme.colors.onPrimary} />
        </Pressable>
      </View>

      {/* Name Display */}
      <Pressable
        onPress={onOpenEditName}
        accessibilityRole="button"
        accessibilityLabel={t('profile.editName', 'Edit name')}
        style={({ pressed }) => [
          profileStyles.nameRow,
          pressed && profileStyles.pressed,
        ]}>
        <Text size="heading" weight="bold">
          {name || t('profile.chefName', 'Patil Chef')}
        </Text>
      </Pressable>

      <Text tone="muted">{t('profile.chefBio')}</Text>
    </View>
  );
};

export default ProfileHeader;
