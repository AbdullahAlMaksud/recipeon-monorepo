import { Pressable, View } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';

import defaultUserIcon from '@/public/images/icon/user.png';
import potIcon from '@/public/images/icon/pot.png';
import { Text } from '@/components/text';
import { useProfile } from '@/store/profile';
import { homeStyles } from './home.styles';

const HomeHeader = () => {
  const { t } = useTranslation();
  const router = useRouter();
  const { avatarUri } = useProfile();

  return (
    <View style={homeStyles.topHeader}>
      <View style={homeStyles.brandGroup}>
        <View style={homeStyles.leafIconBox}>
          <Image
            source={potIcon}
            style={homeStyles.brandIcon}
            contentFit="contain"
          />
        </View>
        <View style={homeStyles.titleColumn}>
          <Text size="heading" weight="bold" style={homeStyles.brandTitle}>
            {t('home.brandTitle')}
          </Text>
          <Text size="caption" style={homeStyles.brandSubtitle}>
            {t('home.brandSubtitle')}
          </Text>
        </View>
      </View>

      <Pressable
        onPress={() => router.push('/profile')}
        accessibilityRole="button"
        accessibilityLabel={t('tabs.profile')}
        style={({ pressed }) => [
          homeStyles.profileBtn,
          pressed && homeStyles.pressed,
        ]}>
        <Image
          source={avatarUri ? { uri: avatarUri } : defaultUserIcon}
          placeholder={defaultUserIcon}
          style={homeStyles.profileAvatar}
          contentFit="cover"
          transition={200}
        />
      </Pressable>
    </View>
  );
};

export default HomeHeader;
